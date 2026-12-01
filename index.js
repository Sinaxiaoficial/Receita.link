require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenAI, Type, MediaResolution, ThinkingLevel } = require('@google/genai');
const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const axios = require('axios');

const {
  LOCALES,
  resolveLocale,
  getLocalizedError,
  buildSystemInstruction,
  captionLooksLikeRecipe,
  MULTILINGUAL_QTY_RE
} = require('./lib/locales');
const {
  getQuotaStatus,
  recordQuotaUsage,
  publicQuotaShape
} = require('./lib/quota');

// ========================================================================
// HTTP Keep-Alive Client — reaproveita conexões TCP/TLS entre pedidos
// ========================================================================

const httpClient = axios.create({
  httpAgent: new http.Agent({ keepAlive: true, maxSockets: 32 }),
  httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 32 })
});

// ========================================================================
// User-Agent Rotation — evita fingerprinting por provedores
// ========================================================================

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:126.0) Gecko/20100101 Firefox/126.0',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
];

function getRandomUserAgent() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

const app = express();
app.set('trust proxy', true);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
const upload = multer({ dest: '/tmp/' });

// ========================================================================
// Chaves do Gemini com rodízio
// ========================================================================
// As chaves ficam SÓ nas variáveis de ambiente da Vercel, nunca no código:
//   GEMINI_API_KEYS = chave1,chave2,chave3   (várias, separadas por vírgula)
//   GEMINI_API_KEY  = chave                  (a antiga; entra no fim da lista)
// Quando uma chave atinge o limite (cota), o pedido vai na hora para a próxima.
// GEMINI_MODELS (opcional) = modelos em ordem de preferência, do mais leve ao reserva.

const API_KEYS = [...new Set(
  [process.env.GEMINI_API_KEYS, process.env.GEMINI_API_KEY]
    .filter(Boolean).join(',')
    .split(/[\s,;]+/).map(k => k.trim()).filter(Boolean)
)];
const MODELS = (process.env.GEMINI_MODELS || 'gemini-flash-lite-latest,gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash')
  .split(/[\s,;]+/).map(m => m.trim()).filter(Boolean);
const MODEL = MODELS[0];
const geminiClients = API_KEYS.map(apiKey => new GoogleGenAI({ apiKey }));
console.log(`[Gemini] ${geminiClients.length} chave(s) configurada(s); modelos: ${MODELS.join(' → ')}`);

const blockedUntil = new Map(); // "índice da chave#modelo" → até quando está bloqueada
let currentKey = 0;             // continua na chave que funcionou por último

// Vídeos enviados pela File API pertencem à chave que enviou. Se o pedido trocar de
// chave, o vídeo é enviado de novo com a chave nova (guardamos o vídeo para isso).
const uploadedMedia = new Map(); // uri → { buffer, mimeType, type, byKey: Map(índice → Promise<{ uri, name }>) }

function classifyGeminiError(err) {
  const msg = String(err?.message || err || '');
  const status = err?.status || err?.code;
  const retry = msg.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/);
  const retryMs = retry ? Math.ceil(Number(retry[1]) * 1000) : 0;
  if (status === 429 || /RESOURCE_EXHAUSTED|\b429\b|quota|cota/i.test(msg)) {
    const daily = /PerDay|per day|por dia/i.test(msg);
    return { kind: 'quota', daily, blockMs: retryMs || (daily ? 6 * 3600e3 : 60e3) };
  }
  if ([401, 403].includes(status) || /API_KEY_INVALID|API key not valid|PERMISSION_DENIED|API_KEY_SERVICE_BLOCKED|billing/i.test(msg)) {
    return { kind: 'key', blockMs: 3600e3 };
  }
  if (status === 503 || /UNAVAILABLE|\b503\b|overloaded|high demand|alta demanda/i.test(msg)) {
    return { kind: 'overloaded', blockMs: 0 };
  }
  if (status === 404 || /not found|is not supported|não é compatível/i.test(msg)) {
    return { kind: 'model', blockMs: 3600e3 };
  }
  return { kind: 'other', blockMs: 0 };
}

// Converte o schema do SDK (Type.OBJECT...) para JSON Schema padrão, mantendo a ordem
// dos campos (propertyOrdering). Com "responseJsonSchema" o flash-lite responde mais rápido
// e evita 503 "alta demanda" que ocorria com "responseSchema".
function toJsonSchema(sch) {
  if (!sch || typeof sch !== 'object') return sch;
  const out = {};
  if (sch.type) out.type = String(sch.type).toLowerCase();
  if (sch.description) out.description = sch.description;
  if (sch.items) out.items = toJsonSchema(sch.items);
  if (sch.properties) {
    const order = sch.propertyOrdering || Object.keys(sch.properties);
    const keys = [...order, ...Object.keys(sch.properties).filter(k => !order.includes(k))];
    out.properties = {};
    for (const k of keys) if (sch.properties[k]) out.properties[k] = toJsonSchema(sch.properties[k]);
  }
  return out;
}

// Modelos Gemini 3 não aceitam thinkingBudget: 0 — usam "nível de raciocínio".
function adaptConfigForModel(config, model) {
  if (config && config.responseSchema) {
    const { responseSchema, ...rest } = config;
    config = { ...rest, responseJsonSchema: toJsonSchema(responseSchema) };
  }
  if (!config || !config.thinkingConfig || !/gemini-3|-latest$/.test(model)) return config;
  const budget = config.thinkingConfig.thinkingBudget;
  if (budget === undefined) return config;
  const L = ThinkingLevel || { MINIMAL: 'MINIMAL', LOW: 'LOW', MEDIUM: 'MEDIUM' };
  const minimal = /lite/.test(model) ? L.MINIMAL : L.LOW;
  const thinkingLevel = budget === 0 ? minimal : budget <= 1024 ? L.LOW : L.MEDIUM;
  return { ...config, thinkingConfig: { thinkingLevel } };
}

function stripVideoMetadata(contents) {
  return contents.map(c => ({
    ...c,
    parts: (c.parts || []).map(part => {
      if (!part || !part.videoMetadata) return part;
      const { videoMetadata, ...rest } = part;
      return rest;
    })
  }));
}

async function partsForKey(contents, ki) {
  return Promise.all(contents.map(async c => ({
    ...c,
    parts: await Promise.all((c.parts || []).map(async part => {
      const uri = part.fileData && part.fileData.fileUri;
      const media = uri && uploadedMedia.get(uri);
      if (!media) return part;
      if (!media.byKey.has(ki)) {
        console.log(`[Gemini] ⬆️  Enviando o vídeo de novo para a chave ${ki + 1}`);
        media.byKey.set(ki, uploadFileWithClient(geminiClients[ki], media.buffer, media.mimeType, media.type));
      }
      const ref = await media.byKey.get(ki);
      return { ...part, fileData: { fileUri: ref.uri, mimeType: part.fileData.mimeType } };
    }))
  })));
}

/**
 * Faz o pedido ao Gemini tentando cada chave (e depois cada modelo reserva).
 * Limite/cota ou chave inválida → bloqueia aquela chave por um tempo e passa à próxima.
 */
async function generateWithRotation(request) {
  if (geminiClients.length === 0) throw new Error('Nenhuma chave do Gemini configurada (GEMINI_API_KEYS)');
  let lastErr = null;
  let onlyQuota = true;
  let activeContents = request.contents;

  for (const model of MODELS) {
    for (let n = 0; n < geminiClients.length; n++) {
      const ki = (currentKey + n) % geminiClients.length;
      const slot = `${ki}#${model}`;
      if ((blockedUntil.get(slot) || 0) > Date.now()) continue;
      let c = null;
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const contents = await partsForKey(activeContents, ki);
          const response = await geminiClients[ki].models.generateContent({
            ...request, model, contents, config: adaptConfigForModel(request.config, model)
          });
          if (ki !== currentKey) console.log(`[Gemini] 🔁 Agora usando a chave ${ki + 1}`);
          if (model !== MODELS[0]) console.log(`[Gemini] 🔁 Respondido pelo modelo reserva ${model}`);
          currentKey = ki;
          return response;
        } catch (err) {
          // Fallback defensivo caso algum modelo/endpoint rejeite videoMetadata.fps
          if (/video_?metadata|fps/i.test(String(err?.message || '')) && activeContents === request.contents) {
            console.warn('[Gemini] ⚠️  Modelo rejeitou videoMetadata — repetindo sem fps customizado');
            activeContents = stripVideoMetadata(request.contents);
            continue;
          }
          c = classifyGeminiError(err);
          lastErr = err;
          if (c.kind === 'other') throw err;
          console.warn(`[Gemini] ⚠️  Chave ${ki + 1} / ${model}: ${c.kind}${c.daily ? ' (limite diário)' : ''} — ${String(err.message || '').slice(0, 160)}`);
          if (c.kind !== 'overloaded' || attempt === 2) break;
          await new Promise(r => setTimeout(r, 800));
        }
      }
      if (c && c.kind !== 'quota') onlyQuota = false;
      if (c && c.blockMs) blockedUntil.set(slot, Date.now() + c.blockMs);
      if (c && (c.kind === 'model' || c.kind === 'overloaded')) break;
    }
  }
  const err = lastErr || new Error('Todas as chaves do Gemini estão no limite agora');
  err.allKeysBlocked = true;
  if (onlyQuota) err.isDailyQuota = true;
  throw err;
}

const ai = { models: { generateContent: generateWithRotation } };

// ========================================================================
// Schemas Otimizados
// ========================================================================
// FAST_RECIPE_SCHEMA: sem "falas_ingredientes" → reduz ~35-50% dos tokens de saída
// em legendas, textos, traduções e vídeos curtos (<3 min), deixando a resposta bem mais rápida!
// LONG_RECIPE_SCHEMA: inclui "falas_ingredientes" apenas para vídeos longos (>=3 min)
// onde os ingredientes são citados aos poucos ao longo do vídeo.

const BASE_RECIPE_PROPERTIES = {
  erro: { type: Type.STRING, description: "Fill ONLY if there is no recipe in the content. Leave empty or omit on success." },
  titulo: { type: Type.STRING },
  rendimento: { type: Type.STRING },
  calorias_totais: { type: Type.STRING },
  ingredientes: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        secao: { type: Type.STRING, description: "Section name in the target language (e.g. 'Main', 'Dough', 'Sauce')" },
        itens: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              descricao: { type: Type.STRING },
              kcal: { type: Type.STRING }
            }
          }
        }
      }
    }
  },
  modo_preparo: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        secao: { type: Type.STRING },
        passos: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    }
  }
};

const FAST_RECIPE_SCHEMA = {
  type: Type.OBJECT,
  properties: BASE_RECIPE_PROPERTIES,
  // Escrever modo_preparo antes de ingredientes ajuda a IA a não esquecer nenhum ingrediente sem custar tokens extras.
  propertyOrdering: ['erro', 'titulo', 'rendimento', 'modo_preparo', 'ingredientes', 'calorias_totais']
};

const LONG_RECIPE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ...BASE_RECIPE_PROPERTIES,
    falas_ingredientes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Briefly list each spoken or on-screen quote mentioning an ingredient and its quantity in order."
    }
  },
  propertyOrdering: ['erro', 'titulo', 'rendimento', 'falas_ingredientes', 'modo_preparo', 'ingredientes', 'calorias_totais']
};

const INGREDIENTS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ingredientes: BASE_RECIPE_PROPERTIES.ingredientes,
    calorias_totais: { type: Type.STRING }
  },
  propertyOrdering: ['ingredientes', 'calorias_totais']
};

// Vídeo a partir de 10 minutos é "longo": a tela avisa que pode demorar mais.
const LONG_VIDEO_SECONDS = 600;
// Vídeos a partir de 3 minutos usam o rascunho "falas_ingredientes" para não perder quantidades.
const SCRATCHPAD_VIDEO_SECONDS = 180;

// FPS adaptativo para reduzir tokens de vídeo em 50-75% sem alterar o áudio!
function chooseVideoFps(videoSeconds) {
  if (!videoSeconds || videoSeconds <= 45) return 1.0;
  if (videoSeconds <= 180) return 0.5;
  if (videoSeconds <= 480) return 0.35;
  return 0.25;
}

// Lê a duração (em segundos) direto do arquivo MP4 (caixa "mvhd").
function mp4DurationSeconds(buffer) {
  try {
    const i = buffer.indexOf('mvhd');
    if (i < 0) return 0;
    const version = buffer[i + 4];
    const timescale = version === 1 ? buffer.readUInt32BE(i + 24) : buffer.readUInt32BE(i + 16);
    const duration = version === 1 ? Number(buffer.readBigUInt64BE(i + 28)) : buffer.readUInt32BE(i + 20);
    return timescale ? duration / timescale : 0;
  } catch (e) {
    return 0;
  }
}

function safeParseJson(raw) {
  const cleaned = String(raw || '').replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '').trim();
  return JSON.parse(cleaned);
}

// Quantos ingredientes vieram SEM quantidade (suporte multilíngue!).
function ingredientsWithoutQuantity(recipe) {
  const items = (recipe?.ingredientes || []).flatMap(sec => (sec && sec.itens) || []);
  return { total: items.length, missing: items.filter(it => !MULTILINGUAL_QTY_RE.test(it.descricao || '')).length };
}

function withKcal(v) {
  if (v === undefined || v === null) return v;
  const str = String(v).trim();
  return /^[~≈]?\s*[\d.,]+$/.test(str) ? `${str} kcal` : str;
}

function normalizeRecipe(recipe, locale) {
  if (!recipe) return recipe;
  delete recipe.falas_ingredientes;
  if (recipe.calorias_totais) recipe.calorias_totais = withKcal(recipe.calorias_totais);
  for (const sec of recipe.ingredientes || []) {
    for (const it of (sec && sec.itens) || []) if (it.kcal) it.kcal = withKcal(it.kcal);
  }
  if (locale) {
    recipe._locale = locale.code;
    recipe._unitLabel = locale.unitLabel;
  }
  return recipe;
}

function hasSteps(recipe) {
  return Array.isArray(recipe?.modo_preparo) && recipe.modo_preparo.some(sec => sec && Array.isArray(sec.passos) && sec.passos.length > 0);
}

// ========================================================================
// Retry com Backoff enxuto (generateWithRotation já faz rodízio de chaves/modelos)
// ========================================================================

async function callGeminiWithRetry(requestFn, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (err) {
      const status = err?.status || err?.httpStatusCode || err?.code;
      const isRetryable = [503, 429, 'UNAVAILABLE', 'RESOURCE_EXHAUSTED'].includes(status)
        || (err.message && (err.message.includes('503') || err.message.includes('429') || err.message.includes('high demand') || err.message.includes('overloaded')));

      if (err.isDailyQuota) throw err;

      if (isRetryable && attempt < maxRetries) {
        const delay = attempt * 1200;
        console.warn(`[Gemini] ⚠️  Tentativa ${attempt}/${maxRetries} falhou (${status || err.message}). Retentando em ${delay / 1000}s...`);
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
}

// ========================================================================
// Cache em Memória por (URL + Idioma) e Cache Base Cross-Idioma
// ========================================================================

const recipeCache = new Map();     // "url::locale" → { data, timestamp }
const baseRecipeCache = new Map(); // "url" → { data, timestamp } (permite traduzir em ~1s sem baixar o vídeo!)
const CACHE_MAX_SIZE = 500;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getCacheKey(url) {
  return String(url || '').replace(/[?#].*/, '').replace(/\/$/, '').trim().toLowerCase();
}

function getLocaleCacheKey(url, localeCode) {
  return `${getCacheKey(url)}::${localeCode}`;
}

function getCachedRecipe(url, localeCode) {
  const key = getLocaleCacheKey(url, localeCode);
  const entry = recipeCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    recipeCache.delete(key);
    return null;
  }
  console.log(`[Cache] ✅ HIT (${localeCode}) — retornando receita do cache`);
  return entry.data;
}

function getBaseCachedRecipe(url) {
  const key = getCacheKey(url);
  const entry = baseRecipeCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    baseRecipeCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedRecipe(url, localeCode, data) {
  const key = getLocaleCacheKey(url, localeCode);
  if (recipeCache.size >= CACHE_MAX_SIZE) {
    recipeCache.delete(recipeCache.keys().next().value);
  }
  const cleanCopy = { ...data };
  delete cleanCopy._quota;
  recipeCache.set(key, { data: cleanCopy, timestamp: Date.now() });

  const baseKey = getCacheKey(url);
  if (baseRecipeCache.size >= CACHE_MAX_SIZE) {
    baseRecipeCache.delete(baseRecipeCache.keys().next().value);
  }
  baseRecipeCache.set(baseKey, { data: cleanCopy, timestamp: Date.now() });
  console.log(`[Cache] 💾 Armazenado (${localeCode}) (${recipeCache.size}/${CACHE_MAX_SIZE})`);
}

// Adapta instantaneamente (~1s) uma receita já extraída em cache para outro idioma e país!
async function adaptCachedRecipeToLocale(baseRecipe, locale) {
  console.log(`[Cache-Translate] ⚡ Adaptando receita em cache para ${locale.code} (${locale.country})...`);
  const t0 = Date.now();
  const payload = {
    titulo: baseRecipe.titulo,
    rendimento: baseRecipe.rendimento,
    calorias_totais: baseRecipe.calorias_totais,
    ingredientes: baseRecipe.ingredientes,
    modo_preparo: baseRecipe.modo_preparo
  };

  const response = await callGeminiWithRetry(() => ai.models.generateContent({
    model: MODEL,
    contents: [{
      role: 'user',
      parts: [{
        text: `Translate and localize the following extracted recipe JSON into ${locale.languageName} for a cook in ${locale.country}.
- Convert ALL ingredient quantities and oven temperatures to ${locale.country}'s measurement system: ${locale.unitInstructions}
- Keep every single ingredient and step faithful to the source JSON — do NOT add or drop ingredients.
- Preserve calories (kcal).

Source recipe JSON:
${JSON.stringify(payload)}`
      }]
    }],
    config: {
      systemInstruction: buildSystemInstruction(locale),
      responseMimeType: "application/json",
      responseSchema: FAST_RECIPE_SCHEMA,
      thinkingConfig: { thinkingBudget: 0 },
      temperature: 0,
      maxOutputTokens: 4096
    }
  }));

  const adapted = safeParseJson(response.text);
  normalizeRecipe(adapted, locale);
  if (baseRecipe.creditos_autor) adapted.creditos_autor = baseRecipe.creditos_autor;
  console.log(`[Cache-Translate] ✅ Adaptada para ${locale.code} em ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return adapted;
}

// ========================================================================
// Gemini File API — Upload eficiente para arquivos grandes
// ========================================================================

async function uploadToGeminiFileAPI(rawBuffer, mimeType, type) {
  const ki = currentKey;
  const ref = await uploadFileWithClient(geminiClients[ki], rawBuffer, mimeType, type);
  uploadedMedia.set(ref.uri, {
    buffer: rawBuffer,
    mimeType,
    type,
    byKey: new Map([[ki, Promise.resolve(ref)]])
  });
  if (uploadedMedia.size > 20) uploadedMedia.delete(uploadedMedia.keys().next().value);
  return ref;
}

function scheduleUploadedFileCleanup(fileUri) {
  if (!fileUri) return;
  const media = uploadedMedia.get(fileUri);
  if (!media) return;
  uploadedMedia.delete(fileUri);
  for (const [ki, refPromise] of media.byKey.entries()) {
    Promise.resolve(refPromise)
      .then(ref => {
        if (ref && ref.name && geminiClients[ki]) {
          return geminiClients[ki].files.delete({ name: ref.name }).catch(() => {});
        }
      })
      .catch(() => {});
  }
}

async function uploadFileWithClient(client, rawBuffer, mimeType, type) {
  const ext = type === 'audio' ? 'mp3' : 'mp4';
  const tmpPath = path.join('/tmp', `gemini_upload_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`);

  try {
    fs.writeFileSync(tmpPath, rawBuffer);

    const sizeMB = (rawBuffer.length / (1024 * 1024)).toFixed(1);
    console.log(`[File API] ⬆️  Uploading ${sizeMB}MB ${type} to Gemini...`);

    const uploadStart = Date.now();
    const uploadResult = await client.files.upload({
      file: tmpPath,
      config: { mimeType, displayName: `tiktok_${type}_${Date.now()}` }
    });

    const uploadElapsed = ((Date.now() - uploadStart) / 1000).toFixed(1);
    console.log(`[File API] ✅ Upload concluído em ${uploadElapsed}s (${uploadResult.name})`);

    let file = uploadResult;
    const waitStart = Date.now();
    let polls = 0;
    while (file.state === 'PROCESSING') {
      if (Date.now() - waitStart > 120000) throw new Error('File API: timeout aguardando processamento');
      // Polling adaptativo: detecta conclusão bem mais rápido no começo (400ms → 800ms → 1500ms)
      const pollDelay = polls < 5 ? 400 : polls < 15 ? 800 : 1500;
      polls++;
      await new Promise(r => setTimeout(r, pollDelay));
      file = await client.files.get({ name: file.name });
    }
    console.log(`[File API] ✅ Arquivo pronto (${((Date.now() - waitStart) / 1000).toFixed(1)}s de processamento)`);

    if (file.state === 'FAILED') {
      throw new Error('File API: processamento do arquivo falhou');
    }

    return { uri: file.uri, name: file.name, mimeType: file.mimeType || mimeType };
  } finally {
    if (fs.existsSync(tmpPath)) {
      try { fs.unlinkSync(tmpPath); } catch (e) {}
    }
  }
}

async function transcribeSpeech(mediaPart) {
  const t0 = Date.now();
  const speechPart = { ...mediaPart, videoMetadata: { fps: 0.25 } };
  const response = await callGeminiWithRetry(() => ai.models.generateContent({
    model: MODEL,
    contents: [{
      role: 'user',
      parts: [
        speechPart,
        { text: 'Transcribe verbatim, word for word, EVERYTHING spoken in this video in its original spoken language, from start to finish, without summarizing or skipping numbers/quantities. Include any on-screen ingredient or quantity text in [brackets] where it appears. Reply ONLY with the transcription.' }
      ]
    }],
    config: {
      mediaResolution: MediaResolution.MEDIA_RESOLUTION_LOW,
      thinkingConfig: { thinkingBudget: 0 },
      temperature: 0,
      maxOutputTokens: 16000
    }
  }));
  const text = (response.text || '').trim();
  console.log(`[Transcrição] 📝 ${text.length} caracteres em ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return text;
}

// ========================================================================
// Resolução Ultra-Rápida de URLs encurtadas (vm.tiktok.com, vt.tiktok.com)
// ========================================================================
// Segue apenas o cabeçalho Location sem baixar o HTML inteiro do TikTok (~150ms vs ~2s)
// e deduplica pedidos simultâneos pelo mesmo link curto.

const shortUrlCache = new Map();
const SHORT_URL_TTL_MS = 10 * 60 * 1000;

async function resolveShortUrl(url) {
  if (!/^https?:\/\/(vm|vt)\.tiktok\.com\//i.test(url)) return url;

  const cached = shortUrlCache.get(url);
  if (cached && Date.now() - cached.ts < SHORT_URL_TTL_MS) {
    return cached.promise;
  }

  console.log('[URL] 🔗 Link encurtado detectado — resolvendo redirect (header-only)...');
  const t0 = Date.now();

  const promise = (async () => {
    let current = url;
    try {
      for (let hop = 0; hop < 5; hop++) {
        const res = await httpClient.get(current, {
          maxRedirects: 0,
          timeout: 4500,
          headers: { 'User-Agent': getRandomUserAgent() },
          validateStatus: () => true,
          responseType: 'stream'
        });
        if (res.data && typeof res.data.destroy === 'function') res.data.destroy();
        const loc = res.headers && res.headers.location;
        if (loc && res.status >= 300 && res.status < 400) {
          current = new URL(loc, current).toString();
          if (/tiktok\.com\/@[^/]+\/video\/\d+/i.test(current)) break;
        } else {
          break;
        }
      }
      console.log(`[URL] ✅ Resolvido em ${Date.now() - t0}ms → ${current}`);
      return current;
    } catch (err) {
      console.warn(`[URL] ⚠️  Falha ao resolver link encurtado (${err.message}) — usando URL original`);
      return url;
    }
  })();

  if (shortUrlCache.size > 300) shortUrlCache.delete(shortUrlCache.keys().next().value);
  shortUrlCache.set(url, { promise, ts: Date.now() });
  return promise;
}

// ========================================================================
// TikTok Video Download com AbortController e Fallback Paralelo
// ========================================================================

async function fetchTikWMMeta(url) {
  console.log('[TikWM] Buscando metadata...');
  const ua = getRandomUserAgent();

  const response = await httpClient.get('https://www.tikwm.com/api/', {
    params: { url, hd: 0 },
    timeout: 8000,
    headers: { 'User-Agent': ua }
  });

  if (response.data.code !== 0 || !response.data.data) {
    throw new Error(`TikWM retornou código ${response.data.code}: ${response.data.msg}`);
  }

  const data = response.data.data;
  if (!data.play) {
    throw new Error('TikWM: nenhuma URL de vídeo encontrada');
  }

  return {
    videoUrl: data.play,
    ua,
    author: data.author?.unique_id || null,
    title: data.title || null,
    description: data.title || '',
    duration: Number(data.duration) || 0,
    size: Number(data.size) || 0
  };
}

const metaCache = new Map();
const META_TTL_MS = 2 * 60 * 1000;

function peekCachedTikWMMeta(url) {
  const key = getCacheKey(url);
  const entry = metaCache.get(key);
  if (entry && Date.now() - entry.timestamp < META_TTL_MS) return entry.promise;
  return null;
}

async function getTikWMMeta(url) {
  const key = getCacheKey(url);
  const existing = peekCachedTikWMMeta(url);
  if (existing) {
    console.log('[TikWM] ✅ Dados do vídeo reaproveitados');
    return existing;
  }
  const promise = fetchTikWMMeta(url);
  if (metaCache.size > 200) metaCache.delete(metaCache.keys().next().value);
  metaCache.set(key, { promise, timestamp: Date.now() });
  promise.catch(() => metaCache.delete(key));
  return promise;
}

function downloadTimeoutMs(sizeBytes) {
  const sizeMB = (sizeBytes || 0) / (1024 * 1024);
  return Math.min(150000, Math.max(30000, 30000 + sizeMB * 1500));
}

async function downloadTikWMVideo(meta, signal) {
  console.log('[Video] ⬇️  Baixando vídeo SD...');
  const startTime = Date.now();

  const videoResponse = await httpClient({
    url: meta.videoUrl,
    method: 'GET',
    responseType: 'arraybuffer',
    timeout: downloadTimeoutMs(meta.size),
    headers: { 'User-Agent': meta.ua },
    signal
  });

  const sizeMB = (videoResponse.data.byteLength / (1024 * 1024)).toFixed(1);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`[Video] ✅ Download completo: ${sizeMB}MB em ${elapsed}s`);

  return {
    buffer: Buffer.from(videoResponse.data),
    mimeType: 'video/mp4',
    type: 'video',
    author: meta.author,
    title: meta.title,
    description: meta.description,
    duration: meta.duration
  };
}

async function downloadViaTikWMPost(url, signal) {
  console.log('[TikWM-POST] Tentando...');
  const ua = getRandomUserAgent();
  const response = await httpClient({
    method: 'post',
    url: 'https://www.tikwm.com/api/',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'User-Agent': ua,
      'Accept': 'application/json, text/javascript, */*; q=0.01',
      'Origin': 'https://www.tikwm.com',
      'Referer': 'https://www.tikwm.com/'
    },
    data: `url=${encodeURIComponent(url)}&count=12&cursor=0&web=1&hd=0`,
    timeout: 12000,
    signal
  });

  if (response.data.code !== 0 || !response.data.data) {
    throw new Error(`TikWM-POST retornou código ${response.data.code}: ${response.data.msg}`);
  }

  const data = response.data.data;
  const videoUrl = data.play;
  if (!videoUrl) throw new Error('TikWM-POST: Sem URL de vídeo');

  console.log('[TikWM-POST] ⬇️  Baixando vídeo...');
  const videoResponse = await httpClient({
    url: videoUrl,
    method: 'GET',
    responseType: 'arraybuffer',
    timeout: 120000,
    headers: { 'User-Agent': ua },
    signal
  });

  return {
    buffer: Buffer.from(videoResponse.data),
    mimeType: 'video/mp4',
    type: 'video',
    author: data.author?.unique_id || null,
    title: data.title || null,
    description: data.title || '',
    duration: Number(data.duration) || 0
  };
}

async function downloadViaTTSave(url, signal) {
  console.log('[TTSave] Tentando...');
  const ua = getRandomUserAgent();
  const response = await httpClient.post('https://ttsave.app/download',
    { id: url, locale: 'en', tt: 'ttsave' },
    {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': ua
      },
      timeout: 12000,
      signal
    }
  );

  const htmlData = typeof response.data === 'string' ? response.data : '';
  const downloadMatch = htmlData.match(/href="(https:\/\/[^"]*tiktokcdn[^"]*)"/) ||
    htmlData.match(/id="btn_without_watermark"[^>]*href="([^"]*)"/) ||
    htmlData.match(/href="(https:\/\/[^"]*\.mp4[^"]*)"/);

  if (!downloadMatch || !downloadMatch[1]) {
    throw new Error('TTSave: não encontrou link de download no HTML retornado');
  }

  const authorMatch = htmlData.match(/@([a-zA-Z0-9_.]+)/);
  const author = authorMatch ? authorMatch[1] : null;

  console.log('[TTSave] ⬇️  Baixando vídeo...');
  const videoResponse = await httpClient({
    url: downloadMatch[1],
    method: 'GET',
    responseType: 'arraybuffer',
    timeout: 120000,
    headers: { 'User-Agent': ua },
    signal
  });

  return {
    buffer: Buffer.from(videoResponse.data),
    mimeType: 'video/mp4',
    type: 'video',
    author: author ? `@${author}` : null,
    title: null,
    description: ''
  };
}

async function downloadViaTikCDN(url, signal) {
  console.log('[TikCDN] Tentando via tikcdn.io...');
  const ua = getRandomUserAgent();

  const formResponse = await httpClient.post('https://ssstik.io/abc?url=dl',
    `id=${encodeURIComponent(url)}&locale=en&tt=ssstik`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': ua,
        'Origin': 'https://ssstik.io',
        'Referer': 'https://ssstik.io/'
      },
      timeout: 12000,
      signal
    }
  );

  const html = typeof formResponse.data === 'string' ? formResponse.data : '';
  const downloadMatch = html.match(/href="(https:\/\/[^"]*(?:tikcdn|ssstik)[^"]*)"/) ||
    html.match(/href="(https:\/\/[^"]*\.mp4[^"]*)"/);

  if (!downloadMatch || !downloadMatch[1]) {
    throw new Error('TikCDN: não encontrou link de download');
  }

  const authorMatch = html.match(/@([a-zA-Z0-9_.]+)/);
  const author = authorMatch ? authorMatch[1] : null;
  const descMatch = html.match(/class="maintext"[^>]*>([^<]+)</);
  const description = descMatch ? descMatch[1].trim() : '';

  console.log('[TikCDN] ⬇️  Baixando vídeo...');
  const videoResponse = await httpClient({
    url: downloadMatch[1],
    method: 'GET',
    responseType: 'arraybuffer',
    timeout: 120000,
    headers: { 'User-Agent': ua, 'Referer': 'https://ssstik.io/' },
    signal
  });

  return {
    buffer: Buffer.from(videoResponse.data),
    mimeType: 'video/mp4',
    type: 'video',
    author: author ? `@${author}` : null,
    title: null,
    description
  };
}

async function downloadWithFallbacks(url, parentSignal) {
  const providers = [
    { name: 'TikWM-POST', fn: downloadViaTikWMPost },
    { name: 'TikCDN', fn: downloadViaTikCDN },
    { name: 'TTSave', fn: downloadViaTTSave }
  ];

  console.log('[Fallback] 🚀 Tentando ' + providers.length + ' provedores em paralelo...');
  const errors = [];
  const controllers = providers.map(() => new AbortController());

  const onParentAbort = () => controllers.forEach(c => c.abort());
  if (parentSignal) {
    if (parentSignal.aborted) onParentAbort();
    else parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }

  try {
    const winner = await Promise.any(providers.map((provider, idx) =>
      provider.fn(url, controllers[idx].signal).then(
        result => {
          // Cancela imediatamente os demais provedores que perderam a corrida
          controllers.forEach((c, j) => { if (j !== idx) c.abort(); });
          console.log(`[Fallback] ✅ Sucesso com ${provider.name} (${(result.buffer.length / (1024 * 1024)).toFixed(1)}MB)`);
          return result;
        },
        err => {
          const errMsg = err.message || String(err);
          if (err.code !== 'ERR_CANCELED') {
            console.error(`[Fallback] ❌ Falha em ${provider.name}: ${errMsg}`);
            errors.push(`${provider.name}: ${errMsg}`);
          }
          throw err;
        }
      )
    ));
    return winner;
  } catch (e) {
    // Promise.any só rejeita quando todos falham
  } finally {
    if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
  }

  const allErrors = errors.join('\n');
  const isRateLimit = /429|rate.?limit|too many|blocked|forbidden|403/i.test(allErrors);
  const downloadError = new Error(`Nenhum provedor conseguiu baixar o vídeo.\nDetalhes:\n${allErrors}`);
  downloadError.isRateLimit = isRateLimit;
  throw downloadError;
}

// ========================================================================
// Rota rápida pela legenda (Multilíngue + FAST_RECIPE_SCHEMA)
// ========================================================================

async function extractRecipeFromCaption(description, author, locale) {
  console.log(`[Smart Route] ⚡ Legenda contém receita — processando como TEXTO (${locale.code})`);
  const geminiStart = Date.now();

  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: MODEL,
      contents: [{
        role: 'user',
        parts: [{
          text: `Extract the recipe from this TikTok caption into ${locale.languageName}, adapting all measurements and oven temperatures to ${locale.country} (${locale.unitLabel}). Extract ingredients and steps ONLY from the text; estimate calories (kcal) per ingredient.\n\n${description}`
        }]
      }],
      config: {
        systemInstruction: buildSystemInstruction(locale),
        responseMimeType: "application/json",
        responseSchema: FAST_RECIPE_SCHEMA,
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0,
        maxOutputTokens: 4000
      }
    }));

    const textResult = safeParseJson(response.text);
    const geminiElapsed = ((Date.now() - geminiStart) / 1000).toFixed(1);
    console.log(`[Smart Route] ✅ Gemini-texto respondeu em ${geminiElapsed}s`);

    const hasIngredients = textResult.ingredientes
      && textResult.ingredientes.some(sec => sec.itens && sec.itens.length > 0);
    const hasRecipeSteps = hasSteps(textResult);

    if (!textResult.erro && textResult.titulo && hasIngredients && hasRecipeSteps) {
      normalizeRecipe(textResult, locale);
      if (author) {
        textResult.creditos_autor = author.startsWith('@') ? author : `@${author}`;
      }
      return textResult;
    }
    console.log('[Smart Route] ⚠️  Legenda incompleta — fallback para vídeo');
  } catch (captionErr) {
    console.warn(`[Smart Route] ⚠️  Falha no processamento da legenda: ${captionErr.message} — fallback para vídeo`);
  }
  return null;
}

// ========================================================================
// Helpers de URL e Metadados
// ========================================================================

function authorFromUrl(url) {
  const m = String(url || '').match(/tiktok\.com\/@([A-Za-z0-9_.]+)/i);
  return m ? m[1] : null;
}

function cleanTikTokUrl(url) {
  const urlMatch = String(url || '').match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) url = urlMatch[0];
  return String(url || '').replace(/[,.!?;:]+$/, '').trim();
}

async function fetchTikTokPageDuration(url) {
  const response = await httpClient.get(url, {
    timeout: 4500,
    headers: { 'User-Agent': getRandomUserAgent(), 'Accept-Language': 'en-US,en;q=0.9' },
    responseType: 'text'
  });
  const m = String(response.data || '').match(/"duration":(\d+)/);
  if (!m || !Number(m[1])) throw new Error('duração não encontrada na página');
  return Number(m[1]);
}

// ========================================================================
// API Routes
// ========================================================================

// Consulta a cota diária do usuário sem descontar
app.get('/api/quota', (req, res) => {
  const tzOffset = req.query.tzOffset ?? 0;
  const status = getQuotaStatus(req, tzOffset);
  res.json(publicQuotaShape(status));
});

// Lista os idiomas e padrões de medidas suportados
app.get('/api/locales', (req, res) => {
  res.json(Object.values(LOCALES).map(l => ({
    code: l.code,
    country: l.country,
    measurementSystem: l.measurementSystem,
    unitLabel: l.unitLabel,
    tempUnit: l.tempUnit
  })));
});

app.post('/api/recipe/audio', upload.single('audio'), async (req, res) => {
  const locale = resolveLocale(req.body?.locale);
  const tzOffset = req.body?.tzOffset ?? 0;

  if (!req.file) {
    return res.status(400).json({ error: getLocalizedError(locale.code, 'INVALID_INPUT') });
  }

  const filePath = req.file.path;
  const mimeType = req.file.mimetype || 'audio/mp3';

  const quotaStatus = getQuotaStatus(req, tzOffset);
  if (!quotaStatus.allowed) {
    if (fs.existsSync(filePath)) try { fs.unlinkSync(filePath); } catch (e) {}
    return res.status(429).json({
      error: getLocalizedError(locale.code, 'DAILY_LIMIT_REACHED'),
      errorCode: 'DAILY_LIMIT_REACHED',
      quota: publicQuotaShape(quotaStatus)
    });
  }

  try {
    const startTime = Date.now();
    console.log(`\n[Audio Upload] Processando (${locale.code}): ${filePath} (${mimeType})`);

    const fileBytes = fs.readFileSync(filePath);
    const base64Data = fileBytes.toString('base64');

    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: MODEL,
      contents: [{
        role: 'user',
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: `Extract the recipe from this audio into ${locale.languageName}, adapting all measurements and temperatures to ${locale.country} (${locale.unitLabel}). Estimate calories (kcal) per ingredient.` }
        ]
      }],
      config: {
        systemInstruction: buildSystemInstruction(locale),
        responseMimeType: "application/json",
        responseSchema: FAST_RECIPE_SCHEMA,
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0,
        maxOutputTokens: 4000
      }
    }));

    fs.unlinkSync(filePath);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[Gemini] ✅ Áudio processado em ${elapsed}s`);

    const recipeData = safeParseJson(response.text);
    normalizeRecipe(recipeData, locale);
    const updatedQuota = recordQuotaUsage(req, res, tzOffset);
    res.json({ ...recipeData, _quota: updatedQuota });
  } catch (error) {
    console.error('Error processing audio:', error);
    if (fs.existsSync(filePath)) try { fs.unlinkSync(filePath); } catch (e) {}
    res.status(500).json({
      error: getLocalizedError(locale.code, 'INTERNAL_ERROR'),
      errorCode: 'INTERNAL_ERROR',
      details: error.message
    });
  }
});

/**
 * Rota rápida (~1s) de metadados: informa duração para aviso de vídeo longo.
 * IMPORTANTE: NÃO dispara nova chamada ao TikWM — evita colidir com o limite de
 * 1 req/s do TikWM durante a chamada simultânea de /api/recipe/url!
 */
app.post('/api/recipe/info', async (req, res) => {
  const locale = resolveLocale(req.body?.locale);
  let url = cleanTikTokUrl(req.body?.url);
  if (!/tiktok\.com/i.test(url)) {
    return res.status(400).json({ error: getLocalizedError(locale.code, 'INVALID_URL'), errorCode: 'INVALID_URL' });
  }

  try {
    url = await resolveShortUrl(url);
    const cachedExact = getCachedRecipe(url, locale.code);
    if (cachedExact) return res.json({ cached: true, fastTranslate: false, duration: 0, longVideo: false });

    const cachedBase = getBaseCachedRecipe(url);
    if (cachedBase) return res.json({ cached: false, fastTranslate: true, duration: 0, longVideo: false, captionHasRecipe: true });

    // Se o TikWM já estiver no cache em memória, reaproveita sem fazer pedido extra
    const existingMetaPromise = peekCachedTikWMMeta(url);
    if (existingMetaPromise) {
      const meta = await existingMetaPromise.catch(() => null);
      if (meta) {
        return res.json({
          duration: meta.duration || null,
          longVideo: (meta.duration || 0) >= LONG_VIDEO_SECONDS,
          captionHasRecipe: captionLooksLikeRecipe(meta.description)
        });
      }
    }

    const duration = await fetchTikTokPageDuration(url);
    res.json({
      duration,
      longVideo: duration >= LONG_VIDEO_SECONDS,
      captionHasRecipe: false
    });
  } catch (err) {
    res.json({ duration: null, longVideo: false });
  }
});

// Promises em andamento por "url::locale" — pedidos repetidos esperam com 0ms de polling!
const inflightUrls = new Map();

app.post('/api/recipe/url', async (req, res) => {
  const locale = resolveLocale(req.body?.locale);
  const tzOffset = req.body?.tzOffset ?? 0;

  let url = cleanTikTokUrl(req.body?.url);
  if (!url) {
    return res.status(400).json({ error: getLocalizedError(locale.code, 'INVALID_INPUT'), errorCode: 'INVALID_INPUT' });
  }

  if (!/tiktok\.com/i.test(url)) {
    return res.status(400).json({
      error: getLocalizedError(locale.code, 'INVALID_URL'),
      errorCode: 'INVALID_URL'
    });
  }

  // Resolve link curto antes de checar cache e cota (evita duplicidade de link curto vs longo)
  url = await resolveShortUrl(url);
  const quotaUrlKey = getLocaleCacheKey(url, locale.code);

  // ── Verificar limite diário (3/dia) ANTES de gastar TikWM ou Gemini ──
  const quotaStatus = getQuotaStatus(req, tzOffset, quotaUrlKey);
  if (!quotaStatus.allowed) {
    console.log(`[Quota] 🚫 Limite diário atingido (${quotaStatus.used}/${quotaStatus.limit})`);
    return res.status(429).json({
      error: getLocalizedError(locale.code, 'DAILY_LIMIT_REACHED'),
      errorCode: 'DAILY_LIMIT_REACHED',
      quota: publicQuotaShape(quotaStatus)
    });
  }

  // ── 1. Cache exato (mesma URL + mesmo idioma/país) → resposta instantânea ──
  const cached = getCachedRecipe(url, locale.code);
  if (cached) {
    const updatedQuota = recordQuotaUsage(req, res, tzOffset, quotaUrlKey);
    return res.json({ ...cached, _quota: updatedQuota });
  }

  // ── 2. Cache cross-idioma (mesma URL já extraída em outro idioma) → traduz em ~1s sem baixar vídeo! ──
  const baseCached = getBaseCachedRecipe(url);
  if (baseCached) {
    try {
      const adapted = await adaptCachedRecipeToLocale(baseCached, locale);
      if (adapted && hasSteps(adapted)) {
        setCachedRecipe(url, locale.code, adapted);
        const updatedQuota = recordQuotaUsage(req, res, tzOffset, quotaUrlKey);
        return res.json({ ...adapted, _quota: updatedQuota });
      }
    } catch (translateErr) {
      console.warn(`[Cache-Translate] ⚠️  Falha ao traduzir cache (${translateErr.message}) — seguindo extração normal`);
    }
  }

  // ── 3. Pedido repetido em andamento → aguarda diretamente a Promise (0ms de atraso!) ──
  const inflightKey = getLocaleCacheKey(url, locale.code);
  if (inflightUrls.has(inflightKey)) {
    console.log(`[Inflight] 🔗 Unindo pedido duplicado para ${inflightKey}`);
    try {
      const sharedResult = await inflightUrls.get(inflightKey);
      if (sharedResult && sharedResult.ok) {
        const updatedQuota = recordQuotaUsage(req, res, tzOffset, quotaUrlKey);
        return res.json({ ...sharedResult.data, _quota: updatedQuota });
      }
      if (sharedResult && sharedResult.status) {
        return res.status(sharedResult.status).json(sharedResult.body);
      }
    } catch (e) {
      // Se o pedido original falhou com erro inesperado, segue abaixo
    }
  }

  // Cria a tarefa compartilhada para este (url + locale)
  const taskPromise = (async () => {
    const startTime = Date.now();
    const downloadAbort = new AbortController();
    let uploadedFileUri = null;

    console.log(`\n========================================`);
    console.log(`[URL] Processando (${locale.code} · ${locale.country}): ${url}`);
    console.log(`========================================`);

    // 1. Metadata do TikWM ganha 2s de vantagem (antes 4s). Se demorar, provedores
    //    alternativos correm em paralelo e quem vencer cancela os outros.
    const metaPromise = getTikWMMeta(url).catch(metaErr => {
      console.warn(`[TikWM] ⚠️  ${metaErr.message} — usando provedores alternativos`);
      return null;
    });

    let meta = await Promise.race([
      metaPromise,
      new Promise(r => setTimeout(() => r(undefined), 2000))
    ]);

    if (meta && meta.duration) {
      console.log(`[TikWM] 🎬 Vídeo de ${Math.round(meta.duration / 60)} min (${(meta.size / (1024 * 1024)).toFixed(1)}MB)`);
    }

    let mediaPromise;
    if (meta) {
      mediaPromise = downloadTikWMVideo(meta, downloadAbort.signal).catch(err => {
        if (downloadAbort.signal.aborted) throw err;
        console.warn(`[Video] ⚠️  Download pelo TikWM falhou (${err.message}) — usando provedores alternativos`);
        return downloadWithFallbacks(url, downloadAbort.signal);
      });
    } else if (meta === null) {
      mediaPromise = downloadWithFallbacks(url, downloadAbort.signal);
    } else {
      console.warn('[TikWM] ⏳ Lento (>2s) — provedores alternativos começam em paralelo');
      meta = null;
      const raceAbort = new AbortController();
      const onOuterAbort = () => raceAbort.abort();
      downloadAbort.signal.addEventListener('abort', onOuterAbort, { once: true });
      mediaPromise = Promise.any([
        downloadWithFallbacks(url, raceAbort.signal).then(r => { raceAbort.abort(); return r; }),
        metaPromise.then(m => {
          if (!m) throw new Error('TikWM sem dados');
          return downloadTikWMVideo(m, raceAbort.signal).then(r => { raceAbort.abort(); return r; });
        })
      ]).catch(e => { throw (e.errors && e.errors[0]) || e; });
    }
    mediaPromise.catch(() => {});

    // 2. ROTA RÁPIDA: legenda com receita (em QUALQUER idioma) → responde em 1-3s e cancela download!
    if (meta && captionLooksLikeRecipe(meta.description)) {
      const captionRecipe = await extractRecipeFromCaption(meta.description, authorFromUrl(url) || meta.author, locale);
      if (captionRecipe) {
        downloadAbort.abort(); // Para imediatamente o download do vídeo em segundo plano!
        setCachedRecipe(url, locale.code, captionRecipe);
        const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`\n🏁 TOTAL: ${totalElapsed}s [FAST PATH — legenda ${locale.code}]\n`);
        return { ok: true, data: captionRecipe };
      }
    }

    // 3. Esperar o download do vídeo
    let mediaData;
    try {
      mediaData = await mediaPromise;
    } catch (downloadError) {
      console.error('[Download] ❌ Todos os provedores falharam:', downloadError.message);
      const errorCode = downloadError.isRateLimit ? 'DOWNLOAD_BLOCKED' : 'DOWNLOAD_FAILED';
      return {
        ok: false,
        status: 400,
        body: {
          error: getLocalizedError(locale.code, errorCode),
          errorCode,
          debug_error: downloadError.message
        }
      };
    }

    const downloadElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[Download] ⏱️  ${downloadElapsed}s (${mediaData.type})`);

    // Legenda vinda de provedor alternativo (TikWM tinha falhado)
    if (!meta && captionLooksLikeRecipe(mediaData.description)) {
      const captionRecipe = await extractRecipeFromCaption(mediaData.description, authorFromUrl(url) || mediaData.author, locale);
      if (captionRecipe) {
        setCachedRecipe(url, locale.code, captionRecipe);
        const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`\n🏁 TOTAL: ${totalElapsed}s (download: ${downloadElapsed}s) [FAST PATH — legenda ${locale.code}]\n`);
        return { ok: true, data: captionRecipe };
      }
    }

    // ── 4. ROTA PADRÃO: Processar VÍDEO com Gemini (FPS adaptativo + Schema enxuto) ──
    const geminiStart = Date.now();
    const mediaSizeMB = mediaData.buffer.length / (1024 * 1024);
    const USE_FILE_API_THRESHOLD_MB = 14;

    const videoSeconds = mediaData.duration || mp4DurationSeconds(mediaData.buffer);
    const isLongVideo = videoSeconds ? videoSeconds >= LONG_VIDEO_SECONDS : mediaSizeMB > 30;
    const useScratchpad = videoSeconds ? videoSeconds >= SCRATCHPAD_VIDEO_SECONDS : mediaSizeMB > 10;
    const videoFps = chooseVideoFps(videoSeconds);
    const activeSchema = useScratchpad ? LONG_RECIPE_SCHEMA : FAST_RECIPE_SCHEMA;

    console.log(`[Gemini] Processando ${mediaData.type} (${videoSeconds ? Math.round(videoSeconds) + 's' : mediaSizeMB.toFixed(1) + 'MB'}, fps=${videoFps}, schema=${useScratchpad ? 'long' : 'fast'}, locale=${locale.code}) com ${MODEL}...`);

    const scratchpadHint = useScratchpad
      ? ' First note spoken/on-screen ingredient quotes briefly in "falas_ingredientes", then build the ingredients list from them.'
      : '';

    const promptText = `Extract the culinary recipe from this TikTok video into ${locale.languageName} for a cook in ${locale.country}.
- Convert ALL measurements and oven temperatures to ${locale.country}'s units (${locale.unitLabel}), e.g. ${locale.exampleIngredients}.
- Include the exact quantity for every ingredient whenever spoken, shown on screen, or written in the caption (never leave only the ingredient name if a quantity was given).${scratchpadHint}
- Ingredients and steps must come ONLY from the video/caption. Estimate calories (kcal) per ingredient.${mediaData.description ? `\n\n--- VIDEO CAPTION ---\n${mediaData.description}` : ''}`;

    let contentParts;
    const videoMetaObj = videoFps < 1.0 ? { videoMetadata: { fps: videoFps } } : {};

    if (mediaSizeMB > USE_FILE_API_THRESHOLD_MB) {
      console.log(`[Gemini] Arquivo grande (${mediaSizeMB.toFixed(1)}MB) — usando File API`);
      const fileRef = await uploadToGeminiFileAPI(mediaData.buffer, mediaData.mimeType, mediaData.type);
      uploadedFileUri = fileRef.uri;
      contentParts = [
        { fileData: { fileUri: fileRef.uri, mimeType: fileRef.mimeType }, ...videoMetaObj },
        { text: promptText }
      ];
    } else {
      console.log(`[Gemini] Arquivo pequeno (${mediaSizeMB.toFixed(1)}MB) — usando inline`);
      contentParts = [
        { inlineData: { data: mediaData.buffer.toString('base64'), mimeType: mediaData.mimeType }, ...videoMetaObj },
        { text: promptText }
      ];
    }

    const systemInstruction = buildSystemInstruction(locale);

    try {
      const askRecipe = () => callGeminiWithRetry(() => ai.models.generateContent({
        model: MODEL,
        contents: [{ role: 'user', parts: contentParts }],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: activeSchema,
          mediaResolution: MediaResolution.MEDIA_RESOLUTION_LOW,
          thinkingConfig: { thinkingBudget: isLongVideo ? 1024 : 0 },
          temperature: 0,
          maxOutputTokens: isLongVideo ? 8192 : 4096
        }
      }));

      let recipeData = null;
      for (let tentativa = 1; tentativa <= 2; tentativa++) {
        const response = await askRecipe();
        const raw = String(response.text || '');
        try {
          recipeData = safeParseJson(raw);
        } catch (parseErr) {
          recipeData = null;
        }
        const ok = recipeData && !(recipeData.erro && !hasSteps(recipeData))
          && Array.isArray(recipeData.modo_preparo) && hasSteps(recipeData);
        if (ok || (recipeData && recipeData.erro && !hasSteps(recipeData))) break;
        console.warn(`[Gemini] ⚠️  Resposta incompleta (tentativa ${tentativa}/2): fim=${response.candidates?.[0]?.finishReason}`);
        if (Date.now() - startTime > 200000) break;
      }

      if (!recipeData) throw new Error('JSON inválido na resposta da IA');
      if (recipeData.erro && hasSteps(recipeData)) delete recipeData.erro;
      if (!recipeData.titulo && hasSteps(recipeData)) {
        recipeData.titulo = (mediaData.title || locale.defaultTitle).replace(/#\S+/g, '').trim() || locale.defaultTitle;
      }
      if (!Array.isArray(recipeData.ingredientes)) recipeData.ingredientes = [];

      const geminiElapsed = ((Date.now() - geminiStart) / 1000).toFixed(1);
      console.log(`[Gemini] ✅ Resposta em ${geminiElapsed}s`);

      if (recipeData.erro) {
        console.warn(`[Gemini] ⚠️  Nenhuma receita encontrada: ${recipeData.erro}`);
        const isCompilation = /múltiplas|compilação|várias receitas|multiple|compilation|varias recetas|plusieurs recettes|mehrere rezepte/i.test(recipeData.erro);
        const errorCode = isCompilation ? 'MULTIPLE_RECIPES' : 'NO_RECIPE';
        return {
          ok: false,
          status: 400,
          body: { error: getLocalizedError(locale.code, errorCode), errorCode }
        };
      }

      if (!recipeData.titulo || !recipeData.ingredientes || !recipeData.modo_preparo) {
        return {
          ok: false,
          status: 400,
          body: { error: getLocalizedError(locale.code, 'NO_RECIPE'), errorCode: 'NO_RECIPE' }
        };
      }

      // ── Reparo de ingredientes sem quantidade (agora multilíngue) ──
      const elapsedSoFar = Date.now() - startTime;
      const qty = ingredientsWithoutQuantity(recipeData);
      const needsFix = qty.total === 0
        || (isLongVideo ? qty.missing > 0 : qty.missing / qty.total > 0.5);

      if (needsFix && elapsedSoFar < 220000) {
        console.warn(`[Gemini] ⚠️  Ingredientes: ${qty.total} itens, ${qty.missing} sem quantidade — refazendo lista`);
        const fixStart = Date.now();
        try {
          const falas = (recipeData.falas_ingredientes || []).filter(Boolean);
          const transcript = falas.length >= 2
            ? falas.join('\n')
            : await transcribeSpeech(contentParts[0]).catch(() => '');
          const source = transcript
            ? `--- VIDEO TRANSCRIPT ---\n${transcript}`
            : '--- SOURCE IS THE VIDEO ABOVE: watch and listen carefully to the entire video ---';

          const ingResponse = await callGeminiWithRetry(() => ai.models.generateContent({
            model: MODEL,
            contents: [{
              role: 'user',
              parts: [
                ...(transcript ? [] : [contentParts[0]]),
                {
                  text: `Build the COMPLETE ingredients list for "${recipeData.titulo}" in ${locale.languageName}, with exact quantities converted to ${locale.country} units (${locale.unitLabel}), e.g. ${locale.exampleIngredients}.
- Check the entire content: quantities may be mentioned later while cooking.
- If a quantity was truly never mentioned, use "${locale.toTaste}" or "${locale.unspecifiedQty}".
- Do NOT invent ingredients or quantities. Estimate calories (kcal) per ingredient.

${source}
${mediaData.description ? `\n--- VIDEO CAPTION ---\n${mediaData.description}\n` : ''}
--- EXTRACTED STEPS ---
${JSON.stringify(recipeData.modo_preparo)}`
                }
              ]
            }],
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: INGREDIENTS_SCHEMA,
              mediaResolution: MediaResolution.MEDIA_RESOLUTION_LOW,
              thinkingConfig: { thinkingBudget: transcript ? 1024 : 2048 },
              temperature: 0,
              maxOutputTokens: 8192
            }
          }));

          const ingData = safeParseJson(ingResponse.text);
          const newQty = ingredientsWithoutQuantity(ingData);
          if (newQty.total > 0 && (qty.total === 0 || newQty.missing < qty.missing)) {
            recipeData.ingredientes = ingData.ingredientes;
            if (ingData.calorias_totais) recipeData.calorias_totais = ingData.calorias_totais;
            console.log(`[Gemini] ✅ Lista refeita: ${newQty.total} itens, ${newQty.missing} sem quantidade (${((Date.now() - fixStart) / 1000).toFixed(1)}s)`);
          }
        } catch (fixErr) {
          console.warn(`[Gemini] ⚠️  Falha ao refazer os ingredientes: ${fixErr.message}`);
        }
      }

      normalizeRecipe(recipeData, locale);

      const author = authorFromUrl(url) || mediaData.author;
      if (author) {
        recipeData.creditos_autor = author.startsWith('@') ? author : `@${author}`;
      }

      setCachedRecipe(url, locale.code, recipeData);

      const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`\n🏁 TOTAL: ${totalElapsed}s (download: ${downloadElapsed}s, gemini: ${geminiElapsed}s, locale: ${locale.code})\n`);

      return { ok: true, data: recipeData };
    } finally {
      if (uploadedFileUri) scheduleUploadedFileCleanup(uploadedFileUri);
    }
  })();

  inflightUrls.set(inflightKey, taskPromise);

  try {
    const result = await taskPromise;
    if (result.ok) {
      const updatedQuota = recordQuotaUsage(req, res, tzOffset, quotaUrlKey);
      return res.json({ ...result.data, _quota: updatedQuota });
    }
    return res.status(result.status || 400).json(result.body);
  } catch (error) {
    console.error('[Error] ❌ Erro ao processar URL:', error.message || error);
    if (error.stack) console.error('[Error] Stack:', error.stack);

    let errorCode = 'INTERNAL_ERROR';
    const msg = error.message || '';

    if (error.isDailyQuota) {
      errorCode = 'AI_DAILY_LIMIT';
      console.error('[Gemini] ❌ TODAS AS CHAVES NO LIMITE — adicione mais chaves em GEMINI_API_KEYS');
    } else if (msg.includes('timeout') || msg.includes('ETIMEDOUT') || msg.includes('ECONNABORTED')) {
      errorCode = 'TIMEOUT';
    } else if (msg.includes('Unterminated string') || msg.includes('JSON') || msg.includes('Unexpected token')) {
      errorCode = 'AI_TRUNCATED';
    } else if (msg.includes('503') || msg.includes('429') || msg.includes('overloaded') || msg.includes('RESOURCE_EXHAUSTED')) {
      errorCode = 'AI_OVERLOADED';
    } else if (msg.includes('SAFETY') || msg.includes('blocked')) {
      errorCode = 'SAFETY_BLOCKED';
    } else if (msg.includes('File API') || msg.includes('upload')) {
      errorCode = 'UPLOAD_FAILED';
    }

    res.status(500).json({
      error: getLocalizedError(locale.code, errorCode),
      errorCode,
      details: error.message
    });
  } finally {
    inflightUrls.delete(inflightKey);
  }
});

app.post('/api/recipe/text', async (req, res) => {
  const { text, locale: rawLocale, tzOffset = 0 } = req.body || {};
  const locale = resolveLocale(rawLocale);
  if (!text) return res.status(400).json({ error: getLocalizedError(locale.code, 'INVALID_INPUT') });

  const quotaStatus = getQuotaStatus(req, tzOffset);
  if (!quotaStatus.allowed) {
    return res.status(429).json({
      error: getLocalizedError(locale.code, 'DAILY_LIMIT_REACHED'),
      errorCode: 'DAILY_LIMIT_REACHED',
      quota: publicQuotaShape(quotaStatus)
    });
  }

  try {
    const startTime = Date.now();
    console.log(`\n[Text] Processando texto (${text.length} chars, ${locale.code})...`);

    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: MODEL,
      contents: [{
        role: 'user',
        parts: [{
          text: `Extract the recipe from the text below into ${locale.languageName}, adapting all measurements and temperatures to ${locale.country} (${locale.unitLabel}). Extract ingredients and steps ONLY from the text; estimate calories (kcal) per ingredient.\n\n${text}`
        }]
      }],
      config: {
        systemInstruction: buildSystemInstruction(locale),
        responseMimeType: "application/json",
        responseSchema: FAST_RECIPE_SCHEMA,
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0,
        maxOutputTokens: 4000
      }
    }));

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[Gemini] ✅ Texto processado em ${elapsed}s`);

    const recipeData = safeParseJson(response.text);
    normalizeRecipe(recipeData, locale);
    const updatedQuota = recordQuotaUsage(req, res, tzOffset);
    res.json({ ...recipeData, _quota: updatedQuota });
  } catch (error) {
    console.error('Error processing text:', error);
    res.status(500).json({
      error: getLocalizedError(locale.code, 'INTERNAL_ERROR'),
      errorCode: 'INTERNAL_ERROR',
      details: error.message
    });
  }
});

const PORT = process.env.PORT || 3001;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}
module.exports = app;
