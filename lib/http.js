'use strict';

const axios = require('axios');

// ── Proteção contra SSRF ──
// O servidor baixa páginas e vídeos de endereços que vêm de fora (links colados, páginas
// das redes, serviços de download). Nunca deixa esses pedidos irem para a rede interna
// (localhost, 10.x, 192.168.x, 169.254.x dos metadados da nuvem etc.).
function isPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  const v4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (h.includes(':')) return h === '::' || h === '::1' || /^f[cd]/.test(h) || /^fe[89ab]/.test(h) || h.startsWith('::ffff:');
  if (/^\d+$/.test(h) || /^0x/i.test(h)) return true; // IP escrito como número
  return false;
}

function assertPublicUrl(url) {
  let u;
  try { u = new URL(url); } catch (e) { throw new Error('endereço inválido'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('protocolo não permitido');
  if (isPrivateHost(u.hostname)) throw new Error('endereço interno bloqueado');
  return u;
}

// Vale para TODOS os pedidos feitos com axios no servidor (inclusive os redirecionamentos).
const MAX_DOWNLOAD = 150 * 1024 * 1024;
axios.defaults.maxContentLength = MAX_DOWNLOAD;
axios.defaults.maxBodyLength = MAX_DOWNLOAD;
axios.defaults.beforeRedirect = (options) => {
  if (isPrivateHost(options.hostname)) throw new Error('redirecionamento para endereço interno bloqueado');
};
axios.interceptors.request.use(config => {
  const full = config.baseURL && !/^https?:/i.test(config.url || '') ? config.baseURL + config.url : config.url;
  if (full) assertPublicUrl(full);
  return config;
});

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
const MOBILE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
// Os "rastreadores" de pré-visualização (WhatsApp, Facebook) recebem a página pública sem exigir login.
const CRAWLER_UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

async function fetchText(url, { ua = BROWSER_UA, headers = {}, timeout = 8000, maxRedirects = 5 } = {}) {
  const res = await axios.get(url, {
    timeout,
    maxRedirects,
    responseType: 'text',
    transformResponse: [d => d],
    headers: { 'User-Agent': ua, 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8', ...headers },
    validateStatus: s => s >= 200 && s < 300
  });
  return String(res.data || '');
}

async function fetchJson(url, opts = {}) {
  const text = await fetchText(url, { ...opts, headers: { Accept: 'application/json', ...(opts.headers || {}) } });
  return JSON.parse(text);
}

// Segue redirecionamentos e devolve o endereço final (links curtos, "share", fb.watch...).
async function resolveRedirect(url, { ua = BROWSER_UA, timeout = 7000 } = {}) {
  try {
    const res = await axios.get(url, {
      timeout,
      maxRedirects: 6,
      responseType: 'stream',
      headers: { 'User-Agent': ua },
      validateStatus: () => true
    });
    const finalUrl = res.request?.res?.responseUrl || url;
    if (res.data && res.data.destroy) res.data.destroy();
    return finalUrl;
  } catch (e) {
    return url;
  }
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&apos;': "'", '&nbsp;': ' ' };

function decodeHtml(s) {
  return String(s || '')
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27);/g, m => ENTITIES[m] || m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function htmlToText(html) {
  return decodeHtml(
    String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|h\d)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  ).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Texto de dentro de uma string JSON dentro do HTML ("https:\/\/x&y")
function unescapeJs(s) {
  return String(s || '')
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\\//g, '/')
    .replace(/\\n/g, '\n')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

function metaContent(html, prop) {
  const a = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i').exec(html);
  if (a) return decodeHtml(a[1]);
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${prop}["']`, 'i').exec(html);
  return b ? decodeHtml(b[1]) : '';
}

// Lê um objeto JSON que vem depois de um marcador (ex.: "ytInitialPlayerResponse = ").
function extractJsonAfter(html, marker) {
  const at = html.indexOf(marker);
  if (at < 0) return null;
  const start = html.indexOf('{', at + marker.length);
  if (start < 0) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(html.slice(start, i + 1)); } catch (e) { return null; }
      }
    }
  }
  return null;
}

module.exports = {
  isPrivateHost, assertPublicUrl,
  BROWSER_UA, MOBILE_UA, CRAWLER_UA,
  fetchText, fetchJson, resolveRedirect,
  decodeHtml, htmlToText, unescapeJs, metaContent, extractJsonAfter
};
