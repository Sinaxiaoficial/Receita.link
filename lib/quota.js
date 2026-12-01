'use strict';

const crypto = require('crypto');

// ========================================================================
// Limite Diário de Receitas Gratuitas (3/dia por pessoa)
// ========================================================================
// Estratégia híbrida pensada para Vercel Serverless (sem precisar de banco/Redis ainda):
// 1. Cookie HttpOnly assinado com HMAC-SHA256 (`rl_quota`) — sobrevive entre
//    instâncias serverless diferentes e cold starts, e não pode ser adulterado no browser.
// 2. Map em memória por IP + Client-ID (`dailyUsageMap`) — impede burlar abrindo aba
//    anônima ou limpando cookies enquanto a instância estiver quente.
// 3. Deduplicação por (usuário + URL + dia): retentativas de rede no mesmo vídeo
//    NÃO descontam o limite duas vezes.
// 4. Apenas extrações BEM-SUCEDIDAS descontam do limite diário.

const DAILY_LIMIT = Math.max(1, parseInt(process.env.DAILY_RECIPE_LIMIT || '3', 10) || 3);
const COOKIE_NAME = 'rl_quota';

// Segredo estável entre instâncias na Vercel (deriva das env vars existentes se QUOTA_SECRET não existir)
const SIGNING_SECRET = crypto
  .createHash('sha256')
  .update(
    process.env.QUOTA_SECRET
    || process.env.GEMINI_API_KEYS
    || process.env.GEMINI_API_KEY
    || 'receita-link-default-quota-secret-v1'
  )
  .digest();

// Memória da instância: "scope:id:YYYY-MM-DD" → { count, urls: Set<string> }
const usageStore = new Map();
const MAX_STORE_ENTRIES = 5000;

function clampTzOffset(rawOffset) {
  const n = Number(rawOffset);
  if (!Number.isFinite(n)) return 0; // UTC fallback
  // JS getTimezoneOffset(): Brasil (UTC-3) = +180, Japão (UTC+9) = -540
  return Math.max(-840, Math.min(720, Math.round(n)));
}

function getDayWindow(tzOffsetMinutes = 0) {
  const offset = clampTzOffset(tzOffsetMinutes);
  const nowMs = Date.now();
  // Horário "local" deslocado para extrair YYYY-MM-DD
  const localMs = nowMs - offset * 60000;
  const localDate = new Date(localMs);
  const y = localDate.getUTCFullYear();
  const m = String(localDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(localDate.getUTCDate()).padStart(2, '0');
  const dayKey = `${y}-${m}-${d}`;

  // Próxima meia-noite no fuso do usuário (em UTC ISO string)
  const nextLocalMidnightMs = Date.UTC(y, localDate.getUTCMonth(), localDate.getUTCDate() + 1, 0, 0, 0, 0);
  const resetAtMs = nextLocalMidnightMs + offset * 60000;

  return {
    dayKey,
    resetAt: new Date(resetAtMs).toISOString(),
    ttlSeconds: Math.max(60, Math.ceil((resetAtMs - nowMs) / 1000))
  };
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

function getClientId(req) {
  const raw = req.headers['x-client-id'];
  if (typeof raw === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(raw.trim())) {
    return raw.trim();
  }
  return null;
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function signPayload(payloadB64) {
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
}

function readSignedQuotaCookie(req, expectedDayKey) {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[COOKIE_NAME];
    if (!token || !token.includes('.')) return null;
    const [payloadB64, sig] = token.split('.');
    const expectedSig = signPayload(payloadB64);
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!data || data.d !== expectedDayKey) return null;
    return {
      count: Math.max(0, Number(data.u) || 0),
      hashes: Array.isArray(data.h) ? data.h.slice(0, 10) : []
    };
  } catch (e) {
    return null;
  }
}

function writeSignedQuotaCookie(res, dayKey, count, hashes, ttlSeconds) {
  const payload = { d: dayKey, u: count, h: (hashes || []).slice(-10) };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64);
  const value = `${payloadB64}.${sig}`;
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${ttlSeconds}`,
    'SameSite=Lax'
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function shortUrlHash(urlKey) {
  if (!urlKey) return '';
  return crypto.createHash('sha1').update(String(urlKey)).digest('hex').slice(0, 10);
}

function cleanupStore(currentDayPrefix) {
  if (usageStore.size < MAX_STORE_ENTRIES) return;
  for (const key of usageStore.keys()) {
    if (!key.endsWith(`:${currentDayPrefix}`)) {
      usageStore.delete(key);
    }
    if (usageStore.size < MAX_STORE_ENTRIES * 0.7) break;
  }
}

function hasBypassKey(req) {
  const bypass = process.env.QUOTA_BYPASS_KEY;
  if (!bypass) return false;
  return req.headers['x-quota-bypass'] === bypass;
}

/**
 * Consulta o status atual da cota diária do usuário (sem descontar).
 */
function getQuotaStatus(req, tzOffsetMinutes = 0, urlKey = null) {
  const win = getDayWindow(tzOffsetMinutes);
  const ip = getClientIp(req);
  const clientId = getClientId(req);
  const urlHash = shortUrlHash(urlKey);

  if (hasBypassKey(req)) {
    return {
      limit: DAILY_LIMIT,
      used: 0,
      remaining: DAILY_LIMIT,
      allowed: true,
      alreadyCountedUrl: false,
      resetAt: win.resetAt,
      dayKey: win.dayKey,
      ttlSeconds: win.ttlSeconds
    };
  }

  const cookieData = readSignedQuotaCookie(req, win.dayKey);
  const ipKey = `ip:${ip}:${win.dayKey}`;
  const cidKey = clientId ? `cid:${clientId}:${win.dayKey}` : null;

  const ipEntry = usageStore.get(ipKey);
  const cidEntry = cidKey ? usageStore.get(cidKey) : null;

  const used = Math.max(
    cookieData ? cookieData.count : 0,
    ipEntry ? ipEntry.count : 0,
    cidEntry ? cidEntry.count : 0
  );

  const alreadyCountedUrl = Boolean(
    urlHash && (
      (cookieData && cookieData.hashes.includes(urlHash))
      || (ipEntry && ipEntry.urls.has(urlHash))
      || (cidEntry && cidEntry.urls.has(urlHash))
    )
  );

  const remaining = Math.max(0, DAILY_LIMIT - used);
  const allowed = alreadyCountedUrl || used < DAILY_LIMIT;

  return {
    limit: DAILY_LIMIT,
    used: Math.min(used, DAILY_LIMIT),
    remaining,
    allowed,
    alreadyCountedUrl,
    resetAt: win.resetAt,
    dayKey: win.dayKey,
    ttlSeconds: win.ttlSeconds,
    _cookieHashes: cookieData ? cookieData.hashes : []
  };
}

/**
 * Contabiliza 1 extração bem-sucedida e grava o cookie assinado na resposta.
 */
function recordQuotaUsage(req, res, tzOffsetMinutes = 0, urlKey = null) {
  const status = getQuotaStatus(req, tzOffsetMinutes, urlKey);
  if (hasBypassKey(req)) {
    return { limit: status.limit, used: 0, remaining: status.limit, resetAt: status.resetAt };
  }

  const ip = getClientIp(req);
  const clientId = getClientId(req);
  const urlHash = shortUrlHash(urlKey);

  cleanupStore(status.dayKey);

  let nextUsed = status.used;
  const nextHashes = [...(status._cookieHashes || [])];

  if (!status.alreadyCountedUrl) {
    nextUsed = status.used + 1;
    if (urlHash && !nextHashes.includes(urlHash)) nextHashes.push(urlHash);

    const ipKey = `ip:${ip}:${status.dayKey}`;
    const ipEntry = usageStore.get(ipKey) || { count: 0, urls: new Set() };
    ipEntry.count = Math.max(ipEntry.count + 1, nextUsed);
    if (urlHash) ipEntry.urls.add(urlHash);
    usageStore.set(ipKey, ipEntry);

    if (clientId) {
      const cidKey = `cid:${clientId}:${status.dayKey}`;
      const cidEntry = usageStore.get(cidKey) || { count: 0, urls: new Set() };
      cidEntry.count = Math.max(cidEntry.count + 1, nextUsed);
      if (urlHash) cidEntry.urls.add(urlHash);
      usageStore.set(cidKey, cidEntry);
    }
  }

  writeSignedQuotaCookie(res, status.dayKey, nextUsed, nextHashes, status.ttlSeconds);

  return {
    limit: status.limit,
    used: Math.min(nextUsed, status.limit),
    remaining: Math.max(0, status.limit - nextUsed),
    resetAt: status.resetAt
  };
}

function publicQuotaShape(status) {
  return {
    limit: status.limit,
    used: status.used,
    remaining: status.remaining,
    resetAt: status.resetAt
  };
}

module.exports = {
  DAILY_LIMIT,
  getQuotaStatus,
  recordQuotaUsage,
  publicQuotaShape
};
