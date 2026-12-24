/* Trilha PROVISÓRIA da demonstração: melodia original tipo "caixinha de música".
 * 96 BPM, 4 compassos = 10 s exatos. O mesmo código toca no navegador e gera
 * o áudio do MP4. Será trocada pela música definitiva. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});

  const BPM = 96;
  const TEMPO = 60 / BPM; // duração de uma batida
  const DURACAO = 10;

  const N = { C3: 130.81, F3: 174.61, G3: 196, C4: 261.63, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 };

  // [batida, nota, duração em batidas]
  const MELODIA = [
    [0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 1], [3, 'G5', 1],
    [4, 'E5', 1], [5, 'D5', 1], [6, 'C5', 2],
    [8, 'D5', 1], [9, 'E5', 1], [10, 'G5', 1], [11, 'A5', 1],
    [12, 'C6', 3],
  ];
  const BAIXO = [[0, 'C3', 4], [4, 'F3', 4], [8, 'G3', 4], [12, 'C3', 4]];
  const ACORDE = [[0, 'C4'], [0, 'E4'], [0, 'G4'], [4, 'C4'], [4, 'A4'], [8, 'G4'], [8, 'D5'], [12, 'C4'], [12, 'E4'], [12, 'G4']];
  const BRILHOS = [[12, 'C6'], [12.25, 'E6'], [12.5, 'G6'], [13, 'E6'], [13.5, 'G6']];

  function sintetizar(taxa = 44100) {
    const buf = new Float32Array(Math.round(DURACAO * taxa));
    const nota = (inicio, freq, dur, vol, ataque, queda, harm) => {
      const i0 = Math.round(inicio * taxa);
      const total = Math.round((dur + queda) * taxa);
      for (let i = 0; i < total && i0 + i < buf.length; i++) {
        const t = i / taxa;
        const env = Math.min(1, t / ataque) * Math.exp((-t * 3) / (dur + queda)) * Math.min(1, (dur + queda - t) / 0.08);
        let v = 0;
        harm.forEach((a, k) => { v += a * Math.sin(2 * Math.PI * freq * (k + 1) * t); });
        buf[i0 + i] += v * env * vol;
      }
    };
    MELODIA.forEach(([b, n, d]) => nota(b * TEMPO, N[n], d * TEMPO, 0.26, 0.008, 0.7, [1, 0.25, 0.08, 0.04]));
    BAIXO.forEach(([b, n, d]) => nota(b * TEMPO, N[n], d * TEMPO, 0.14, 0.09, 0.2, [1, 0.18]));
    ACORDE.forEach(([b, n]) => nota(b * TEMPO, N[n], 4 * TEMPO, 0.045, 0.35, 0.2, [1]));
    BRILHOS.forEach(([b, n]) => nota(b * TEMPO, N[n], 0.4 * TEMPO, 0.075, 0.005, 0.8, [1, 0.1]));
    // fade final suave
    const fade = Math.round(0.6 * taxa);
    for (let i = 0; i < fade; i++) buf[buf.length - 1 - i] *= i / fade;
    return buf;
  }

  MM.musica = { BPM, TEMPO, DURACAO, MELODIA, sintetizar };
  if (typeof module !== 'undefined') module.exports = MM.musica;
})(typeof window !== 'undefined' ? window : globalThis);
