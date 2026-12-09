'use strict';
const test = require('node:test');
const assert = require('node:assert');
const store = require('../lib/store');

test('receita salva é achada pelo código do vídeo (resposta instantânea na 2ª vez)', async () => {
  assert.equal(await store.getByKey('youtube:abc'), null);
  const { slug } = await store.saveRecipe('youtube:abc', { titulo: 'Bolo de fubá', ingredientes: [], modo_preparo: [] });
  const r = await store.getByKey('youtube:abc');
  assert.equal(r.slug, slug);
});

test('contadores de limite', async () => {
  const [a] = await store.hits([['t:x', 60]]);
  const [b, c] = await store.hits([['t:x', 60], ['t:y', 60]]);
  assert.deepEqual([a, b, c], [1, 2, 1]);
});
