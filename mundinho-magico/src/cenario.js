/* Céu mágico em camadas. Tudo é calculado a partir do tempo t (segundos),
 * sem sorteio a cada quadro, para o vídeo exportado sair igual à prévia. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});

  function sorteio(semente) {
    let s = semente >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let x = Math.imul(s ^ (s >>> 15), 1 | s);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  const faisca = (r) =>
    `M0 ${-r} Q${r * 0.16} ${-r * 0.16} ${r} 0 Q${r * 0.16} ${r * 0.16} 0 ${r} Q${-r * 0.16} ${r * 0.16} ${-r} 0 Q${-r * 0.16} ${-r * 0.16} 0 ${-r}Z`;

  function nuvem(x, y, e, cor, op = 1) {
    return `<g transform="translate(${x} ${y}) scale(${e})" fill="${cor}" opacity="${op}">` +
      `<circle cx="-150" cy="20" r="80"/><circle cx="-60" cy="-30" r="110"/><circle cx="60" cy="-10" r="95"/><circle cx="155" cy="30" r="72"/><rect x="-220" y="20" width="440" height="90" rx="45"/></g>`;
  }

  /* tema: 'noite' (padrão), 'viagem', 'sono', 'danca' */
  const TEMAS = {
    noite: { ceu: ['#140F3D', '#2F2276', '#6B3FA0', '#C46BB0'], nuvens: ['#8E62C4', '#B983DA', '#E3B5EE'] },
    viagem: { ceu: ['#0B1C4A', '#163E86', '#2476B5', '#6FD0D6'], nuvens: ['#4FA8C9', '#8AD3DF', '#CFF3F1'] },
    rosa: { ceu: ['#3B3B8F', '#7568C4', '#BA9BE2', '#FFC2D9'], nuvens: ['#93BCF2', '#C4AEF0', '#FFC4DC'] },
    sono: { ceu: ['#0A0A2A', '#181A52', '#2D2F78', '#59509C'], nuvens: ['#3F3C85', '#5C56A6', '#8E85CC'] },
    danca: { ceu: ['#2A0F52', '#5B1F86', '#A8399A', '#FF8FA3'], nuvens: ['#C85AAE', '#F08CC0', '#FFC7DD'] },
  };

  function cenario(t, tema = 'noite', op = {}) {
    const { planetas = true, chao = true } = op;
    const T = TEMAS[tema];
    const acaso = sorteio(7);
    let s = `<linearGradient id="ceu-${tema}" x1="0" y1="0" x2="0" y2="1">` +
      T.ceu.map((c, i) => `<stop offset="${[0, 0.4, 0.74, 1][i]}" stop-color="${c}"/>`).join('') +
      `</linearGradient><rect width="1920" height="1080" fill="url(#ceu-${tema})"/>`;

    // nebulosas
    s += `<ellipse cx="${360 + Math.sin(t * 0.12) * 20}" cy="300" rx="620" ry="340" fill="url(#h-rosa)" opacity=".2"/>` +
      `<ellipse cx="${1560 - Math.sin(t * 0.1) * 24}" cy="520" rx="660" ry="420" fill="url(#h-azul)" opacity=".2"/>`;

    // estrelinhas do fundo (brilho bem lento, sem piscar forte)
    for (let i = 0; i < 130; i++) {
      const x = acaso() * 1920, y = acaso() * 860, r = 1.5 + acaso() * 3, f = acaso() * 6.28;
      const op = 0.45 + 0.35 * Math.sin(t * (0.7 + acaso()) + f);
      s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${op.toFixed(2)}"/>`;
    }
    const grandes = [[180, 150, 26], [470, 90, 17], [1500, 130, 30], [1780, 340, 20], [130, 520, 18], [1330, 620, 15], [640, 230, 13], [1240, 190, 19]];
    grandes.forEach(([x, y, r], i) => {
      const e = 0.85 + 0.15 * Math.sin(t * 1.3 + i * 1.7);
      s += `<g transform="translate(${x} ${y}) scale(${e.toFixed(3)}) rotate(${(Math.sin(t * 0.5 + i) * 8).toFixed(1)})"><circle r="${r * 2.4}" fill="url(#h-branco)" opacity=".35"/><path d="${faisca(r)}" fill="#FFF6C9"/></g>`;
    });

    // planetas distantes (decoração, sem rosto, para não competir com o personagem)
    const bola = (x, y, r, g, anel) =>
      `<g transform="translate(${x} ${(y + Math.sin(t * 0.6 + x) * 7).toFixed(1)})" opacity=".8"><circle r="${r}" fill="url(#g-${g})"/>` +
      (anel ? `<ellipse rx="${r * 1.7}" ry="${r * 0.4}" transform="rotate(-18)" fill="none" stroke="#FFD1E3" stroke-width="7"/>` : '') + `</g>`;
    if (planetas && tema !== 'danca') s += bola(300, 330, 46, 'urano', false) + bola(1650, 210, 58, 'venus', true) + bola(1745, 640, 28, 'netuno', false);

    // chão de nuvens em duas profundidades
    if (!chao) return s;
    const d1 = Math.sin(t * 0.25) * 24, d2 = Math.sin(t * 0.35 + 2) * 34;
    s += nuvem(160 + d1, 1010, 1.25, T.nuvens[0], 0.8) + nuvem(760 + d1, 1075, 1.1, T.nuvens[0], 0.8) +
      nuvem(1400 + d1, 1050, 1.2, T.nuvens[0], 0.8) + nuvem(1860 + d1, 990, 1.3, T.nuvens[0], 0.8);
    s += nuvem(60 + d2, 1110, 1.15, T.nuvens[1]) + nuvem(520 + d2, 1150, 1.0, T.nuvens[2], 0.9) +
      nuvem(1080 + d2, 1145, 1.15, T.nuvens[1]) + nuvem(1700 + d2, 1120, 1.2, T.nuvens[2], 0.9);
    return s;
  }

  Object.assign(MM, { cenario, faisca, nuvem, sorteio, TEMAS });
})(typeof window !== 'undefined' ? window : globalThis);
