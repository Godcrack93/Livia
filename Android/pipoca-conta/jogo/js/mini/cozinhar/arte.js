/* Mundo da Pipoca — minijogo de COZINHAR: a arte da cena (COZINHAR.md, seções 1 e 2).
   O fogão da Pipoca visto de cima, numa tela só (1600 × 900). Cada coisa é uma função que devolve SVG desenhado em volta
   de (0, 0) = o meio dela (as que ficam em pé, vistas de frente: (0, 0) = o meio do pé). A luz vem de cima, à esquerda:
   a sombra de tudo cai para baixo e para a direita (SOMBRA). Sem filtros: sombras e brilhos são formas.
   PC.cozinhar.arte.<coisa>(...)   as peças (frigideira, panela, tampa, boca, tabua, faca, prato...)
   PC.cozinhar.arte.cena(o)        a cena inteira montada (a folha de arte: jogo/teste/cozinhar-arte.html)
   PC.cozinhar.LUGAR               onde cada coisa fica na tela
   Os ingredientes ficam em ingredientes.js (PC.cozinhar.ING). */
(function () {
  'use strict';
  const PC = window.PC, CASA = window.CASA;
  const { T, r, c, e, p, l, f, fr, fe, brilho, tom, em, n } = CASA;
  const COZ = PC.cozinhar = PC.cozinhar || {};

  // ---------------------------------------------------------------- paleta (a da cozinha da casa)
  const CORAL = '#FF7A6B', AMA = '#FFC93C', AGUA = '#2EC4B6', VERDE = '#5CC84A', MAD1 = '#C98A55', MAD2 = '#A9703F', MAD3 = '#8A5A34',
    CREME = '#FFF4E6', BRANCO = '#F4F8FE', BRANCO_S = '#C9D6EA', METAL = '#D3DCE7', METAL_S = '#A3B2C5', FERRO = '#4B4068', VIDRO = '#BFE8FF';
  const PEDRA = '#F6EBD9';                    // a bancada (granilite claro)
  const SOMBRA = [9, 11];                     // para onde cai a sombra de uma coisa pousada (px)

  // ---------------------------------------------------------------- ajudantes
  let uid = 0;
  const novoId = () => 'coz' + (++uid);
  /** círculo e anel sem contorno */
  const fc = (x, y, raio, cor, op = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(raio)}" fill="${cor}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const anel = (x, y, raio, cor, sw, op = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(raio)}" fill="none" stroke="${cor}" stroke-width="${sw}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  /** um arco de círculo (de a0 a a1, em graus; 0 = direita, 90 = baixo), só o traço: os brilhos em meia-lua */
  const arco = (x, y, raio, a0, a1, cor, sw, op = 1) => {
    const q = a => [x + Math.cos(a * Math.PI / 180) * raio, y + Math.sin(a * Math.PI / 180) * raio];
    const [x0, y0] = q(a0), [x1, y1] = q(a1);
    return `<path d="M${n(x0)} ${n(y0)} A ${n(raio)} ${n(raio)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${n(x1)} ${n(y1)}" fill="none" stroke="${cor}" stroke-width="${sw}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  };
  /** a sombra de uma forma pousada: a mesma forma, deslocada (alto = quanto ela está levantada, 1 = pousada) */
  const sombraDe = (forma, alto = 1) => `<g transform="translate(${n(SOMBRA[0] * alto)} ${n(SOMBRA[1] * alto)})" fill="${T}" stroke="none" opacity=".17">${forma}</g>`;
  const sCirc = (x, y, raio, alto = 1) => sombraDe(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(raio)}"/>`, alto);
  const sRet = (x, y, w, h, rx, alto = 1) => sombraDe(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}"/>`, alto);
  /** degradê em roda (do meio para a borda) */
  const degrade = (id, cores, cx = 50, cy = 50, raio = 50) => `<radialGradient id="${id}" cx="${cx}%" cy="${cy}%" r="${raio}%">` +
    cores.map(([o, cor, op]) => `<stop offset="${o}" stop-color="${cor}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('') + '</radialGradient>';
  /** sorteio repetível (o granilite e os veios saem sempre iguais) */
  const sorteio = semente => { let s = semente; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

  // ================================================================ a bancada e o fogão
  /** a bancada de granilite: pedra clara com caquinhos coloridos (l × a, a partir de 0, 0) */
  function bancada(larg = 1600, alt = 900) {
    const rnd = sorteio(7), CACOS = ['#F3B7A6', '#A9DDD3', '#F6D98C', '#CDBDF0', '#E3D2BC', '#D9C4AA'];
    let s = fr(0, 0, larg, alt, PEDRA);
    for (let k = 0; k < 560; k++) {
      const x = rnd() * larg, y = rnd() * alt, t = 3 + rnd() * 7, a = rnd() * 6.3, lados = 3 + Math.floor(rnd() * 3);
      const pts = [];
      for (let j = 0; j < lados; j++) { const b = a + j * 6.283 / lados + (rnd() - .5) * .7, d = t * (.6 + rnd() * .5); pts.push(n(x + Math.cos(b) * d) + ',' + n(y + Math.sin(b) * d)); }
      s += `<polygon points="${pts.join(' ')}" fill="${CACOS[Math.floor(rnd() * CACOS.length)]}" opacity="${n(.38 + rnd() * .3)}"/>`;
    }
    return s;
  }

  /** os dentes de uma chama, em coroa: nivel 0 apagado, 1 baixo, 2 alto. fase (0 a 1) = o tremor */
  function chamas(nivel, fase = 0) {
    if (!nivel) return '';
    let s = '';
    const N = 14, base = 50, alto = nivel === 2 ? 58 : 32;
    for (let k = 0; k < N; k++) {
      const treme = 1 + Math.sin((fase * 6.283) + k * 2.4) * .13, c0 = alto * treme, larg = nivel === 2 ? 15 : 12;
      const gota = (comp, lg) => `M${-lg} ${-base} Q ${-lg * 1.05} ${-base - comp * .55} 0 ${-base - comp} Q ${lg * 1.05} ${-base - comp * .55} ${lg} ${-base} Z`;
      s += `<g transform="rotate(${n(k * 360 / N)})">` + f(gota(c0, larg), '#3E8BFF', .9) + f(gota(c0 * .66, larg * .6), '#A8DAFF', .95) +
        f(`M-4 ${-base - c0 * .78} Q 0 ${-base - c0 * 1.2} 4 ${-base - c0 * .78} Z`, '#FFB347', .95) + '</g>';
    }
    return s;
  }

  /** com uma panela em cima da boca acesa (raio = o da panela): um halo quente e as pontinhas da chama lambendo a beirada */
  function lambidas(nivel, fase, raio) {
    let s = anel(0, 0, raio + 7, '#FF9A3C', 14, nivel === 2 ? .4 : .22);
    for (let k = 0; k < 16; k++) {
      const comp = (nivel === 2 ? 22 : 11) * (1 + Math.sin(fase * 6.283 + k * 1.9) * .25);
      s += `<g transform="rotate(${n(k * 22.5 + 11)})">` + f(`M-9 ${-raio + 4} Q -8 ${-raio - comp * .6} 0 ${-raio - comp} Q 8 ${-raio - comp * .6} 9 ${-raio + 4} Z`, '#3E8BFF', .85) +
        f(`M-3 ${-raio - comp * .7} Q 0 ${-raio - comp * 1.25} 3 ${-raio - comp * .7} Z`, '#FFB347', .95) + '</g>';
    }
    return s;
  }

  /** uma boca do fogão vista de cima: a bacia de esmalte, o queimador e a grelha de ferro. nivel = a chama */
  function boca(nivel = 0, fase = 0, coberta = 0) {
    let s = fc(0, 0, 168, '#E2E9F3') + anel(0, 0, 168, BRANCO_S, 4);                    // a bacia rebaixada
    s += c(0, 0, 142, '#3B3552', 5) + fc(0, 0, 128, '#48406A') + arco(0, 0, 118, 190, 265, '#6A6190', 7, .6);
    if (nivel) { const id = novoId(); s += '<defs>' + degrade(id, [[0, '#FFB347', nivel === 2 ? .55 : .3], [1, '#FF7A3C', 0]]) + `</defs><circle r="128" fill="url(#${id})"/>`; }
    s += c(0, 0, 46, METAL_S, 5);                                                        // o queimador
    for (let k = 0; k < 14; k++) { const a = k * 6.283 / 14; s += fc(Math.cos(a) * 37, Math.sin(a) * 37, 3.6, '#5C5578'); }
    s += chamas(nivel, fase);
    s += c(0, 0, 28, '#5E557E', 5) + arco(0, 0, 18, 200, 260, '#9A92BC', 5, .8);         // a tampinha do queimador
    if (nivel && coberta) s += lambidas(nivel, fase, coberta);
    // a grelha: 6 braços de ferro, do queimador até a borda, com um pezinho na ponta
    for (let k = 0; k < 6; k++) {
      const a = k * 60 + 30;
      s += `<g transform="rotate(${a})">` + l('M60 0 H 150', T, 20) + l('M60 0 H 150', FERRO, 11) + l('M66 -3 H 144', '#6C6290', 3) + r(140, -14, 22, 28, FERRO, 7, 5) + '</g>';
    }
    return s;
  }

  /** o botão do fogo (visto de cima): gira para o nível. cor = a do botão */
  function botaoFogo(cor, nivel = 0) {
    const ang = [-130, -40, 40][nivel];
    let s = fc(0, 0, 40, '#D7DFEC') + anel(0, 0, 40, BRANCO_S, 3);
    // as três marquinhas: apagado (bolinha vazia), chama pequena, chama grande
    s += em(-34, -40, 1, c(0, 0, 6, BRANCO, 3)) + em(0, -54, .62, f('M0 -14 Q 12 0 0 12 Q -12 0 0 -14 Z', '#3E8BFF')) + em(36, -40, 1, f('M0 -15 Q 13 0 0 13 Q -13 0 0 -15 Z', '#3E8BFF'));
    s += sCirc(0, 0, 30, .6) + c(0, 0, 30, cor, 5) + fc(-3, -3, 22, tom(cor, .22)) + arco(0, 0, 21, 195, 265, '#fff', 5, .55);
    s += `<g transform="rotate(${ang})">` + l('M0 -26 V -8', T, 11) + l('M0 -25 V -9', '#fff', 5) + '</g>';
    return s;
  }

  /* O SELETOR DE POTÊNCIA de uma boca (fica logo embaixo dela; (0,0) = o meio): uma pílula com três teclas redondas, e a
     que vale fica acesa e maior. Da esquerda para a direita: APAGADO (a chama cinza riscada), FOGO BAIXO (uma chama
     pequena) e FOGO ALTO (uma chama grande). Toca-se direto na que se quer (nada de girar e contar toques). */
  const SELETOR_PASSO = 76;
  const chaminha = (k, fora, dentro) => em(0, 2, k, f('M0 -20 Q 4 -8 12 -2 Q 18 8 9 16 Q 0 22 -9 16 Q -18 8 -10 -4 Q -5 -10 0 -20 Z', fora) + (dentro ? f('M0 -4 Q 7 4 4 11 Q 0 15 -4 11 Q -7 4 0 -4 Z', dentro) : ''));
  function teclaDoFogo(qual, acesa) {
    const R = acesa ? 33 : 26;
    let s = acesa ? sCirc(0, 0, R, .7) + c(0, 0, R, qual === 0 ? '#8E9AB2' : qual === 1 ? '#FFD86B' : '#FF9A4A', 5) + arco(0, 0, R - 9, 195, 265, '#fff', 5, .6)
      : c(0, 0, R, '#F4F8FE', 3.5).replace(`stroke="${T}"`, 'stroke="#B9C5D8"');
    if (qual === 0) s += chaminha(.8, acesa ? '#fff' : '#B9C5D8') + l('M-13 13 L 13 -13', acesa ? T : '#8E9AB2', acesa ? 6 : 5);
    else if (qual === 1) s += chaminha(acesa ? .78 : .62, acesa ? '#FF7A3C' : '#F4B48E', acesa ? '#FFE27A' : '#FBE3B4');
    else s += chaminha(acesa ? 1.28 : 1, acesa ? '#F0502E' : '#F4B48E', acesa ? '#FFD23F' : '#FBE3B4');
    return s;
  }
  function seletorFogo(nivel = 0) {
    let s = r(-SELETOR_PASSO - 42, -42, SELETOR_PASSO * 2 + 84, 84, '#E4EBF5', 42, 4) + fr(-SELETOR_PASSO - 34, -36, SELETOR_PASSO * 2 + 60, 8, '#fff', 4, .8);
    [0, 1, 2].forEach(k => { if (k !== nivel) s += em((k - 1) * SELETOR_PASSO, 0, 1, teclaDoFogo(k, false)); });
    return s + em((nivel - 1) * SELETOR_PASSO, 0, 1, teclaDoFogo(nivel, true));
  }

  /** o tampo do fogão: esmalte branco, duas bocas e o painel dos botões. o = { fogo: [nivel, nivel], fase,
   *  cobertas: [raio da panela em cima de cada boca, ou 0] } */
  function fogao(o = {}) {
    const fogo = o.fogo || [0, 0], L = o.lugar || COZ.LUGAR, F = L.fogao;       // (o.lugar: outra arrumação, a da tela do fogão)
    let s = sRet(F.x, F.y, F.l, F.a, 40, 1.3);
    s += r(F.x, F.y, F.l, F.a, BRANCO_S, 40, 6) + fr(F.x + 4, F.y + 4, F.l - 18, F.a - 20, BRANCO, 36);     // o volume: a face clara puxada para cima
    s += `<rect x="${F.x + 14}" y="${F.y + 14}" width="${F.l - 34}" height="${F.a - 36}" rx="28" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>`;
    const br = novoId();
    s += `<defs><clipPath id="${br}"><rect x="${F.x + 16}" y="${F.y + 16}" width="${F.l - 38}" height="${F.a - 40}" rx="26"/></clipPath></defs>` +
      `<g clip-path="url(#${br})" fill="#fff">` + f(`M${F.x + 60} ${F.y} l 90 0 l -150 ${F.a} l -90 0 Z`, '#fff', .55) + f(`M${F.x + 190} ${F.y} l 30 0 l -150 ${F.a} l -30 0 Z`, '#fff', .45) + '</g>';
    const cob = o.cobertas || [0, 0];
    s += em(L.bocas[0].x, L.bocas[0].y, 1, boca(fogo[0], o.fase, cob[0])) + em(L.bocas[1].x, L.bocas[1].y, 1, boca(fogo[1], o.fase, cob[1]));
    // (a tela do fogão: um seletor de potência embaixo de cada boca, no lugar dos dois botões de girar)
    if (L.seletores) return s + L.seletores.map((q, k) => em(q.x, q.y, 1, seletorFogo(fogo[k]))).join('');
    // o painel dos botões, embaixo, entre as bocas
    s += r(F.x + F.l / 2 - 120, F.y + F.a - 104, 240, 88, '#E4EBF5', 30, 4);
    s += em(L.botoes[0].x, L.botoes[0].y, 1, botaoFogo(CORAL, fogo[0])) + em(L.botoes[1].x, L.botoes[1].y, 1, botaoFogo(AMA, fogo[1]));
    return s;
  }

  // ================================================================ panelas
  /** A frigideira (raio 150), o cabo de madeira para o ângulo `cabo` (graus). alto = levantada (a sombra se afasta).
   *  quente (0 a 1) = o brilho do fundo. O fundo de dentro tem raio FRIG_FUNDO (onde a comida anda). */
  function frigideira(o = {}) {
    const cabo = o.cabo == null ? 125 : o.cabo, alto = o.alto || 1, id = novoId();
    let cb = o.semSombra ? '' : sRet(140, -18, 212, 40, 20, alto);
    cb += r(138, -14, 52, 28, METAL, 9, 5) + fr(142, -11, 44, 8, '#fff', 4, .7) + fc(152, 3, 4, METAL_S) + fc(174, 3, 4, METAL_S);   // o pescoço de metal
    cb += r(178, -21, 172, 42, MAD1, 21, 5) + fr(190, -14, 148, 11, tom(MAD1, .28), 6) + fr(190, 7, 148, 7, MAD2, 4, .7);
    cb += c(330, 0, 8, MAD3, 4);                                                                                     // o furinho de pendurar
    let s = `<g transform="rotate(${cabo})">${cb}</g>`;
    if (!o.semSombra) s += sCirc(0, 0, 152, alto);
    s += '<defs>' + degrade(id, [[.55, '#2B2937'], [.86, '#3A3749'], [1, '#55516B']]) + '</defs>';
    s += c(0, 0, 150, '#55516E', 6);                                                     // a beirada
    s += arco(0, 0, 143, 180, 285, '#8D88AA', 6, .9) + arco(0, 0, 143, 20, 70, '#3D3A50', 6, .8);
    s += `<circle r="136" fill="url(#${id})"/>` + anel(0, 0, 136, T, 3, .55);            // a parede de dentro
    s += fc(0, 0, COZ.FRIG_FUNDO, '#2A2836');                                            // o fundo
    s += anel(0, 0, 84, '#33313F', 3) + anel(0, 0, 44, '#33313F', 3);
    if (o.quente) { const q = novoId(); s += '<defs>' + degrade(q, [[.7, '#FF8A3C', 0], [1, '#FF9A4C', .34 * o.quente]]) + `</defs><circle r="${COZ.FRIG_FUNDO}" fill="url(#${q})"/>`; }
    s += arco(0, 0, 96, 196, 262, '#fff', 16, .1) + arco(0, 0, 128, 205, 240, '#fff', 6, .5);   // o brilho em meia-lua
    return s;
  }

  /** A panela coral de duas alças (raio 135), por dentro esmalte creme. agua: 0 vazia, 1 fria, 2 fervendo */
  function panela(o = {}) {
    const alto = o.alto || 1;
    const alca = lado => `<g transform="scale(${lado} 1)">` + (o.semSombra ? '' : sRet(120, -30, 62, 60, 18, alto)) + r(120, -30, 62, 60, FERRO, 18, 5) + r(138, -14, 28, 28, PEDRA, 9, 4) + fr(126, -25, 46, 8, '#6C6290', 4) + '</g>';
    let s = alca(1) + alca(-1);
    if (!o.semSombra) s += sCirc(0, 0, 137, alto);
    s += c(0, 0, 135, CORAL, 6) + arco(0, 0, 128, 180, 290, tom(CORAL, .4), 6, .95) + arco(0, 0, 128, 15, 75, tom(CORAL, -.18), 6, .9);
    s += c(0, 0, 119, tom(CREME, -.1), 4);                                               // a parede de dentro
    s += fc(4, 5, 104, CREME);                                                           // o fundo (a parede de cá faz sombra nele)
    s += arco(0, 0, 110, 185, 275, T, 14, .08);
    if (o.agua) {
      s += fc(0, 0, 115, '#8FD3F2', .78) + arco(0, 0, 96, 200, 250, '#fff', 12, .5) + arco(0, 0, 70, 30, 60, '#fff', 8, .3);
      if (o.agua === 2) [[-50, -20, 13], [30, -52, 10], [56, 22, 15], [-18, 44, 11], [8, -6, 9], [-64, 30, 8], [70, -22, 8]].forEach(([x, y, q]) => { s += fc(x, y, q, '#fff', .55) + anel(x, y, q, '#E8F8FF', 3) + fc(x - q * .3, y - q * .3, q * .25, '#fff'); });
    }
    return s;
  }

  /** a tampa de vidro (raio 128): aro de metal, vidro e o pegador. embacada (0 a 1) = o vapor por dentro */
  function tampa(o = {}) {
    const alto = o.alto || 1;
    let s = o.semSombra ? '' : sCirc(0, 0, 130, alto);
    s += c(0, 0, 128, METAL, 6) + arco(0, 0, 121, 185, 280, '#fff', 6, .9) + arco(0, 0, 121, 20, 70, METAL_S, 6, .9);
    s += c(0, 0, 112, VIDRO, 4) + fc(0, 0, 110, '#E9F8FF', .45);
    if (o.embacada) s += fc(0, 0, 110, '#fff', .55 * o.embacada);
    s += arco(0, 0, 88, 195, 255, '#fff', 14, .7) + arco(0, 0, 60, 205, 240, '#fff', 8, .5) + arco(0, 0, 92, 25, 55, '#fff', 8, .35);
    s += fc(70, -62, 6, T, .5);                                                          // o furinho do vapor
    s += sCirc(0, 0, 26, .8) + c(0, 0, 26, FERRO, 5) + fc(-3, -3, 17, '#6C6290') + arco(0, 0, 15, 200, 260, '#fff', 5, .5);
    return s;
  }

  /** as silhuetas das panelas e da tampa (a forma cheia, sem cor): a tela pinta a sombra com elas */
  const SILHUETA = {
    frig: cabo => `<circle r="152"/><g transform="rotate(${cabo == null ? 125 : cabo})"><rect x="140" y="-20" width="212" height="42" rx="20"/></g>`,
    panela: () => '<circle r="137"/><rect x="-182" y="-30" width="62" height="60" rx="18"/><rect x="120" y="-30" width="62" height="60" rx="18"/>',
    tampa: () => '<circle r="130"/>',
  };
  /** camadas que a tela põe por cima do fundo da frigideira: o óleo (uma película brilhante) e o brilho quente */
  function camadaOleo() {
    const R = COZ.FRIG_FUNDO - 4;
    return fc(0, 0, R, '#FFD23F', .3) + arco(0, 0, R - 26, 195, 260, '#fff', 12, .5) + arco(0, 0, R - 50, 20, 60, '#FFF0A0', 8, .5) +
      [[-40, 30, 9], [36, -44, 7], [60, 30, 6], [-64, -30, 6], [4, 62, 8]].map(([x, y, q]) => anel(x, y, q, '#FFF0A0', 2.5, .8)).join('');
  }
  function camadaQuente() {
    const q = novoId();
    return '<defs>' + degrade(q, [[.62, '#FF8A3C', 0], [1, '#FFA04C', .5]]) + `</defs><circle r="${COZ.FRIG_FUNDO}" fill="url(#${q})"/>`;
  }
  /** a água da panela (parada): a tela põe as bolhas da fervura por cima */
  const camadaAgua = () => fc(0, 0, 115, '#8FD3F2', .8) + arco(0, 0, 96, 200, 250, '#fff', 12, .5) + arco(0, 0, 70, 30, 60, '#fff', 8, .3);

  // ================================================================ a bancada da direita
  /** a tábua de cortar (310 × 250): madeira com veios, canaleta e o furo de pendurar */
  function tabua() {
    const rnd = sorteio(31);
    let s = sRet(-155, -125, 310, 250, 30);
    s += r(-155, -125, 310, 250, MAD2, 30, 6) + fr(-151, -121, 294, 232, MAD1, 26);
    for (let k = 0; k < 7; k++) { const y = -98 + k * 32 + rnd() * 8, d = 6 + rnd() * 10; s += l(`M-132 ${n(y)} Q -60 ${n(y - d)} 0 ${n(y)} T 132 ${n(y + (rnd() - .5) * 8)}`, tom(MAD1, -.1), 3); }
    s += `<rect x="-135" y="-105" width="270" height="210" rx="20" fill="none" stroke="${tom(MAD1, -.2)}" stroke-width="6"/>` +
      `<rect x="-135" y="-107" width="270" height="210" rx="20" fill="none" stroke="${tom(MAD1, .25)}" stroke-width="2.5" opacity=".8"/>`;   // a canaleta
    [[-60, -30, 70, 12], [10, 40, 90, -8], [-90, 50, 60, 6], [40, -60, 50, 10]].forEach(([x, y, w, d]) => { s += l(`M${x} ${y} l ${w} ${d}`, tom(MAD1, .3), 2.5); });   // marquinhas de faca
    s += c(118, -90, 13, PEDRA, 5) + arco(118, -90, 13, 180, 300, T, 4, .25);
    return s;
  }

  /** a faca de cozinha, deitada (a ponta para a direita; (0,0) = onde o cabo encontra a lâmina) */
  function faca() {
    const lam = 'M-4 -20 H 96 Q 150 -18 184 12 Q 110 26 -4 22 Z';
    let s = sombraDe(`<path d="${lam}"/><rect x="-122" y="-17" width="124" height="36" rx="15"/>`, .6);
    s += p(lam, METAL, 5) + f('M0 -15 H 96 Q 138 -13 166 6 Q 100 2 0 0 Z', '#fff', .75) + l('M2 17 Q 110 21 176 12', METAL_S, 3);
    s += r(-122, -17, 124, 36, MAD3, 15, 5) + fr(-114, -12, 106, 9, tom(MAD3, .25), 5);
    s += [-92, -58, -24].map(x => fc(x, 3, 5, METAL) + anel(x, 3, 5, T, 2.5)).join('');
    s += r(-6, -21, 12, 44, METAL_S, 4, 4);
    return s;
  }

  /** o prato de servir (raio 108): louça branca com um friso */
  function prato() {
    let s = sCirc(0, 0, 110);
    s += c(0, 0, 108, '#FFFFFF', 6) + anel(0, 0, 97, '#8FD9D0', 5) + anel(0, 0, 89, '#8FD9D0', 2, .7);
    s += fc(2, 3, 74, '#E6EBF5') + fc(0, 0, 72, '#F8FAFF') + anel(0, 0, 73, '#D5DCEA', 3);
    s += arco(0, 0, 60, 195, 255, '#fff', 12, .95) + arco(0, 0, 101, 200, 250, '#fff', 5, .9);
    return s;
  }

  /** a lixeirinha (vista de cima): o balde lilás, o saco dobrado na beirada e, lá dentro, uma casca de banana e um papel */
  function lixeira() {
    /* um CESTO DE LIXO (visto de frente, um pouco de cima; (0,0) = o meio da boca, onde a comida cai): o corpo verde
       com frisos e a seta branca de "joga aqui", a boca escura e o lixo aparecendo (papel amassado, casca de banana,
       um miolo de maçã) */
    const VERDE = '#4FBF86', VERDE_S = '#2F9A66', VERDE_L = '#8FE0B4';
    let s = fe(6, 62, 46, 12, T, .18);
    s += p('M-46 -2 L -37 54 Q -36 62 -26 63 Q 0 67 26 63 Q 36 62 37 54 L 46 -2 Z', VERDE, 5);                    // o corpo
    s += f('M-41 2 L -33 54 Q -32 59 -26 60 L -22 60 L -30 2 Z', VERDE_L, .8) + f('M30 2 L 22 60 Q 32 60 33 54 L 41 2 Z', VERDE_S, .9);
    s += l('M-15 14 L -12 58 M15 14 L 12 58', VERDE_S, 3.5);                                                       // os frisos
    s += fc(0, 34, 15, '#fff') + l('M0 25 V 40 M-7 34 L 0 42 L 7 34', VERDE_S, 4.5);                               // a seta de "joga aqui"
    s += e(0, -2, 50, 19, VERDE_S, 5) + fe(0, -4, 46, 15, VERDE) + f('M-40 -8 Q -30 -17 -8 -18 Q -28 -13 -36 -4 Z', VERDE_L, .9);      // a aba da boca
    s += e(0, -2, 39, 13, '#2E2942', 4);                                                                           // a boca
    // o lixo aparecendo
    s += p('M-30 -6 Q -30 -22 -16 -22 Q -6 -26 0 -16 Q 4 -6 -8 -2 Q -24 0 -30 -6 Z', '#FFFFFF', 3.5) + l('M-22 -10 L -14 -16 L -8 -8 M-18 -4 L -10 -10', '#C9D6EA', 2.5);   // o papel amassado
    s += p('M4 -8 Q 2 -24 14 -30 Q 12 -18 20 -12 Q 30 -14 36 -22 Q 36 -8 26 -2 Q 12 2 4 -8 Z', '#FFD94A', 3.5) + l('M12 -24 Q 14 -14 22 -8', '#F2B21C', 2.5) + fc(14, -30, 3, '#6E4E22');   // a casca de banana
    s += p('M-6 -4 Q -10 -14 -2 -16 Q 6 -14 2 -4 Q 6 4 -2 5 Q -10 4 -6 -4 Z', '#FFF3D6', 3) + l('M-2 -16 q 2 -6 6 -7', '#6E4E22', 3) + fc(-2, -6, 1.6, '#6E4E22');           // o miolo de maçã
    return s;
  }

  /** a sineta de "pronto" (de frente, em pé: (0,0) = o meio do pé) */
  function sineta() {
    let s = fe(6, 4, 54, 11, T, .17);
    s += e(0, -4, 52, 13, '#5E557E', 5) + fe(-6, -8, 40, 6, '#7B719E');
    s += p('M-42 -10 Q -42 -62 0 -62 Q 42 -62 42 -10 Z', AMA, 5) + f('M-34 -16 Q -32 -52 -2 -54 Q -20 -44 -22 -16 Z', '#fff', .6) + f('M22 -14 Q 30 -30 24 -46 Q 38 -32 36 -14 Z', '#F2A91B', .8);
    s += l('M-42 -12 H 42', '#F2A91B', 5) + r(-9, -78, 18, 18, CORAL, 8, 5) + fc(-3, -73, 3, '#fff', .7);
    return s;
  }

  // ================================================================ utensílios e temperos
  /** a colher de pau, deitada na vertical (a concha para cima; (0,0) = o meio do cabo) */
  function colher() {
    const forma = '<rect x="-10" y="-70" width="20" height="240" rx="10"/><ellipse cx="0" cy="-116" rx="36" ry="50"/>';
    let s = sombraDe(forma, .7);
    s += r(-10, -70, 20, 240, MAD1, 10, 5) + fr(-5, -60, 6, 220, tom(MAD1, .3), 3) + e(0, -116, 36, 50, MAD1, 5);
    s += fe(2, -113, 23, 35, tom(MAD1, -.16)) + arco(0, -116, 28, 190, 260, '#fff', 6, .4) + c(0, 156, 5, MAD3, 3);
    return s;
  }

  /** a espátula de virar, deitada na vertical (a pá para cima) */
  function espatula() {
    const pa = 'M-38 -168 Q -38 -182 -24 -182 H 24 Q 38 -182 38 -168 V -92 Q 38 -76 20 -74 H -20 Q -38 -76 -38 -92 Z';
    let s = sombraDe(`<path d="${pa}"/><rect x="-12" y="-22" width="24" height="190" rx="12"/><rect x="-7" y="-80" width="14" height="64"/>`, .7);
    s += r(-7, -80, 14, 64, METAL, 5, 5) + p(pa, AGUA, 5) + f('M-30 -166 Q -30 -175 -22 -175 H -8 V -84 H -20 Q -30 -86 -30 -94 Z', '#fff', .28);
    s += [-18, 0, 18].map(x => r(x - 5, -160, 10, 58, PEDRA, 5, 4)).join('');
    s += r(-12, -22, 24, 190, MAD1, 12, 5) + fr(-6, -12, 7, 168, tom(MAD1, .3), 3) + c(0, 150, 5, MAD3, 3);
    return s;
  }

  /** saleiro (branco, tampa de metal) e pimenteiro (vermelho, com a pimentinha): de frente, em pé */
  function tempero(pimenta) {
    const corpo = pimenta ? '#E5533D' : BRANCO;
    let s = fe(6, 3, 34, 9, T, .17);
    s += p('M-26 -58 Q -32 -30 -28 -6 Q -26 0 -18 0 H 18 Q 26 0 28 -6 Q 32 -30 26 -58 Z', corpo, 5);
    s += f('M-20 -54 Q -25 -30 -22 -8 Q -14 -10 -14 -54 Z', '#fff', pimenta ? .35 : .9);
    if (pimenta) s += em(4, -26, 1, p('M-10 -8 Q 2 -14 10 -2 Q 14 8 6 16 Q 6 4 -4 0 Q -10 -2 -10 -8 Z', '#FFD94A', 3) + l('M-9 -9 q -3 -5 2 -8', VERDE, 4));
    else s += [[-6, -34], [6, -28], [-2, -20], [10, -40], [-10, -24]].map(([x, y]) => fc(x + 3, y, 2.6, '#B9C6DA')).join('');
    s += e(0, -60, 28, 12, pimenta ? '#5E557E' : METAL, 5) + fe(-4, -63, 18, 5, pimenta ? '#7B719E' : '#fff', .8);
    s += [[-10, -60], [0, -57], [10, -60], [-5, -64], [5, -64]].map(([x, y]) => fc(x, y, 2.4, T, .75)).join('');
    return s;
  }

  /** o vidro de óleo (de frente, em pé): vidro com o óleo dourado, bico e tampinha verde */
  function oleo() {
    let s = fe(6, 3, 34, 9, T, .17);
    s += p('M-26 0 Q -30 0 -30 -6 V -84 Q -30 -100 -12 -108 V -128 H 12 V -108 Q 30 -100 30 -84 V -6 Q 30 0 26 0 Z', '#EAF7F0', 5);
    s += f('M-25 -4 V -78 Q 0 -86 25 -78 V -4 Z', '#FFD23F', .92) + f('M-25 -78 Q 0 -86 25 -78 Q 0 -72 -25 -78 Z', '#FFE98A');
    s += f('M-21 -10 V -96 Q -14 -100 -12 -84 V -10 Z', '#fff', .6);
    s += r(-17, -54, 34, 36, CREME, 6, 3.5) + em(0, -36, 1, p('M0 -11 Q 9 0 0 10 Q -9 0 0 -11 Z', VERDE, 3));       // o rótulo com a gotinha
    s += r(-13, -144, 26, 20, VERDE, 7, 5) + fr(-9, -141, 8, 6, '#fff', 3, .6);
    return s;
  }

  /** a manteigueira (vista de cima): pratinho com o tablete. resto (0 a 1) = quanto tem */
  function manteigueira(resto = 1) {
    let s = sRet(-62, -44, 124, 88, 22);
    s += r(-62, -44, 124, 88, '#FFFFFF', 22, 5) + `<rect x="-52" y="-34" width="104" height="68" rx="15" fill="#F1F4FA" stroke="#D5DCEA" stroke-width="3"/>`;
    if (resto > 0) {
      const w = 76 * resto;
      s += sRet(-38, -24, w, 48, 10, .5) + r(-38, -24, w, 48, '#FFD94A', 10, 4.5) + fr(-34, -21, w - 12, 12, '#FFF0A0', 6);
      if (resto > .5) s += l('M-12 -22 V 22 M 12 -22 V 22', '#F2B21C', 2.5);
    }
    return s;
  }

  /** a jarra de água (de frente, em pé): vidro, bico, alça e a água */
  function jarra() {
    let s = fe(6, 3, 44, 10, T, .17);
    s += l('M34 -92 Q 66 -90 64 -56 Q 62 -30 36 -30', T, 17) + l('M34 -92 Q 66 -90 64 -56 Q 62 -30 36 -30', '#DDF3FF', 7);
    s += p('M-38 -116 L -46 -124 H 34 Q 38 -124 38 -116 L 34 -8 Q 34 0 26 0 H -26 Q -34 0 -34 -8 Z', '#EAF7FF', 5);
    s += f('M-36 -78 Q 0 -86 36 -78 L 31 -6 Q 31 -3 26 -3 H -26 Q -31 -3 -31 -6 Z', '#7CCBF0', .9) + f('M-36 -78 Q 0 -86 36 -78 Q 0 -70 -36 -78 Z', '#B6E6FA');
    s += f('M-30 -112 H -18 L -20 -10 H -28 Z', '#fff', .6) + [[8, -40, 5], [18, -58, 4], [-4, -24, 4]].map(([x, y, q]) => anel(x, y, q, '#fff', 2.5, .9)).join('');
    return s;
  }

  /** o pano de prato xadrez (200 × 240), meio amassado */
  function pano() {
    const id = novoId();
    let s = sRet(-100, -120, 200, 240, 16, .6);
    s += `<defs><clipPath id="${id}"><rect x="-100" y="-120" width="200" height="240" rx="16"/></clipPath></defs>`;
    let x = r(-100, -120, 200, 240, '#FFFDF8', 16, 0);
    for (let k = -100; k < 100; k += 40) x += fr(k, -120, 20, 240, CORAL, 0, .38);
    for (let k = -120; k < 120; k += 40) x += fr(-100, k, 200, 20, CORAL, 0, .38);
    x += f('M-100 -40 Q -20 -70 100 -20 V 6 Q -20 -44 -100 -14 Z', T, .06) + f('M-100 60 Q 10 30 100 76 V 96 Q 10 52 -100 82 Z', T, .05);   // as dobras
    s += `<g clip-path="url(#${id})">${x}</g>` + `<rect x="-100" y="-120" width="200" height="240" rx="16" fill="none" stroke="${T}" stroke-width="5"/>`;
    for (let k = -84; k <= 84; k += 24) s += l(`M${k} 120 v 14`, CORAL, 5);                // a franjinha
    return s;
  }

  /** um floquinho de neve (6 pontas) */
  const floco = (x, y, t, cor = '#7FC4E8', sw = 3) => em(x, y, 1, [0, 60, 120].map(a => `<g transform="rotate(${a})">` + l(`M0 ${-t} V ${t} M${-t * .35} ${-t * .62} L 0 ${-t * .38} L ${t * .35} ${-t * .62} M${-t * .35} ${t * .62} L 0 ${t * .38} L ${t * .35} ${t * .62}`, cor, sw) + '</g>').join(''));

  /** A gaveta da GELADEIRA, aberta embaixo da tela, de onde saem os ingredientes: o corpo branco esmaltado com o
   *  puxador cromado e os floquinhos, o interior azul-gelo iluminado, as vagas de vidro fosco e o friozinho escapando */
  function gaveta(vagas = 11) {
    const G = COZ.LUGAR.gaveta, x1 = G.x + G.l;
    let s = r(G.x, G.y, G.l, G.a + 30, BRANCO_S, 30, 6) + fr(G.x + 4, G.y + 4, G.l - 16, 30, BRANCO, 24) + fr(G.x + 12, G.y + 8, G.l - 40, 6, '#fff', 3);
    // o puxador cromado, no meio da frente, e os floquinhos
    const mx = G.x + G.l / 2;
    s += r(mx - 190, G.y + 9, 380, 20, METAL, 10, 4.5) + fr(mx - 180, G.y + 12, 360, 6, '#fff', 3, .85) + fr(mx - 180, G.y + 22, 360, 4, METAL_S, 2, .8);
    s += [[G.x + 60, 11], [G.x + 120, 7], [mx - 250, 9], [mx + 250, 9], [x1 - 150, 7], [x1 - 90, 11]].map(([x, t]) => floco(x, G.y + 19, t)).join('');
    // o interior: azul-gelo, com a luz da geladeira em cima e a borracha em volta
    s += r(G.x + 10, G.y + 36, G.l - 20, G.a, '#CDEEFF', 22, 5) + fr(G.x + 14, G.y + 40, G.l - 28, 16, '#F4FCFF', 14, .95) +
      `<rect x="${G.x + 15}" y="${G.y + 41}" width="${G.l - 30}" height="${G.a}" rx="18" fill="none" stroke="#A9C7DE" stroke-width="3"/>`;
    for (let k = 0; k < vagas; k++) {
      const x = G.x + G.margem + G.passo * k + (G.passo - G.vaga) / 2, y = G.y + 48, a = G.a - 58;
      s += r(x, y, G.vaga, a, '#F2FBFF', 20, 4.5) + fr(x + 4, y + 4, G.vaga - 8, 14, '#9AD4F0', 14, .35) +
        f(`M${x + 10} ${y + a - 6} Q ${x + 12} ${y + a - 30} ${x + 30} ${y + a - 8} Z`, '#fff', .9) + f(`M${x + G.vaga - 10} ${y + 8} q -16 2 -22 14 q 14 -4 22 -2 Z`, '#fff', .9);   // gelinho nos cantos
    }
    // o friozinho escapando por cima da borda
    s += [[G.x + 210, 46, 13], [G.x + 470, 60, 12], [mx + 40, 50, 14], [mx + 330, 64, 12], [x1 - 220, 48, 13]].map(([x, rx, ry]) => fe(x, G.y + 38, rx, ry, '#fff', .55) + fe(x + rx * .7, G.y + 34, rx * .6, ry * .7, '#fff', .45)).join('');
    return s;
  }

  // ================================================================ a Pipoca cozinheira
  /** o avental e as luvas, no desenho da Pipoca (viewBox 0 0 250 270 de pipoca.js: o peito fica em volta de (136, 195)) */
  function avental() {
    let s = l('M110 172 L 103 160 M162 172 L 169 160', T, 9) + l('M110 172 L 103 160 M162 172 L 169 160', CORAL, 4.5);   // as alças
    s += p('M108 170 Q 136 164 164 170 L 172 252 Q 136 260 100 252 Z', CORAL, 4) + f('M112 173 Q 122 171 126 171 L 120 250 Q 110 250 104 249 Z', '#fff', .25);
    s += p('M118 208 H 154 V 226 Q 136 240 118 226 Z', CREME, 3.5);                                                   // o bolso
    s += em(136, 190, .9, p('M-9 4 Q -14 -4 -7 -8 Q -5 -15 2 -12 Q 9 -15 11 -7 Q 16 0 9 6 Q 4 11 -2 8 Q -8 10 -9 4 Z', '#FFF8E8', 3));   // uma pipoquinha bordada
    return s;
  }
  /** a Pipoca espiando no canto: o desenho dela (pose), de avental. Devolve um <svg> para pôr em (x, y) com a largura dada */
  function pipocaCozinheira(pose = 'torce') {
    const s = PC.pipoca.svg(pose);
    return s.replace(/<\/svg>\s*$/, avental() + '</svg>');
  }

  // ================================================================ a cena montada
  COZ.FRIG_FUNDO = 122;                       // o raio do fundo da frigideira (onde a comida anda)
  COZ.PANELA_FUNDO = 104;
  COZ.LUGAR = {
    fogao: { x: 262, y: 132, l: 716, a: 590 },
    bocas: [{ x: 446, y: 376 }, { x: 794, y: 376 }],
    botoes: [{ x: 570, y: 662 }, { x: 670, y: 662 }],
    pano: { x: 128, y: 290, rot: -7 }, tampa: { x: 132, y: 290 }, jarra: { x: 92, y: 596 },
    tabua: { x: 1150, y: 268 }, faca: { x: 1262, y: 296, rot: -90, k: .8 },
    prato: { x: 1152, y: 560 }, lixeira: { x: 1024, y: 672 }, sineta: { x: 1290, y: 706 },
    sal: { x: 1372, y: 250 }, pimenta: { x: 1444, y: 250 }, oleo: { x: 1524, y: 256 },
    manteiga: { x: 1404, y: 322 },
    colher: { x: 1400, y: 556 }, espatula: { x: 1490, y: 560 },
    gaveta: { x: 256, y: 738, l: 1352, a: 162, passo: 120, vaga: 108, margem: 14 },     // a gaveta da geladeira: 11 vagas
    pipoca: { x: -34, y: 618, l: 330 },
  };

  /** A cena inteira, parada (a folha de arte). o = { fogo: [n, n], agua, comida: svg por cima da frigideira,
   *  naPanela: svg, naTabua: svg, noPrato: svg, gaveta: [svg dos ingredientes], pipoca: pose | false } */
  function cena(o = {}) {
    const L = COZ.LUGAR, em0 = (q, s) => em(q.x, q.y, q.k || 1, s, q.rot || 0);
    let s = bancada();
    s += em0(L.pano, pano()) + em0(L.tampa, tampa());
    s += fogao({ fogo: o.fogo, fase: o.fase, cobertas: [150, 135] });
    s += em0(L.tabua, tabua()) + (o.naTabua ? em0(L.tabua, o.naTabua) : '') + em0(L.faca, faca());
    s += em0(L.prato, prato()) + (o.noPrato ? em0(L.prato, o.noPrato) : '') + em0(L.lixeira, lixeira()) + em0(L.sineta, sineta());
    s += em0(L.manteiga, manteigueira()) + em0(L.sal, tempero(false)) + em0(L.pimenta, tempero(true)) + em0(L.oleo, oleo()) + em0(L.jarra, jarra());
    s += em0(L.colher, colher()) + em0(L.espatula, espatula());
    const fogo = o.fogo || [0, 0];
    s += em0(L.bocas[1], panela({ agua: o.agua })) + (o.naPanela ? em0(L.bocas[1], o.naPanela) : '');
    s += em0(L.bocas[0], frigideira({ quente: fogo[0] ? fogo[0] / 2 : 0 })) + (o.comida ? em0(L.bocas[0], o.comida) : '');
    s += gaveta();
    (o.gaveta || []).forEach((g, k) => { const G = L.gaveta; s += em(G.x + G.margem + G.passo * (k + .5), G.y + 48 + (G.a - 58) / 2, 1, g); });
    if (o.pipoca !== false && PC.pipoca) {
      const P = L.pipoca;
      s += pipocaCozinheira(o.pipoca || 'torce').replace('<svg ', `<svg x="${P.x}" y="${P.y}" width="${P.l}" height="${n(P.l * 270 / 250)}" overflow="visible" `);
    }
    return s;
  }

  COZ.arte = { bancada, fogao, boca, chamas, lambidas, botaoFogo, seletorFogo, SELETOR_PASSO, SILHUETA, camadaOleo, camadaQuente, camadaAgua, floco, frigideira, panela, tampa, tabua, faca, prato, lixeira, sineta, colher, espatula, tempero, oleo,
    manteigueira, jarra, pano, gaveta, avental, pipocaCozinheira, cena,
    cores: { CORAL, AMA },
    ajuda: { fc, anel, arco, sombraDe, sCirc, sRet, degrade, sorteio, novoId } };
})();
