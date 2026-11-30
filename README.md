# EcoFuel

Calculadora que mostra se compensa abastecer com **etanol ou gasolina**.
Site: <https://ecofuel.app.br> · Instagram: [@ecofuel.app](https://www.instagram.com/ecofuel.app)

## Como funciona

- Digite os dois preços da bomba: o resultado aparece na hora (aceita `5,89`, `5.89` ou `589`).
- Sem o consumo do carro, usa a **regra dos 70%**.
- Com o consumo (km/L) de cada combustível, usa a razão real do carro e mostra custo por km e economia a cada 100 km.
- Mostra também o preço máximo em que o etanol ainda compensa.
- Funciona offline (PWA) e pode ser instalado na tela inicial.

## Estrutura

```
index.html                  calculadora
politicadeprivacidade.html  política de privacidade (mesmo endereço de antes)
assets/css/style.css        estilos e cores da marca (modo claro e escuro)
assets/css/privacidade.css  estilos da política
assets/js/calculo.js        regras de cálculo, sem DOM (testável)
assets/js/app.js            interface, memória do consumo, compartilhar, PWA
assets/img/                 símbolo, ícones do app e imagem de compartilhamento
manifest.webmanifest, sw.js PWA e modo offline
netlify.toml                cabeçalhos, cache e redirecionamento /privacidade
logo.png                    logo original (otimizada, mantida no mesmo endereço)
tests/                      testes do cálculo
```

## Rodar localmente

```bash
python3 -m http.server 8000     # abra http://localhost:8000
node --test tests/*.test.js     # testes do cálculo
```

## Publicar

Site estático, sem build. No Netlify, publique a raiz do repositório.
Ao mudar CSS/JS, aumente `VERSAO` em `sw.js` para os aparelhos baixarem a versão nova.
