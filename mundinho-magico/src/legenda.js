/* Legendas estilo karaokê: a palavra cantada fica amarela e uma estrelinha
 * pula por cima dela. Texto e tempos vêm de src/letra.js. */
(function (raiz) {
  'use strict';
  const MM = raiz.MM;
  const TAMANHO = 68, BASE = 1012, LIMITE = 44;
  const silabas = (p) => (p.toLowerCase().match(/[aeiouáàâãéêíóôõú]+/g) || ['a']).length;
  const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // cada linha longa vira duas telas, para nunca cobrir os personagens
  const TRECHOS = [];
  const { linhas, fim } = MM.sincronia;
  for (const [n, [, texto]] of MM.letra.entries()) {
    let ini = linhas[n];
    const canta = ((n + 1 < linhas.length ? linhas[n + 1] : fim) - ini) * 0.92;
    const palavras = texto.split(' ');
    const total = palavras.reduce((s, p) => s + silabas(p), 0);
    let grupos = [palavras];
    if (texto.length > LIMITE) {
      let corte = 1;
      while (palavras.slice(0, corte).join(' ').length < texto.length / 2) corte++;
      grupos = [palavras.slice(0, corte), palavras.slice(corte)];
    }
    let t = ini;
    for (const g of grupos) {
      const itens = g.map((p) => {
        const d = (canta * silabas(p)) / total;
        const item = { p, ini: t, fim: t + d };
        t += d;
        return item;
      });
      TRECHOS.push({ ini: itens[0].ini, fim: t, itens });
    }
  }
  // cada trecho fica na tela até o próximo começar (no máximo 1 s a mais)
  TRECHOS.forEach((x, i) => { x.sai = Math.min(x.fim + 1, TRECHOS[i + 1] ? TRECHOS[i + 1].ini - 0.12 : x.fim + 1); });

  const regua = document.createElement('canvas').getContext('2d');

  function legenda(t) {
    const x = TRECHOS.find((k) => t >= k.ini - 0.12 && t < k.sai);
    if (!x) return '';
    regua.font = `700 ${TAMANHO}px Fredoka, sans-serif`;
    const espaco = regua.measureText(' ').width + 6;
    const larguras = x.itens.map((i) => regua.measureText(i.p).width);
    const total = larguras.reduce((a, b) => a + b, 0) + espaco * (larguras.length - 1);
    const escala = Math.min(1, 1760 / total);
    let px = -total / 2, s = '', estrela = '';
    x.itens.forEach((item, i) => {
      const meio = px + larguras[i] / 2;
      const agora = t >= item.ini && t < item.fim;
      const k = agora ? Math.sin((Math.PI * (t - item.ini)) / (item.fim - item.ini)) : 0;
      const cor = agora ? '#FFD93D' : t >= item.fim ? '#FF9AD5' : '#FFFFFF';
      s += `<text x="${meio.toFixed(1)}" y="${(-9 * k).toFixed(1)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${TAMANHO}" fill="${cor}" stroke="#4A2C6D" stroke-width="16" stroke-linejoin="round" paint-order="stroke">${escapar(item.p)}</text>`;
      if (agora) {
        estrela = `<g transform="translate(${meio.toFixed(1)} ${(-78 - 26 * k).toFixed(1)}) rotate(${(k * 30).toFixed(1)})"><path d="${MM.faisca(26)}" fill="#FFF6B0" stroke="#F5A623" stroke-width="5"/></g>`;
      }
      px += larguras[i] + espaco;
    });
    return `<g transform="translate(960 ${BASE}) scale(${escala.toFixed(3)})">${s}${estrela}</g>`;
  }

  // boca dos personagens: abre uma vez a cada sílaba cantada
  MM.boca = (t) => {
    for (const k of TRECHOS) {
      for (const i of k.itens) {
        if (t >= i.ini && t < i.fim) return 0.85 * Math.abs(Math.sin((Math.PI * silabas(i.p) * (t - i.ini)) / (i.fim - i.ini))) ** 0.6;
      }
    }
    return 0;
  };
  MM.legenda = legenda;
})(window);
