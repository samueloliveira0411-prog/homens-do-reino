/* Trilha instrumental PROVISÓRIA (original, "caixinha de música"): uma nota por
 * sílaba da letra, para as bocas cantarem junto. O mesmo código toca no
 * navegador e gera o áudio do MP4. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});
  if (!MM.letra && typeof require !== 'undefined') require('./letra.js');

  const BPM = 80;
  const TEMPO = 60 / BPM;
  const COMPASSO = 4 * TEMPO; // 3 s
  const DURACAO = 214;

  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  // graus da escala maior de dó (0 = dó5)
  const grau = (g) => 72 + [0, 2, 4, 5, 7, 9, 11][((g % 7) + 7) % 7] + 12 * Math.floor(g / 7);

  const ACORDES = { C: [48, 52, 55], F: [53, 57, 60], G: [55, 59, 62], Am: [57, 60, 64] };
  const HARMONIA = ['C', 'F', 'G', 'C', 'C', 'Am', 'F', 'G'];
  const CONTORNOS = {
    intro: [[2, 4, 5, 4], [3, 5, 4, 2], [4, 5, 7, 5], [4, 2, 1, 0]],
    verso: [[0, 2, 4, 2], [3, 2, 1, 2], [4, 4, 5, 4], [2, 1, 2, 4]],
    pisca: [[0, 0, 4, 4], [5, 5, 4, 4], [3, 3, 2, 2], [1, 1, 0, 0]],
    refrao: [[4, 4, 5, 7], [5, 4, 2, 4], [3, 3, 4, 5], [4, 2, 1, 0]],
    foguete: [[0, 1, 2, 4], [2, 3, 4, 5], [4, 5, 7, 5], [4, 3, 2, 4]],
    ninar: [[4, 2, 2, 1], [3, 1, 1, 0], [2, 3, 2, 1], [0, 1, 0, 0]],
    planetas: [[0, 2, 4, 5], [4, 2, 3, 1], [2, 4, 5, 7], [5, 4, 2, 0]],
    final: [[4, 2, 1, 0], [3, 2, 1, 1], [2, 1, 0, 1], [1, 0, 0, 0]],
  };

  // sílabas ≈ grupos de vogais (basta para o ritmo das bocas)
  const silabas = (texto) => (texto.toLowerCase().match(/[aeiouáàâãéêíóôõú]+/g) || ['a']).length;

  const NOTAS = []; // { t, dur, midi } da voz principal
  let anterior = null, indice = 0;
  for (const [comp, texto, dur, secao] of MM.letra) {
    if (secao !== anterior) { indice = 0; anterior = secao; }
    const inicio = comp * COMPASSO;
    const total = dur * COMPASSO;
    if (secao === 'contagem') {
      [7, 5, 4, 2, 0].forEach((g, i) => NOTAS.push({ t: inicio + i * 0.55, dur: 0.45, midi: grau(g) }));
    } else if (secao === 'shhh') {
      [4, 2, 0].forEach((g, i) => NOTAS.push({ t: inicio + 1.5 + i * 1.1, dur: 1.2, midi: grau(g) }));
    } else {
      const n = silabas(texto);
      const passo = (total * 0.94) / (n + 1);
      const c = CONTORNOS[secao][indice % 4];
      for (let i = 0; i < n; i++) {
        const g = i === n - 1 ? c[3] : c[Math.floor((i * 4) / n)] + (i % 2 && secao !== 'ninar' && secao !== 'final' ? 1 : 0);
        NOTAS.push({ t: inicio + i * passo, dur: i === n - 1 ? passo * 2 : passo, midi: grau(g) });
      }
    }
    indice++;
  }

  const calmo = (t) => (t >= 126 && t < 150) || t >= 192;

  function sintetizar(taxa = 44100) {
    const buf = new Float32Array(Math.round(DURACAO * taxa));
    const nota = (inicio, midi, dur, vol, ataque, queda, harm) => {
      const i0 = Math.round(inicio * taxa), total = Math.round((dur + queda) * taxa);
      const w = (2 * Math.PI * hz(midi)) / taxa, T = dur + queda;
      for (let i = 0; i < total && i0 + i < buf.length; i++) {
        const t = i / taxa;
        let v = 0;
        for (let k = 0; k < harm.length; k++) v += harm[k] * Math.sin(w * i * (k + 1));
        buf[i0 + i] += v * vol * Math.min(1, t / ataque) * Math.exp((-3 * t) / T) * Math.min(1, (T - t) / 0.08);
      }
    };

    NOTAS.forEach((n) => nota(n.t, n.midi, n.dur, calmo(n.t) ? 0.17 : 0.22, 0.008, 0.6, [1, 0.25, 0.08]));

    for (let c = 0; c * COMPASSO < DURACAO - 3; c++) {
      const t = c * COMPASSO, a = ACORDES[HARMONIA[c % 8]];
      a.forEach((m) => nota(t, m + 12, COMPASSO, calmo(t) ? 0.025 : 0.032, 0.3, 0.2, [1]));
      nota(t, a[0] - 12, TEMPO * 2, 0.12, 0.05, 0.2, [1, 0.15]);
      nota(t + 2 * TEMPO, a[2] - 12, TEMPO * 2, 0.09, 0.05, 0.2, [1, 0.15]);
      if (!calmo(t)) [1, 3].forEach((b) => nota(t + b * TEMPO, a[1] + 24, 0.2, 0.035, 0.005, 0.25, [1, 0.3]));
    }

    // brilhinhos nos momentos mágicos
    [29, 31, 33, 96, 171, 180].forEach((t) => [84, 88, 91, 96].forEach((m, i) => nota(t + i * 0.16, m, 0.3, 0.05, 0.005, 0.9, [1, 0.1])));

    const fade = 4 * taxa;
    for (let i = 0; i < fade; i++) buf[buf.length - 1 - i] *= i / fade;
    return buf;
  }

  MM.musica = { BPM, TEMPO, COMPASSO, DURACAO, NOTAS, sintetizar };
  if (typeof module !== 'undefined') module.exports = MM.musica;
})(typeof window !== 'undefined' ? window : globalThis);
