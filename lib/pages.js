'use strict';

// ========================================================================
// Páginas do site que precisam existir como HTML de verdade (para o Google e o AdSense):
// receitas, listas, guias, Sobre, Contato, Privacidade, Termos, sitemap, robots, ads.txt
// ========================================================================

const { GUIAS, guiasParaReceita } = require('../content/guias');
const ATUALIZADO = 'dezembro de 2026';
const { PLATFORM_NAMES } = require('./sources');

const SITE_NAME = 'Receita.link';
const COMPANY = 'Sinaxia LTDA';

function config(req) {
  const proto = (req && (req.headers['x-forwarded-proto'] || req.protocol)) || 'https';
  const host = req && (req.headers['x-forwarded-host'] || req.headers.host);
  const envBase = (process.env.SITE_URL || '').replace(/\/$/, '');
  return {
    base: envBase || (host ? `${String(proto).split(',')[0]}://${host}` : 'https://receita-link-tau.vercel.app'),
    adsenseClient: (process.env.ADSENSE_CLIENT || '').trim(),
    contactEmail: (process.env.CONTACT_EMAIL || 'contato@sinaxia.tech').trim(),
    indexRecipes: String(process.env.INDEX_RECIPE_PAGES || 'true').toLowerCase() !== 'false'
  };
}

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const jsonLd = obj => JSON.stringify(obj).replace(/</g, '\\u003c');

const CSS = `
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1e293b;background:#f8fafc;line-height:1.65}
a{color:#1d60b7}header.top{background:#fff;border-bottom:1px solid #e2e8f0}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0;flex-wrap:wrap}
.bar img{height:56px;display:block}nav a{margin-left:16px;text-decoration:none;font-weight:600;color:#334155}nav a:hover{color:#1d60b7}
main{padding:32px 0 48px}h1{font-size:2rem;line-height:1.2;margin:0 0 12px;color:#0f172a}h2{margin:32px 0 10px;font-size:1.35rem;color:#0f172a}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;margin:20px 0}
.pill{display:inline-block;background:#eff6ff;color:#1e40af;border-radius:999px;padding:4px 12px;font-size:.85rem;font-weight:700;margin:0 8px 8px 0}
ul.ing{padding-left:22px}ul.ing li{margin:6px 0}ol.steps{padding-left:22px}ol.steps li{margin:12px 0}
.credit{background:#f1f5f9;border-radius:12px;padding:14px 16px;font-size:.95rem}
.btn{display:inline-block;background:#1d60b7;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:700}
table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #e2e8f0;padding:8px 10px;text-align:left}th{background:#f1f5f9}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;padding:0;list-style:none}
.grid li a{display:block;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;text-decoration:none;color:#0f172a;font-weight:700;height:100%}
.grid li small{display:block;font-weight:400;color:#64748b;margin-top:4px}
footer{border-top:1px solid #e2e8f0;background:#fff;padding:24px 0;color:#64748b;font-size:.92rem}footer a{margin-right:14px}
.muted{color:#64748b}.ad{min-height:20px;margin:20px 0;text-align:center}
`;

function adBlock(cfg, slotEnv) {
  const slot = (process.env[slotEnv] || '').trim();
  if (!cfg.adsenseClient || !slot) return '';
  return `<div class="ad"><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(cfg.adsenseClient)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}

function layout(cfg, { title, description, path = '/', body, extraHead = '', noindex = false }) {
  const canonical = `${cfg.base}${path}`;
  const adsHead = cfg.adsenseClient
    ? `<meta name="google-adsense-account" content="${esc(cfg.adsenseClient)}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(cfg.adsenseClient)}" crossorigin="anonymous"></script>`
    : '';
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">${noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large">'}
<meta property="og:type" content="article"><meta property="og:site_name" content="${SITE_NAME}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(cfg.base)}/icon-512.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#1d60b7">
${extraHead}${adsHead}<style>${CSS}</style></head><body>
<header class="top"><div class="wrap bar"><a href="/"><img src="/logo.png" alt="${SITE_NAME}"></a>
<nav><a href="/">Início</a><a href="/receitas">Receitas</a><a href="/guias">Guias</a><a href="/sobre">Sobre</a></nav></div></header>
<main><div class="wrap">${body}</div></main>
<footer><div class="wrap"><p><a href="/sobre">Sobre</a><a href="/contato">Contato</a><a href="/privacidade">Política de Privacidade</a><a href="/termos">Termos de Uso</a><a href="/guias">Guias</a><a href="/guias/perguntas-frequentes-receita-link">Perguntas frequentes</a><a href="/receitas">Receitas</a></p>
<p>© ${new Date().getFullYear()} ${SITE_NAME} — um produto da ${COMPANY}. As receitas pertencem aos seus criadores; cada página traz o crédito e o link do vídeo original.</p></div></footer>
</body></html>`;
}

// ── Receita ──
function sourceLine(recipe) {
  const f = recipe.fonte || {};
  const rede = PLATFORM_NAMES[f.plataforma] || 'internet';
  const autor = f.autor || recipe.creditos_autor || '';
  const nome = autor ? esc(autor) : 'o criador original';
  const link = f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener nofollow ugc">assista ao vídeo original no ${esc(rede)}</a>` : '';
  return { rede, nome, link, autor };
}

function relatedGuides(list, titulo) {
  if (!list.length) return '';
  return `<div class="card"><h2 style="margin-top:0">${esc(titulo)}</h2><ul class="grid">${list.map(g => `<li><a href="/guias/${g.slug}">${esc(g.titulo)}<small>${esc(g.descricao)}</small></a></li>`).join('')}</ul></div>`;
}

function renderRecipePage(cfg, recipe) {
  const { rede, nome, link, autor } = sourceLine(recipe);
  const ings = (recipe.ingredientes || []).flatMap(s => (s.itens || []).map(i => i.descricao));
  const steps = (recipe.modo_preparo || []).flatMap(s => s.passos || []);
  const desc = `Receita de ${recipe.titulo}: ${ings.length} ingredientes e ${steps.length} passos, escrita a partir de um vídeo de ${autor || rede}.`;

  const ingHtml = (recipe.ingredientes || []).map(sec => `
    ${recipe.ingredientes.length > 1 ? `<h3>${esc(sec.secao)}</h3>` : ''}
    <ul class="ing">${(sec.itens || []).map(i => `<li>${esc(i.descricao)}${i.kcal ? ` <span class="muted">(${esc(i.kcal)})</span>` : ''}</li>`).join('')}</ul>`).join('');
  let n = 0;
  const stepHtml = (recipe.modo_preparo || []).map(sec => `
    ${recipe.modo_preparo.length > 1 ? `<h3>${esc(sec.secao)}</h3>` : ''}
    <ol class="steps" start="${n + 1}">${(sec.passos || []).map(p => { n++; return `<li>${esc(p)}</li>`; }).join('')}</ol>`).join('');

  const ld = {
    '@context': 'https://schema.org', '@type': 'Recipe',
    name: recipe.titulo, description: desc, url: `${cfg.base}/receita/${recipe.slug}`,
    ...(autor ? { author: { '@type': 'Person', name: autor } } : {}),
    ...(recipe.criado_em ? { datePublished: recipe.criado_em.slice(0, 10) } : {}),
    ...(recipe.rendimento ? { recipeYield: recipe.rendimento } : {}),
    recipeIngredient: ings,
    recipeInstructions: steps.map(text => ({ '@type': 'HowToStep', text }))
  };
  const mailto = `mailto:${cfg.contactEmail}?subject=${encodeURIComponent(`Remover receita ${recipe.slug}`)}`;

  const body = `
<article>
<h1>${esc(recipe.titulo)}</h1>
<p class="muted">${esc(desc)}</p>
<p>${recipe.rendimento ? `<span class="pill">Rendimento: ${esc(recipe.rendimento)}</span>` : ''}${recipe.calorias_totais ? `<span class="pill">Total: ${esc(recipe.calorias_totais)}</span>` : ''}<span class="pill">${ings.length} ingredientes</span><span class="pill">${steps.length} passos</span></p>
${adBlock(cfg, 'ADSENSE_SLOT_TOPO')}
<div class="card"><h2 style="margin-top:0">Ingredientes</h2>${ingHtml}</div>
${adBlock(cfg, 'ADSENSE_SLOT_MEIO')}
<div class="card"><h2 style="margin-top:0">Modo de preparo</h2>${stepHtml}</div>
<div class="credit">Receita escrita a partir do vídeo de ${nome} no ${esc(rede)}${link ? ` — ${link}` : ''}. Se gostar, siga o criador. Confira quantidades e tempos antes de cozinhar: a leitura é feita por um sistema automático e pode ter erros.</div>
${relatedGuides(guiasParaReceita(`${recipe.titulo} ${ings.join(' ')} ${steps.join(' ')}`), 'Dicas para fazer esta receita')}
<p style="margin-top:24px"><a class="btn" href="/">Transformar outro vídeo em receita</a></p>
<p class="muted" style="font-size:.9rem">Você é o criador do vídeo e quer que esta página saia do ar? <a href="${esc(mailto)}">Peça a remoção</a> e ela será retirada rapidamente.</p>
</article>
${adBlock(cfg, 'ADSENSE_SLOT_FIM')}`;

  return layout(cfg, {
    title: `${recipe.titulo} — receita escrita | ${SITE_NAME}`,
    description: desc, path: `/receita/${recipe.slug}`, body,
    extraHead: `<script type="application/ld+json">${jsonLd(ld)}</script>`,
    noindex: !cfg.indexRecipes
  });
}

function renderRecipesList(cfg, recipes, total) {
  const items = recipes.map(r => {
    const n = (r.ingredientes || []).reduce((a, s) => a + (s.itens || []).length, 0);
    return `<li><a href="/receita/${esc(r.slug)}">${esc(r.titulo)}<small>${n} ingredientes${r.fonte && r.fonte.autor ? ` · ${esc(r.fonte.autor)}` : ''}</small></a></li>`;
  }).join('');
  const body = `<h1>Receitas</h1><p>Receitas escritas a partir de vídeos do TikTok, YouTube, Instagram e Facebook. Cada página mostra o crédito do criador e o link do vídeo original.</p>
${recipes.length ? `<ul class="grid">${items}</ul>` : '<div class="card">Ainda não há receitas publicadas aqui. <a href="/">Cole o link de um vídeo</a> e a primeira receita aparece nesta lista.</div>'}
<p class="muted">${total} receita(s) no total.</p>`;
  return layout(cfg, { title: `Receitas escritas | ${SITE_NAME}`, description: 'Receitas escritas a partir de vídeos de culinária, com ingredientes e modo de preparo.', path: '/receitas', body });
}

function renderGuiasList(cfg) {
  const body = `<h1>Guias de cozinha</h1><p>Textos práticos para o dia a dia: ponto do arroz e do feijão, bolo que não sola, temperatura do forno, air fryer, congelamento, segurança dos alimentos e muito mais. Tudo escrito pela equipe do ${SITE_NAME}.</p>
<ul class="grid">${GUIAS.map(g => `<li><a href="/guias/${g.slug}">${esc(g.titulo)}<small>${esc(g.descricao)}</small></a></li>`).join('')}</ul>`;
  return layout(cfg, { title: `Guias de cozinha | ${SITE_NAME}`, description: 'Guias práticos: medidas de cozinha, conservação de alimentos, substituição de ingredientes e mais.', path: '/guias', body });
}

function renderGuia(cfg, guia) {
  const i = GUIAS.indexOf(guia);
  const outros = [1, 2, 3].map(k => GUIAS[(i + k) % GUIAS.length]).filter(g => g !== guia);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: guia.titulo, description: guia.descricao, inLanguage: 'pt-BR',
    url: `${cfg.base}/guias/${guia.slug}`, dateModified: '2026-12-09',
    author: { '@type': 'Organization', name: SITE_NAME, url: cfg.base },
    publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${cfg.base}/logo.png` } }
  };
  const body = `<article><p class="muted" style="margin:0 0 6px"><a href="/guias">Guias</a> › ${esc(guia.titulo)}</p><h1>${esc(guia.titulo)}</h1><p class="muted">${esc(guia.descricao)}</p><p class="muted" style="font-size:.9rem">Atualizado em ${ATUALIZADO} · Equipe ${SITE_NAME}</p>${adBlock(cfg, 'ADSENSE_SLOT_TOPO')}<div class="card">${guia.html}</div>${adBlock(cfg, 'ADSENSE_SLOT_FIM')}
${relatedGuides(outros, 'Leia também')}
<p><a class="btn" href="/">Transformar um vídeo em receita</a></p></article>`;
  return layout(cfg, { title: `${guia.titulo} | ${SITE_NAME}`, description: guia.descricao, path: `/guias/${guia.slug}`, body, extraHead: `<script type="application/ld+json">${jsonLd(ld)}</script>` });
}

// ── Páginas fixas ──
function staticPage(cfg, name) {
  const mail = esc(cfg.contactEmail);
  const pages = {
    sobre: {
      title: 'Sobre o Receita.link',
      description: 'O que é o Receita.link, como ele transforma vídeos de receita em receita escrita e quem está por trás do site.',
      html: `<h1>Sobre o ${SITE_NAME}</h1>
<p>O ${SITE_NAME} nasceu de um incômodo comum: vídeos de receita são bonitos, mas difíceis de seguir na cozinha. Você pausa, volta, anota ingrediente por ingrediente e perde a conta da quantidade. Aqui você cola o link do vídeo e recebe a receita escrita, com ingredientes e modo de preparo separados.</p>
<h2>Como funciona</h2>
<p>Você cola o link de um vídeo público do TikTok, YouTube, Instagram ou Facebook. O sistema primeiro procura a receita no texto do post. Quando ela não está lá, uma inteligência artificial assiste ao vídeo e escreve o que foi dito e mostrado, sem inventar ingredientes ou passos que não apareceram. Quando uma quantidade não é informada pelo criador, ela aparece como "quantidade não especificada".</p>
<h2>Guias de cozinha</h2>
<p>Além da ferramenta, escrevemos <a href="/guias">guias práticos</a> sobre as dúvidas que mais aparecem na cozinha de casa: o ponto do arroz e do feijão, por que o bolo sola, quantos graus tem o forno médio, como usar a air fryer, como congelar marmitas e como saber se a carne está bem cozida. São textos nossos, pensados para quem cozinha no dia a dia.</p>
<h2>Respeito aos criadores</h2>
<p>Todo vídeo é de alguém que testou e gravou a receita. Por isso cada página mostra o nome do criador e o link do vídeo original. Se você é criador e quer que uma página saia do ar, escreva para <a href="mailto:${mail}">${mail}</a>.</p>
<h2>Limites</h2>
<p>A leitura é automática e pode errar, principalmente em vídeos sem fala e sem legenda. Confira quantidades, tempos e temperaturas antes de cozinhar, e siga os cuidados de segurança dos alimentos descritos em nossos <a href="/guias">guias</a>.</p>
<h2>Quem faz</h2>
<p>O ${SITE_NAME} é um produto da ${COMPANY}, empresa brasileira de desenvolvimento de software. O site é gratuito e se mantém com anúncios.</p>
<p>Dúvidas, sugestões ou problemas? Veja a página de <a href="/contato">contato</a>.</p>`
    },
    contato: {
      title: 'Contato',
      description: `Fale com a equipe do ${SITE_NAME}: dúvidas, sugestões, relato de erros e pedidos de remoção de conteúdo.`,
      html: `<h1>Contato</h1>
<p>Escreva para <a href="mailto:${mail}">${mail}</a>. Respondemos em dias úteis.</p>
<h2>Do que você precisa?</h2>
<ul>
<li><strong>Erro em uma receita:</strong> mande o endereço da página e o que está errado.</li>
<li><strong>Vídeo que não funciona:</strong> mande o link e a rede (TikTok, YouTube, Instagram ou Facebook).</li>
<li><strong>Remoção de conteúdo:</strong> se você é o criador do vídeo ou dono de um conteúdo e quer que uma página seja retirada, mande o endereço da página e uma forma de confirmarmos que o vídeo é seu. A remoção é rápida.</li>
<li><strong>Privacidade:</strong> pedidos sobre seus dados também vão para este e-mail (veja a <a href="/privacidade">Política de Privacidade</a>).</li>
</ul>
<p class="muted">${COMPANY}.</p>`
    },
    privacidade: {
      title: 'Política de Privacidade',
      description: `Como o ${SITE_NAME} trata dados, cookies e anúncios.`,
      html: `<h1>Política de Privacidade</h1>
<p class="muted">Atualizada em ${ATUALIZADO}.</p>
<p>Esta política explica quais informações o ${SITE_NAME}, da ${COMPANY}, coleta e como as usa, em linha com a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>
<h2>Quem é o responsável</h2>
<p>O responsável pelo tratamento dos dados é a ${COMPANY}, dona do ${SITE_NAME}. Para qualquer assunto sobre privacidade, inclusive para falar com o encarregado de dados, escreva para <a href="mailto:${mail}">${mail}</a>.</p>
<h2>O que coletamos</h2>
<ul>
<li><strong>Links que você cola:</strong> o endereço do vídeo é enviado aos nossos servidores para gerar a receita. Não pedimos nome, e-mail nem senha para usar o site.</li>
<li><strong>Receitas geradas:</strong> a receita criada fica salva e pode aparecer em uma página pública do site, com o crédito do criador do vídeo.</li>
<li><strong>Dados técnicos:</strong> endereço IP, tipo de navegador e páginas visitadas, registrados pelos nossos servidores e pelos serviços que usamos, para segurança, funcionamento e estatísticas.</li>
<li><strong>No seu navegador:</strong> guardamos a última receita gerada (armazenamento local) para você não perdê-la ao recarregar a página. Ela fica só no seu aparelho.</li>
</ul>
<h2>Serviços de terceiros</h2>
<ul>
<li><strong>Inteligência artificial (Google Gemini):</strong> quando necessário, o texto ou o vídeo do post é enviado à API do Google para escrever a receita.</li>
<li><strong>Hospedagem (Vercel) e banco de dados:</strong> o site roda na Vercel e as receitas podem ser guardadas em um serviço de banco de dados.</li>
<li><strong>Redes sociais:</strong> para ler um vídeo, acessamos páginas públicas do TikTok, YouTube, Instagram ou Facebook. Não usamos o login de ninguém.</li>
</ul>
<h2>Cookies e anúncios (Google AdSense)</h2>
<p>O site exibe anúncios do Google AdSense. O Google e seus parceiros usam cookies e identificadores para exibir anúncios com base em visitas anteriores a este e a outros sites e para medir o desempenho deles. Os anúncios personalizados dependem do seu consentimento onde a lei exige, e você pode recusá-lo na mensagem de consentimento exibida no site.</p>
<ul>
<li>Você pode gerenciar a personalização de anúncios em <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>.</li>
<li>Saiba como o Google usa dados de sites parceiros em <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>.</li>
<li>Também é possível bloquear ou apagar cookies nas configurações do seu navegador. Algumas partes do site podem funcionar de forma limitada.</li>
</ul>
<h2>Para que usamos</h2>
<ul>
<li>Gerar a receita que você pediu e manter a página dela no ar.</li>
<li>Manter o site funcionando, seguro e protegido contra abuso.</li>
<li>Entender quais páginas são mais usadas e melhorar o serviço.</li>
<li>Exibir anúncios, que pagam os custos do site.</li>
</ul>
<p>As bases legais são a execução do serviço que você pediu, o nosso legítimo interesse em manter o site seguro e funcionando, e o seu consentimento para cookies de anúncios personalizados, quando a lei exige.</p>
<h2>Por quanto tempo guardamos</h2>
<p>Registros técnicos dos servidores são guardados pelo tempo necessário para segurança e pelo prazo exigido em lei (o Marco Civil da Internet pede 6 meses para registros de acesso). As receitas publicadas ficam no ar até que o criador do vídeo ou alguém com direito sobre o conteúdo peça a remoção, ou até decidirmos retirá-las.</p>
<h2>Dados fora do Brasil</h2>
<p>Alguns dos serviços que usamos (Google, Vercel e banco de dados) podem guardar ou processar dados em servidores fora do Brasil, principalmente nos Estados Unidos. Escolhemos fornecedores que oferecem proteção adequada aos dados, como pede a LGPD.</p>
<h2>Seus direitos</h2>
<p>Pela LGPD, você pode pedir confirmação de tratamento, acesso, correção, anonimização ou exclusão de dados, informações sobre com quem compartilhamos, e a retirada de um consentimento. Escreva para <a href="mailto:${mail}">${mail}</a> e respondemos em até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
<h2>Crianças</h2>
<p>O site não é voltado a menores de 13 anos e não coleta dados pessoais de forma intencional.</p>
<h2>Mudanças</h2>
<p>Podemos atualizar esta política. A data no topo mostra a última revisão.</p>`
    },
    termos: {
      title: 'Termos de Uso',
      description: `Regras de uso do ${SITE_NAME}.`,
      html: `<h1>Termos de Uso</h1>
<p class="muted">Atualizados em ${ATUALIZADO}.</p>
<p>Ao usar o ${SITE_NAME}, você concorda com os termos abaixo.</p>
<h2>O serviço</h2>
<p>O ${SITE_NAME} escreve receitas a partir de vídeos públicos de terceiros. O serviço é gratuito, oferecido como está, e pode mudar ou ficar indisponível a qualquer momento.</p>
<h2>Como usar</h2>
<ul>
<li>Use apenas links de vídeos públicos e não use o site para fins ilegais ou para sobrecarregar os servidores (por exemplo, com pedidos automáticos em grande volume).</li>
<li>Não envie conteúdo que viole direitos de terceiros, seja ofensivo ou ilegal.</li>
</ul>
<h2>Conteúdo dos criadores</h2>
<p>Os vídeos e as receitas originais pertencem aos seus criadores. As páginas do site são uma transcrição escrita feita por sistema automático, com o crédito e o link do vídeo original. Se você é o criador e quer a remoção de uma página, escreva para <a href="mailto:${mail}">${mail}</a>.</p>
<h2>Precisão e segurança</h2>
<p>A leitura é automática e pode conter erros de ingredientes, quantidades, tempos e temperaturas. Confira tudo antes de cozinhar. Cuidados com alergias, intolerâncias e segurança dos alimentos são de responsabilidade de quem prepara e consome a receita. O ${SITE_NAME} não é aconselhamento médico ou nutricional, e as calorias, quando aparecem, são estimativas.</p>
<h2>Limitação de responsabilidade</h2>
<p>Na máxima extensão permitida pela lei, a ${COMPANY} não se responsabiliza por danos decorrentes do uso das receitas ou da indisponibilidade do site.</p>
<h2>Anúncios e links</h2>
<p>O site exibe anúncios e links para sites de terceiros, sobre os quais não temos controle.</p>
<h2>Lei aplicável</h2>
<p>Estes termos seguem as leis do Brasil.</p>`
    }
  };
  const p = pages[name];
  if (!p) return null;
  return layout(cfg, { title: `${p.title} | ${SITE_NAME}`, description: p.description, path: `/${name}`, body: `<div class="card">${p.html}</div>` });
}

function render404(cfg, message) {
  return layout(cfg, {
    title: `Página não encontrada | ${SITE_NAME}`, description: 'Página não encontrada.', path: '/404', noindex: true,
    body: `<h1>Página não encontrada</h1><p>${esc(message || 'Esse endereço não existe ou a receita não está mais disponível.')}</p><p><a class="btn" href="/">Gerar uma receita</a> <a href="/receitas">Ver receitas</a></p>`
  });
}

function renderSitemap(cfg, recipes) {
  const urls = [
    ['/', 1.0], ['/receitas', 0.8], ['/guias', 0.8], ['/sobre', 0.4], ['/contato', 0.4], ['/privacidade', 0.3], ['/termos', 0.3],
    ...GUIAS.map(g => [`/guias/${g.slug}`, 0.7, '2026-12-09']),
    ...(cfg.indexRecipes ? recipes.map(r => [`/receita/${r.slug}`, 0.6, r.criado_em]) : [])
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, pr, d]) => `<url><loc>${esc(cfg.base)}${esc(p)}</loc>${d ? `<lastmod>${esc(String(d).slice(0, 10))}</lastmod>` : ''}<priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`;
}

function renderRobots(cfg) {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: Mediapartners-Google\nAllow: /\n\nSitemap: ${cfg.base}/sitemap.xml\n`;
}

// ads.txt: o AdSense pede este arquivo. O número do editor (pub-...) vem do mesmo ADSENSE_CLIENT.
function renderAdsTxt(cfg) {
  const pub = cfg.adsenseClient.replace(/^ca-/, '');
  return pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : '# Defina a variável ADSENSE_CLIENT (ca-pub-XXXXXXXXXXXXXXXX) para gerar este arquivo.\n';
}

module.exports = {
  config, esc, renderRecipePage, renderRecipesList, renderGuiasList, renderGuia, staticPage, render404,
  renderSitemap, renderRobots, renderAdsTxt, GUIAS
};
