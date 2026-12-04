/* Mundo da Pipoca — minijogo de COZINHAR em TRÊS TELAS (COZINHAR.md, seção 14): a arte das peças novas e a arrumação
   de cada tela. As peças que já existiam (frigideira, panela, tábua, faca, prato...) continuam em arte.js.
     1. PREPARO: a geladeira, a tábua grande, a faca, o liquidificador, a tigela, os temperos e a bandeja que leva tudo
     2. FOGÃO:   o prato e os utensílios à esquerda, as duas bocas com a frigideira e a panela, a tampa e o forno à direita e,
                 embaixo, a GAVETA DE TÁBUA com o que veio do preparo: puxar um item traz uma tabuinha com ele, que se
                 despeja em qualquer panela ou no forno
     3. MESA:    a mesa posta vista de cima, o prato grande, a sineta e a Pipoca do outro lado, esperando
   PC.cozinhar.arte.<peça>()            liquidificador, tigela, bandeja, forno, madeira, toalha, talher, copo, seta
   PC.cozinhar.TELAS                    onde cada coisa fica em cada tela: { preparo, fogao, mesa }
   PC.cozinhar.arte.telaPreparo(o) / telaFogao(o) / telaMesa(o)   a tela montada, parada (a folha de arte:
                                        jogo/teste/cozinhar-telas.html) */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, r, c, e, p, l, f, fr, fe, tom, em, n } = CASA;
  const COZ = PC.cozinhar, A = COZ.arte;
  const { fc, anel, arco, sombraDe, sCirc, sRet, sorteio, novoId } = A.ajuda;
  const CORAL = '#FF7A6B', AMA = '#FFC93C', AGUA = '#2EC4B6', MAD1 = '#C98A55', MAD2 = '#A9703F', MAD3 = '#8A5A34', CREME = '#FFF4E6',
    BRANCO = '#F4F8FE', BRANCO_S = '#C9D6EA', METAL = '#D3DCE7', METAL_S = '#A3B2C5', FERRO = '#4B4068', VIDRO = '#BFE8FF', LILAS = '#B48BE0';

  // ================================================================ as peças novas
  /** O liquidificador (de frente, em pé; (0,0) = o meio do pé): a base coral com o botão, o copo de vidro com as marcas,
   *  a alça e a tampa. dentro = a cor do que está no copo (ou nada); nivel (0 a 1) = quanto tem */
  function liquidificador(dentro, nivel = .6, semTampa) {       // (semTampa: o jogo pinta a tampa à parte, para ela abrir)
    let s = fe(8, 4, 76, 12, T, .17);
    s += p('M-62 0 Q -66 -44 -50 -62 H 50 Q 66 -44 62 0 Z', CORAL, 5) + f('M-52 -6 Q -56 -40 -44 -54 H -24 Q -34 -36 -32 -6 Z', '#fff', .25);
    s += c(0, -30, 17, CREME, 4.5) + l('M0 -43 V -30', T, 5) + fc(-34, -14, 4, '#fff', .6) + fc(34, -14, 4, tom(CORAL, -.2));
    s += r(-38, -78, 76, 18, FERRO, 7, 5);                                                   // o encaixe do copo
    s += l('M44 -214 Q 86 -206 82 -166 Q 78 -130 42 -128', T, 19) + l('M44 -214 Q 86 -206 82 -166 Q 78 -130 42 -128', '#DDF3FF', 8);   // a alça
    const COPO = 'M-52 -244 H 52 L 40 -78 H -40 Z';
    s += p(COPO, '#EAF7FF', 5);
    if (dentro) { const y = -84 - 150 * nivel, lg = 40 + 12 * nivel; s += f(`M${-lg} ${y} Q 0 ${y - 10} ${lg} ${y} L 38 -82 H -38 Z`, dentro, .92) + f(`M${-lg} ${y} Q 0 ${y - 10} ${lg} ${y} Q 0 ${y + 8} ${-lg} ${y} Z`, tom(dentro, .35)); }
    return s + (semTampa ? '' : liquidificadorFrente() + em(58, -251, 1, liquidificadorTampa()));
  }
  /** o que fica na frente do que está dentro do copo: o reflexo do vidro e as marcas de medida (no jogo, o conteúdo é
   *  pintado entre o liquidificador vazio e esta frente, e a tampa vem por último) */
  function liquidificadorFrente() {
    return f('M-44 -238 H -30 L -26 -86 H -34 Z', '#fff', .65) + [-200, -168, -136, -104].map(y => l(`M22 ${y} h 14`, '#9EC8E4', 3)).join('');
  }
  /** a tampa do liquidificador, à parte, para poder ABRIR: (0,0) = a ponta direita dela (a dobradiça, do lado da alça) */
  function liquidificadorTampa() {
    return `<g transform="translate(-58 251)">` + r(-18, -278, 36, 18, tom(FERRO, .2), 7, 4.5) + r(-58, -262, 116, 22, FERRO, 9, 5) + fr(-50, -258, 60, 6, '#7B719E', 3) + '</g>';
  }

  /** a tigela de misturar (vista de cima, raio 86): louça azul por fora, creme por dentro. dentro = a cor da massa (ou nada) */
  function tigela(dentro) {
    let s = sCirc(0, 0, 88);
    s += c(0, 0, 86, '#4DA3FF', 6) + arco(0, 0, 79, 185, 285, '#9CCBFF', 6) + arco(0, 0, 79, 15, 75, '#2F7FD6', 6);
    s += c(0, 0, 70, tom(CREME, -.08), 4) + fc(4, 5, 58, CREME) + arco(0, 0, 62, 190, 270, T, 12, .08);
    if (dentro) s += fc(0, 0, 64, dentro) + arco(0, 0, 46, 200, 250, '#fff', 10, .55) + arco(0, 0, 30, 20, 60, '#fff', 6, .35);
    return s;
  }

  /** A bandeja que leva a comida de uma tela para a outra (vista de cima, l × a em volta do meio): madeira clara, a
   *  beirada mais alta e as duas alças vazadas nas pontas */
  function bandeja(larg = 300, alt = 210) {
    const x = -larg / 2, y = -alt / 2, rnd = sorteio(5);
    let s = sRet(x, y, larg, alt, 30);
    s += r(x, y, larg, alt, MAD2, 30, 6) + fr(x + 4, y + 4, larg - 16, alt - 16, '#E2B07A', 26);
    s += `<rect x="${x + 22}" y="${y + 22}" width="${larg - 44}" height="${alt - 44}" rx="16" fill="#F1CD9C" stroke="${tom(MAD1, -.12)}" stroke-width="4"/>`;
    for (let k = 0; k < 4; k++) { const yy = y + 44 + k * (alt - 88) / 3 + rnd() * 6; s += l(`M${x + 40} ${n(yy)} q ${n(larg / 4)} ${n((rnd() - .5) * 12)} ${n(larg - 80)} 0`, '#E2B07A', 3); }
    // as alças: um vão em cada ponta (aparece a bancada)
    [x + 11, -x - 11].forEach(ax => { s += `<rect x="${n(ax - 6)}" y="-34" width="12" height="68" rx="6" fill="#F6EBD9" stroke="${T}" stroke-width="3.5"/>`; });
    return s;
  }

  /** A tabuinha que sai da gaveta com um item do preparo (vista de cima, 170 × 130 em volta do meio): uma tábua pequena
   *  com o cabinho furado; a comida vai em cima, e ela se despeja inclinando */
  function tabuinha() {
    const d = 'M-70 -65 H 50 Q 70 -65 70 -45 V -22 H 96 Q 108 -22 108 -10 V 10 Q 108 22 96 22 H 70 V 45 Q 70 65 50 65 H -70 Q -90 65 -90 45 V -45 Q -90 -65 -70 -65 Z';
    let s = sombraDe(`<path d="${d}"/>`, .9);
    s += p(d, MAD2, 5.5) + f('M-68 -60 H 48 Q 64 -60 64 -45 V 38 Q 64 54 48 54 H -68 Q -84 54 -84 38 V -45 Q -84 -60 -68 -60 Z', '#E2B07A');
    s += l('M-72 -30 Q -20 -38 52 -30 M-72 2 Q -10 -6 52 4 M-72 32 Q -20 26 52 34', MAD1, 3) + c(92, 0, 7, '#F6EBD9', 3.5);
    return s;
  }

  /** A GAVETA DE TÁBUA do fogão (embaixo da tela, como a da geladeira): madeira clara de tábua de cortar, com o puxador de
   *  corda, a canaleta e as marquinhas de faca; em cada vaga, um item que veio do preparo em cima da tabuinha dele.
   *  itens = [svg do que está em cada vaga]; vagas vazias aparecem só com a marca da tabuinha */
  function gavetaDeTabua(itens = [], vagas = 8) {
    const G = COZ.TELAS.fogao.gaveta, x1 = G.x + G.l, mx = G.x + G.l / 2, rnd = sorteio(41);
    let s = r(G.x, G.y, G.l, G.a + 30, MAD2, 30, 6) + fr(G.x + 4, G.y + 4, G.l - 16, 30, '#E2B07A', 24) + fr(G.x + 12, G.y + 8, G.l - 40, 6, '#F6D9AE', 3);
    // o puxador de corda, no meio da frente, entre dois furinhos
    s += c(mx - 150, G.y + 19, 8, MAD3, 3.5) + c(mx + 150, G.y + 19, 8, MAD3, 3.5) + l(`M${mx - 150} ${G.y + 19} Q ${mx} ${G.y + 52} ${mx + 150} ${G.y + 19}`, T, 13) +
      l(`M${mx - 150} ${G.y + 19} Q ${mx} ${G.y + 52} ${mx + 150} ${G.y + 19}`, CREME, 7) + l(`M${mx - 150} ${G.y + 19} Q ${mx} ${G.y + 52} ${mx + 150} ${G.y + 19}`, '#D9B98A', 7).replace('<path ', '<path stroke-dasharray="6 9" ');
    // o fundo: madeira de tábua, com a canaleta em volta e os riscos de faca
    s += r(G.x + 10, G.y + 36, G.l - 20, G.a, '#EBC592', 22, 5) + `<rect x="${G.x + 22}" y="${G.y + 47}" width="${G.l - 44}" height="${G.a}" rx="14" fill="none" stroke="${MAD1}" stroke-width="4" opacity=".7"/>`;
    for (let k = 0; k < 10; k++) { const x = G.x + 60 + rnd() * (G.l - 220), y = G.y + 62 + rnd() * (G.a - 50); s += l(`M${n(x)} ${n(y)} l ${n(50 + rnd() * 70)} ${n((rnd() - .5) * 16)}`, '#F6DDB6', 3); }
    for (let k = 0; k < vagas; k++) {
      const v = vagaDaTabua(k);
      s += `<rect x="${n(v.x - G.vaga / 2)}" y="${G.y + 50}" width="${G.vaga}" height="${G.a - 62}" rx="20" fill="${tom(MAD1, .32)}" stroke="${T}" stroke-width="${itens[k] ? 4.5 : 3}" ${itens[k] ? '' : 'stroke-dasharray="4 12" opacity=".55"'}/>`;
      if (itens[k]) s += em(v.x - 4, v.y, .72, tabuinha()) + em(v.x - 10, v.y, 1, itens[k]);
    }
    return s;
  }
  /** o meio da vaga k da gaveta de tábua */
  function vagaDaTabua(k) { const G = COZ.TELAS.fogao.gaveta; return { x: G.x + G.margem + G.passo * (k + .5), y: G.y + 50 + (G.a - 62) / 2 }; }

  /** O forno de bancada (de frente, em pé; (0,0) = o meio do pé): a porta com o vidro, o puxador e os dois botões.
   *  aceso = a luz quente lá dentro; dentro = svg do que está assando (aparece pelo vidro) */
  function forno(aceso, dentro) {
    let s = fe(8, 4, 140, 12, T, .17);
    s += r(-112, -8, 26, 12, FERRO, 5, 4) + r(86, -8, 26, 12, FERRO, 5, 4);
    s += r(-132, -196, 264, 190, BRANCO_S, 22, 6) + fr(-128, -192, 244, 170, BRANCO, 18);
    s += r(-116, -182, 232, 36, '#E4EBF5', 12, 4);                                               // o painel
    s += [[-84, CORAL], [-44, AMA]].map(([x, cor]) => c(x, -164, 12, cor, 4) + l(`M${x} -173 V -164`, T, 3.5)).join('') +
      r(20, -174, 80, 20, '#3B3552', 8, 3.5) + (aceso ? fc(36, -164, 5, '#FF7A3C') + fc(52, -164, 5, '#FFC93C') : fc(36, -164, 5, '#6A6190'));
    s += r(-116, -136, 232, 122, '#3F3759', 16, 5);                                              // a porta e o vidro
    s += r(-100, -112, 200, 82, aceso ? '#5A3B2E' : '#2E2942', 12, 4) + (aceso ? fr(-96, -52, 192, 18, '#FFB15E', 8, .7) + fr(-96, -108, 192, 10, '#FF8A3C', 6, .35) : '');
    if (dentro) s += em(0, -58, 1, dentro);
    s += f('M-88 -106 L -64 -106 L -92 -42 L -96 -42 L -96 -86 Z', '#fff', .16) + f('M-48 -106 L -36 -106 L -64 -36 L -76 -36 Z', '#fff', .12);
    s += r(-84, -134, 168, 14, METAL, 7, 4) + fr(-78, -131, 156, 4, '#fff', 2, .8);            // o puxador
    return s;
  }

  /* O forno ABERTO, em duas partes (o jogo pinta a comida entre elas):
       fornoDentro(aceso)  a boca aberta, com a grade onde a comida fica deitada ((0,0) = o meio do pé, como forno())
       fornoPorta()        a porta deitada para a frente, vista por dentro ((0,0) = a dobradiça; o jogo a estica de 0 a 1) */
  function fornoDentro(aceso) {
    let s = r(-116, -136, 232, 122, aceso ? '#5A3B2E' : '#2E2942', 16, 5) + fr(-104, -126, 208, 102, aceso ? '#7A4E36' : '#3B3552', 10);
    if (aceso) s += fr(-104, -38, 208, 14, '#FFB15E', 6, .75) + fr(-104, -126, 208, 10, '#FF8A3C', 6, .45);
    s += l('M-104 -96 H 104', aceso ? '#9A6A4A' : '#55507A', 3);                                   // a marca da prateleira de cima
    s += l('M-106 -42 H 106', T, 9) + l('M-106 -42 H 106', METAL, 4) + [-70, -35, 0, 35, 70].map(x => l(`M${x} -46 v 8`, METAL_S, 3)).join('');   // a grade
    return s;
  }
  function fornoPorta() {
    let s = fe(0, 58, 136, 10, T, .15);
    s += p('M-116 0 H 116 L 134 56 H -134 Z', '#4A4266', 5) + p('M-96 9 H 96 L 108 42 H -108 Z', '#2A2540', 4);
    s += f('M-80 13 L -58 13 L -74 38 L -98 38 Z', '#fff', .16) + f('M-44 13 L -32 13 L -46 38 L -60 38 Z', '#fff', .12);
    s += r(-90, 52, 180, 13, METAL, 6, 4) + fr(-84, 55, 168, 4, '#fff', 2, .8);                    // o puxador, na beirada de cá
    return s;
  }

  /** o tampo de madeira da mesa, visto de cima (a tela inteira) */
  function madeira(larg = 1600, alt = 900) {
    const rnd = sorteio(21);
    let s = fr(0, 0, larg, alt, MAD1);
    for (let k = 0; k < 9; k++) { const y = 20 + k * 104 + rnd() * 20; s += l(`M0 ${n(y)} Q ${larg / 3} ${n(y + (rnd() - .5) * 26)} ${larg * 2 / 3} ${n(y)} T ${larg} ${n(y + (rnd() - .5) * 18)}`, MAD2, 5).replace('<path ', '<path opacity=".55" '); }
    return s;
  }
  /** a toalha xadrez amarela por cima da mesa (do y dado para baixo, saindo pela borda de baixo da tela), com o pesponto */
  function toalha(y0 = 300, larg = 1600, alt = 900) {
    const id = novoId(), x0 = 150, lt = larg - 300, at = alt - y0 + 60;
    let s = sRet(x0, y0, lt, at, 46, 1.4) + `<defs><clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${lt}" height="${at}" rx="46"/></clipPath></defs>`;
    let x = fr(x0, y0, lt, at, '#FFFDF8');
    for (let k = x0; k < x0 + lt; k += 104) x += fr(k, y0, 52, at, AMA, 0, .45);
    for (let k = y0; k < y0 + at; k += 104) x += fr(x0, k, lt, 52, AMA, 0, .45);
    s += `<g clip-path="url(#${id})">${x}</g><rect x="${x0}" y="${y0}" width="${lt}" height="${at}" rx="46" fill="none" stroke="${T}" stroke-width="6"/>`;
    s += `<rect x="${x0 + 26}" y="${y0 + 26}" width="${lt - 52}" height="${at - 52}" rx="28" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round" opacity=".9"/>`;
    return s;
  }

  /** garfo ou colher, deitado na vertical (vista de cima; (0,0) = o meio do cabo) */
  function talher(qual) {
    const cabo = '<rect x="-9" y="-10" width="18" height="150" rx="9"/>';
    let s = sombraDe(cabo + (qual === 'garfo' ? '<rect x="-24" y="-112" width="48" height="110" rx="14"/>' : '<ellipse cx="0" cy="-66" rx="30" ry="46"/>'), .5);
    s += r(-9, -10, 18, 150, METAL, 9, 4.5) + fr(-4, 0, 5, 128, '#fff', 2, .8);
    if (qual === 'garfo') s += p('M-24 -112 V -50 Q -24 -8 0 -8 Q 24 -8 24 -50 V -112 H 12 V -56 H 6 V -112 H -6 V -56 H -12 V -112 Z', METAL, 4.5) + f('M-19 -106 V -52 Q -19 -20 -6 -14 Q -14 -30 -14 -52 V -106 Z', '#fff', .7);
    else s += e(0, -66, 30, 46, METAL, 4.5) + fe(-4, -70, 18, 32, '#fff', .55) + arco(0, -66, 22, 20, 80, METAL_S, 5);
    return s;
  }

  /** o copo de suco (visto de cima, raio 46) com o canudo */
  function copo(cor = '#FF9F43') {
    let s = sCirc(0, 0, 48);
    s += c(0, 0, 46, '#EAF7FF', 5) + fc(0, 0, 37, cor) + arco(0, 0, 28, 200, 250, '#fff', 8, .6) + arco(0, 0, 41, 190, 280, '#fff', 4, .9);
    s += l('M10 6 L 66 -44', T, 13) + l('M10 6 L 66 -44', '#FF8FC2', 6) + l('M22 -5 l 6 -5 M36 -17 l 6 -5 M50 -30 l 6 -5', '#fff', 5);
    return s;
  }

  /** a seta de passar de tela (dir: -1 esquerda, 1 direita), com a figurinha do lugar para onde vai (svg) e, no fogão,
   *  a fumacinha de "tem coisa passando do ponto" */
  function seta(dir, figura, fumaca) {
    let s = fc(0, 8, 58, T) + c(0, 0, 58, AMA, 6) + fc(-4, -5, 46, tom(AMA, .25)) + arco(0, 0, 46, 195, 265, '#fff', 7, .6);
    s += l(`M${-12 * dir} -24 L ${14 * dir} 0 L ${-12 * dir} 24`, T, 13);
    if (figura) s += em(40 * dir, -46, 1, c(0, 0, 30, '#fff', 4.5) + figura);
    // (a fumaça sobe de cima da figurinha, puxada para dentro da tela: não cobre a chama nem sai pela beirada)
    if (fumaca) s += [[4, -86, 13], [14, -108, 17], [4, -134, 21]].map(([x, y, q]) => fc((40 - x) * dir, y, q, '#8A8492', .78)).join('');
    return s;
  }
  /** as figurinhas das três telas (para a seta e as bolinhas): a faca, a chama e o prato */
  const FIGURA_DE = {
    preparo: () => `<g transform="rotate(-40) scale(.26)">${A.faca()}</g>`,
    fogao: () => f('M0 -19 Q 17 0 0 18 Q -17 0 0 -19 Z', '#FF7A3C') + f('M0 -6 Q 8 4 0 13 Q -8 4 0 -6 Z', AMA),
    mesa: () => c(0, 0, 17, '#fff', 3) + anel(0, 0, 10, '#8FD9D0', 3),
  };
  /** as três bolinhas de "em que tela estou" (a de agora, maior e amarela), em volta de (0,0) */
  const bolinhas = agora => ['preparo', 'fogao', 'mesa'].map((id, k) => em((k - 1) * 62, 0, id === agora ? 1 : .78,
    c(0, 0, 25, id === agora ? AMA : '#FFF8E8', 4.5) + FIGURA_DE[id]())).join('');

  /* O BOLO: a massa de panqueca que foi para o forno, numa forma redonda de alumínio (vista de cima, raio 62).
     cru: a massa lisa e brilhante na forma · selando: crescendo, a beirada firme · no ponto: dourado, com rachadinhos e
     brilho · tostado: marrom, a beirada escura · queimado: preto, rachado, com fumaça de quem passou da hora. */
  const BOLO_COR = [
    { massa: '#FFEBB0', beira: '#F3D98A', risco: null, brilho: .7 },
    { massa: '#F8DC8C', beira: '#E6BE5E', risco: '#E6BE5E', brilho: .45 },
    { massa: '#E9A84A', beira: '#C97E2A', risco: '#B56A22', brilho: .5 },
    { massa: '#9A5E2A', beira: '#5E3618', risco: '#5E3618', brilho: .12 },
    { massa: '#2E2623', beira: '#17110F', risco: '#5B4F52', brilho: 0 }];
  function bolo(e) {
    const C = BOLO_COR[e];
    let s = c(0, 0, 62, METAL, 5) + arco(0, 0, 55, 190, 280, '#fff', 6, .9) + arco(0, 0, 55, 20, 70, METAL_S, 6);      // a forma
    s += fc(0, 0, 49, C.beira) + fc(-1, -2, e === 0 ? 47 : 43, C.massa);
    if (C.risco) s += l('M-22 -8 Q -8 -16 6 -6 Q 16 0 26 -10 M-14 18 Q 0 10 16 18', C.risco, 3.5);
    if (e === 2) s += fe(-14, -18, 16, 7, '#FFF0B8', .6) + fe(16, 12, 10, 5, '#FFF0B8', .5);
    if (e === 4) s += fc(-16, 14, 6, '#17110F') + fc(18, -14, 5, '#17110F');
    if (C.brilho) s += arco(0, 0, 34, 200, 250, '#fff', 8, C.brilho);
    return s + anel(0, 0, 49, T, 3.5);
  }
  if (COZ.ING && COZ.ING.panqueca) { COZ.ING.panqueca.bolo = bolo; COZ.ING.panqueca.outras = (COZ.ING.panqueca.outras || []).concat([['bolo', 'bolo']]); }

  // ================================================================ onde cada coisa fica em cada tela
  const SETA_E = { x: 66, y: 450 }, SETA_D = { x: 1534, y: 450 };   // (no meio da altura, nas beiradas: longe dos botões do alto)
  COZ.TELAS = {
    ordem: ['preparo', 'fogao', 'mesa'],
    setas: [SETA_E, SETA_D], bolinhas: { x: 316, y: 60 },          // (as bolinhas ficam entre o botão de voltar e a plaquinha)
    preparo: {
      // (o sal e a pimenta acima da tábua; a tigela à direita da faca; o liquidificador, maior, no canto de cima à direita)
      // (a Pipoca não fica mais aqui: a LIXEIRA, grande, tomou o canto dela, e tudo o que despeja pode ser esvaziado nela)
      tabua: { x: 360, y: 428, k: 1.45 }, faca: { x: 660, y: 448, rot: -90, k: .95 },
      sal: { x: 250, y: 230 }, pimenta: { x: 324, y: 230 }, palitos: { x: 462, y: 182, k: .78 },      // (o cortador de palitos, ao lado dos temperos)
      tigela: { x: 820, y: 470 }, liquidificador: { x: 1226, y: 490, k: 1.5 }, copo: { x: 1426, y: 410 },
      bandeja: { x: 1296, y: 606, l: 310, a: 208 }, lixeira: { x: 124, y: 772, k: 1.5 },
      gaveta: COZ.LUGAR.gaveta, pipoca: COZ.LUGAR.pipoca,
    },
    fogao: {
      fogao: { x: 420, y: 126, l: 790, a: 500 }, bocas: [{ x: 620, y: 350 }, { x: 1005, y: 350 }], seletores: [{ x: 640, y: 568 }, { x: 1005, y: 568 }],      // (cada seletor embaixo da sua boca)
      prato: { x: 250, y: 270 }, colher: { x: 288, y: 452, rot: 90, k: .8 }, espatula: { x: 288, y: 534, rot: 90, k: .8 }, lixeira: { x: 124, y: 772, k: 1.5 },      // (no canto, no lugar da Pipoca)
      oleo: { x: 620, y: 730, k: .72 }, jarra: { x: 716, y: 730, k: .78 }, manteiga: { x: 850, y: 686, k: .9 },      // debaixo do fogão: o que vai na panela
      pano: { x: 1345, y: 300, rot: 6 }, tampa: { x: 1345, y: 300 }, forno: { x: 1345, y: 668 },
      gaveta: { x: 256, y: 738, l: 1352, a: 162, passo: 165, vaga: 150, margem: 12 },     // a gaveta de tábua: 8 vagas
      pipoca: COZ.LUGAR.pipoca,
    },
    mesa: {
      prato: { x: 800, y: 626, k: 1.6 }, garfo: { x: 540, y: 650 }, colher: { x: 1060, y: 650 }, copo: { x: 1216, y: 508 }, sineta: { x: 1330, y: 748, k: 1.25 },
      toalha: 404, encosto: { x: 612, y: 190, l: 376, a: 260 }, pipoca: { x: 580, y: 108, l: 440 },
    },
  };

  // ================================================================ as três telas montadas (paradas)
  const em0 = (q, s) => em(q.x, q.y, q.k || 1, s, q.rot || 0);
  /** as setas e as bolinhas de uma tela */
  function navegacao(qual, fumacaNoFogo) {
    const K = COZ.TELAS, k = K.ordem.indexOf(qual);
    let s = em(K.bolinhas.x, K.bolinhas.y, 1, bolinhas(qual));
    if (k > 0) s += em0(K.setas[0], seta(-1, FIGURA_DE[K.ordem[k - 1]](), fumacaNoFogo && K.ordem[k - 1] === 'fogao'));
    if (k < 2) s += em0(K.setas[1], seta(1, FIGURA_DE[K.ordem[k + 1]](), fumacaNoFogo && K.ordem[k + 1] === 'fogao'));
    return s;
  }
  const pipocaEm = (P, pose) => (PC.pipoca ? A.pipocaCozinheira(pose).replace('<svg ', `<svg x="${P.x}" y="${P.y}" width="${P.l}" height="${n(P.l * 270 / 250)}" overflow="visible" `) : '');

  /** PREPARO. o = { naTabua, naBandeja, noLiquidificador (cor), naTigela (cor), gaveta: [svg], pipoca: pose } */
  function telaPreparo(o = {}) {
    const L = COZ.TELAS.preparo;
    let s = A.bancada();
    s += em0(L.lixeira, A.lixeira()) + em0(L.tabua, A.tabua()) + (o.naTabua ? em(L.tabua.x, L.tabua.y, 1, o.naTabua) : '') + em0(L.faca, A.faca());
    s += em0(L.sal, A.tempero(false)) + em0(L.pimenta, A.tempero(true));
    s += em0(L.tigela, tigela(o.naTigela)) + em0(L.bandeja, bandeja(L.bandeja.l, L.bandeja.a)) + (o.naBandeja ? em(L.bandeja.x, L.bandeja.y, 1, o.naBandeja) : '');
    s += em0(L.liquidificador, liquidificador(o.noLiquidificador));
    s += A.gaveta(11);
    (o.gaveta || []).forEach((g, k) => { const G = L.gaveta; s += em(G.x + G.margem + G.passo * (k + .5), G.y + 48 + (G.a - 58) / 2, 1, g); });
    return s + navegacao('preparo', o.fumaca);
  }
  /** FOGÃO. o = { fogo: [n, n], agua, comida (na frigideira), naPanela, noPrato, forno: aceso, pipoca,
   *    gaveta: [svg de cada item que veio do preparo], naMao: { x, y, rot, item: svg } (a tabuinha puxada da gaveta) } */
  function telaFogao(o = {}) {
    const L = COZ.TELAS.fogao, fogo = o.fogo || [0, 0];
    let s = A.bancada();
    s += em0(L.prato, A.prato()) + (o.noPrato ? em0(L.prato, o.noPrato) : '') + em0(L.colher, A.colher()) + em0(L.espatula, A.espatula()) + em0(L.lixeira, A.lixeira());
    s += em0(L.pano, A.pano()) + em0(L.tampa, A.tampa()) + em0(L.forno, forno(o.forno));
    s += em0(L.oleo, A.oleo()) + em0(L.jarra, A.jarra()) + em0(L.manteiga, A.manteigueira());
    s += A.fogao({ fogo, fase: o.fase, cobertas: [150, 135], lugar: L });
    s += em0(L.bocas[1], A.panela({ agua: o.agua })) + (o.naPanela ? em0(L.bocas[1], o.naPanela) : '');
    s += em0(L.bocas[0], A.frigideira({ quente: fogo[0] ? fogo[0] / 2 : 0 })) + (o.comida ? em0(L.bocas[0], o.comida) : '');
    s += gavetaDeTabua(o.gaveta || []);
    if (o.naMao) s += em(o.naMao.x, o.naMao.y, 1, tabuinha() + o.naMao.item, o.naMao.rot || 0);
    return s + navegacao('fogao');
  }
  /* A mesa em duas camadas (no jogo, a Pipoca viva fica entre elas): o FUNDO (o tampo e o encosto da cadeira) e a
     FRENTE (a toalha, que cobre a Pipoca da barriga para baixo, e os talheres). */
  function mesaFundo() {
    const E = COZ.TELAS.mesa.encosto;
    return madeira() + r(E.x, E.y, E.l, E.a, CORAL, 40, 6) + fr(E.x + 14, E.y + 12, E.l - 44, 18, tom(CORAL, .3), 9);
  }
  function mesaFrente() { const L = COZ.TELAS.mesa; return toalha(L.toalha) + em0(L.garfo, talher('garfo')) + em0(L.colher, talher('colher')); }
  /** MESA. o = { noPrato (svg, no tamanho da cena: a tela amplia junto com o prato), pipoca: pose, suco: cor } */
  function telaMesa(o = {}) {
    const L = COZ.TELAS.mesa, id = novoId();
    // do outro lado da mesa, a Pipoca na cadeirinha dela: aparece da barriga para cima (a toalha cobre o resto)
    let s = mesaFundo();
    s += `<defs><clipPath id="${id}"><rect x="0" y="0" width="1600" height="${L.toalha}"/></clipPath></defs>`;
    s += `<g clip-path="url(#${id})">${pipocaEm(L.pipoca, o.pipoca || 'feliz')}</g>`;
    s += mesaFrente() + em0(L.copo, copo(o.suco));
    s += em0(L.prato, A.prato()) + (o.noPrato ? em0(L.prato, o.noPrato) : '') + em0(L.sineta, A.sineta());
    return s + navegacao('mesa');
  }

  Object.assign(A, { fornoDentro, fornoPorta, bolo, liquidificador, liquidificadorFrente, liquidificadorTampa, tigela, bandeja, tabuinha, gavetaDeTabua, vagaDaTabua, forno, madeira, toalha, talher, copo, seta, bolinhas, FIGURA_DE, mesaFundo, mesaFrente, telaPreparo, telaFogao, telaMesa });
})();
