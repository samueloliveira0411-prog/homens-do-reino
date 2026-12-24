// Gera o MP4 1920x1080 a 30 qps, quadro a quadro. Precisa do FFmpeg instalado.
// Uso: npm run exportar
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { once } from 'node:events';
import os from 'node:os';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const musica = createRequire(import.meta.url)('../src/musica.js');
const FPS = 30;
const saida = path.join(raiz, 'saida');
mkdirSync(saida, { recursive: true });

function wav(amostras, taxa) {
  const b = Buffer.alloc(44 + amostras.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + amostras.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(taxa, 24); b.writeUInt32LE(taxa * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(amostras.length * 2, 40);
  amostras.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}

const trilha = path.join(saida, 'trilha.wav');
const i = process.argv.indexOf('--audio');
const audio = i > 0 ? path.resolve(process.argv[i + 1]) : trilha;
if (i < 0) writeFileSync(trilha, wav(musica.sintetizar(48000), 48000));
const destino = path.join(saida, 'mundinho-magico.mp4');

const navegador = await chromium.launch();
// várias páginas desenham quadros ao mesmo tempo; a gravação segue em ordem
const paginas = await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, async () => {
  const pagina = await navegador.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  pagina.on('pageerror', (e) => { console.error(e); process.exit(1); });
  await pagina.goto(pathToFileURL(path.join(raiz, 'index.html')).href + '?exportar' + (process.argv.includes('--sem-legenda') ? '&semlegenda' : ''));
  await pagina.evaluate(() => document.fonts.load('700 68px Fredoka'));
  return pagina;
}));

const ffmpeg = spawn('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-i', audio,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', destino,
], { stdio: ['pipe', 'inherit', 'inherit'] });
ffmpeg.on('error', () => { console.error('FFmpeg não encontrado. Instale-o e tente de novo.'); process.exit(1); });

const total = musica.DURACAO * FPS;
let proximoAviso = 0;
for (let base = 0; base < total; base += paginas.length) {
  const quadros = await Promise.all(paginas.slice(0, total - base).map(async (pagina, k) => {
    await pagina.evaluate((t) => window.irPara(t), (base + k) / FPS);
    return pagina.screenshot({ type: 'jpeg', quality: 95 });
  }));
  for (const q of quadros) if (!ffmpeg.stdin.write(q)) await once(ffmpeg.stdin, 'drain');
  if (base >= proximoAviso) { console.log(`${Math.round((base / total) * 100)}%`); proximoAviso += total / 10; }
}
ffmpeg.stdin.end();
const [codigo] = await once(ffmpeg, 'close');
await navegador.close();
rmSync(trilha, { force: true });
if (codigo !== 0) process.exit(codigo);
console.log('Vídeo pronto:', destino);
