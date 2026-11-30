/* EcoFuel: interface da calculadora */
(function () {
  'use strict';

  var C = window.EcoFuelCalculo;
  var $ = function (id) { return document.getElementById(id); };

  var el = {
    form: $('form'),
    precoEtanol: $('preco-etanol'),
    precoGasolina: $('preco-gasolina'),
    erroEtanol: $('erro-etanol'),
    erroGasolina: $('erro-gasolina'),
    consumo: $('consumo'),
    consumoStatus: $('consumo-status'),
    consumoEtanol: $('consumo-etanol'),
    consumoGasolina: $('consumo-gasolina'),
    erroConsumo: $('erro-consumo'),
    lembrar: $('lembrar-consumo'),
    resultado: $('resultado'),
    placaPre: $('placa-pre'),
    veredito: $('veredito'),
    diferenca: $('diferenca'),
    medidor: $('medidor'),
    medidorLimite: $('medidor-limite'),
    medidorAgulha: $('medidor-agulha'),
    medidorTexto: $('medidor-texto'),
    numeros: $('numeros'),
    nLimite: $('n-limite'),
    nKmEtanol: $('n-km-etanol'),
    nKmGasolina: $('n-km-gasolina'),
    nEconomia: $('n-economia'),
    blocos: [$('bloco-km-etanol'), $('bloco-km-gasolina'), $('bloco-economia')],
    semConsumo: $('sem-consumo'),
    abrirConsumo: $('abrir-consumo'),
    compartilhar: $('compartilhar'),
    limpar: $('limpar'),
    aviso: $('aviso'),
    instalar: $('instalar')
  };

  /* ---------- formatação ---------- */
  var fmtReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var fmtReal3 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 3, maximumFractionDigits: 3 });
  var fmtPct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  var fmtPct0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  var fmtNum = function (v, min, max) {
    return v.toLocaleString('pt-BR', { minimumFractionDigits: min, maximumFractionDigits: max });
  };

  /* ---------- armazenamento local (chaves antigas mantidas) ---------- */
  var CHAVE_ETANOL = 'consumoEtanol';
  var CHAVE_GASOLINA = 'consumoGasolina';
  var CHAVE_LEMBRAR = 'ecofuel.lembrarConsumo';

  function ler(chave) { try { return localStorage.getItem(chave); } catch (e) { return null; } }
  function gravar(chave, valor) { try { localStorage.setItem(chave, valor); } catch (e) { /* modo privado */ } }
  function apagar(chave) { try { localStorage.removeItem(chave); } catch (e) { /* modo privado */ } }

  function carregarConsumo() {
    var lembrar = ler(CHAVE_LEMBRAR);
    el.lembrar.checked = lembrar !== '0';
    var ce = C.lerNumero(ler(CHAVE_ETANOL));
    var cg = C.lerNumero(ler(CHAVE_GASOLINA));
    if (C.consumoValido(ce)) el.consumoEtanol.value = fmtNum(ce, 0, 2);
    if (C.consumoValido(cg)) el.consumoGasolina.value = fmtNum(cg, 0, 2);
  }

  function salvarConsumo(ce, cg) {
    if (!el.lembrar.checked) return;
    if (C.consumoValido(ce)) gravar(CHAVE_ETANOL, String(ce)); else apagar(CHAVE_ETANOL);
    if (C.consumoValido(cg)) gravar(CHAVE_GASOLINA, String(cg)); else apagar(CHAVE_GASOLINA);
  }

  /* ---------- leitura dos campos ---------- */
  function entradas() {
    return {
      precoEtanol: C.lerNumero(el.precoEtanol.value, true),
      precoGasolina: C.lerNumero(el.precoGasolina.value, true),
      consumoEtanol: C.lerNumero(el.consumoEtanol.value),
      consumoGasolina: C.lerNumero(el.consumoGasolina.value)
    };
  }

  function validarPreco(input, erro, mostrar) {
    var v = C.lerNumero(input.value, true);
    var vazio = input.value.trim() === '';
    var ok = vazio || C.precoValido(v);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    erro.textContent = ok || !mostrar ? '' : 'Digite o preço do litro, por exemplo 5,89.';
  }

  function validarConsumo(mostrar) {
    var ce = el.consumoEtanol.value.trim(), cg = el.consumoGasolina.value.trim();
    var ve = C.lerNumero(ce), vg = C.lerNumero(cg);
    var okE = ce === '' || C.consumoValido(ve);
    var okG = cg === '' || C.consumoValido(vg);
    el.consumoEtanol.setAttribute('aria-invalid', okE ? 'false' : 'true');
    el.consumoGasolina.setAttribute('aria-invalid', okG ? 'false' : 'true');
    var msg = '';
    if (!okE || !okG) msg = 'Use km por litro, por exemplo 7,5.';
    else if ((ce === '') !== (cg === '')) msg = 'Preencha os dois consumos para usar o cálculo do seu carro.';
    el.erroConsumo.textContent = mostrar ? msg : '';
  }

  function normalizarPreco(input) {
    var v = C.lerNumero(input.value, true);
    if (C.precoValido(v)) {
      var casas = Math.round(v * 1000) % 10 === 0 ? 2 : 3;
      input.value = fmtNum(v, casas, casas);
    }
  }

  /* ---------- medidor ---------- */
  function posicao(valor, min, max) {
    var p = (valor - min) / (max - min);
    return Math.max(0, Math.min(1, p)) * 100;
  }

  /* ---------- renderização ---------- */
  var ultimo = null;

  function nomeCombustivel(v) { return v === 'etanol' ? 'Etanol' : 'Gasolina'; }

  function render() {
    var e = entradas();
    var r = C.comparar(e);
    var usaConsumoAgora = C.consumoValido(e.consumoEtanol) && C.consumoValido(e.consumoGasolina);

    el.consumoStatus.textContent = usaConsumoAgora
      ? 'Usando ' + fmtNum(e.consumoEtanol, 0, 2) + ' e ' + fmtNum(e.consumoGasolina, 0, 2) + ' km/L'
      : 'Mais preciso que a regra dos 70%';

    if (!r) {
      el.resultado.dataset.estado = 'vazio';
      el.placaPre.textContent = 'Abasteça com';
      el.veredito.textContent = 'Digite os dois preços';
      el.diferenca.textContent = 'Vamos comparar o custo por quilômetro de cada combustível.';
      el.medidor.hidden = true;
      el.numeros.hidden = true;
      el.semConsumo.hidden = true;
      el.compartilhar.disabled = true;
      ultimo = null;
      return;
    }

    var mudou = !ultimo || ultimo.vencedor !== r.vencedor;
    el.resultado.dataset.estado = r.vencedor;

    if (r.vencedor === 'empate') {
      el.placaPre.textContent = 'Tanto faz';
      el.veredito.textContent = 'Empate';
      el.diferenca.textContent = 'Os dois custam praticamente o mesmo por quilômetro.';
    } else {
      el.placaPre.textContent = 'Abasteça com';
      el.veredito.textContent = nomeCombustivel(r.vencedor);
      el.diferenca.textContent = 'Sai ' + fmtPct.format(r.diferenca * 100) + '% mais barato por quilômetro.';
    }

    // medidor: posição do preço relativo frente ao limite
    var min = Math.max(0.3, Math.min(0.5, r.limite - 0.2, r.razao - 0.05));
    var max = Math.min(1.3, Math.max(0.9, r.limite + 0.2, r.razao + 0.05));
    el.medidor.style.setProperty('--limite', posicao(r.limite, min, max) + '%');
    el.medidor.style.setProperty('--agulha', posicao(r.razao, min, max) + '%');
    el.medidorTexto.textContent =
      'O etanol está custando ' + fmtPct0.format(r.razao * 100) + '% do preço da gasolina. ' +
      (r.usaConsumo
        ? 'No seu carro, compensa até ' + fmtPct0.format(r.limite * 100) + '%.'
        : 'Pela regra dos 70%, compensa até 70%.');
    el.medidor.hidden = false;

    el.nLimite.textContent = fmtReal.format(r.precoLimiteEtanol);
    el.blocos.forEach(function (b) { b.hidden = !r.usaConsumo; });
    if (r.usaConsumo) {
      el.nKmEtanol.textContent = fmtReal3.format(r.custoKmEtanol);
      el.nKmGasolina.textContent = fmtReal3.format(r.custoKmGasolina);
      el.nEconomia.textContent = r.vencedor === 'empate' ? fmtReal.format(0) : fmtReal.format(r.economia100km);
    }
    el.numeros.classList.toggle('so-limite', !r.usaConsumo);
    el.numeros.hidden = false;
    el.semConsumo.hidden = r.usaConsumo;
    el.compartilhar.disabled = false;

    if (mudou) {
      el.resultado.classList.remove('trocou');
      void el.resultado.offsetWidth; // reinicia a animação
      el.resultado.classList.add('trocou');
    }
    ultimo = { vencedor: r.vencedor, r: r, e: e };
  }

  /* ---------- compartilhar ---------- */
  function textoCompartilhar() {
    if (!ultimo) return '';
    var r = ultimo.r, e = ultimo.e;
    var linha = 'Etanol ' + fmtReal.format(e.precoEtanol) + ' x Gasolina ' + fmtReal.format(e.precoGasolina) + ': ';
    linha += r.vencedor === 'empate'
      ? 'dá empate.'
      : 'compensa ' + nomeCombustivel(r.vencedor).toLowerCase() + ' (' + fmtPct.format(r.diferenca * 100) + '% mais barato por km).';
    return linha + '\nCalcule também no EcoFuel: https://ecofuel.app.br';
  }

  function avisar(msg) {
    el.aviso.textContent = msg;
    clearTimeout(avisar.t);
    avisar.t = setTimeout(function () { el.aviso.textContent = ''; }, 3000);
  }

  el.compartilhar.addEventListener('click', function () {
    var texto = textoCompartilhar();
    if (!texto) return;
    if (navigator.share) {
      navigator.share({ title: 'EcoFuel', text: texto }).catch(function () { /* cancelado */ });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texto).then(
        function () { avisar('Resultado copiado. É só colar onde quiser.'); },
        function () { avisar('Não foi possível copiar o resultado.'); }
      );
    }
  });

  el.limpar.addEventListener('click', function () {
    el.precoEtanol.value = '';
    el.precoGasolina.value = '';
    validarPreco(el.precoEtanol, el.erroEtanol, false);
    validarPreco(el.precoGasolina, el.erroGasolina, false);
    render();
    el.precoEtanol.focus();
  });

  /* ---------- eventos dos campos ---------- */
  [[el.precoEtanol, el.erroEtanol], [el.precoGasolina, el.erroGasolina]].forEach(function (par) {
    par[0].addEventListener('input', function () { validarPreco(par[0], par[1], false); render(); });
    par[0].addEventListener('blur', function () {
      normalizarPreco(par[0]);
      validarPreco(par[0], par[1], true);
      render();
    });
  });

  el.precoEtanol.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); el.precoGasolina.focus(); }
  });
  el.precoGasolina.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      el.precoGasolina.blur();
      if (window.matchMedia('(max-width: 879px)').matches) {
        el.resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
  el.form.addEventListener('submit', function (ev) { ev.preventDefault(); });

  [el.consumoEtanol, el.consumoGasolina].forEach(function (input) {
    input.addEventListener('input', function () {
      validarConsumo(false);
      var e = entradas();
      salvarConsumo(e.consumoEtanol, e.consumoGasolina);
      render();
    });
    input.addEventListener('blur', function () { validarConsumo(true); });
  });

  el.lembrar.addEventListener('change', function () {
    gravar(CHAVE_LEMBRAR, el.lembrar.checked ? '1' : '0');
    if (el.lembrar.checked) {
      var e = entradas();
      salvarConsumo(e.consumoEtanol, e.consumoGasolina);
      avisar('O consumo fica salvo só neste aparelho.');
    } else {
      apagar(CHAVE_ETANOL);
      apagar(CHAVE_GASOLINA);
      avisar('Consumo apagado deste aparelho.');
    }
  });

  el.abrirConsumo.addEventListener('click', function () {
    el.consumo.open = true;
    el.consumo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { el.consumoEtanol.focus({ preventScroll: true }); }, 300);
  });

  /* ---------- PWA ---------- */
  var promptInstalacao = null;
  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    promptInstalacao = ev;
    el.instalar.hidden = false;
  });
  el.instalar.addEventListener('click', function () {
    if (!promptInstalacao) return;
    promptInstalacao.prompt();
    promptInstalacao.userChoice.finally(function () {
      promptInstalacao = null;
      el.instalar.hidden = true;
    });
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* segue sem offline */ });
    });
  }

  /* ---------- início ---------- */
  carregarConsumo();
  render();
})();
