# Mundinho Mágico

Animação musical infantil (16:9, 1920×1080) feita em HTML, CSS, JavaScript e SVG.
**Etapa 1:** identidade visual, fichas, conceito dos cenários e demo de 10 s.

## Ver no computador
1. No GitHub, escolha a branch `claude/relaxed-ritchie-3sdcl9`, depois **Code → Download ZIP**.
2. Descompacte e abra a pasta `mundinho-magico`.
3. Dê dois cliques em `index.html` (Chrome ou Edge) e clique em **Tocar**.

Não precisa instalar nada. `fichas.html` mostra os personagens e `cenarios.html`, os cenários.

## Exportar o vídeo MP4 (opcional)
Instale o [Node.js LTS](https://nodejs.org) e o [FFmpeg](https://ffmpeg.org/download.html)
(no Windows: `winget install Gyan.FFmpeg`; no Mac: `brew install ffmpeg`).
Depois abra o terminal nesta pasta, uma linha por vez:

```bash
npm install
```
```bash
npm run preparar
```
```bash
npm run exportar
```

O vídeo fica em `saida/mundinho-magico-demo.mp4`.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/personagens.js` | Desenho de todos os personagens |
| `src/cenario.js` | Céu, estrelas e nuvens |
| `src/demo.js` | Coreografia dos 10 segundos |
| `src/musica.js` | Melodia provisória (original, gerada por código) |
| `src/player.js` | Botões, som e sincronia |
| `exportar/exportar.mjs` | Gera o MP4 |
| `docs/` | Identidade visual e roteiro |

## Ao publicar no YouTube
Marque o vídeo como **conteúdo para crianças** (exigência do YouTube).
