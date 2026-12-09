'use strict';

// Mais guias próprios do site. Escritos em linguagem de cozinha de casa.
// Tempos e temperaturas são referências: cada fogão e cada forno tem seu jeito.

const GUIAS2 = [
  {
    slug: 'arroz-soltinho-como-acertar-o-ponto',
    titulo: 'Arroz soltinho: como acertar o ponto todo dia',
    descricao: 'Proporção de água, refogado, fogo e descanso. O que faz o arroz empapar ou grudar no fundo e como evitar.',
    html: `
<p>Arroz parece a coisa mais simples do mundo até o dia em que ele sai empapado, ou cru por dentro, ou com aquela crosta queimada no fundo da panela. A boa notícia é que o problema quase sempre está em um destes pontos: a quantidade de água, o fogo ou a pressa de mexer.</p>

<h2>A proporção que funciona</h2>
<p>Para o arroz branco comum (o agulhinha tipo 1), a conta mais segura é <strong>2 xícaras de água para cada xícara de arroz</strong>. Se o seu arroz costuma ficar mole, baixe para 1 e 3/4. Arroz parboilizado pede um pouco mais de água e mais tempo. Arroz integral pede bem mais: umas 3 xícaras de água por xícara, e cerca de 40 minutos de fogo.</p>
<p>Use sempre a mesma xícara para medir o arroz e a água. Não importa se é xícara de chá ou um copo americano: o que vale é a proporção.</p>

<h2>Lavar ou não lavar?</h2>
<p>O arroz vendido no Brasil já vem limpo, então lavar não é obrigatório. Mas lavar tira o excesso de amido da superfície, e é esse amido que deixa os grãos grudados. Se você quer arroz bem soltinho, lave em uma peneira até a água sair quase transparente e deixe escorrer bem antes de ir para a panela.</p>

<h2>Passo a passo</h2>
<ol>
<li>Coloque a água para ferver em outra panela ou na chaleira. Água já quente encurta o tempo e ajuda os grãos a cozinharem por igual.</li>
<li>Na panela do arroz, aqueça um fio de óleo e refogue um pouco de cebola picada e um dente de alho, só até perfumar. Alho queimado amarga, então fogo médio.</li>
<li>Junte o arroz escorrido e mexa por um ou dois minutos, até os grãos ficarem esbranquiçados e soltos. Esse é o refogado, e ele faz diferença.</li>
<li>Coloque o sal (mais ou menos 1 colher de chá rasa por xícara de arroz) e a água quente. Mexa uma vez só.</li>
<li>Quando voltar a ferver, abaixe o fogo para o mínimo, tampe deixando uma frestinha e não mexa mais.</li>
<li>Em uns 15 a 18 minutos a água some e aparecem furinhos na superfície. Desligue, tampe totalmente e deixe descansar 5 minutos. Depois solte com um garfo.</li>
</ol>

<h2>Por que deu errado</h2>
<ul>
<li><strong>Empapou:</strong> água demais, ou você mexeu durante o cozimento. Mexer quebra os grãos e solta amido.</li>
<li><strong>Ficou duro por dentro:</strong> água de menos ou fogo alto demais, que secou a água antes do grão cozinhar. Se acontecer, pingue meia xícara de água quente, tampe e deixe mais uns minutos no fogo baixo.</li>
<li><strong>Queimou no fundo:</strong> fogo alto no final ou panela fina. Uma panela de fundo grosso resolve boa parte disso.</li>
</ul>

<h2>Sobrou arroz?</h2>
<p>Arroz cozido deve ir para a geladeira assim que esfriar, em pote fechado, e dura uns 3 dias. Ele também congela muito bem em porções. Na hora de usar, aqueça com uma colher de água. E se quiser aproveitar, bolinho de arroz e arroz de forno são ótimos destinos para a sobra.</p>
`
  },
  {
    slug: 'feijao-na-panela-de-pressao-tempo-e-seguranca',
    titulo: 'Feijão na panela de pressão: tempo, caldo grosso e segurança',
    descricao: 'Quanto tempo cozinhar cada tipo de feijão, se vale deixar de molho, como engrossar o caldo e os cuidados com a panela de pressão.',
    html: `
<p>Feijão bom é aquele de caldo grosso, grão macio e inteiro, e temperado na hora certa. A panela de pressão é a melhor amiga de quem faz feijão em casa, mas também é a panela que mais pede atenção. Aqui vai o que a gente aprende depois de muito feijão feito.</p>

<h2>Deixar de molho vale a pena?</h2>
<p>Vale. Deixar o feijão de molho em água por 8 a 12 horas (pode ser de um dia para o outro, na geladeira se estiver calor) faz ele cozinhar mais rápido e por igual. Muita gente também sente que o feijão fica mais leve para a digestão quando a água do molho é descartada. Não é obrigatório, mas quem esquece de deixar de molho precisa contar com mais tempo de panela.</p>
<p>Antes de tudo, espalhe o feijão em uma bandeja e tire pedrinhas e grãos estragados. Depois lave bem.</p>

<h2>Quanto tempo de pressão</h2>
<p>O tempo começa a contar quando a panela começa a chiar. Os valores abaixo são uma média, porque depende da idade do feijão (feijão velho demora bem mais) e da panela:</p>
<table>
<tr><th>Feijão</th><th>Com molho</th><th>Sem molho</th></tr>
<tr><td>Carioca</td><td>20 a 25 min</td><td>35 a 40 min</td></tr>
<tr><td>Preto</td><td>25 a 30 min</td><td>40 a 45 min</td></tr>
<tr><td>Fradinho</td><td>10 a 15 min</td><td>20 a 25 min</td></tr>
<tr><td>Branco</td><td>20 a 25 min</td><td>35 a 40 min</td></tr>
</table>
<p>Na dúvida, cozinhe pelo tempo menor, espere a pressão sair, prove um grão e volte ao fogo se precisar.</p>

<h2>Proporção de água</h2>
<p>Coloque água até cobrir o feijão com uns dois dedos a mais, ou cerca de 3 xícaras de água para cada xícara de feijão demolhado. Uma folha de louro na panela já dá outro perfume.</p>

<h2>O tempero e o caldo grosso</h2>
<p>O segredo do feijão de casa está no refogado feito depois. Com o feijão já cozido, aqueça um pouco de óleo ou bacon em outra panela, doure alho e cebola, e então junte uma concha de feijão com caldo. Amasse bem esses grãos com as costas da colher, misture e devolva tudo para a panela grande. Deixe ferver sem tampa por 10 a 15 minutos, mexendo de vez em quando. Os grãos amassados é que engrossam o caldo. Acerte o sal só nessa hora.</p>

<h2>Segurança com a panela de pressão</h2>
<ul>
<li>Nunca encha mais da metade da panela quando for cozinhar feijão. Ele faz espuma, e a espuma pode entupir a válvula.</li>
<li>Antes de usar, confira se a válvula está limpa e se a borracha da tampa não está ressecada ou rachada.</li>
<li>Depois de desligar, espere a pressão sair sozinha. Se tiver pressa, leve a panela até a pia e deixe cair água fria na tampa, sem molhar a válvula.</li>
<li>Nunca force a tampa para abrir. Se ela não sai, ainda tem pressão lá dentro.</li>
<li>Se a panela começar a vazar vapor pela borda, desligue o fogo e espere esfriar para ver o que houve.</li>
</ul>

<h2>Congelando feijão</h2>
<p>Feijão congela muito bem. Faça uma panela grande, espere esfriar, divida em potes ou sacos com a quantidade de uma refeição e congele por até 3 meses. É uma das formas mais fáceis de ter comida de verdade pronta na semana corrida.</p>
`
  },
  {
    slug: 'por-que-o-bolo-sola-ou-afunda',
    titulo: 'Por que o bolo sola ou afunda no meio (e como evitar)',
    descricao: 'As causas mais comuns do bolo solado, embatumado ou murcho depois de sair do forno, e o que fazer em cada caso.',
    html: `
<p>Poucas coisas desanimam mais na cozinha do que abrir o forno e ver o bolo afundado no meio, ou cortar e encontrar aquela faixa pesada e úmida, o famoso bolo solado. Quase nunca é azar. Na maioria das vezes dá para descobrir o motivo e acertar na próxima.</p>

<h2>1. A porta do forno foi aberta cedo demais</h2>
<p>Nos primeiros 20 a 25 minutos, a massa ainda está crescendo e não tem estrutura para se sustentar. Abrir a porta nessa fase faz a temperatura cair de repente e o bolo murcha. Resista à curiosidade e olhe pelo vidro.</p>

<h2>2. O forno não estava quente</h2>
<p>Bolo precisa entrar em forno já preaquecido, normalmente a 180 °C, por uns 10 a 15 minutos antes. Em forno frio, o fermento age antes da massa firmar, ela sobe e depois desce.</p>

<h2>3. O fermento estava fraco ou foi demais</h2>
<p>Fermento em pó vencido ou aberto há muito tempo perde força. Para testar, coloque meia colher de chá em um pouco de água quente: se borbulhar bastante, está bom. O contrário também atrapalha: fermento demais faz o bolo subir rápido, criar bolhas grandes e afundar. Siga a quantidade da receita.</p>

<h2>4. A massa foi batida demais depois da farinha</h2>
<p>Depois que a farinha entra, a regra é misturar só até incorporar. Bater muito desenvolve o glúten e deixa o bolo pesado e borrachudo. Por isso tantas receitas pedem para juntar a farinha e o fermento por último, mexendo delicadamente com uma espátula ou fouet.</p>

<h2>5. Saiu do forno antes de assar por dentro</h2>
<p>O teste do palito continua sendo o melhor: espete no centro e veja se sai limpo ou com poucas migalhas secas. Se sair com massa molhada, volte ao forno. Bolos de cenoura e de chocolate costumam enganar porque douram por fora rápido.</p>

<h2>6. Líquido ou gordura demais</h2>
<p>Medir "no olho" o leite ou o óleo é uma das causas mais comuns de bolo embatumado. Use as medidas certas e preste atenção ao tipo de xícara da receita. Ovos muito grandes também acrescentam líquido.</p>

<h2>7. Ingredientes gelados</h2>
<p>Ovos e manteiga direto da geladeira não se misturam tão bem e deixam a massa menos aerada. Tire os ingredientes da geladeira uns 30 minutos antes.</p>

<h2>Outras dicas que ajudam</h2>
<ul>
<li>Peneire a farinha e o fermento juntos. Isso evita grumos e distribui o fermento.</li>
<li>Unte e enfarinhe bem a forma, ou forre o fundo com papel manteiga.</li>
<li>Asse na grade do meio do forno.</li>
<li>Deixe o bolo esfriar uns 10 minutos na forma antes de desenformar.</li>
<li>Em cidades muito altas, bolos podem pedir um pouco menos de fermento e um forno um pouco mais quente.</li>
</ul>

<h2>Se já solou</h2>
<p>Não jogue fora. Bolo solado vira um ótimo pavê, base de trufa de bolo ou pudim de pão. Basta tirar a parte mais pesada e aproveitar o resto.</p>
`
  },
  {
    slug: 'temperatura-do-forno-baixo-medio-alto',
    titulo: 'Forno baixo, médio ou alto: quantos graus é cada um?',
    descricao: 'Tabela com as temperaturas de forno usadas nas receitas e como se virar com forno a gás sem marcação de graus.',
    html: `
<p>Muita receita diz apenas "asse em forno médio" e deixa a gente adivinhando. E muito fogão brasileiro, principalmente os mais antigos, nem tem graus no botão. Esta página é para tirar essa dúvida de vez.</p>

<h2>A tabela</h2>
<table>
<tr><th>Como a receita chama</th><th>Temperatura</th><th>Usado para</th></tr>
<tr><td>Muito baixo</td><td>120 a 140 °C</td><td>Suspiros, secar ervas, carnes bem lentas</td></tr>
<tr><td>Baixo</td><td>150 a 160 °C</td><td>Pudim em banho-maria, cheesecake, biscoitos amanteigados</td></tr>
<tr><td>Médio</td><td>170 a 190 °C</td><td>A maioria dos bolos, tortas, pão de queijo, lasanha</td></tr>
<tr><td>Médio-alto</td><td>200 a 210 °C</td><td>Pães, frango assado, batata assada</td></tr>
<tr><td>Alto</td><td>220 a 250 °C</td><td>Pizza, gratinar, dourar rápido</td></tr>
</table>

<h2>E o forno a gás sem marcação?</h2>
<p>Nos fogões com botão numerado de 1 a 4 ou com "mínimo" e "máximo", o jeito é conhecer o seu forno. Uma referência comum: a posição mínima fica perto de 150 a 160 °C, a do meio perto de 180 °C, e a máxima passa de 220 °C. Mas isso muda muito de um fogão para outro.</p>
<p>Se quiser precisão, um termômetro de forno é barato e resolve. Você coloca dentro, liga, espera uns 15 minutos e vê quanto o forno realmente marca em cada posição. Anote e cole um papelzinho perto do fogão. Muita gente descobre que o forno esquenta bem mais (ou menos) do que imaginava.</p>

<h2>Preaquecer é obrigatório?</h2>
<p>Para bolos, pães, pão de queijo e tudo que precisa crescer, sim. Ligue o forno de 10 a 15 minutos antes. Para assados longos, como carnes e legumes, preaquecer ajuda mas não é tão crítico.</p>

<h2>Grade de cima, do meio ou de baixo?</h2>
<ul>
<li><strong>Meio:</strong> o lugar padrão. Bolos e a maioria das receitas.</li>
<li><strong>Baixo:</strong> perto da chama ou da resistência de baixo. Bom para pizza, que precisa de fundo crocante.</li>
<li><strong>Alto:</strong> para gratinar e dourar a parte de cima no final.</li>
</ul>

<h2>Forno elétrico e air fryer</h2>
<p>Fornos elétricos costumam ser mais precisos, e os que têm ventilação (convecção) assam mais rápido. Neles, muita gente baixa a temperatura em uns 20 °C em relação à receita. Na air fryer a lógica é parecida, e temos um <a href="/guias/como-adaptar-receitas-para-air-fryer">guia só sobre ela</a>.</p>
`
  },
  {
    slug: 'como-adaptar-receitas-para-air-fryer',
    titulo: 'Como adaptar receitas de forno para a air fryer',
    descricao: 'Regra prática de tempo e temperatura, o que dá certo e o que não dá na fritadeira elétrica, e cuidados para não errar.',
    html: `
<p>A air fryer virou presença fixa na cozinha de muita gente, e uma dúvida aparece toda hora: dá para fazer naquela fritadeira a receita que foi pensada para o forno? Na maioria dos casos, dá. Só precisa de alguns ajustes.</p>

<h2>A regra prática</h2>
<p>A air fryer é, na verdade, um forno pequeno com um ventilador forte. O ar quente circula muito perto da comida, então ela assa mais rápido. Para adaptar uma receita de forno:</p>
<ul>
<li><strong>Baixe a temperatura em uns 20 °C.</strong> Se a receita pede 200 °C no forno, comece com 180 °C.</li>
<li><strong>Corte o tempo em cerca de 20% a 25%.</strong> Algo que leva 40 minutos no forno deve ficar pronto perto dos 30.</li>
<li><strong>Confira antes do fim.</strong> Abra o cesto na metade do tempo para ver como está. Isso não estraga nada na air fryer.</li>
</ul>

<h2>O que funciona muito bem</h2>
<ul>
<li>Batata, mandioca e legumes cortados.</li>
<li>Coxa, sobrecoxa e asinha de frango.</li>
<li>Salgados congelados, empanados e pão de queijo congelado.</li>
<li>Reaquecer pizza, salgado e pão, que ficam crocantes de novo.</li>
<li>Bolos pequenos, em formas que caibam no cesto com folga nas bordas.</li>
</ul>

<h2>O que pede cuidado</h2>
<ul>
<li><strong>Massas muito líquidas</strong> (como empanado de farinha e ovo feito na hora) podem pingar e sujar a resistência. Prefira empanar com farinha de rosca bem aderida.</li>
<li><strong>Folhas soltas e queijo ralado fino</strong> voam com o vento do aparelho.</li>
<li><strong>Bolos grandes</strong> tendem a dourar por cima antes de assar por dentro. Use formas menores, temperatura mais baixa (uns 160 °C) e, se precisar, cubra com papel alumínio no começo.</li>
</ul>

<h2>Dicas para acertar</h2>
<ol>
<li>Preaqueça por 3 a 5 minutos, mesmo que o manual diga que não precisa. A comida doura melhor.</li>
<li>Não lote o cesto. Comida empilhada cozinha no vapor e não fica crocante. Faça em levas.</li>
<li>Chacoalhe o cesto ou vire os pedaços na metade do tempo.</li>
<li>Um fio de azeite ou óleo em spray ajuda muito a dourar batatas e legumes.</li>
<li>Papel manteiga só com comida em cima. Solto, ele pode subir e encostar na resistência.</li>
</ol>

<h2>Uma referência para começar</h2>
<table>
<tr><th>Alimento</th><th>Temperatura</th><th>Tempo aproximado</th></tr>
<tr><td>Batata em palito fresca</td><td>200 °C</td><td>20 a 25 min</td></tr>
<tr><td>Coxa e sobrecoxa</td><td>180 a 200 °C</td><td>25 a 30 min</td></tr>
<tr><td>Pão de queijo congelado</td><td>180 °C</td><td>15 a 20 min</td></tr>
<tr><td>Legumes em cubos</td><td>190 °C</td><td>12 a 18 min</td></tr>
</table>
<p>Cada aparelho tem sua potência, então use a tabela como ponto de partida e ajuste com o tempo. Frango deve estar bem cozido por dentro, sem parte rosada perto do osso.</p>
`
  },
  {
    slug: 'ponto-de-carne-e-frango-temperatura-interna',
    titulo: 'Ponto da carne e do frango: como saber se está bem cozido',
    descricao: 'Temperaturas internas seguras para frango, porco e carne moída, os pontos do bife e como checar sem termômetro.',
    html: `
<p>Saber o ponto certo da carne é uma questão de gosto, mas também de segurança. Um bife malpassado pode ser uma delícia. Um frango malpassado, não. Este guia separa as duas coisas.</p>

<h2>Quando a temperatura importa por segurança</h2>
<p>Algumas carnes precisam chegar a uma temperatura mínima no centro para eliminar bactérias como a salmonela. As referências usadas por órgãos de segurança alimentar são:</p>
<table>
<tr><th>Carne</th><th>Temperatura no centro</th></tr>
<tr><td>Frango, peru e outras aves (inteiras, em pedaços ou moídas)</td><td>74 °C</td></tr>
<tr><td>Carne moída (hambúrguer, almôndega)</td><td>71 °C</td></tr>
<tr><td>Porco em pedaços inteiros (lombo, bisteca)</td><td>63 °C, com 3 minutos de descanso</td></tr>
<tr><td>Peixe</td><td>63 °C, ou até a carne ficar opaca e soltar em lascas</td></tr>
</table>
<p>A carne moída pede mais cuidado que um bife porque, ao moer, a parte de fora (onde ficam as bactérias) vai parar no meio. Por isso hambúrguer malpassado é mais arriscado que bife malpassado.</p>

<h2>Os pontos do bife</h2>
<p>Em cortes inteiros de carne bovina, a parte de dentro é praticamente estéril, e o ponto fica a gosto. As temperaturas aproximadas no centro são:</p>
<ul>
<li><strong>Malpassado:</strong> 50 a 52 °C. Centro vermelho e frio.</li>
<li><strong>Ao ponto para malpassado:</strong> 54 a 57 °C. Centro vermelho e morno.</li>
<li><strong>Ao ponto:</strong> 58 a 62 °C. Centro rosado.</li>
<li><strong>Ao ponto para bem passado:</strong> 63 a 67 °C. Levemente rosado.</li>
<li><strong>Bem passado:</strong> 70 °C ou mais. Sem rosado.</li>
</ul>
<p>Para quem está grávida, idosos, crianças pequenas e pessoas com a imunidade baixa, a recomendação é preferir as carnes bem passadas.</p>

<h2>E sem termômetro?</h2>
<p>Um termômetro culinário de espeto custa pouco e tira toda a dúvida. Sem ele, dá para se guiar por sinais:</p>
<ul>
<li><strong>Frango:</strong> espete a parte mais grossa. O caldo que sai deve ser transparente, não rosado, e a carne perto do osso não pode estar vermelha.</li>
<li><strong>Carne moída:</strong> corte no meio. Não pode haver parte rosada.</li>
<li><strong>Peixe:</strong> a carne fica branca e opaca e se separa fácil com um garfo.</li>
<li><strong>Bife:</strong> o teste do toque ajuda. Malpassado é mole como a base do polegar com a mão relaxada; bem passado é firme.</li>
</ul>

<h2>Deixe a carne descansar</h2>
<p>Depois de tirar do fogo, deixe carnes grandes e bifes grossos descansarem de 5 a 10 minutos antes de cortar. A temperatura ainda sobe um pouco nesse tempo e o caldo se redistribui, então a carne fica mais suculenta. Cortar na hora faz todo o suco escorrer pela tábua.</p>

<h2>Higiene que evita problema</h2>
<p>Use uma tábua para carne crua e outra para o que vai ser comido sem cozinhar, como salada e pão. Lave as mãos depois de mexer em carne crua. E não lave o frango na pia: a água espirra e espalha bactérias pela cozinha, e o cozimento já faz o trabalho de deixar ele seguro.</p>
`
  },
  {
    slug: 'como-congelar-comida-e-marmitas',
    titulo: 'Como congelar comida e montar marmitas da semana',
    descricao: 'O que congela bem, o que não congela, como esfriar e embalar, quanto tempo dura no freezer e o jeito certo de descongelar.',
    html: `
<p>Cozinhar uma vez e comer a semana toda é uma das maiores economias de tempo e de dinheiro que existem. Mas congelar comida tem suas regras. Seguindo algumas delas, a marmita sai do freezer com cara e gosto de feita na hora.</p>

<h2>O que congela bem</h2>
<ul>
<li>Feijão, lentilha e grão-de-bico cozidos.</li>
<li>Arroz branco e integral.</li>
<li>Carnes cozidas, ensopadas, desfiadas e moídas refogadas.</li>
<li>Molhos de tomate, bolonhesa e caldos.</li>
<li>Sopas (as sem batata ficam melhores).</li>
<li>Legumes branqueados (fervidos por 1 a 3 minutos e jogados em água gelada).</li>
<li>Massas de pão, pão de queijo cru, bolos sem cobertura.</li>
</ul>

<h2>O que não congela tão bem</h2>
<ul>
<li><strong>Batata cozida inteira ou em cubos:</strong> fica esfarelada e com textura estranha. Purê congela melhor.</li>
<li><strong>Ovo cozido:</strong> a clara fica borrachuda.</li>
<li><strong>Folhas e saladas cruas:</strong> murcham e soltam água.</li>
<li><strong>Molhos com creme de leite ou maionese:</strong> podem talhar.</li>
<li><strong>Macarrão já cozido no ponto:</strong> amolece. Se for congelar, cozinhe um ou dois minutos a menos.</li>
</ul>

<h2>Esfrie rápido, mas não na bancada a noite toda</h2>
<p>Comida quente não deve ficar horas em temperatura ambiente. O ideal é que ela vá para a geladeira ou o freezer em até 2 horas depois de pronta. Para esfriar mais rápido, divida em potes rasos ou coloque a panela dentro de uma bacia com água e gelo. Também não coloque uma panela muito quente direto no freezer, porque ela aquece o que está em volta.</p>

<h2>Embalagem faz diferença</h2>
<ol>
<li>Use potes próprios para freezer ou sacos plásticos grossos com fecho.</li>
<li>Tire o máximo de ar dos sacos. O ar causa a "queimadura de freezer", aquelas manchas secas e esbranquiçadas.</li>
<li>Deixe um espaço no topo dos potes com líquido, porque ele aumenta de volume ao congelar.</li>
<li>Congele os sacos deitados e achatados. Eles congelam e descongelam mais rápido, e você empilha como livros.</li>
<li>Escreva o nome do prato e a data. Parece bobagem até o dia em que você não sabe se aquilo é molho ou feijão.</li>
</ol>

<h2>Quanto tempo dura</h2>
<p>Num freezer que mantém -18 °C, a comida continua segura por bastante tempo, mas a qualidade cai. Como referência, a maioria das comidas prontas fica boa por 2 a 3 meses. Carnes cruas aguentam mais, de 6 meses a um ano dependendo do corte. No congelador da geladeira de uma porta, que é menos frio, conte com bem menos: umas 2 a 4 semanas.</p>

<h2>Descongelar do jeito certo</h2>
<ul>
<li><strong>Melhor jeito:</strong> passar do freezer para a geladeira na noite anterior.</li>
<li><strong>Com pressa:</strong> no micro-ondas, na função descongelar, e consumir logo em seguida.</li>
<li><strong>Direto na panela:</strong> sopas, molhos e feijão podem ir congelados para o fogo baixo, com tampa.</li>
<li><strong>Evite:</strong> descongelar carne crua na pia, em temperatura ambiente.</li>
</ul>
<p>E o que descongelou não deve voltar ao freezer sem antes ser cozido. Veja também nosso guia sobre <a href="/guias/conservar-sobras-e-cozinhar-com-seguranca">como conservar sobras</a>.</p>
`
  },
  {
    slug: 'brigadeiro-ponto-certo',
    titulo: 'Brigadeiro no ponto certo: de colher, de enrolar e de cobertura',
    descricao: 'Como saber o ponto do brigadeiro, o fogo ideal, por que ele fica duro ou açucarado e como corrigir.',
    html: `
<p>Brigadeiro é a receita que todo mundo acha que sabe fazer, até o dia em que ele fica mole demais para enrolar, ou duro como bala, ou cheio de grãozinhos de açúcar. A receita é simples. O que muda tudo é o ponto.</p>

<h2>A base</h2>
<p>A receita mais tradicional leva 1 lata de leite condensado (395 g), 1 colher de sopa de manteiga e 2 a 3 colheres de sopa de chocolate em pó ou cacau. Quem gosta de um sabor mais intenso usa cacau 50% ou mais. Uma pitada de sal realça o chocolate.</p>

<h2>Fogo baixo e paciência</h2>
<p>Coloque tudo numa panela de fundo grosso, mexa antes de ligar o fogo para dissolver o chocolate e só então acenda, em fogo baixo. Mexa sem parar, raspando o fundo e as laterais. Fogo alto até acelera, mas aumenta o risco de queimar o fundo e de o brigadeiro ficar açucarado.</p>

<h2>Os três pontos</h2>
<ul>
<li><strong>Brigadeiro de colher ou cobertura de bolo:</strong> uns 6 a 8 minutos de fogo baixo. Quando você passa a colher no fundo, a massa demora a voltar, mas ainda escorre. Ele firma um pouco depois de frio.</li>
<li><strong>Brigadeiro de enrolar:</strong> uns 10 a 15 minutos. A massa desgruda do fundo da panela inteira, em bloco, quando você inclina a panela. Esse é o ponto clássico.</li>
<li><strong>Passou do ponto:</strong> a massa fica muito escura, grossa e começa a formar uma película no fundo. Depois de frio, fica dura.</li>
</ul>
<p>Os tempos são só uma referência. A panela, o fogão e a marca do leite condensado mudam bastante a conta. Confie mais na aparência do que no relógio.</p>

<h2>Esfriar antes de enrolar</h2>
<p>Passe o brigadeiro para um prato untado com manteiga, cubra com filme encostado na superfície (assim não forma casquinha) e deixe esfriar em temperatura ambiente. Depois, uma meia hora de geladeira ajuda a firmar. Para enrolar, unte levemente as mãos com manteiga.</p>

<h2>Problemas comuns</h2>
<ul>
<li><strong>Ficou mole e não enrola:</strong> faltou ponto. Volte à panela e cozinhe mais alguns minutos.</li>
<li><strong>Ficou duro:</strong> passou do ponto. Volte ao fogo baixo com um pouco de creme de leite ou leite e mexa até amolecer. Ou use como recheio de bolo, que fica ótimo.</li>
<li><strong>Ficou açucarado, com grãozinhos:</strong> fogo alto demais, ou raspou da borda o açúcar que cristalizou. Da próxima vez, fogo mais baixo e uma colher de creme de leite no final ajudam.</li>
<li><strong>Queimou no fundo:</strong> não raspe a parte queimada para dentro. Passe o que está bom para outra panela.</li>
</ul>

<h2>Quanto rende e quanto dura</h2>
<p>Uma lata rende uns 20 a 25 brigadeiros médios. Em pote fechado, eles ficam bons por 2 a 3 dias fora da geladeira em clima ameno, e até uma semana na geladeira. Também dá para congelar a massa e enrolar depois.</p>
`
  },
  {
    slug: 'pudim-de-leite-sem-furinhos',
    titulo: 'Pudim de leite sem furinhos: o que realmente funciona',
    descricao: 'Por que o pudim fica cheio de buracos, como fazer a calda sem queimar, o banho-maria certo e o tempo de forno.',
    html: `
<p>Pudim de leite condensado é sobremesa de festa, de domingo, de casa de vó. E existe quem goste dele cheio de furinhos e quem queira aquela textura lisinha de confeitaria. Os dois jeitos estão certos. Mas, se você quer o pudim liso, é bom entender de onde vêm os furos.</p>

<h2>De onde vêm os furinhos</h2>
<p>Duas coisas causam os buraquinhos: <strong>ar na massa</strong> e <strong>temperatura alta demais</strong>. Quando o forno está muito quente, o líquido da massa ferve antes de firmar, e as bolhas ficam presas. Quando a massa é batida demais no liquidificador, ela já entra no forno cheia de ar.</p>

<h2>A receita base</h2>
<p>A mais conhecida leva 1 lata de leite condensado, a mesma medida da lata de leite integral e 3 ovos. Algumas receitas usam 2 latas de leite para um pudim mais leve, ou acrescentam uma caixinha de creme de leite para um pudim mais cremoso.</p>

<h2>Passo a passo para um pudim liso</h2>
<ol>
<li><strong>Calda:</strong> derreta 1 xícara de açúcar direto na forma de pudim, em fogo baixo, mexendo de leve até ficar cor de caramelo claro. Cuidado: açúcar derretido queima a pele feio. Se preferir, faça numa panela, junte meia xícara de água quente com cuidado e despeje na forma. Espalhe pelas laterais.</li>
<li><strong>Massa:</strong> bata os ingredientes no liquidificador só o suficiente para misturar, uns 20 a 30 segundos, em velocidade baixa. Ou misture à mão com um fouet, sem bater.</li>
<li><strong>Tire o ar:</strong> passe a massa por uma peneira e deixe descansar uns 10 minutos. Bolhas que subirem podem ser tiradas com uma colher.</li>
<li><strong>Banho-maria:</strong> coloque a forma dentro de uma assadeira maior e despeje água quente na assadeira até a metade da altura da forma. Cubra a forma com papel alumínio.</li>
<li><strong>Forno:</strong> asse em forno baixo, entre 160 e 170 °C, de 50 minutos a 1 hora e 20, dependendo do tamanho da forma. A água do banho-maria não deve ferver forte.</li>
<li><strong>Ponto:</strong> o pudim está pronto quando a superfície está firme e o centro balança levemente, como gelatina, ao mexer a forma. Um palito no meio sai sem massa líquida.</li>
</ol>

<h2>Na panela de pressão</h2>
<p>É bem comum fazer pudim na pressão. Use uma forma com tampa ou bem coberta com papel alumínio, coloque água na panela até um terço da altura da forma e cozinhe por uns 30 a 40 minutos depois que pegar pressão. Espere a pressão sair sozinha antes de abrir. Na pressão ele costuma sair com mais furinhos.</p>

<h2>Desenformar sem drama</h2>
<p>O pudim precisa gelar por pelo menos 4 a 6 horas, de preferência de um dia para o outro. Para desenformar, passe uma faca fina pela borda, aqueça rapidinho o fundo da forma no fogo (uns segundos) para soltar a calda, coloque o prato por cima e vire de uma vez.</p>

<h2>Quanto dura</h2>
<p>Na geladeira, coberto, o pudim fica bom por uns 3 a 4 dias. Por levar ovos e leite, não deve ficar fora da geladeira por muito tempo, principalmente em dia quente.</p>
`
  },
  {
    slug: 'massa-de-pao-caseiro-sova-e-fermentacao',
    titulo: 'Pão caseiro: sova, ponto da massa e tempo de fermentação',
    descricao: 'Como saber se a massa foi bem sovada, quanto tempo deixar crescer, fermento seco ou fresco e por que o pão não cresce.',
    html: `
<p>Fazer pão em casa assusta no começo, mas tem pouco segredo. Farinha, água, fermento, sal, um pouco de paciência e mãos na massa. O que separa um pão fofo de um pão pesado quase sempre é a sova e a fermentação.</p>

<h2>Fermento: seco ou fresco</h2>
<p>O fermento biológico seco (o de saquinho) e o fresco (o tablete) fazem a mesma coisa, mas em quantidades diferentes. Como regra: <strong>10 g de fermento seco equivalem a mais ou menos 30 g de fresco</strong>. Para 1 kg de farinha, receitas comuns usam de 10 g de seco (um saquinho) a 15 g, dependendo de quanto tempo você quer esperar.</p>
<p>Cuidado com a temperatura do líquido. Água ou leite morno, que dá para manter o dedo dentro sem incomodar (uns 35 a 38 °C), ativa o fermento. Líquido quente demais, acima de uns 50 °C, mata o fermento e o pão não cresce.</p>
<p>Fermento químico (o de bolo) não serve para pão.</p>

<h2>Por que sovar</h2>
<p>Sovar é amassar, esticar e dobrar a massa repetidas vezes. Isso desenvolve o glúten, uma rede elástica que prende o gás do fermento. Sem essa rede, o gás escapa e o pão fica baixo e denso. À mão, conte com uns 10 a 15 minutos de sova. Na batedeira com gancho, uns 6 a 8 minutos.</p>

<h2>O ponto de véu</h2>
<p>É o teste mais confiável para saber se a sova está boa. Pegue um pedacinho da massa e estique devagar com os dedos, girando. Se ela formar uma película fina, quase transparente, sem rasgar, está no ponto. Se rasgar logo, sove mais alguns minutos.</p>

<h2>Massa grudando na mão</h2>
<p>É normal no começo da sova. Antes de colocar mais farinha, sove mais um pouco: muitas vezes a massa para de grudar sozinha. Farinha demais deixa o pão seco e pesado. Untar as mãos com um pouquinho de óleo ajuda.</p>

<h2>Fermentação: o tempo depende do clima</h2>
<p>A primeira fermentação acontece com a massa inteira, coberta, até ela <strong>dobrar de volume</strong>. Num dia quente isso pode levar 40 minutos. No inverno, 2 horas ou mais. Por isso o volume é um guia melhor que o relógio.</p>
<p>Depois, a massa é modelada e passa pela segunda fermentação, já na forma, até crescer de novo, cerca de metade a dois terços do volume. Um teste simples: aperte levemente com o dedo. Se a marca voltar devagar, está no ponto de ir ao forno.</p>
<p>Em dias frios, um truque é deixar a massa dentro do forno desligado com a luz acesa, ou com uma vasilha de água quente ao lado.</p>

<h2>Por que o pão não cresceu</h2>
<ul>
<li>Fermento vencido ou morto pelo líquido quente.</li>
<li>Sal colocado direto em cima do fermento. Misture o sal na farinha primeiro.</li>
<li>Pouca sova.</li>
<li>Ambiente frio e pouco tempo de espera.</li>
</ul>

<h2>Assar</h2>
<p>Pães comuns assam em forno preaquecido entre 180 e 200 °C, de 30 a 40 minutos, até ficarem dourados. Bata com o dedo no fundo do pão: se o som for oco, está assado. Espere amornar antes de cortar, senão o miolo fica pesado e grudento.</p>
`
  },
  {
    slug: 'ovo-cozido-mole-e-poche-tempo-certo',
    titulo: 'Ovo cozido, mole e pochê: o tempo certo de cada um',
    descricao: 'Quantos minutos para gema mole, cremosa ou dura, como descascar fácil e como fazer ovo pochê sem desmanchar.',
    html: `
<p>O ovo está em quase todo café da manhã, em salada, em marmita e em lanche. Acertar o tempo é simples quando se tem uma referência, e a diferença entre a gema cremosa e a gema seca e esverdeada é questão de dois ou três minutos.</p>

<h2>Tempo a partir da água fervendo</h2>
<p>O jeito mais preciso é colocar os ovos com cuidado (uma escumadeira ajuda) em água <strong>já fervendo</strong> e contar a partir daí. Para ovos médios, tirados da geladeira:</p>
<table>
<tr><th>Tempo</th><th>Resultado</th></tr>
<tr><td>6 minutos</td><td>Clara firme e gema mole, escorrendo</td></tr>
<tr><td>7 a 8 minutos</td><td>Gema cremosa, tipo "geleia"</td></tr>
<tr><td>9 a 10 minutos</td><td>Gema quase firme, ainda úmida no centro</td></tr>
<tr><td>11 a 12 minutos</td><td>Ovo cozido duro, bom para salada e marmita</td></tr>
</table>
<p>Ovos grandes pedem um minuto a mais. Ovos em temperatura ambiente, um minuto a menos.</p>

<h2>A gema ficou verde?</h2>
<p>Aquele anel esverdeado em volta da gema é sinal de que o ovo cozinhou tempo demais. Não faz mal, mas muda o sabor e a textura. Para evitar, respeite o tempo e faça o choque térmico.</p>

<h2>Choque térmico e casca que sai fácil</h2>
<p>Assim que o tempo acabar, passe os ovos para uma tigela com água e gelo (ou água bem fria, trocando algumas vezes) por uns 5 minutos. Isso para o cozimento e ajuda a soltar a casca. Para descascar, bata o ovo na pia, role levemente para trincar a casca toda e comece pela parte mais larga, onde fica a bolsinha de ar.</p>
<p>Ovos muito frescos são os mais difíceis de descascar. Os de uma ou duas semanas soltam melhor.</p>

<h2>Ovo pochê sem medo</h2>
<ol>
<li>Use ovos bem frescos: a clara fica mais firme e não se espalha.</li>
<li>Quebre o ovo antes numa xícara ou numa peneira fina, para escorrer a parte mais líquida da clara.</li>
<li>Aqueça a água até quase ferver, com borbulhas pequenas. Fervura forte desmancha o ovo. Uma colher de vinagre na água ajuda a clara a firmar.</li>
<li>Faça um redemoinho leve com a colher e coloque o ovo no centro, bem perto da água.</li>
<li>Cozinhe por 3 minutos para gema mole, 4 para mais firme. Tire com a escumadeira e escorra num papel.</li>
</ol>

<h2>Quanto tempo dura o ovo cozido</h2>
<p>Ovo cozido com casca fica bom por até uma semana na geladeira. Sem casca, guarde em pote fechado e consuma em poucos dias. Ovo cozido não congela bem: a clara fica borrachuda.</p>
`
  },
  {
    slug: 'refogado-temperos-basicos-e-caldo-caseiro',
    titulo: 'Refogado, temperos básicos e caldo caseiro: a base de quase tudo',
    descricao: 'Como fazer um bom refogado, a ordem certa dos temperos, ervas que combinam com cada prato e um caldo caseiro com sobras de legumes.',
    html: `
<p>Se tem uma coisa que separa comida sem graça de comida com gosto de casa, é a base. Um refogado bem feito, um tempero colocado na hora certa e, quando dá, um caldo caseiro no lugar da água. Não é nada sofisticado. É costume.</p>

<h2>O refogado</h2>
<p>A base da maioria dos pratos brasileiros é alho e cebola dourados na gordura. Parece óbvio, mas a ordem faz diferença:</p>
<ol>
<li>Aqueça a panela com o óleo, azeite ou manteiga em fogo médio.</li>
<li>Coloque primeiro a <strong>cebola</strong> picada e deixe uns 3 a 5 minutos, mexendo, até ficar transparente e começar a dourar nas bordas.</li>
<li>Só então coloque o <strong>alho</strong>. Ele cozinha muito mais rápido e, se for junto com a cebola, queima e amarga. Um minuto basta, até sentir o cheiro.</li>
<li>Em seguida entram tomate, pimentão, carne ou o que a receita pedir.</li>
</ol>
<p>Uma pitada de sal na cebola ajuda ela a soltar água e amaciar mais rápido.</p>

<h2>Quando colocar cada tempero</h2>
<ul>
<li><strong>No começo:</strong> temperos secos e firmes, como colorau, cominho, páprica e louro. Eles soltam o sabor na gordura quente.</li>
<li><strong>No meio:</strong> ervas mais resistentes, como alecrim e tomilho.</li>
<li><strong>No final:</strong> cheiro-verde, coentro, manjericão e hortelã. Cozidos por muito tempo, perdem o perfume e escurecem.</li>
<li><strong>Sal:</strong> um pouco no começo e o acerto no final, provando. Em pratos que reduzem muito, como feijão e molhos, o sal concentra, então vá com calma.</li>
</ul>

<h2>Combinações que dão certo</h2>
<table>
<tr><th>Prato</th><th>Temperos que combinam</th></tr>
<tr><td>Frango</td><td>Alho, limão, páprica, açafrão-da-terra, alecrim, tomilho</td></tr>
<tr><td>Carne de panela</td><td>Louro, cominho, pimenta-do-reino, vinho ou cerveja</td></tr>
<tr><td>Peixe</td><td>Limão, coentro, salsinha, pimenta, leite de coco</td></tr>
<tr><td>Porco</td><td>Alho, limão, laranja, sálvia, cominho</td></tr>
<tr><td>Molho de tomate</td><td>Manjericão, orégano, uma pitada de açúcar para tirar a acidez</td></tr>
</table>

<h2>Caldo caseiro com sobras</h2>
<p>Em vez de jogar fora cascas e pontas de legumes, guarde num saco no freezer: casca de cebola e cenoura, talos de salsinha, pontas de alho-poró, pedaços de aipo. Quando o saco encher, coloque tudo numa panela com água até cobrir, uma folha de louro e uns grãos de pimenta. Deixe ferver em fogo baixo por 40 minutos a 1 hora, coe e pronto.</p>
<p>Esse caldo pode substituir a água do arroz, do risoto, da sopa e do feijão. Congela bem em potes ou em forminhas de gelo, para usar aos pouquinhos. Evite colocar cascas de batata, que turvam o caldo, e legumes muito fortes, como repolho e brócolis, que dominam o sabor.</p>

<h2>Um aviso sobre tempero pronto</h2>
<p>Caldo em cubo e tempero pronto em pó ajudam na correria, mas costumam ter muito sal. Se usar, diminua o sal da receita e prove antes de acrescentar mais.</p>
`
  },
  {
    slug: 'cardapio-da-semana-e-lista-de-compras',
    titulo: 'Cardápio da semana e lista de compras: como economizar sem complicar',
    descricao: 'Um jeito simples de planejar as refeições, aproveitar ingredientes, gastar menos no mercado e desperdiçar menos comida.',
    html: `
<p>Boa parte do desperdício de comida em casa acontece por falta de plano: compra-se coisa que já tinha, esquece-se o que estava no fundo da geladeira, e no meio da semana bate aquela vontade de pedir comida porque "não tem nada para fazer". Um cardápio simples resolve muito disso, e não precisa virar uma planilha complicada.</p>

<h2>1. Olhe o que já tem</h2>
<p>Antes de pensar no que comprar, abra a geladeira, o freezer e o armário. O que está perto de vencer? O que sobrou da semana passada? Esses itens entram primeiro no cardápio.</p>

<h2>2. Planeje poucas refeições, não todas</h2>
<p>Ninguém precisa decidir 21 refeições. Comece pelos almoços ou jantares dos dias de semana. Cinco pratos já ajudam bastante. Deixe um dia livre para sobras, que sempre aparecem.</p>

<h2>3. Pense em ingredientes que se repetem</h2>
<p>A grande economia está em usar o mesmo ingrediente em pratos diferentes. Um frango inteiro, por exemplo, pode virar frango assado no domingo, frango desfiado para torta ou sanduíche na terça, e o caldo dos ossos vira sopa. Um maço de cheiro-verde serve para o feijão, a salada e o omelete. Assim nada estraga pela metade.</p>

<h2>4. Cozinhe a base de uma vez</h2>
<p>Separe uma ou duas horas no fim de semana para preparar o que mais toma tempo: uma panela de feijão, arroz, uma carne moída refogada, legumes já lavados e cortados. Durante a semana, o trabalho é só combinar e aquecer. Nosso guia sobre <a href="/guias/como-congelar-comida-e-marmitas">congelar comida e montar marmitas</a> ajuda nessa parte.</p>

<h2>5. Faça a lista pelo cardápio</h2>
<p>Com os pratos definidos, escreva só o que falta para eles. Organize a lista pelos setores do mercado (hortifrúti, açougue, frios, mercearia, limpeza). Você anda menos dentro do mercado e cai em menos tentações.</p>

<h2>Dicas que pesam no bolso</h2>
<ul>
<li>Compre frutas, legumes e verduras da estação. Estão mais baratos e mais saborosos.</li>
<li>Compare o preço por quilo ou por litro, que fica na etiqueta da prateleira, não o preço da embalagem.</li>
<li>Cortes mais baratos de carne, como acém, músculo e paleta, ficam ótimos em cozimentos longos e na pressão.</li>
<li>Ovos, feijão, lentilha e grão-de-bico são proteínas baratas e versáteis.</li>
<li>Não vá ao mercado com fome. Parece piada, mas funciona.</li>
</ul>

<h2>Aproveitando o que sobra</h2>
<p>Pão amanhecido vira farinha de rosca, torrada ou pudim de pão. Banana muito madura vira bolo ou vitamina. Legumes murchos vão para sopa ou caldo. Arroz vira bolinho. Planejar também é pensar no destino das sobras antes que elas estraguem.</p>

<h2>Receitas de vídeo no cardápio</h2>
<p>Viu uma receita boa num vídeo e quer encaixar na semana? Cole o link no <a href="/">Receita.link</a> para ter a lista de ingredientes escrita. Fica bem mais fácil conferir o que falta comprar.</p>
`
  },
  {
    slug: 'glossario-de-termos-de-receita',
    titulo: 'Glossário de termos de receita: banho-maria, escaldar, ponto de fio e mais',
    descricao: 'O significado dos termos que aparecem em receitas e vídeos de culinária, explicados de forma simples.',
    html: `
<p>Receita tem um vocabulário próprio, e às vezes uma única palavra trava a gente no meio do preparo. "Branquear? Ponto de fio? Como assim, untar e enfarinhar?" Juntamos aqui os termos mais comuns, em ordem alfabética.</p>

<dl>
<dt><strong>Al dente</strong></dt>
<dd>Massa cozida mas ainda firme ao morder, sem ficar mole. Costuma ser um ou dois minutos a menos que o tempo da embalagem.</dd>

<dt><strong>Banho-maria</strong></dt>
<dd>Cozinhar ou aquecer algo dentro de um recipiente que fica em contato com água quente. No forno, é colocar a forma dentro de uma assadeira com água, como no pudim. No fogão, é derreter chocolate numa tigela apoiada sobre uma panela com água quente, sem a tigela encostar na água.</dd>

<dt><strong>Branquear</strong></dt>
<dd>Mergulhar legumes em água fervendo por um ou dois minutos e depois em água com gelo. Fixa a cor, mantém a textura e prepara para congelar.</dd>

<dt><strong>Caramelizar</strong></dt>
<dd>Derreter açúcar até ficar dourado. Também se usa para cebola cozida bem devagar até ficar doce e escura.</dd>

<dt><strong>Clarificar</strong></dt>
<dd>Deixar um líquido transparente, como caldo ou manteiga. Manteiga clarificada (ou ghee) é a gordura sem os sólidos do leite, que aguenta temperatura mais alta sem queimar.</dd>

<dt><strong>Deglacear</strong></dt>
<dd>Jogar um líquido (água, vinho, caldo) na panela quente para soltar os resíduos dourados do fundo depois de selar uma carne. Esse fundo tem muito sabor e vira molho.</dd>

<dt><strong>Escaldar</strong></dt>
<dd>Jogar líquido fervendo sobre um ingrediente. No pão de queijo, por exemplo, o polvilho é escaldado com leite e óleo quentes.</dd>

<dt><strong>Gratinar</strong></dt>
<dd>Levar ao forno bem quente ou ao grill para dourar a parte de cima, geralmente com queijo ou farinha de rosca.</dd>

<dt><strong>Incorporar</strong></dt>
<dd>Misturar delicadamente um ingrediente ao outro, sem bater, para não perder o ar. Comum ao juntar claras em neve numa massa.</dd>

<dt><strong>Marinar</strong></dt>
<dd>Deixar um alimento, geralmente carne, de molho num tempero líquido (com limão, vinho, vinagre ou iogurte) para dar sabor e amaciar. Sempre na geladeira.</dd>

<dt><strong>Picar em brunoise</strong></dt>
<dd>Cortar em cubinhos bem pequenos e iguais, de uns 2 a 3 milímetros.</dd>

<dt><strong>Ponto de fio</strong></dt>
<dd>Ponto da calda de açúcar em que, ao levantar a colher, ela forma um fio fino. Usado em doces como fios de ovos e alguns bolos molhados.</dd>

<dt><strong>Ponto de neve</strong></dt>
<dd>Claras batidas até ficarem firmes e brancas, a ponto de não caírem ao virar a tigela.</dd>

<dt><strong>Reduzir</strong></dt>
<dd>Deixar um líquido ferver sem tampa para evaporar a água e concentrar o sabor e a consistência.</dd>

<dt><strong>Selar</strong></dt>
<dd>Dourar a superfície da carne em fogo alto, rapidamente, antes de cozinhar por mais tempo. Dá cor e sabor.</dd>

<dt><strong>Sovar</strong></dt>
<dd>Amassar, esticar e dobrar a massa de pão para desenvolver o glúten. Explicamos melhor no guia de <a href="/guias/massa-de-pao-caseiro-sova-e-fermentacao">pão caseiro</a>.</dd>

<dt><strong>Untar e enfarinhar</strong></dt>
<dd>Passar manteiga ou óleo na forma e depois polvilhar farinha (ou chocolate em pó, em bolos escuros), batendo para tirar o excesso. Faz o bolo soltar fácil.</dd>
</dl>

<p>Para as medidas (xícara, colher, gramas e mililitros), veja o guia de <a href="/guias/medidas-de-cozinha-xicara-colher-gramas-e-mililitros">medidas de cozinha</a>.</p>
`
  },
  {
    slug: 'como-escolher-videos-de-receita-confiaveis',
    titulo: 'Como saber se uma receita de vídeo é confiável antes de fazer',
    descricao: 'Sinais de que uma receita viral vai dar certo, armadilhas comuns de vídeos curtos e cuidados com segurança dos alimentos.',
    html: `
<p>Vídeo de receita é uma fonte incrível de ideias, mas nem tudo que viraliza dá certo na cozinha de casa. Tem vídeo editado para parecer mais fácil do que é, tem receita que pula etapas e tem truque que simplesmente não funciona. Algumas observações ajudam a separar o que vale a pena testar.</p>

<h2>Sinais de que a receita é boa</h2>
<ul>
<li><strong>Quantidades claras.</strong> Quem testou a receita sabe quanto usou. Vídeos que mostram ingredientes sem nenhuma medida são mais difíceis de reproduzir.</li>
<li><strong>Tempo e temperatura informados.</strong> "Asse por 40 minutos a 180 °C" é bem mais confiável que "asse até ficar pronto".</li>
<li><strong>Mostra o resultado por dentro.</strong> Um bolo cortado, um pão aberto, uma carne fatiada. O corte mostra se a receita realmente funciona.</li>
<li><strong>Receita escrita na descrição.</strong> Quem se dá ao trabalho de escrever costuma ter testado.</li>
<li><strong>Comentários de quem fez.</strong> Vale dar uma olhada. Muitas vezes alguém já avisou que "precisa de mais farinha" ou "o tempo de forno é maior".</li>
</ul>

<h2>Armadilhas dos vídeos curtos</h2>
<ul>
<li><strong>Cortes na edição.</strong> Em 30 segundos, uma massa que descansou 2 horas aparece pronta. Preste atenção a frases como "depois de crescer".</li>
<li><strong>Medidas aproximadas.</strong> "Um copo" pode ser americano, de requeijão ou de 300 ml. Veja nosso guia de <a href="/guias/medidas-de-cozinha-xicara-colher-gramas-e-mililitros">medidas de cozinha</a>.</li>
<li><strong>Receitas "com 2 ingredientes".</strong> Algumas funcionam muito bem. Outras ficam bonitas no vídeo e sem graça no prato. Vale testar em quantidade pequena antes.</li>
<li><strong>Aparelhos diferentes.</strong> A air fryer, o forno ou a panela do vídeo podem ser bem mais potentes ou fracos que os seus. Ajuste o tempo.</li>
</ul>

<h2>Cuidados de segurança</h2>
<p>Alguns "truques" que aparecem em vídeos são arriscados. Desconfie de:</p>
<ul>
<li>Comida com ovo ou carne que fica muitas horas fora da geladeira.</li>
<li>Conservas caseiras sem orientação de esterilização. Feitas de forma errada, podem desenvolver bactérias perigosas.</li>
<li>Carne de frango ou porco servida malpassada. Veja o guia de <a href="/guias/ponto-de-carne-e-frango-temperatura-interna">ponto da carne</a>.</li>
<li>Usar recipientes que não foram feitos para o forno, micro-ondas ou air fryer.</li>
<li>Truques com óleo quente, água e fogo. Nunca jogue água em óleo quente ou em panela pegando fogo: abafe com uma tampa e desligue o fogo.</li>
</ul>

<h2>Antes de cozinhar</h2>
<ol>
<li>Leia (ou assista) a receita inteira uma vez antes de começar.</li>
<li>Separe e meça todos os ingredientes.</li>
<li>Confira se você tem a forma ou o utensílio do tamanho certo.</li>
<li>Na primeira vez, siga a receita como está. As mudanças ficam para a segunda.</li>
</ol>

<h2>Credite quem criou</h2>
<p>Se a receita deu certo e você vai compartilhar, cite o criador do vídeo. É ele quem testou, gravou e editou, e é assim que esse tipo de conteúdo continua existindo. No Receita.link, toda receita mostra o nome do criador e o link do vídeo original.</p>
`
  },
  {
    slug: 'perguntas-frequentes-receita-link',
    titulo: 'Perguntas frequentes sobre o Receita.link',
    descricao: 'Quais redes funcionam, por que um vídeo não foi lido, se o site é gratuito, como pedir remoção e outras dúvidas comuns.',
    html: `
<h2>O Receita.link é gratuito?</h2>
<p>Sim. Não precisa criar conta nem pagar nada. O site se mantém com anúncios.</p>

<h2>Quais redes sociais funcionam?</h2>
<p>TikTok, YouTube (vídeos comuns e Shorts), Instagram (posts e Reels) e Facebook (vídeos e Reels). O vídeo precisa ser público.</p>

<h2>Como copio o link do vídeo?</h2>
<ul>
<li><strong>TikTok:</strong> toque em "Compartilhar" e depois em "Copiar link".</li>
<li><strong>YouTube:</strong> toque em "Compartilhar" e "Copiar link", ou copie o endereço do navegador.</li>
<li><strong>Instagram:</strong> toque nos três pontinhos ou no avião de papel e escolha "Copiar link".</li>
<li><strong>Facebook:</strong> toque em "Compartilhar" e "Copiar link".</li>
</ul>

<h2>Por que meu vídeo não foi lido?</h2>
<p>Os motivos mais comuns são:</p>
<ul>
<li>O vídeo é privado, de conta fechada ou foi apagado.</li>
<li>No Instagram e no Facebook, algumas publicações só abrem com login. Quando a receita não está escrita na legenda e o vídeo não pode ser aberto, o site avisa em vez de inventar.</li>
<li>O vídeo tem várias receitas juntas.</li>
<li>O vídeo não mostra nem fala os ingredientes.</li>
</ul>
<p>Se acontecer, tente o mesmo vídeo em outra rede (muitos criadores postam no TikTok e no YouTube) ou tente de novo em alguns minutos.</p>

<h2>A receita pode ter erro?</h2>
<p>Pode. A leitura é automática. Quando o criador não diz a quantidade, aparece "quantidade não especificada", e o site não inventa valores. Mesmo assim, confira quantidades, tempos e temperaturas antes de cozinhar.</p>

<h2>O que são as calorias que aparecem às vezes?</h2>
<p>São estimativas automáticas por ingrediente, só para ter uma ideia. Não servem como orientação de dieta.</p>

<h2>Onde fica a receita depois?</h2>
<p>Cada receita ganha uma página própria no site, com endereço fixo, que você pode guardar nos favoritos ou mandar para alguém. Ela também fica salva no seu navegador até você gerar outra.</p>

<h2>Sou o criador do vídeo. Posso pedir para tirar a página?</h2>
<p>Pode, e a remoção é rápida. Mande o endereço da página pela nossa página de <a href="/contato">contato</a>. Toda receita do site já mostra o nome do criador e o link do vídeo original.</p>

<h2>Vocês guardam meus dados?</h2>
<p>Não pedimos nome, e-mail nem senha para usar o site. Os detalhes estão na <a href="/privacidade">Política de Privacidade</a>.</p>
`
  }
];

module.exports = { GUIAS2 };
