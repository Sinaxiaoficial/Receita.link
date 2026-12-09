'use strict';

const { resolveRedirect } = require('./http');

const PLATFORM_NAMES = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook' };

// Pega só o link quando a pessoa cola um texto junto ("Olha essa receita: https://...")
function extractUrl(raw) {
  const m = String(raw || '').match(/(https?:\/\/[^\s]+)/i);
  const candidate = m ? m[0] : String(raw || '').trim();
  const withProto = /^(?:www\.|m\.)?(?:tiktok|youtube|youtu|instagram|facebook|fb)\./i.test(candidate) ? `https://${candidate}` : candidate;
  return withProto.replace(/[,.!?;:)\]]+$/, '').trim();
}

function hostOf(url) {
  try { return new URL(url).hostname.toLowerCase().replace(/^(www|m|mobile|web|mbasic|vm|vt)\./, ''); } catch (e) { return ''; }
}

const YT_ID = /^[\w-]{11}$/;

function youtubeId(url) {
  let u;
  try { u = new URL(url); } catch (e) { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  if (host === 'youtu.be') {
    const id = u.pathname.split('/').filter(Boolean)[0];
    return YT_ID.test(id || '') ? id : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = u.searchParams.get('v');
    if (v && YT_ID.test(v)) return v;
    const m = u.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]{11})/);
    if (m) return m[1];
  }
  return null;
}

function instagramCode(url) {
  const m = String(url).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/i);
  return m ? m[1] : null;
}

function facebookId(url) {
  const s = String(url);
  let m = s.match(/[?&]v=(\d{6,})/);
  if (m) return m[1];
  m = s.match(/facebook\.com\/(?:reel|watch)\/(\d{6,})/i);
  if (m) return m[1];
  m = s.match(/\/videos\/(?:[^/?#]+\/)?(\d{6,})/i);
  if (m) return m[1];
  m = s.match(/(?:fbid=|\/posts\/(?:[^/?#]*?)?)(\d{6,})/i);
  if (m) return m[1];
  return null;
}

// Descobre de que rede é o link. Links "share" e encurtados precisam seguir o redirecionamento.
async function detectSource(rawInput, { resolve = resolveRedirect } = {}) {
  let url = extractUrl(rawInput);
  if (!/^https?:\/\//i.test(url)) return { platform: null, url };
  let host = hostOf(url);

  const needsResolve = /(^|\.)fb\.watch$/.test(host)
    || /\/share\/(?:r|v|p|reel)?\/?/i.test(url) && /(facebook|instagram)\.com/.test(host)
    || /^(?:vm|vt)\.tiktok\.com/i.test(new URL(url).hostname)
    || /tiktok\.com\/t\//i.test(url);
  if (needsResolve) {
    url = await resolve(url);
    host = hostOf(url);
  }

  if (host === 'tiktok.com') return { platform: 'tiktok', url, id: null };
  if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    const id = youtubeId(url);
    return id ? { platform: 'youtube', url: `https://www.youtube.com/watch?v=${id}`, id } : { platform: 'youtube', url, id: null };
  }
  if (host === 'instagram.com') {
    const id = instagramCode(url);
    return { platform: 'instagram', url: id ? `https://www.instagram.com/p/${id}/` : url, id };
  }
  if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.com') {
    return { platform: 'facebook', url: url.replace(/^http:/, 'https:').replace(/\/\/(?:m|mbasic|web)\./, '//www.'), id: facebookId(url) };
  }
  return { platform: null, url };
}

// Chave para o cache e para o endereço da página (a mesma receita, de qualquer forma de link)
function canonicalKey(source) {
  if (source.platform === 'youtube' && source.id) return `youtube:${source.id}`;
  if (source.platform === 'instagram' && source.id) return `instagram:${source.id}`;
  if (source.platform === 'facebook' && source.id) return `facebook:${source.id}`;
  return `${source.platform || 'url'}:${source.url}`;
}

module.exports = { PLATFORM_NAMES, extractUrl, detectSource, canonicalKey, youtubeId, instagramCode, facebookId };
