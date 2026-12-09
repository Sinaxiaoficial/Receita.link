# Receita.link — o que precisa configurar

## Obrigatório para o AdSense
1. **Domínio próprio** (ex.: receita.link). O AdSense não aprova endereço `.vercel.app`. Na Vercel: Settings > Domains.
2. **Variável `ADSENSE_CLIENT`** (Vercel > Settings > Environment Variables) = seu código `ca-pub-XXXXXXXXXXXXXXXX`. Depois, faça um novo deploy. Isso coloca o código do AdSense no site, gera o `/ads.txt` e libera os anúncios.
3. **Variável `CONTACT_EMAIL`** = e-mail real que aparece em Contato, Privacidade e nos pedidos de remoção.
4. **Banco Upstash Redis** (grátis, pela Vercel Marketplace > Storage). Ele cria `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` (ou `KV_REST_API_URL` e `KV_REST_API_TOKEN`). Sem ele, as páginas das receitas somem quando a Vercel reinicia.
5. No painel do AdSense: peça a análise do site, ative a **mensagem de consentimento (CMP)** para Europa/Reino Unido e crie as unidades de anúncio.

## Opcional
- `ADSENSE_SLOT_TOPO`, `ADSENSE_SLOT_MEIO`, `ADSENSE_SLOT_FIM`: números das unidades de anúncio. Sem eles, os anúncios não aparecem nesses lugares.
- `YOUTUBE_API_KEY`: chave grátis da YouTube Data API v3 (deixa a leitura de vídeos do YouTube mais estável).
- `COBALT_API_URL` / `COBALT_API_KEY`: serviço cobalt próprio, como reserva para Instagram/Facebook.
- `INDEX_RECIPE_PAGES=false`: pede ao Google para NÃO indexar as páginas de receita (ver abaixo).
- `SITE_URL`: endereço do site, se quiser fixar (ex.: https://receita.link).
- `DISABLE_TEXT_PARSER=1`: desliga a leitura por regras (sem IA) e manda tudo para o Gemini.

## Como cada rede é lida
1. Receita escrita na legenda/descrição: lida por regras, **sem Gemini** (grátis).
2. Legenda que a regra não entendeu: Gemini lê só o texto (barato).
3. YouTube: legenda do vídeo, se existir; senão o Gemini assiste pelo link.
4. Instagram/Facebook: só vídeos públicos, sem login. Se a legenda não tem a receita e o vídeo não pode ser baixado, o site avisa e **não inventa** passos.

## Cuidados com o AdSense (honesto)
- O Google pode recusar sites cheios de páginas que só reescrevem vídeos de terceiros ("conteúdo de pouco valor"). O site tem 4 guias originais, mas o ideal é publicar mais textos próprios (guias, dicas) e deixar poucas páginas de receita no Google no começo.
- Pedidos de remoção de criadores devem ser atendidos rápido (e-mail em `CONTACT_EMAIL`).
- Textos de Privacidade e Termos são modelos; vale uma revisão jurídica.

## Testes
`npm test` (32 testes, sem internet e sem gastar Gemini).
