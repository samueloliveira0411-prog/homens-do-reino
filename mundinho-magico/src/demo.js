/* Demonstração de 10 s: "Lili quer brilhar".
 * MM.desenharDemo(t) devolve o quadro inteiro no instante t. */
(function (raiz) {
  'use strict';
  const MM = raiz.MM;
  const { TEMPO, DURACAO, MELODIA } = MM.musica;

  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fase = (t, a, b) => lim((t - a) / (b - a));
  const suave = (x) => x * x * (3 - 2 * x);
  const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
  const misturar = (a, b, x) => a + (b - a) * x;
  const sino = (t, c, l) => Math.exp(-(((t - c) / l) ** 2));

  // boca abre a cada nota da melodia
  function canto(t) {
    let v = 0;
    for (const [b, , d] of MELODIA) {
      const a = b * TEMPO, fim = a + d * TEMPO * 0.82;
      if (t >= a && t < fim) v = Math.max(v, Math.sin(Math.PI * fase(t, a, fim)) ** 0.6);
    }
    return v;
  }

  function faiscas(t, cx, cy) {
    const acaso = MM.sorteio(42);
    let s = '';
    // explosão calma de estrelinhas quando a Lili brilha (compasso 4)
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * 6.283 + acaso() * 0.3;
      const alc = 280 + acaso() * 340;
      const atraso = acaso() * 0.5;
      const tam = 12 + acaso() * 20;
      const x = fase(t, 7.5 + atraso, 9.6 + atraso * 0.6);
      if (x <= 0) continue;
      const r = alc * (1 - (1 - x) ** 3);
      const op = Math.min(1, x * 5) * (1 - 0.75 * x);
      const cor = ['#FFF6B0', '#FFFFFF', '#FFB7DD', '#A9E8FF'][i % 4];
      s += `<path d="${MM.faisca(tam)}" transform="translate(${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r * 0.78 + 50 * x * x).toFixed(1)}) rotate(${(x * 90).toFixed(0)})" fill="${cor}" opacity="${op.toFixed(2)}"/>`;
    }
    return s;
  }

  function cadente(t) {
    const x = fase(t, 3.1, 4.9);
    if (x <= 0 || x >= 1) return '';
    const px = misturar(1720, 1120, x), py = misturar(70, 300, x ** 1.2);
    const op = Math.sin(Math.PI * x);
    return `<g transform="translate(${px} ${py})" opacity="${op.toFixed(2)}"><path d="M0 0 L190 -74" stroke="#FFF6B0" stroke-width="10" stroke-linecap="round" opacity=".45"/><path d="${MM.faisca(30)}" fill="#fff"/></g>`;
  }

  function estadoLili(t) {
    const batida = t / TEMPO;
    const pulso = Math.abs(Math.sin(Math.PI * batida)); // quica no ritmo
    const balanco = Math.sin((Math.PI * batida) / 2);   // vai e volta a cada 2 batidas
    const entrada = suave(fase(t, 0.2, 2.3));
    const acordar = suave(fase(t, 1.2, 2.2));
    const danca = suave(fase(t, 2.3, 3.0));

    const aperto = sino(t, 7.15, 0.24);          // encolhe antes de brilhar
    const salto = Math.sin(Math.PI * fase(t, 7.35, 8.75)); // pulo
    const brilhar = mola(fase(t, 7.4, 8.8));

    const x = 960 + balanco * 46 * danca * (1 - 0.6 * brilhar);
    const y = misturar(1330, 555, entrada) + 75 * suave(fase(t, 7.4, 8.4)) + Math.sin(t * 2.1) * 10 - pulso * 22 * danca - salto * 110;
    const giro = balanco * 6 * danca + Math.sin(t * 1.4) * 2;
    const estica = 1 + pulso * 0.025 * danca - aperto * 0.12 + salto * 0.06;

    // piscadas
    const piscar = Math.min(1, sino(t, 3.55, 0.07) * 1.2 + sino(t, 5.9, 0.07) * 1.2);
    const piscadela = sino(t, 9.3, 0.16);
    const aceno = fase(t, 3.4, 3.8) * (1 - fase(t, 4.6, 5.0));
    const desejo = fase(t, 5.0, 5.6) * (1 - fase(t, 6.9, 7.3)); // olha para o alto, sonhando
    const alegria = fase(t, 7.6, 7.85) * (1 - fase(t, 8.75, 9.0));

    return {
      x, y, giro, estica,
      pose: {
        brilho: lim(0.18 + 0.1 * entrada + 0.08 * pulso * danca - 0.15 * aperto + 0.7 * brilhar, 0, 1),
        bracoD: aceno * (0.34 + 0.2 * Math.sin(t * 11)) + 0.08 * balanco + brilhar * 0.3,
        bracoE: -0.08 * balanco + brilhar * 0.3 - aperto * 0.18,
        peE: Math.sin(Math.PI * batida) * 0.09 * danca,
        peD: -Math.sin(Math.PI * batida) * 0.09 * danca,
        topo: Math.sin(t * 2.1 - 0.8) * 0.05 + balanco * 0.04,
        sono: 0.75 * (1 - acordar),
        piscar: Math.max(piscar, piscadela * 0.3),
        feliz: alegria,
        olharX: balanco * 0.35 * danca * (1 - desejo),
        olharY: -desejo,
        cantar: canto(t) * acordar,
      },
    };
  }

  function titulo(t) {
    const palavras = [['Mundinho', 8.05, 170], ['Mágico', 8.55, 298]];
    return palavras.map(([txt, ini, y]) => {
      const x = fase(t, ini, ini + 0.9);
      if (x <= 0) return '';
      const e = 0.5 + 0.5 * mola(x);
      return `<g transform="translate(960 ${y}) scale(${e.toFixed(3)})" opacity="${lim(x * 3).toFixed(2)}">` +
        `<text text-anchor="middle" font-family="Fredoka, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="136" stroke="#4A2C6D" stroke-width="22" stroke-linejoin="round" paint-order="stroke" fill="${txt === 'Mágico' ? '#FFD93D' : '#FFFFFF'}">${txt}</text></g>`;
    }).join('');
  }

  function desenharDemo(t) {
    t = lim(t, 0, DURACAO);
    const L = estadoLili(t);
    const zoom = 1 + 0.045 * suave(fase(t, 0, DURACAO)); // câmera se aproxima bem devagar
    const eL = 1.12;
    const abertura = 1 - fase(t, 0, 0.8);
    const sombra = lim(1 - (750 - L.y) / 700, 0.15, 1);

    // rastro de pozinho enquanto ela sobe
    let rastro = '';
    for (let i = 1; i <= 14; i++) {
      const ta = t - i * 0.09;
      if (ta < 0.2 || ta > 2.3) continue;
      const P = estadoLili(ta);
      rastro += `<path d="${MM.faisca(26 - i)}" transform="translate(${(P.x + Math.sin(i * 2.3) * 90).toFixed(1)} ${(P.y + 160 + i * 6).toFixed(1)})" fill="#FFF6B0" opacity="${(0.9 - i * 0.06).toFixed(2)}"/>`;
    }

    return (
      `<g transform="translate(960 540) scale(${zoom.toFixed(4)}) translate(-960 -540)">` +
      MM.cenario(t, 'noite') + cadente(t) +
      `<ellipse cx="${L.x}" cy="985" rx="${(230 * sombra).toFixed(0)}" ry="${(34 * sombra).toFixed(0)}" fill="#2A1660" opacity="${(0.28 * sombra).toFixed(2)}"/>` +
      `<circle cx="${L.x}" cy="${L.y}" r="760" fill="url(#h-ouro)" opacity="${(0.34 * suave(fase(t, 7.4, 8.6))).toFixed(2)}"/>` +
      rastro +
      `<g transform="translate(${L.x.toFixed(1)} ${L.y.toFixed(1)}) rotate(${L.giro.toFixed(2)}) scale(${(eL / Math.sqrt(L.estica)).toFixed(4)} ${(eL * L.estica).toFixed(4)})">${MM.lili(L.pose)}</g>` +
      faiscas(t, L.x, L.y) +
      `</g>` + titulo(t) +
      `<rect width="1920" height="1080" fill="#0B0826" opacity="${abertura.toFixed(2)}"/>`
    );
  }

  MM.desenharDemo = desenharDemo;
})(window);
