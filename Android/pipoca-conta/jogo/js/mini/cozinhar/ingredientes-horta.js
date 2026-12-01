/* Mundo da Pipoca — minijogo de COZINHAR: os ingredientes da HORTA (tomate, cebola, cenoura, batata e banana).
   O contrato de cada ingrediente está no começo de ingredientes.js (o bife e o ovo, a referência de estilo).
   Aqui todo pedaço é uma RODELA vista de cima: uma roda com a casca fina na beirada, a polpa e o miolo de cada um.
   Os 5 estados são desenhos de verdade: a beirada cozinha primeiro, o brilho molhado do cru some, no ponto aparece o
   dourado com brilho, o tostado enruga e o queimado encolhe, racha e vira carvão (mas o miolo ainda diz o que era).
   Os desenhos não mudam nunca: cada um é montado uma vez só e guardado (guarda). */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, p, l, f, fe, c, em, n, brilho } = CASA;
  const COZ = PC.cozinhar;
  const { fc, anel, arco, contorno } = COZ.arte.ajuda;

  // ---------------------------------------------------------------- ajudantes das rodelas
  /** guarda o desenho de cada estado: ele é montado uma vez só */
  const guarda = desenha => { const feitos = []; return (e = 0) => feitos[e] || (feitos[e] = desenha(e)); };
  /** uma roda (path d). Com lobos e amp, a beirada ondula (enrugou); giro (radianos) muda onde caem as ondas e torto
      (0 a 1) deixa as ondas desiguais (o queimado murcha torto) */
  function roda(raio, lobos = 0, amp = 0, giro = 0, torto = .15) {
    if (!lobos || !amp) return `M${n(-raio)} 0 A ${n(raio)} ${n(raio)} 0 1 0 ${n(raio)} 0 A ${n(raio)} ${n(raio)} 0 1 0 ${n(-raio)} 0 Z`;
    const N = 40, pts = [];
    for (let k = 0; k < N; k++) {
      const a = k * 6.2832 / N, q = raio + amp * Math.sin(lobos * a + giro) + amp * torto * Math.sin((lobos + 2) * a + giro * 2.3);
      pts.push([Math.cos(a) * q, Math.sin(a) * q]);
    }
    // uma curva macia: os pontos puxam a linha, que passa pelo meio de cada par
    const meio = k => n((pts[k][0] + pts[(k + 1) % N][0]) / 2) + ' ' + n((pts[k][1] + pts[(k + 1) % N][1]) / 2);
    let d = 'M' + meio(N - 1);
    for (let k = 0; k < N; k++) d += ` Q ${n(pts[k][0])} ${n(pts[k][1])} ${meio(k)}`;
    return d + ' Z';
  }
  /** um ponto a `raio` do meio, no ângulo `graus` (0 = direita, 90 = baixo), como "x y" */
  const naRoda = (raio, graus) => n(Math.cos(graus * Math.PI / 180) * raio) + ' ' + n(Math.sin(graus * Math.PI / 180) * raio);
  /** o que sobra de quem queimou: rachaduras claras, manchas de cinza e uns pedacinhos (R = o raio do pedaço) */
  const carvao = (R, giro = 0) => em(0, 0, R / 30, l('M-19 2 L -8 -6 L 2 3 L 13 -3 L 20 5 M2 3 L -1 15 M13 -3 L 15 -14', '#6A5E62', 2.4) +
    fe(-9, 11, 7, 3.6, '#463C40') + fe(10, 10, 5, 3, '#463C40') + fe(-4, -15, 6, 3, '#463C40') +
    fc(17, -9, 1.7, '#8A7E82') + fc(-17, -7, 1.5, '#8A7E82') + fc(6, 19, 1.5, '#8A7E82'), giro);
  /** as marcas da chapa: dois riscos na diagonal (k = o tamanho) */
  const marcas = (k, cor, op) => `<g opacity="${op}">` + l(`M${n(-20 * k)} ${n(4 * k)} L ${n(6 * k)} ${n(-19 * k)} M${n(-6 * k)} ${n(20 * k)} L ${n(20 * k)} ${n(-3 * k)}`, cor, 4.4 * k) + '</g>';

  // ================================================================ tomate
  /* inteiro: o tomate redondo visto de cima, com a coroinha verde de 5 pontas. pedaco: a rodela (raio 34), com a pele
     fina, a polpa, 4 câmaras de gel com sementinhas e o miolo claro em cruz.
     cru: vermelho vivo e molhado · selando: alaranja, perde o brilho, a beirada enruga de leve · no ponto: grelhado,
     beirada caramelizada e 2 marcas de chapa · tostado: marrom-avermelhado, pele enrugada, sementes escuras ·
     queimado: preto, murcho e rachado. */
  const TOM_COR = [
    { pele: '#D5262A', polpa: '#FF6852', miolo: '#FFBBA6', gel: '#EE3B2A', gelLuz: '#FF8468', semente: '#FFE78F' },
    { pele: '#CC481C', polpa: '#FF8448', miolo: '#FFC8A0', gel: '#EA5A26', gelLuz: '#FF9A5E', semente: '#FFDB7A' },
    { pele: '#96501A', polpa: '#F26E2E', miolo: '#FFBC74', gel: '#D2491C', gelLuz: '#F0843C', semente: '#FFD468' },
    { pele: '#38190F', polpa: '#8E3C22', miolo: '#B4623A', gel: '#632616', gelLuz: '#7C3420', semente: '#30170E' },
    { pele: '#151012', polpa: '#30272A', miolo: '#42373A', gel: '#1B1517', gelLuz: '#1B1517', semente: '#0D0A0B' },
  ];
  const TOM_FORMA = [[34, 0, 0], [34, 12, .5], [33.5, 12, .6], [32.5, 11, 1.5], [29, 8, 2]];   // raio, rugas, altura das rugas
  const CAMARA = 'M9 0 Q 11 -9 19 -12 Q 26 -9 26 0 Q 26 9 19 12 Q 11 9 9 0 Z';                 // uma câmara, apontando para a direita
  function tomateRodela(e) {
    const C = TOM_COR[e], [R, lobos, amp] = TOM_FORMA[e], k = R / 34, W = q => roda(R * q, lobos, amp * q, 1, e === 4 ? .45 : .15);
    let s = f(W(1), C.pele);
    if (e === 2) s += f(W(.92), '#DD8A2A');                                                    // o dourado do caramelo, por dentro da pele
    s += f(W(e === 2 || e === 3 ? .83 : .86), C.polpa);
    let dentro = l('M-20 0 H 20 M0 -20 V 20', C.miolo, 6.5) + fc(0, 0, 7.5, C.miolo);          // o miolo claro em cruz
    for (let j = 0; j < 4; j++) dentro += `<g transform="rotate(${45 + 90 * j})">` + f(CAMARA, C.gel) + fe(18.5, 0, 5, 7, C.gelLuz, .6) +
      fe(14.5, -2.5, 2.5, 1.6, C.semente) + fe(20.5, 3.6, 2.5, 1.6, C.semente) + fe(20.5, -4.6, 2.3, 1.5, C.semente) + '</g>';
    s += em(0, 0, k * (e === 2 || e === 3 ? .9 : .93), dentro);
    if (e === 0) s += arco(0, 0, 27.5, 198, 250, '#fff', 3.6, .85) + fe(-13, -14, 4.6, 2.4, '#fff', .7) + fe(15, 13, 3.4, 1.8, '#fff', .5) + fc(21, 17, 1.8, '#fff', .7);   // molhado
    if (e === 1) s += arco(0, 0, 27.5, 205, 240, '#fff', 3, .35);
    if (e === 2) s += marcas(1, '#6E3212', .85) + arco(0, 0, 26.5, 200, 246, '#FFE9B0', 3.6, .9) + fc(22, 15, 2.4, '#FFE9B0', .95) + fc(-24, 11, 1.8, '#FFE9B0', .9);
    if (e === 3) {
      s += marcas(.97, '#24120C', .8);
      for (let j = 0; j < 9; j++) s += l(`M${naRoda(R * .8, j * 40 + 12)} L ${naRoda(R * .97, j * 40 + 18)}`, '#1E0F0A', 2);   // as rugas da pele
    }
    if (e === 4) s += carvao(R, 20);
    return s + contorno(W(1));
  }
  const TOM_INTEIRO = roda(50, 5, .6, .6, 0);
  function tomateInteiro() {
    let s = f(TOM_INTEIRO, '#EE3E2E') + fc(-7, -8, 39, '#FF5C48', .9) + arco(0, 0, 42, 18, 98, '#C4261F', 10, .5);
    for (let j = 0; j < 5; j++) s += l(`M${naRoda(20, j * 72 - 54)} Q ${naRoda(32, j * 72 - 48)} ${naRoda(42, j * 72 - 54)}`, '#CF2C25', 2.6);   // os gomos
    s += brilho(-25, -27, 13, 6.5, -42, .85) + fc(-37, -8, 3.2, '#fff', .7);
    for (let j = 0; j < 5; j++) s += `<g transform="rotate(${j * 72 + 8})">` + p('M-5.5 -2 Q -9 -14 -2 -27 Q 7 -17 5.5 -2 Z', '#5CC84A', 3.5) + l('M0 -8 Q -1 -15 -1.5 -20', '#3F9A3C', 2) + '</g>';
    s += c(0, 0, 6.5, '#3F9A3C', 3.5) + fc(-1.5, -1.5, 2.2, '#8BDD72');                        // o cabinho
    return s + contorno(TOM_INTEIRO);
  }
  COZ.ingrediente('tomate', { nome: 'tomate', classe: 'leve', raio: 34, silhueta: roda(34), inteiro: guarda(tomateInteiro), pedaco: guarda(tomateRodela), naGaveta: .8 });

  // ================================================================ cebola
  /* inteiro: a cebola vista de cima, casca cor de palha com riscos finos que saem da pontinha. pedaco: a rodela solta
     em 3 anéis (raio 36), um dentro do outro e meio escorregados: entre eles e no miolo aparece o fundo.
     cru: branco com o filete lilás · selando: transparente e amarelado · no ponto: dourada, caramelizada, brilhando ·
     tostado: marrom com as pontas escuras · queimado: anéis pretos, finos e quebrados. */
  const CEB_AROS = [[0, 0, 32, 8], [-1.6, -1.2, 19.75, 7], [-.4, .4, 8.25, 6.5]];               // x, y, raio do meio do anel, largura
  const CEB_COR = [
    { cor: '#FFFCF6', luz: '#FFFFFF', sombra: '#DCCBEF', filete: '#BE92E6', op: 1 },
    { cor: '#F8E8A0', luz: '#FFF8D2', sombra: '#DDBE58', filete: '#D6B250', op: .78 },
    { cor: '#F6B238', luz: '#FFE594', sombra: '#C4721A', filete: '#B4600E', op: 1 },
    { cor: '#B06A30', luz: '#D08C48', sombra: '#3A2218', filete: '#74421C', op: 1 },
    { cor: '#51464A', luz: '#8A7E82', sombra: '#151012', filete: '#151012', op: 1 },
  ];
  const CEB_QUEBRA = [[[15, 135], [160, 285], [305, 352]], [[200, 330], [-12, 105], [128, 178]], [[40, 245], [275, 380]]];   // os cacos de cada anel queimado
  function cebolaRodela(e) {
    const C = CEB_COR[e];
    let s = '';
    if (e === 4) {
      CEB_AROS.forEach(([x, y, R, w], j) => {
        const q = [x * .9, y * .9, R * .9];
        s += CEB_QUEBRA[j].map(([a0, a1]) => arco(...q, a0, a1, T, w * .6 + 6)).join('') + CEB_QUEBRA[j].map(([a0, a1]) => arco(...q, a0, a1, C.cor, w * .6)).join('') +
          CEB_QUEBRA[j].map(([a0, a1]) => arco(...q, a0 + 10, a0 + 40, C.luz, 1.6)).join('');
      });
      return s + fc(31, -10, 2, '#463C40') + fc(-12, 27, 1.8, '#8A7E82') + fc(14, 3, 1.5, '#8A7E82') + fc(-22, -8, 1.5, '#8A7E82') + fc(4, -24, 1.4, '#8A7E82');
    }
    CEB_AROS.forEach(([x, y, R, w], j) => {
      const fora = j ? 2.6 : 4.5;                                                               // o contorno de fora do anel
      s += anel(x, y, R, C.cor, w, C.op);
      if (e < 3) s += arco(x, y, R, 25 + j * 20, 105 + j * 20, C.sombra, w, e === 2 ? .75 : .6) + arco(x, y, R - w * .08, 195 + j * 12, 275 + j * 12, C.luz, w * .42, e === 0 ? 1 : .85);
      if (e === 3) s += [20, 150].map(a => arco(x, y, R, a + j * 80, a + j * 80 + 30 - j * 4, C.sombra, w, .9)).join('') + arco(x, y, R - w * .08, 205 + j * 20, 250 + j * 20, C.luz, w * .36, .8);   // as pontas escuras
      s += anel(x, y, R + w / 2 - fora / 2 - .6, C.filete, 1.2, e === 1 ? .7 : 1);              // o filete da pele de cada anel
      if (e === 2) s += arco(x, y, R - w * .05, 205 + j * 14, 246 + j * 14, '#FFF8DC', w * .34, .95);   // o brilho do caramelo
      s += anel(x, y, R + w / 2, T, fora) + anel(x, y, R - w / 2, T, 2.6);
    });
    if (e === 0) s += fc(22, 23, 1.7, '#fff', .9) + fc(-28, 12, 1.4, '#fff', .8);              // umas gotinhas: está molhada
    if (e === 2) s += fc(27, 25, 2.2, '#FFE9B0', .95) + fc(-31, 19, 1.7, '#FFE9B0', .9);
    return s;
  }
  const CEB_INTEIRA = roda(44, 3, .9, 2);
  function cebolaInteira() {
    let s = f(CEB_INTEIRA, '#DC9A3C') + fc(-6, -7, 35, '#EDBA62', .95) + arco(0, 0, 36.5, 14, 100, '#B06E22', 10, .5);
    for (let j = 0; j < 10; j++) {                                                              // os riscos da casca saem da pontinha e descem até a beirada
      const a = j * 36 + 14, ra = a * Math.PI / 180, x0 = -6 + Math.cos(ra) * 8, y0 = -8 + Math.sin(ra) * 8;
      s += l(`M${n(x0)} ${n(y0)} Q ${naRoda(24, a + 7)} ${naRoda(40.5, a + 3)}`, '#B06E22', 2);
    }
    s += arco(0, 0, 39.5, 112, 166, '#F9DFA2', 3, .9);                                          // a beirada de uma casquinha solta
    s += brilho(-26, -22, 5, 11, 38, .6) + fc(-22, -33, 2.6, '#fff', .6);
    const fios = 'M-6 -8 Q -9 -16 -5 -25 M-6 -8 Q -14 -11 -19 -20';
    s += fe(-6, -8, 8.5, 7.5, '#B8782C', .8) + l(fios, T, 8) + l(fios, '#D9A858', 3.4) + c(-6, -8, 4.6, '#B8782C', 3.2);   // o rabicho seco, de dois fiapos
    return s + contorno(CEB_INTEIRA);
  }
  COZ.ingrediente('cebola', { nome: 'cebola', classe: 'leve', raio: 36, silhueta: roda(36), inteiro: guarda(cebolaInteira), pedaco: guarda(cebolaRodela), naGaveta: .9 });

  // ================================================================ cenoura
  /* inteiro: a cenoura deitada em diagonal (uns 130 de comprido), com riscos finos e a rama verde. pedaco: a rodela
     (raio 24), com a beirada mais forte, os raios e o miolo claro em estrela.
     cru: laranja vivo · selando: laranja mais forte, brilho de óleo · no ponto: beirada dourada caramelizada e pintas
     marrom-claras · tostado: marrom-alaranjado escuro, beirada preta · queimado: preta e encolhida. */
  const CEN_COR = [
    { borda: '#EE701A', carne: '#FF9636', miolo: '#FFC878', raio: '#FFB45C' },
    { borda: '#D84E04', carne: '#FF7608', miolo: '#FFB040', raio: '#FF9428' },
    { borda: '#AE5E18', carne: '#F68E1E', miolo: '#FFCA5A', raio: '#FFAE40' },
    { borda: '#1E1210', carne: '#964A1C', miolo: '#B86C2C', raio: '#A85C24' },
    { borda: '#151012', carne: '#30272A', miolo: '#42373A', raio: '#3A3033' },
  ];
  const CEN_FORMA = [[24, 0, 0], [24, 0, 0], [23.5, 0, 0], [22.5, 9, .9], [20, 7, 1.7]];
  function cenouraRodela(e) {
    const C = CEN_COR[e], [R, lobos, amp] = CEN_FORMA[e], k = R / 24, W = q => roda(R * q, lobos, amp * q, 2, e === 4 ? .45 : .15);
    let s = f(W(1), C.borda);
    if (e === 2) s += f(W(.84), '#FFC850');                                                    // o fio dourado por dentro do caramelo
    s += f(W([.78, .78, .74, .7, .78][e]), C.carne);
    for (let j = 0; j < 8; j++) s += l(`M${naRoda(8 * k, j * 45 + 10)} L ${naRoda(15.5 * k, j * 45 + 10)}`, C.raio, 1.7);   // os raios
    s += f(roda(9 * k, 6, 2.3 * k, .5), C.miolo) + fc(0, 0, 3.4 * k, C.carne, .55);            // o miolo em estrela
    if (e === 0) s += arco(0, 0, 16, 200, 250, '#fff', 3.4, .7) + fc(11, 11, 1.6, '#fff', .6);
    if (e === 1) s += arco(0, 0, 16, 192, 262, '#fff', 4, .9) + arco(0, 0, 16, 28, 58, '#FFE9B0', 3, .7) + fc(12, -9, 2, '#FFF3C2', .95) + fc(-13, 10, 1.6, '#FFF3C2', .9);   // o óleo
    if (e === 2) s += [[-9, -11, 2.6], [11, -6, 2.2], [-12, 7, 2], [7, 12, 2.6], [1, -15, 1.6]].map(([x, y, q]) => fc(x, y, q, '#B0602A', .75)).join('') +
      arco(0, 0, 15.5, 202, 248, '#FFF3C2', 3.4, .9) + fc(13, 10, 1.7, '#FFF3C2', .95);
    if (e === 3) s += [[-9, -10, 3], [10, -5, 2.4], [-11, 8, 2.4], [6, 12, 3]].map(([x, y, q]) => fc(x * k, y * k, q, '#4A2414', .7)).join('');
    if (e === 4) s += carvao(R, -30);
    return s + contorno(W(1), 4);
  }
  const CEN_INTEIRA = 'M-34 -16 Q -44 -15 -44 0 Q -44 15 -34 16 Q 14 14 56 5.5 Q 64 0 56 -5.5 Q 14 -14 -34 -16 Z';
  function cenouraInteira() {
    const folha = (rot, comp) => `<g transform="translate(-40 0) rotate(${rot})">` + p(`M2 -5 Q ${-comp * .5} -13 ${-comp} -3.5 Q ${-comp - 4} 0 ${-comp} 3.5 Q ${-comp * .5} 13 2 5 Z`, '#5CC84A', 4) +
      l(`M-4 0 H ${-comp + 5}`, '#3FA53A', 2.4) + l(`M${-comp * .35} 0 l -5 -5 M${-comp * .35} 0 l -5 5 M${-comp * .62} 0 l -4 -4 M${-comp * .62} 0 l -4 4`, '#3FA53A', 2) + '</g>';
    let s = folha(-34, 25) + folha(34, 25) + folha(0, 30);                                      // a rama
    s += f(CEN_INTEIRA, '#FF8A2A') + f('M-36 -11 Q 12 -10 50 -3 Q 12 -4.5 -36 -3.5 Z', '#FFB465', .95) + f('M-38 9 Q 12 9.5 54 2.5 Q 14 13 -34 15 Z', '#E2620C', .7);
    s += l('M-26 -15 q 3 5 1 9 M-6 -13 q 3 4 1 7 M16 -11.5 q 2 3 1 6 M36 -8.5 q 2 2 1 4 M-16 15 q -2 -4 0 -8 M6 13.5 q -2 -4 0 -7 M27 10.5 q -2 -3 0 -5', '#CE560A', 2.2);   // os riscos
    s += fe(-40, 0, 3.5, 9, '#CE560A', .55) + fe(-20, -8.5, 9, 2.2, '#fff', .55);
    return em(4, 0, 1, s + contorno(CEN_INTEIRA), 40);
  }
  COZ.ingrediente('cenoura', { nome: 'cenoura', classe: 'leve', raio: 24, silhueta: roda(24), inteiro: guarda(cenouraInteira), pedaco: guarda(cenouraRodela), naGaveta: .7 });

  // ================================================================ batata
  /* inteiro: a batata ovalada (uns 110 × 84), casca marrom-clara com olhinhos. pedaco: a rodela (raio 32), meio
     ovalada, com a casca fina na beirada.
     cru: amarelo-claro e úmida · selando: as beiradas ficam transparentes e o óleo borbulha · no ponto: dourada,
     crocante, com bolhinhas e brilho · tostado: marrom com bolhas · queimado: preta, encolhida e furada. */
  const BAT_COR = [
    { casca: '#C28C52', carne: '#FFF0B8', meio: '#FFF8DA', anel: '#EBD68E' },
    { casca: '#C08C4E', carne: '#F8E7A4', meio: '#FFF0B4', anel: '#E6CE7C' },
    { casca: '#A2641E', carne: '#F4B63C', meio: '#FFD468', anel: '#D98E24' },
    { casca: '#42240F', carne: '#A4642C', meio: '#BC7E3C', anel: '#7A4620' },
    { casca: '#151012', carne: '#30272A', meio: '#3C3235', anel: '#231C1E' },
  ];
  const BAT_FORMA = [[32, 2, 1.5], [32, 2, 1.5], [31.5, 2, 1.5], [30.5, 7, 1.2], [27, 7, 2.1]];
  const BAT_BOLHAS = [[-14, -11, 5], [12, -15, 3.6], [15, 8, 5.4], [-8, 14, 4], [-21, 5, 2.8], [2, -2, 3]];
  function batataRodela(e) {
    const C = BAT_COR[e], [R, lobos, amp] = BAT_FORMA[e], k = R / 32, W = q => roda(R * q, lobos, amp * q, .4, e === 4 ? .45 : .15);
    let s = f(W(1), C.casca);
    s += f(W(e === 2 || e === 3 ? .86 : .88), C.carne, e === 1 ? .7 : 1);                      // selando: a beirada deixa ver o fundo
    if (e === 2 || e === 3) s += `<path d="${W(.8)}" fill="none" stroke="${C.anel}" stroke-width="${e === 2 ? 4 : 5.5}" opacity=".8"/>`;   // a beirada tosta primeiro
    s += f(W(e === 1 ? .64 : .56), C.meio, e === 1 ? 1 : .85);
    if (e < 2) s += `<path d="${W(e === 1 ? .64 : .72)}" fill="none" stroke="${C.anel}" stroke-width="1.8" opacity=".9"/>`;   // o anelzinho de dentro da batata
    if (e === 0) s += arco(0, 0, 23.5, 198, 252, '#fff', 4.6, .9) + fe(11, 12, 6.5, 3, '#fff', .6) + fc(-17, 15, 1.9, '#fff', .8);   // úmida
    if (e === 1) s += arco(0, 0, 14, 200, 250, '#fff', 3.6, .6) + [[-23, -9, 2.8], [20, -16, 2.2], [22, 12, 3], [-12, 22, 2.2], [3, -25, 1.8]].map(([x, y, q]) => anel(x, y, q, '#fff', 1.6, .75)).join('');
    if (e === 2 || e === 3) s += BAT_BOLHAS.map(([x, y, q]) => fc(x * k, y * k, q, e === 2 ? '#FFE08C' : '#BE8242') + anel(x * k, y * k, q, e === 2 ? '#C47E1E' : '#42240F', 1.8) +
      (e === 2 ? fc(x * k - q * .3, y * k - q * .3, q * .32, '#fff', .9) : '')).join('');
    if (e === 2) s += arco(0, 0, 23, 204, 240, '#FFF8DC', 4, .9) + fc(21, 17, 1.6, '#FFF8DC', .9) + [[4, 19], [-3, -20], [22, -3]].map(([x, y]) => fc(x, y, 1.3, '#C47E1E', .8)).join('');
    if (e === 3) s += fe(4 * k, 20 * k, 9, 4, '#5E3418', .6) + fe(-2 * k, -20 * k, 8, 3.6, '#5E3418', .6);
    if (e === 4) s += [[-12, -9, 4.4], [11, -12, 3.2], [13, 8, 4.6], [-7, 13, 3.4]].map(([x, y, q]) => fc(x, y, q, '#151012') + anel(x, y, q, '#52474B', 1.6)).join('') + carvao(R * .8, 75);
    return s + contorno(W(1));
  }
  const BAT_INTEIRA = 'M-54 -4 Q -57 -34 -22 -40 Q 16 -46 42 -30 Q 60 -16 55 10 Q 48 38 14 41 Q -22 44 -42 28 Q -52 20 -54 -4 Z';
  function batataInteira() {
    let s = f(BAT_INTEIRA, '#D39C5A') + f('M-46 -6 Q -48 -30 -20 -34 Q 12 -38 34 -26 Q 6 -24 -14 -12 Q -30 -2 -34 16 Q -44 8 -46 -6 Z', '#E6BC84', .95) +
      f('M48 12 Q 42 32 14 35 Q -14 38 -34 26 Q -6 34 18 26 Q 40 18 50 -6 Q 52 4 48 12 Z', '#B27A3C', .7);
    s += [[-22, 2, 0], [14, -16, 20], [24, 12, -15], [-8, 24, 10], [36, -8, 40]].map(([x, y, rot]) => em(x, y, 1, l('M-5 1 Q 0 -4 5 1', '#8A5A2A', 2.6) + fc(0, 1.5, 1.6, '#8A5A2A'), rot)).join('');   // os olhinhos
    s += [[-34, -14], [2, 6], [-2, -28], [30, 26], [-28, 18], [44, 4]].map(([x, y]) => fc(x, y, 1.5, '#B27A3C')).join('');
    s += brilho(-24, -24, 13, 5, -24, .6);
    return em(0, 0, 1, s + contorno(BAT_INTEIRA), -10);
  }
  COZ.ingrediente('batata', { nome: 'batata', classe: 'leve', raio: 32, silhueta: roda(32, 2, 1.5, .4), inteiro: guarda(batataInteira), pedaco: guarda(batataRodela), naGaveta: .76 });

  // ================================================================ banana
  /* inteiro: a banana com casca, curva (uns 130 de comprido), amarela com as pontas escuras. pedaco: a rodela
     (raio 24), creme, com o miolo de 3 gomos e os pontinhos escuros.
     cru: creme · selando: amarela e brilhante · no ponto: caramelizada, dourada com a beirada âmbar e brilho de calda ·
     tostado: caramelo-escuro · queimado: preta. */
  const BAN_COR = [
    { borda: '#EBCF84', carne: '#FFF3C8', miolo: '#FFE6A2', linha: '#E2C678', ponto: '#7A5530' },
    { borda: '#EDB61E', carne: '#FFE166', miolo: '#FFD038', linha: '#E9B222', ponto: '#7A5530' },
    { borda: '#BC5E12', carne: '#F5AA34', miolo: '#FFCA54', linha: '#D48420', ponto: '#673A18' },
    { borda: '#3A1C0E', carne: '#8A4A1C', miolo: '#A6642C', linha: '#643414', ponto: '#2A150B' },
    { borda: '#151012', carne: '#30272A', miolo: '#42373A', linha: '#231C1E', ponto: '#0D0A0B' },
  ];
  const BAN_FORMA = [[24, 0, 0], [24, 0, 0], [23.5, 0, 0], [22.5, 9, .9], [20, 7, 1.7]];
  function bananaRodela(e) {
    const C = BAN_COR[e], [R, lobos, amp] = BAN_FORMA[e], k = R / 24, W = q => roda(R * q, lobos, amp * q, 3, e === 4 ? .45 : .15);
    let s = f(W(1), C.borda);
    if (e === 2) s += f(W(.85), '#E88E24');                                                    // o âmbar derrete para dentro
    s += f(W([.8, .8, .74, .72, .78][e]), C.carne);
    s += `<path d="${roda(14.5 * k)}" fill="none" stroke="${C.linha}" stroke-width="1.4" opacity=".7"/>`;
    s += f(roda(8.6 * k, 3, 2.3 * k, 1.57), C.miolo) + l(`M0 0 L ${naRoda(9.5 * k, 90)} M0 0 L ${naRoda(9.5 * k, 210)} M0 0 L ${naRoda(9.5 * k, 330)}`, C.linha, 1.7);   // os 3 gomos
    for (let j = 0; j < 3; j++) s += `<g transform="rotate(${j * 120 + 30})">` + fc(5.2 * k, -1.7 * k, 1.35, C.ponto) + fc(5.2 * k, 1.7 * k, 1.35, C.ponto) + '</g>';   // os pontinhos
    if (e === 0) s += arco(0, 0, 16, 202, 246, '#fff', 3.2, .8);
    if (e === 1) s += arco(0, 0, 16, 194, 258, '#fff', 4, .95) + fe(10, 11, 4, 2, '#fff', .6) + fc(-12, 11, 1.5, '#fff', .8);
    if (e === 2) s += arco(0, 0, 15.5, 196, 254, '#FFF8DC', 4.2, .95) + fe(9, 11, 4.6, 2.2, '#FFF8DC', .7) + arco(0, 0, 20.5, 30, 80, '#FFD98A', 2.2, .8) + fc(-13, 11, 1.6, '#FFF8DC', .9);   // a calda
    if (e === 3) s += arco(0, 0, 15, 204, 240, '#FFD98A', 3, .3) + [[-10, -9, 2.6], [10, 9, 3], [11, -8, 2]].map(([x, y, q]) => fc(x, y, q, '#4E2812', .65)).join('');
    if (e === 4) s += carvao(R, 140);
    return s + contorno(W(1), 4);
  }
  const BAN_INTEIRA = 'M-60 -26 Q -64 -14 -54 4 Q -34 36 2 36 Q 40 36 58 4 Q 64 -8 62 -22 Q 61 -27 56 -26 Q 52 -25 51 -20 Q 44 2 2 5 Q -30 7 -47 -24 Q -50 -30 -56 -30 Q -60 -30 -60 -26 Z';
  function bananaInteira() {
    let s = f(BAN_INTEIRA, '#FFD632');
    s += f('M-52 -22 Q -34 14 2 14 Q 38 13 54 -16 Q 42 4 2 7.5 Q -32 9 -52 -22 Z', '#FFEC88', .95);                  // a face de cima da casca
    s += f('M-56 0 Q -36 34 2 34 Q 40 34 58 2 Q 44 28 2 28 Q -34 28 -56 0 Z', '#F0B416', .8);                        // a barriga, na sombra
    s += l('M-52 -6 Q -32 21 2 21 Q 36 21 56 -6', '#E2A812', 2.6);                                                    // a quina da casca
    s += f('M-60 -26 Q -63 -16 -57 -6 Q -52 -14 -49 -27 Q -51 -30 -56 -30 Q -60 -30 -60 -26 Z', '#B8922A', .75) + f('M62 -22 Q 63 -14 60 -4 Q 55 -12 52 -23 Q 53 -26 56 -26 Q 61 -27 62 -22 Z', '#B8922A', .75);   // as pontas escurecem
    s += [[-22, 14], [10, 18], [30, 9], [-36, 2]].map(([x, y]) => fc(x, y, 1.5, '#B27C22')).join('');
    s += contorno(BAN_INTEIRA);
    s += p('M-61 -25 L -65 -38 Q -59 -43 -53 -39 L -50 -28 Z', '#8A5E2A', 4) + l('M-60 -36 L -57 -29', '#B58A4A', 2.4);   // o cabinho
    s += p('M51.5 -22 Q 51 -29 57 -29.5 Q 63 -29 62.5 -22 Z', '#5A3A22', 3.5);                                         // a pontinha preta
    return em(0, 4, 1, s, -14);
  }
  COZ.ingrediente('banana', { nome: 'banana', classe: 'leve', raio: 24, silhueta: roda(24), inteiro: guarda(bananaInteira), pedaco: guarda(bananaRodela), naGaveta: .68 });
})();
