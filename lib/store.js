'use strict';

// ========================================================================
// Guarda das receitas (para cada receita ter uma página própria com endereço fixo)
// ========================================================================
// Com banco configurado (Upstash Redis / Vercel KV), as páginas ficam para sempre.
//   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN   (ou KV_REST_API_URL + KV_REST_API_TOKEN)
// Sem banco, usa a memória do servidor: funciona, mas some quando a Vercel reinicia.
// O endereço (slug) vem do título + um código fixo do link do vídeo, então a mesma
// receita sempre cai na mesma página, com ou sem banco.

const crypto = require('crypto');
const axios = require('axios');

const REST_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '');
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const PERSISTENT = !!(REST_URL && REST_TOKEN);

const mem = new Map();      // slug → receita
const memOrder = [];        // slugs, do mais novo ao mais antigo
const MEM_MAX = 500;
const memByKey = new Map(); // código do vídeo → slug

function slugify(text) {
  return String(text || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

function slugFor(title, key) {
  const code = crypto.createHash('sha1').update(String(key)).digest('hex').slice(0, 6);
  const base = slugify(title) || 'receita';
  return `${base}-${code}`;
}

async function cmd(args) {
  const res = await axios.post(REST_URL, args, {
    headers: { Authorization: `Bearer ${REST_TOKEN}` },
    timeout: 5000
  });
  if (res.data && res.data.error) throw new Error(res.data.error);
  return res.data ? res.data.result : null;
}

// Vários comandos numa ida só ao banco (mais rápido).
async function pipeline(commands) {
  const res = await axios.post(`${REST_URL}/pipeline`, commands, {
    headers: { Authorization: `Bearer ${REST_TOKEN}` },
    timeout: 5000
  });
  return (res.data || []).map(r => { if (r && r.error) throw new Error(r.error); return r ? r.result : null; });
}

const keyHash = key => crypto.createHash('sha1').update(String(key)).digest('hex');

async function getByKey(key) {
  const k = keyHash(key);
  if (memByKey.has(k)) return mem.get(memByKey.get(k)) || null;
  if (!PERSISTENT) return null;
  try {
    const slug = await cmd(['GET', `rl:key:${k}`]);
    return slug ? await getRecipe(slug) : null;
  } catch (e) {
    console.warn(`[Store] ⚠️  Falha ao procurar receita: ${e.message}`);
    return null;
  }
}

async function saveRecipe(key, recipe) {
  const slug = slugFor(recipe.titulo, key);
  const saved = { ...recipe, slug, criado_em: recipe.criado_em || new Date().toISOString() };
  if (PERSISTENT) {
    try {
      await pipeline([
        ['SET', `rl:recipe:${slug}`, JSON.stringify(saved)],
        ['ZADD', 'rl:index', 'NX', String(Date.now()), slug],
        ['SET', `rl:key:${keyHash(key)}`, slug]
      ]);
      memByKey.set(keyHash(key), slug);
      if (!mem.has(slug)) memOrder.unshift(slug);
      mem.set(slug, saved);
      while (memOrder.length > MEM_MAX) mem.delete(memOrder.pop());
      return { slug, persisted: true, recipe: saved };
    } catch (e) {
      console.warn(`[Store] ⚠️  Não salvou no banco (${e.message}) — usando a memória`);
    }
  }
  memByKey.set(keyHash(key), slug);
  if (!mem.has(slug)) memOrder.unshift(slug);
  mem.set(slug, saved);
  while (memOrder.length > MEM_MAX) mem.delete(memOrder.pop());
  return { slug, persisted: false, recipe: saved };
}

async function getRecipe(slug) {
  if (!/^[a-z0-9-]{3,80}$/.test(String(slug))) return null;
  if (mem.has(slug)) return mem.get(slug);
  if (PERSISTENT) {
    try {
      const raw = await cmd(['GET', `rl:recipe:${slug}`]);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn(`[Store] ⚠️  Falha ao ler ${slug}: ${e.message}`);
    }
  }
  return null;
}

async function listRecipes({ limit = 60, offset = 0 } = {}) {
  if (PERSISTENT) {
    try {
      const slugs = await cmd(['ZREVRANGE', 'rl:index', String(offset), String(offset + limit - 1)]);
      if (!slugs || !slugs.length) return [];
      const raws = await cmd(['MGET', ...slugs.map(s => `rl:recipe:${s}`)]);
      return (raws || []).map(r => { try { return r ? JSON.parse(r) : null; } catch (e) { return null; } }).filter(Boolean);
    } catch (e) {
      console.warn(`[Store] ⚠️  Falha ao listar: ${e.message}`);
    }
  }
  return memOrder.slice(offset, offset + limit).map(s => mem.get(s)).filter(Boolean);
}

async function countRecipes() {
  if (PERSISTENT) {
    try { return Number(await cmd(['ZCARD', 'rl:index'])) || 0; } catch (e) { /* cai para a memória */ }
  }
  return memOrder.length;
}

// Contador com prazo (para os limites de pedidos). Com banco, vale para todos os servidores
// da Vercel juntos; sem banco, cada servidor conta separado.
const memHits = new Map();
function memHit(key, ttlSeconds) {
  const now = Date.now();
  const cur = memHits.get(key);
  const entry = cur && cur.until > now ? cur : { n: 0, until: now + ttlSeconds * 1000 };
  entry.n++;
  memHits.set(key, entry);
  if (memHits.size > 20000) for (const [k, v] of memHits) if (v.until <= now) memHits.delete(k);
  return entry.n;
}

// [[chave, segundos], ...] → contagens. Uma ida só ao banco para todos.
async function hits(list) {
  if (PERSISTENT) {
    try {
      const cmds = list.flatMap(([k, ttl]) => [['INCR', `rl:${k}`], ['EXPIRE', `rl:${k}`, String(ttl)]]);
      const out = await pipeline(cmds);
      return list.map((_, i) => Number(out[i * 2]) || 0);
    } catch (e) { console.warn(`[Store] ⚠️  Limite sem banco: ${e.message}`); }
  }
  return list.map(([k, ttl]) => memHit(k, ttl));
}
const hit = async (key, ttl) => (await hits([[key, ttl]]))[0];

module.exports = { hit, hits, getByKey, saveRecipe, getRecipe, listRecipes, countRecipes, slugFor, slugify, isPersistent: () => PERSISTENT };
