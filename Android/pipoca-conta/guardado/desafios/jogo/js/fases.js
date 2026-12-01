/* Pipoca Aprende — a trilha: 3 regiões e 70 estações (PROJETO.md, seção 7), intercaladas: as ímpares são de
   números (as 35 estações de matemática) e as pares são de letras (as 35 de português).
   Cada estação: n (1…70), regiao, materia ('numeros' | 'letras'), atividade, params, figurinha (o prêmio: um bicho 'figNN'
   a cada 5 estações, senão uma coisa da casa 'casa-<item>'; ver js/figurinhas.js).
   Trilha de 70 (nov/2026): todo jogo aparece em pelo menos 3 estações, e a posição da estação entre as do mesmo jogo
   dá o estágio das variações (1ª = o jogo de sempre, 2ª = estágio 2, 3ª em diante = estágio 3; ver telas/atividade.js).
   As faixas de números são largas e sobem pela trilha, dentro do teto de cada região. A numeração mudou em relação à
   trilha de 60: o progresso salvo antes é convertido em js/dados.js (MAPA_60_70).
   As 4 primeiras são grátis (PC.config.estacoesGratis). Parâmetros comuns:
     demo: true      primeira rodada começa com a Pipoca demonstrando (estreia de atividade ou modo)
     confirmar: true a criança decide quando terminou e toca no botão Pronto (ou Pagar); sem isso, o acerto é automático
     tempo           sempre em milissegundos */
(function () {
  'use strict';
  const PC = window.PC;

  PC.regioes = [
    { id: 'prado', nome: 'Prado', subtitulo: 'Números até 5 e vogais', de: 1, ate: 20, cenario: 'prado', cor: '#5CC84A' },
    { id: 'lagoa', nome: 'Lagoa', subtitulo: 'Números até 10 e sílabas', de: 21, ate: 44, cenario: 'lagoa', cor: '#4DA3FF' },
    { id: 'floresta', nome: 'Floresta', subtitulo: 'Até 100 e primeiras palavras', de: 45, ate: 70, cenario: 'floresta', cor: '#9B7BFF' },
  ];

  const E = (atividade, params) => ({ atividade, params });
  const numeros = [
    // ---------------- Prado (Educação Infantil, 1 a 5)
    E('torre', { min: 1, max: 4, rodadas: 3, demo: true, pontos: true, vozTotal: true, confirmar: false }),
    E('pintinhos', { modo: 'contar', min: 1, max: 5, arranjo: 'solto', rodadas: 4, demo: true, vozConta: true }),
    E('tracar', { digitos: [1, 2, 3], demo: true }),
    E('juntar', { alvoMin: 2, alvoMax: 5, torres: 2, rodadas: 3, demo: true }),
    E('pintinhos', { modo: 'comparar', min: 0, max: 5, rodadas: 4, demo: true }),
    E('torre', { min: 1, max: 5, rodadas: 4, pontos: true, vozTotal: false, confirmar: true }),
    E('feirinha', { modo: 'comprar', precoMin: 1, precoMax: 5, moedas: [1], rodadas: 3, demo: true, confirmar: false }),
    E('pintinhos', { modo: 'olhadinha', min: 1, max: 5, arranjo: 'dado', tempo: 2500, rodadas: 5, demo: true }),
    E('sapinho', { inicios: [1, 0], passo: 1, quantidade: 5, lacunas: 1, rodadas: 2, demo: true }),
    E('separar', { totalMin: 2, totalMax: 5, rodadas: 3, demo: true, confirmar: false }),
    // ---------------- Lagoa (Educação Infantil, até 10)
    E('tracar', { digitos: [4, 5, 6] }),
    E('torre', { min: 4, max: 10, rodadas: 3, pontos: false, vozTotal: false, confirmar: true }),
    E('pintinhos', { modo: 'contar', min: 4, max: 10, arranjo: 'solto', rodadas: 4, vozConta: false }),
    E('juntar', { alvoMin: 4, alvoMax: 10, torres: 3, rodadas: 4 }),
    E('sapinho', { inicios: [1, 2, 3], passo: 1, quantidade: 8, lacunas: 3, rodadas: 2 }),
    E('pintinhos', { modo: 'olhadinha', min: 3, max: 10, arranjo: 'dado', tempo: 3000, rodadas: 5 }),
    E('tracar', { digitos: [7, 8, 9] }),
    E('feirinha', { modo: 'comprar', precoMin: 2, precoMax: 8, moedas: [1, 2], rodadas: 4, confirmar: true }),
    E('torre', { modo: 'comparar', min: 1, max: 10, rodadas: 4, demo: true }),
    E('separar', { totalMin: 4, totalMax: 10, rodadas: 4, confirmar: true }),
    E('juntar', { alvoMin: 10, alvoMax: 10, torres: 4, rodadas: 4 }),
    E('feirinha', { modo: 'troco', precoMin: 1, precoMax: 4, pagaCom: 5, rodadas: 3, confirmar: true, demo: true }),
    // ---------------- Floresta (1º ano, até 20 e até 100)
    E('pintinhos', { modo: 'olhadinha', min: 3, max: 10, arranjo: 'quadro10', tempo: 3000, rodadas: 5 }),
    E('tracar', { digitos: [0, 10] }),
    E('torre', { min: 11, max: 20, rodadas: 3, confirmar: true, dezenaPronta: true, demo: true }),
    E('pintinhos', { modo: 'contar', min: 8, max: 15, arranjo: 'solto', rodadas: 4, vozConta: false }),
    E('sapinho', { inicios: [10, 11, 12, 13, 14, 15], passo: 1, quantidade: 8, lacunas: 3, rodadas: 2 }),
    E('feirinha', { modo: 'comprar', precoMin: 5, precoMax: 10, moedas: [1, 2, 5], rodadas: 4, confirmar: true }),
    E('pintinhos', { modo: 'comparar', min: 5, max: 10, rodadas: 4 }),
    E('sapinho', { inicios: [10, 15, 20], passo: -1, quantidade: 11, lacunas: 3, rodadas: 2, demo: true }),
    E('sapinho', { inicios: [2, 0], passo: 2, quantidade: 10, lacunas: 3, rodadas: 2, demo: true }),
    E('separar', { totalMin: 11, totalMax: 19, rodadas: 4, confirmar: true, dezena: true, demo: true }),   // a dezena vai até 19
    E('feirinha', { modo: 'troco', precoMin: 1, precoMax: 4, pagaCom: 5, rodadas: 3, confirmar: true }),
    E('feirinha', { modo: 'troco', precoMin: 1, precoMax: 9, pagaCom: 10, rodadas: 3, confirmar: true }),
    E('sapinho', { inicios: [10, 0], passo: 10, quantidade: 10, lacunas: 3, rodadas: 2, barras: true, demo: true }),
  ];

  // ---------------- letras (português). Palavras e sílabas: PC.palavras (js/palavras.js)
  const VOGAIS = ['A', 'E', 'I', 'O', 'U'];
  const letras = [
    // ---------------- Prado (Educação Infantil: sílabas, vogais e rimas)
    E('tambor', { silabas: [1, 2], rodadas: 3, demo: true }),
    E('tracar', { letras: ['A', 'E'], demo: true }),
    E('inicial', { letras: VOGAIS, opcoes: 2, rodadas: 4, demo: true }),
    E('rimas', { opcoes: 2, rodadas: 4, demo: true }),
    E('tracar', { letras: ['I', 'O', 'U'] }),
    E('tambor', { silabas: [2, 3], rodadas: 4 }),
    E('inicial', { letras: VOGAIS, opcoes: 3, rodadas: 4 }),
    E('rimas', { opcoes: 3, rodadas: 4 }),
    E('tambor', { silabas: [1, 4], rodadas: 4 }),
    E('inicial', { letras: VOGAIS, opcoes: 3, rodadas: 5 }),
    // ---------------- Lagoa (Educação Infantil: consoantes e sílabas)
    E('tracar', { letras: ['P', 'B', 'M'] }),
    E('inicial', { letras: ['P', 'B', 'M'], opcoes: 3, rodadas: 4 }),
    E('montar', { silabas: [2, 2], despiste: 0, rodadas: 3, demo: true }),
    E('rimas', { opcoes: 3, rodadas: 4 }),
    E('tracar', { letras: ['L', 'T', 'V'] }),
    E('inicial', { letras: ['P', 'B', 'M', 'L', 'T', 'V'], opcoes: 3, rodadas: 5 }),
    E('montar', { silabas: [2, 2], despiste: 1, rodadas: 4, demo: true }),
    E('tracar', { letras: ['S', 'G', 'Z'] }),
    E('tambor', { silabas: [2, 4], bichos: true, rodadas: 4 }),
    E('montar', { silabas: [3, 3], despiste: 0, rodadas: 3, demo: true }),
    E('inicial', { letras: ['S', 'G', 'L', 'T', 'V'], opcoes: 3, rodadas: 5 }),    // o Z não tem figura no banco de palavras
    E('inicial', { modo: 'bicho', letras: ['P', 'B', 'M', 'L', 'T', 'V'], opcoes: 3, rodadas: 4, demo: true }),
    // ---------------- Floresta (1º ano: letras maiúsculas e minúsculas, primeiras palavras)
    E('tracar', { letras: ['C', 'D', 'F'] }),
    E('pares', { letras: VOGAIS, pares: 4, rodadas: 2, demo: true }),
    E('ler', { silabas: [2, 2], opcoes: 2, rodadas: 4, demo: true }),
    E('montar', { silabas: [3, 3], despiste: 1, rodadas: 4 }),
    E('tracar', { letras: ['R', 'N', 'J'] }),
    E('pares', { letras: ['B', 'D', 'F', 'J', 'L', 'M', 'N', 'P', 'R', 'T', 'V'], pares: 4, rodadas: 2 }),
    E('ler', { silabas: [2, 2], opcoes: 3, rodadas: 4 }),
    E('inicial', { letras: ['C', 'D', 'F', 'R', 'N', 'J'], opcoes: 3, rodadas: 5 }),
    E('rimas', { modo: 'intruso', opcoes: 3, rodadas: 4, demo: true }),
    E('tracar', { letras: ['H', 'Q', 'X'] }),   // o Q (quati) na 2ª rodada: a do estágio 3 precisa de figura
    E('montar', { silabas: [2, 3], despiste: 2, bichos: true, rodadas: 4 }),
    E('pares', { letras: ['C', 'G', 'H', 'Q', 'S', 'X', 'Z'], pares: 4, rodadas: 2 }),
    E('ler', { silabas: [3, 3], opcoes: 3, rodadas: 4 }),
  ];

  PC.fases = [];
  numeros.forEach((e, i) => {
    PC.fases.push({ materia: 'numeros', atividade: e.atividade, params: e.params });
    const l = letras[i];
    PC.fases.push({ materia: 'letras', atividade: l.atividade, params: l.params });
  });
  PC.fases.forEach((f, i) => {
    f.n = i + 1;
    f.regiao = PC.regioes.find(r => f.n >= r.de && f.n <= r.ate).id;
    // o prêmio da estação: a cada 5, um bicho; nas outras, uma coisa para a Casa da Pipoca (js/figurinhas.js)
    const premio = PC.figurinhas && PC.figurinhas.daEstacao ? PC.figurinhas.daEstacao(f.n) : null;
    f.figurinha = premio ? premio.id : 'fig' + String(f.n).padStart(2, '0');
  });

  /** O "jogo" da estação, para os estágios: a mesma atividade e o mesmo modo, com estas junções — a letra inicial
   *  (com ou sem bicho) é um jogo só, as rimas (com ou sem "qual não rima") também, e o cercadinho e a torre de
   *  comparar são o mesmo "qual tem mais?". O traçar de letras e o de números contam separados. */
  PC.jogoDa = f => {
    const m = (f.params && f.params.modo) || '';
    if (f.atividade === 'inicial' || f.atividade === 'rimas') return f.atividade;
    if (m === 'comparar' && (f.atividade === 'pintinhos' || f.atividade === 'torre')) return 'comparar';
    if (f.atividade === 'tracar') return 'tracar:' + (f.params && f.params.letras ? 'letras' : 'numeros');
    return f.atividade + ':' + m;
  };

  PC.fase = n => PC.fases.find(f => f.n === n) || null;
  PC.regiaoDe = n => PC.regioes.find(r => n >= r.de && n <= r.ate) || PC.regioes[0];

  /** Quantas rodadas uma atividade terá com estes parâmetros. */
  PC.rodadasDe = (atividade, params) => {
    const def = PC.atividades.obter(atividade);
    if (def && typeof def.totalRodadas === 'function') return def.totalRodadas(params);
    if (def && typeof def.rodadasDe === 'function') return def.rodadasDe(params);
    if (params && Array.isArray(params.digitos)) return params.digitos.length;
    return (params && params.rodadas) || 3;
  };
})();
