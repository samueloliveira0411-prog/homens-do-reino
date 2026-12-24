/* Letra original enviada pelo autor. Cada linha: [compasso inicial, texto, duração em compassos].
 * 80 BPM, compasso de 3 s. Para ajustar a uma gravação, mude os compassos aqui. */
(function (raiz) {
  'use strict';
  const MM = (raiz.MM = raiz.MM || {});

  const bloco = (secao, inicio, linhas, dur = 1) => linhas.map((texto, i) => [inicio + i * dur, texto, dur, secao]);

  MM.letra = [
    ...bloco('intro', 1, ['Lá no céu tem um lugar,', 'Cheio de magia para explorar!', 'Tem estrelinha, lua e foguete,', 'Vamos viajar nesse mundinho alegre!']),
    ...bloco('verso', 5, ['Era uma vez uma estrelinha,', 'Pequenininha, tão bonitinha.', 'Queria muito iluminar,', 'Mas não sabia como começar!']),
    ...bloco('pisca', 12, ['Pisca, pisca, estrelinha,', 'Brilha, brilha, luz divina!', 'Um brilhinho aqui, outro acolá,', 'Olha a estrelinha a cintilar!']),
    ...bloco('refrao', 16, ['No mundinho mágico, vamos passear,', 'Pelo céu azul vamos viajar!', 'Gira, gira, roda sem parar,', 'Com as estrelinhas vamos dançar!',
      'Lá, lá, lá, que diversão!', 'Tem muita alegria nessa canção!', 'Lá, lá, lá, vem descobrir,', 'O universo está sorrindo para ti!']),
    ...bloco('contagem', 26, ['Cinco, quatro, três, dois, um...']),
    ...bloco('foguete', 27, ['Nosso foguete vai subir!', 'Pelo espaço vamos passear,', 'Quantas coisas vamos encontrar!']),
    ...bloco('foguete', 30, ['Passa pela estrela, passa pelo sol,', 'Vê a Terra girando feito um pião!', 'Sobe, sobe, foguete ligeiro,', 'Nosso passeio é o mais divertido do universo inteiro!'], 2),
    ...bloco('refrao', 38, ['No mundinho mágico, vamos passear,', 'Pelo céu azul vamos viajar!', 'Gira, gira, roda sem parar,', 'Com as estrelinhas vamos dançar!']),
    ...bloco('ninar', 42, ['A lua bocejou: ah, ah, ah!', 'Está na hora de descansar.', 'Puxou sua nuvem como cobertor,', 'E fechou os olhinhos com muito amor.',
      'Boa noite, lua, pode sonhar,', 'As estrelinhas vão te acompanhar.', 'O céu ficou calminho, tudo em paz,', 'Até amanhã, lua, durma mais!']),
    ...bloco('planetas', 50, ['Mercúrio gira, Vênus também,', 'A Terra dança e chama alguém!', 'Marte pula de um lado ao outro,', 'Júpiter gira, que lindo é o nosso!',
      'Saturno roda com seu anel,', 'Urano passeia pertinho do céu.', 'Netuno dança devagarinho,', 'E todos giram bem juntinhos!']),
    ...bloco('refrao', 58, ['No mundinho mágico, vamos brincar,', 'Com os planetinhas vamos dançar!', 'Pisca, pisca, estrela a brilhar,', 'Nosso mundinho vai continuar!']),
    ...bloco('final', 64, ['O foguete já voltou,', 'A estrelinha descansou.', 'A lua dorme lá no céu,', 'Boa noite, meu pequeno!']),
    ...bloco('shhh', 68, ['Shhh... vamos sonhar...'], 2),
  ];

  if (typeof module !== 'undefined') module.exports = MM.letra;
})(typeof window !== 'undefined' ? window : globalThis);
