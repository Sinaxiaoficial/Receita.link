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

## Segurança da chave do Gemini
- As chaves ficam só nas variáveis da Vercel (`GEMINI_API_KEYS` / `GEMINI_API_KEY`). Nunca vão para a tela nem para o GitHub.
- A API só aceita pedidos vindos do próprio site. Outros sites recebem "acesso não permitido".
- Limite por pessoa: `LIMITE_POR_IP_HORA` (padrão 20) e `LIMITE_POR_IP_DIA` (padrão 60).
- Teto do site por dia: `LIMITE_DIARIO_TOTAL` (padrão 1500 receitas novas). Receitas já prontas não contam.
- Com o banco Upstash ligado, os limites valem para todos os servidores juntos. Sem ele, cada servidor conta separado.
- `ALLOWED_ORIGINS`: outros endereços que podem usar a API (separados por vírgula), se precisar.
- O servidor nunca acessa endereços internos (proteção contra SSRF) e limita downloads a 150 MB.
- Textos das receitas salvas têm tamanho limitado e links removidos (evita spam nas páginas públicas).
- Cabeçalhos de segurança em todas as páginas (nosniff, proteção contra o site ser aberto dentro de outro, HSTS).
- Receita já gerada por alguém volta na hora, direto do banco, sem gastar Gemini.
- Proteção extra contra robôs (opcional): na Vercel, Firewall > ative "Bot Protection" e crie uma regra de limite para `/api/recipe/url`.
- No Google Cloud, em cada chave: restringir para "Generative Language API", e pôr alerta de orçamento se a conta tiver cobrança ativa.

## Como cada rede é lida
1. Receita escrita na legenda/descrição: lida por regras, **sem Gemini** (grátis).
2. Legenda que a regra não entendeu: Gemini lê só o texto (barato).
3. YouTube: legenda do vídeo, se existir; senão o Gemini assiste pelo link.
4. Instagram/Facebook: só vídeos públicos, sem login. Se a legenda não tem a receita e o vídeo não pode ser baixado, o site avisa e **não inventa** passos.

## Antes de pedir a análise do AdSense
- O site já tem 20 guias próprios (cerca de 8.700 palavras), Sobre, Contato, Privacidade, Termos e Perguntas frequentes.
- Use o site por alguns dias e gere umas 10 a 20 receitas, para a lista de receitas não ficar vazia.
- Cadastre o site no Google Search Console e envie o endereço `/sitemap.xml`.
- Peça a análise só depois que o domínio próprio estiver funcionando com HTTPS.
- O Google pode recusar sites com muitas páginas que só reescrevem vídeos de terceiros. Por isso cada receita traz crédito, link do vídeo, pedido de remoção e dicas dos guias. Se for recusado por "conteúdo de pouco valor", coloque `INDEX_RECIPE_PAGES=false`, escreva mais alguns guias e peça de novo.
- Responda rápido a pedidos de remoção de criadores (e-mail em `CONTACT_EMAIL`).

## Testes
`npm test` (44 testes, sem internet e sem gastar Gemini).
