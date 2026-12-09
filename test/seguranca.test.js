'use strict';
// Proteções da API: limite por pessoa, outros sites bloqueados, rotas antigas fechadas.
process.env.NODE_ENV = 'production';
process.env.GEMINI_API_KEY = 'fake-key';
process.env.LIMITE_POR_IP_HORA = '2';

const test = require('node:test');
const assert = require('node:assert');
const social = require('../lib/social');
social.getInstagramInfo = async () => { throw new Error('bloqueado'); }; // não chama a IA

const app = require('../index.js');
let server, base;
test.before(async () => { await new Promise(r => { server = app.listen(0, r); }); base = `http://127.0.0.1:${server.address().port}`; });
test.after(() => server.close());

const post = (path, body, headers = {}) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('outro site não consegue usar a API', async () => {
  const r = await post('/api/recipe/url', { url: 'https://www.instagram.com/reel/AAAdef12345/' }, { Origin: 'https://site-estranho.com' });
  assert.equal(r.status, 403);
});

test('o próprio site consegue', async () => {
  const r = await post('/api/recipe/url', { url: 'https://www.instagram.com/reel/BBBdef12345/' }, { Origin: base });
  assert.equal(r.status, 400); // chegou ao processamento (Instagram simulado bloqueado)
  assert.equal((await r.json()).errorCode, 'SOCIAL_BLOCKED');
});

test('limite por pessoa', async () => {
  const r2 = await post('/api/recipe/url', { url: 'https://www.instagram.com/reel/CCCdef12345/' });
  assert.equal(r2.status, 400);
  const r3 = await post('/api/recipe/url', { url: 'https://www.instagram.com/reel/DDDdef12345/' });
  assert.equal(r3.status, 429);
  assert.equal((await r3.json()).errorCode, 'RATE_LIMIT');
});

test('rotas antigas que gastavam a IA não existem mais', async () => {
  assert.equal((await post('/api/recipe/text', { text: 'qualquer coisa' })).status, 404);
  assert.equal((await post('/api/recipe/audio', {})).status, 404);
});

test('erros não mostram detalhes internos', async () => {
  const r = await post('/api/recipe/url', { url: 'x'.repeat(5000) });
  const b = await r.json();
  assert.equal(b.details, undefined);
  assert.equal(b.debug_error, undefined);
});

test('servidor não acessa endereços internos (SSRF)', async () => {
  const { isPrivateHost } = require('../lib/http');
  for (const h of ['localhost', '127.0.0.1', '10.0.0.5', '192.168.1.1', '172.20.0.1', '169.254.169.254', '[::1]', 'fd00::1', '2130706433', 'metadata.google.internal']) {
    assert.equal(isPrivateHost(h), true, h);
  }
  for (const h of ['www.tiktok.com', 'youtube.com', '8.8.8.8', 'v16.tiktokcdn.com']) assert.equal(isPrivateHost(h), false, h);
  const axios = require('axios');
  await assert.rejects(axios.get('http://169.254.169.254/latest/meta-data/'), /interno/);
  await assert.rejects(axios.get('http://127.0.0.1:1/'), /interno/);
});

test('cabeçalhos de segurança', async () => {
  const r = await fetch(base + '/sobre');
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(r.headers.get('x-powered-by'), null);
});
