/* Mundinho Mágico: personagens em SVG.
 * Cada função devolve o desenho centrado em (0,0). A animação só muda os
 * parâmetros, então o personagem é sempre o mesmo em todas as cenas. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});

  const COR = {
    contorno: '#4A2C6D',
    lili: ['#FFF8C2', '#FFD93D', '#F5A623'],
    olho: ['#8FDBFF', '#2E8BE6', '#163E8C'],
    bochecha: '#FF7BA9',
    boca: '#8A2D55',
    lingua: '#FF8FA8',
    foguete: ['#B5FBF2', '#2FD1C5', '#13808F'],
    coral: ['#FFB0A0', '#FF6F6B', '#C9405A'],
    luna: ['#FFFDE6', '#FFEFA0', '#EBC766'],
    noite: ['#140F3D', '#2F2276', '#6B3FA0', '#C46BB0'],
  };

  const grad = (id, cores, cx = 0.36, cy = 0.3, r = 0.8) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">` +
    cores.map((c, i) => `<stop offset="${i / (cores.length - 1)}" stop-color="${c}"/>`).join('') +
    `</radialGradient>`;

  const halo = (id, cor) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${cor}" stop-opacity=".95"/>` +
    `<stop offset=".45" stop-color="${cor}" stop-opacity=".38"/>` +
    `<stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>`;

  const PLANETAS = [
    { id: 'mercurio', nome: 'Mercúrio', cores: ['#E6E1F0', '#A9A1BC', '#6E6688'], raio: 52,
      traco: 'Pequenino e cinza-lilás, com crateras', gesto: 'Pulinhos rápidos' },
    { id: 'venus', nome: 'Vênus', cores: ['#FFE9C7', '#FFB86B', '#D9743F'], raio: 70,
      traco: 'Cor de pêssego, com redemoinhos de nuvem', gesto: 'Rodopio suave' },
    { id: 'terra', nome: 'Terra', cores: ['#BDEBFF', '#3FA9F5', '#1D5FB8'], raio: 74,
      traco: 'Azul, com ilhas verdes e uma nuvenzinha', gesto: 'Balanço de abraço' },
    { id: 'marte', nome: 'Marte', cores: ['#FFC0A0', '#F4694B', '#B23A32'], raio: 60,
      traco: 'Vermelho, com um gorrinho de gelo', gesto: 'Batidinha no ritmo' },
    { id: 'jupiter', nome: 'Júpiter', cores: ['#FFF6E4', '#FFC681', '#DE8A46'], raio: 112,
      traco: 'O maior, com listras e uma mancha rosada', gesto: 'Gingado lento' },
    { id: 'saturno', nome: 'Saturno', cores: ['#FFF4BF', '#F2CB62', '#C28F34'], raio: 86,
      traco: 'Dourado, com um grande anel', gesto: 'Bambolê com o anel' },
    { id: 'urano', nome: 'Urano', cores: ['#E3FFFC', '#8EE6E4', '#43A6B5'], raio: 72,
      traco: 'Verde-água, com um anel em pé', gesto: 'Inclina para os lados' },
    { id: 'netuno', nome: 'Netuno', cores: ['#A9BCFF', '#5468E0', '#2C318F'], raio: 70,
      traco: 'Azul profundo, com ondas de vento', gesto: 'Onda, como no mar' },
  ];

  function defs() {
    return (
      grad('g-lili', COR.lili, 0.4, 0.32, 0.72) +
      grad('g-olho', COR.olho, 0.5, 0.75, 0.75) +
      grad('g-foguete', COR.foguete, 0.3, 0.25, 0.85) +
      grad('g-coral', COR.coral) +
      grad('g-luna', COR.luna, 0.3, 0.3, 0.85) +
      grad('g-chama', ['#FFFBE0', '#FFC94A', '#FF6F6B'], 0.5, 0.2, 0.8) +
      grad('g-janela', ['#FFFFFF', '#D9F6FF', '#9FD8F5']) +
      PLANETAS.map((p) => grad('g-' + p.id, p.cores) + `<clipPath id="c-${p.id}"><circle r="${p.raio}"/></clipPath>`).join('') +
      halo('h-ouro', '#FFE98A') +
      halo('h-branco', '#FFFFFF') +
      halo('h-rosa', '#FF9AD5') +
      halo('h-azul', '#7FD4FF')
    );
  }

  const n = (v) => Math.round(v * 100) / 100;

  /* Rosto padrão do Mundinho: o que dá a "cara de família". */
  function rosto(o = {}) {
    const {
      escala = 1, sep = 46, raioOlho = 27, piscar = 0, olharX = 0, olharY = 0,
      cantar = 0, sorriso = 1, feliz = 0, bochechas = 1, cilios = false, sono = 0,
      corPalpebra = '#FFD93D',
    } = o;
    const olho = (lado) => {
      const x = lado * sep;
      const ry = raioOlho * 1.18;
      let s = `<g transform="translate(${n(x)} 0)">`;
      const fechado = Math.max(piscar, feliz);
      if (fechado > 0.85) {
        const curva = feliz > 0.85 ? -raioOlho * 0.75 : raioOlho * 0.6;
        s += `<path d="M${-raioOlho * 0.9} 4 Q0 ${n(4 + curva)} ${raioOlho * 0.9} 4" fill="none" stroke="${COR.contorno}" stroke-width="8" stroke-linecap="round"/>`;
      } else {
        const ay = Math.max(0.12, 1 - fechado);
        s += `<g transform="scale(1 ${n(ay)})">` +
          `<ellipse rx="${raioOlho}" ry="${n(ry)}" fill="#fff" stroke="${COR.contorno}" stroke-width="4"/>` +
          `<g transform="translate(${n(olharX * 5)} ${n(3 + olharY * 5)})">` +
          `<ellipse rx="${n(raioOlho * 0.74)}" ry="${n(raioOlho * 0.86)}" fill="url(#g-olho)"/>` +
          `<ellipse rx="${n(raioOlho * 0.4)}" ry="${n(raioOlho * 0.48)}" fill="#12204F"/>` +
          `<circle cx="${n(-raioOlho * 0.26)}" cy="${n(-raioOlho * 0.34)}" r="${n(raioOlho * 0.27)}" fill="#fff"/>` +
          `<circle cx="${n(raioOlho * 0.28)}" cy="${n(raioOlho * 0.3)}" r="${n(raioOlho * 0.12)}" fill="#fff"/>` +
          `</g>`;
        if (sono > 0) {
          const h = -ry + 2 * ry * Math.min(sono, 0.8);
          const w = n(raioOlho * Math.sqrt(1 - (h / ry) ** 2));
          s += `<path d="M${-w} ${n(h)} A${raioOlho} ${n(ry)} 0 ${h > 0 ? 1 : 0} 1 ${w} ${n(h)} Q0 ${n(h + 9)} ${-w} ${n(h)}Z" fill="${corPalpebra}" stroke="${COR.contorno}" stroke-width="4" stroke-linejoin="round"/>`;
        }
        s += `</g>`;
        if (cilios) {
          s += `<path d="M${lado * raioOlho * 0.75} ${n(-ry * 0.7 * ay)} l${lado * 12} -9 M${lado * raioOlho * 0.98} ${n(-ry * 0.3 * ay)} l${lado * 14} -4" stroke="${COR.contorno}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        }
      }
      return s + `</g>`;
    };

    const yBoca = raioOlho * 1.45;
    let boca;
    if (cantar > 0.08) {
      const w = 22 - cantar * 4;
      const h = 8 + cantar * 26;
      boca = `<path d="M${-w} ${yBoca} Q0 ${yBoca - 5} ${w} ${yBoca} C${w} ${n(yBoca + h * 1.25)} ${-w} ${n(yBoca + h * 1.25)} ${-w} ${yBoca}Z" fill="${COR.boca}" stroke="${COR.contorno}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="0" cy="${n(yBoca + h * 0.66)}" rx="${n(w * 0.55)}" ry="${n(h * 0.2)}" fill="${COR.lingua}"/>`;
    } else {
      boca = `<path d="M-24 ${yBoca} Q0 ${n(yBoca + 24 * sorriso)} 24 ${yBoca}" fill="none" stroke="${COR.contorno}" stroke-width="7" stroke-linecap="round"/>`;
    }
    const boch = (lado) =>
      `<ellipse cx="${n(lado * (sep + raioOlho * 0.85))}" cy="${n(raioOlho * 1.3)}" rx="${n(raioOlho * 0.65)}" ry="${n(raioOlho * 0.42)}" fill="${COR.bochecha}" opacity="${n(0.62 * bochechas)}"/>`;
    return `<g transform="scale(${escala})">${boch(-1)}${boch(1)}${olho(-1)}${olho(1)}${boca}</g>`;
  }

  /* Contorno da estrela. As pontas laterais funcionam como bracinhos e as de
   * baixo como pezinhos: cada uma tem ângulo e comprimento próprios. */
  function caminhoEstrela(angulos, compr, rInterno) {
    const p = (ang, r) => [Math.sin(ang) * r, -Math.cos(ang) * r];
    const base = (i) => (i * 2 * Math.PI) / 5;
    const pts = [];
    for (let i = 0; i < 5; i++) {
      pts.push({ xy: p(base(i) + (angulos[i] || 0), compr[i]), arred: 0.3 });
      pts.push({ xy: p(base(i) + Math.PI / 5 + ((angulos[i] || 0) + (angulos[(i + 1) % 5] || 0)) * 0.2, rInterno), arred: 0.22 });
    }
    const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    let d = '';
    pts.forEach((v, i) => {
      const ant = pts[(i + 9) % 10].xy;
      const prox = pts[(i + 1) % 10].xy;
      const a = L(v.xy, ant, v.arred);
      const b = L(v.xy, prox, v.arred);
      d += (i ? 'L' : 'M') + `${n(a[0])} ${n(a[1])}Q${n(v.xy[0])} ${n(v.xy[1])} ${n(b[0])} ${n(b[1])}`;
    });
    return d + 'Z';
  }

  function lili(o = {}) {
    const { bracoE = 0, bracoD = 0, peE = 0, peD = 0, topo = 0, brilho = 0.5 } = o;
    // índices: 0 topo, 1 braço direito, 2 pé direito, 3 pé esquerdo, 4 braço esquerdo
    const angulos = [topo, -bracoD, -peD, peE, bracoE];
    const compr = [200, 196, 190, 190, 196];
    const d = caminhoEstrela(angulos, compr, 112);
    return (
      `<circle r="${n(250 + 150 * brilho)}" fill="url(#h-ouro)" opacity="${n(0.2 + 0.7 * brilho)}"/>` +
      `<path d="${d}" fill="url(#g-lili)" stroke="#E8911C" stroke-width="9" stroke-linejoin="round"/>` +
      `<path d="${d}" transform="scale(.86)" fill="none" stroke="#FFF6B0" stroke-width="7" opacity=".55"/>` +
      `<ellipse cx="-34" cy="-104" rx="17" ry="34" transform="rotate(32 -34 -104)" fill="#fff" opacity=".65"/>` +
      `<circle cx="-58" cy="-64" r="9" fill="#fff" opacity=".65"/>` +
      `<g transform="translate(0 -4)">${rosto({ sep: 42, raioOlho: 29, ...o })}</g>`
    );
  }

  function foguete(o = {}) {
    const { chama = 1, fase = 0, giroRosto = 0 } = o;
    const h = 90 * chama * (1 + 0.12 * Math.sin(fase * 9));
    const chamaSVG = chama > 0
      ? `<ellipse cy="${n(175 + h * 0.5)}" rx="90" ry="${n(h)}" fill="url(#h-ouro)"/>` +
        `<path d="M-46 160 C-52 ${n(190 + h * 0.4)} -10 ${n(180 + h)} 0 ${n(190 + h)} C10 ${n(180 + h)} 52 ${n(190 + h * 0.4)} 46 160Z" fill="url(#g-chama)"/>`
      : '';
    const aleta = (l) =>
      `<path d="M${l * 92} 40 C${l * 160} 60 ${l * 182} 130 ${l * 168} 188 C${l * 140} 160 ${l * 108} 152 ${l * 70} 150Z" fill="url(#g-coral)" stroke="#B63A55" stroke-width="7" stroke-linejoin="round"/>`;
    return (
      chamaSVG + aleta(-1) + aleta(1) +
      `<rect x="-56" y="140" width="112" height="36" rx="16" fill="#6A5A9E" stroke="${COR.contorno}" stroke-width="6"/>` +
      `<path d="M0 -205 C76 -172 116 -88 116 8 C116 98 86 150 56 152 L-56 152 C-86 150 -116 98 -116 8 C-116 -88 -76 -172 0 -205Z" fill="url(#g-foguete)" stroke="#12707F" stroke-width="8"/>` +
      `<path d="M0 -205 C40 -188 68 -158 86 -120 Q0 -96 -86 -120 C-68 -158 -40 -188 0 -205Z" fill="url(#g-coral)" stroke="#B63A55" stroke-width="7" stroke-linejoin="round"/>` +
      `<ellipse cy="-8" rx="92" ry="86" fill="url(#g-janela)" stroke="#FFD93D" stroke-width="13"/>` +
      `<g transform="rotate(${giroRosto} 0 -8) translate(0 -20)">${rosto({ sep: 33, raioOlho: 22, corPalpebra: '#9FD8F5', ...o })}</g>` +
      `<ellipse cx="-80" cy="-42" rx="10" ry="38" transform="rotate(22 -80 -42)" fill="#fff" opacity=".6"/>` +
      `<circle cx="0" cy="112" r="14" fill="#FFD93D" stroke="#12707F" stroke-width="5"/>`
    );
  }

  function braco(ox, oy, mx, my, cor, borda, w = 24) {
    const d = `M${n(ox)} ${n(oy)} Q${n((ox + mx) / 2)} ${n((oy + my) / 2 + 14)} ${n(mx)} ${n(my)}`;
    return `<path d="${d}" fill="none" stroke="${borda}" stroke-width="${w + 10}" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  function luna(o = {}) {
    const { brilho = 0.5, touca = 0, esfregar = 0, espreguicar = 0 } = o;
    const mao = (rx, ry, ex, ey, sx, sy, vai) =>
      [rx + (ex - rx) * esfregar + (sx - rx) * espreguicar + vai, ry + (ey - ry) * esfregar + (sy - ry) * espreguicar];
    const vai = Math.sin((o.fase || 0) * 7) * 9 * esfregar;
    const me = mao(-200, 70, -148, -14, -240, -110, vai);
    const md = mao(-40, 72, -66, -22, 20, -80, -vai);
    const bracos = braco(-160, 40, me[0], me[1], '#FFEFA0', '#D5AB45') + braco(-62, 46, md[0], md[1], '#FFEFA0', '#D5AB45');
    const toucaSVG = touca > 0
      ? `<g opacity="${n(touca)}"><path d="M-70 -152 C-30 -236 92 -232 132 -96 C96 -140 60 -156 44 -140Z" fill="#8E7CE8" stroke="#55449E" stroke-width="7" stroke-linejoin="round"/>` +
        `<circle cx="134" cy="-90" r="24" fill="#fff" stroke="#55449E" stroke-width="6"/>` +
        `<path d="M-78 -148 Q-6 -176 50 -136" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round"/></g>`
      : '';
    return (
      `<circle r="${n(270 + 90 * brilho)}" fill="url(#h-ouro)" opacity="${n(0.25 + 0.4 * brilho)}"/>` +
      `<path d="M70 -172 C-62 -212 -190 -110 -184 14 C-178 138 -60 212 66 184 C110 174 146 152 166 124 C160 112 140 118 112 120 C20 126 -34 70 -38 0 C-42 -72 2 -122 66 -138 C96 -146 96 -164 70 -172Z" fill="url(#g-luna)" stroke="#D5AB45" stroke-width="8" stroke-linejoin="round"/>` +
      `<circle cx="-118" cy="82" r="15" fill="#EBC766" opacity=".55"/><circle cx="-30" cy="160" r="10" fill="#EBC766" opacity=".55"/>` +
      `<g transform="translate(-106 -30) rotate(-6)">${rosto({ sep: 34, raioOlho: 21, cilios: true, corPalpebra: '#FFEFA0', ...o })}</g>` +
      toucaSVG + bracos
    );
  }

  function detalhes(id, r) {
    const elipse = (x, y, rx, ry, cor, op = 1) =>
      `<ellipse cx="${n(x * r)}" cy="${n(y * r)}" rx="${n(rx * r)}" ry="${n(ry * r)}" fill="${cor}" opacity="${op}"/>`;
    const linha = (d, cor, w, op = 1) =>
      `<path d="${d}" transform="scale(${r / 100})" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
    switch (id) {
      case 'mercurio': return elipse(-0.55, -0.45, 0.17, 0.15, '#857D9F', 0.7) + elipse(0.6, 0.35, 0.13, 0.12, '#857D9F', 0.7) + elipse(-0.3, 0.7, 0.1, 0.08, '#857D9F', 0.7);
      case 'venus': return linha('M-86 -42 Q-40 -84 10 -62 T80 -52', '#FFF2D8', 14, 0.8) + linha('M-80 58 Q-30 84 20 68 T84 50', '#FFF2D8', 11, 0.7);
      case 'terra': return `<g transform="scale(${r / 100})" fill="#5FCB6A"><path d="M-92 -30 C-70 -78 -30 -92 2 -80 C-8 -58 -40 -66 -44 -44 C-50 -22 -76 -36 -92 -30Z"/><path d="M28 62 C52 40 88 30 92 24 C88 60 62 84 34 90 C42 76 20 74 28 62Z"/></g>` + elipse(0.5, -0.62, 0.26, 0.11, '#fff', 0.9) + elipse(0.66, -0.56, 0.18, 0.09, '#fff', 0.9);
      case 'marte': return `<path d="M${-0.58 * r} ${-0.8 * r} Q0 ${-1.22 * r} ${0.58 * r} ${-0.8 * r} Q${0.3 * r} ${-0.62 * r} 0 ${-0.74 * r} Q${-0.3 * r} ${-0.6 * r} ${-0.58 * r} ${-0.8 * r}Z" fill="#fff"/>` + elipse(0.62, 0.46, 0.14, 0.11, '#B23A32', 0.6);
      case 'jupiter': return linha('M-82 -54 Q0 -34 82 -54', '#EC9A52', 16, 0.85) + linha('M-92 -76 Q0 -60 92 -76', '#FFF4E4', 9, 0.9) + linha('M-92 62 Q0 86 92 62', '#EC9A52', 18, 0.85) + elipse(0.52, 0.5, 0.17, 0.11, '#E8707A', 0.9);
      case 'saturno': return linha('M-84 -52 Q0 -34 84 -52', '#D9A848', 14, 0.7) + linha('M-92 -28 Q0 -12 92 -28', '#FFF1BA', 8, 0.7);
      case 'urano': return linha('M-70 -62 Q0 -76 70 -62', '#fff', 10, 0.6);
      case 'netuno': return linha('M-84 -48 q22 -20 44 0 t44 0 t44 0 t34 -4', '#C5D2FF', 9, 0.75) + linha('M-70 70 q20 -16 40 0 t40 0 t40 0', '#C5D2FF', 8, 0.6);
      default: return '';
    }
  }

  function planeta(id, o = {}) {
    const p = PLANETAS.find((x) => x.id === id);
    const r = p.raio;
    let atras = '', frente = '';
    // o anel da frente passa abaixo da boca para nunca cobrir o rosto
    if (id === 'saturno') {
      atras += `<g transform="translate(0 ${r * 0.3}) rotate(-8)"><path d="M${-r * 1.65} 0 A${r * 1.65} ${r * 0.52} 0 0 1 ${r * 1.65} 0" fill="none" stroke="#FFB3C9" stroke-width="${r * 0.2}"/></g>`;
      frente += `<g transform="translate(0 ${r * 0.3}) rotate(-8)"><path d="M${-r * 1.65} 0 A${r * 1.65} ${r * 0.52} 0 0 0 ${r * 1.65} 0" fill="none" stroke="#FFB3C9" stroke-width="${r * 0.2}" stroke-linecap="round"/></g>`;
    }
    if (id === 'urano') {
      const meia = (s) => `<g transform="rotate(20)"><path d="M0 ${-r * 1.4} A${r * 0.95} ${r * 1.4} 0 0 ${s} 0 ${r * 1.4}" fill="none" stroke="#D6FFFA" stroke-width="7" stroke-linecap="round"/></g>`;
      atras += meia(1);
      frente += meia(0);
    }
    if (id === 'venus' || id === 'terra') {
      const { bracoE = 0, bracoD = 0 } = o;
      const lado = (l, a) => braco(l * r * 0.9, r * 0.2, l * r * (1.34 - 0.1 * a), r * (0.45 - 0.85 * a), p.cores[1], p.cores[2], r * 0.17);
      atras += lado(-1, bracoE) + lado(1, bracoD);
    }
    return (
      atras +
      `<circle r="${r}" fill="url(#g-${id})"/>` +
      `<g clip-path="url(#c-${id})">${detalhes(id, r)}</g>` +
      `<circle r="${r}" fill="none" stroke="${p.cores[2]}" stroke-width="6"/>` +
      `<ellipse cx="${-r * 0.55}" cy="${-r * 0.52}" rx="${r * 0.13}" ry="${r * 0.22}" transform="rotate(40 ${-r * 0.55} ${-r * 0.52})" fill="#fff" opacity=".6"/>` +
      `<g transform="translate(0 ${n(-r * 0.12)})">${rosto({ escala: n(r / 125), sep: 40, raioOlho: 24, corPalpebra: p.cores[1], ...o })}</g>` +
      frente
    );
  }

  Object.assign(MM, { COR, PLANETAS, defs, rosto, caminhoEstrela, braco, lili, foguete, luna, planeta });
})(typeof window !== 'undefined' ? window : globalThis);
