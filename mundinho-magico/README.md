# Mundinho Mágico

Animação musical infantil (16:9, 1920×1080) feita em HTML, CSS, JavaScript e SVG.
Clipe completo da música (3:33, 16 cenas), fichas dos personagens e roteiro.

## Ver no computador
1. No GitHub, escolha a branch `claude/relaxed-ritchie-3sdcl9`, depois **Code → Download ZIP**.
2. Descompacte e abra a pasta `mundinho-magico`.
3. Dê dois cliques em `index.html` (Chrome ou Edge) e clique em **Tocar**.

Não precisa instalar nada. `fichas.html` mostra os personagens e `cenarios.html`, as 16 cenas.

A trilha incluída é instrumental e provisória. Para testar a sua gravação, use
**Usar minha gravação** na página. Os tempos das cenas seguem a trilha provisória,
então uma gravação diferente precisa de um ajuste de sincronia.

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

O vídeo fica em `saida/mundinho-magico.mp4`, com legendas em estilo karaokê
(para exportar sem elas: `npm run exportar -- --sem-legenda`). Para usar outro áudio:

```bash
npm run exportar -- --audio minha-musica.mp3
```

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/personagens.js` | Desenho de todos os personagens |
| `src/cenario.js` | Céu, estrelas e nuvens |
| `src/letra.js` | Letra e compasso de cada linha |
| `src/clipe.js` | As 16 cenas |
| `src/sincronia.js` | Tempos das cenas e das legendas na gravação cantada |
| `src/musica.js` | Trilha provisória (original, gerada por código) |
| `src/player.js` | Botões, som e sincronia |
| `exportar/exportar.mjs` | Gera o MP4 |
| `docs/` | Identidade visual e roteiro |

## Ao publicar no YouTube
Marque o vídeo como **conteúdo para crianças** (exigência do YouTube).
