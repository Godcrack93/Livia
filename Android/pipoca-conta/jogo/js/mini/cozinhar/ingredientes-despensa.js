/* Mundo da Pipoca — minijogo de COZINHAR: os ingredientes da despensa (COZINHAR.md, seções 2, 4 e 8).
   pão, queijo, milho de pipoca, manteiga e massa de panqueca, no mesmo contrato de ingredientes.js:
   PC.cozinhar.ingrediente(id, { nome, classe, raio, silhueta, inteiro(), pedaco(e), naGaveta, naTabela }).
   Tudo VISTO DE CIMA, em volta de (0, 0), no tamanho da cena (o fundo da frigideira tem 122 de raio).
   Os 5 estados (0 cru, 1 selando, 2 no ponto, 3 tostado, 4 queimado) são desenhos de verdade: muda a cor, a borda
   (que cozinha primeiro), o brilho (cru é úmido; queimado é opaco), e aparecem marcas, bolhas, rachaduras e furos.
   Sem filtros, sem sombra no chão (quem desenha a sombra é a cena) e sem Math.random (só o sorteio repetível). */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, p, l, f, fe, fr, c, em, tom, n } = CASA;
  const COZ = PC.cozinhar;
  const { fc, anel, arco, contorno, sorteio, degrade, novoId } = COZ.arte.ajuda;
  const FUNDO = '#2A2836';                    // o fundo da frigideira (aparece nos furos do que queimou)
  const CINZA = '#5B4F52', CARVAO = '#17110F', FULIGEM = '#40373A';

  // ---------------------------------------------------------------- ajudantes
  const op = v => (v < 1 ? ` opacity="${v}"` : '');
  /** a mesma forma, só o traço, encolhida: a borda que cozinha primeiro */
  const beira = (d, cor, sw, o = 1, k = .9) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${sw}" stroke-linejoin="round"${op(o)} transform="scale(${k})"/>`;
  /** a mesma forma, cheia e encolhida (o miolo dentro da casca; a face clara puxada para cima) */
  const dentro = (d, cor, k, o = 1, dx = 0, dy = 0) => `<path d="${d}" fill="${cor}"${op(o)} transform="translate(${dx} ${dy}) scale(${k})"/>`;
  /** uma mancha redonda e meio torta (poça, disco de massa): raio, o quanto ondula (amp) e quantas ondas */
  const mancha = (raio, amp, ondas, fase = 0, N = 16) => {
    const pt = k => { const a = k * 6.2832 / N, q = raio * (1 + amp * Math.sin(a * ondas + fase) + amp * .5 * Math.sin(a * (ondas + 2) + fase * 2.3)); return [Math.cos(a) * q, Math.sin(a) * q]; };
    const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = meio(pt(N - 1), pt(0));
    let d = `M${n(m0[0])} ${n(m0[1])}`;
    for (let k = 0; k < N; k++) { const a = pt(k), m = meio(a, pt(k + 1)); d += ` Q ${n(a[0])} ${n(a[1])} ${n(m[0])} ${n(m[1])}`; }
    return d + ' Z';
  };
  /** uma elipse sem contorno, girada (as manchas do rendado) */
  const fer = (x, y, rx, ry, cor, o, rot) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${cor}"${op(o)} transform="rotate(${n(rot)} ${n(x)} ${n(y)})"/>`;
  /** um furo de queimado: mostra o fundo da frigideira */
  const furo = (x, y, q) => fc(x, y, q, FUNDO) + anel(x, y, q, CARVAO, 3);
  /** uma bolha cheia, com aro e pontinho de luz */
  const bolha = (x, y, q, cor, aro) => fc(x, y, q, cor) + anel(x, y, q, aro, 2.2) + fc(x - q * .3, y - q * .3, q * .3, '#fff', .9);
  /** o contorno mais fraco (o que ainda é líquido e meio transparente) */
  const contornoLeve = (d, sw, o) => contorno(d, sw).replace('<path ', `<path opacity="${o}" `);
  /** pontos espalhados dentro de um raio, sempre os mesmos (o rendado, as bolhas, as manchas): [x, y, sorte, sorte] */
  const espalha = (semente, quantos, raio, miolo = 0) => {
    const rnd = sorteio(semente), pts = [];
    for (let k = 0; k < quantos; k++) { const a = k * 2.39996 + rnd() * .5, d = miolo + (raio - miolo) * Math.sqrt((k + .6) / quantos); pts.push([Math.cos(a) * d, Math.sin(a) * d, rnd(), rnd()]); }
    return pts;
  };

  // ================================================================ pão
  /* inteiro: um pão francês (uns 130 × 70), casca dourada e a pestana (o corte comprido, mais claro) no meio.
     pedaco: a fatia oval (84 × 64): casca na borda, miolo com alvéolos.
     cru: miolo claro e macio · selando: seca e amarela, a beira do miolo doura · no ponto: dourado, 2 marcas de chapa
     e manteiga brilhando · tostado: marrom, manchas escuras · queimado: carvão, borda cinza, rachado. */
  const PAO = 'M-65 2 Q -66 -22 -34 -31 Q 4 -40 40 -30 Q 66 -22 65 0 Q 64 24 34 32 Q -4 40 -38 30 Q -64 22 -65 2 Z';
  const FATIA = 'M-42 2 Q -44 -22 -20 -30 Q 6 -36 28 -26 Q 44 -16 42 6 Q 40 26 14 31 Q -14 35 -32 24 Q -42 16 -42 2 Z';
  const ALVEOLOS = [[-18, -8, 5, 3.5], [4, -13, 4, 3], [16, 3, 5.5, 4], [-5, 9, 4.5, 3], [-23, 9, 3, 2.2], [9, 17, 3.5, 2.5], [24, -9, 3, 2.2], [-7, -19, 2.6, 2]];
  const PAO_COR = [
    { casca: '#DB9A42', miolo: '#FFF8E6', beira: '#F8E6BC', furo: '#EAD2A2', marca: null, brilho: .6 },
    { casca: '#CB8430', miolo: '#F9DC8C', beira: '#E7AE48', furo: '#D8A648', marca: null, brilho: .22 },
    { casca: '#B56C26', miolo: '#F5BB48', beira: '#DB8C2A', furo: '#C97E22', marca: '#9A561C', brilho: .55 },
    { casca: '#693A1C', miolo: '#B06A2A', beira: '#7A4219', furo: '#6C3814', marca: '#4A2610', brilho: .1 },
    { casca: '#151012', miolo: '#2B2326', beira: CINZA, furo: '#151012', marca: null, brilho: 0 },
  ];
  function paoFatia(e) {
    const C = PAO_COR[e];
    let s = f(FATIA, C.casca) + dentro(FATIA, C.miolo, .83) + beira(FATIA, C.beira, e === 0 ? 6 : 8, e === 0 ? .6 : .85, e === 0 ? .75 : .74);     // a beira do miolo seca primeiro
    if (e === 1) s += fe(6, 4, 18, 11, '#F3C766', .45);
    if (e === 3) s += fe(-14, -10, 12, 7, C.furo, .65) + fe(14, 12, 13, 7, C.furo, .65) + fe(19, -10, 7, 5, C.furo, .55);  // manchas escuras
    s += ALVEOLOS.map(([x, y, rx, ry]) => fe(x, y, rx, ry, C.furo, .92)).join('');
    if (C.marca) s += l('M-24 12 L 2 -19', C.marca, 6) + l('M-2 21 L 25 -11', C.marca, 6);                             // as marcas de chapa
    if (e === 2) s += fe(-13, -7, 11, 6.5, '#FFE27A', .92) + fe(-16, -9, 4.5, 2.2, '#fff', .9) + fe(15, 9, 8, 5, '#FFE27A', .92) + fe(13, 7.5, 3, 1.6, '#fff', .9) +
      fc(27, -2, 2.4, '#FFF0B0', .9) + fc(-27, 2, 2, '#FFF0B0', .9);                                                    // a manteiga derretida brilhando
    if (e === 4) s += l('M-27 -5 L -11 -2 L -3 -15 M-11 -2 L -5 12 L 11 8 L 24 14 M11 8 L 17 -9', CINZA, 2.5) + fe(-15, 15, 8, 4, FULIGEM) + fe(17, -15, 7, 3.5, FULIGEM);
    if (C.brilho && e !== 2) s += fe(-12, -15, 13, 5, '#fff', C.brilho) + fe(16, 14, 6, 2.5, '#fff', C.brilho * .5);
    if (e < 4) s += l('M-38 -5 Q -38 -20 -21 -27', '#fff', 2.6).replace('<path ', `<path opacity="${e === 3 ? .15 : .45}" `);                                           // a luz na casca
    return s + contorno(FATIA);
  }
  function paoInteiro() {
    let s = f(PAO, '#E2A24C') + beira(PAO, '#BB762C', 11, .5, .9);
    s += f('M-52 -8 Q -32 -26 4 -29 Q 34 -30 53 -17 Q 30 -23 2 -21 Q -28 -19 -52 -8 Z', '#F6CC80', .9);               // a luz do alto
    s += f('M-50 14 Q -30 28 2 30 Q 32 30 52 16 Q 30 24 2 24 Q -28 23 -50 14 Z', '#B56C26', .55);                     // o lado de baixo, mais assado
    s += f('M-46 7 Q -2 -19 47 -7 Q 6 13 -46 7 Z', '#FCE9B8') + l('M-46 7 Q -2 -19 47 -7', '#B9722A', 4) + l('M-46 7 Q 6 13 47 -7', '#D08A38', 2.5);   // a pestana
    s += l('M-26 3 Q 2 -8 30 -5', '#FFF8E2', 3) + l('M-14 6 Q 4 2 20 0', '#EFCF90', 2.5);
    s += [[-40, -12], [-22, -21], [28, -22], [44, 8], [-30, 20], [14, 22]].map(([x, y]) => fc(x, y, 1.8, '#FFF6DE', .75)).join('');   // farinha
    s += fe(-24, -22, 13, 3.5, '#fff', .5) + fc(22, -24, 2.5, '#fff', .6);
    return em(0, 0, 1, s + contorno(PAO), -10);
  }
  COZ.ingrediente('pao', { nome: 'pão', classe: 'leve', raio: 36, silhueta: FATIA, inteiro: paoInteiro, pedaco: paoFatia, naGaveta: .66, naTabela: 1.8 });

  // ================================================================ queijo
  /* inteiro: uma cunha de queijo amarelo com furos (uns 100 × 90), a casca alaranjada na curva.
     pedaco: a fatia fina (72 × 72), que DERRETE.
     cru: quadrada e firme, 2 furinhos · selando: amolece (os cantos arredondam, abaula e brilha) · no ponto: uma poça
     redonda um pouco maior, brilhante, com bolhinhas e borda dourada · tostado: crosta dourado-marrom, rendada, com
     bolhas estouradas · queimado: crosta preta, rachada, com furos que mostram a frigideira. */
  const CUNHA_TOPO = 'M-50 0 L 22 -42 Q 60 -10 40 30 Z';
  const CUNHA = 'M-50 0 L 22 -42 Q 60 -10 40 30 L 40 42 L -50 12 Z';
  const QUEIJO_FORMA = [
    'M-31 -35 H 31 Q 35 -35 35 -31 V 31 Q 35 35 31 35 H -31 Q -35 35 -35 31 V -31 Q -35 -35 -31 -35 Z',
    'M-25 -37 Q 0 -41 25 -37 Q 36 -35 38 -25 Q 41 0 38 25 Q 36 36 25 38 Q 0 41 -25 38 Q -36 36 -38 25 Q -41 0 -38 -25 Q -36 -36 -25 -37 Z',
    mancha(44, .05, 3, .4), mancha(45, .07, 5, 1.1, 20), mancha(45, .07, 5, 1.1, 20),
  ];
  const QUEIJO_COR = [
    { massa: '#FFD23F', luz: '#FFE27A', beira: '#F2B21C', brilho: .5 },
    { massa: '#FFCB30', luz: '#FFE06A', beira: '#F5B01E', brilho: .8 },
    { massa: '#FFC62A', luz: '#FFE078', beira: '#EE9A1C', brilho: .85 },
    { massa: '#D98A2B', luz: '#EFB44C', beira: '#9C5A1E', brilho: .2 },
    { massa: '#2B2326', luz: '#3A3033', beira: '#151012', brilho: 0 },
  ];
  /** um furinho do queijo (não atravessa: é uma covinha mais escura, com a sombra em cima e a luz embaixo) */
  const covinha = (x, y, rx, ry) => fe(x, y, rx, ry, '#EDA91C') + arco(x, y + 1, Math.min(rx, ry) * .9, 200, 320, '#C98512', 2.4, .9) + arco(x, y - .5, Math.min(rx, ry) * .95, 30, 130, '#FFEFA6', 1.8, .9);
  function queijoFatia(e) {
    const C = QUEIJO_COR[e], D = QUEIJO_FORMA[e];
    let s = f(D, e < 2 ? C.beira : C.massa);
    if (e === 0) s += dentro(D, C.massa, .95, 1, -1.5, -1.5) + dentro(D, C.luz, .72, .55, -3, -3) + covinha(-13, -7, 7, 7) + covinha(14, 14, 5, 5) +
      fr(-27, -30.5, 44, 3.5, '#fff', 1.75, .65) + fr(-30.5, -23, 3, 20, '#fff', 1.5, .5);
    if (e === 1) s += dentro(D, C.massa, .96, 1, -1, -1) + dentro(D, C.luz, .7, .7, -2, -2) + covinha(-13, -6, 6.5, 4.5) + covinha(14, 14, 4.2, 3) +
      arco(0, 0, 27, 198, 255, '#fff', 6, C.brilho) + fe(17, -15, 5, 2.5, '#fff', .6);
    if (e === 2) s += beira(D, C.beira, 9, .85, .91) + f(mancha(25, .1, 3, 2), C.luz, .75) +
      [[-17, -9, 6], [13, -19, 4], [19, 12, 7], [-9, 20, 4.5], [-28, 9, 3], [3, 1, 3.2]].map(([x, y, q]) => bolha(x, y, q, C.luz, C.beira)).join('') +
      arco(0, 0, 31, 200, 250, '#fff', 7, C.brilho) + arco(0, 0, 32, 28, 55, '#fff', 4, .45);
    if (e === 3) s += beira(D, C.beira, 12, .85, .88) + fe(-10, -12, 15, 9, C.luz, .8) + fe(14, 10, 12, 8, C.luz, .8) + fe(-16, 16, 8, 5, C.luz, .7) +
      [[-19, -3, 6], [10, -18, 5], [20, 14, 6.5], [-6, 19, 4.5], [3, 0, 4]].map(([x, y, q]) => fc(x, y, q, '#B96A20') + anel(x, y, q, '#8A4A1C', 2.6) + arco(x, y, q * .55, 20, 120, '#F4C566', 2, .9)).join('') +   // bolhas estouradas
      [[-33, -16, 3.2], [30, -20, 2.8], [34, 8, 3], [-24, 31, 2.8], [8, 36, 2.6]].map(([x, y, q]) => fc(x, y, q, FUNDO) + anel(x, y, q, C.beira, 2)).join('') +    // a renda da borda
      fe(-14, -17, 8, 3, '#fff', C.brilho);
    if (e === 4) s += beira(D, C.beira, 12, .9, .88) + beira(D, CINZA, 2.5, .8, .95) +
      [[-18, -8, 8], [15, -17, 6], [18, 15, 7.5], [-8, 21, 5.5], [-31, 14, 4], [32, -3, 4], [0, 2, 4]].map(([x, y, q]) => furo(x, y, q)).join('') +
      l('M-36 -18 L -24 -22 M-8 -8 L 4 -12 L 8 -24 M4 -12 L 10 2 M26 28 L 32 20 M-22 6 L -14 12 L -20 24', CINZA, 2.5) + fe(2, -30, 9, 3.5, FULIGEM) + fe(30, 6, 3, 6, FULIGEM);
    return s + contorno(D);
  }
  function queijoInteiro() {
    let s = f(CUNHA, '#EFAC1C') + f(CUNHA_TOPO, '#FFD54A');
    s += f('M-36 -3 L 20 -36 Q 31 -27 37 -15 Q 6 -14 -36 -3 Z', '#FFE98A', .8);                                        // a luz no alto da fatia
    s += l('M22 -42 Q 60 -10 40 30', '#F2921C', 8) + l('M24 -36 Q 52 -10 37 24', '#FFB84A', 2.5);                     // a casca, na curva
    s += l('M40 30 V 42', '#D98512', 6) + l('M-48 1.5 L 38 30', '#FFE98A', 3);
    s += covinha(-8, -6, 8, 8) + covinha(20, -4, 6, 6) + covinha(9, -25, 4.5, 4.5) + covinha(-27, -1, 3.6, 3.6) + covinha(24, 15, 4, 4);
    s += fe(-8, 20.5, 6, 3.4, '#D08A12') + fe(-30, 10.5, 3.2, 2, '#D08A12') + fe(22, 33, 4.5, 2.8, '#D08A12');         // os furos da lateral
    s += fer(-20, -13, 9, 2.4, '#fff', .7, -30);
    return s + contorno(CUNHA);
  }
  COZ.ingrediente('queijo', { nome: 'queijo', classe: 'derrete', raio: 38, silhueta: QUEIJO_FORMA[1], inteiro: queijoInteiro, pedaco: queijoFatia, naGaveta: .85, naTabela: 1.6 });

  // ================================================================ milho de pipoca
  /* inteiro: uma tigelinha (raio 44) cheia de grãos amarelo-ouro. pedaco: UM grão, que vira UMA pipoca.
     cru: o grão em gota, amarelo-ouro, pontinha branca · selando: o grão quente, alaranjado, brilhando, com um halo
     em volta e a casca começando a rachar · no ponto: ESTOUROU, um tufo branco-creme de gominhos com pintinhas de
     manteiga e um pedacinho da casca · tostado: as pontas bege-marrons · queimado: a pipoca preta. */
  const GRAO = 'M0 -14 Q 5 -13 9 -3 Q 13 7 6 12 Q 0 15 -6 12 Q -13 7 -9 -3 Q -5 -13 0 -14 Z';
  const GRAO_PONTA = 'M0 -14 Q 5 -13 7 -7 Q 0 -4 -7 -7 Q -5 -13 0 -14 Z';
  const GRAO_SOMBRA = 'M9 -3 Q 13 7 6 12 Q 0 15 -6 12 Q 4 10 6 1 Q 7 -3 9 -3 Z';
  const TUFO = 'M-16 7 C -30 5 -29 -14 -15 -13 C -17 -26 0 -29 3 -18 C 5 -26 16 -23 15 -13 C 24 -16 30 -4 21 2 C 29 7 23 20 11 15 C 9 25 -5 27 -5 16 C -9 23 -22 18 -16 7 Z';
  const TUFO_VINCOS = 'M-15 -13 Q -11 -12 -9 -8 M3 -18 Q 2 -14 3 -11 M15 -13 Q 12 -12 11 -9 M21 2 Q 17 1 15 3 M11 15 Q 9 13 8 10 M-5 16 Q -5 13 -4 11 M-16 7 Q -13 7 -11 5 M-10 -1 Q -5 -9 3 -5 Q 9 -8 12 -1 M-7 8 Q -1 3 5 7';
  const MILHO_COR = [
    { grao: '#FFC21E', sombra: '#F09A12', luz: '#FFDC5E', ponta: '#FFF8E8' },
    { grao: '#FFA51E', sombra: '#F07A12', luz: '#FFCB52', ponta: '#FFF1C8' },
    { tufo: '#FFF8E8', sombra: '#EBD9B4', vinco: '#DFC99E', casca: '#F2A91B', brilho: .95 },
    { tufo: '#F6E6C2', sombra: '#D6B482', vinco: '#B98E58', casca: '#B86A1A', brilho: .3 },
    { tufo: '#2E2629', sombra: '#151012', vinco: '#54484B', casca: '#3A3033', brilho: 0 },
  ];
  /** o grão: sw = o contorno (o grãozinho da tigela usa um mais fino) */
  function grao(C, sw = 4) {
    return f(GRAO, C.grao) + f(GRAO_SOMBRA, C.sombra, .85) + fe(-2, 3, 4.5, 6, C.luz, .9) + f(GRAO_PONTA, C.ponta) + contorno(GRAO, sw);
  }
  function milhoPedaco(e) {
    const C = MILHO_COR[e];
    if (e === 0) return grao(C) + fe(-4, 0, 2.2, 3.6, '#fff', .8);
    if (e === 1) {
      const id = novoId();                                                                                             // o halo quente
      return '<defs>' + degrade(id, [[.35, '#FFB347', .85], [.7, '#FF8A3C', .4], [1, '#FF8A3C', 0]]) + `</defs><circle r="27" fill="url(#${id})"/>` +
        l('M-17 -17 l -3 -3 M17 -17 l 3 -3 M-22 8 l -4 2 M22 8 l 4 2', '#FFD27A', 2.6) +
        em(0, 0, 1.12, grao(C) + fe(-4, 0, 2.8, 4.6, '#fff', .95) + fc(4, 6, 1.5, '#fff', .75));
    }
    // a pipoca estourada
    let s = f(TUFO, C.sombra) + dentro(TUFO, C.tufo, .9, 1, -2, -2.5);
    if (e === 3) s += beira(TUFO, '#C08A4C', 8, .7, .86) + [[-7, -20, 6, 3.2], [22, -7, 3.4, 5], [2, 19, 5, 3.2], [-23, -4, 3, 6], [20, 10, 3.4, 4], [-13, 15, 4, 3]].map(([x, y, rx, ry]) => fe(x, y, rx, ry, '#9C6220', .75)).join('');
    if (e === 4) s += beira(TUFO, CINZA, 2.5, .85, .84);
    s += l(TUFO_VINCOS, C.vinco, 2.5);
    if (e < 4) s += fe(-16, 0, 4, 3, '#FFD94A', e === 2 ? .95 : .55) + fe(8, -14, 3.2, 2.4, '#FFD94A', e === 2 ? .95 : .55) + fe(2, 15, 3.2, 2.2, '#FFD94A', e === 2 ? .9 : .5) + fc(17, 8, 1.8, '#FFD94A', e === 2 ? .9 : .5);   // pintinhas de manteiga
    else s += l('M-22 -6 L -16 -2 M-4 -22 L -2 -15 M22 -8 L 16 -4 M4 20 L 1 14', CINZA, 2) + fe(16, 8, 4, 2.4, FULIGEM) + fe(-12, 12, 3.4, 2, FULIGEM) + fe(-18, -8, 3, 4, FULIGEM);
    s += fe(-1, 1.5, 4.6, 3, C.casca) + arco(-1, 1.5, 3.4, 20, 150, tom(C.casca, -.25), 1.8, .9);   // o pedacinho da casca
    if (C.brilho) s += fe(-21, -8, 2.6, 4.5, '#fff', C.brilho) + fe(-8, -21, 4.5, 2, '#fff', C.brilho * .8) + fc(21, -9, 1.8, '#fff', C.brilho * .8);
    return s + contorno(TUFO, 4);
  }
  function milhoInteiro() {
    const rnd = sorteio(23), COR = '#2EC4B6', TONS = ['#FFC21E', '#FFB41E', '#FFD03A'];
    let s = c(0, 0, 40, COR, 4.1) + arco(0, 0, 35.6, 185, 285, tom(COR, .5), 4, .95) + arco(0, 0, 35.6, 15, 80, tom(COR, -.22), 4, .9);
    s += fc(0, 0, 31, '#C97E12');
    const lugares = [];
    for (let k = 0; k < 13; k++) { const a = k * 6.2832 / 13; lugares.push([Math.cos(a) * 22.5, Math.sin(a) * 22.5]); }
    for (let k = 0; k < 7; k++) { const a = k * 6.2832 / 7 + .4; lugares.push([Math.cos(a) * 11.5, Math.sin(a) * 11.5]); }
    lugares.push([0, 0]);
    lugares.forEach(([x, y], k) => {
      const cor = TONS[k % 3];
      s += em(x + (rnd() - .5) * 3, y + (rnd() - .5) * 3, .5, grao({ grao: cor, sombra: '#F09A12', luz: '#FFE06A', ponta: '#FFF8E8' }, 3.6) + fe(-4, 0, 2.2, 3.6, '#fff', .8), Math.round(rnd() * 360));
    });
    s += arco(0, 0, 27.5, 180, 280, T, 7, .16);                                                                        // a sombra da parede da tigela
    return em(0, 0, 1.1, s + anel(0, 0, 31, T, 3.2));                                                                  // (desenhada com raio 40, ampliada para 44)
  }
  COZ.ingrediente('milho', { nome: 'milho', classe: 'grao', raio: 13, silhueta: GRAO, inteiro: milhoInteiro, pedaco: milhoPedaco, naGaveta: .95, naTabela: 2.4 });

  // ================================================================ manteiga
  /* inteiro: o tablete no papel meio aberto (uns 110 × 75): papel branco-prateado com a dobra, o tablete aparecendo.
     pedaco: o cubinho, que DERRETE.
     cru: cubinho firme (46 × 46), a face de cima mais clara · selando: o cubo menor, numa pocinha brilhante ·
     no ponto: a poça derretida dourado-clara (raio 46), meio transparente, com bolhinhas miúdas e brilho ·
     tostado: dourada demais, poça âmbar com espuma na borda e pintinhas marrons · queimado: poça marrom quase preta,
     seca, com pintas pretas. */
  const CUBO = 'M-15 -23 H 15 Q 23 -23 23 -15 V 15 Q 23 23 15 23 H -15 Q -23 23 -23 15 V -15 Q -23 -23 -15 -23 Z';
  const POCINHA = mancha(34, .06, 3, .5, 14), POCA = mancha(46, .05, 4, 1.2, 18);
  const TABLETE = 'M-24 -28 H 45 Q 54 -28 54 -19 V 19 Q 54 28 45 28 H -24 Z';
  const PAPEL = 'M-46 -33 H 4 L -4 -17 L 7 -3 L -5 12 L 5 33 H -46 Q -55 33 -55 24 V -24 Q -55 -33 -46 -33 Z';
  const MANTEIGA_COR = [
    null, null,
    { poca: '#FFD652', beira: '#F5B426', luz: '#FFEFA4', pinta: null },
    { poca: '#E39A22', beira: '#B4661A', luz: '#F2B640', pinta: '#7A421A' },
    { poca: '#4A2C1A', beira: '#1E1410', luz: '#5E3A22', pinta: '#0F0A0A' },
  ];
  /** o cubinho (a face clara puxada para cima e para a esquerda) */
  const cubinho = () => f(CUBO, '#F0AE1C') + dentro(CUBO, '#FFD94A', .9, 1, -2.3, -2.3) + fr(-18, -19, 29, 9, '#FFF0A0', 4.5, .95) + fe(-13, -5, 2.4, 4.5, '#fff', .7) + contorno(CUBO);
  function manteigaPedaco(e) {
    if (e === 0) return cubinho();
    if (e === 1) return f(POCINHA, '#FFE066', .88) + beira(POCINHA, '#FFF3B4', 5, .8, .86) + arco(0, 0, 26, 200, 250, '#fff', 4.5, .8) + fc(22, 12, 2.4, '#fff', .7) +
      contornoLeve(POCINHA, 4, .7) + fe(3, 3, 19, 18, '#F2B21C', .55) + em(1, 0, .68, cubinho());
    const C = MANTEIGA_COR[e], rnd = sorteio(41 + e);
    let s = f(POCA, C.poca, e === 2 ? .9 : 1) + beira(POCA, C.beira, e === 2 ? 6 : 9, e === 2 ? .6 : .8, .92) + f(mancha(27, .1, 3, 2.2), C.luz, e === 4 ? .5 : .75);
    if (e === 2) {
      for (let k = 0; k < 13; k++) { const a = rnd() * 6.2832, d = 8 + rnd() * 28, q = 1.6 + rnd() * 2.2; s += anel(Math.cos(a) * d, Math.sin(a) * d, q, '#fff', 1.6, .9); }   // bolhinhas miúdas
      s += arco(0, 0, 33, 198, 252, '#fff', 7, .85) + arco(0, 0, 34, 25, 52, '#fff', 4, .5) + fe(14, -16, 7, 3, '#fff', .55);
    }
    if (e === 3) {
      for (let k = 0; k < 22; k++) { const a = k * 6.2832 / 22 + rnd() * .12, d = 37 + rnd() * 3.5, q = 2.2 + (k % 3) * 1.1; s += fc(Math.cos(a) * d, Math.sin(a) * d, q, '#FFF1C8', .95) + anel(Math.cos(a) * d, Math.sin(a) * d, q, '#D49A3C', 1.3); }   // a espuma na borda
      for (let k = 0; k < 12; k++) { const a = rnd() * 6.2832, d = rnd() * 26; s += fc(Math.cos(a) * d, Math.sin(a) * d, 1.5 + rnd() * 1.4, C.pinta, .9); }             // as pintinhas marrons
      s += arco(0, 0, 28, 205, 245, '#fff', 4, .4);
    }
    if (e === 4) {
      s += beira(POCA, '#7A5234', 2.5, .9, .97);
      for (let k = 0; k < 18; k++) { const a = rnd() * 6.2832, d = rnd() * 36; s += fc(Math.cos(a) * d, Math.sin(a) * d, 1.8 + rnd() * 2.6, C.pinta); }                    // as pintas pretas
      for (let k = 0; k < 7; k++) { const a = k * .9 + rnd() * .3, d = 36 + rnd() * 3; s += anel(Math.cos(a) * d, Math.sin(a) * d, 2.4 + (k % 2), '#6E4A30', 1.6, .9); } // a espuma que secou
    }
    return s + contorno(POCA, 4);
  }
  function manteigaInteiro() {
    const BRANCO = '#F4F8FE', PRATA = '#D3DCE7', DOBRA = '#A3B2C5', AZUL = '#6FB7F2';
    let s = f(TABLETE, '#F0AE1C') + f('M-24 -28 H 45 Q 51 -28 51 -22 V 16 Q 51 22 45 22 H -24 Z', '#FFD94A') + fr(0, -22, 44, 11, '#FFF0A0', 5.5, .95);
    s += l('M27 -26 V 20', '#F2B21C', 2.5) + fe(41, -16.5, 4, 2, '#fff', .85) + contorno(TABLETE);
    s += f(PAPEL, BRANCO) + fr(-27, -33, 9, 66, AZUL, 0, .9) + fr(-14, -33, 3.5, 66, AZUL, 0, .9);                     // o papel, com as listras
    s += f('M-55 16 H -2 L 5 33 H -46 Q -55 33 -55 24 Z', '#C9D6EA', .6);
    s += f('M-54 -27 L -37 0 L -54 27 Z', PRATA) + l('M-52 -31 L -37 0 L -52 31 M-37 0 H -30', DOBRA, 2.5);            // a dobra da ponta
    s += l('M-44 -27 H -32 M-8 -27 H 0', '#fff', 3) + contorno(PAPEL);
    s += p('M4 -33 L 27 -41 L 22 -25 L -4 -17 Z', PRATA, 4.5) + l('M8 -29 L 21 -34', '#fff', 2.5);              // a aba do papel, virada
    return em(0, 5, 1, s);
  }
  COZ.ingrediente('manteiga', { nome: 'manteiga', classe: 'derrete', raio: 24, silhueta: CUBO, inteiro: manteigaInteiro, pedaco: manteigaPedaco, naGaveta: .78, naTabela: 1.6 });

  // ================================================================ panqueca
  /* inteiro: a tigela de bico (raio 44) cheia de massa creme-amarelada, com brilho.
     pedaco: o disco de panqueca (raio 62, meio torto).
     cru: massa líquida creme-clara, brilhante, de borda irregular · selando: firmando, bolhinhas abrindo, a borda
     mais opaca · no ponto: marrom-dourada com o rendado de manchas claras, borda clara, brilho de manteiga ·
     tostado: marrom-escura, manchada · queimado: preta, com furos e borda cinza. */
  const MASSA = mancha(60, .05, 4, 2.1, 20), DISCO = mancha(62, .022, 3, .7, 20);
  const TIGELA = 'M39.2 -20 A 44 44 0 1 1 20 -39.2 Q 48 -48 39.2 -20 Z';
  const PANQ_COR = [
    { massa: '#FFF1C4', beira: '#FFE49A', luz: '#FFFBEA', brilho: .85 },
    { massa: '#FBE3A0', beira: '#EBC268', luz: '#FFF2C8', brilho: .35 },
    { massa: '#CC8430', beira: '#F7D88E', luz: '#EDBC60', brilho: .6 },
    { massa: '#754220', beira: '#B27C3C', luz: '#95582A', brilho: .1 },
    { massa: '#2B2326', beira: CINZA, luz: '#3A3033', brilho: 0 },
  ];
  function panqueca(e) {
    const C = PANQ_COR[e];
    if (e === 0) return f(MASSA, C.massa) + beira(MASSA, C.beira, 9, .75, .92) + f(mancha(36, .08, 3, 1), C.luz, .7) +
      arco(0, 0, 44, 196, 254, '#fff', 9, C.brilho) + arco(0, 0, 44, 22, 50, '#fff', 5, .55) + fe(20, -22, 9, 4, '#fff', .6) +
      anel(-22, 18, 3.4, '#EBCF8C', 2) + anel(14, 26, 2.6, '#EBCF8C', 2) + contorno(MASSA, 4);
    let s = '';
    if (e === 1) {
      s = f(DISCO, C.massa) + beira(DISCO, C.beira, 13, .9, .9) + f(mancha(34, .08, 3, 1), C.luz, .6);
      s += espalha(5, 15, 44, 6).map(([x, y, a, b]) => { const q = 2.4 + a * 2.6; return fc(x, y, q, '#E2B55A') + anel(x, y, q, '#FFF8DC', 1.6, .9) + (b > .5 ? fc(x - q * .3, y - q * .3, q * .3, '#fff', .9) : ''); }).join('');   // bolhinhas abrindo
      s += arco(0, 0, 40, 205, 245, '#fff', 6, C.brilho);
    }
    if (e === 2) {
      s = f(DISCO, C.beira) + dentro(DISCO, C.massa, .9) + beira(DISCO, '#A9621E', 4, .55, .87);
      s += espalha(9, 9, 40, 8).map(([x, y, a, b]) => fer(x, y, 9 + a * 5, 6 + b * 3.5, C.luz, .5, a * 180)).join('');            // o rendado: manchas claras e macias
      s += espalha(17, 10, 48, 30).map(([x, y, a]) => fc(x, y, 1.6 + a * 1.4, '#F4CF86', .7)).join('');
      s += arco(0, 0, 41, 198, 250, '#fff', 8, .5) + fe(19, -22, 12, 5, '#FFF2C0', C.brilho) + fc(-30, 20, 3, '#FFF2C0', .8) + fc(34, 12, 2.2, '#FFF2C0', .8) + arco(0, 0, 58, 205, 240, '#fff', 3, .6);
    }
    if (e === 3) {
      s = f(DISCO, C.beira) + dentro(DISCO, C.massa, .92) + beira(DISCO, '#4A2612', 7, .6, .86);
      s += espalha(9, 12, 44, 8).map(([x, y, a, b]) => fer(x, y, 5 + a * 6, 3.5 + b * 4, '#4A2612', .7, a * 180)).join('');     // manchas escuras
      s += espalha(21, 8, 40, 12).map(([x, y, a]) => fc(x, y, 2 + a * 2, C.luz, .8)).join('') + arco(0, 0, 42, 205, 240, '#fff', 5, C.brilho);
    }
    if (e === 4) {
      s = f(DISCO, C.massa) + beira(DISCO, '#151012', 13, .9, .88) + beira(DISCO, C.beira, 3.5, .9, .95);
      s += [[-26, -18, 9], [22, -26, 7], [30, 16, 9.5], [-14, 30, 7], [-40, 12, 5], [2, 2, 6], [44, -8, 4.5]].map(([x, y, q]) => furo(x, y, q)).join('');
      s += l('M-48 -22 L -36 -26 M-8 -34 L 2 -24 L 14 -30 M2 -24 L 0 -8 M-28 4 L -14 10 L -8 22 M38 30 L 30 40 M12 22 L 20 30', CINZA, 2.5) + fe(-4, -44, 12, 4, FULIGEM) + fe(12, 44, 10, 4, FULIGEM) + fe(-44, -6, 4, 9, FULIGEM);
    }
    return s + contorno(DISCO);
  }
  function panquecaInteiro() {
    const COR = '#B49CF0', M = '#FFE9A8';
    let s = f(TIGELA, COR) + arco(0, 0, 39.6, 182, 285, tom(COR, .5), 4.5, .95) + arco(0, 0, 39.6, 12, 85, tom(COR, -.2), 4.5, .9);
    s += fc(0, 0, 35.5, tom(COR, -.3)) + fc(0, 0, 33, M) + f('M20 -27 Q 39 -41 27 -20 Z', M);                          // a massa, até o bico
    s += fc(1, 1.5, 27, '#FFDF8E', .6) + l('M-13 5 Q -15 -13 3 -14 Q 19 -13 19 3 Q 17 19 0 19 Q -19 18 -22 2', '#FFF8DC', 3.5);   // a marca de quem mexeu
    s += arco(0, 0, 26, 200, 250, '#fff', 6, .85) + fe(17, -13, 4, 2, '#fff', .7) + anel(-12, 20, 2.6, '#fff', 1.6, .9) + anel(10, 9, 2, '#fff', 1.6, .9);
    s += arco(0, 0, 30, 180, 285, T, 6, .13) + anel(0, 0, 35.5, T, 3.5);
    return s + contorno(TIGELA);
  }
  COZ.ingrediente('panqueca', { nome: 'panqueca', classe: 'massa', raio: 62, silhueta: DISCO, inteiro: panquecaInteiro, pedaco: panqueca, naGaveta: .92 });
})();
