/* Sincronia com a gravação cantada (3:34), pela tabela de tempos do autor. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});
  MM.sincronia = {
    // segundo em que cada linha de src/letra.js aparece, na mesma ordem
    linhas: [
      4.2, 9, 14, 19.5,                                  // introdução
      25, 31.5, 39, 45,                                  // verso 1
      51, 58, 66, 72,                                    // pisca, pisca
      79, 82.4, 85.8, 89.2, 92.6, 96, 99.4, 102.7,       // refrão
      106, 109, 112, 115, 118, 124, 128, 131.5,          // foguete
      135, 136.8, 138.6, 140.4,                          // refrão
      142, 145.5, 149, 152, 155, 157.8, 160.6, 163.4,    // lua
      166, 170, 174, 178, 181, 184, 187, 190,            // planetas
      193, 195.7, 198.4, 201,                            // refrão final
      203.7, 206, 208.2, 210.2, 212.2,                   // final
    ],
    fim: 214,
    // [início no vídeo, trecho da coreografia: de, até]
    cenas: [
      [0, 0, 15], [25, 15, 27], [39, 27, 36], [51, 36, 48], [66, 48, 72], [94, 72, 78],
      [106, 78, 90], [118, 90, 96], [130, 96, 108], [142, 126, 138], [155, 138, 150],
      [166, 150, 159], [178, 159, 171], [190, 171, 180], [201, 180, 186], [206, 192, 213],
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
