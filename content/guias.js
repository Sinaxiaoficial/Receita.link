'use strict';

// Guias escritos para o site (conteúdo próprio, em português). Os valores de medidas são
// aproximados: variam com a marca, a umidade e a forma de encher a xícara.

const GUIAS = [
  {
    slug: 'como-transformar-video-de-receita-em-receita-escrita',
    titulo: 'Como transformar um vídeo de receita em receita escrita',
    descricao: 'Passo a passo para tirar ingredientes e modo de preparo de vídeos do TikTok, YouTube, Instagram e Facebook, sem ficar pausando.',
    html: `
<p>Vídeos de receita são ótimos para ver como o prato fica, mas ruins para cozinhar de verdade: a pessoa fala rápido, os ingredientes passam em segundos e você acaba pausando e voltando o vídeo toda hora com a mão suja de farinha. Transformar o vídeo em uma receita escrita resolve isso, e dá para fazer de três jeitos.</p>

<h2>1. Procure a receita na descrição</h2>
<p>Muita gente que posta receita escreve a lista de ingredientes (e às vezes o preparo inteiro) na descrição do vídeo ou na legenda. No YouTube, a descrição fica abaixo do vídeo, no botão "mais". No Instagram e no Facebook, está na legenda do post. No TikTok, a legenda aparece embaixo do nome do criador. Se estiver lá, basta copiar.</p>

<h2>2. Anote enquanto assiste</h2>
<p>Quando a receita só existe na fala, o caminho manual é assistir uma vez inteira, sem anotar, só para entender o prato. Na segunda vez, pause em cada ingrediente e escreva a quantidade. Repare em três pontos que costumam escapar: a medida usada (xícara, copo, colher, lata), o tempo de forno ou fogo e a temperatura.</p>

<h2>3. Use o Receita.link</h2>
<p>O Receita.link faz esse trabalho por você. Cole o link do vídeo (TikTok, YouTube, Instagram ou Facebook) e o site devolve a receita escrita, com ingredientes e modo de preparo separados. Primeiro ele procura a receita no texto do post; quando ela não está lá, a inteligência artificial assiste ao vídeo e escreve o que foi dito e mostrado.</p>
<p>Alguns cuidados para o melhor resultado:</p>
<ul>
<li>Use o link de um vídeo <strong>público</strong>. Vídeos privados ou de contas fechadas não podem ser lidos.</li>
<li>Prefira vídeos de <strong>uma receita só</strong>. Compilações com vários pratos confundem a leitura.</li>
<li>Se algum ingrediente aparecer como "quantidade não especificada", é porque o criador não falou nem mostrou a medida. O site não inventa valores.</li>
<li>Confira a receita antes de cozinhar, principalmente quantidades e tempos. A leitura automática é uma ajuda, não substitui o seu olhar.</li>
</ul>

<h2>Dê o crédito ao criador</h2>
<p>Quem faz o vídeo teve o trabalho de testar e gravar a receita. Por isso cada receita do Receita.link mostra o nome do criador e o link do vídeo original. Se gostar do resultado, vale seguir o perfil e deixar uma curtida.</p>
`
  },
  {
    slug: 'medidas-de-cozinha-xicara-colher-gramas-e-mililitros',
    titulo: 'Medidas de cozinha: xícara, colher e copo em gramas e mililitros',
    descricao: 'Tabela de conversão das medidas caseiras mais usadas em receitas brasileiras, com temperaturas de forno e unidades americanas.',
    html: `
<p>Receitas brasileiras misturam medidas caseiras (xícara, colher, copo) com gramas e mililitros. Já os vídeos que vêm de fora trazem onças, libras e graus Fahrenheit. Esta tabela ajuda a converter. Os valores são aproximados, porque o peso de uma xícara muda com o ingrediente, com a marca e com o quanto você aperta ou peneira.</p>

<h2>Volumes</h2>
<table>
<thead><tr><th>Medida</th><th>Equivale a</th></tr></thead>
<tbody>
<tr><td>1 xícara (chá)</td><td>240 ml</td></tr>
<tr><td>1 copo americano</td><td>cerca de 190 ml (varia de 150 a 200 ml conforme o copo)</td></tr>
<tr><td>1 colher (sopa)</td><td>15 ml</td></tr>
<tr><td>1 colher (sobremesa)</td><td>10 ml</td></tr>
<tr><td>1 colher (chá)</td><td>5 ml</td></tr>
<tr><td>1 colher (café)</td><td>cerca de 2,5 ml</td></tr>
<tr><td>1 cup (EUA)</td><td>240 ml</td></tr>
<tr><td>1 fl oz</td><td>cerca de 30 ml</td></tr>
</tbody>
</table>

<h2>Uma xícara (240 ml) de alguns ingredientes, em gramas</h2>
<table>
<thead><tr><th>Ingrediente</th><th>Peso aproximado</th></tr></thead>
<tbody>
<tr><td>Água ou leite</td><td>240 g</td></tr>
<tr><td>Farinha de trigo</td><td>120 g</td></tr>
<tr><td>Açúcar refinado ou cristal</td><td>180 a 200 g</td></tr>
<tr><td>Açúcar de confeiteiro</td><td>120 g</td></tr>
<tr><td>Amido de milho</td><td>130 g</td></tr>
<tr><td>Cacau ou chocolate em pó</td><td>90 g</td></tr>
<tr><td>Leite em pó</td><td>120 g</td></tr>
<tr><td>Aveia em flocos</td><td>85 g</td></tr>
<tr><td>Arroz cru</td><td>190 g</td></tr>
<tr><td>Manteiga</td><td>200 a 225 g</td></tr>
<tr><td>Óleo</td><td>215 g</td></tr>
<tr><td>Mel</td><td>340 g</td></tr>
</tbody>
</table>
<p>Para a precisão que bolos e pães pedem, uma balança de cozinha faz muita diferença. Medir por peso evita o erro de encher a xícara mais ou menos do que a receita original.</p>

<h2>Embalagens comuns</h2>
<ul>
<li>1 lata ou caixinha de leite condensado: 395 g</li>
<li>1 caixinha de creme de leite: 200 g</li>
<li>1 ovo médio sem casca: cerca de 50 g (clara perto de 30 g e gema perto de 18 g)</li>
</ul>

<h2>Pesos americanos</h2>
<ul>
<li>1 oz (onça): cerca de 28 g</li>
<li>1 lb (libra): cerca de 454 g</li>
<li>1 stick de manteiga: cerca de 113 g</li>
</ul>

<h2>Temperaturas do forno</h2>
<table>
<thead><tr><th>Uso</th><th>°C</th><th>°F</th></tr></thead>
<tbody>
<tr><td>Forno baixo</td><td>150</td><td>300</td></tr>
<tr><td>Forno brando</td><td>165</td><td>325</td></tr>
<tr><td>Forno médio</td><td>180</td><td>350</td></tr>
<tr><td>Forno médio alto</td><td>190</td><td>375</td></tr>
<tr><td>Forno alto</td><td>200</td><td>400</td></tr>
<tr><td>Forno muito alto</td><td>220</td><td>425</td></tr>
</tbody>
</table>
<p>Cada forno é diferente. Se o seu esquenta mais do que o marcado, os tempos da receita podem encurtar; vale testar o ponto algum tempo antes do indicado.</p>
`
  },
  {
    slug: 'conservar-sobras-e-cozinhar-com-seguranca',
    titulo: 'Como conservar sobras e cozinhar com segurança',
    descricao: 'Cuidados básicos com temperatura, geladeira, freezer e carnes para evitar problemas ao cozinhar e guardar comida em casa.',
    html: `
<p>Cozinhar em casa é mais barato e mais saudável, mas alguns cuidados simples evitam intoxicação alimentar. As orientações abaixo são recomendações gerais de segurança de alimentos. Em caso de dúvida, siga o que a vigilância sanitária do seu país ou da sua cidade indica.</p>

<h2>Higiene antes de começar</h2>
<ul>
<li>Lave as mãos com água e sabão antes de manusear alimentos e depois de tocar em carne crua ou ovos.</li>
<li>Use tábuas e facas separadas para carne crua e para alimentos que serão comidos crus, como saladas.</li>
<li>Lave frutas e verduras em água corrente. Se for comer cru, deixe de molho em água com hipoclorito próprio para alimentos, seguindo as instruções da embalagem.</li>
</ul>

<h2>Cozinhe até o ponto certo</h2>
<p>A cor da carne nem sempre mostra se ela está pronta. Um termômetro de cozinha é o jeito mais seguro. As referências mais usadas são:</p>
<ul>
<li>Aves inteiras ou em pedaços: 74 °C no centro</li>
<li>Carne moída e hambúrgueres: 71 °C</li>
<li>Sobras reaquecidas: 74 °C, bem quentes e fumegando</li>
</ul>
<p>Ovos devem ter a clara firme. Para quem tem mais risco (crianças pequenas, gestantes, idosos e pessoas com imunidade baixa), evite receitas com ovo cru.</p>

<h2>Geladeira e freezer</h2>
<ul>
<li>A geladeira deve ficar em 5 °C ou menos, e o freezer em -18 °C.</li>
<li>Guarde as sobras em até 2 horas depois de prontas. Comida quente pode ir à geladeira em potes rasos, que esfriam mais rápido.</li>
<li>Em geral, comida cozida dura de 3 a 4 dias na geladeira. Passou disso, congele ou descarte.</li>
<li>Escreva a data nos potes. Parece exagero, mas evita a dúvida de "será que ainda está bom?".</li>
</ul>

<h2>Descongelar com segurança</h2>
<p>Não deixe carne descongelando em cima da pia por horas. Prefira a geladeira (planeje com um dia de antecedência), o micro-ondas na função descongelar (e cozinhe logo em seguida) ou água fria em saco bem fechado, trocando a água a cada 30 minutos. Depois de descongelado, não congele de novo sem cozinhar antes.</p>

<h2>Arroz e outros cuidados específicos</h2>
<p>Arroz cozido deixado em temperatura ambiente por muito tempo pode desenvolver bactérias que resistem a um novo aquecimento. Esfrie e guarde na geladeira o quanto antes. Cuidado também com alimentos feitos com maionese caseira e com carnes em marmitas guardadas fora da geladeira em dias quentes.</p>

<h2>Na dúvida, descarte</h2>
<p>Cheiro estranho, textura viscosa, bolor ou sabor azedo são sinais para jogar fora. Algumas bactérias não mudam o cheiro nem o gosto, por isso o prazo e a conservação importam mais do que o "teste do nariz".</p>
`
  },
  {
    slug: 'substituicoes-de-ingredientes-quando-falta-algo',
    titulo: 'Substituições de ingredientes: o que usar quando falta algo na receita',
    descricao: 'Trocas simples e testadas para ovo, leite, fermento, açúcar mascavo, ervas e outros ingredientes comuns.',
    html: `
<p>Quase todo mundo já começou uma receita e descobriu que faltava um ingrediente. Algumas trocas funcionam bem. Outras mudam a textura ou o sabor, então vale saber o que esperar. Estas são as substituições mais usadas em receitas caseiras.</p>

<h2>Laticínios</h2>
<ul>
<li><strong>Leitelho (buttermilk):</strong> 1 xícara de leite com 1 colher (sopa) de suco de limão ou vinagre branco. Mexa e deixe descansar de 5 a 10 minutos.</li>
<li><strong>Creme de leite fresco:</strong> pode ser trocado por creme de leite de caixinha na maioria das receitas de molho e sobremesa, mas ele não bate em chantilly do mesmo jeito.</li>
</ul>

<h2>Ovos</h2>
<ul>
<li><strong>Em bolos simples:</strong> 1 ovo pode ser trocado por 1 colher (sopa) de linhaça moída misturada com 3 colheres (sopa) de água, deixada 5 minutos para formar um gel. Outra opção é 1/4 de xícara de purê de banana ou de maçã, que deixa o bolo mais úmido e com um leve sabor da fruta.</li>
<li>Em receitas em que o ovo é a base (omelete, pudim, merengue), não há troca que dê o mesmo resultado.</li>
</ul>

<h2>Fermentos e espessantes</h2>
<ul>
<li><strong>Fermento químico:</strong> 1 colher (chá) pode ser trocada por 1/4 de colher (chá) de bicarbonato de sódio com 1/2 colher (chá) de creme de tártaro. Sem o creme de tártaro, use o bicarbonato junto de um ingrediente ácido da receita (iogurte, suco de limão, leitelho).</li>
<li><strong>Amido de milho no lugar de farinha de trigo, para engrossar:</strong> use cerca de metade da quantidade. Ou seja, 1 colher (sopa) de amido substitui mais ou menos 2 colheres (sopa) de farinha.</li>
</ul>

<h2>Açúcares</h2>
<ul>
<li><strong>Açúcar mascavo:</strong> 1 xícara de açúcar refinado com 1 colher (sopa) de melado ou de melaço.</li>
<li><strong>Açúcar de confeiteiro:</strong> bata açúcar refinado no liquidificador até virar pó. Se for usar em glacê, acrescente 1 colher (sopa) de amido de milho a cada xícara para evitar que empedre.</li>
</ul>

<h2>Temperos e ervas</h2>
<ul>
<li><strong>Ervas frescas e secas:</strong> a regra é 3 para 1. Em vez de 1 colher (sopa) de ervas frescas, use 1 colher (chá) das secas.</li>
<li><strong>Alho em pó:</strong> cerca de 1/8 de colher (chá) equivale a 1 dente de alho.</li>
<li><strong>Suco de limão e vinagre:</strong> trocam entre si na proporção de 1 para 1 na maioria dos preparos, com uma pequena diferença de sabor.</li>
</ul>

<h2>Antes de trocar</h2>
<p>Em receitas de pão e de confeitaria, a química é mais exigente: mudar a quantidade de farinha, gordura ou líquido muda o resultado. Em ensopados, molhos e saladas, há mais liberdade para improvisar. Quando for trocar algo importante, mude uma coisa de cada vez para saber o que funcionou.</p>
`
  }
];

// Guias extras (arquivo separado só para não ficar um arquivo gigante)
const { GUIAS2 } = require('./guias2');
GUIAS.push(...GUIAS2);

// Palavras de uma receita que indicam qual guia ajuda (aparece na página da receita).
const TEMAS = [
  [/\bbolo|cupcake|muffin/i, 'por-que-o-bolo-sola-ou-afunda'],
  [/air ?fryer|fritadeira/i, 'como-adaptar-receitas-para-air-fryer'],
  [/\barroz|risoto/i, 'arroz-soltinho-como-acertar-o-ponto'],
  [/feij[aã]o|lentilha|gr[aã]o-de-bico/i, 'feijao-na-panela-de-pressao-tempo-e-seguranca'],
  [/brigadeiro|beijinho|leite condensado/i, 'brigadeiro-ponto-certo'],
  [/pudim|flan/i, 'pudim-de-leite-sem-furinhos'],
  [/\bp[aã]o\b|p[aã]es|fermento biol[oó]gico|pizza|focaccia/i, 'massa-de-pao-caseiro-sova-e-fermentacao'],
  [/frango|carne|bife|porco|lombo|hamb[uú]rguer|picanha|peixe/i, 'ponto-de-carne-e-frango-temperatura-interna'],
  [/\bovos? (cozidos?|poch[eê])|ovo cozido/i, 'ovo-cozido-mole-e-poche-tempo-certo'],
  [/forno|assad/i, 'temperatura-do-forno-baixo-medio-alto'],
  [/marmita|congel/i, 'como-congelar-comida-e-marmitas']
];

function guiasParaReceita(texto, max = 3) {
  const out = [];
  for (const [re, slug] of TEMAS) {
    if (out.length >= max) break;
    if (re.test(texto)) { const g = GUIAS.find(x => x.slug === slug); if (g && !out.includes(g)) out.push(g); }
  }
  for (const slug of ['medidas-de-cozinha-xicara-colher-gramas-e-mililitros', 'substituicoes-de-ingredientes-quando-falta-algo', 'conservar-sobras-e-cozinhar-com-seguranca']) {
    if (out.length >= max) break;
    const g = GUIAS.find(x => x.slug === slug); if (g && !out.includes(g)) out.push(g);
  }
  return out;
}

module.exports = { GUIAS, guiasParaReceita };
