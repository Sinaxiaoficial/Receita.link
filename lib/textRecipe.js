'use strict';

// ========================================================================
// Leitor de receita escrita (legenda, descrição, transcrição) SEM IA.
// ========================================================================
// Muitos vídeos trazem a receita pronta na descrição ("Ingredientes: ... Modo de
// preparo: ..."). Quando isso acontece, não precisa gastar o Gemini: este arquivo
// separa ingredientes e passos só com regras. Se o texto não tiver receita clara,
// devolve null e o servidor usa a IA.

const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{FE0F}\u{200D}]/gu;
const BULLET_RE = /^[\s\-–—•·▪◦●○■□▶►➤◈✓✔*>→]+/u;

const ING_WORDS = '(?:ingredientes?|ingredients?|ingr[ée]dients?|ingredienti|zutaten)';
const STEP_WORDS = '(?:modo\\s+de\\s+(?:preparo|fazer)|preparo|prepara[cç][aã]o|como\\s+fazer|instru[cç][õo]es|dire[cç][õo]es|instructions?|directions?|method|steps?|preparaci[oó]n|elaboraci[oó]n|procedimento|pr[ée]paration)';
const SUB = '(?:\\s+(?:d[aeo]s?|para\\s+(?:a|o|as|os)?|for(?:\\s+the)?|of(?:\\s+the)?)\\s+([^:\\n]{1,40}?))?';

const ING_HEAD = new RegExp(`^[^\\p{L}\\d]*${ING_WORDS}${SUB}\\s*([:：\\-–—])?\\s*(.*)$`, 'iu');
const STEP_HEAD = new RegExp(`^[^\\p{L}\\d]*${STEP_WORDS}${SUB}\\s*([:：\\-–—])?\\s*(.*)$`, 'iu');

const SECTION_WORDS = /^(massa|recheio|cobertura|calda|molho|tempero|caramelo|farofa|creme|ganache|base|brigadeiro|glac[êe]|empanado|marinada|acompanhamento|montagem|finaliza[cç][ãa]o|dough|filling|topping|sauce|frosting|glaze|crust|masa|relleno|cubierta|salsa)\b/i;

const JUNK_RE = /^[^\p{L}\d]*(inscreva|se inscreva|siga|me siga|follow|subscribe|curta|compartilhe|contato|parcerias?|redes sociais|receitas? completas?|baixe|link na bio|acesse|clique|cupom|an[úu]ncio|publi\b|apoie|doa[cç][ãa]o|pix\b|#|@)/iu;

function stripEmoji(s) {
  return String(s || '').replace(EMOJI_RE, ' ').replace(/\s{2,}/g, ' ').trim();
}

function normalize(text) {
  return String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(new RegExp('[\u00a0\u2028\u2029]', 'g'), ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/(^|\s)#[\p{L}\d_]+/gu, ' ')
    .replace(/[ \t]{2,}/g, ' ');
}

// Facebook/Instagram às vezes entregam tudo numa linha só: quebra antes dos títulos.
function explodeHeadings(text) {
  const heads = new RegExp(`(?<=\\S)\\s*(?<!\\b(?:de|do|da|como)\\s+)(?=(?:${ING_WORDS}|${STEP_WORDS})\\s*:)`, 'giu');
  return text.replace(heads, '\n');
}

function capitalize(s) {
  const t = String(s || '').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

function prettyTitle(raw) {
  let t = stripEmoji(String(raw || '')).replace(/(^|\s)#[\p{L}\d_]+/gu, ' ').replace(/\s{2,}/g, ' ').trim();
  t = t.replace(/\s*[-|–—]\s*(youtube|instagram|facebook|tiktok).*$/i, '').trim();
  const letters = t.replace(/[^\p{L}]/gu, '');
  if (letters.length > 3 && letters === letters.toUpperCase()) {
    const small = new Set(['de', 'da', 'do', 'das', 'dos', 'com', 'sem', 'e', 'a', 'o', 'para', 'em', 'no', 'na', 'ou', 'the', 'and', 'with', 'of', 'in']);
    t = t.toLowerCase().split(' ').map((w, i) => (i > 0 && small.has(w) ? w : capitalize(w))).join(' ');
  }
  return t.replace(/[!.]+$/, '').slice(0, 120).trim();
}

// ── Idioma (para saber se precisa traduzir) ─────────────────────────────
const LANG_HINTS = {
  pt: /\b(não|você|vocês|também|até|então|colher|colheres|xícaras?|ovos|forno|misture|adicione|leve|asse|bata|açúcar|farinha|manteiga|fogo)\b|ç|ões\b|ão\b/giu,
  en: /\b(the|and|with|until|minutes?|add|mix|stir|bake|cup|cups|tablespoons?|teaspoons?|eggs|butter|sugar|flour|oven|heat)\b/giu,
  es: /\b(huevos|cucharadas?|tazas?|horno|mezcla|agrega|hasta|minutos|azúcar|harina|mantequilla|las|los|una|con|para)\b|ñ|ción\b/giu
};

function detectLanguage(text) {
  const sample = String(text || '').slice(0, 4000);
  let best = 'unknown';
  let bestScore = 0;
  for (const [lang, re] of Object.entries(LANG_HINTS)) {
    const score = (sample.match(re) || []).length;
    if (score > bestScore) { best = lang; bestScore = score; }
  }
  return bestScore >= 3 ? best : 'unknown';
}

// ── Ingredientes numa linha só ──────────────────────────────────────────
const QTY_START = '(?:\\d+(?:[.,/]\\d+)?|[½¼¾⅓⅔])';
const UNIT_ONLY = /^\d+(?:[.,/]\d+)?\s*(?:g|kg|mg|ml|l|cl|dl|oz|lb|litros?|gramas?)\b\.?$/i;

function splitInlineIngredients(line) {
  // 1) separadores explícitos: emoji, bolinhas, ponto e vírgula
  const bySep = line.split(/\s*(?:[•·▪◦●○■□◈✓✔]|;|\s[-–—]\s|[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}])\s*/u).map(s => s.trim()).filter(Boolean);
  if (bySep.length >= 2) return bySep;
  // 2) sem separador: quebra antes de cada quantidade ("4 ovos 1 lata de leite")
  const re = new RegExp(`(?<=[\\p{L}\\)])\\s*(?=${QTY_START}\\s*(?:g\\b|kg\\b|ml\\b|l\\b|x[íi]caras?|colher|copos?|latas?|caixinhas?|caixas?|pitadas?|dentes?|pacotes?|unidades?|fatias?|\\p{L}{2,}))`, 'gu');
  const parts = [];
  let last = 0;
  let m;
  while ((m = re.exec(line)) !== null) {
    const before = line.slice(last, m.index);
    const after = line.slice(m.index + m[0].length);
    if (/(\+|\bou|\be|\bde|\bpor)\s*$/iu.test(before) || before.trim() === '') continue;
    // "395g cada" é a medida do item anterior, não um ingrediente novo
    if (/^\d+(?:[.,/]\d+)?\s*(?:g|kg|ml|l)\s+cada\b/i.test(after)) continue;
    parts.push(before.trim());
    last = m.index + m[0].length;
  }
  parts.push(line.slice(last).trim());
  // junta pedaços que são só medida ("395g") ao item anterior
  const merged = [];
  for (const p of parts.filter(Boolean)) {
    if (merged.length && UNIT_ONLY.test(p)) merged[merged.length - 1] += ` ${p}`;
    else merged.push(p);
  }
  return merged;
}

function isSectionLine(clean, rawLine) {
  const t = clean.replace(/[:：]\s*$/, '').trim();
  if (!t || t.length > 45) return null;
  if (/\d/.test(t)) return null;
  const endsColon = /[:：]\s*$/.test(clean);
  const allCaps = t.length >= 3 && t === t.toUpperCase() && /\p{L}/u.test(t) && t.split(/\s+/).length <= 4;
  const known = SECTION_WORDS.test(t) && t.split(/\s+/).length <= 4;
  if (endsColon || allCaps || known) return capitalize(t.toLowerCase().replace(/^para\s+(a|o|as|os)\s+/i, ''));
  return null;
}

function cleanItem(line) {
  return stripEmoji(line)
    .replace(BULLET_RE, '')
    .replace(/^\d{1,2}[.)]\s+(?=\S)/, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[;,]+$/, '')
    .trim();
}

function headingMatch(line, re, kind) {
  const m = stripEmoji(line).match(re);
  if (!m) return null;
  const sub = m[1] ? capitalize(m[1].replace(/[:\s]+$/, '').trim()) : null;
  const punct = m[2] || '';
  const rest = (m[3] || '').trim();
  // "Preparo: 15 minutos" é tempo, não título
  if (kind === 'step' && /^\d+\s*(min|h|hora|minutos)/i.test(rest)) return null;
  // sem dois-pontos, só vale se a linha for curta (um título de verdade)
  if (!punct && rest && stripEmoji(line).length > 45) return null;
  return { sub, rest };
}

function pushSection(list, name, item) {
  let sec = list.length ? list[list.length - 1] : null;
  if (!sec || sec.secao !== name) {
    sec = { secao: name, _items: [] };
    list.push(sec);
  }
  sec._items.push(item);
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+(?=[\p{Lu}\d])/u)
    .map(s => s.trim())
    .filter(Boolean);
}

/**
 * Lê uma receita de um texto. Devolve null se não achar ingredientes e passos.
 * Formato igual ao da IA: { titulo, rendimento?, ingredientes:[{secao,itens:[{descricao}]}], modo_preparo:[{secao,passos}] }
 */
function parseRecipeText(text, opts = {}) {
  const base = explodeHeadings(normalize(text));
  let lines = base.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return null;

  let ingStart = -1;
  let stepStart = -1;
  const blocks = []; // { kind, lines[] , sub }
  let current = null;
  const titleCandidates = [];

  for (const line of lines) {
    const ing = headingMatch(line, ING_HEAD, 'ing');
    const step = ing ? null : headingMatch(line, STEP_HEAD, 'step');
    if (ing) {
      current = { kind: 'ing', sub: ing.sub, lines: [] };
      blocks.push(current);
      if (ing.rest) current.lines.push(ing.rest);
      if (ingStart < 0) ingStart = blocks.length - 1;
      continue;
    }
    if (step) {
      current = { kind: 'step', sub: step.sub, lines: [] };
      blocks.push(current);
      if (step.rest) current.lines.push(step.rest);
      if (stepStart < 0) stepStart = blocks.length - 1;
      continue;
    }
    if (!current) {
      const t = stripEmoji(line);
      if (t && !JUNK_RE.test(t)) titleCandidates.push(t);
      continue;
    }
    current.lines.push(line);
  }

  // Sem título "Modo de preparo": passos numerados logo depois dos ingredientes
  if (stepStart < 0 && ingStart >= 0) {
    const blk = blocks[blocks.length - 1];
    const cut = blk.lines.findIndex((l, i) => i >= 2 && /^\W{0,3}\d{1,2}\s*[.)\-]\s+\p{L}/u.test(stripEmoji(l)));
    if (blk.kind === 'ing' && cut > 0) {
      const rest = blk.lines.splice(cut);
      blocks.push({ kind: 'step', sub: null, lines: rest });
    }
  }

  // ── Ingredientes ──
  const ingSections = [];
  let ingCount = 0;
  for (const blk of blocks.filter(b => b.kind === 'ing')) {
    let sectionName = blk.sub || 'Principal';
    const expanded = [];
    for (const l of blk.lines) {
      if (JUNK_RE.test(stripEmoji(l))) break;
      expanded.push(l);
    }
    // bloco numa linha só → quebra em itens
    const flat = expanded.length <= 2 ? expanded.flatMap(l => splitInlineIngredients(l)) : expanded.flatMap(l => {
      const emojiCount = (l.match(EMOJI_RE) || []).length;
      return emojiCount >= 2 ? splitInlineIngredients(l) : [l];
    });
    for (const l of flat) {
      const clean = cleanItem(l);
      if (!clean || clean.length < 2) continue;
      const sec = isSectionLine(clean, l);
      if (sec) { sectionName = sec; continue; }
      if (clean.length > 160) continue;
      pushSection(ingSections, sectionName, { descricao: clean });
      ingCount++;
    }
  }

  // ── Passos ──
  const stepSections = [];
  let stepCount = 0;
  for (const blk of blocks.filter(b => b.kind === 'step')) {
    let sectionName = blk.sub || 'Preparo';
    const kept = [];
    for (const l of blk.lines) {
      if (JUNK_RE.test(stripEmoji(l))) break;
      kept.push(l);
    }
    let items = kept.map(l => ({ clean: cleanItem(l), raw: l })).filter(x => x.clean);
    // um parágrafo só → separa por frases
    if (items.length <= 2 && items.some(x => x.clean.length > 140)) {
      const sentences = splitSentences(items.map(x => x.clean).join(' '));
      const merged = [];
      for (const s of sentences) {
        if (merged.length && merged[merged.length - 1].length < 25) merged[merged.length - 1] += ` ${s}`;
        else merged.push(s);
      }
      items = merged.map(s => ({ clean: s, raw: s }));
    }
    for (const it of items) {
      const sec = isSectionLine(it.clean, it.raw);
      if (sec) { sectionName = sec; continue; }
      pushSection(stepSections, sectionName, it.clean);
      stepCount++;
    }
  }

  if (ingCount < 2 || stepCount < 1) return null;
  // "Modo de preparo no vídeo": só uma frase dizendo que o preparo não está escrito
  if (stepCount === 1 && /\b(no v[íi]deo|in the video|en el v[íi]deo|veja o v[íi]deo|assista)\b/i.test(stepSections[0]._items[0])) return null;

  const titulo = prettyTitle(opts.title)
    || prettyTitle(titleCandidates.find(t => t.length >= 4 && t.length <= 90 && !/\d{3,}/.test(t)))
    || '';

  const joined = base;
  const yieldM = joined.match(/(?:rende|rendimento|por[cç][õo]es|serve|yield|servings?|porciones|rinde)\s*[:\-]?\s*(\d+[^\n.;,]{0,25})/i);
  let rendimento;
  if (yieldM) {
    const v = yieldM[1].trim();
    rendimento = /^\d+$/.test(v) ? `${v} porções` : v;
  }

  const recipe = {
    titulo: titulo || (opts.defaultTitle || 'Receita'),
    ...(rendimento ? { rendimento } : {}),
    ingredientes: ingSections.map(s => ({ secao: s.secao, itens: s._items })),
    modo_preparo: stepSections.map(s => ({ secao: s.secao, passos: s._items }))
  };
  return recipe;
}

// Teste rápido (sem montar a receita): o texto parece ter uma receita?
function looksLikeRecipeText(text) {
  const t = String(text || '');
  if (t.length < 80) return false;
  const hasIng = new RegExp(`${ING_WORDS}\\s*[:：]?`, 'i').test(t);
  const hasQty = /\d+\s*(?:g|kg|ml|l|x[íi]caras?|colher|cups?|tbsp|tsp|oz)\b|\bcolher|\bx[íi]cara|\btablespoon|\bteaspoon/i.test(t);
  return (hasIng && hasQty) || /modo\s+de\s+(?:preparo|fazer)/i.test(t);
}

module.exports = { parseRecipeText, looksLikeRecipeText, detectLanguage, prettyTitle, stripEmoji, splitInlineIngredients };
