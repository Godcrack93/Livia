/* Mundo da Pipoca — minijogo de COZINHAR: os CORTES novos (COZINHAR.md, seção 24).
     - a TIRA de carne: o bife cortado com a faca (PC.cozinhar.ING.bife.tira(e), forma 'tira')
     - o PALITO de batata: a batata passada no cortador de palitos, para a batata frita (ING.batata.palito(e), forma 'palito')
     - o CORTADOR DE PALITOS (PC.cozinhar.arte.cortadorDePalitos()): o utensílio, visto de cima
   Cada corte tem os 5 estados (0 cru … 4 queimado), visto de cima, e o desenho de lado para o forno (deLado).
   Precisa de ingredientes*.js e de ingredientes-forno.js carregados antes. */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, p, l, f, fe, em, n } = CASA;
  const COZ = PC.cozinhar, A = COZ.arte, ING = COZ.ING;

  const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), X = h(a), Y = h(b); return '#' + X.map((v, i) => Math.round(v + (Y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const TOSTA = '#4A2A16', CARVAO = '#211A1C', CINZA = '#6A5E62';
  const cores = (cru, ponto) => [cru, mix(cru, ponto, .55), ponto, mix(ponto, TOSTA, .62), CARVAO];
  const guarda = desenha => { const feitos = []; return (e = 0) => feitos[e] || (feitos[e] = desenha(e)); };

  // ================================================================ a tira de carne (uns 76 × 30, meio torta)
  const BF = cores('#D8475C', '#8A4A2A'), BF_LUZ = cores('#F27A86', '#B06A3C'), BF_GORD = cores('#FFDCD4', '#F0BE74');
  const TIRA = 'M-36 -9 Q -22 -17 -2 -12 Q 20 -8 34 -14 Q 42 -2 35 11 Q 18 16 0 11 Q -20 7 -34 13 Q -42 3 -36 -9 Z';
  const tira = guarda(e => {
    let s = fe(3, 4, 36, 12, T, .16) + p(TIRA, BF[e], 4.5);
    s += f('M-30 -7 Q -18 -13 -2 -9 Q 18 -5 31 -10 Q 22 -2 0 -4 Q -18 -6 -30 -7 Z', BF_LUZ[e], e < 4 ? .75 : .15);
    s += l('M-33 9 Q -18 4 0 8 Q 18 12 33 8', BF_GORD[e], 4.5);                                       // a beiradinha de gordura
    if (e >= 1 && e < 4) s += l('M-18 -10 l -7 12 M-2 -9 l -7 14 M14 -7 l -7 14', mix(BF[e], '#1B1012', .7), 3.4);
    if (e === 2) s += fe(8, -6, 9, 2.2, '#fff', .4);
    if (e === 4) s += l('M-20 0 L -8 -4 L 4 2 L 18 -3', CINZA, 2.2);
    return s;
  });
  const tiraDeLado = guarda(e => fe(3, 1, 38, 6, T, .18) + p('M-36 -4 Q -38 -15 -24 -16 Q 4 -20 28 -15 Q 40 -12 36 -4 Q 30 0 0 0 Q -30 0 -36 -4 Z', BF[e], 4) +
    f('M-30 -7 Q -30 -13 -20 -13 Q 4 -16 26 -12 Q 14 -10 0 -11 Q -20 -11 -30 -7 Z', BF_LUZ[e], e < 4 ? .7 : .15) +
    (e >= 1 && e < 4 ? l('M-14 -15 l -5 6 M2 -16 l -5 6 M18 -14 l -5 6', mix(BF[e], '#1B1012', .7), 3) : ''));

  // ================================================================ o palito de batata (uns 80 × 20)
  /* Um PALITO DE BATATA FRITA de verdade, não um fio: um bastão COMPRIDO, grosso e quadrado (umas quatro vezes mais comprido do que largo), cortado reto nas pontas, visto um pouco
     de cima — aparece a face de cima (clara) e a face do lado (mais escura, a espessura). As pontas mostram o corte.
     cru: batata crua, creme e opaca · selando: amarelando, as quinas começam a firmar · no ponto: dourado, quinas e pontas
     alaranjadas, bolhinhas de fritura e brilho · tostado: marrom, quinas escuras · queimado: carvão rachado. */
  const PL = cores('#F7EBB2', '#F6BE3E'), PL_LADO = cores('#DDC680', '#D98E24'), PL_QUINA = cores('#C9B06A', '#B8691A'),
    PL_LUZ = ['#FFFBE6', '#FFF4C2', '#FFE591', '#C98A3C', '#3A3033'], PL_PONTA = cores('#EBD78E', '#E0A030');
  const palito = guarda(e => {
    const k = e === 4 ? .93 : 1;
    let s = fe(3, 7, 40, 8, T, .17);
    s += em(0, 0, k,
      // o corpo inteiro (o contorno) e a face do lado, embaixo
      p('M-37 -9 L 35 -10 Q 39 -10 39 -6 L 38 7 Q 38 10 34 10 L -36 9.5 Q -40 9.5 -40 6 L -39 -6 Q -39 -9 -37 -9 Z', PL_LADO[e], 4.5) +
      // a face de cima
      f('M-37 -8.2 L 35 -9.2 Q 38 -9.2 38 -6.5 L 37.6 1.5 L -39 2.3 L -39 -6 Q -39 -8.2 -37 -8.2 Z', PL[e]) +
      l('M-39 2.3 L 37.6 1.5', PL_QUINA[e], 2.4) +                                                          // a quina entre as duas faces
      // as pontas cortadas (um quadradinho mais claro em cada uma) e o brilho comprido de cima
      f('M-39 -6 L -34 -6.2 L -34 2.2 L -39 2.3 Z', PL_PONTA[e], .9) + f('M33 -9 L 38 -6.5 L 37.6 1.5 L 33 1.6 Z', PL_PONTA[e], .9) +
      `<rect x="-28" y="-6.6" width="${e === 2 ? 42 : 26}" height="3" rx="1.5" fill="${PL_LUZ[e]}"/>` +
      // a fritura: bolhinhas e quinas mais tostadas
      (e >= 2 && e < 4 ? fe(8, -2.5, 3.4, 1.6, PL_QUINA[e], .75) + fe(-14, -1, 2.6, 1.3, PL_QUINA[e], .7) + fe(24, -4, 2.2, 1.2, PL_QUINA[e], .7) +
        l('M-36 9.5 L 34 10', mix(PL_QUINA[e], '#5E3618', .45), 2.6) : '') +
      (e === 1 ? fe(6, -2.5, 2.6, 1.3, PL_QUINA[e], .5) : '') +
      (e === 4 ? l('M-24 -3 L -12 -6 L 2 -1.5 L 18 -5', CINZA, 2.2) + l('M-8 5 L 10 6.5', CINZA, 2) : ''));
    return s;
  });
  const palitoDeLado = guarda(e => em(0, -10, 1, palito(e)));

  if (ING.bife) {
    ING.bife.tira = tira;
    ING.bife.outras = (ING.bife.outras || []).concat([['tira', 'tira']]);
    ING.bife.deLado = Object.assign(ING.bife.deLado || {}, { tira: tiraDeLado });
  }
  if (ING.batata) {
    ING.batata.palito = palito;
    ING.batata.outras = (ING.batata.outras || []).concat([['palito', 'palito']]);
    ING.batata.deLado = Object.assign(ING.batata.deLado || {}, { palito: palitoDeLado });
  }

  /* O CORTADOR DE PALITOS (visto de cima, uns 120 × 150; (0,0) = o meio da grade): uma moldura quadrada de metal com a
     grade de lâminas (é por ela que a batata passa e sai em palitos) e um cabo verde em cima para apertar. Em repouso é
     só o utensílio: nenhuma batata desenhada nele. */
  function cortadorDePalitos() {
    const METAL = '#D3DCE7', METAL_S = '#A3B2C5', VERDE = '#4FBF86', VERDE_S = '#2F9A66';
    let s = fe(6, 8, 62, 56, T, .16);
    s += `<rect x="-16" y="-92" width="32" height="46" rx="12" fill="${VERDE}" stroke="${T}" stroke-width="5"/>` + `<rect x="-9" y="-86" width="8" height="28" rx="4" fill="#8FE0B4"/>`;      // o cabo
    s += `<rect x="-58" y="-52" width="116" height="104" rx="18" fill="${METAL}" stroke="${T}" stroke-width="5.5"/>`;
    s += `<rect x="-44" y="-38" width="88" height="76" rx="8" fill="#4B4068" stroke="${T}" stroke-width="4"/>`;                                                                                 // o vão
    s += [-22, 0, 22].map(x => l(`M${x} -36 V 36`, METAL, 5)).join('') + [-13, 13].map(y => l(`M-42 ${y} H 42`, METAL, 5)).join('');                                                            // as lâminas
    s += f('M-52 -46 H -24 L -30 -40 H -46 Q -52 -40 -52 -34 Z', '#fff', .75) + f('M52 46 H 30 L 36 40 H 46 Q 52 40 52 34 Z', METAL_S, .9);
    s += `<circle cx="-48" cy="42" r="4" fill="${VERDE_S}"/><circle cx="48" cy="-42" r="4" fill="${VERDE_S}"/>`;
    return s;
  }
  A.cortadorDePalitos = cortadorDePalitos;
})();
