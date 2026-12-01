/* Mundo da Pipoca — minijogo de COZINHAR: os ingredientes (COZINHAR.md, seções 2, 4 e 8).
   Cada ingrediente é registrado com PC.cozinhar.ingrediente(id, def):
     nome        como aparece na folha de arte
     classe      como se comporta na física: 'leve' (fatias, rodelas) | 'pesado' (bife) | 'ovo' | 'grao' | 'derrete' | 'massa'
     raio        o raio do pedaço (para as batidas), em px da cena
     silhueta    o contorno do pedaço (path d), para a sombra quando ele pula
     inteiro()   o ingrediente inteiro e cru, como sai da gaveta
     pedaco(e)   o pedaço que vai para a panela, no estado e: 0 cru, 1 selando, 2 no ponto, 3 tostado, 4 queimado
     outras      [[forma, rótulo]]: outras formas com os mesmos 5 estados (o ovo mexido)
     naGaveta    a escala do inteiro dentro da vaga da gaveta (vaga de 100 × 110)
   Tudo desenhado VISTO DE CIMA, em volta de (0, 0), no tamanho da cena (a frigideira tem 122 de raio por dentro).
   Os 5 estados são desenhos de verdade (cor, borda, brilho, rachaduras): não é só escurecer. Sem sombra no chão: quem
   desenha a sombra é a cena. Este arquivo tem o bife e o ovo (a referência de estilo); os outros estão ao lado. */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, p, l, f, fe, em, n } = CASA;
  const COZ = PC.cozinhar = PC.cozinhar || {};
  const { fc, anel, arco } = COZ.arte.ajuda;
  COZ.ING = COZ.ING || {};
  COZ.ingrediente = (id, def) => { COZ.ING[id] = def; };
  /** o contorno por cima de tudo (fecha a forma depois dos recheios) */
  const contorno = (d, sw = 4.5) => `<path d="${d}" fill="none" stroke="${T}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  COZ.arte.ajuda.contorno = contorno;
  /** a cor do fundo da frigideira (para os furos do que queimou) */
  const FUNDO = '#2A2836';

  // ================================================================ bife
  /* Um bife de contrafilé visto de cima (uns 144 × 112), com a capa de gordura em cima, à esquerda.
     cru: vermelho vivo, gordura branca, brilho molhado · selando: rosado, a borda acinzenta · no ponto: dourado-marrom,
     marcas de selar e brilho de suco · tostado: marrom-escuro, borda quase preta · queimado: preto, rachado, opaco. */
  const BIFE = 'M-70 -16 Q -74 -50 -32 -54 Q 8 -60 44 -46 Q 76 -32 72 2 Q 68 38 32 50 Q -6 60 -42 46 Q -66 34 -70 -16 Z';
  const BIFE_GORDURA = 'M-62 -12 Q -64 -42 -30 -46 Q 6 -51 40 -40';
  const BIFE_COR = [
    { carne: '#E4506A', borda: '#C93A58', gordura: '#FFF3E4', veio: '#F7A0AE', brilho: .55 },
    { carne: '#CC7A72', borda: '#A68A82', gordura: '#F8E6C2', veio: '#DDA69C', brilho: .3 },
    { carne: '#AE6638', borda: '#8A4A24', gordura: '#F4C766', veio: '#C98850', brilho: .45 },
    { carne: '#70412A', borda: '#3C261C', gordura: '#B27C3C', veio: '#8A5638', brilho: .12 },
    { carne: '#2B2326', borda: '#151012', gordura: '#3E302A', veio: '#3A3033', brilho: 0 },
  ];
  function bife(e) {
    const C = BIFE_COR[e];
    let s = f(BIFE, C.carne);
    s += `<path d="${BIFE}" fill="none" stroke="${C.borda}" stroke-width="12" opacity="${e === 0 ? .35 : .7}" transform="scale(.9)"/>`;    // a borda cozinha primeiro
    s += l('M-30 -8 Q -8 -18 14 -6 Q 30 2 50 -6', C.veio, 4) + l('M-44 18 Q -20 8 4 20 Q 22 28 40 18', C.veio, 3.5) + l('M-14 34 Q 4 28 20 38', C.veio, 3);
    if (e === 2 || e === 3) s += [[-40, -22], [-12, -2], [16, 16]].map(([x, y]) => l(`M${x} ${y} l 34 -22`, C.borda, 7)).join('');      // as marcas de selar
    s += l(BIFE_GORDURA, C.gordura, 13) + (e < 3 ? l('M-56 -16 Q -58 -38 -30 -41 Q 0 -45 30 -38', '#fff', 3.5) : '');
    if (e === 4) s += l('M-48 2 L -22 -8 L -6 6 L 22 -4 L 48 10 M-6 6 L -12 30 M 22 -4 L 30 -26', '#5B4F52', 3) + fe(-22, 26, 16, 8, '#40373A') + fe(34, 26, 12, 7, '#40373A') + fe(8, -28, 14, 6, '#40373A');
    if (C.brilho) s += fe(22, -22, 22, 9, '#fff', C.brilho * .8) + fe(-30, 22, 12, 5, '#fff', C.brilho * .6);
    if (e === 2) s += fe(40, 24, 9, 4, '#FFE9B0', .7) + fc(-52, 4, 3, '#FFE9B0', .9);                                                    // gotinhas de suco
    return s + contorno(BIFE);
  }
  COZ.ingrediente('bife', { nome: 'bife', classe: 'pesado', raio: 58, silhueta: BIFE, inteiro: () => bife(0), pedaco: bife, naGaveta: .6 });

  // ================================================================ ovo
  /* inteiro: o ovo na casca, deitado. pedaco: o ovo frito (a clara espalhada e a gema), uns 140 de largura.
     cru: clara transparente e brilhante, gema alta · selando: a borda da clara fica branca · no ponto: clara branca com
     a borda rendada e dourada · tostado: borda marrom e larga, gema opaca · queimado: clara preta e furada, gema murcha.
     mexido: de ovo batido (poça amarela) a grumos fofos, depois dourados demais e queimados. */
  const CLARA = 'M-8 -66 Q 26 -74 44 -52 Q 70 -44 68 -14 Q 78 14 54 34 Q 46 62 14 60 Q -12 74 -36 54 Q -66 50 -64 20 Q -78 -6 -56 -28 Q -50 -60 -8 -66 Z';
  const OVO_COR = [
    { clara: '#FFFFFF', op: .34, borda: null, gema: '#FFB61E', gemaLuz: '#FFD766', brilho: .9 },
    { clara: '#FFFFFF', op: .72, borda: '#FFFFFF', gema: '#FFB01E', gemaLuz: '#FFD15C', brilho: .8 },
    { clara: '#FFFDF4', op: 1, borda: '#EDB55E', gema: '#FFA51C', gemaLuz: '#FFC84E', brilho: .7 },
    { clara: '#F5E9D0', op: 1, borda: '#A6652A', gema: '#E0921C', gemaLuz: '#EEAE40', brilho: .25 },
    { clara: '#3A2F2C', op: 1, borda: '#17110F', gema: '#6E4E22', gemaLuz: '#806030', brilho: 0 },
  ];
  function ovoFrito(e) {
    const C = OVO_COR[e];
    let s = f(CLARA, C.clara, C.op);
    if (C.borda) s += `<path d="${CLARA}" fill="none" stroke="${C.borda}" stroke-width="${[0, 14, 9, 15, 12][e]}" opacity="${e === 1 ? .9 : .85}" transform="scale(.93)"/>`;
    if (e === 0 || e === 1) s += arco(0, 0, 52, 195, 250, '#fff', 8, .8) + arco(0, 0, 50, 20, 50, '#fff', 5, .5);                     // a clara crua brilha
    if (e === 2 || e === 3) s += [[-40, 24, 6], [36, -34, 5], [44, 20, 4], [-30, -38, 4], [6, 46, 5]].map(([x, y, q]) => anel(x, y, q, C.borda, 2.5, .8)).join('');   // bolhas da fritura
    if (e === 3) s += fe(-34, 8, 12, 7, '#C4915A', .6) + fe(28, 36, 10, 6, '#C4915A', .6);
    if (e === 4) s += [[-36, 14, 9], [34, 30, 7], [30, -36, 8], [-18, -44, 6], [2, 44, 6]].map(([x, y, q]) => fc(x, y, q, FUNDO) + anel(x, y, q, '#17110F', 3)).join('') +
      l('M-52 -12 L -34 -18 M 40 4 L 56 -4 M -8 54 L -2 40', '#5B4F52', 2.5);
    s += contorno(CLARA, e === 0 ? 3.5 : 4.5).replace('<path ', `<path ${e === 0 ? 'opacity=".55" ' : ''}`);
    // a gema: uma bolinha alta (cru) que vai achatando
    const g = [27, 26, 25, 24, 21][e];
    s += fc(6, 2, g, C.gema) + fc(3, -1, g * .72, C.gemaLuz, .8) + anel(6, 2, g, T, 4);
    if (C.brilho) s += fe(-4, -9, g * .34, g * .2, '#fff', C.brilho) + fc(15, 12, 2.6, '#fff', C.brilho * .7);
    if (e === 4) s += l('M-6 -4 L 6 4 L 16 -2', '#3A2A12', 2.5);
    return s;
  }
  /* O ovo mexido é UM monte macio e úmido, de beirada ondulada, com dobras cremosas por dentro (nada de bolinhas
     soltas com contorno). cru: a poça de ovo batido · selando: a poça com o monte começando no meio · no ponto: o
     monte fofo, amarelo-claro e brilhante · tostado: seco, com as dobras douradas · queimado: escuro e rachado. */
  const POCA = 'M-10 -60 Q 30 -66 52 -40 Q 74 -10 56 26 Q 40 60 0 58 Q -44 62 -62 26 Q -76 -12 -52 -40 Q -36 -58 -10 -60 Z';
  /** a beirada ondulada do monte: N gomos em volta (raio médio dado), com um pouco de irregularidade fixa */
  function monte(raio, gomos = 9) {
    const IRR = [1, .9, 1.08, .94, 1.04, .88, 1.06, .96, 1.02, .92, 1.05];
    let d = '';
    for (let k = 0; k <= gomos; k++) {
      const a = k * 6.283 / gomos - 1.2, q = raio * IRR[k % gomos % IRR.length], x = Math.cos(a) * q * 1.08, y = Math.sin(a) * q * .92;
      if (!k) { d = `M${n(x)} ${n(y)}`; continue; }
      const am = a - 3.1415 / gomos, qm = raio * 1.3 * IRR[(k + 3) % IRR.length];
      d += ` Q ${n(Math.cos(am) * qm * 1.08)} ${n(Math.sin(am) * qm * .92)} ${n(x)} ${n(y)}`;
    }
    return d + ' Z';
  }
  const DOBRAS = ['M-36 -12 Q -18 -34 8 -22', 'M-2 -30 Q 22 -40 38 -18', 'M-40 14 Q -22 -4 0 8', 'M4 -4 Q 24 -16 42 4', 'M-24 34 Q -6 18 16 30', 'M12 24 Q 30 14 40 26'];
  const MEXIDO_COR = [null,
    { massa: '#FFDF62', dobra: '#F1B828', creme: '#FFF3B4', brilho: .8 },
    { massa: '#FFDB52', dobra: '#EFB01E', creme: '#FFF0A6', brilho: .75 },
    { massa: '#E6AE46', dobra: '#A56A20', creme: '#F6D488', brilho: .2 },
    { massa: '#3A2F2B', dobra: '#17110F', creme: '#4A3E3A', brilho: 0 }];
  function ovoMexido(e) {
    if (e === 0) return f(POCA, '#FFD23F', .88) + arco(0, 0, 44, 195, 255, '#fff', 9, .75) + fe(20, 22, 10, 5, '#fff', .4) + contorno(POCA, 4);
    const C = MEXIDO_COR[e], k = e === 1 ? .62 : 1, D = monte(46);
    let m = f(D, C.massa);
    // as dobras: uma sombra curva e, logo acima dela, a crista cremosa (é isso que faz parecer ovo e não bolinha)
    DOBRAS.forEach((d, i) => { m += l(d, C.dobra, e === 3 ? 6 : 5) + `<g transform="translate(-1 -6)">` + l(d, C.creme, e === 4 ? 3 : 7) + '</g>' + (C.brilho && i % 2 === 0 ? `<g transform="translate(-2 -9)">` + l(d, '#fff', 2.5).replace('<path ', `<path opacity="${C.brilho}" `) + '</g>' : ''); });
    if (e === 3) m += fe(-22, 22, 12, 6, '#A56A20', .55) + fe(28, -26, 10, 5, '#A56A20', .55) + fe(30, 20, 8, 4, '#8A5218', .5);          // as pontas douraram demais
    if (e === 4) m += l('M-30 -4 L -10 4 L 6 -8 L 28 2 M-10 4 L -14 26 M 6 -8 L 12 -30', '#5B4F52', 2.5) + fc(-26, 20, 5, FUNDO) + fc(26, 22, 4, FUNDO);
    m += contorno(D, 4.5);
    // uns farelinhos soltos em volta
    const farelo = (x, y, q) => f(`M${x - q} ${y} Q ${x - q} ${y - q} ${x} ${y - q * .8} Q ${x + q * 1.1} ${y - q * .6} ${x + q} ${y + q * .4} Q ${x} ${y + q} ${x - q} ${y} Z`, C.massa) + contorno(`M${x - q} ${y} Q ${x - q} ${y - q} ${x} ${y - q * .8} Q ${x + q * 1.1} ${y - q * .6} ${x + q} ${y + q * .4} Q ${x} ${y + q} ${x - q} ${y} Z`, 3.5);
    const soltos = e === 1 ? '' : farelo(-62, 30, 8) + farelo(58, -38, 7) + farelo(50, 46, 6);
    if (e === 1) return f(POCA, '#FFD23F', .78) + contorno(POCA, 3.5).replace('<path ', '<path opacity=".6" ') + arco(0, 0, 50, 200, 240, '#fff', 6, .6) + em(2, 2, k, m);
    return soltos + m;
  }
  function ovoInteiro() {
    let s = `<g transform="rotate(-24)">` + `<ellipse cx="0" cy="0" rx="40" ry="52" fill="#F4D3AA" stroke="${T}" stroke-width="5"/>` + fe(-6, -4, 30, 42, '#FBE3C4') +
      fe(-14, -22, 9, 15, '#fff', .75) + [[12, 18], [20, -6], [-2, 30], [14, -28]].map(([x, y]) => fc(x, y, 2.4, '#D9A878')).join('') + '</g>';
    return s;
  }
  COZ.ingrediente('ovo', { nome: 'ovo', classe: 'ovo', raio: 62, silhueta: CLARA, inteiro: ovoInteiro, pedaco: ovoFrito, outras: [['mexido', 'ovo mexido']], mexido: ovoMexido, naGaveta: .8 });
})();
