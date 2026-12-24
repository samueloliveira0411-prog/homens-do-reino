(function () {
  'use strict';
  const { DURACAO, sintetizar } = MM.musica;
  const $ = (id) => document.getElementById(id);
  const quadro = $('quadro');
  $('defs').innerHTML = MM.defs();

  let t = 0, tocando = false, ctx, audio, fonte, inicio = 0;

  function mostrar(v) {
    t = v;
    quadro.innerHTML = MM.desenharClipe(t);
    $('barra').value = t;
    $('relogio').textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }

  // usado pelo exportador de vídeo
  if (new URLSearchParams(location.search).has('exportar')) {
    document.body.classList.add('exportar');
    MM.semLegenda = new URLSearchParams(location.search).has('semlegenda');
    window.irPara = mostrar;
    mostrar(0);
    return;
  }

  function parar() {
    tocando = false;
    if (fonte) { fonte.onended = null; fonte.stop(); fonte = null; }
    $('tocar').textContent = '▶ Tocar';
  }

  async function tocar() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const amostras = sintetizar(ctx.sampleRate);
      audio = ctx.createBuffer(1, amostras.length, ctx.sampleRate);
      audio.copyToChannel(amostras, 0);
    }
    await ctx.resume();
    const de = t >= DURACAO ? 0 : t;
    fonte = ctx.createBufferSource();
    fonte.buffer = audio;
    fonte.connect(ctx.destination);
    fonte.start(0, de);
    inicio = ctx.currentTime - de;
    tocando = true;
    $('tocar').textContent = '❚❚ Pausar';
    requestAnimationFrame(passo);
  }

  // o relógio do áudio comanda a animação: imagem e som não se separam
  function passo() {
    if (!tocando) return;
    const agora = ctx.currentTime - inicio;
    if (agora < DURACAO) {
      mostrar(agora);
      requestAnimationFrame(passo);
    } else {
      mostrar(DURACAO);
      parar();
      if ($('repetir').checked) { t = 0; tocar(); }
    }
  }

  $('tocar').onclick = () => (tocando ? parar() : tocar());
  $('barra').oninput = (e) => { parar(); mostrar(+e.target.value); };
  $('cheia').onclick = () => $('palco').requestFullscreen();
  document.onkeydown = (e) => { if (e.code === 'Space') { e.preventDefault(); $('tocar').click(); } };
  $('meu-audio').onchange = async (e) => {
    if (!e.target.files[0]) return;
    parar();
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    audio = await ctx.decodeAudioData(await e.target.files[0].arrayBuffer());
    mostrar(0);
  };
  mostrar(5);
  t = 0;
  $('barra').value = 0;
})();
