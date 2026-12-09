'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { detectSource, extractUrl, canonicalKey } = require('../lib/sources');
const { parsePlayerResponse, parseCaptionBody, pickTrack, getYouTubeInfo, isoDurationToSeconds } = require('../lib/youtube');
const { parseInstagramEmbed, parseInstagramOg, parseFacebookPage, parseFacebookMbasic, merge } = require('../lib/social');

const noResolve = async u => u;

test('detecta a rede de cada link', async () => {
  const cases = [
    ['https://www.youtube.com/watch?v=cxawU3hwVfE&t=5s', 'youtube', 'cxawU3hwVfE'],
    ['https://youtu.be/cxawU3hwVfE?si=abc', 'youtube', 'cxawU3hwVfE'],
    ['https://www.youtube.com/shorts/cxawU3hwVfE', 'youtube', 'cxawU3hwVfE'],
    ['https://m.youtube.com/watch?v=cxawU3hwVfE', 'youtube', 'cxawU3hwVfE'],
    ['https://www.instagram.com/reel/C5abcDEF123/?igsh=xyz', 'instagram', 'C5abcDEF123'],
    ['https://www.instagram.com/chef/p/C5abcDEF123/', 'instagram', 'C5abcDEF123'],
    ['https://www.facebook.com/reel/1234567890123', 'facebook', '1234567890123'],
    ['https://www.facebook.com/watch/?v=1234567890123', 'facebook', '1234567890123'],
    ['https://www.facebook.com/supergostosoo/videos/cannelloni-caseiro-com-carne/1681345030016490/', 'facebook', '1681345030016490'],
    ['https://www.tiktok.com/@a/video/7708907179402644756', 'tiktok', null]
  ];
  for (const [url, platform, id] of cases) {
    const s = await detectSource(url, { resolve: noResolve });
    assert.equal(s.platform, platform, url);
    assert.equal(s.id, id, url);
  }
});

test('texto colado junto com o link e link sem https', async () => {
  assert.equal(extractUrl('Olha essa receita: https://youtu.be/cxawU3hwVfE, muito boa!'), 'https://youtu.be/cxawU3hwVfE');
  const s = await detectSource('youtube.com/watch?v=cxawU3hwVfE', { resolve: noResolve });
  assert.equal(s.platform, 'youtube');
});

test('link de outro site não é aceito; links curtos seguem o redirecionamento', async () => {
  assert.equal((await detectSource('https://exemplo.com/video/1', { resolve: noResolve })).platform, null);
  const s = await detectSource('https://fb.watch/abc123/', { resolve: async () => 'https://www.facebook.com/reel/1234567890123' });
  assert.equal(s.platform, 'facebook');
  assert.equal(canonicalKey(s), 'facebook:1234567890123');
});

test('lê a descrição e as legendas da página do YouTube', () => {
  const pr = { videoDetails: { title: 'Pudim', author: 'Canal', shortDescription: 'Ingredientes: 3 ovos\n1 lata', lengthSeconds: '600' },
    captions: { playerCaptionsTracklistRenderer: { captionTracks: [{ languageCode: 'en', baseUrl: 'https://x/en' }, { languageCode: 'pt', kind: 'asr', baseUrl: 'https://x/pt' }] } } };
  const html = `<script>var ytInitialPlayerResponse = ${JSON.stringify(pr)};var meta = 1;</script>`;
  const info = parsePlayerResponse(html);
  assert.equal(info.title, 'Pudim');
  assert.equal(info.durationSeconds, 600);
  assert.equal(info.captionTracks.length, 2);
  assert.equal(pickTrack(info.captionTracks).lang, 'en'); // legenda manual vence a automática
});

test('pickTrack prefere legenda manual do idioma certo', () => {
  const tracks = [{ lang: 'en', auto: false, url: 'a' }, { lang: 'pt', auto: true, url: 'b' }, { lang: 'pt', auto: false, url: 'c' }];
  assert.equal(pickTrack(tracks).url, 'c');
});

test('legendas em json3, vtt e xml viram texto', () => {
  assert.equal(parseCaptionBody(JSON.stringify({ events: [{ segs: [{ utf8: 'bata os ovos' }] }, { segs: [{ utf8: 'e o leite' }] }] })), 'bata os ovos e o leite');
  assert.equal(parseCaptionBody('WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nbata os <c>ovos</c>\n\n00:00:03.000 --> 00:00:05.000\ne o leite'), 'bata os ovos e o leite');
  assert.equal(parseCaptionBody('<transcript><text start="0" dur="2">bata os ovos</text><text start="2" dur="2">e o leite &amp; mais</text></transcript>'), 'bata os ovos e o leite & mais');
  assert.equal(isoDurationToSeconds('PT1H2M3S'), 3723);
});

test('YouTube: se o oficial falha, o reserva responde', async () => {
  const info = await getYouTubeInfo('cxawU3hwVfE', {
    dataApi: async () => { throw new Error('sem chave'); },
    watchPage: async () => { throw new Error('bloqueado'); },
    invidiousList: ['https://a', 'https://b'],
    pipedList: [],
    invidious: async (base) => { if (base === 'https://a') throw new Error('fora do ar'); return { source: 'invidious', title: 'T', description: 'Ingredientes: ...', captionTracks: [] }; }
  });
  assert.equal(info.title, 'T');
});

test('YouTube: sem descrição em lugar nenhum, devolve ao menos o título', async () => {
  const info = await getYouTubeInfo('cxawU3hwVfE', {
    dataApi: async () => { throw new Error('x'); }, watchPage: async () => { throw new Error('x'); },
    invidiousList: [], pipedList: [],
    oembed: async () => ({ source: 'oembed', title: 'Só título', description: '', captionTracks: [] })
  });
  assert.equal(info.title, 'Só título');
  assert.equal(info.description, '');
});

test('Instagram: legenda e vídeo da página embed', () => {
  const html = `<div class="Embed"><div class="Caption"><a class="CaptionUsername" href="/chef/">chef.maria</a><br />Pudim de padaria &#128525;<br />Ingredientes:<br />3 ovos<br />1 lata de leite condensado<div class="CaptionComments"><a>ver</a></div></div>
  <script>{"video_url":"https:\\/\\/scontent.cdninstagram.com\\/v\\/t50\\/abc.mp4?x=1\\u0026y=2"}</script></div>`;
  const r = parseInstagramEmbed(html);
  assert.equal(r.author, 'chef.maria');
  assert.match(r.caption, /Ingredientes:\n3 ovos\n1 lata de leite condensado/);
  assert.equal(r.videoUrl, 'https://scontent.cdninstagram.com/v/t50/abc.mp4?x=1&y=2');
});

test('Instagram: legenda pelo og:description', () => {
  const html = `<meta property="og:description" content="1,234 likes, 56 comments - chef.maria on May 1, 2024: &quot;Pudim\nIngredientes: 3 ovos&quot;." /><meta property="og:video" content="https://v/x.mp4" />`;
  const r = parseInstagramOg(html);
  assert.equal(r.caption, 'Pudim\nIngredientes: 3 ovos');
  assert.equal(r.author, 'chef.maria');
  assert.equal(r.videoUrl, 'https://v/x.mp4');
});

test('Facebook: formato real da página pública (savable_description + browser_native_hd_url)', () => {
  const html = `<meta property="og:description" content="Cannelloni caseiro com carne" /><meta property="og:title" content="107 mil visualizações | Cannelloni | SuperGostoso" />
  <script>{"message":{"text":"Cannelloni caseiro com carne"},"browser_native_hd_url":"https:\\/\\/video.fna.fbcdn.net\\/o1\\/v\\/hd.mp4?a=1\\u0026b=2","owner":{"id":"1","name":"Super Gostoso"}}</script>
  <script>{"savable_description":{"text":"Carne em tirinhas.\\n\\nIngredientes:\\n\\n- 800 g de carne\\n- 1 colher de ch\\u00e1 de sal"}} {"savable_description":{"text":"Outro v\\u00eddeo relacionado"}}</script>`;
  const r = parseFacebookPage(html);
  assert.equal(r.videoUrl, 'https://video.fna.fbcdn.net/o1/v/hd.mp4?a=1&b=2');
  assert.equal(r.caption, 'Carne em tirinhas.\n\nIngredientes:\n\n- 800 g de carne\n- 1 colher de chá de sal');
  assert.equal(r.author, 'Super Gostoso');
  assert.equal(parseFacebookMbasic('<a href="/video_redirect/?src=https%3A%2F%2Fv.fbcdn.net%2Fa.mp4&amp;x=1">').videoUrl, 'https://v.fbcdn.net/a.mp4');
});

test('merge: legenda mais completa ganha, vídeo vem de quem tiver', () => {
  const m = merge([{ caption: 'curta', author: 'a' }, null, { caption: 'legenda bem mais completa', videoUrl: 'https://v' }]);
  assert.equal(m.caption, 'legenda bem mais completa');
  assert.equal(m.videoUrl, 'https://v');
  assert.equal(m.author, 'a');
});
