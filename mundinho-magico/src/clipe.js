/* O clipe: 16 cenas na ordem da letra. MM.desenharClipe(t) devolve o quadro
 * inteiro no instante t, sem texto na tela. */
(function (raiz) {
  'use strict';
  const MM = raiz.MM;
  const { TEMPO, DURACAO } = MM.musica;
  const TAU = Math.PI * 2;

  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fase = (t, a, b) => lim((t - a) / (b - a));
  const suave = (x) => x * x * (3 - 2 * x);
  const ir = (t, a, b) => suave(fase(t, a, b));
  const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
  const mix = (a, b, x) => a + (b - a) * x;
  const sino = (t, c, l) => Math.exp(-(((t - c) / l) ** 2));
  const f = (v) => v.toFixed(2);

  /* ---------- ritmo e voz ---------- */
  const pulso = (t) => Math.abs(Math.sin((Math.PI * t) / TEMPO));           // quica a cada batida
  const vaivem = (t, atraso = 0) => Math.sin((Math.PI * t) / TEMPO / 2 + atraso); // balanço de 2 batidas
  const piscar = (t, d = 0) => sino((t + d) % 4.3, 3.9, 0.09);
  let boca = 0; // definida a cada quadro pela letra sincronizada
  const canto = () => boca;

  /* ---------- peças ---------- */
  const em = (x, y, e, conteudo, giro = 0, ey = e) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(giro)}) scale(${e.toFixed(4)} ${ey.toFixed(4)})">${conteudo}</g>`;
  const camera = (z, conteudo, cx = 960, cy = 540) =>
    `<g transform="translate(${cx} ${cy}) scale(${z.toFixed(4)}) translate(${-cx} ${-cy})">${conteudo}</g>`;

  function lili(t, x, y, e, o = {}) {
    const d = o.danca === undefined ? 1 : o.danca;
    const b = vaivem(t);
    const estica = 1 + pulso(t) * 0.025 * d;
    const pose = {
      brilho: 0.45, cantar: canto(t), olharX: b * 0.3 * d,
      bracoD: 0.12 * b * d, bracoE: -0.12 * b * d,
      peE: Math.sin((Math.PI * t) / TEMPO) * 0.08 * d, peD: -Math.sin((Math.PI * t) / TEMPO) * 0.08 * d,
      topo: Math.sin(t * 2.1) * 0.05, piscar: piscar(t), ...o,
    };
    return em(x + b * 18 * d, y + Math.sin(t * 2.1) * 10 - pulso(t) * 16 * d, e / Math.sqrt(estica), MM.lili(pose), (o.giro || 0) + b * 5 * d, e * estica);
  }
  const acenar = (t) => 0.34 + 0.2 * Math.sin(t * 9);

  function planeta(t, id, x, y, e, o = {}) {
    const i = MM.PLANETAS.findIndex((p) => p.id === id);
    const b = vaivem(t, i * 0.8);
    const pose = { cantar: canto(t) * 0.8, piscar: piscar(t, i * 0.7), olharX: b * 0.3, bracoE: 0.25 + 0.25 * b, bracoD: 0.25 - 0.25 * b, ...o };
    return em(x, y - (o.semPulo ? 0 : pulso(t + i * 0.09) * 14), e, MM.planeta(id, pose), (o.giro || 0) + b * 7);
  }

  const CORES_MINI = [['#FFC2DC', '#FF6FA8'], ['#BDE8FF', '#4FB2F0'], ['#C9F7C4', '#5CCB6A'], ['#E2CCFF', '#9C77E8'], ['#FFD2A8', '#FF8F4D']];
  function mini(t, i, x, y, e, brilho = 0.6, rosto = true) {
    const [clara, forte] = CORES_MINI[i % 5];
    const d = MM.caminhoEstrela([0, 0, 0, 0, 0], [100, 100, 100, 100, 100], 56);
    return em(x, y + Math.sin(t * 2 + i) * 12, e,
      `<circle r="${f(150 + 70 * brilho)}" fill="url(#h-branco)" opacity="${f(0.15 + 0.5 * brilho)}"/>` +
      `<path d="${d}" fill="${clara}" stroke="${forte}" stroke-width="10" stroke-linejoin="round"/>` +
      (rosto ? MM.rosto({ escala: 0.62, sep: 34, raioOlho: 22, piscar: piscar(t, i), cantar: canto(t) * 0.7 }) : ''),
      vaivem(t, i) * 9);
  }

  function sol(t, x, y, e, aceno) {
    let raios = '';
    for (let i = 0; i < 12; i++) raios += `<ellipse cy="-245" rx="34" ry="62" fill="#FFB23E" transform="rotate(${f(i * 30 + t * 6)})"/>`;
    return em(x, y, e,
      `<circle r="420" fill="url(#h-ouro)" opacity=".7"/>${raios}` +
      MM.braco(-180, 60, -270, 90, '#FFC94A', '#E8911C', 34) +
      MM.braco(180, 40, 265 + 20 * Math.sin(t * 6) * aceno, 60 - 160 * aceno, '#FFC94A', '#E8911C', 34) +
      `<circle r="200" fill="url(#g-lili)" stroke="#F09A1E" stroke-width="10"/>` +
      MM.rosto({ escala: 1.5, sep: 46, raioOlho: 26, cantar: canto(t) * 0.7, piscar: piscar(t, 2) }));
  }

  function foguete(t, x, y, e, giro = 0, chama = 1) {
    return em(x, y, e, MM.foguete({ fase: t, chama, giroRosto: -giro * 0.6, cantar: canto(t) * 0.8, piscar: piscar(t, 1.3) }), giro);
  }

  function faiscas(t, inicio, cx, cy, alcance = 420, dur = 2.4) {
    const x = fase(t, inicio, inicio + dur);
    if (x <= 0 || x >= 1) return '';
    const acaso = MM.sorteio(Math.round(inicio * 10));
    let s = '';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + acaso() * 0.3, r = alcance * (0.45 + 0.55 * acaso()) * (1 - (1 - x) ** 3);
      s += `<path d="${MM.faisca(12 + acaso() * 18)}" transform="translate(${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r * 0.8)})" fill="${['#FFF6B0', '#fff', '#FFB7DD', '#A9E8FF'][i % 4]}" opacity="${f(Math.min(1, x * 5) * (1 - x))}"/>`;
    }
    return s;
  }

  // pontinhos de luz orbitando (usado quando a Lili aprende a brilhar)
  function orbita(t, cx, cy, forca) {
    let s = '';
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU + t * 0.7, r = 250 + 30 * Math.sin(t * 2 + i);
      s += `<path d="${MM.faisca(14 + (i % 3) * 6)}" transform="translate(${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r * 0.85)})" fill="#FFF6B0" opacity="${f(forca * (0.6 + 0.4 * Math.sin(t * 3 + i * 2)))}"/>`;
    }
    return s;
  }

  const luaNaNuvem = (t, x, y, e, o, coberta = 0, giro = -8) =>
    MM.nuvem(x - 20, y + 210 * e, e, '#9E93DA') +
    em(x, y + Math.sin(t * 1.2) * 8, e, MM.luna({ fase: t, piscar: piscar(t, 0.8) * 0.6, cantar: 0, ...o }), giro + Math.sin(t * 0.9) * 3) +
    (coberta > 0 ? MM.nuvem(x - 60 * e, y + mix(600, 235, coberta) * e, e * 0.95, '#C3B6F2') : '');

  function plataforma(contagem) {
    let luzes = '';
    for (let i = 0; i < 5; i++) luzes += `<circle cx="${-160 + i * 80}" cy="34" r="17" fill="${i < contagem ? '#8E7CE8' : '#FFF6B0'}" stroke="#4A2C6D" stroke-width="5"/>`;
    return `<rect x="-90" y="60" width="180" height="120" fill="#7A6BC4"/>${MM.nuvem(0, 170, 0.85, '#CFF3F1')}<rect x="-230" y="0" width="460" height="68" rx="30" fill="#FF8FA3" stroke="#B63A55" stroke-width="8"/>${luzes}`;
  }

  /* ---------- as 16 cenas: [início, desenho(lt = tempo na cena, t)] ---------- */
  const CENAS = [
    // 1. O universo mágico
    [0, (l, t) => {
      const chega = ir(l, 0.5, 4.5), aceno = fase(l, 4.8, 5.3) * (1 - fase(l, 12, 12.6));
      return camera(1.06 - 0.06 * ir(l, 0, 15),
        MM.cenario(t, 'noite', { planetas: false }) +
        em(1580, 300, 0.62, MM.luna({ piscar: piscar(t), brilho: 0.5 }), Math.sin(t) * 4) +
        planeta(t, 'terra', 320, 330, 1) + planeta(t, 'saturno', 390, 700, 0.85) + planeta(t, 'venus', 1580, 720, 0.95) +
        lili(t, 960, mix(1360, 570, chega), 1.15, { bracoD: aceno * acenar(t), danca: chega })) +
        faiscas(t, 4.5, 960, 560);
    }],
    // 2. A estrelinha
    [15, (l, t) => {
      const olha = Math.sin(l * 0.9);
      let outras = '';
      [[300, 260, 0.62], [620, 170, 0.45], [1380, 200, 0.55], [1650, 420, 0.65], [250, 610, 0.45]].forEach(([x, y, e], i) => {
        outras += mini(t, i, x, y, e, 0.7 + 0.3 * Math.sin(t * 2 + i * 1.6), false);
      });
      const curiosa = ir(l, 6, 7.5);
      return MM.cenario(t, 'rosa', { planetas: false }) + outras +
        lili(t, 960, 600, 1.1, { brilho: 0.04, danca: 0.35, olharX: olha * (1 - curiosa * 0.7), olharY: mix(-0.7, 0.9, curiosa), sorriso: mix(0.8, 0.25, curiosa), bracoD: curiosa * -0.15, bracoE: curiosa * -0.15, giro: olha * 6 });
    }],
    // 3. Lili aprende a brilhar
    [27, (l, t) => {
      const esforco = sino(l, 1.2, 0.5) + sino(l, 3.2, 0.5);
      const brilho = 0.05 + 0.22 * ir(l, 1, 2) + 0.28 * ir(l, 3, 4) + 0.45 * ir(l, 5, 6.2);
      const rodopio = ir(l, 6, 8.2);
      return camera(1 + 0.08 * ir(l, 0, 9),
        MM.cenario(t, 'rosa', { planetas: false }) +
        `<circle cx="960" cy="560" r="760" fill="url(#h-ouro)" opacity="${f(0.4 * ir(l, 5, 6.5))}"/>` +
        orbita(t, 960, 560, ir(l, 1.2, 5)) +
        em(960, 570 - 70 * Math.sin(Math.PI * rodopio), 1.2,
          MM.lili({ brilho, bracoD: esforco * 0.45 + rodopio * 0.3, bracoE: esforco * 0.45 + rodopio * 0.3, feliz: l > 5.6 ? 1 : 0, piscar: Math.min(1, esforco), cantar: canto(t) }),
          360 * rodopio)) + faiscas(t, 32.6, 960, 560, 620);
    }],
    // 4. Pisca, pisca
    [36, (l, t) => {
      let cinco = '';
      [[420, 700], [520, 300], [960, 170], [1400, 300], [1500, 700]].forEach(([x, y], i) => {
        const x0 = mola(fase(l, 0.4 + i * 0.5, 1.6 + i * 0.5));
        const vez = sino((l / (TEMPO * 1.5)) % 5, i + 0.5, 0.5);
        if (x0 > 0) cinco += mini(t, i, x, y, 0.72 * x0 * (1 + 0.1 * vez), 0.25 + 0.75 * vez);
      });
      return MM.cenario(t, 'noite') + cinco +
        lili(t, 960, 610, 1.05, { brilho: 0.7 + 0.2 * pulso(t), bracoD: 0.3 + 0.18 * vaivem(t), bracoE: 0.3 - 0.18 * vaivem(t) });
    }],
    // 5. Vamos explorar o universo (refrão)
    [48, (l, t) => {
      let mundos = '';
      MM.PLANETAS.forEach((p, i) => {
        const x = 2150 + i * 520 - l * 270;
        if (x < -250 || x > 2200) return;
        const perto = sino(x, 960, 420);
        mundos += planeta(t, p.id, x, i % 2 ? 800 : 290, 1.35, { feliz: perto > 0.6 ? 1 : 0, bracoE: 0.4 + 0.4 * Math.sin(t * 8) * perto, giro: Math.sin(t * 6) * 10 * perto });
      });
      // as estrelinhas chegam para dançar quando os planetas vão embora
      let estrelinhas = '';
      [[330, 290], [620, 180], [1220, 200], [1560, 380], [1420, 740]].forEach(([x, y], i) => {
        const chega = mola(fase(l, 19 + i * 0.3, 20.4 + i * 0.3));
        if (chega > 0) estrelinhas += mini(t, i, x + vaivem(t, i) * 40, y - pulso(t + i * 0.1) * 30, 0.62 * chega);
      });
      return MM.cenario(t, 'viagem', { planetas: false, chao: false }) + mundos + estrelinhas +
        lili(t, 820 + Math.sin(l * 0.5) * 190, 545 + Math.sin(l * 0.9) * 90, 0.88, { giro: 10 + Math.sin(l * 0.9) * 8, bracoD: 0.35, bracoE: -0.1, brilho: 0.6 });
    }],
    // 6. Conheça o Foguetinho
    [72, (l, t) => {
      const chega = mola(fase(l, 0.2, 2));
      return MM.cenario(t, 'viagem') + em(1150, 870, 1, plataforma(0)) +
        foguete(t, 1150, mix(-300, 700, chega) - Math.abs(Math.sin(l * 4)) * 34 * ir(l, 2, 2.5), 1.05, Math.sin(l * 4) * 4, 0) +
        lili(t, mix(-200, 640, ir(l, 0.6, 3)), 600, 0.82, { bracoD: acenar(t), feliz: l > 3.5 && l < 5 ? 1 : 0 });
    }],
    // 7. Decolagem (contagem: 78–81 s)
    [78, (l, t) => {
      const contagem = l < 3 ? Math.min(5, Math.floor(l / 0.55) + 1) : 0;
      const sobe = fase(l, 3, 9) ** 1.8, rola = ir(l, 4, 11) * 900;
      const treme = l < 3 ? Math.sin(l * 22) * 3 * fase(l, 1.5, 3) : 0;
      return MM.cenario(t, 'viagem', { chao: false }) +
        `<g transform="translate(0 ${f(rola)})">` + MM.nuvem(260, 990, 1.3, '#8AD3DF') + MM.nuvem(1680, 1000, 1.4, '#8AD3DF') + MM.nuvem(960, 1080, 1.6, '#CFF3F1') + em(1060, 870, 1, plataforma(contagem)) + `</g>` +
        MM.nuvem(380, mix(-300, 1300, fase(l, 4, 9)), 1.1, '#fff', 0.55) + MM.nuvem(1560, mix(-600, 1300, fase(l, 5, 11)), 0.9, '#fff', 0.45) +
        foguete(t, 1060 + treme, mix(700, 470, sobe), 1.05, Math.sin(l) * 3, ir(l, 2.4, 3.4)) +
        lili(t, 640, mix(600, 500, sobe), 0.82, { brilho: 0.6, olharX: 0.8, bracoD: 0.25 });
    }],
    // 8. O Sol sorridente
    [90, (l, t) => {
      const x = mix(-300, 760, ir(l, 0, 5.5));
      let estrelas = '';
      for (let i = 0; i < 5; i++) estrelas += mini(t, i, 2000 + i * 300 - l * 420, 220 + (i % 2) * 560, 0.36);
      return MM.cenario(t, 'viagem', { planetas: false, chao: false }) + sol(t, mix(2100, 1450, ir(l, 0, 2.6)), 450, 1.1, ir(l, 1.8, 2.6)) + estrelas +
        foguete(t, x, 700 + Math.sin(l * 1.6) * 30, 0.7, 62) +
        lili(t, x - 30, 350, 0.62, { bracoD: acenar(t) * ir(l, 2, 3), olharX: 0.9 });
    }],
    // 9. A Terra dançante (e o refrão do passeio)
    [96, (l, t) => {
      const afasta = ir(l, 17, 21);
      const a = -Math.PI / 2 + l * 0.62, rx = 600, ry = mix(330, 200, afasta), cy = mix(520, 330, afasta);
      const fx = 960 + Math.cos(a) * rx, fy = cy + Math.sin(a) * ry;
      const giroF = (Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx) * 180) / Math.PI + 90;
      const nave = foguete(t, fx, fy, 0.5 + 0.1 * Math.sin(a), giroF);
      const terra = planeta(t, 'terra', 960, mix(560, 760, afasta), mix(3.1, 1.7, afasta) * (0.7 + 0.3 * mola(fase(l, 0, 1.4))), { giro: Math.sin(l * 0.8) * 10, semPulo: true });
      let pontos = '';
      for (let i = 1; i < 12; i++) pontos += `<circle cx="${f(960 + Math.cos(a - i * 0.1) * rx)}" cy="${f(cy + Math.sin(a - i * 0.1) * ry)}" r="${f(13 - i)}" fill="#fff" opacity="${f(0.7 - i * 0.055)}"/>`;
      let estrelas = '';
      [[330, 250], [960, 150], [1590, 250]].forEach(([x, y], i) => { estrelas += mini(t, i + 2, x, mix(-200, y, mola(fase(l, 18 + i * 0.3, 19.5 + i * 0.3))), 0.55, pulso(t)); });
      return MM.cenario(t, 'viagem', { planetas: false, chao: false }) + estrelas + pontos +
        (Math.sin(a) < 0 ? nave + terra : terra + nave) +
        lili(t, mix(180, 420, afasta), mix(830, 660, afasta) - 40 * Math.sin(l), 0.66, { brilho: 0.7, bracoD: 0.35, bracoE: 0.2 });
    }],
    // 10. A Lua com sono
    [126, (l, t) => {
      const bocejo = sino(l, 1.7, 0.8);
      const esfrega = ir(l, 4.4, 5) * (1 - ir(l, 7, 7.6));
      const estica = ir(l, 8, 9) * (1 - ir(l, 10.6, 11.4));
      return camera(1 + 0.05 * ir(l, 0, 12),
        MM.cenario(t, 'sono', { planetas: false }) +
        luaNaNuvem(t, 820, 520, 1.3, { sono: 0.35 + 0.25 * ir(l, 0, 6), cantar: bocejo * 1.1, sorriso: 0.6, feliz: bocejo > 0.6 ? 1 : 0, esfregar: esfrega, espreguicar: Math.max(estica, bocejo * 0.6), brilho: 0.4 }) +
        lili(t, 1480, 500, 0.62, { danca: 0.3, brilho: 0.35, olharX: -0.9, cantar: canto(t) * (bocejo > 0.3 ? 0 : 0.7) }));
    }],
    // 11. Boa noite, Lua
    [138, (l, t) => {
      let estrelas = '';
      for (let i = 0; i < 4; i++) estrelas += mini(t, i, [270, 520, 1300, 1700][i], [300, 160, 180, 340][i], 0.3, 0.3 + 0.3 * Math.sin(t * 1.3 + i), false);
      const fecha = ir(l, 1, 3.5);
      return camera(1.05 + 0.05 * ir(l, 0, 12),
        MM.cenario(t, 'sono', { planetas: false }) + estrelas +
        luaNaNuvem(t, 820, 540, 1.3, { sono: 0.6, piscar: fecha, sorriso: 0.7, touca: ir(l, 0, 1.2), brilho: 0.3, cantar: 0 }, ir(l, 0.2, 2.8), -28) +
        lili(t, 1500, 520, 0.62, { danca: 0.3, brilho: 0.35, olharX: -0.8, bracoD: acenar(t * 0.6) * ir(l, 4, 5), cantar: canto(t) * 0.6 }));
    }],
    // 12. Mercúrio, Vênus, Terra e Marte
    [150, (l, t) => {
      const entra = (quando) => mola(fase(l, quando, quando + 1.2));
      let s = MM.cenario(t, 'danca');
      [['mercurio', 0, 290, 420, 1.7], ['venus', 1.4, 650, 760, 1.45], ['terra', 3, 1280, 760, 1.4], ['marte', 6, 1640, 420, 1.6]].forEach(([id, quando, x, y, e]) => {
        if (l < quando) return;
        const o = {};
        if (id === 'mercurio') o.giro = 360 * ir((l % 3), 0.4, 2.4);
        if (id === 'marte') { x += Math.sin((l * Math.PI) / 1.5) * 90; y -= Math.abs(Math.sin((l * Math.PI) / 0.75)) * 90; }
        if (id === 'terra') y -= pulso(t) * 40;
        s += planeta(t, id, x, y, e * entra(quando), o);
      });
      return s + lili(t, 960, 420, 0.85, { bracoD: 0.35 + 0.15 * vaivem(t), bracoE: 0.35 - 0.15 * vaivem(t), brilho: 0.7 });
    }],
    // 13. Júpiter, Saturno, Urano e Netuno (cada um entra no seu verso)
    [159, (l, t) => {
      let s = MM.cenario(t, 'danca');
      [['jupiter', 0, 360, 400, 1.35, 0], ['saturno', 3, 700, 780, 1.25, 1], ['urano', 6, 1240, 780, 1.45, 2], ['netuno', 9, 1570, 400, 1.6, 3]].forEach(([id, quando, x, y, e, tipo]) => {
        if (l < quando) return;
        const o = {};
        if (tipo === 0) y -= pulso(t) * 60;
        if (tipo === 1) o.giro = Math.sin(l * 1.4) * 22;
        if (tipo === 2) x += vaivem(t) * 70;
        if (tipo === 3) { x += Math.cos(l * 2) * 60; y += Math.sin(l * 2) * 60; }
        s += planeta(t, id, x, y, e * mola(fase(l, quando, quando + 1.2)), o);
      });
      return s + lili(t, 960, 380, 0.85, { bracoD: acenar(t * 0.7), bracoE: acenar(t * 0.7 + 2), brilho: 0.7 });
    }],
    // 14. A grande dança: roda em volta da Lili
    [171, (l, t) => {
      let atras = '', frente = '';
      MM.PLANETAS.forEach((p, i) => {
        const a = (i / 8) * TAU + l * 0.32;
        const item = planeta(t, p.id, 960 + Math.cos(a) * 730, 575 + Math.sin(a) * 340, 0.95 + 0.15 * Math.sin(a), { feliz: i % 3 === 0 ? 1 : 0 });
        if (Math.sin(a) < 0) atras += item; else frente += item;
      });
      return MM.cenario(t, 'danca') +
        camera(mix(1.4, 0.98, ir(l, 0, 7)), atras + lili(t, 960, 565, 1, { brilho: 0.8, bracoD: 0.4 + 0.15 * vaivem(t), bracoE: 0.4 - 0.15 * vaivem(t) }) + frente);
    }],
    // 15. Final mágico: todos juntos
    [180, (l, t) => {
      let turma = '';
      MM.PLANETAS.forEach((p, i) => {
        turma += planeta(t, p.id, 170 + i * 226, 865 - (i % 2) * 90, Math.min(1, 74 / p.raio) * 1.05, { bracoE: acenar(t), feliz: (i + Math.floor(l)) % 4 === 0 ? 1 : 0 });
      });
      const a = -2.2 + l * 0.55, ry = 70;
      const giroF = (Math.atan2(Math.cos(a) * ry, -Math.sin(a) * 760) * 180) / Math.PI + 90;
      return MM.cenario(t, 'noite', { planetas: false }) +
        luaNaNuvem(t, 1590, 520, 0.65, { brilho: 0.6, cantar: canto(t) * 0.7 }) +
        foguete(t, 960 + Math.cos(a) * 780, 190 + Math.sin(a) * ry, 0.52, giroF) +
        lili(t, 960, 480, 1, { brilho: 0.85, bracoD: acenar(t), bracoE: -0.05 }) + turma +
        faiscas(t, 180.5, 960, 480, 700) + faiscas(t, 186, 960, 480, 700);
    }],
    // 16. Bons sonhos
    [192, (l, t) => {
      const dorme = ir(l, 9, 13), sossego = 1 - ir(l, 3, 9);
      const desce = ir(l, 0, 3.5);
      return camera(1 + 0.08 * ir(l, 0, 21),
        MM.cenario(t * 0.5, 'sono', { planetas: false }) +
        em(330, 900, 0.7, plataforma(0)) + foguete(t, 330, mix(200, 780, desce), 0.6, mix(20, 0, desce), 1 - ir(l, 3, 3.8)) +
        luaNaNuvem(t * 0.6, 900, 540, 1.2, { sono: 0.6, piscar: 1, touca: 1, sorriso: 0.6, brilho: 0.3 }, 1, -26) +
        lili(t, 1460, 540 + 60 * dorme, 0.7, {
          danca: 0.25 * sossego, brilho: mix(0.45, 0.2, dorme), olharX: -0.5, giro: 12 * dorme,
          bracoD: acenar(t * 0.5) * ir(l, 6, 7) * (1 - dorme), sono: 0.6 * ir(l, 3, 8), piscar: dorme, sorriso: 0.6,
          cantar: canto(t) * 0.5 * (1 - dorme),
        }));
    }],
  ];

  const TRANSICAO = 0.9;
  function desenharClipe(t) {
    t = lim(t, 0, DURACAO);
    const mapa = MM.sincronia.cenas;
    let i = mapa.length - 1;
    while (t < mapa[i][0]) i--;
    // converte o tempo do vídeo no tempo da coreografia daquela cena
    const desenha = (k) => {
      const [ini, de, ate] = mapa[k];
      const fim = k + 1 < mapa.length ? mapa[k + 1][0] : DURACAO;
      const l = ((t - ini) * (ate - de)) / (fim - ini);
      return CENAS[k][1](l, de + l);
    };
    boca = MM.boca ? MM.boca(t) : 0;
    let s;
    const x = i > 0 ? (t - mapa[i][0]) / TRANSICAO : 1;
    // fusão suave: a cena anterior continua por baixo
    s = x < 1 ? desenha(i - 1) + `<g opacity="${suave(x).toFixed(3)}">${desenha(i)}</g>` : desenha(i);
    if (MM.legenda && !MM.semLegenda) s += MM.legenda(t);
    const escuro = Math.max(1 - fase(t, 0, 1.5), ir(t, DURACAO - 1.5, DURACAO));
    if (escuro > 0) s += `<rect width="1920" height="1080" fill="#0B0826" opacity="${escuro.toFixed(3)}"/>`;
    return s;
  }

  Object.assign(MM, { desenharClipe, CENAS });
})(window);
