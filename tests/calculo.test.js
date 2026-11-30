// Testes da regra de cálculo. Rodar com: node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const C = require('../assets/js/calculo.js');

test('lerNumero aceita vírgula, ponto, R$ e estilo bomba', () => {
  assert.strictEqual(C.lerNumero('5,89'), 5.89);
  assert.strictEqual(C.lerNumero('R$ 5.899'), 5.899);
  assert.strictEqual(C.lerNumero('589', true), 5.89);
  assert.strictEqual(C.lerNumero('5899', true), 5.899);
  assert.strictEqual(C.lerNumero('6', true), 6);
  assert.ok(Number.isNaN(C.lerNumero('abc')));
  assert.ok(Number.isNaN(C.lerNumero('')));
});

test('regra dos 70%: etanol compensa abaixo de 70%', () => {
  const r = C.comparar({ precoEtanol: 4.0, precoGasolina: 6.0 });
  assert.strictEqual(r.vencedor, 'etanol');
  assert.strictEqual(r.usaConsumo, false);
  assert.ok(Math.abs(r.precoLimiteEtanol - 4.2) < 1e-9);
});

test('regra dos 70%: gasolina compensa acima de 70%', () => {
  assert.strictEqual(C.comparar({ precoEtanol: 4.5, precoGasolina: 6.0 }).vencedor, 'gasolina');
});

test('empate perto do limite', () => {
  assert.strictEqual(C.comparar({ precoEtanol: 4.2, precoGasolina: 6.0 }).vencedor, 'empate');
});

test('com consumo usa a razão real do carro e calcula custo por km', () => {
  const r = C.comparar({ precoEtanol: 4.0, precoGasolina: 6.0, consumoEtanol: 7, consumoGasolina: 10 });
  assert.strictEqual(r.usaConsumo, true);
  assert.ok(Math.abs(r.custoKmEtanol - 4 / 7) < 1e-9);
  assert.ok(Math.abs(r.custoKmGasolina - 0.6) < 1e-9);
  assert.ok(Math.abs(r.economia100km - (0.6 - 4 / 7) * 100) < 1e-9);
  // diferença percentual bate com o custo por km
  assert.ok(Math.abs(r.diferenca - (0.6 - 4 / 7) / 0.6) < 1e-9);
});

test('carro que faz muito com etanol muda o veredito', () => {
  // 4,50/6,00 = 75%: pela regra dos 70% daria gasolina, mas este carro tem razão 0,8
  const r = C.comparar({ precoEtanol: 4.5, precoGasolina: 6.0, consumoEtanol: 8, consumoGasolina: 10 });
  assert.strictEqual(r.vencedor, 'etanol');
});

test('preço inválido ou consumo zero não quebra', () => {
  assert.strictEqual(C.comparar({ precoEtanol: NaN, precoGasolina: 6 }), null);
  assert.strictEqual(C.comparar({ precoEtanol: 0, precoGasolina: 6 }), null);
  const r = C.comparar({ precoEtanol: 4, precoGasolina: 6, consumoEtanol: 0, consumoGasolina: 10 });
  assert.strictEqual(r.usaConsumo, false);
});
