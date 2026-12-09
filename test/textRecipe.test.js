'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseRecipeText, looksLikeRecipeText, detectLanguage } = require('../lib/textRecipe');

const itens = r => r.ingredientes.flatMap(s => s.itens.map(i => i.descricao));
const passos = r => r.modo_preparo.flatMap(s => s.passos);

test('descrição de YouTube com listas em linhas separadas', () => {
  const r = parseRecipeText(`PUDIM PERFEITO: CREMOSO, LISO E SEM FURINHOS!

Ingredientes
• 12 ovos
• 1,2 kg de leite condensado
• 1 litro de leite integral

Modo de preparo
1. Em uma tigela, bata os ovos com o leite.
2. Junte o leite condensado e misture bem.
3. Asse em banho-maria por 1 hora.

Inscreva-se no canal!`, { title: 'PUDIM DE LEITE CONDENSADO PERFEITO' });
  assert.equal(r.titulo, 'Pudim de Leite Condensado Perfeito');
  assert.deepEqual(itens(r), ['12 ovos', '1,2 kg de leite condensado', '1 litro de leite integral']);
  assert.equal(passos(r).length, 3);
  assert.match(passos(r)[0], /^Em uma tigela/);
  assert.ok(!passos(r).join(' ').includes('Inscreva'));
});

test('seções de calda e emojis como marcadores', () => {
  const r = parseRecipeText(`Moqueca de frutos do mar
Ingredientes
🔸 400 g de paella
🔸 600 g de camarão descascado
🔸 2 limões (suco)
🔸 sal a gosto
Modo de Preparo
🔸 Tempere os frutos do mar com limão e sal
🔸 Refogue a cebola no azeite até dourar
🔸 Acrescente o alho e espere dourar`);
  assert.equal(r.titulo, 'Moqueca de frutos do mar');
  assert.equal(itens(r).length, 4);
  assert.equal(passos(r).length, 3);
  assert.ok(!itens(r).some(i => i.includes('🔸')));
});

test('subtítulo "Calda" separa uma seção', () => {
  const r = parseRecipeText(`Ingredientes:
450 ml de leite
1 caixinha de leite condensado
2 ovos inteiros
Calda:
1 xícara de açúcar
1/2 xícara de água
Modo de preparo:
Bata tudo no liquidificador.
Faça a calda com o açúcar até caramelizar.
Asse em banho-maria por 50 minutos.`, { title: 'Pudim' });
  assert.equal(r.ingredientes.length, 2);
  assert.equal(r.ingredientes[1].secao, 'Calda');
  assert.equal(r.ingredientes[1].itens.length, 2);
});

test('tudo numa linha só (Facebook): quebra pelos títulos e pelas quantidades', () => {
  const r = parseRecipeText('Cocada Rápida Ingredientes: 4 ovos 1 lata de leite condensado 100g de coco ralado Modo de Preparo: Bata os ovos com um garfo, adicione o leite condensado e misture bem. Junte o coco ralado e despeje numa forma untada. Leve ao forno médio por 20 minutos.');
  assert.ok(r, 'devia achar a receita');
  assert.deepEqual(itens(r), ['4 ovos', '1 lata de leite condensado', '100g de coco ralado']);
  assert.equal(passos(r).length, 3);
});

test('"Ingredientes:450ml de leite1 caixinha..." sem espaços', () => {
  const r = parseRecipeText('Ingredientes:450ml de leite\n1 caixinha de leite condensado\n2 ovos inteiros\n4 gemas\nModo de preparo\nMisture tudo.\nAsse.');
  assert.equal(itens(r).length, 4);
  assert.equal(itens(r)[0], '450ml de leite');
});

test('medida solta ("395g") volta para o item anterior', () => {
  const r = parseRecipeText('Ingredientes: 2 caixinhas de leite condensado 395g cada 6 ovos 700ml de leite\nModo de preparo\nBata tudo e asse por uma hora.');
  assert.ok(r);
  assert.ok(itens(r).some(i => /leite condensado.*395g/.test(i)), JSON.stringify(itens(r)));
});

test('receita em inglês', () => {
  const r = parseRecipeText(`Easy Pancakes
Ingredients
- 1 cup flour
- 1 cup milk
- 1 egg
Instructions
1. Whisk everything together.
2. Cook on a hot pan until golden.`);
  assert.equal(itens(r).length, 3);
  assert.equal(passos(r).length, 2);
  assert.equal(detectLanguage('Whisk the eggs and add the milk, then bake until golden for 20 minutes'), 'en');
});

test('descrição sem receita devolve null', () => {
  assert.equal(parseRecipeText('Desde quando eu aprendi a fazer essa costela, nunca mais deixei de fazer. Inscreva-se no canal'), null);
});

test('"Modo de preparo no vídeo" não vira passo', () => {
  assert.equal(parseRecipeText('INGREDIENTES DO PUDIM:\n1 Litro de leite.\n4 Ovos.\n2 Caixinhas de leite condensado.\nCALDA\n1 Xícara de açúcar.\nModo de preparo no vídeo, Deus abençoe a todos!'), null);
});

test('"Tempo de Preparo: 15 minutos" não é título do preparo', () => {
  const r = parseRecipeText(`Bolo de Mandioca
Tempo de Preparo: 15 minutos
Porções: 10
Ingredientes:
1 kg de mandioca ralada
2 xícaras de açúcar
3 ovos
Modo de Preparo:
1. Misture a mandioca com o açúcar.
2. Preaqueça o forno a 180°C e asse.`);
  assert.equal(r.rendimento, '10 porções');
  assert.equal(itens(r).length, 3);
});

test('looksLikeRecipeText', () => {
  assert.equal(looksLikeRecipeText('Ingredientes: 2 xícaras de farinha, 3 ovos e 1 colher de fermento. Modo de preparo: misture tudo e asse.'), true);
  assert.equal(looksLikeRecipeText('Gostou? Se inscreva no canal e ative o sininho para mais vídeos toda semana, tá?'), false);
});
