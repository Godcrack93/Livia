/* Mundo da Pipoca — minijogo de COZINHAR: a comida VISTA DE LADO, para dentro do forno (COZINHAR.md, seção 17).
   O forno é visto de frente; os desenhos dos ingredientes (ingredientes*.js) são vistos de cima. Dentro do forno, então,
   cada coisa tem um desenho próprio, deitada na assadeira: a rodela é um disquinho com a face de cima e a beirada, o
   bife é uma posta grossa, o ovo frito é a clara baixinha com a gema em morro, o bolo é a forma com a massa que cresce.
   (Não é o desenho de cima achatado: é outro desenho.)
     PC.cozinhar.ING[id].deLado = { forma: e => svg }     forma = 'pedaco' | 'mexido' | 'bolo'; e = 0 cru … 4 queimado
   (0,0) = o meio do APOIO (onde encosta na assadeira); o desenho sobe a partir daí. No tamanho dos pedaços de cima. */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, p, l, f, fe, e: elipse, em, n } = CASA;
  const COZ = PC.cozinhar;
  const { fc } = COZ.arte.ajuda;

  /** mistura duas cores (#rrggbb): t = 0 é a primeira, 1 é a segunda */
  const mix = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const TOSTA = '#4A2A16', CARVAO = '#211A1C', CINZA = '#6A5E62';
  /** as 5 cores de uma parte, do cru ao queimado, a partir da cor crua e da cor "no ponto" */
  const cores = (cru, ponto) => [cru, mix(cru, ponto, .55), ponto, mix(ponto, TOSTA, .62), CARVAO];
  /** guarda o desenho de cada estado: ele é montado uma vez só */
  const guarda = desenha => { const feitos = []; return (e = 0) => feitos[e] || (feitos[e] = desenha(e)); };
  const sombra = (rx, ry) => fe(3, 1, rx + 5, Math.max(4, ry * .6), T, .18);
  /** as rachaduras de quem queimou, em cima de uma face de meia largura rx */
  const rachado = rx => l(`M${n(-rx * .5)} 1 L ${n(-rx * .15)} -2 L ${n(rx * .2)} 2 L ${n(rx * .55)} -1`, CINZA, 2.2);

  /** UMA FATIA DEITADA (rodela, fatia de pão, panqueca): a face de cima (uma elipse rx × ry, vista um pouco de cima) e a
   *  beirada em volta (altura alt). extra(e) = o que aparece na face de cima (sementes, anéis...), em volta do meio dela */
  function fatia(rx, ry, alt, lado, topo, extra) {
    const L = cores(lado[0], lado[1]), C = cores(topo[0], topo[1]);
    return guarda(e => {
      const k = e === 4 ? .9 : 1, x = rx * k, y = -alt - ry;          // (queimada, encolhe um pouco)
      return sombra(x, ry) + p(`M${n(-x)} ${y} V ${-ry} A ${n(x)} ${ry} 0 0 0 ${n(x)} ${-ry} V ${y} Z`, L[e], 4) + elipse(0, y, x, ry, C[e], 4) +
        em(0, y, k, (extra ? extra(e, C[e], L[e]) : '') + (e === 2 ? fe(-x * .35, -ry * .3, x * .28, ry * .22, '#fff', .45) : '') + (e === 4 ? rachado(rx) : ''));
    });
  }
  const pontinhos = (lista, cor, r = 2.2) => lista.map(([x, y]) => fc(x, y, r, cor)).join('');

  const DE_LADO = {
    // ---- as rodelas da horta
    tomate: { pedaco: fatia(34, 10, 9, ['#D5262A', '#96501A'], ['#FF6852', '#F26E2E'], (e, c) => elipse(0, 0, 9, 3, mix(c, '#FFE8C8', e < 3 ? .55 : .2), 0) +
      [[-18, 0], [18, 0], [0, -5.5], [0, 5.5]].map(([x, y]) => fe(x, y, 7, 2.6, mix(c, e < 3 ? '#C4201C' : '#1B1517', .5))).join('') + pontinhos([[-20, 0], [-15, 1], [16, -1], [21, 0], [-2, -5], [3, 5]], e < 3 ? '#FFE78F' : '#30170E', 1.4)) },
    cebola: { pedaco: fatia(33, 10, 8, ['#9A63B8', '#A8641E'], ['#F8F0FA', '#F2C46C'], (e, c, lado) => [[25, 7.4], [16, 4.6], [7, 2]].map(([a, b]) => `<ellipse cx="0" cy="0" rx="${a}" ry="${b}" fill="none" stroke="${mix(lado, c, .25)}" stroke-width="2.6"/>`).join('')) },
    cenoura: { pedaco: fatia(22, 7, 9, ['#E06A14', '#B9581A'], ['#FF9A3C', '#EE8424'], (e, c) => fe(0, 0, 9, 3, mix(c, '#FFD27A', e < 3 ? .6 : .15)) + l('M-15 0 H -11 M11 0 H 15 M0 -4.6 V -3.4 M0 3.4 V 4.6', mix(c, '#8A3A0A', .5), 1.8)) },
    batata: { pedaco: fatia(32, 9.5, 8, ['#C39A4E', '#A9661E'], ['#FBEFB4', '#EDB248'], (e, c) => pontinhos([[-14, -2], [9, 3], [15, -3], [-4, 4]], mix(c, '#8A5A1A', .45), 1.6)) },
    banana: { pedaco: fatia(21, 7, 8, ['#EFCB4E', '#BE7E22'], ['#FFF3C4', '#EFBC56'], (e, c) => pontinhos([[-5, 0], [5, 0], [0, -2.4]], mix(c, '#6E4E22', .7), 1.5)) },
    // ---- a despensa
    pao: { pedaco: fatia(44, 11, 13, ['#C0803A', '#93581E'], ['#F7E3BA', '#E3A84C'], (e, c) => pontinhos([[-22, -2], [-6, 3], [12, -3], [26, 2], [2, -5]], mix(c, '#9A6A2A', .4), 1.8)) },
    panqueca: { pedaco: fatia(56, 12, 6, ['#E6C56E', '#AE6E24'], ['#FFEBB0', '#E8A648'], (e, c) => (e >= 1 ? [[-26, -2, 9, 3], [14, 3, 12, 3.6], [30, -4, 7, 2.4]].map(([x, y, a, b]) => fe(x, y, a, b, mix(c, '#8A4E14', .35))).join('') : '')) },
  };

  /* O QUEIJO: a fatia deitada; do "no ponto" em diante derrete e escorre pela beirada. */
  const QJ_L = cores('#F0AC18', '#D98A16'), QJ_C = cores('#FFD94A', '#FFC43A');
  DE_LADO.queijo = { pedaco: guarda(e => {
    const der = e >= 2 && e < 4, y = der ? -9 : -15;
    let s = sombra(38, 9);
    s += der ? p(`M-38 ${y} Q -42 -2 -34 0 Q -26 2 -22 -4 Q -12 3 -2 -3 Q 10 4 20 -3 Q 30 3 38 -2 Q 42 -6 38 ${y} Z`, QJ_L[e], 4)
      : p(`M-36 ${y} V -9 A 36 9 0 0 0 36 -9 V ${y} Z`, QJ_L[e], 4);
    s += elipse(0, y, der ? 38 : 36, 9, QJ_C[e], 4);
    s += [[-16, -1, 5, 2], [8, 3, 6, 2.2], [18, -3, 3.5, 1.5]].map(([x, yy, a, b]) => fe(x, y + yy, a, b, mix(QJ_C[e], '#B56E0A', .5))).join('');
    return s + (e === 2 ? fe(-14, y - 3, 9, 2, '#fff', .5) : '') + (e === 4 ? em(0, y, 1, rachado(34)) : '');
  }) };

  /* O BIFE: uma posta grossa, com a capa de gordura numa ponta e, selado, as marcas da grelha em cima. */
  const BF = cores('#D8475C', '#8A4A2A'), BF_LUZ = cores('#F27A86', '#B06A3C'), BF_GORD = cores('#FFDCD4', '#F0BE74');
  DE_LADO.bife = { pedaco: guarda(e => {
    const k = e === 4 ? .92 : 1;
    let s = sombra(56 * k, 12);
    s += em(0, 0, k, p('M-56 -7 Q -61 -28 -34 -33 Q 6 -40 42 -32 Q 62 -26 58 -9 Q 54 0 4 0 Q -50 0 -56 -7 Z', BF[e], 4.5) +
      f('M-50 -12 Q -52 -27 -32 -29 Q 6 -35 40 -28 Q 30 -24 0 -25 Q -34 -25 -50 -12 Z', BF_LUZ[e], e < 4 ? .7 : .15) +
      p('M-56 -7 Q -61 -28 -34 -33 Q -42 -22 -42 -4 Q -52 -2 -56 -7 Z', BF_GORD[e], 3.5) +
      (e >= 1 && e < 4 ? l('M-22 -31 l -8 9 M-2 -33 l -8 9 M18 -33 l -8 9 M38 -30 l -8 9', mix(BF[e], '#1B1012', .7), 3.6) : '') +
      (e === 2 ? fe(8, -30, 16, 2.4, '#fff', .35) : '') + (e === 4 ? em(4, -16, 1, rachado(40)) : ''));
    return s;
  }) };

  /* O OVO: frito, a clara baixinha de beirada ondulada com a gema em morro; mexido, um montinho fofo. */
  const OV_CL = ['#F4F8FE', '#FFFFFF', '#FFFDF4', '#F2D9A6', CARVAO], OV_BEIRA = ['#D5DCEA', '#E6EBF5', '#E9C98A', '#9A5E2A', '#0F0B0C'], OV_GEMA = cores('#FFB61E', '#F09A14');
  const MX = cores('#FFE27A', '#F2C038'), MX_S = cores('#F2C23C', '#C98A1C');
  DE_LADO.ovo = {
    pedaco: guarda(e => sombra(52, 8) +
      p('M-54 -2 Q -58 -11 -44 -12 Q -34 -17 -22 -13 Q -8 -17 6 -13 Q 22 -17 34 -12 Q 50 -13 54 -5 Q 56 0 40 0 H -40 Q -52 0 -54 -2 Z', OV_CL[e], 4) +
      f('M-48 -3 Q -30 -1 0 -2 Q 30 -1 50 -4 Q 52 0 40 0 H -40 Q -50 0 -48 -3 Z', OV_BEIRA[e]) +
      p('M-19 -13 Q -20 -35 0 -35 Q 20 -35 19 -13 Q 0 -9 -19 -13 Z', OV_GEMA[e], 4) + (e < 4 ? fe(-7, -27, 6, 3.4, '#fff', .7) : rachado(14))),
    mexido: guarda(e => sombra(46, 9) +
      p('M-46 -4 Q -52 -18 -36 -22 Q -34 -36 -16 -32 Q -6 -44 10 -34 Q 28 -40 32 -24 Q 50 -22 46 -6 Q 42 0 0 0 Q -40 0 -46 -4 Z', MX[e], 4) +
      l('M-30 -14 Q -22 -22 -12 -14 M-4 -24 Q 6 -32 14 -22 M16 -10 Q 26 -18 34 -10 M-14 -6 Q -4 -12 6 -6', MX_S[e], 3.4) + (e === 2 ? fe(-18, -26, 7, 3, '#fff', .5) : '')),
  };

  /* O BOLO: a forma de alumínio de lado e a massa por cima — rasa e lisa crua, crescendo, um morro dourado e rachado no
     ponto, marrom tostado, e preto e murcho queimado. */
  const BOLO = ['#FFEBB0', '#F8DC8C', '#E9A84A', '#9A5E2A', '#2E2623'], BOLO_S = ['#F3D98A', '#E6BE5E', '#C97E2A', '#5E3618', '#17110F'], ALTO = [5, 15, 27, 27, 20];
  DE_LADO.panqueca.bolo = guarda(e => {
    const h = ALTO[e];
    let s = sombra(60, 10);
    s += p(`M-55 -30 Q -52 ${-30 - h * 1.25} -14 ${-30 - h * 1.3} Q 8 ${-30 - h * 1.5} 30 ${-30 - h * 1.2} Q 54 ${-30 - h} 55 -30 Z`, BOLO[e], 4.5);
    if (e >= 1) s += f(`M-50 -31 Q -48 ${-30 - h * .5} -30 ${-30 - h * .55} Q -44 ${-30 - h * .2} -50 -31 Z`, BOLO_S[e], .7);
    if (e >= 2) s += l(`M-18 ${-30 - h * 1.1} l 9 6 l 9 -5 l 10 6`, BOLO_S[e], 3.2);            // o rachadinho de cima
    if (e === 2) s += fe(-22, -30 - h * .95, 10, 3, '#FFF0B8', .6);
    s += p('M-62 -32 H 62 L 53 -3 Q 52 0 48 0 H -48 Q -52 0 -53 -3 Z', '#D3DCE7', 4.5) + f('M-56 -28 H -44 L -40 -4 H -48 Z', '#fff', .7) + f('M40 -28 H 56 L 49 -4 H 42 Z', '#A3B2C5', .8);   // a forma
    s += `<rect x="-65" y="-36" width="130" height="8" rx="4" fill="#E4EBF5" stroke="${T}" stroke-width="4"/>`;       // a aba da forma
    return s;
  });

  Object.keys(DE_LADO).forEach(id => { if (COZ.ING[id]) COZ.ING[id].deLado = DE_LADO[id]; });
})();
