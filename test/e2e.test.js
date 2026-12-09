'use strict';
// Teste de ponta a ponta com internet e IA de mentira: confere o caminho de cada rede.
process.env.NODE_ENV = 'production';
process.env.GEMINI_API_KEY = 'fake-key';
process.env.ADSENSE_CLIENT = 'ca-pub-1234567890123456';
process.env.ADSENSE_SLOT_TOPO = '111';
process.env.CONTACT_EMAIL = 'teste@exemplo.com';

const test = require('node:test');
const assert = require('node:assert');

// ── IA de mentira ──
const geminiCalls = [];
let geminiAnswer = () => JSON.stringify({
  titulo: 'Bolo de Cenoura IA',
  ingredientes: [{ secao: 'Ingredientes', itens: [{ descricao: '3 cenouras' }, { descricao: '4 ovos' }, { descricao: '2 xícaras de farinha' }] }],
  modo_preparo: [{ secao: 'Preparo', passos: ['Bata tudo no liquidificador.', 'Asse por 40 minutos.'] }]
});
const genai = require('@google/genai');
genai.GoogleGenAI = class {
  constructor() {
    this.models = { generateContent: async req => { geminiCalls.push(req); return { text: geminiAnswer(req), candidates: [{ finishReason: 'STOP' }] }; } };
    this.files = { upload: async () => { throw new Error('sem File API no teste'); } };
  }
};

// ── Internet de mentira ──
const youtube = require('../lib/youtube');
const social = require('../lib/social');
let ytInfo = null, igInfo = null, fbInfo = null, dl = null;
youtube.getYouTubeInfo = async () => ytInfo;
youtube.fetchYouTubeTranscript = async () => '';
social.getInstagramInfo = async () => { if (igInfo instanceof Error) throw igInfo; return igInfo; };
social.getFacebookInfo = async () => { if (fbInfo instanceof Error) throw fbInfo; return fbInfo; };
social.downloadVideo = async () => { if (dl instanceof Error) throw dl; return dl; };

const app = require('../index.js');
let server, base;
test.before(async () => { await new Promise(r => { server = app.listen(0, r); }); base = `http://127.0.0.1:${server.address().port}`; });
test.after(() => server.close());

const post = async (url) => {
  const r = await fetch(`${base}/api/recipe/url`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  return { status: r.status, body: await r.json() };
};
const get = async p => { const r = await fetch(base + p); return { status: r.status, text: await r.text(), type: r.headers.get('content-type') }; };

const DESC = `Pão de queijo fácil e rápido!

Ingredientes:
- 2 xícaras de polvilho doce
- 1 xícara de queijo ralado
- 1/2 xícara de leite
- 1 ovo
- 1/2 xícara de óleo
- 1 colher de chá de sal

Modo de preparo:
1. Misture o polvilho com o sal.
2. Ferva o leite com o óleo e escalde o polvilho.
3. Junte o queijo e o ovo e amasse bem.
4. Faça bolinhas e asse a 180 graus por 25 minutos.`;

test('YouTube: receita escrita na descrição é lida SEM chamar a IA', async () => {
  geminiCalls.length = 0;
  ytInfo = { title: 'Pão de queijo', author: 'Canal Doce', description: DESC, durationSeconds: 300, captionTracks: [] };
  const r = await post('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(r.status, 200);
  assert.equal(geminiCalls.length, 0);
  assert.equal(r.body.fonte.plataforma, 'youtube');
  assert.equal(r.body.creditos_autor, 'Canal Doce');
  assert.ok(r.body.url_pagina.startsWith('/receita/'));
  assert.ok(r.body.ingredientes[0].itens.length >= 5);

  const page = await get(r.body.url_pagina);
  assert.equal(page.status, 200);
  assert.match(page.text, /application\/ld\+json/);
  assert.match(page.text, /Canal Doce/);
  assert.match(page.text, /adsbygoogle/);
  assert.match(page.text, /Peça a remoção/);
  assert.match(page.text, /Dicas para fazer esta receita/);

  const list = await get('/receitas');
  assert.match(list.text, new RegExp(r.body.slug));
  const map = await get('/sitemap.xml');
  assert.match(map.text, new RegExp(r.body.slug));
});

test('YouTube: sem receita na descrição, a IA assiste pelo link', async () => {
  geminiCalls.length = 0;
  ytInfo = { title: 'Bolo de cenoura', author: 'Chef Ana', description: 'Inscreva-se no canal!', durationSeconds: 200, captionTracks: [] };
  const r = await post('https://www.youtube.com/watch?v=abcdefghijk');
  assert.equal(r.status, 200);
  assert.equal(r.body.titulo, 'Bolo de Cenoura IA');
  const parts = geminiCalls[0].contents[0].parts;
  assert.ok(parts.some(p => p.fileData && /youtube\.com\/watch\?v=abcdefghijk/.test(p.fileData.fileUri)));
});

test('YouTube: vídeo longo demais é recusado com mensagem clara', async () => {
  ytInfo = { title: 'Live', author: 'X', description: 'oi', durationSeconds: 4000, captionTracks: [] };
  const r = await post('https://www.youtube.com/watch?v=longvideo12');
  assert.equal(r.status, 400);
  assert.equal(r.body.errorCode, 'VIDEO_TOO_LONG');
});

test('Instagram: bloqueado dá erro claro', async () => {
  igInfo = new Error('bloqueado');
  const r = await post('https://www.instagram.com/reel/ABCdef12345/');
  assert.equal(r.status, 400);
  assert.equal(r.body.errorCode, 'SOCIAL_BLOCKED');
});

test('Instagram: legenda sem receita e sem vídeo baixável → mensagem honesta, sem inventar', async () => {
  geminiCalls.length = 0;
  igInfo = { caption: 'Receita linda! Link na bio', author: 'cozinheira', title: '', videoUrl: '' };
  const r = await post('https://www.instagram.com/reel/ZZZdef12345/');
  assert.equal(r.status, 400);
  assert.equal(r.body.errorCode, 'VIDEO_UNAVAILABLE');
  assert.equal(geminiCalls.length, 0);
});

test('Instagram: com vídeo baixável, a IA assiste', async () => {
  geminiCalls.length = 0;
  igInfo = { caption: 'Olha que delícia', author: 'cozinheira', title: '', videoUrl: 'https://cdn.example/v.mp4' };
  dl = { buffer: Buffer.alloc(2000), mimeType: 'video/mp4' };
  const r = await post('https://www.instagram.com/reel/QQQdef12345/');
  assert.equal(r.status, 200);
  assert.equal(r.body.fonte.plataforma, 'instagram');
  assert.ok(geminiCalls[0].contents[0].parts.some(p => p.inlineData));
});

test('Facebook: receita na legenda lida sem IA', async () => {
  geminiCalls.length = 0;
  fbInfo = { caption: DESC, author: 'Page Receitas', title: '', videoUrl: '' };
  const r = await post('https://www.facebook.com/reel/1234567890123');
  assert.equal(r.status, 200);
  assert.equal(geminiCalls.length, 0);
  assert.equal(r.body.fonte.plataforma, 'facebook');
});

test('link que não é de rede aceita é recusado', async () => {
  const r = await post('https://www.google.com/');
  assert.equal(r.status, 400);
  assert.equal(r.body.errorCode, 'INVALID_URL');
});

test('páginas fixas, robots, ads.txt e config', async () => {
  for (const p of ['/sobre', '/contato', '/privacidade', '/termos', '/guias']) {
    const r = await get(p);
    assert.equal(r.status, 200, p);
    assert.match(r.type, /html/);
  }
  assert.match((await get('/privacidade')).text, /AdSense/);
  assert.match((await get('/contato')).text, /teste@exemplo\.com/);
  assert.match((await get('/robots.txt')).text, /Sitemap:/);
  assert.match((await get('/ads.txt')).text, /google\.com, pub-1234567890123456, DIRECT/);
  const g = await get('/guias/medidas-de-cozinha-xicara-colher-gramas-e-mililitros');
  assert.equal(g.status, 200);
  assert.equal((await get('/receita/nao-existe-abc123')).status, 404);
  const cfg = JSON.parse((await get('/api/config')).text);
  assert.equal(cfg.adsenseClient, 'ca-pub-1234567890123456');
});

test('todos os guias abrem, têm Leia também e estão no sitemap', async () => {
  const { GUIAS } = require('../content/guias');
  assert.ok(GUIAS.length >= 20);
  const map = (await get('/sitemap.xml')).text;
  for (const g of GUIAS) {
    const r = await get(`/guias/${g.slug}`);
    assert.equal(r.status, 200, g.slug);
    assert.match(r.text, /Leia também/);
    assert.ok(map.includes(`/guias/${g.slug}`), g.slug);
    // links internos dos guias apontam para guias que existem
    for (const m of g.html.matchAll(/href="\/guias\/([^"]+)"/g)) assert.ok(GUIAS.some(x => x.slug === m[1]), `link quebrado ${m[1]} em ${g.slug}`);
  }
  assert.match((await get('/privacidade')).text, /ANPD/);
});

test('links e lixo da legenda não vão para a página pública', async () => {
  fbInfo = { caption: DESC.replace('1. Misture o polvilho com o sal.', '1. Misture o polvilho com o sal. Compre em https://spam.exemplo/promo agora.'), author: 'Pagina', title: '', videoUrl: '' };
  const r = await post('https://www.facebook.com/reel/9999999999999');
  assert.equal(r.status, 200);
  assert.ok(!JSON.stringify(r.body).includes('spam.exemplo'));
  const page = await get(r.body.url_pagina);
  assert.ok(!page.text.includes('spam.exemplo'));
});

test('YouTube bloqueado: mesmo assim a IA abre o vídeo pelo link', async () => {
  geminiCalls.length = 0;
  ytInfo = null;
  const r = await post('https://youtu.be/zzzzzzzzzzz');
  assert.equal(r.status, 200);
  assert.ok(geminiCalls[0].contents[0].parts.some(p => p.fileData && /zzzzzzzzzzz/.test(p.fileData.fileUri)));
});

test('legenda com muitos ingredientes e quase nenhum passo: a IA assiste ao vídeo', async () => {
  geminiCalls.length = 0;
  const cap = `Panetone

Ingredientes:
- 100 g de farinha
- 100 ml de água
- 10 g de fermento
- 300 g de farinha
- 7 gemas
- 90 g de açúcar
- 20 g de leite em pó
- 100 g de manteiga

Modo de preparo:
1. Asse a 170 graus até o palito sair limpo.`;
  const original = geminiAnswer;
  geminiAnswer = req => {
    const p = req.contents[0].parts;
    if (p.some(x => x.inlineData)) return original(req);
    return JSON.stringify({ titulo: 'Panetone', ingredientes: [{ secao: 'Massa', itens: ['100 g de farinha', '100 ml de água', '10 g de fermento', '300 g de farinha', '7 gemas', '90 g de açúcar', '20 g de leite em pó', '100 g de manteiga'].map(descricao => ({ descricao })) }], modo_preparo: [{ secao: 'Preparo', passos: ['Asse a 170 graus até o palito sair limpo.'] }] });
  };
  fbInfo = { caption: cap, author: 'Pagina', title: '', videoUrl: 'https://cdn.example/p.mp4' };
  dl = { buffer: Buffer.alloc(2000), mimeType: 'video/mp4' };
  const r = await post('https://www.facebook.com/reel/5555555555555');
  assert.equal(r.status, 200);
  geminiAnswer = original;
  assert.ok(geminiCalls.some(c => c.contents[0].parts.some(p => p.inlineData)), 'deveria assistir ao vídeo');
});

test('YouTube pela IA usa menos quadros por segundo', async () => {
  geminiCalls.length = 0;
  ytInfo = { title: 'X', author: 'Y', description: 'oi', durationSeconds: 300, captionTracks: [] };
  await post('https://www.youtube.com/watch?v=fpsfpsfps12');
  const part = geminiCalls[0].contents[0].parts.find(p => p.fileData);
  assert.equal(part.videoMetadata.fps, 0.5);
});

test('itens com "quantidade não especificada" disparam a correção pela fala', async () => {
  geminiCalls.length = 0;
  const original = geminiAnswer;
  geminiAnswer = req => {
    if (!JSON.stringify(req.contents).includes('Monte a lista COMPLETA')) {
      return JSON.stringify({ titulo: 'Frango', falas_ingredientes: ['meia xícara de óleo', 'duas colheres de páprica'],
        ingredientes: [{ secao: 'Tempero', itens: [{ descricao: 'Óleo (quantidade não especificada)' }, { descricao: 'Páprica (quantidade não especificada)' }, { descricao: '1 frango' }] }],
        modo_preparo: [{ secao: 'Preparo', passos: ['Tempere.', 'Asse.'] }] });
    }
    return JSON.stringify({ ingredientes: [{ secao: 'Tempero', itens: [{ descricao: '1/2 xícara de óleo' }, { descricao: '2 colheres de sopa de páprica' }, { descricao: '1 frango' }] }] });
  };
  ytInfo = null;
  const r = await post('https://www.youtube.com/watch?v=qtdqtdqtd12');
  geminiAnswer = original;
  assert.equal(r.status, 200);
  const ings = r.body.ingredientes.flatMap(s => s.itens.map(i => i.descricao));
  assert.ok(ings.includes('1/2 xícara de óleo'), ings.join(' | '));
});
