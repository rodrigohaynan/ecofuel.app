/*
 * EcoFuel: regras de cálculo (sem dependência de DOM, testável com Node).
 *
 * Ideia central: o etanol compensa quando
 *   preçoEtanol / preçoGasolina  <  consumoEtanol / consumoGasolina
 * Sem o consumo do carro, usamos a regra dos 70% (limite = 0,70).
 */
(function (raiz) {
  'use strict';

  var LIMITE_PADRAO = 0.7;
  var TOLERANCIA_EMPATE = 0.005; // meio ponto percentual

  /**
   * Converte o que a pessoa digitou em número.
   * Aceita "5,89", "5.89", "R$ 5,899" e o jeito da bomba sem vírgula
   * ("589" vira 5,89 e "5899" vira 5,899) quando `estiloBomba` é true.
   */
  function lerNumero(texto, estiloBomba) {
    if (texto === null || texto === undefined) return NaN;
    var limpo = String(texto).replace(/r\$|\s/gi, '').replace(',', '.');
    if (limpo === '' || !/^\d*\.?\d*$/.test(limpo) || limpo === '.') return NaN;
    var valor = parseFloat(limpo);
    if (estiloBomba && limpo.indexOf('.') === -1) {
      if (limpo.length === 3) valor = valor / 100;
      else if (limpo.length === 4) valor = valor / 1000;
    }
    return valor;
  }

  function precoValido(v) { return isFinite(v) && v >= 0.5 && v <= 30; }
  function consumoValido(v) { return isFinite(v) && v >= 1 && v <= 60; }

  /**
   * @param {{precoEtanol:number, precoGasolina:number,
   *          consumoEtanol?:number, consumoGasolina?:number}} e
   * @returns {null | object} null quando faltam preços válidos.
   */
  function comparar(e) {
    if (!precoValido(e.precoEtanol) || !precoValido(e.precoGasolina)) return null;

    var usaConsumo = consumoValido(e.consumoEtanol) && consumoValido(e.consumoGasolina);
    var limite = usaConsumo ? e.consumoEtanol / e.consumoGasolina : LIMITE_PADRAO;
    var razao = e.precoEtanol / e.precoGasolina;

    // Custo relativo por km: etanol "equivale" a precoEtanol / limite na gasolina.
    var etanolEquivalente = e.precoEtanol / limite;
    var maior = Math.max(etanolEquivalente, e.precoGasolina);
    var diferenca = Math.abs(etanolEquivalente - e.precoGasolina) / maior;

    var vencedor;
    if (Math.abs(razao - limite) < TOLERANCIA_EMPATE) vencedor = 'empate';
    else vencedor = razao < limite ? 'etanol' : 'gasolina';

    var r = {
      vencedor: vencedor,
      usaConsumo: usaConsumo,
      limite: limite,
      razao: razao,
      diferenca: diferenca,
      precoLimiteEtanol: e.precoGasolina * limite,
      custoKmEtanol: null,
      custoKmGasolina: null,
      economia100km: null
    };

    if (usaConsumo) {
      r.custoKmEtanol = e.precoEtanol / e.consumoEtanol;
      r.custoKmGasolina = e.precoGasolina / e.consumoGasolina;
      r.economia100km = Math.abs(r.custoKmEtanol - r.custoKmGasolina) * 100;
    }
    return r;
  }

  var api = {
    LIMITE_PADRAO: LIMITE_PADRAO,
    lerNumero: lerNumero,
    precoValido: precoValido,
    consumoValido: consumoValido,
    comparar: comparar
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.EcoFuelCalculo = api;
})(this);
