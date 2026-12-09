'use strict';

// ========================================================================
// Instagram e Facebook SEM login (só vídeos públicos).
// ========================================================================
// Nada de conta, senha ou cookie do usuário. Cada rede tem várias tentativas e a primeira
// que trouxer algo vale; se todas falharem, o servidor mostra uma mensagem clara.
//   Instagram: 1) página "embed" pública  2) página do post como rastreador de link
//              3) servidor Cobalt próprio (opcional: COBALT_API_URL)
//   Facebook : 1) página como rastreador de link  2) página "plugin de vídeo"
//              3) versão simples (mbasic)  4) servidor Cobalt próprio (opcional)
// O que se busca: legenda/descrição (para ler a receita sem IA) e o endereço do vídeo
// (para a IA assistir quando a legenda não tiver a receita).

const axios = require('axios');
const {
  fetchText, BROWSER_UA, MOBILE_UA, CRAWLER_UA,
  decodeHtml, htmlToText, unescapeJs, metaContent
} = require('./http');

// ── Instagram ──
function parseInstagramEmbed(html) {
  const cap = /<div class="Caption"[^>]*>([\s\S]*?)(?:<div class="CaptionComments"|<div class="Footer"|<\/div>\s*<\/div>\s*<div class="(?:Embed|Footer))/i.exec(html);
  let caption = '';
  let author = '';
  if (cap) {
    const block = cap[1];
    const user = /class="CaptionUsername"[^>]*>([^<]+)</i.exec(block);
    if (user) author = decodeHtml(user[1]).trim();
    caption = htmlToText(block.replace(/<a[^>]*class="CaptionUsername"[^>]*>[^<]*<\/a>/i, ''));
  }
  if (!author) {
    const u = /class="UsernameText"[^>]*>([^<]+)</i.exec(html) || /"username":"([^"]+)"/.exec(html);
    if (u) author = decodeHtml(u[1]).trim();
  }
  const v = /"video_url":"([^"]+)"/.exec(html);
  return { caption, author, videoUrl: v ? unescapeJs(v[1]) : '' };
}

// og:description do Instagram: `1,234 likes, 5 comments - user on May 1, 2024: "Legenda"`
function parseInstagramOg(html) {
  const desc = metaContent(html, 'og:description');
  let caption = '';
  const q = /:\s*["“]([\s\S]*)["”]\.?\s*$/.exec(desc);
  if (q) caption = q[1].trim();
  else if (desc && !/^\d[\d.,KkMm]*\s+(?:likes?|curtidas?)/i.test(desc)) caption = desc.trim();
  const who = /-\s*([\w.]+)\s+(?:on|em)\s/i.exec(desc) || /\(@([\w.]+)\)/.exec(metaContent(html, 'og:title'));
  return {
    caption,
    author: who ? who[1] : '',
    title: metaContent(html, 'og:title'),
    videoUrl: metaContent(html, 'og:video') || metaContent(html, 'og:video:secure_url')
  };
}

// ── Facebook ──
// Texto de dentro de uma string JSON do HTML ("Ingredientes:\\n- 3 ovos\\u00e1")
function jsonString(raw) {
  try { return JSON.parse(`"${raw}"`); } catch (e) { return unescapeJs(raw); }
}

function parseFacebookPage(html) {
  const ogDesc = metaContent(html, 'og:description');
  const title = metaContent(html, 'og:title');
  // Medido numa página pública real: a descrição completa fica em "savable_description" (a primeira é
  // a do vídeo; as seguintes são de vídeos relacionados). O og:description costuma ter só o título.
  const sav = /"savable_description":\{"text":"((?:[^"\\]|\\.)*)"/.exec(html);
  let msg = '';
  const reMsg = /"message":\{"text":"((?:[^"\\]|\\.)*)"/g;
  let mm; let n = 0;
  while ((mm = reMsg.exec(html)) && n++ < 3) { const t = jsonString(mm[1]); if (t.length > msg.length) msg = t; }
  const caption = [sav ? jsonString(sav[1]) : '', msg, ogDesc].sort((a, b) => b.length - a.length)[0] || '';
  const direct =
    /"(?:browser_native_hd_url|playable_url_quality_hd|hd_src|browser_native_sd_url|playable_url|sd_src)(?:_no_ratelimit)?"\s*:\s*"(https:[^"]+)"/.exec(html)
    || /\b(?:hd_src|sd_src)\s*:\s*"(https:[^"]+)"/.exec(html);
  const og = metaContent(html, 'og:video:secure_url') || metaContent(html, 'og:video:url') || metaContent(html, 'og:video');
  const author = /"owner":\{[^}]*?"name":"([^"]+)"/.exec(html) || /"ownerName":"([^"]+)"/.exec(html);
  return {
    caption,
    title,
    author: author ? jsonString(author[1]) : '',
    videoUrl: direct ? unescapeJs(direct[1]) : og
  };
}

function parseFacebookMbasic(html) {
  const m = /video_redirect\/\?src=([^"&]+)/.exec(html);
  return { videoUrl: m ? decodeURIComponent(decodeHtml(m[1])) : '' };
}

// ── Cobalt (código aberto; só se o dono tiver um servidor próprio) ──
async function fromCobalt(url) {
  const base = process.env.COBALT_API_URL;
  if (!base) throw new Error('sem COBALT_API_URL');
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
  if (process.env.COBALT_API_KEY) headers.Authorization = `Api-Key ${process.env.COBALT_API_KEY}`;
  const res = await axios.post(base.replace(/\/$/, '') + '/', { url, videoQuality: '480', downloadMode: 'auto' }, { timeout: 12000, headers });
  const d = res.data || {};
  if (!['tunnel', 'redirect'].includes(d.status) || !d.url) throw new Error(`Cobalt: ${d.status || 'sem resposta'}`);
  return { videoUrl: d.url };
}

function merge(results) {
  const out = { caption: '', title: '', author: '', videoUrl: '' };
  for (const r of results) {
    if (!r) continue;
    // a legenda MAIS COMPLETA ganha; o resto vale o primeiro que trouxer
    if (r.caption && r.caption.length > out.caption.length) out.caption = r.caption;
    for (const k of ['title', 'author', 'videoUrl']) if (!out[k] && r[k]) out[k] = r[k];
  }
  return out;
}

async function runProviders(label, providers) {
  const errors = [];
  const settled = await Promise.all(providers.map(async ([name, fn]) => {
    try { return await fn(); } catch (e) { errors.push(`${name}: ${e.message}`); return null; }
  }));
  const info = merge(settled);
  if (!info.caption && !info.videoUrl) {
    const err = new Error(`${label}: nenhuma fonte respondeu (${errors.join(' | ')})`);
    err.code = 'SOCIAL_BLOCKED';
    throw err;
  }
  return info;
}

async function getInstagramInfo(url, code) {
  const target = code ? `https://www.instagram.com/p/${code}/` : url;
  return runProviders('Instagram', [
    ['embed', async () => parseInstagramEmbed(await fetchText(`${target}embed/captioned/`, { ua: BROWSER_UA }))],
    ['og', async () => parseInstagramOg(await fetchText(target, { ua: CRAWLER_UA }))],
    ['cobalt', () => fromCobalt(target)]
  ]);
}

async function getFacebookInfo(url) {
  return runProviders('Facebook', [
    ['desktop', async () => parseFacebookPage(await fetchText(url, { ua: BROWSER_UA }))],
    ['crawler', async () => parseFacebookPage(await fetchText(url, { ua: CRAWLER_UA }))],
    ['plugin', async () => parseFacebookPage(await fetchText(`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=true`, { ua: BROWSER_UA }))],
    ['mbasic', async () => parseFacebookMbasic(await fetchText(url.replace('://www.facebook.com', '://mbasic.facebook.com'), { ua: MOBILE_UA }))],
    ['cobalt', () => fromCobalt(url)]
  ]);
}

// Baixa o vídeo (para a IA assistir). Limite de 90 MB para não estourar a memória.
async function downloadVideo(videoUrl, referer) {
  const res = await axios.get(videoUrl, {
    responseType: 'arraybuffer',
    timeout: 60000,
    maxContentLength: 90 * 1024 * 1024,
    maxBodyLength: 90 * 1024 * 1024,
    headers: { 'User-Agent': BROWSER_UA, Referer: referer || '', Accept: 'video/*,*/*' }
  });
  const type = String(res.headers['content-type'] || '');
  if (/text\/html|json/i.test(type)) throw new Error('o endereço devolveu uma página, não um vídeo');
  return { buffer: Buffer.from(res.data), mimeType: /video\//.test(type) ? type.split(';')[0] : 'video/mp4' };
}

module.exports = { getInstagramInfo, getFacebookInfo, downloadVideo, parseInstagramEmbed, parseInstagramOg, parseFacebookPage, parseFacebookMbasic, merge };
