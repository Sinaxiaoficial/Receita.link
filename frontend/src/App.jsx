import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Download,
  Copy,
  Loader2,
  Utensils,
  Clock,
  CheckCircle2,
  ChevronRight,
  Link2,
  FileText,
  Flame,
  Globe,
  Sparkles,
  Lock,
  X,
  Check,
  Zap
} from 'lucide-react';
import { LOCALE_OPTIONS, getLocaleOption, detectBrowserLocale, getT } from './i18n';
import './index.css';

const LONG_VIDEO_SECONDS = 600;
const DAILY_LIMIT_DEFAULT = 3;

function getApiUrl() {
  return import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:3001');
}

function getOrCreateClientId() {
  try {
    let id = localStorage.getItem('receita_client_id');
    if (!id || id.length < 8) {
      id = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem('receita_client_id', id);
    }
    return id;
  } catch (e) {
    return 'browser_fallback_id';
  }
}

function getLocalDayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextLocalMidnightIso() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.toISOString();
}

function loadLocalQuota() {
  const today = getLocalDayKey();
  try {
    const raw = localStorage.getItem('receita_quota');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.dayKey === today && typeof parsed.used === 'number') {
        const limit = parsed.limit || DAILY_LIMIT_DEFAULT;
        const used = Math.min(limit, Math.max(0, parsed.used));
        return {
          limit,
          used,
          remaining: Math.max(0, limit - used),
          resetAt: parsed.resetAt || getNextLocalMidnightIso(),
          dayKey: today
        };
      }
    }
  } catch (e) {}
  return {
    limit: DAILY_LIMIT_DEFAULT,
    used: 0,
    remaining: DAILY_LIMIT_DEFAULT,
    resetAt: getNextLocalMidnightIso(),
    dayKey: today
  };
}

function saveLocalQuota(quota) {
  try {
    localStorage.setItem('receita_quota', JSON.stringify({
      ...quota,
      dayKey: getLocalDayKey()
    }));
  } catch (e) {}
}

function estimateSeconds(info) {
  if (!info) return 22;
  if (info.cached || info.fastTranslate) return 3;
  if (info.captionHasRecipe) return 5;
  if (!info.duration) return 22;
  const perSecond = info.duration >= LONG_VIDEO_SECONDS ? 0.14 : 0.11;
  return Math.round(Math.min(210, 10 + info.duration * perSecond));
}

function formatSeconds(total) {
  const s = Math.max(0, Math.round(total));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${r}s` : `${m} min`;
}

function formatResetCountdown(resetAtIso) {
  const diffMs = Math.max(0, new Date(resetAtIso).getTime() - Date.now());
  const totalMins = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours <= 0) return `${Math.max(1, mins)}min`;
  return `${hours}h ${String(mins).padStart(2, '0')}min`;
}

function App() {
  const detectedLocale = detectBrowserLocale();

  const [locale, setLocale] = useState(() => {
    try {
      const saved = localStorage.getItem('receita_locale');
      if (saved && LOCALE_OPTIONS.some(o => o.code === saved)) return saved;
    } catch (e) {}
    return detectedLocale;
  });

  const [localeConfirmed, setLocaleConfirmed] = useState(() => {
    try {
      return localStorage.getItem('receita_locale_confirmed') === '1';
    } catch (e) {
      return false;
    }
  });

  const [showLangModal, setShowLangModal] = useState(false);
  const [draftLocale, setDraftLocale] = useState(locale);
  const [pendingSubmitUrl, setPendingSubmitUrl] = useState(null);

  const [quota, setQuota] = useState(loadLocalQuota);
  const [showQuotaModal, setShowQuotaModal] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(() => {
    const saved = localStorage.getItem('receita_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [videoInfo, setVideoInfo] = useState(null);
  const [elapsed, setElapsed] = useState(0);

  const t = getT(locale);
  const currentLocaleOption = getLocaleOption(locale);

  // Sincroniza <html lang> e <title> com o idioma selecionado
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.pageTitle;
    try {
      localStorage.setItem('receita_locale', locale);
    } catch (e) {}
  }, [locale, t.pageTitle]);

  // Busca cota real no servidor ao abrir o app
  const syncQuotaFromServer = useCallback(async () => {
    try {
      const apiUrl = getApiUrl();
      const tzOffset = new Date().getTimezoneOffset();
      const res = await axios.get(`${apiUrl}/api/quota`, {
        params: { tzOffset },
        headers: { 'X-Client-Id': getOrCreateClientId() },
        withCredentials: true,
        timeout: 8000
      });
      if (res.data && typeof res.data.remaining === 'number') {
        const local = loadLocalQuota();
        // Usa o maior "used" entre local (hoje) e servidor para consistência entre cold starts
        const limit = res.data.limit || DAILY_LIMIT_DEFAULT;
        const used = Math.min(limit, Math.max(res.data.used || 0, local.used || 0));
        const merged = {
          limit,
          used,
          remaining: Math.max(0, limit - used),
          resetAt: res.data.resetAt || getNextLocalMidnightIso()
        };
        setQuota(merged);
        saveLocalQuota(merged);
      }
    } catch (e) {
      // Sem conexão com backend ainda: mantém estado local
    }
  }, []);

  useEffect(() => {
    localStorage.removeItem('receita_url');
    syncQuotaFromServer();
  }, [syncQuotaFromServer]);

  // Atualiza contagem regressiva da meia-noite quando o modal de limite está aberto
  useEffect(() => {
    if (!showQuotaModal) return;
    const timer = setInterval(() => setResetTick(v => v + 1), 30000);
    return () => clearInterval(timer);
  }, [showQuotaModal]);

  // Fecha modais com ESC
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowLangModal(false);
        setShowQuotaModal(false);
        setPendingSubmitUrl(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Contagem de tempo enquanto a receita é gerada
  useEffect(() => {
    if (!loading) return;
    setElapsed(0);
    const start = Date.now();
    const timer = setInterval(() => setElapsed((Date.now() - start) / 1000), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (recipe) {
      localStorage.setItem('receita_data', JSON.stringify(recipe));
    } else {
      localStorage.removeItem('receita_data');
    }
  }, [recipe]);

  const executeExtraction = async (targetUrl, targetLocale) => {
    const activeT = getT(targetLocale);
    const currentQ = loadLocalQuota();

    if (currentQ.remaining <= 0) {
      setQuota(currentQ);
      setShowQuotaModal(true);
      return;
    }

    setLoading(true);
    setError('');
    setRecipe(null);
    setVideoInfo(null);
    let finished = false;

    try {
      const apiUrl = getApiUrl();
      const tzOffset = new Date().getTimezoneOffset();
      const clientId = getOrCreateClientId();
      const headers = {
        'Content-Type': 'application/json',
        'X-Client-Id': clientId
      };

      // Duração do vídeo em paralelo (não usa TikWM, não disputa rate limit)
      axios.post(`${apiUrl}/api/recipe/info`, { url: targetUrl, locale: targetLocale }, {
        headers,
        withCredentials: true,
        timeout: 12000
      })
        .then(infoRes => {
          if (!finished && infoRes.data) setVideoInfo(infoRes.data);
        })
        .catch(() => {});

      let response;
      for (let tentativa = 1; ; tentativa++) {
        try {
          response = await axios.post(
            `${apiUrl}/api/recipe/url`,
            { url: targetUrl, locale: targetLocale, tzOffset },
            {
              headers,
              withCredentials: true,
              timeout: 790000
            }
          );
          break;
        } catch (e) {
          const status = e.response?.status;
          const caiu = (!e.response && e.code !== 'ECONNABORTED' && !/timeout/i.test(e.message || '')) || status === 502 || status === 504;
          if (!caiu || tentativa >= 5) throw e;
          await new Promise(r => setTimeout(r, 3000));
        }
      }

      finished = true;
      const data = response.data || {};
      if (data._quota) {
        setQuota(data._quota);
        saveLocalQuota(data._quota);
      } else {
        // Fallback otimista caso _quota não venha
        const nextUsed = Math.min(currentQ.limit, currentQ.used + 1);
        const nextQ = { ...currentQ, used: nextUsed, remaining: Math.max(0, currentQ.limit - nextUsed) };
        setQuota(nextQ);
        saveLocalQuota(nextQ);
      }
      setRecipe(data);
    } catch (err) {
      console.error(err);

      if (err.response?.status === 429 && err.response?.data?.errorCode === 'DAILY_LIMIT_REACHED') {
        const serverQ = err.response.data.quota || {
          limit: DAILY_LIMIT_DEFAULT,
          used: DAILY_LIMIT_DEFAULT,
          remaining: 0,
          resetAt: getNextLocalMidnightIso()
        };
        setQuota(serverQ);
        saveLocalQuota(serverQ);
        setShowQuotaModal(true);
        setError('');
        return;
      }

      let errorMessage = activeT.genericError;
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = activeT.timeoutError;
      } else if (err.response?.status === 504) {
        errorMessage = activeT.gatewayError;
      } else if (err.response?.data?.error) {
        const errData = err.response.data.error;
        errorMessage = typeof errData === 'string' ? errData : (errData?.message || errorMessage);
      }
      setError(errorMessage);
    } finally {
      finished = true;
      setLoading(false);
      setVideoInfo(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError(t.emptyUrlError);
      return;
    }

    if (!/tiktok\.com/i.test(trimmedUrl)) {
      setError(t.invalidUrlError);
      return;
    }

    // Verifica cota antes mesmo de abrir modal de idioma
    const currentQ = loadLocalQuota();
    if (currentQ.remaining <= 0) {
      setQuota(currentQ);
      setShowQuotaModal(true);
      return;
    }

    // Se o usuário ainda não escolheu explicitamente o idioma/país, pergunta antes de extrair!
    if (!localeConfirmed) {
      setError('');
      setDraftLocale(locale);
      setPendingSubmitUrl(trimmedUrl);
      setShowLangModal(true);
      return;
    }

    await executeExtraction(trimmedUrl, locale);
  };

  const openLanguagePicker = () => {
    setDraftLocale(locale);
    setPendingSubmitUrl(null);
    setShowLangModal(true);
  };

  const handleConfirmLanguage = async (chosenCode) => {
    const finalLocale = chosenCode || draftLocale;
    setLocale(finalLocale);
    setLocaleConfirmed(true);
    try {
      localStorage.setItem('receita_locale', finalLocale);
      localStorage.setItem('receita_locale_confirmed', '1');
    } catch (e) {}
    setShowLangModal(false);

    if (pendingSubmitUrl) {
      const toExtract = pendingSubmitUrl;
      setPendingSubmitUrl(null);
      await executeExtraction(toExtract, finalLocale);
    }
  };

  // Dados da contagem na tela de espera
  const knownLong = !!videoInfo && (videoInfo.longVideo || (videoInfo.duration || 0) >= LONG_VIDEO_SECONDS);
  const guessedLong = !videoInfo?.duration && !videoInfo?.cached && !videoInfo?.fastTranslate && elapsed > 35;
  const isLongVideo = knownLong || guessedLong;
  const estimate = guessedLong ? Math.max(120, estimateSeconds(videoInfo)) : estimateSeconds(videoInfo);
  const remaining = estimate - elapsed;
  const progress = Math.min(95, (elapsed / estimate) * 100);
  const stageText = progress < 25
    ? t.stageDownloading
    : progress < 75
      ? t.stageWatching
      : t.stageWriting;

  const buildPlainTextRecipe = () => {
    if (!recipe) return '';
    const recipeLocaleT = getT(recipe._locale || locale);
    let textToCopy = `${recipeLocaleT.exportRecipeLabel}: ${recipe.titulo}\n\n`;
    if (recipe.rendimento) textToCopy += `${recipeLocaleT.exportYieldLabel}: ${recipe.rendimento}\n`;
    if (recipe.calorias_totais) textToCopy += `${recipeLocaleT.exportCaloriesLabel}: ${recipe.calorias_totais}\n\n`;

    textToCopy += `${recipeLocaleT.exportIngredientsLabel}:\n`;
    (recipe.ingredientes || []).forEach(secao => {
      textToCopy += `\n[${secao.secao}]\n`;
      (secao.itens || []).forEach(item => {
        textToCopy += `- ${item.descricao}${item.kcal ? ` (${item.kcal})` : ''}\n`;
      });
    });

    textToCopy += `\n${recipeLocaleT.exportInstructionsLabel}:\n`;
    (recipe.modo_preparo || []).forEach(secao => {
      textToCopy += `\n[${secao.secao}]\n`;
      (secao.passos || []).forEach((passo, idx) => {
        textToCopy += `${idx + 1}. ${passo}\n`;
      });
    });

    if (recipe.creditos_autor) {
      textToCopy += `\n\n---\n${recipeLocaleT.exportCreditsLine(recipe.creditos_autor)}\n`;
    }
    return textToCopy;
  };

  const handleCopy = () => {
    if (!recipe) return;
    navigator.clipboard.writeText(buildPlainTextRecipe());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportTXT = () => {
    if (!recipe) return;
    const element = document.createElement('a');
    const file = new Blob([buildPlainTextRecipe()], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `${recipe?.titulo?.replace(/\s+/g, '_') || 'recipe'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExportPDF = async () => {
    const input = document.getElementById('recipe-content');
    if (!input) return;

    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ]);

      const canvas = await html2canvas(input, {
        scale: 2,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${recipe?.titulo?.replace(/\s+/g, '_') || 'recipe'}.pdf`);
    } catch (err) {
      console.error('Erro ao gerar PDF', err);
    }
  };

  const recipeLocaleOpt = getLocaleOption(recipe?._locale || locale);
  const recipeT = getT(recipe?._locale || locale);
  const quotaReached = quota.remaining <= 0;
  // Usa resetTick para re-renderizar a contagem regressiva no modal
  const resetCountdownText = resetTick >= 0 ? formatResetCountdown(quota.resetAt) : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200">

      {/* Header */}
      <header className="fixed top-0 w-full z-40 bg-white/85 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-20 md:h-24 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => { setRecipe(null); }}
            className="flex items-center focus:outline-none shrink-0"
            aria-label="Receita.link"
          >
            <img src="/logo.png" alt="Receita.Link Logo" className="h-20 md:h-28 object-contain block" />
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Indicador de limite diário gratuito (3/dia) */}
            <button
              type="button"
              onClick={() => setShowQuotaModal(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                quotaReached
                  ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                  : quota.remaining === 1
                    ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
              }`}
              title={t.quotaModalTitleInfo}
            >
              {quotaReached ? <Lock className="w-3.5 h-3.5 shrink-0" /> : <Zap className="w-3.5 h-3.5 shrink-0" />}
              <span>{t.freeQuotaBadge(quota.remaining, quota.limit)}</span>
            </button>

            {/* Seletor de Idioma & País */}
            <button
              type="button"
              onClick={openLanguagePicker}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
              title={t.langModalTitle}
            >
              <span className="text-base leading-none">{currentLocaleOption.flag}</span>
              <span className="hidden sm:inline">{currentLocaleOption.shortLabel}</span>
              <Globe className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>
      </header>

      <main className="pt-28 md:pt-36 pb-12 px-4 flex flex-col items-center">

        {/* Input Section */}
        {!recipe && (
          <div className="w-full max-w-2xl mt-8 md:mt-14 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-8 md:mb-10">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight text-slate-900">
                {t.heroTitlePrefix}<span className="text-blue-600">{t.heroTitleAccent}</span>
              </h1>
              <p className="text-slate-600 text-base md:text-xl max-w-xl mx-auto">
                {t.heroSubtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative group max-w-xl mx-auto">
              <div className="relative bg-white border border-slate-200 p-2 pl-4 rounded-2xl flex items-center shadow-lg transition-all focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <Link2 className="w-6 h-6 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder={t.placeholder}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-transparent text-slate-900 placeholder-slate-400 outline-none px-3 sm:px-4 py-3 text-base sm:text-lg"
                />
                <button
                  type="submit"
                  disabled={loading || !url}
                  className="bg-blue-600 text-white px-5 sm:px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm shrink-0 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t.extractBtn}
                </button>
              </div>

              {/* Faixa informando idioma + medidas do país selecionado */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-500">
                <span>{t.recipeLocaleLabel}</span>
                <button
                  type="button"
                  onClick={openLanguagePicker}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-700 font-medium shadow-xs transition-colors cursor-pointer"
                >
                  <span>{currentLocaleOption.flag}</span>
                  <span>{currentLocaleOption.name}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 font-normal">{currentLocaleOption.unitsSummary}</span>
                  <span className="text-blue-600 font-semibold ml-1">{t.changeBtn}</span>
                </button>
              </div>

              {/* Aviso quando o limite diário já acabou */}
              {quotaReached && !loading && (
                <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3 text-sm text-center sm:text-left">
                    <Lock className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <p className="font-bold">{t.quotaModalTitleReached}</p>
                      <p className="text-amber-800 text-xs mt-0.5">{t.quotaResetIn(resetCountdownText)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowQuotaModal(true)}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors cursor-pointer"
                  >
                    {t.quotaPaidHeading.split('(')[0].trim()}
                  </button>
                </div>
              )}

              {error && (
                <p className="mt-4 text-rose-500 text-center animate-in fade-in font-medium">{error}</p>
              )}
            </form>

            {loading && (
              <div className="mt-14 text-center flex flex-col items-center gap-4 animate-in fade-in">
                <div className="w-16 h-16 relative">
                  <div className="absolute inset-0 rounded-full border-t-2 border-slate-200 animate-spin"></div>
                  <div className="absolute inset-0 rounded-full border-t-2 border-blue-600 animate-spin"></div>
                  <Utensils className="absolute inset-0 m-auto w-6 h-6 text-blue-600 animate-pulse" />
                </div>
                <p className="text-slate-600 font-medium tracking-wide animate-pulse">{stageText}</p>

                {isLongVideo && (
                  <div className="max-w-md mx-auto px-5 py-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
                    {knownLong
                      ? t.longVideoKnown(Math.round(videoInfo.duration / 60), formatSeconds(estimate >= 60 ? Math.round(estimate / 30) * 30 : estimate))
                      : t.longVideoGuessed}
                    {' '}{t.keepPageOpen}
                  </div>
                )}

                {/* Contagem */}
                <div className="w-full max-w-sm mx-auto space-y-2">
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-linear ${isLongVideo ? 'bg-amber-500' : 'bg-blue-600'}`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-slate-500 tabular-nums">
                    {remaining > 0
                      ? t.remainingTime(formatSeconds(remaining))
                      : t.almostDone}
                    {' · '}{t.elapsedLabel(formatSeconds(elapsed))}
                  </p>
                </div>

                {!isLongVideo && !videoInfo?.duration && (
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">{t.speedHint}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Recipe Result View */}
        {recipe && (
          <div className="w-full max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-700">

            {/* Action Bar */}
            <div className="sticky top-24 z-30 bg-white/90 backdrop-blur-xl border border-slate-200 py-3 px-4 rounded-2xl mb-8 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-md">
              <button
                onClick={() => {
                  setRecipe(null);
                  setUrl('');
                }}
                className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 rotate-180" /> {t.newRecipe}
              </button>
              <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={handleCopy} className="flex-1 flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors text-sm font-semibold cursor-pointer">
                  {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? t.copied : t.copyText}
                </button>
                <button onClick={handleExportTXT} className="flex-1 flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors text-sm font-semibold cursor-pointer">
                  <FileText className="w-4 h-4" />
                  {t.downloadTxt}
                </button>
                <button onClick={handleExportPDF} className="flex-1 flex justify-center items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm font-semibold shadow-sm cursor-pointer">
                  <Download className="w-4 h-4" />
                  {t.savePdf}
                </button>
              </div>
            </div>

            {/* Main Content Area intended for PDF capture */}
            <div id="recipe-content" className="bg-white p-6 sm:p-10 md:p-12 rounded-3xl border border-slate-200 shadow-xl space-y-12">

              {/* Header */}
              <div className="text-center space-y-4">
                <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight">{recipe.titulo}</h1>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {recipe.rendimento && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-800 text-sm font-bold">
                      <Utensils className="w-4 h-4" />
                      <span>{recipeT.yieldLabel}: {recipe.rendimento}</span>
                    </div>
                  )}
                  {recipe.calorias_totais && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-orange-800 text-sm font-bold">
                      <Flame className="w-4 h-4" />
                      <span>{recipeT.totalLabel}: {recipe.calorias_totais}</span>
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold">
                    <span>{recipeT.adaptedFor(recipeLocaleOpt.flag, recipeLocaleOpt.country, recipe._unitLabel || recipeLocaleOpt.unitsSummary)}</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-12 gap-8 md:gap-16">

                {/* Ingredients Column */}
                <div className="md:col-span-5 space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                      <Utensils className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">{recipeT.ingredientsTitle}</h2>
                  </div>

                  <div className="space-y-8">
                    {recipe.ingredientes?.map((secao, i) => (
                      <div key={i} className="space-y-4">
                        <h3 className="text-blue-600 font-bold uppercase tracking-widest text-xs">{secao.secao}</h3>
                        <ul className="space-y-3">
                          {secao.itens?.map((item, j) => (
                            <li key={j} className="flex items-start gap-3 justify-between w-full p-2 hover:bg-slate-50 rounded-xl transition-colors">
                              <div className="flex items-start gap-3">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></span>
                                <span className="leading-relaxed font-medium text-slate-700">{item.descricao}</span>
                              </div>
                              {item.kcal && (
                                <span className="text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-1 rounded-lg shrink-0 w-max">{item.kcal}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preparation Column */}
                <div className="md:col-span-7 space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-900">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">{recipeT.instructionsTitle}</h2>
                  </div>

                  <div className="space-y-10">
                    {recipe.modo_preparo?.map((secao, i) => (
                      <div key={i} className="space-y-6">
                        <h3 className="text-slate-500 font-bold uppercase tracking-widest text-xs">{secao.secao}</h3>
                        <div className="space-y-6">
                          {secao.passos?.map((passo, j) => (
                            <div key={j} className="flex items-start gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 transition-colors">
                              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 text-white shadow-sm">
                                {j + 1}
                              </div>
                              <p className="text-slate-700 leading-relaxed text-base md:text-lg font-medium">{passo}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {recipe.creditos_autor && (
                <div className="mt-8 pt-8 flex flex-col items-center justify-center gap-2">
                  <div className="px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-center shadow-sm">
                    <p className="text-slate-600 font-medium text-sm md:text-base">
                      {recipeT.creditsPrefix}{' '}
                      <a href={`https://www.tiktok.com/${recipe.creditos_autor}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline">
                        {recipe.creditos_autor}
                      </a>
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </main>

      {/* Modal 1: Escolha de Idioma, País e Sistema de Medidas */}
      {showLangModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => { setShowLangModal(false); setPendingSubmitUrl(null); }}
        >
          <div
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 shrink-0">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{getT(draftLocale).langModalTitle}</h2>
                  <p className="text-sm text-slate-500 mt-1">{getT(draftLocale).langModalSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowLangModal(false); setPendingSubmitUrl(null); }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 max-h-[55vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LOCALE_OPTIONS.map((opt) => {
                const selected = draftLocale === opt.code;
                const isSuggested = opt.code === detectedLocale;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setDraftLocale(opt.code);
                      if (!pendingSubmitUrl) {
                        handleConfirmLanguage(opt.code);
                      }
                    }}
                    className={`text-left p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-2 cursor-pointer ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xl leading-none">{opt.flag}</span>
                        <span className="font-bold text-slate-900 text-sm truncate">{opt.name}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5 font-medium">
                        {opt.unitsSummary}
                      </p>
                      {isSuggested && (
                        <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {getT(draftLocale).langModalDetected}
                        </span>
                      )}
                    </div>
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {pendingSubmitUrl && (
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setShowLangModal(false); setPendingSubmitUrl(null); }}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  {getT(draftLocale).langModalCancel}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmLanguage(draftLocale)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors cursor-pointer"
                >
                  {getT(draftLocale).langModalConfirmAndExtract}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal 2: Limite Diário (3/dia) + Prévia dos Pacotes Pagos */}
      {showQuotaModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowQuotaModal(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-5 bg-gradient-to-br from-blue-50 via-white to-amber-50/60 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`p-3 rounded-2xl shrink-0 ${quotaReached ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                  {quotaReached ? <Lock className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                    {quotaReached ? t.quotaModalTitleReached : t.quotaModalTitleInfo}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    {quotaReached
                      ? t.quotaModalSubtitleReached
                      : t.quotaModalSubtitleInfo(quota.remaining, quota.limit)}
                  </p>
                  <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t.quotaResetIn(resetCountdownText)}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQuotaModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  {t.quotaPaidHeading}
                </h3>
                <p className="text-sm text-slate-500 mt-1">{t.quotaPaidDesc}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentLocaleOption.packs.map((pack) => (
                  <div
                    key={pack.id}
                    className={`relative p-4 rounded-2xl border flex flex-col justify-between ${
                      pack.popular
                        ? 'border-blue-500 bg-blue-50/40 shadow-sm'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    {pack.popular && (
                      <span className="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                        {t.packPopularBadge}
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {pack.id === 'starter' ? t.packStarterName : t.packChefName}
                      </p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{pack.price}</p>
                      <p className="text-sm font-bold text-blue-700 mt-0.5">
                        {t.packRecipesLabel(pack.recipes)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{pack.perRecipe}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 font-medium">{t.packNoExpiry}</span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-700 text-[11px] font-bold shrink-0">
                        {t.packComingSoon}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowQuotaModal(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                {quotaReached ? t.quotaTomorrowBtn : t.quotaCloseBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
