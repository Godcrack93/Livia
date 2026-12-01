/* Escola — a SALA DE AULA, a maior parte do prédio.
   Da esquerda para a direita: porta da escola e o sino | cabideiro com as mochilas da turma e, em cima dele, o quadro do
   tempo | janela com o cantinho da roda (estante baixa, caixa de brinquedos, prateleira dos instrumentos, o tapete da
   roda e as almofadas) | lousa verde com o relógio em cima e as duas mesinhas com cadeirinhas | cavalete de pintura com
   o mural em cima | armário de materiais | passagem para o banheirinho.
   Quase tudo é ITEM tocável (ESC.partes.sala.itens / acoes / apoios, o formato de base.js); o cenário (objetos) ficou só
   com a janela. As coisas que a turma usa no roteiro do dia (lousa, tapete, mesinhas, cavalete, cabideiro) são presas;
   as pequenas (almofadas, cadeirinhas, instrumentos, folhas, potes) a criança leva para onde quiser.
   Escala: as crianças têm uns 300 de altura e a Capi uns 420. Mesinha com o tampo a 140 do chão (a cintura das
   crianças), cadeirinha com o assento a 80.
   O que cada toque faz (quadros-chave, pivôs, sons) está em ESCOLA-ANIMACOES.md, seção SALA. */
(function () {
  'use strict';
  const { T, r, c, e, p, l, f, fr, fe, brilho, tom, em, n, sombra } = CASA;
  const ESC = window.ESCOLA, COR = ESC.COR;
  /** Um pedaço do desenho que gira ou escala em volta do pivô (px, py): o <g data-a> não tem transform, então a
      animação (Web Animations) gira em volta da origem dele, que é o pivô. */
  const pivo = (nome, px, py, svg) => `<g transform="translate(${n(px)} ${n(py)})"><g data-a="${nome}">${em(-px, -py, 1, svg)}</g></g>`;
  /** um pedaço que só anda ou some (sem pivô) */
  const parteA = (nome, svg) => `<g data-a="${nome}">${svg}</g>`;

  // ================================================================ fundo (parede, lambri, piso, varal)
  /** o relógio fica em cima da lousa; o varal deixa um vão sem bandeirinhas na frente dele */
  const RELOGIO_X = 1640;
  function fundo(L) {
    const { x0, x1, topo, piso } = L, ch = piso - 40, W = x1 - x0;
    let s = '';
    // parede azul-clarinha com estrelinhas
    s += fr(x0, topo, W, ch - topo, '#E6F5FF');
    let i = 0;
    for (let y = topo + 150; y < ch - 300; y += 90, i++) for (let x = x0 + 40 + (i % 2) * 60; x < x1 - 20; x += 120) s += f(ESC.estrela(x, y, 11, 5, 5), '#CBE7FB');
    // lambri amarelo (meia parede), com friso coral
    const lam = ch - 240;
    s += fr(x0, lam, W, ch - lam, '#FFE08A');
    for (let x = x0 + 30; x < x1; x += 46) s += l(`M${x} ${lam + 22} V${ch - 26}`, '#F5CC5E', 3);
    s += r(x0 - 4, lam - 10, W + 8, 20, COR.coral, 6, 4);
    // sanca no teto
    s += fr(x0, topo, W, 24, '#FFFFFF') + l(`M${x0} ${topo + 24} H${x1}`, '#C9DDF0', 4);
    // piso vinílico em xadrez lilás bem claro
    s += fr(x0, ch, W, 80, '#E9E1F7');
    for (let row = 0; row < 2; row++) for (let x = x0 + (row % 2) * 70, k = 0; x < x1; x += 140, k++) s += fr(x, ch + row * 40, 70, 40, '#DCD0F0');
    s += fr(x0, ch, W, 10, T, 0, .07);
    // rodapé
    s += r(x0 - 4, ch - 22, W + 8, 24, '#FFFFFF', 3, 4) + l(`M${x0} ${ch} H${x1}`, T, 5);
    // varal de bandeirinhas no alto, rente ao teto (sem bandeirinha na frente do relógio)
    s += varal(x0 + 20, x1 - 20, topo + 44, [x0 + RELOGIO_X - 90, x0 + RELOGIO_X + 90]);
    return s;
  }
  function varal(xa, xb, y, vao0) {
    let s = '';
    const vao = 520;
    for (let a = xa, k = 0; a < xb - 10; a += vao, k++) {
      const b = Math.min(xb, a + vao), cai = 34, d = `M${a} ${y} Q ${(a + b) / 2} ${y + cai * 2} ${b} ${y}`;
      s += l(d, T, 4);
      for (let t = .1, j = 0; t < .95; t += .12, j++) {
        const x = a + (b - a) * t, yy = y + cai * 2 * 2 * t * (1 - t) * 1;      // a curva do fio (a mesma do Q)
        if (vao0 && x + 18 > vao0[0] && x - 18 < vao0[1]) continue;
        s += p(`M${n(x - 18)} ${n(yy)} L ${n(x + 18)} ${n(yy)} L ${n(x)} ${n(yy + 40)} Z`, ESC.ARCO[(j + k) % 6], 3.5);
      }
    }
    return s;
  }

  // ================================================================ desenhos (cada um em volta de (0,0))
  // As partes que se mexem no toque ficam em <g data-a="nome"> (com pivo() quando giram); o desenho parado é o de sempre.

  /** Mochila de criança: (0,0) = meio do fundo dela (no chão). A alça de cima chega a y = -158. */
  function mochila(cor, bolso) {
    let s = l('M-22 -126 Q -24 -160 0 -160 Q 24 -160 22 -126', T, 14) + l('M-22 -126 Q -24 -160 0 -160 Q 24 -160 22 -126', tom(cor, -.2), 7);
    s += r(-56, -132, 112, 132, cor, 34, 6) + brilho(-30, -104, 10, 22, 10, .3);
    s += p('M-56 -96 Q -56 -134 0 -134 Q 56 -134 56 -96 Q 56 -72 0 -72 Q -56 -72 -56 -96 Z', tom(cor, -.12), 5);   // a tampa
    s += r(-36, -60, 72, 48, bolso, 16, 5) + l('M-26 -44 H 26', T, 3.5) + c(0, -78, 7, COR.amarelo, 3.5);
    return s;
  }
  /** a cor do bolso de cada mochila (contrastando com a cor do dono) */
  const BOLSO = { [COR.coral]: COR.amarelo, [COR.azul]: COR.verde, [COR.verde]: COR.rosa, [COR.laranja]: COR.azulCl, [COR.rosa]: COR.lilasCl, [COR.lilas]: COR.amarelo };
  const CABIDE_PASSO = 80, CABIDE_W = ESC.TURMA.length * CABIDE_PASSO + 30;
  /** Os cabides da turma (ESC.TURMA): uma régua de madeira com um gancho por amigo, o símbolo dele em cima (a criança
      não lê) e a mochila da cor dele. O gancho da Pipoca fica vazio: no dia de aula a criança pendura a mochila dela ali.
      Cada mochila balança no SEU gancho (data-a="m<k>"). (0,0) = meio da beirada de baixo da régua. */
  function cabideiro(vazio = false, comPipoca = false, so = []) {
    const w = CABIDE_W;
    let s = r(-w / 2, -64, w, 64, COR.mad, 14, 6) + fr(-w / 2 + 10, -56, w - 20, 8, '#fff', 4, .35);
    ESC.TURMA.forEach((amigo, k) => {
      const x = -w / 2 + 55 + k * CABIDE_PASSO;
      const gancho = l(`M${x} -14 q 0 22 16 22`, T, 9) + l(`M${x} -14 q 0 22 16 22`, COR.cinza, 4);
      s += em(x, -40, .55, ESC.icone(amigo.simbolo));
      if (amigo.id === 'pipoca' ? comPipoca : !vazio || so.indexOf(k) >= 0) s += pivo('m' + k, x + 6, -6, em(x, 150, 1, mochila(amigo.cor, BOLSO[amigo.cor] || COR.amarelo)));
      s += gancho;
    });
    return s;
  }
  /** O sino da escola, na parede: um suporte de madeira, o sino amarelo-ouro pendurado no parafuso do suporte e a
      cordinha com um pompom embaixo (é por ela que se toca). (0,0) = o pompom. O sino inteiro (com a corda) gira no
      parafuso (0, -300); a corda estica (escala no ponto de cima) e o pompom desce quando é puxado. */
  const SINO_PIVO = [0, -300], SINO_BOCA = 164;          // a boca do sino fica 164 abaixo do parafuso
  function sino() {
    let s = r(-46, -330, 92, 110, COR.mad, 16, 6);
    let g = l('M0 -300 V -236', T, 8);
    g += p('M-52 -150 Q -50 -230 0 -236 Q 50 -230 52 -150 Q 60 -140 70 -136 L -70 -136 Q -60 -140 -52 -150 Z', '#FFC93C', 6) +
      fr(-40, -184, 80, 10, '#F2B21B', 4) + brilho(-22, -196, 8, 24, 15, .55);
    g += c(0, -124, 14, COR.madEsc, 5);
    g += pivo('corda', 0, -112, l('M0 -112 V -20', T, 9) + l('M0 -112 V -20', COR.coral, 4));
    g += parteA('pompom', c(0, -6, 16, COR.coral, 5));
    s += pivo('sino', SINO_PIVO[0], SINO_PIVO[1], g);
    s += c(0, -300, 7, COR.madEsc, 3);                   // o parafuso, por cima da haste
    return s;
  }
  /** Janela com vista do céu e do morro, bandô de ondinhas. (0,0) = meio do peitoril. */
  /** Janela da escola: céu, morrinho e uma nuvem lá fora. Sem sol: o sol é um só, no céu em cima do parquinho. */
  function janela(w = 340, h = 300, bando = COR.amarelo) {
    let s = r(-w / 2 - 20, -h - 20, w + 40, h + 30, COR.branco, 18, 6);
    s += `<clipPath id="esc-jan-${w}-${h}"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h - 6}" rx="10"/></clipPath>`;
    s += `<g clip-path="url(#esc-jan-${w}-${h})">` + fr(-w / 2, -h, w, h, '#BFE8FF') + f(`M${-w / 2} -40 Q ${-w / 6} -110 ${w / 6} -60 Q ${w / 3} -40 ${w / 2} -70 V 0 H ${-w / 2} Z`, '#8FD18A') +
      p(`M${-w / 2 + 40} ${-h + 90} q 10 -24 34 -16 q 14 -16 34 0 q 20 0 14 16 Z`, '#fff', 4) + '</g>';
    s += r(-w / 2, -h, w, h - 6, 'none', 10, 6) + l(`M0 ${-h} V -6 M${-w / 2} ${-h / 2} H ${w / 2}`, T, 7) + l(`M0 ${-h} V -6 M${-w / 2} ${-h / 2} H ${w / 2}`, COR.branco, 3);
    s += brilho(-w / 4, -h + 50, 10, 34, 20, .5) + brilho(w / 4, -h / 2 + 50, 8, 26, 20, .4);
    s += r(-w / 2 - 34, -14, w + 68, 26, COR.branco, 10, 5);                                      // o peitoril
    // bandô de ondinhas em cima
    s += r(-w / 2 - 34, -h - 44, w + 68, 30, bando, 10, 5);
    for (let x = -w / 2 - 34; x < w / 2 + 34; x += 46) s += p(`M${x} ${-h - 16} h 46 q -23 30 -46 0 Z`, bando, 4);
    return s;
  }
  /** O quadro do tempo e da semana, perto da janela: em cima, o lugar da figurinha do tempo (sol, nuvem ou chuva); embaixo,
      os 5 dias de aula (quadradinhos com bolinhas de cores, sem letras). (0,0) = meio da beirada de baixo. */
  const TEMPOS = ['sol', 'nuvem', 'chuva'];
  const FIG = [0, -140];                                           // o meio da figurinha
  function figuraTempo(qual) {
    const nuvem = (cor, som) => p('M-46 14 Q -60 -10 -32 -16 Q -26 -42 2 -36 Q 24 -52 40 -26 Q 62 -24 56 0 Q 66 16 46 18 Z', cor, 5) + f('M-40 12 Q 0 22 46 14 Q 30 24 -30 22 Z', som);
    if (qual === 'nuvem') return parteA('nuvem', nuvem('#FFFFFF', '#D6ECFA'));
    if (qual === 'chuva') return em(0, -10, 1, nuvem('#DCE6F2', '#B8C8DC') + [-24, 4, 32].map((x, k) => em(x, 34 + (k % 2) * 8, .36, ESC.icone('gota'))).join(''));
    // o sol: os raios num grupo próprio, que gira em volta do meio
    const raios = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return l(`M${n(Math.cos(a) * 25)} ${n(Math.sin(a) * 25)} L ${n(Math.cos(a) * 33)} ${n(Math.sin(a) * 33)}`, T, 5); }).join('');
    return em(0, 0, 1.3, parteA('raios', raios) + c(0, 0, 18, COR.amarelo, 4));
  }
  function quadroTempo(tempo = 0, dias = 0) {
    let s = r(-136, -216, 272, 216, COR.turquesa, 18, 6) + r(-122, -202, 244, 188, '#FFFDF6', 10, 4);
    s += r(-58, -192, 116, 104, '#DFF3FF', 12, 4) + fr(-50, -186, 30, 8, '#fff', 4, .7);
    s += pivo('fig', FIG[0], FIG[1], em(FIG[0], FIG[1], .95, figuraTempo(TEMPOS[tempo] || 'sol')));
    [0, 1, 2, 3, 4].forEach(k => {
      const cx = -100 + k * 50;
      s += r(cx - 20, -74, 40, 40, k < dias ? '#FFF3B0' : '#FFFFFF', 8, 3.5) + c(cx, -54, 11, ESC.ARCO[k], 3);
      if (k < dias) s += em(cx + 13, -70, .36, ESC.icone('estrela'));             // o dia que já foi (ou é hoje)
    });
    s += c(-118, -206, 8, COR.coral, 3) + c(118, -206, 8, COR.amarelo, 3);                              // tachinhas
    return s;
  }
  /** Livro de pé numa prateleira: (0,0) = meio da base. */
  const livro = (w, h, cor, inc = 0) => em(0, 0, 1, r(-w / 2, -h, w, h, cor, 4, 4) + fr(-w / 2 + 3, -h + 12, w - 6, 5, '#fff', 2, .55) + fr(-w / 2 + 3, -22, w - 6, 5, '#fff', 2, .55), inc);
  /** O globo da estante: os continentes passam dentro do círculo (3 cópias a cada 76: andar 152 = duas voltas, e o
      fim fica igual ao começo). */
  function globo() {
    const terra = dx => f(`M${-20 + dx} -64 q 14 -10 24 4 q -8 14 -22 6 Z M${6 + dx} -40 q 14 -4 16 10 q -12 6 -16 -10 Z M${-30 + dx} -36 q 8 -6 12 4 q -6 6 -12 -4 Z`, COR.verde);
    return r(-8, -18, 16, 18, COR.madEsc, 4, 4) + c(0, -50, 32, '#7DC6F2', 5) +
      `<clipPath id="esc-globo"><circle cx="0" cy="-50" r="29"/></clipPath><g clip-path="url(#esc-globo)">` + parteA('terra', terra(0) + terra(-76) + terra(-152)) + '</g>' +
      l('M-36 -50 A 36 36 0 0 0 26 -22', T, 4) + brilho(-12, -66, 8, 5, -30, .5);
  }
  /** Estante baixa do cantinho (a criança alcança tudo), com o globo e o ursinho em cima. (0,0) = meio da base. */
  function estanteBaixa() {
    const w = 250, h = 200, COR_E = COR.turquesa;
    let s = sombra(0, 2, 140, 8) + r(-w / 2, -h, w, h, COR_E, 14, 6) + fr(-w / 2 + 14, -h + 14, w - 28, h - 28, tom(COR_E, .55), 8);
    s += r(-w / 2 + 6, -h / 2 - 8, w - 12, 16, COR_E, 4, 5) + r(-w / 2 - 6, -h - 4, w + 12, 20, tom(COR_E, -.1), 8, 5);
    const cores = [COR.coral, COR.amarelo, COR.azul, COR.verde, COR.lilas, COR.rosa, COR.laranja];
    let x = -w / 2 + 26;
    [[18, 70], [24, 76], [16, 66], [22, 74], [18, 64]].forEach(([lw, lh], i) => { s += em(x + lw / 2, -h / 2 - 8, 1, livro(lw, lh, cores[i])); x += lw + 3; });
    s += em(x + 24, -h / 2 - 8, 1, livro(20, 62, cores[5], 22));
    // embaixo, livros de capa para a frente (do jeito de estante de criança)
    s += em(-60, -14, 1, r(-40, -70, 80, 70, COR.amareloCl, 6, 4) + c(0, -38, 18, COR.coral, 3.5) + fr(-32, -64, 64, 8, COR.coral, 3));
    s += em(30, -14, 1, r(-40, -74, 80, 74, '#BFE3FF', 6, 4) + p('M-22 -20 L 0 -50 L 22 -20 Z', COR.verde, 3.5) + fr(-32, -66, 64, 8, COR.azul, 3));
    s += em(92, -14, 1, livro(18, 66, cores[6]));
    // em cima: o globo de brinquedo e um bichinho de pano
    s += em(-70, -h - 4, 1, globo());
    s += em(40, -h - 4, 1, parteA('urso', e(0, -26, 30, 26, '#C9A27C', 5) + c(0, -66, 24, '#C9A27C', 5) + c(-18, -86, 10, '#C9A27C', 4) + c(18, -86, 10, '#C9A27C', 4) +
      c(-8, -68, 3.5, T, 0) + c(8, -68, 3.5, T, 0) + fe(0, -58, 6, 4, T) + fe(0, -26, 16, 14, '#F2D7B8')));
    return s;
  }
  /** O tapete da roda: grande e redondo (achatado pela vista), uma fatia de cor para cada amigo, com o símbolo dele
      deitado no tapete (é ali que ele senta na roda). Cada símbolo (data-a="s<k>") cresce em volta do próprio meio e
      tem uma luzinha embaixo (data-a="l<k>", apagada). (0,0) = o meio. */
  function tapeteRoda() {
    const RX = 300, RY = 38, cy = 2, pt = a => [n(Math.cos(a) * RX), n(cy + Math.sin(a) * RY)];
    const N = ESC.TURMA.length, FATIA = 2 * Math.PI / N;            // uma fatia por amigo da turma
    let s = e(0, cy, RX + 10, RY + 4, COR.branco, 5), simbolos = '';
    ESC.TURMA.forEach((amigo, k) => {
      const a0 = -Math.PI / 2 + k * FATIA, a1 = a0 + FATIA, [x0, y0] = pt(a0), [x1, y1] = pt(a1), am = (a0 + a1) / 2;
      s += f(`M0 ${cy} L ${x0} ${y0} A ${RX} ${RY} 0 0 1 ${x1} ${y1} Z`, tom(ESC.ARCO[k], .25));
      simbolos += `<g transform="translate(${n(Math.cos(am) * RX * .66)} ${n(cy + Math.sin(am) * RY * .66)})">` +
        `<g data-a="l${k}" opacity="0"><ellipse rx="44" ry="14" fill="#FFFDE0"/></g>` +
        `<g data-a="s${k}"><g transform="scale(.62 .26)">${ESC.icone(amigo.simbolo)}</g></g></g>`;
    });
    s += l(ESC.TURMA.map((_, k) => { const [x, y] = pt(-Math.PI / 2 + k * FATIA); return `M0 ${cy} L ${x} ${y}`; }).join(' '), '#FFFFFF', 3);
    return s + simbolos + e(0, cy, RX, RY, 'none', 5) + e(0, cy, 70, 9, COR.amareloCl, 4);
  }
  /** Almofada grande de sentar no chão. (0,0) = meio da base; amassa em volta do meio do chão. */
  function almofada(cor) {
    return sombra(0, 2, 66, 7) + pivo('almofada', 0, 0, p('M-64 -6 Q -76 -54 -40 -62 Q 0 -72 40 -62 Q 76 -54 64 -6 Q 0 8 -64 -6 Z', cor, 5) +
      l('M-30 -34 Q 0 -26 30 -34', tom(cor, -.2), 4) + c(0, -32, 6, tom(cor, -.25), 3) + brilho(-30, -50, 18, 6, -8, .4));
  }

  // ---- a lousa: três desenhos, feitos de giz passo a passo (um traço reconhecível por toque)
  /** os 4 gizes da calha: [cor, x da beirada esquerda do giz] */
  const GIZES = [['#FFFFFF', -200], ['#FFE27A', -170], ['#FFB3CF', -142], ['#9EE0A0', -116]];
  const BRANCO = 0, AMARELO = 1, ROSA = 2, VERDE = 3;
  const circ = (x, y, rr) => `M${n(x - rr)} ${n(y)} a ${rr} ${rr} 0 1 0 ${2 * rr} 0 a ${rr} ${rr} 0 1 0 ${-2 * rr} 0`;
  /** onde o desenho fica na lousa (a área livre embaixo do "1 2 3") e a escala */
  const LOUSA_D = { x: 130, y: -112, k: .9 };
  /** cada desenho: 5 passos [giz, [traços]] (coordenadas em volta do meio do desenho) */
  const DESENHOS = [
    [ // borboleta: corpo, asas de cima, asas de baixo, antenas, bolinhas nas asas
      [BRANCO, ['M0 -40 C 12 -40 12 46 0 46 C -12 46 -12 -40 0 -40', circ(0, -52, 11)]],
      [ROSA, ['M6 -18 C 36 -72 104 -66 94 -16 C 88 12 40 10 6 0', 'M-6 -18 C -36 -72 -104 -66 -94 -16 C -88 12 -40 10 -6 0']],
      [AMARELO, ['M6 8 C 46 8 82 36 64 58 C 44 76 14 50 6 26', 'M-6 8 C -46 8 -82 36 -64 58 C -44 76 -14 50 -6 26']],
      [BRANCO, ['M-4 -62 Q -12 -84 -30 -90', 'M4 -62 Q 12 -84 30 -90']],
      [VERDE, [circ(52, -28, 9), circ(-52, -28, 9), circ(40, 40, 7), circ(-40, 40, 7)]],
    ],
    [ // peixe: corpo, rabo, olho e boquinha, barbatanas, 3 bolhas
      [AMARELO, ['M-78 0 C -50 -54 28 -54 48 0 C 28 54 -50 54 -78 0']],
      [ROSA, ['M48 0 L 94 -34 Q 82 0 94 34 Z']],
      [BRANCO, [circ(-44, -12, 7), 'M-74 8 q 8 6 14 0']],
      [VERDE, ['M-24 -38 Q -2 -72 24 -36', 'M-14 38 Q 2 62 20 34']],
      [BRANCO, [circ(-100, -30, 5), circ(-114, -52, 7), circ(-104, -80, 9)]],
    ],
    [ // flor: miolo, pétalas, caule, 2 folhas, chão com grama
      [AMARELO, [circ(0, -34, 12)]],
      [ROSA, [0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; return circ(Math.cos(a) * 30, -34 + Math.sin(a) * 30, 13); })],
      [VERDE, ['M0 10 V 60']],
      [VERDE, ['M0 34 Q 24 14 40 26 Q 22 44 0 34', 'M0 46 Q -24 26 -40 38 Q -22 56 0 46']],
      [BRANCO, ['M-90 62 H 90', 'M-70 62 l 6 -14 l 6 14 M50 62 l 6 -14 l 6 14 M-20 62 l 5 -12 l 5 12']],
    ],
  ];
  const tracoGiz = (d, cor) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
  /** o giz na mão: um toquinho de 12 x 24 com a ponta em (0,0) (deitado na calha = girado 90°) */
  const gizNaMao = cor => r(-6, -24, 12, 24, cor, 5, 3);
  const APAGADOR = [300, -25];                                    // o meio do apagador na calha
  const apagadorArte = () => r(-45, -15, 90, 30, '#8A5A34', 8, 4) + r(-45, 7, 90, 10, '#D9D4E6', 4, 3);
  /** A lousa verde, com "A a" e "1 2 3" de giz, a calha com os 4 gizes e o apagador, e na área livre o desenho da
      vez com os passos já feitos. (0,0) = meio da calha. */
  function lousa(desenho = 0, passo = 0, letra = 'A') {
    const w = 780, h = 360;
    let s = r(-w / 2 - 22, -h - 22, w + 44, h + 30, COR.mad, 16, 6) + fr(-w / 2 - 12, -h - 14, w + 24, 8, '#fff', 4, .3);
    s += r(-w / 2, -h, w, h - 8, '#3F7F5C', 8, 5) + fr(-w / 2 + 6, -h + 6, w - 12, 30, '#fff', 4, .05);
    const x0 = -w / 2;
    // "A a" bem grande (a letra do dia)
    if (letra) s += ESC.texto(x0 + 120, -h + 170, letra, 140, '#FFFFFF', 0, ' opacity=".92"') + ESC.texto(x0 + 230, -h + 170, letra.toLowerCase(), 110, '#FFE27A', 0, ' opacity=".92"');
    // 1 2 3 com bolinhas embaixo (contar)
    [1, 2, 3].forEach((k, i) => {
      const x = x0 + 400 + i * 100;
      s += ESC.texto(x, -h + 110, String(k), 70, '#FFFFFF', 0, ' opacity=".9"');
      for (let b = 0; b < k; b++) s += `<circle cx="${n(x - (k - 1) * 12 + b * 24)}" cy="${-h + 146}" r="8" fill="#FFB3CF" opacity=".9"/>`;
    });
    // o desenho da vez, com os passos já feitos
    const D = DESENHOS[desenho % DESENHOS.length];
    let feito = '';
    for (let k = 0; k < Math.min(passo, D.length); k++) feito += D[k][1].map(d => tracoGiz(d, GIZES[D[k][0]][0])).join('');
    s += pivo('desenho', LOUSA_D.x, LOUSA_D.y, em(LOUSA_D.x, LOUSA_D.y, LOUSA_D.k, feito));
    // a calha, os gizes e o apagador
    s += r(-w / 2 - 10, -14, w + 20, 22, tom(COR.mad, -.1), 8, 5);
    GIZES.forEach(([cor, x], k) => { s += parteA('giz' + k, r(x, -26, 22, 12, cor, 5, 3)); });
    s += parteA('apagador', em(APAGADOR[0], APAGADOR[1], 1, apagadorArte()));
    return s;
  }
  /** Relógio de parede pendurado num prego, com números em bolinhas coloridas e a hora `hora` (o ponteiro grande no
      12). (0,0) = embaixo do relógio. Os ponteiros giram no eixo (0, -52); o relógio inteiro treme no prego. */
  function relogio(hora = 8) {
    let s = c(0, -52, 52, COR.coral, 6) + c(0, -52, 42, COR.branco, 4);
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += fe(Math.sin(a) * 33, -52 - Math.cos(a) * 33, 4.5, 4.5, ESC.ARCO[k % 6]); }
    const a = (hora % 12) * Math.PI / 6;
    s += pivo('hora', 0, -52, l(`M0 -52 L ${n(Math.sin(a) * 18)} ${n(-52 - Math.cos(a) * 18)}`, T, 6));
    s += pivo('minuto', 0, -52, l('M0 -52 L 0 -80', T, 6));
    s += c(0, -52, 5, T, 0);
    return pivo('relogio', 0, -112, l('M0 -112 L 0 -104', T, 4) + s) + c(0, -113, 5, COR.madEsc, 3);
  }
  /** Mesinha baixa: tampo a 140 do chão (a cintura das crianças), pernas redondas coloridas. O tampo (data-a="tampo")
      baixa um pouquinho no toc-toc. (0,0) = meio, no chão. */
  function mesinha(cor = COR.amarelo, pernas = COR.azul) {
    const w = 290;
    let s = sombra(0, 2, 160, 9);
    [-118, 118].forEach(x => { s += l(`M${x} -130 V -4`, T, 20) + l(`M${x} -130 V -4`, pernas, 11) + e(x, -4, 16, 6, pernas, 4); });
    s += parteA('tampo', r(-w / 2, -148, w, 22, cor, 10, 6) + fr(-w / 2 + 6, -128, w - 12, 8, tom(cor, -.15), 3) + brilho(-60, -142, 60, 4, 0, .55));
    return s;
  }
  /** Cadeirinha de criança: assento a 80. vira = de que lado fica o encosto (-1 esquerda, 1 direita). A cadeira inteira
      (data-a="cadeira") gira no pé de trás; a sombra (data-a="sombra") só anda de lado. (0,0) = meio, no chão. */
  function cadeirinha(cor, vira = 1) {
    let s = '';
    s += l('M-32 -72 L -36 -2 M32 -72 L 36 -2', T, 12) + l('M-32 -72 L -36 -2 M32 -72 L 36 -2', tom(cor, -.2), 5);
    const xb = vira * 36;
    s += r(xb - 9, -186, 18, 112, cor, 8, 5) + r(xb - 14, -190, 28, 52, cor, 12, 5);
    s += r(-44, -88, 88, 18, cor, 8, 5) + brilho(-14, -82, 22, 3, 0, .5);
    return parteA('sombra', sombra(0, 2, 52, 6)) + pivo('cadeira', vira * 36, 0, s);
  }
  /** Folha de desenho em cima da mesinha (deitada, vista quase de lado). virada = mostra o lado do desenho de criança
      (qual: 'sol' ou 'casinha'); senão, as costas da folha. Vira em volta do meio (data-a="folha"). (0,0) = o tampo. */
  function folhaDesenho(virada = false, qual = 'sol') {
    let s = p('M-46 -18 L 40 -22 L 50 0 L -40 4 Z', COR.branco, 4);
    if (virada) {
      // o desenho achatado pela vista (a folha está deitada)
      const des = qual === 'casinha'
        ? p('M-22 22 V -2 L 0 -22 L 22 -2 V 22 Z', COR.laranja, 5) + r(-6, 4, 12, 18, COR.azul, 2, 4) + l('M-40 24 H 40', COR.verde, 6)
        : c(-6, 0, 14, COR.amarelo, 4) + l('M-6 -24 V -18 M-6 18 V 24 M-30 0 H -24 M12 0 H 18', COR.amareloEsc, 4) + l('M18 -18 q 10 4 20 0', COR.azul, 4);
      s += `<g transform="translate(2 -9) scale(.8 .34) skewX(24)">${des}</g>`;
    } else s += l('M-30 -12 L 30 -15 M-28 -6 L 34 -9', '#E2DCEC', 2.5);
    return pivo('folha', 2, -9, s);
  }
  /** Pote de giz de cera com 4 gizes (cada um em data-a="g<k>", sobe e desce no toque). (0,0) = meio do fundo. */
  function poteGiz() {
    let s = r(-22, -44, 44, 44, COR.azul, 10, 5);
    [[-12, COR.coral], [-2, COR.amarelo], [8, COR.verde], [16, COR.lilas]].forEach(([x, cor], i) => { s += parteA('g' + i, em(x, -40, 1, r(-4, -30, 8, 34, cor, 3, 3), (i - 1.5) * 8)); });
    return s + r(-22, -44, 44, 44, COR.azul, 10, 5) + fr(-14, -32, 28, 6, '#fff', 3, .4);
  }
  /** Mural de desenhos: cortiça com moldura colorida, desenhos das crianças presos com tachinhas (cada um balança na
      SUA tachinha: data-a="p<k>", pivô na tachinha). (0,0) = embaixo. */
  function mural() {
    const w = 280, h = 210;
    let s = r(-w / 2 - 16, -h - 16, w + 32, h + 32, COR.verde, 18, 6) + r(-w / 2, -h, w, h, '#E9B676', 8, 5);
    for (let k = 0; k < 34; k++) s += fe(-w / 2 + 16 + (k * 73) % (w - 30), -h + 14 + (k * 41) % (h - 26), 3, 2, '#D49A58');
    let k = 0;
    const papel = (x, y, rot, cor, des, tach) => em(x, y, .9, pivo('p' + (k++), 0, -34, r(-48, -38, 96, 76, cor, 4, 4) + des) + c(0, -34, 6, tach, 3), rot);
    s += papel(-86, -h + 54, -6, '#FFFFFF', c(-14, -6, 14, COR.amarelo, 3) + l('M-36 24 H 36', COR.verde, 6) + l('M18 4 V 22 M10 10 q 8 -8 16 0', COR.verdeEsc, 4), COR.coral);
    s += papel(4, -h + 50, 5, '#FFE3EE', p('M-22 22 V -2 L 0 -22 L 22 -2 V 22 Z', COR.laranja, 3.5) + r(-6, 6, 12, 16, COR.azul, 2, 3), COR.azul);
    s += papel(92, -h + 58, -4, '#E3F4FF', c(0, 0, 14, COR.rosa, 3) + c(0, 0, 5, COR.amarelo, 0) + l('M0 14 V 32', COR.verde, 4), COR.amarelo);
    s += papel(-44, -h + 152, 4, '#FFF8D6', l('M-30 14 Q -14 -18 0 6 Q 14 -18 30 14', COR.azul, 5), COR.verde);
    s += papel(56, -h + 154, -5, '#FFFFFF',
      // a Pipoca desenhada por uma criança: carinha caramelo com dois tufos brancos
      c(0, 4, 18, '#B8763E', 3) + c(-20, -10, 9, '#fff', 3) + c(20, -10, 9, '#fff', 3) + c(-6, 2, 2.5, T, 0) + c(6, 2, 2.5, T, 0) + l('M-5 10 q 5 4 10 0', T, 2.5), COR.lilas);
    return s;
  }
  // ---- pincel e caixinha de giz (o pincel também é o do cavalete)
  /** Pincel com a ponta em (0,0) e o cabo subindo para a direita. tinta = cor na ponta (null = limpo). O desenho mora em
      pipoca.js: a Pipoca segura este mesmo pincel na mão (a cena do cavalete). */
  const pincelArte = (tinta = null) => PC.pipoca.pincel(tinta);
  /** Caixinha de giz com 4 gizes de pé. (0,0) = meio da tampa (onde o dedo pega). */
  const caixaGizArte = () => GIZES.map(([cor], k) => r(-24 + k * 13, -14, 9, 24, cor, 3, 3)).join('') + r(-30, 0, 60, 34, COR.azul, 6, 4) + fr(-24, 6, 48, 5, '#fff', 2, .4);
  /** Armário de materiais: em cima, duas portas grandes (fechadas, com figurinhas; abertas, mostram só o que dá para
      usar: o pincel e a caixinha de giz, partes soltas); embaixo, duas portinhas. Cada porta gira na sua dobradiça
      (fechadas: data-a="pf0/pf1"; abertas, viradas para a frente: "pa0/pa1"). fora = a parte que está no dedo.
      (0,0) = meio, no chão. */
  const ARM = { w: 210, h: 400, alto: 250 };
  ARM.y0 = -ARM.h + 14;
  ARM.PINCEL = [-30, ARM.y0 + 70];                                 // o meio do pincel deitado na prateleira de cima
  ARM.GIZ = [-10, ARM.y0 + 132];                                   // a tampa da caixinha de giz, na prateleira do meio
  function portasFechadas() {
    const { w, alto, y0 } = ARM, C0 = COR.lilas;
    return pivo('pf0', -w / 2 + 12, y0, r(-w / 2 + 12, y0, w / 2 - 16, alto, tom(C0, .2), 8, 5) + em(-w / 4 - 2, y0 + 70, .7, ESC.icone('estrela')) + c(-14, y0 + alto / 2 + 10, 8, COR.amarelo, 4)) +
      pivo('pf1', w / 2 - 12, y0, r(4, y0, w / 2 - 16, alto, tom(C0, .2), 8, 5) + em(w / 4 + 2, y0 + 70, .7, ESC.icone('flor')) + c(14, y0 + alto / 2 + 10, 8, COR.amarelo, 4));
  }
  function armario(aberto = false, comFechadas = false, fora = null) {
    const { w, h, alto, y0 } = ARM, C0 = COR.lilas;
    let s = sombra(0, 2, 120, 8) + r(-w / 2, -h, w, h, C0, 12, 6) + fr(-w / 2 + 14, y0, w - 28, alto, tom(C0, .6), 6);
    if (aberto) {
      [y0 + 82, y0 + 166].forEach(y => { s += r(-w / 2 + 8, y, w - 16, 14, C0, 4, 4); });
      // prateleira de cima: o pincel deitado; do meio: a caixinha de giz; a de baixo fica vazia
      if (fora !== 'pincel') s += `<g data-solta="pincel"><rect x="-90" y="${y0 + 20}" width="130" height="62" fill="#000" fill-opacity="0"/>${em(ARM.PINCEL[0] - 40, ARM.PINCEL[1] + 8, 1.1, pincelArte(), 72)}</g>`;
      if (fora !== 'giz') s += `<g data-solta="giz"><rect x="-60" y="${y0 + 100}" width="100" height="66" fill="#000" fill-opacity="0"/>${em(ARM.GIZ[0], ARM.GIZ[1], 1, caixaGizArte())}</g>`;
      // as portas abertas, viradas para a frente (finas, dos dois lados)
      s += pivo('pa0', -w / 2, y0, p(`M${-w / 2} ${y0} L ${-w / 2 - 46} ${y0 - 12} L ${-w / 2 - 46} ${y0 + alto + 12} L ${-w / 2} ${y0 + alto} Z`, tom(C0, .2), 5) + c(-w / 2 - 36, y0 + alto / 2, 6, COR.amarelo, 3));
      s += pivo('pa1', w / 2, y0, p(`M${w / 2} ${y0} L ${w / 2 + 46} ${y0 - 12} L ${w / 2 + 46} ${y0 + alto + 12} L ${w / 2} ${y0 + alto} Z`, tom(C0, .2), 5) + c(w / 2 + 36, y0 + alto / 2, 6, COR.amarelo, 3));
      if (comFechadas) s += portasFechadas();
    } else s += portasFechadas();
    // portinhas de baixo
    const yb = y0 + alto + 14;
    s += r(-w / 2 + 12, yb, w / 2 - 16, -14 - yb, tom(C0, .2), 8, 5) + r(4, yb, w / 2 - 16, -14 - yb, tom(C0, .2), 8, 5);
    s += c(-14, (yb - 14) / 2, 7, COR.amarelo, 4) + c(14, (yb - 14) / 2, 7, COR.amarelo, 4);
    s += r(-w / 2 - 8, -h - 12, w + 16, 22, tom(C0, -.15), 8, 5);
    return s;
  }
  // ---- caixa de brinquedos: três bichinhos de pano que saem no dedo
  /** os brinquedos de pano, cada um com (0,0) no meio da base (a base fica escondida dentro da caixa) */
  const BRINQUEDOS = [
    { nome: 'ursinho', x: -62, arte: () => e(0, -14, 24, 26, '#C9A27C', 5) + c(-18, -66, 10, '#C9A27C', 4) + c(18, -66, 10, '#C9A27C', 4) + c(0, -48, 22, '#C9A27C', 5) +
      fe(0, -40, 9, 6, '#F2D7B8') + c(-8, -52, 3, T, 0) + c(8, -52, 3, T, 0) + fe(0, -43, 4, 3, T) + fe(0, -12, 12, 12, '#F2D7B8') },
    { nome: 'coelhinho', x: 0, arte: () => e(-9, -76, 7, 20, COR.branco, 4) + e(9, -76, 7, 20, COR.branco, 4) + fe(-9, -74, 3, 12, COR.rosa) + fe(9, -74, 3, 12, COR.rosa) +
      e(0, -14, 22, 26, COR.branco, 5) + c(0, -46, 20, COR.branco, 5) + c(-7, -48, 3, T, 0) + c(7, -48, 3, T, 0) + fe(0, -40, 3.5, 2.5, COR.rosa) + fe(-12, -40, 4, 2.5, COR.rosa, .6) + fe(12, -40, 4, 2.5, COR.rosa, .6) },
    { nome: 'boneca', x: 62, arte: () => p('M-24 0 L -14 -34 H 14 L 24 0 Z', COR.coral, 5) + fe(0, -18, 8, 8, '#fff', .6) + c(0, -50, 19, '#F6C6A2', 5) +
      p('M-20 -52 Q -20 -74 0 -74 Q 20 -74 20 -52 Q 12 -64 0 -62 Q -12 -64 -20 -52 Z', COR.laranja, 4) + c(-22, -54, 6, COR.laranja, 3) + c(22, -54, 6, COR.laranja, 3) +
      c(-6, -50, 2.8, T, 0) + c(6, -50, 2.8, T, 0) + l('M-4 -42 q 4 3 8 0', T, 2.5) },
  ];
  const BRINQ_Y = -96, BRINQ_DESCE = 62;                           // a base dos brinquedos (aparecendo) e quanto descem para sumir
  /** Caixa de brinquedos. aberta: a tampa em pé atrás (data-a="tampaA", gira na dobradiça de trás) e os brinquedos
      (data-a="b<k>", partes soltas) aparecendo por cima da borda; comFechada: a tampa fechada (data-a="tampaF") por cima
      (o meio da animação de abrir e fechar); fora = o brinquedo que está no dedo. (0,0) = meio, no chão. */
  function caixaBrinquedos(aberta = false, comFechada = false, fora = null) {
    let s = '';
    if (aberta) {
      s += pivo('tampaA', 0, -128, r(-122, -212, 244, 86, COR.amarelo, 14, 6) + fr(-106, -198, 212, 60, tom(COR.amarelo, -.12), 8));
      BRINQUEDOS.forEach((b, k) => {
        if (fora === b.nome) return;
        s += `<g data-solta="${b.nome}"><rect x="${b.x - 30}" y="${BRINQ_Y - 84}" width="60" height="96" fill="#000" fill-opacity="0"/>${parteA('b' + k, em(b.x, BRINQ_Y, 1, b.arte()))}</g>`;
      });
    }
    s += r(-120, -120, 240, 120, COR.azul, 16, 6) + fr(-104, -104, 208, 10, '#fff', 5, .35);
    s += ['estrela', 'coracao', 'flor'].map((ic, k) => em(-70 + k * 70, -56, .7, ESC.icone(ic))).join('');
    if (!aberta || comFechada) s += pivo('tampaF', 0, -138, r(-126, -138, 252, 30, COR.amarelo, 12, 6) + fr(-110, -132, 200, 6, '#fff', 3, .4) + r(-22, -112, 44, 14, COR.amareloEsc, 6, 4));
    return sombra(0, 2, 130, 8) + pivo('caixa', 0, 0, s);
  }
  // ---- cavalete: três pinturas, feitas passo a passo com o pincel e os 3 potes
  /* O cavalete é de CRIANÇA: a tela fica onde a Pipoca alcança com o braço levantado, na ponta dos pés (a cena em que ela
     pinta, lá embaixo). Os desenhos das pinturas (PINTURAS) continuam na escala de antes e entram na tela encolhidos por
     CAV_K; o resto do cavalete é desenhado na mesma escala (ck), mas com o contorno da mesma grossura dos outros móveis.
     Com .75 a tela fica um pouco mais alta que a cabeça dela: os traços do alto ela alcança esticando o braço na ponta dos
     pés (e, na ponta de longe, andando de lado); a cabeça cobre só o canto da tela do lado dela. */
  const CAV_K = .75, CAV_Y = 30;                                          // CAV_Y: a tela e a bandeja descem (pernas mais curtas)
  const ck = v => n(v * CAV_K), cy = v => n(v * CAV_K + CAV_Y);
  const TINTAS = [COR.azul, COR.amarelo, '#F2544B'];                      // azul, amarelo e vermelho (os potes da bandeja)
  const AZ = 0, AM = 1, VM = 2, VERDE_T = '#5CC84A';
  const POTE_X = k => (-62 + k * 50) * CAV_K;
  const BANDEJA = -170 * CAV_K + CAV_Y, POTE_TOPO = -200 * CAV_K + CAV_Y;                  // o tampo da bandeja e a boca dos potes
  const PINCEL_CASA = { x: 103 * CAV_K, y: -253 * CAV_K + CAV_Y, rot: 180, k: CAV_K };   // o pincel de pé no suporte (ponta para cima)
  /** cada pintura: passos { potes (onde o pincel molha), cor, larg, traços } (coordenadas das pinturas: x CAV_K na tela) */
  const PINTURAS = [
    [ // flor: caule verde (azul + amarelo), pétalas vermelhas, miolo amarelo, céu azul em cima
      { potes: [AZ, AM], cor: VERDE_T, larg: 12, tracos: ['M0 -208 Q -6 -250 0 -292', 'M0 -240 q 16 -16 30 -10'] },
      { potes: [VM], cor: TINTAS[VM], larg: 18, tracos: [0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; return circ(Math.cos(a) * 22, -310 + Math.sin(a) * 22, 7); }) },
      { potes: [AM], cor: TINTAS[AM], larg: 20, tracos: [circ(0, -310, 6)] },
      { potes: [AZ], cor: TINTAS[AZ], tracos: ['M-70 -380 H 70 Q 78 -371 70 -362 H -70'], larg: 16 },
    ],
    [ // barco: mar azul, casco vermelho, vela amarela, sol amarelo
      { potes: [AZ], cor: TINTAS[AZ], larg: 18, tracos: ['M-80 -238 q 20 -12 40 0 t 40 0 t 40 0 t 40 0 Q 88 -228 80 -218 H -80'] },
      { potes: [VM], cor: TINTAS[VM], larg: 16, tracos: ['M-56 -266 H 56 L 40 -250 H -40 Z'] },
      { potes: [AM], cor: TINTAS[AM], larg: 14, tracos: ['M0 -272 V -352 L 46 -284 H 0', 'M10 -290 L 10 -330 M22 -290 L 22 -312'] },
      { potes: [AM], cor: TINTAS[AM], larg: 22, tracos: [circ(-52, -350, 9)] },
    ],
    [ // casinha: parede amarela, telhado vermelho, porta azul, grama verde
      { potes: [AM], cor: TINTAS[AM], larg: 20, tracos: ['M-44 -222 H 44 V -240 H -44 V -258 H 44 V -276 H -44 V -288 H 44'] },
      { potes: [VM], cor: TINTAS[VM], larg: 16, tracos: ['M-62 -294 L 0 -344 L 62 -294 Z M-30 -306 H 30 L 0 -328 Z'] },
      { potes: [AZ], cor: TINTAS[AZ], larg: 14, tracos: ['M-6 -214 V -244 M6 -244 V -214'] },
      { potes: [AZ, AM], cor: VERDE_T, larg: 10, tracos: ['M-86 -208 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0'] },
    ],
  ];
  const tracoTinta = (d, cor, larg) => `<path class="esc-tr" d="${d}" fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /** os traços de um passo, já encolhidos para a tela */
  const tracosNaTela = Q => `<g transform="translate(0 ${CAV_Y}) scale(${CAV_K})">${Q.tracos.map(d => tracoTinta(d, Q.cor, Q.larg)).join('')}</g>`;
  /** Cavalete de pintura de criança: tripé de madeira, a folha na tela (data-a="folha", com a pintura da vez até o
      passo), a bandeja com os potes de tinta (data-a="pote<k>", balançam no pé) e o pincel de pé no suporte (data-a="pincel").
      (0,0) = meio, no chão. */
  function cavalete(pintura = 0, passo = 0) {
    let s = sombra(0, 2, 100 * CAV_K, 8);
    const pernaTras = `M0 ${cy(-404)} L ${ck(6)} -8`, pernas = `M${ck(-14)} ${cy(-412)} L ${ck(-84)} -2 M${ck(14)} ${cy(-412)} L ${ck(84)} -2`;
    s += l(pernaTras, T, 13) + l(pernaTras, COR.madEsc, 6);                                             // a perna de trás
    s += l(pernas, T, 15) + l(pernas, COR.mad, 8);
    const P = PINTURAS[pintura % PINTURAS.length];
    let folha = r(-92 * CAV_K, -398 * CAV_K + CAV_Y, 184 * CAV_K, 232 * CAV_K, '#FFFFFF', 6, 5) + fr(-84 * CAV_K, -391 * CAV_K + CAV_Y, 168 * CAV_K, 6, '#EEF4FA', 3);
    for (let k = 0; k < Math.min(passo, P.length); k++) folha += tracosNaTela(P[k]);
    s += pivo('folha', 0, -282 * CAV_K + CAV_Y, folha);
    s += r(-17, -414 * CAV_K + CAV_Y, 34, 18, COR.madEsc, 6, 4);                                                 // a presilha de cima
    s += r(-104 * CAV_K, BANDEJA, 208 * CAV_K, 15, COR.mad, 6, 5) + r(-104 * CAV_K, BANDEJA + 10, 208 * CAV_K, 8, tom(COR.mad, -.15), 4, 4);   // a bandeja
    const pw = 34 * CAV_K, ph = 32 * CAV_K;                                                                  // cada pote
    TINTAS.forEach((cor, k) => { const x = POTE_X(k); s += pivo('pote' + k, x, BANDEJA, r(x - pw / 2, POTE_TOPO, pw, ph, '#FFFFFF', 7, 4) + fe(x, POTE_TOPO + 4, pw / 2 - 4, 3.5, cor) + fr(x - pw / 2 + 3, POTE_TOPO + ph * .42, pw - 6, ph * .42, cor, 4)); });
    s += parteA('pincel', em(PINCEL_CASA.x, PINCEL_CASA.y, PINCEL_CASA.k, pincelArte(), PINCEL_CASA.rot));
    return s;
  }
  /** Prateleira de parede dos instrumentos (na altura da criança), com mãos-francesas. (0,0) = meio, embaixo das
      mãos-francesas; o tampo fica em y = -66. */
  function prateleiraInstrumentos() {
    let s = '';
    [-80, 80].forEach(x => { s += p(`M${x - 12} -50 H ${x + 12} L ${x - 12} -4 Z`, COR.madEsc, 4); });
    return s + r(-122, -66, 244, 18, COR.mad, 6, 5) + fr(-114, -62, 228, 4, '#fff', 2, .4);
  }
  /** Chocalho de pé no cabo. Chacoalha em volta da ponta do cabo (data-a="choc"). (0,0) = a ponta do cabo. */
  function chocalho() {
    let s = r(-6, -46, 12, 46, COR.madEsc, 5, 4);
    s += e(0, -76, 25, 31, COR.coral, 5) + [[-10, -86], [8, -92], [12, -70], [-8, -64], [0, -78]].map(([x, y]) => fe(x, y, 4, 4, COR.amarelo)).join('');
    s += r(-11, -50, 22, 9, COR.amarelo, 4, 3.5) + brilho(-10, -90, 6, 10, 20, .5);
    return pivo('choc', 0, 0, s);
  }
  /** Tamborzinho com as duas baquetas cruzadas em cima do couro (cada uma gira na sua ponta de fora: data-a="bq0"
      esquerda, "bq1" direita). O corpo (data-a="corpo") amassa e o couro afunda (data-a="couro", a sombrinha do meio)
      na batida. (0,0) = meio da base. */
  const BAQ = [[-58, -80], [58, -80]];                              // as pontas de fora (os pivôs)
  function tambor() {
    let corpo = p('M-38 -62 V -12 Q 0 0 38 -12 V -62 Z', COR.coral, 5);
    corpo += l('M-36 -54 L -18 -20 L 0 -54 L 18 -20 L 36 -54', '#FFFFFF', 4);
    corpo += r(-42, -18, 84, 12, COR.amarelo, 6, 4) + e(0, -62, 40, 11, '#FFF3D6', 5) + `<g data-a="couro" opacity="0">${fe(0, -61, 24, 6, T, .3)}</g>` + e(0, -62, 40, 11, 'none', 5);
    const baqueta = (k, x1, y1) => { const [x0, y0] = BAQ[k]; return pivo('bq' + k, x0, y0, l(`M${x0} ${y0} L ${x1} ${y1}`, T, 9) + l(`M${x0} ${y0} L ${x1} ${y1}`, COR.mad, 4) + c(x1, y1, 6, COR.amarelo, 3)); };
    return pivo('corpo', 0, 0, corpo) + baqueta(0, 12, -64) + baqueta(1, -12, -64);
  }
  /** Xilofone de criança: 5 plaquinhas coloridas, da mais comprida (nota mais grave, à esquerda) para a mais curta
      (data-a="t<k>"), e a baqueta deitada na frente delas (data-a="baq", gira em volta da cabeça). (0,0) = meio da base. */
  const PLACAS = [0, 1, 2, 3, 4].map(k => ({ x: -53 + k * 22, h: 64 - k * 6, cor: [COR.coral, COR.laranja, COR.amarelo, COR.verde, COR.azul][k] }));
  const BAQ_X = [-30, -8];                                          // a cabeça da baqueta deitada
  function xilofone() {
    let s = r(-62, -18, 124, 16, COR.madEsc, 6, 4) + fr(-56, -4, 12, 4, T) + fr(44, -4, 12, 4, T);
    PLACAS.forEach((pl, k) => { s += parteA('t' + k, r(pl.x, -16 - pl.h, 18, pl.h, pl.cor, 5, 4) + fe(pl.x + 9, -10 - pl.h, 2.5, 2.5, '#fff') + fe(pl.x + 9, -24, 2.5, 2.5, '#fff')); });
    const [hx, hy] = BAQ_X;
    s += pivo('baq', hx, hy, l(`M${hx + 6} ${hy} L ${hx + 82} ${hy + 4}`, T, 7) + l(`M${hx + 6} ${hy} L ${hx + 82} ${hy + 4}`, COR.mad, 3) + c(hx, hy, 8, COR.lilas, 3));
    return s;
  }

  // ================================================================ o que fica no cenário (não é item)
  function objetos(L) {
    return em(L.x0 + 960, L.piso - 390, 1, janela(300, 300));
  }

  // ================================================================ ações (modo brincar)
  // Cada toque mexe só em partes do item tocado, com Web Animations (transform e opacity), sem redesenhar; o item só é
  // redesenhado quando o estado muda (um passo novo, a porta aberta). Tudo volta sozinho ao desenho de repouso.
  const U = PC.util;
  const suave = u => (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
  const parte = (ctx, nome) => { const el = ctx.el && ctx.el(); return el ? el.querySelector(`[data-a="${nome}"]`) : null; };
  /** anima um elemento por quadros-chave [[t em ms, transform | { propriedades }], ...] (o último t é a duração) */
  function animar(el, chaves, op = {}) {
    if (!el) return;
    const dur = chaves[chaves.length - 1][0] || 1;
    U.animar(el, chaves.map(([t, v]) => Object.assign({ offset: t / dur, easing: op.easing || 'ease-in-out' }, typeof v === 'string' ? { transform: v } : v)),
      Object.assign({ duration: dur, delay: op.atraso || 0, fill: op.fill || 'none' }, op.composite ? { composite: op.composite } : {}));
  }
  /** toque durante a animação é ignorado: true se o item está livre (e fica ocupado por ms) */
  const ocupado = new WeakMap();
  const livre = (ctx, ms) => { const t = ocupado.get(ctx.estado); if (t && performance.now() < t) return false; ocupado.set(ctx.estado, performance.now() + U.duracao(ms)); return true; };
  /** um desenho por cima do item por ms (coordenadas do item); devolve o <g> dele para animar */
  function efeito(ctx, svg, ms) { ctx.mostrar(svg, ms); const g = ctx.el && ctx.el() && ctx.el().querySelector('.casa-efeitos'); return g ? g.lastChild : null; }
  /** roda quadro(t) a cada frame por ms (t em ms do desenho; no modo rápido encolhe junto com os timers) */
  function rodar(ms, quadro, vivo) {
    const k = U.duracao(1000) / 1000, t0 = performance.now();
    const passo = agoraT => { if (!vivo()) return; const t = Math.min(ms, (agoraT - t0) / k); quadro(t); if (t < ms) requestAnimationFrame(passo); };
    quadro(0);
    requestAnimationFrame(passo);
  }
  /** caminho em arco de a até b, subindo "alto" acima do mais alto dos dois */
  const arco = (a, b, alto) => u => { const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - alto, v = 1 - u; return { x: v * v * a.x + 2 * v * u * cx + u * u * b.x, y: v * v * a.y + 2 * v * u * cy + u * u * b.y }; };
  /** Os traços de um passo (elementos <path> já na tela): esconde todos e devolve tr(u), que revela até a fração u do
      caminho (traço a traço, com a ponta pulando de um para o outro) e devolve onde está a ponta, em coordenadas do
      item (x = dx + k * x do traço). */
  function caminho(paths, dx = 0, dy = 0, k = 1) {
    const seg = []; let tot = 0, ant = null;
    paths.forEach(el => {
      const L = el.getTotalLength(), a = el.getPointAtLength(0);
      if (ant) { const d = Math.hypot(a.x - ant.x, a.y - ant.y) * .5; seg.push({ de: ant, ate: a, d }); tot += d; }
      seg.push({ el, L, d: L }); tot += L; ant = el.getPointAtLength(L);
      el.style.strokeDasharray = `${L} ${L + 4}`; el.style.strokeDashoffset = String(L);
    });
    return u => {
      let resto = u * tot, pt = seg.length ? seg[0].el.getPointAtLength(0) : { x: 0, y: 0 };
      seg.forEach(s => {
        const v = Math.max(0, Math.min(s.d, resto));
        if (s.el) s.el.style.strokeDashoffset = String(s.L - v);
        if (resto >= 0) pt = s.el ? s.el.getPointAtLength(v) : { x: s.de.x + (s.ate.x - s.de.x) * v / (s.d || 1), y: s.de.y + (s.ate.y - s.de.y) * v / (s.d || 1) };
        resto -= s.d;
      });
      return { x: dx + pt.x * k, y: dy + pt.y * k };
    };
  }
  /** uma nota musical da cor do instrumento, que sai de (x, y), sobe balançando e some */
  function soltarNota(ctx, x, y, cor, atraso = 0, sobe = 110) {
    ctx.depois(atraso, () => {
      const g = efeito(ctx, `<g transform="translate(${n(x)} ${n(y)})"><g data-nota="1"><path d="M4 8 V -16 L 16 -19 V -11 L 4 -8" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="-2" cy="9" rx="8" ry="6" transform="rotate(-20 -2 9)" fill="${cor}" stroke="${T}" stroke-width="3"/></g></g>`, 1000);
      animar(g && g.querySelector('[data-nota]'), [[0, { transform: 'translate(0px, 0px) scale(.4)', opacity: 0 }], [150, { transform: 'translate(6px, -24px) scale(1)', opacity: 1 }],
        [500, { transform: `translate(-8px, ${-sobe * .6}px) scale(1)`, opacity: 1 }], [940, { transform: `translate(6px, ${-sobe}px) scale(.9)`, opacity: 0 }]], { easing: 'ease-out', fill: 'forwards' });
    });
  }
  /** variantes dos desenhos, guardadas (o motor pede o desenho várias vezes) */
  const variantes = new Map();
  const variante = (chave, fn) => { if (!variantes.has(chave)) variantes.set(chave, String(fn())); return variantes.get(chave); };
  /** o "meio" de uma troca de desenho (a tampa abrindo): guardado fora do estado (não vai para o "salvar") */
  const meio = new WeakMap();
  const noMeio = (e, qual) => !!e && meio.get(e) === qual;
  /** redesenha com a variante "qual" por ms (as animações rodam nela) e no fim chama fim() e redesenha de novo */
  function transicao(ctx, qual, ms, fim) {
    const e = ctx.estado;
    meio.set(e, qual);
    ctx.mudou();
    ctx.depois(ms, () => { if (meio.get(e) === qual) meio.delete(e); if (fim) fim(); ctx.mudou(); });
  }
  /** a pintura ou o desenho ficou pronto: "respira" e toca o acerto */
  function respirar(ctx, nome) {
    animar(parte(ctx, nome), [[0, 'scale(1)'], [200, 'scale(1.04)'], [400, 'scale(1)']]);
    ctx.som('acerto');
  }
  /** ... e a Pipoca, se está perto, bate palmas */
  function pronto(ctx, nome) {
    respirar(ctx, nome);
    if (ctx.pipocaPerto(600)) { ctx.olhar(); ctx.pipocaMomento('palmas', 1500); }
  }

  // ---------------------------------------------------------------- sino
  /** onde fica a boca do sino com ele inclinado a graus */
  const bocaDoSino = graus => { const a = graus * Math.PI / 180; return { x: SINO_PIVO[0] - SINO_BOCA * Math.sin(a), y: SINO_PIVO[1] + SINO_BOCA * Math.cos(a) }; };
  const SINO_GIRO = [[0, 0], [120, -8], [160, 22], [520, -16], [820, 10], [1080, -6], [1300, 3], [1500, 0]];
  const giroDoSino = t => { for (let k = 1; k < SINO_GIRO.length; k++) { const [t1, g1] = SINO_GIRO[k], [t0, g0] = SINO_GIRO[k - 1]; if (t <= t1) return g0 + (g1 - g0) * (t - t0) / (t1 - t0); } return 0; };
  function tocarSino(ctx) {
    if (!livre(ctx, 1500)) return;
    animar(parte(ctx, 'sino'), SINO_GIRO.map(([t, g]) => [t, `rotate(${g}deg)`]));
    // a corda é puxada: estica no ponto de cima e o pompom desce 18
    animar(parte(ctx, 'corda'), [[0, 'scale(1, 1)'], [120, 'scale(1, 1.2)'], [200, 'scale(1, 1)']]);
    animar(parte(ctx, 'pompom'), [[0, 'translate(0px, 0px)'], [120, 'translate(0px, 18px)'], [200, 'translate(0px, 0px)']]);
    ctx.depois(140, () => ctx.som('sino'));
    // nas duas batidas mais fortes, arquinhos de vibração dos dois lados da boca (inclinados com o sino)
    [140, 520].forEach(t => ctx.depois(t, () => {
      const g = giroDoSino(t), b = bocaDoSino(0);
      const fx = efeito(ctx, `<g transform="rotate(${n(g)} ${SINO_PIVO[0]} ${SINO_PIVO[1]})">` + l(`M${b.x + 80} ${b.y - 40} q 14 18 0 38 M${b.x - 80} ${b.y - 40} q -14 18 0 38`, T, 4) + '</g>', 260);
      animar(fx, [[0, { opacity: 1 }], [200, { opacity: 0 }]], { fill: 'forwards' });
    }));
    // as notas saem da boca do sino, onde ela estiver
    [160, 320, 480].forEach((t, k) => { const b = bocaDoSino(giroDoSino(t)); soltarNota(ctx, b.x, b.y + 4, ['#FFC93C', COR.coral, COR.lilas][k], t, 120); });
  }

  // ---------------------------------------------------------------- lousa
  const passoLousa = e => Math.min(5, (e && e.passo) || 0);
  /** um passo do desenho: o giz da cor sai da calha num arco, percorre o traço (a linha aparece atrás da ponta) e volta */
  function desenharPasso(ctx) {
    if (!livre(ctx, 1200)) return;
    const e = ctx.estado, d = (e.desenho || 0) % DESENHOS.length, ps = passoLousa(e), [gi, tracos] = DESENHOS[d][ps], [cor, gx] = GIZES[gi];
    const fx = efeito(ctx, em(LOUSA_D.x, LOUSA_D.y, LOUSA_D.k, tracos.map(t => tracoGiz(t, cor)).join('')) + `<g>${gizNaMao(cor)}</g>`, 1300);
    if (!fx) return;
    const tr = caminho(Array.from(fx.firstChild.querySelectorAll('path')), LOUSA_D.x, LOUSA_D.y, LOUSA_D.k), giz = fx.lastChild;
    const fimT = tr(1), iniT = tr(0), calha = { x: gx, y: -20 }, ida = arco(calha, iniT, 70), volta = arco(fimT, calha, 70);
    const naCalha = parte(ctx, 'giz' + gi);
    if (naCalha) naCalha.style.opacity = '0';
    const por = (pt, rot) => giz.setAttribute('transform', `translate(${n(pt.x)} ${n(pt.y)}) rotate(${n(rot)})`);
    let revelado = false;
    rodar(1150, t => {
      if (t < 220) { const u = suave(t / 220); por(ida(u), 90 - 115 * u); }
      else if (t < 900) por(tr(.5 * (t - 220) / 680 + .5 * suave((t - 220) / 680)), -25);
      else { if (!revelado) { tr(1); revelado = true; } const u = suave((t - 900) / 250); por(volta(u), -25 + 115 * u); }
    }, () => fx.isConnected);
    ctx.depois(220, () => ctx.som('giz'));
    ctx.depois(560, () => ctx.som('giz'));
    ctx.depois(1150, () => {
      ctx.som('clique');
      e.desenho = d; e.passo = ps + 1;
      ctx.mudou();                                          // (o traço passa a ser do desenho e o giz volta à calha)
      if (e.passo >= 5) ctx.depois(50, () => pronto(ctx, 'desenho'));
    });
  }
  /** o desenho pronto: o apagador sai da calha, apaga em 3 vaivéns (deixando pozinho de giz) e volta */
  function apagarLousa(ctx) {
    if (!livre(ctx, 1250)) return;
    const e = ctx.estado, { x: DX, y: DY } = LOUSA_D;
    const fx = efeito(ctx, `<g>${apagadorArte()}</g>`, 1300);
    if (!fx) return;
    const ap = fx.firstChild, casa = { x: APAGADOR[0], y: APAGADOR[1] };
    const naCalha = parte(ctx, 'apagador');
    if (naCalha) naCalha.style.opacity = '0';
    const sobre = t => { const fase = (t - 200) / 800; return { x: DX + 95 * Math.cos(fase * 3 * 2 * Math.PI), y: DY - 50 + 100 * fase }; };
    const ida = arco(casa, sobre(200), 40), volta = arco(sobre(1000), casa, 40);
    rodar(1200, t => {
      const pt = t < 200 ? ida(suave(t / 200)) : t < 1000 ? sobre(t) : volta(suave((t - 1000) / 200));
      ap.setAttribute('transform', `translate(${n(pt.x)} ${n(pt.y)})`);
    }, () => fx.isConnected);
    // o desenho some no ritmo dos vaivéns
    animar(parte(ctx, 'desenho'), [[0, { opacity: 1 }], [200, { opacity: 1 }], [467, { opacity: .66 }], [733, { opacity: .33 }], [1000, { opacity: 0 }], [1200, { opacity: 0 }]], { easing: 'linear', fill: 'forwards' });
    ctx.depois(200, () => ctx.som('apagador'));
    // um pozinho de giz atrás do apagador, na volta de cada vaivém
    [367, 633, 900].forEach(t => ctx.depois(t, () => {
      const pt = sobre(t), po = efeito(ctx, [[-30, 14], [-10, 18], [12, 12]].map(([x, y]) => `<circle cx="${n(pt.x + x)}" cy="${n(pt.y + y)}" r="3.5" fill="#FFFFFF" opacity=".8"/>`).join(''), 600);
      animar(po, [[0, { transform: 'translate(0px, 0px)', opacity: 1 }], [550, { transform: 'translate(0px, 22px)', opacity: 0 }]], { easing: 'ease-in', fill: 'forwards' });
    }));
    ctx.depois(1200, () => { e.desenho = ((e.desenho || 0) + 1) % DESENHOS.length; e.passo = 0; ctx.mudou(); });
  }
  const tocarLousa = ctx => (passoLousa(ctx.estado) >= 5 ? apagarLousa(ctx) : desenharPasso(ctx));

  // ---------------------------------------------------------------- cavalete
  const passoCav = e => Math.min(4, (e && e.passo) || 0);
  const CERDAS = 'M-3 -20 Q -6 -6 0 2 Q 9 -6 9 -17 Z';                  // a ponta do pincel (onde fica a tinta)
  /** quanto dura um passo da pintura: 250 por pote (o segundo começa já perto), levar, pintar e voltar. calma > 1 = mais devagar */
  const fimDoPasso = (P, calma) => (P.potes.length * 250 - (P.potes.length - 1) * 70 + 1100) * calma;
  /** O roteiro da PONTA do pincel num passo (coordenadas do desenho do cavalete): sai de `de`, molha em cada pote (o pote
      balança e molhou(cor) avisa que a ponta ficou da cor: a do pote; no segundo, já a mistura), vai até o começo do traço,
      pinta (tr: a ponta anda por igual e o traço aparece atrás dela) e volta para `ate`. Serve ao pincel do suporte (o
      toque no cavalete) e ao pincel na mão da Pipoca (a cena). Trechos: { tipo: 'ida' | 'molha' | 'leva' | 'pinta' |
      'volta', fim (ms), pos(u), reto (sem suavizar) }. */
  function roteiroPincel(ctx, P, tr, de, ate, calma, molhou) {
    const fimT = tr(1), iniT = tr(0), trechos = [], v = calma;              // (tr(0) por último: os traços começam escondidos)
    let pos = de, t = 0;
    P.potes.forEach((q, k) => {
      const acima = { x: POTE_X(q), y: POTE_TOPO - 22 * CAV_K }, dentro = { x: POTE_X(q), y: POTE_TOPO + 8 * CAV_K }, a = pos, dur = (k ? 80 : 150) * v;
      trechos.push({ tipo: 'ida', fim: t + dur, pos: k ? (u => ({ x: a.x + (acima.x - a.x) * u, y: a.y })) : arco(a, acima, 50 * CAV_K) });
      t += dur;
      // mergulha no pote (desce e sobe)
      trechos.push({ tipo: 'molha', fim: t + 100 * v, pos: u => ({ x: acima.x, y: acima.y + (dentro.y - acima.y) * Math.sin(Math.PI * u) }) });
      ctx.depois(t + 50 * v, () => {
        animar(parte(ctx, 'pote' + q), [[0, 'rotate(0deg)'], [60, 'rotate(-6deg)'], [130, 'rotate(4deg)'], [200, 'rotate(0deg)']]);
        molhou(k === P.potes.length - 1 ? P.cor : TINTAS[q]);
      });
      t += 100 * v; pos = acima;
    });
    const T1 = t + 200 * v, T2 = T1 + 650 * v, FIM = T2 + 250 * v;
    trechos.push({ tipo: 'leva', fim: T1, pos: arco(pos, iniT, 40 * CAV_K) });
    trechos.push({ tipo: 'pinta', fim: T2, pos: u => tr(u), reto: true });
    trechos.push({ tipo: 'volta', fim: FIM, pos: arco(fimT, ate, 60 * CAV_K) });
    ctx.depois(T1, () => ctx.som('pincel'));
    ctx.depois(T1 + 350 * v, () => ctx.som('pincel'));
    return { trechos, T1, T2, FIM };
  }
  /** o trecho do roteiro no instante tt e quanto dele já foi (u, suavizado menos na pincelada) */
  function noRoteiro(trechos, tt) {
    let t0 = 0;
    for (const s of trechos) {
      if (tt <= s.fim || s === trechos[trechos.length - 1]) {
        const u = Math.max(0, Math.min(1, (tt - t0) / ((s.fim - t0) || 1)));
        return { s, u: s.reto ? u : suave(u) };
      }
      t0 = s.fim;
    }
  }
  /** um passo da pintura: o pincel sai do suporte, molha no pote (ou nos dois, para o verde), pinta o traço (que
      aparece atrás da ponta) e volta limpo */
  function pintarPasso(ctx) {
    const e = ctx.estado, d = (e.pintura || 0) % PINTURAS.length, ps = passoCav(e), P = PINTURAS[d][ps], FIM = fimDoPasso(P, 1);
    if (!livre(ctx, FIM + 50)) return;
    const fx = efeito(ctx, tracosNaTela(P) + `<g>${em(0, 0, PINCEL_CASA.k, pincelArte() +
      `<path data-ponta="1" d="${CERDAS}" fill="${P.cor}" stroke="${T}" stroke-width="3" stroke-linejoin="round" opacity="0"/>`)}</g>`, FIM + 100);
    if (!fx) return;
    const tr = caminho(Array.from(fx.querySelectorAll('.esc-tr')), 0, CAV_Y, CAV_K), pincel = fx.lastChild, ponta = pincel.querySelector('[data-ponta]');
    const noSuporte = parte(ctx, 'pincel');
    if (noSuporte) noSuporte.style.opacity = '0';
    const casa = { x: PINCEL_CASA.x, y: PINCEL_CASA.y };
    const R = roteiroPincel(ctx, P, tr, casa, casa, 1, cor => { ponta.setAttribute('fill', cor); ponta.setAttribute('opacity', '1'); });
    // no suporte o pincel está de ponta para cima: vira para baixo indo ao pote e para cima de novo na volta
    const giro = (s, u) => (s.tipo === 'volta' ? 180 * u : s === R.trechos[0] ? 180 * (1 - u) : 0);
    let revelado = false;
    rodar(R.FIM, tt => {
      const { s, u } = noRoteiro(R.trechos, tt);
      if (s.tipo === 'volta' && !revelado) { tr(1); revelado = true; }
      const pt = s.pos(u);
      pincel.setAttribute('transform', `translate(${n(pt.x)} ${n(pt.y)}) rotate(${n(giro(s, u))})`);
    }, () => fx.isConnected);
    // o pincel volta já sem tinta na ponta
    ctx.depois(R.T2, () => animar(ponta, [[0, { opacity: 1 }], [120, { opacity: 0 }]], { fill: 'forwards' }));
    ctx.depois(R.FIM, () => {
      e.pintura = d; e.passo = ps + 1;
      ctx.mudou();
      if (e.passo >= 4) ctx.depois(50, () => pronto(ctx, 'folha'));
    });
  }
  /** a pintura pronta sai da tela (para cima) e uma folha branca cai no lugar: começa a próxima */
  function trocarFolha(ctx) { if (livre(ctx, 950)) folhaNova(ctx); }
  function folhaNova(ctx) {
    const e = ctx.estado;
    ctx.som('pagina');
    const px = v => `${n(v * CAV_K)}px`;                                // (as distâncias do cavalete grande, na escala dele)
    animar(parte(ctx, 'folha'), [[0, { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 }], [300, { transform: `translate(${px(24)}, ${px(-190)}) rotate(5deg)`, opacity: 1 }], [500, { transform: `translate(${px(40)}, ${px(-320)}) rotate(8deg)`, opacity: 0 }]], { easing: 'ease-in', fill: 'forwards' });
    ctx.depois(500, () => {
      e.pintura = ((e.pintura || 0) + 1) % PINTURAS.length; e.passo = 0;
      ctx.mudou();
      animar(parte(ctx, 'folha'), [[0, { transform: `translate(0px, ${px(-70)})`, opacity: 0 }], [80, { transform: `translate(0px, ${px(-56)})`, opacity: 1 }], [260, { transform: 'translate(0px, 0px)', opacity: 1, easing: 'ease-out' }],
        [330, { transform: `translate(0px, ${px(-7)})`, opacity: 1 }], [420, { transform: 'translate(0px, 0px)', opacity: 1 }]], { easing: 'ease-in' });
      ctx.depois(260, () => ctx.som('soltar'));
    });
  }
  const tocarCavalete = ctx => (passoCav(ctx.estado) >= 4 ? trocarFolha(ctx) : pintarPasso(ctx));

  // ---------------------------------------------------------------- a Pipoca pinta no cavalete
  /* O pincel do armário solto em cima da Pipoca (em pé, perto do cavalete livre): ela pega, vai pulando até o cavalete e
     pinta o que falta da pintura, um passo de cada vez: vira de costas, molha e pinta com o pincel NA MÃO (o mesmo roteiro
     do toque no cavalete), vira de volta e pula para o lado para mostrar. No fim o cavalete fica pronto e ela comemora.
     Quadros-chave e o que não pode: ESCOLA-ANIMACOES.md, "CENA: a Pipoca pinta no cavalete". */
  const LUGAR_DX = 110;             // onde ela pinta: à direita do cavalete (a tela fica à esquerda dela, o mínimo coberta)
  const MOSTRA_DX = 150;            // o pulinho para o lado, para longe da tela: a pintura aparece inteira
  const CALMA = 1.5;                // ela pinta mais devagar que o pincel sozinho (dá para acompanhar a mão)
  // de frente, o pincel levantado ao lado do peito, na mão da direita da tela (a mesma que fica do lado da tela de costas)
  const SEGURA = { dX: 214, dY: 206, dCurva: 18 };
  // de costas, a mão começa e termina no mesmo lugar, espelhado: no meio da virada as duas coincidem
  const COSTAS_MAO = [300 - SEGURA.dX, SEGURA.dY], COSTAS_ANG = -100;
  // A mão do pincel na virada (x no desenho de cada um; o perfil olha para a esquerda: x da tela = 300 - x dele). Na troca
  // a tela mostra o desenho velho em 0.55 e o novo em 0.7 (x da tela = 150 + (x - 150) × escala): o novo entra com a mão
  // no ponto da tela onde estava a do velho. De frente (214) → o perfil entra com ela em 100 (atrás do corpo) e a traz
  // para a frente (186); o perfil (186) → as costas entram em 121 e vão até 86. Na volta: as costas (86) → o perfil
  // entra em 200; o perfil (186) → a frente entra em 121 (ela a deixa ali enquanto está escondida) e vai até 214.
  const VIRA_MAO = { perfilVem: 100, costasVem: 121, perfilVolta: 200, frenteVolta: 121 };
  // para onde o pincel aponta (graus, -90 = para cima; de pé -> molhando gira pelo lado da tela, sem dar a volta por cima)
  const DICA = { pe: -100, molha: -205, pinta: -125 };
  const CARA = {
    olhaPincel: { olharX: 3.5, olharY: -3, cabRot: 4, bAbre: .5, bLarg: 15, bSorriso: 1.25, corar: .9 },
    anda: { olharX: -2.5, bSorriso: 1.15 },
    surpresa: { olhoEsc: 1.16, sobOp: 1, sobEy: -5, sobDy: -5, bLarg: 7.5, bSorriso: 0, bAbre: .8, bO: 1, cabY: -2, tufoE: 9, tufoD: -9 },
    feliz: { feliz: 1, bAbre: .9, bLarg: 16, corar: .9 },
    // mostrando a pintura (à esquerda dela) com a mão livre: o "aponta" e o "joia" de sempre, espelhados
    aponta: { eX: 44, eY: 218, eCurva: 8, olharX: -4.5, olharY: -1, cabRot: -5, cabX: -2, corpoX: -3, troncoRot: -2.5, bAbre: .55, bLarg: 15, bSorriso: 1.2, corar: .9 },
    joia: { eX: 60, eY: 214, eCurva: 10, eGira: 33, palE: 1, fecCurva: 1, cabRot: -5, olharX: -3, bAbre: .6, bLarg: 15.5, bSorriso: 1.1, corar: .8, corpoX: -2 },
  };
  const cavaleteLivre = ctx => { const t = ocupado.get(ctx.estado); return !t || performance.now() >= t; };

  function pintarComPipoca(armario, cena) {
    if (cena.depoisDoFim) { const f = cena.fim; cena.fim = () => { f(); cena.depoisDoFim(); }; }
    const cav = cena.outro('cavalete'), cm = cena.itemNoMundo('cavalete');
    // fora das condições, o pincel volta para o armário
    if (!cav || !cm || !cav.pipocaPerto(900) || !cavaleteLivre(cav)) { cena.fim(); return; }
    cena.comecar();
    const e = cav.estado, fr = cena.rig, costas = PC.pipoca.costas(cena.el), perfil = PC.pipoca.perfil(cena.el);
    ocupado.set(e, Infinity);                                         // o toque no cavalete espera a cena acabar
    costas.mostrar(false);
    perfil.mostrar(false);
    perfil.virar(-1);                                                 // de lado, ela olha para a tela (à esquerda)
    const esperar = ms => new Promise(ok => cav.depois(ms, ok));
    const segura = cara => fr.rosto(Object.assign({}, SEGURA, cara));
    const lugar = { x: cm.x + LUGAR_DX * cm.k, y: cena.pos().y };
    // do desenho do cavalete para o desenho da Pipoca e de volta (a ponta do pincel anda nos dois)
    const paraPipoca = pt => cena.paraDesenho(cm.x + pt.x * cm.k, cm.y + pt.y * cm.k);
    const paraCavalete = ([X, Y]) => { const w = cena.doDesenho(X, Y); return { x: (w.x - cm.x) / cm.k, y: (w.y - cm.y) / cm.k }; };

    /** pulinhos de 22 a cada 260 ms até x (uns 110 por pulinho): ela só anda no ar */
    function andar(x) {
      const p0 = cena.pos(), dx = x - p0.x, vezes = Math.max(1, Math.round(Math.abs(dx) / 110)), dur = vezes * 260;
      fr.saltitar(22, 260, vezes);
      const quadros = [{ offset: 0, transform: 'translateX(0px)' }];
      for (let k = 0; k < vezes; k++) {
        quadros.push({ offset: (k + .14) / vezes, transform: `translateX(${n(dx * k / vezes)}px)`, easing: 'ease-in-out' });
        quadros.push({ offset: (k + .86) / vezes, transform: `translateX(${n(dx * (k + 1) / vezes)}px)` });
        cav.depois(k * 260 + 40, () => cav.som('pulo'));
      }
      quadros.push({ offset: 1, transform: `translateX(${n(dx)}px)` });
      U.animar(cena.el, quadros, { duration: dur, fill: 'forwards' });
      return esperar(dur).then(() => { cena.mover(x, p0.y); cena.el.getAnimations().forEach(a => a.cancel()); });
    }
    /** C1 / C3: vira passando pelo PERFIL (a virada de pipoca.js: frente → perfil → costas, e de volta), olhando para
        a tela, com o pincel na mão de perto. A mão do pincel não pula na troca: cada desenho novo entra com a mão onde
        ela estava no outro (no mesmo ponto da tela, já na escala da virada) e vai com a mola até o lugar dela. */
    async function virar(praCostas) {
      if (praCostas) {
        perfil.pose('pincel', { pmX: VIRA_MAO.perfilVem });
        await PC.pipoca.virada(fr, perfil);
        fr.rosto(Object.assign({}, SEGURA, CARA.anda, { dX: VIRA_MAO.frenteVolta }));   // (escondida: já espera a volta)
        costas.mao(VIRA_MAO.costasVem, COSTAS_MAO[1], COSTAS_ANG);
        await PC.pipoca.virada(perfil, costas, () => levarMaoDeCostas(VIRA_MAO.costasVem, COSTAS_MAO[0]));
        return;
      }
      perfil.pose('pincel', { pmX: VIRA_MAO.perfilVolta });
      await PC.pipoca.virada(costas, perfil);
      // (o boneco de frente, escondido, já deixou a mão onde o perfil vai estar na troca; agora ela vai para o lugar)
      await PC.pipoca.virada(perfil, fr, () => segura(CARA.anda));
    }
    /** a mão de costas vai de x0 a x1 enquanto o desenho de costas abre (110 ms) */
    function levarMaoDeCostas(x0, x1) {
      const t0 = performance.now(), dur = U.duracao(110);
      const passo = agora => {
        const u = Math.min(1, (agora - t0) / dur), k = 1 - (1 - u) * (1 - u);
        costas.mao(x0 + (x1 - x0) * k, COSTAS_MAO[1], COSTAS_ANG);
        if (u < 1 && cena.vivo()) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }
    /** C2: molha e pinta o passo da vez com o pincel na mão dela (o traço aparece atrás da ponta) */
    async function pintar(P) {
      const R0 = fimDoPasso(P, CALMA);
      const fx = efeito(cav, tracosNaTela(P), R0 + 2000);              // (o mudou() da virada de volta tira antes)
      if (!fx) return;
      const tr = caminho(Array.from(fx.querySelectorAll('.esc-tr')), 0, CAV_Y, CAV_K);
      const repouso = paraCavalete(costas.pontaDoPincel());
      const R = roteiroPincel(cav, P, tr, repouso, repouso, CALMA, cor => costas.tinta(cor));
      const ida = (a, b, u) => a + (b - a) * u;
      const dica = (s, u) => (s.tipo === 'ida' ? (s === R.trechos[0] ? ida(DICA.pe, DICA.molha, u) : DICA.molha) : s.tipo === 'molha' ? DICA.molha :
        s.tipo === 'leva' ? ida(DICA.molha, DICA.pinta, u) : s.tipo === 'pinta' ? DICA.pinta : ida(DICA.pinta, DICA.pe, u));
      let revelado = false;
      rodar(R.FIM, tt => {
        const { s, u } = noRoteiro(R.trechos, tt);
        if (s.tipo === 'volta' && !revelado) { tr(1); revelado = true; }
        const pt = paraPipoca(s.pos(u));
        costas.pincelEm(pt.x, pt.y, dica(s, u));
      }, () => fx.isConnected && cena.vivo());
      cav.depois(R.T2, () => costas.tinta(null));                     // pintou: a tinta da ponta acabou
      await esperar(R.FIM);
      costas.mao(COSTAS_MAO[0], COSTAS_MAO[1], COSTAS_ANG);
    }
    /** C4: pula para o lado, olha a pintura feliz e mostra (aponta ou joia, alternando); se falta passo, volta */
    async function mostrar(ps) {
      const volta = cena.pos().x;
      andar(volta + MOSTRA_DX);
      cav.depois(160, () => cav.som('piu'));
      await esperar(160);
      fr.maos({ d: 'pincel', e: ps % 2 ? 'joia' : 'dedo' });
      segura(ps % 2 ? CARA.joia : CARA.aponta);
      await esperar(700);
      fr.maos({ d: 'pincel' });
      segura(CARA.anda);
      if (passoCav(e) < 4) await andar(volta);
    }

    (async () => {
      // A. pega o pincel: ele some do dedo e aparece na mão dela; ela olha para ele feliz e dá um pulinho
      fr.pose('normal'); fr.maos({ d: 'pincel' }); segura(CARA.olhaPincel);
      fr.pular(12); cav.som('pegar');
      cena.focar((cm.x + lugar.x) / 2, lugar.y - 170);
      await esperar(600);
      // B. vai até o lugar de pintar
      segura(CARA.anda);
      if (Math.abs(lugar.x - cena.pos().x) > 20) await andar(lugar.x); else cena.mover(lugar.x, lugar.y);
      // E. a pintura já estava pronta: a folha pintada sai, ela se surpreende, fica feliz e começa a nova
      if (passoCav(e) >= 4) {
        folhaNova(cav);
        await esperar(350); segura(CARA.surpresa); fr.pular(10);
        await esperar(650); segura(CARA.feliz);
        await esperar(500); segura(CARA.anda);
      }
      // C. cada passo que falta
      while (passoCav(e) < 4 && cena.vivo()) {
        const d = (e.pintura || 0) % PINTURAS.length, ps = passoCav(e);
        if (cena.antesDoPasso) { segura(CARA.anda); await cena.antesDoPasso(ps); if (!cena.vivo()) return; }
        await virar(true);
        await pintar(PINTURAS[d][ps]);
        e.pintura = d; e.passo = ps + 1;
        cav.mudou();                                                  // o traço novo passa a ser do desenho
        await virar(false);
        await mostrar(ps);
      }
      // D. fim: o cavalete fica pronto, ela comemora (1600 ms, com o pincel no punho levantado) com estrelinhas saindo de
      // cima da cabeça e devolve o pincel dali mesmo: ele sai do punho e voa para o armário (cena.fim() a põe de pé).
      // (pose, e não momento: na volta para a pose de antes a mão desceria e o pincel cruzaria a barriga)
      respirar(cav, 'folha');
      fr.rosto(null); fr.pose('comemora'); fr.pular(26);
      const topo = cena.pos();
      cav.particulas('estrela', (topo.x - cm.x) / cm.k, (topo.y - 300 - cm.y) / cm.k, 5, { dy: -90, espalha: 110 });
      await esperar(1600);
      costas.destruir(); perfil.destruir(); fr.maos(null);
      ocupado.delete(e);
      cena.fim();
    })();
  }

  // ---------------------------------------------------------------- almofadas, cadeirinhas, mesinhas, folhas, potes
  const SENTA_ALMOFADA = [{ x: 0, y: -44, pose: 'sentada', alcance: [80, 300, 130] }];
  const almofadaAcao = cor => ({
    desenho: () => variante('almofada-' + cor, () => almofada(cor)),
    lugares: SENTA_ALMOFADA,
    tocar(ctx) {
      if (!livre(ctx, 600)) return;
      animar(parte(ctx, 'almofada'), [[0, 'scale(1, 1)'], [120, 'scale(1.1, .82)'], [300, 'scale(.96, 1.05)'], [450, 'scale(1.02, .98)'], [600, 'scale(1, 1)']]);
      ctx.som('soltar');
      if (ctx.estado.pip != null) {
        // a Pipoca sentada afunda junto e sobe
        animar(ctx.pipocaEl(), [[0, 'translate(0px, 0px)'], [120, 'translate(0px, 12px)'], [300, 'translate(0px, -5px)'], [450, 'translate(0px, 2px)'], [600, 'translate(0px, 0px)']], { composite: 'add' });
        ctx.pipocaCara({ feliz: 1, bAbre: .8, bLarg: 16, corar: .8 }, 800);
      }
    },
  });
  const cadeirinhaAcao = (cor, vira) => ({
    desenho: () => variante(`cadeira-${cor}-${vira}`, () => cadeirinha(cor, vira)),
    lugares: [{ x: 0, y: -86, pose: 'sentada', alcance: [70, 300, 150] }],
    tocar(ctx) {
      if (!livre(ctx, 800)) return;
      if (ctx.estado.pip != null) {
        // com a Pipoca sentada: ela balança as pernas, alegre
        [0, 200, 400, 600].forEach((t, k) => ctx.depois(t, () => ctx.pipocaCara(k % 2 ? { peEY: -14, peDY: -36, feliz: 1, bAbre: .7 } : { peEY: -36, peDY: -14, feliz: 1, bAbre: .7 }, 220)));
        ctx.som('pulo');
        return;
      }
      // alguém puxa a cadeira um pouquinho para trás (para o lado do encosto), inclinada nos pés de trás
      animar(parte(ctx, 'cadeira'), [[0, 'translate(0px, 0px) rotate(0deg)'], [180, `translate(${14 * vira}px, 0px) rotate(${3 * vira}deg)`], [400, 'translate(0px, 0px) rotate(0deg)']]);
      animar(parte(ctx, 'sombra'), [[0, 'translate(0px, 0px)'], [180, `translate(${14 * vira}px, 0px)`], [400, 'translate(0px, 0px)']]);
      ctx.som('rangido');
    },
  });
  /** os itens apoiados no tampo desta mesinha (a folha e o pote) */
  function emCimaDaMesa(ctx) {
    const a = ctx.noMundo(-150, -148), b = ctx.noMundo(150, -148);
    return ctx.perto(320).filter(o => { const q = o.contexto().noMundo(0, 0); return q.x > a.x && q.x < b.x && Math.abs(q.y - a.y) < 30; });
  }
  const mesinhaAcao = {
    tocar(ctx) {
      if (!livre(ctx, 450)) return;
      const tampo = parte(ctx, 'tampo'), em1 = emCimaDaMesa(ctx);
      [0, 180].forEach(t => ctx.depois(t, () => {
        ctx.som('clique');
        animar(tampo, [[0, 'translate(0px, 0px)'], [40, 'translate(0px, 3px)'], [120, 'translate(0px, 0px)']]);
        // o que está em cima dá um pulinho logo depois do toc
        em1.forEach(o => { const el = o.contexto().el(); animar(el, [[0, 'translate(0px, 0px)'], [70, 'translate(0px, -6px)'], [150, 'translate(0px, 0px)']], { atraso: 40, composite: 'add' }); });
      }));
    },
  };
  const folhaAcao = qual => ({
    desenho: e => variante(`folha-${qual}-${!!(e && e.virada)}`, () => folhaDesenho(!!(e && e.virada), qual)),
    tocar(ctx) {
      if (!livre(ctx, 420)) return;
      ctx.som('pagina');
      animar(parte(ctx, 'folha'), [[0, 'scale(1, 1)'], [200, 'scale(0, 1)']], { easing: 'ease-in', fill: 'forwards' });
      ctx.depois(200, () => {
        ctx.estado.virada = !ctx.estado.virada;
        ctx.mudou();
        animar(parte(ctx, 'folha'), [[0, 'scale(0, 1)'], [200, 'scale(1, 1)']], { easing: 'ease-out' });
      });
    },
  });
  const poteAcao = {
    tocar(ctx) {
      if (!livre(ctx, 500)) return;
      [0, 1, 2, 3].forEach(k => {
        animar(parte(ctx, 'g' + k), [[0, 'translate(0px, 0px)'], [110, 'translate(0px, -12px)'], [240, 'translate(0px, 0px)']], { atraso: k * 60 });
        ctx.depois(k * 60, () => ctx.som('clique'));
      });
    },
  };

  // ---------------------------------------------------------------- caixa de brinquedos e armário: o que aparece dá para pegar
  function abrirCaixa(ctx) {
    if (!livre(ctx, 560)) return;
    ctx.estado.aberta = true;
    transicao(ctx, 'abre', 540);
    animar(parte(ctx, 'caixa'), [[0, 'scale(1, 1)'], [100, 'scale(1.02, .96)'], [180, 'scale(1, 1)']]);
    animar(parte(ctx, 'tampaF'), [[0, 'scale(1, 1)'], [100, 'scale(1, 1)'], [200, 'scale(1, 0)'], [540, 'scale(1, 0)']], { easing: 'ease-in', fill: 'forwards' });
    animar(parte(ctx, 'tampaA'), [[0, 'scale(1, 0)'], [200, 'scale(1, 0)'], [300, 'scale(1, 1.1)'], [350, 'scale(1, .97)'], [400, 'scale(1, 1)']], { easing: 'ease-out' });
    BRINQUEDOS.forEach((b, k) => animar(parte(ctx, 'b' + k), [[0, `translate(0px, ${BRINQ_DESCE}px)`], [300 + k * 30, `translate(0px, ${BRINQ_DESCE}px)`], [440 + k * 30, 'translate(0px, -4px)'], [500 + k * 30, 'translate(0px, 0px)']], { easing: 'ease-out' }));
    ctx.som('rangido');
  }
  function fecharCaixa(ctx) {
    if (ctx.estado.solta) { ctx.som('soltar'); return; }              // um brinquedo está fora: espera ele voltar
    if (!livre(ctx, 460)) return;
    transicao(ctx, 'fecha', 420, () => { ctx.estado.aberta = false; });
    BRINQUEDOS.forEach((b, k) => animar(parte(ctx, 'b' + k), [[0, 'translate(0px, 0px)'], [200, `translate(0px, ${BRINQ_DESCE}px)`], [420, `translate(0px, ${BRINQ_DESCE}px)`]], { easing: 'ease-in', fill: 'forwards' }));
    animar(parte(ctx, 'tampaA'), [[0, 'scale(1, 1)'], [200, 'scale(1, 1)'], [290, 'scale(1, 0)'], [420, 'scale(1, 0)']], { easing: 'ease-in', fill: 'forwards' });
    animar(parte(ctx, 'tampaF'), [[0, 'translate(0px, 0px) scale(1, 0)'], [290, 'translate(0px, 0px) scale(1, 0)'], [330, 'translate(0px, 0px) scale(1, 1)'], [370, 'translate(0px, -5px) scale(1, 1)'], [420, 'translate(0px, 0px) scale(1, 1)']]);
    ctx.depois(330, () => ctx.som('encaixar'));
  }
  const porta = (nome, de, ate, t0, t1, fim) => [[0, `scale(${de}, 1)`], [t0, `scale(${de}, 1)`], [t1, `scale(${ate}, 1)`], [fim, `scale(${ate}, 1)`]];
  function abrirArmario(ctx) {
    if (!livre(ctx, 360)) return;
    ctx.estado.aberto = true;
    transicao(ctx, 'abre', 340);
    // as portas fechadas giram nas dobradiças até ficar de lado; as abertas aparecem do lado de fora
    ['pf0', 'pf1'].forEach(nm => animar(parte(ctx, nm), porta(nm, 1, 0, 0, 150, 340), { easing: 'ease-in', fill: 'forwards' }));
    ['pa0', 'pa1'].forEach(nm => animar(parte(ctx, nm), porta(nm, 0, 1, 150, 300, 340), { easing: 'ease-out' }));
    ctx.som('rangido');
  }
  function fecharArmario(ctx) {
    if (ctx.estado.solta) { ctx.som('soltar'); return; }
    if (!livre(ctx, 360)) return;
    transicao(ctx, 'fecha', 320, () => { ctx.estado.aberto = false; });
    ['pa0', 'pa1'].forEach(nm => animar(parte(ctx, nm), porta(nm, 1, 0, 0, 150, 320), { easing: 'ease-in', fill: 'forwards' }));
    ['pf0', 'pf1'].forEach(nm => animar(parte(ctx, nm), porta(nm, 0, 1, 150, 300, 320), { easing: 'ease-out', fill: 'forwards' }));
    ctx.depois(300, () => ctx.som('encaixar'));
  }

  // ---------------------------------------------------------------- relógio, quadro do tempo
  function tocarRelogio(ctx) {
    if (!livre(ctx, 1450)) return;
    const e = ctx.estado, hora = e.hora || 8;
    const volta = { easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'forwards' };
    animar(parte(ctx, 'minuto'), [[0, 'rotate(0deg)'], [1200, 'rotate(360deg)']], volta);
    animar(parte(ctx, 'hora'), [[0, 'rotate(0deg)'], [1200, 'rotate(30deg)']], volta);
    for (let k = 0; k < 12; k++) ctx.depois(k * 100, () => { if (PC.som && PC.som.tique) PC.som.tique(k); });
    ctx.depois(1200, () => {
      e.hora = (hora % 12) + 1;
      ctx.mudou();                                          // (o desenho novo é igual ao fim da volta: sem pulo)
      animar(parte(ctx, 'relogio'), [[0, 'rotate(0deg)'], [50, 'rotate(2deg)'], [100, 'rotate(-2deg)'], [150, 'rotate(1deg)'], [200, 'rotate(0deg)']]);
      ctx.som('piu');
    });
  }
  function tocarQuadroTempo(ctx) {
    if (!livre(ctx, 1000)) return;
    const e = ctx.estado;
    ctx.som('figurinha');
    animar(parte(ctx, 'fig'), [[0, 'scale(1, 1)'], [150, 'scale(0, 1)']], { easing: 'ease-in', fill: 'forwards' });
    ctx.depois(150, () => {
      e.tempo = ((e.tempo || 0) + 1) % TEMPOS.length;
      ctx.mudou();
      animar(parte(ctx, 'fig'), [[0, 'scale(0, 1)'], [150, 'scale(1, 1)']], { easing: 'ease-out' });
      const qual = TEMPOS[e.tempo];
      ctx.depois(170, () => {
        if (qual === 'sol') { animar(parte(ctx, 'raios'), [[0, 'rotate(0deg)'], [250, 'rotate(30deg)'], [500, 'rotate(0deg)']]); ctx.som('piu'); }
        else if (qual === 'nuvem') { animar(parte(ctx, 'nuvem'), [[0, 'translate(0px, 0px)'], [150, 'translate(-8px, 0px)'], [350, 'translate(8px, 0px)'], [500, 'translate(0px, 0px)']]); ctx.som('pagina'); }
        else {
          // 3 gotinhas caem de dentro da nuvem e somem na beirada de baixo da figurinha (recortadas nela)
          const fx = efeito(ctx, `<clipPath id="esc-qt-chuva"><rect x="-56" y="-190" width="112" height="100" rx="10"/></clipPath><g clip-path="url(#esc-qt-chuva)">` +
            [-14, 14, 38].map(x => `<g data-gota="1"><path d="M${x} -120 c 5 7 8 11 8 15 a 8 8 0 0 1 -16 0 c 0 -4 3 -8 8 -15 Z" fill="${COR.azul}" stroke="${T}" stroke-width="3"/></g>`).join('') + '</g>', 800);
          if (fx) Array.from(fx.querySelectorAll('[data-gota]')).forEach((g, k) => animar(g, [[0, { transform: 'translate(0px, 0px)', opacity: 0 }], [80, { transform: 'translate(0px, 4px)', opacity: 1 }], [520, { transform: 'translate(0px, 60px)', opacity: 1 }]], { easing: 'ease-in', atraso: k * 90, fill: 'both' }));
          ctx.som('bolha');
        }
      });
    });
  }

  // ---------------------------------------------------------------- instrumentos
  function tocarChocalho(ctx) {
    if (!livre(ctx, 900)) return;
    const sobe = 'translate(0px, -10px)';
    animar(parte(ctx, 'choc'), [[0, 'translate(0px, 0px) rotate(0deg)'], [100, `${sobe} rotate(-15deg)`], [200, `${sobe} rotate(20deg)`], [300, `${sobe} rotate(-20deg)`],
      [400, `${sobe} rotate(20deg)`], [500, `${sobe} rotate(-20deg)`], [600, `${sobe} rotate(20deg)`], [700, `${sobe} rotate(0deg)`], [800, 'translate(0px, 2px) rotate(0deg)'], [900, 'translate(0px, 0px) rotate(0deg)']]);
    [100, 300, 500].forEach(t => ctx.depois(t, () => ctx.som('chocalho')));
    // as notas saem da cabeça (aos 200 ela está inclinada para a direita; aos 450, em pé)
    soltarNota(ctx, 26, -84, COR.coral, 200);
    soltarNota(ctx, 0, -92, COR.amarelo, 450);
  }
  function tocarTambor(ctx) {
    if (!livre(ctx, 900)) return;
    // cada baqueta levanta girando na ponta de fora e bate no couro (a direita aos 200, a esquerda aos 520)
    [[1, 0, 30], [0, 320, -30]].forEach(([k, t0, g]) => {
      animar(parte(ctx, 'bq' + k), [[0, 'rotate(0deg)'], [150, `rotate(${g}deg)`], [200, `rotate(${-g * .06}deg)`], [260, `rotate(${g * .12}deg)`], [330, 'rotate(0deg)']], { atraso: t0 });
      ctx.depois(t0 + 200, () => {
        ctx.som('tambor');
        animar(parte(ctx, 'couro'), [[0, { opacity: 0 }], [15, { opacity: 1 }], [80, { opacity: 1 }], [130, { opacity: 0 }]]);
        animar(parte(ctx, 'corpo'), [[0, 'scale(1, 1)'], [40, 'scale(1.03, .97)'], [120, 'scale(1, 1)']]);
      });
      soltarNota(ctx, k ? -8 : 8, -76, k ? COR.coral : COR.lilas, t0 + 200);
    });
  }
  /** a escala do xilofone: sobe de 1 a 5 e desce de volta */
  const ESCALA = [1, 2, 3, 4, 5, 4, 3, 2];
  function tocarXilofone(ctx) {
    if (!livre(ctx, 660)) return;
    const e = ctx.estado, k = e.nota != null ? (e.nota + 1) % ESCALA.length : 0, nt = ESCALA[k], pl = PLACAS[nt - 1];
    e.nota = k;
    const dx = pl.x + 9 - BAQ_X[0], topo = -16 - pl.h, alto = topo - 28 - BAQ_X[1], bate = topo - 7 - BAQ_X[1];
    animar(parte(ctx, 'baq'), [[0, 'translate(0px, 0px) rotate(0deg)'], [150, `translate(${dx}px, ${alto}px) rotate(24deg)`], [200, `translate(${dx}px, ${bate}px) rotate(18deg)`],
      [290, `translate(${dx}px, ${alto + 8}px) rotate(24deg)`], [450, `translate(${dx}px, ${alto + 8}px) rotate(24deg)`], [650, 'translate(0px, 0px) rotate(0deg)']]);
    ctx.depois(200, () => {
      if (PC.som && PC.som.xilofone) PC.som.xilofone(nt);
      animar(parte(ctx, 't' + (nt - 1)), [[0, 'translate(0px, 0px)'], [40, 'translate(0px, 4px)'], [140, 'translate(0px, 0px)']]);
      // o brilho branco só nessa tecla
      animar(efeito(ctx, `<rect x="${pl.x}" y="${topo}" width="18" height="${pl.h}" rx="5" fill="#FFFFFF"/>`, 300), [[0, { opacity: .6 }], [250, { opacity: 0 }]], { fill: 'forwards' });
    });
    soltarNota(ctx, pl.x + 9, topo - 10, pl.cor, 200, 100);
  }
  function tocarPrateleira(ctx) {
    if (!livre(ctx, 1500)) return;
    // um mini concerto: cada instrumento toca do jeito dele
    ctx.tocarOutro('chocalho');
    ctx.depois(700, () => ctx.tocarOutro('tambor'));
    ctx.depois(1300, () => ctx.tocarOutro('xilofone'));
  }

  // ---------------------------------------------------------------- a lista das ações
  const BRINQ_SOLTA = {};
  BRINQUEDOS.forEach(b => {
    // o dedo pega o brinquedo pela cabeça: (0,0) da parte = 60 acima da base dele
    BRINQ_SOLTA[b.nome] = { tipo: 'brinquedo', escala: 1.5, gancho: [b.x, BRINQ_Y - 60], desenho: () => em(0, 60, 1, b.arte()) };
  });
  const ACOES = {
    sino: { tocar: tocarSino },
    lousa: {
      desenho: e => { const lt = e && e.letra != null ? e.letra : 'A'; return variante(`lousa-${((e && e.desenho) || 0) % DESENHOS.length}-${passoLousa(e)}-${lt}`, () => lousa((e && e.desenho) || 0, passoLousa(e), lt)); },
      tocar: tocarLousa,
      // a caixinha de giz do armário solta na lousa faz o próximo passo (como um toque)
      recebe(ctx, nome) { if (nome !== 'giz') return false; tocarLousa(ctx); return true; },
    },
    cabideiro: {
      // (o dia de aula: e.vazio = as mochilas ainda nas costas da turma; e.pipoca = a da Pipoca já pendurada)
      desenho: e => { const so = (e && e.so) || []; return variante(`cabide-${e && e.vazio ? 1 : 0}${e && e.pipoca ? 1 : 0}-${so.join('')}`, () => cabideiro(!!(e && e.vazio), !!(e && e.pipoca), so)); },
      tocar(ctx) {
        if (!livre(ctx, 1500)) return;
        ctx.som('pegar');
        // as mochilas balançam em onda, da esquerda para a direita, cada uma no seu gancho
        ESC.TURMA.forEach((amigo, k) => parte(ctx, 'm' + k) && animar(parte(ctx, 'm' + k), [[0, 'rotate(0deg)'], [225, 'rotate(8deg)'], [450, 'rotate(-5deg)'], [675, 'rotate(3deg)'], [900, 'rotate(0deg)']], { atraso: k * 90 }));
      },
    },
    relogioSala: {
      desenho: e => variante('relogio-' + ((e && e.hora) || 8), () => relogio((e && e.hora) || 8)),
      tocar: tocarRelogio,
    },
    estanteBaixa: {
      tocar(ctx) {
        if (!livre(ctx, 1500)) return;
        ctx.som('clique');
        animar(parte(ctx, 'terra'), [[0, 'translateX(0px)'], [1200, 'translateX(152px)']], { easing: 'cubic-bezier(.25, .6, .35, 1)' });
        animar(parte(ctx, 'urso'), [[0, 'translate(0px, 0px)'], [120, 'translate(0px, -6px)'], [250, 'translate(0px, 0px)']], { atraso: 1250, easing: 'ease-out' });
      },
    },
    tapeteRoda: {
      tocar(ctx) {
        if (!livre(ctx, 1000)) return;
        // o ensaio da chamada: cada símbolo acende e toca a sua nota, um depois do outro
        ESC.TURMA.forEach((amigo, k) => {
          animar(parte(ctx, 's' + k), [[0, 'scale(1)'], [125, 'scale(1.2)'], [250, 'scale(1)']], { atraso: k * 140 });
          animar(parte(ctx, 'l' + k), [[0, { opacity: 0 }], [100, { opacity: .8 }], [250, { opacity: 0 }]], { atraso: k * 140 });
          ctx.depois(k * 140, () => { if (PC.som && PC.som.xilofone) PC.som.xilofone(k + 1); });
        });
      },
    },
    almofada1: almofadaAcao(COR.amarelo),
    almofada2: almofadaAcao(COR.rosa),
    almofada3: almofadaAcao(COR.azulCl),
    mesinha1: mesinhaAcao, mesinha2: mesinhaAcao,
    folhaDesenho1: folhaAcao('sol'), folhaDesenho2: folhaAcao('casinha'),
    poteGiz1: poteAcao, poteGiz2: poteAcao,
    mural: {
      tocar(ctx) {
        if (!livre(ctx, 1150)) return;
        ctx.som('pagina');
        [0, 1, 2, 3, 4].forEach(k => animar(parte(ctx, 'p' + k), [[0, 'rotate(0deg)'], [175, 'rotate(7deg)'], [350, 'rotate(-7deg)'], [525, 'rotate(3deg)'], [700, 'rotate(0deg)']], { atraso: k * 80 }));
      },
    },
    caixaBrinquedos: {
      desenho: e => {
        const ab = !!(e && e.aberta), meioT = noMeio(e, 'abre') || noMeio(e, 'fecha'), fora = (e && e.solta) || '';
        return variante(`caixa-${ab}-${meioT}-${fora}`, () => caixaBrinquedos(ab, meioT, fora));
      },
      solta: BRINQ_SOLTA,
      tocar: ctx => (ctx.estado.aberta ? fecharCaixa(ctx) : abrirCaixa(ctx)),
    },
    armarioMateriais: {
      desenho: e => {
        const ab = !!(e && e.aberto), meioT = noMeio(e, 'abre') || noMeio(e, 'fecha'), fora = (e && e.solta) || '';
        return variante(`armario-${ab}-${meioT}-${fora}`, () => armario(ab, meioT, fora));
      },
      solta: {
        // o pincel (o cavalete recebe) e a caixinha de giz (a lousa recebe): o dedo pega pelo meio
        // solto em cima da Pipoca (em pé, perto do cavalete livre), ela vai pintar com ele; senão volta para o armário
        pincel: { escala: 1.4, gancho: [ARM.PINCEL[0], ARM.PINCEL[1]], desenho: () => em(-14, 55, 1, pincelArte()),
          naPipoca(ctx, cena) { pintarComPipoca(ctx, cena); return true; } },
        giz: { escala: 1.4, gancho: [ARM.GIZ[0], ARM.GIZ[1]], desenho: () => em(0, 0, 1, caixaGizArte()) },
      },
      tocar: ctx => (ctx.estado.aberto ? fecharArmario(ctx) : abrirArmario(ctx)),
    },
    cavalete: {
      desenho: e => variante(`cavalete-${((e && e.pintura) || 0) % PINTURAS.length}-${passoCav(e)}`, () => cavalete((e && e.pintura) || 0, passoCav(e))),
      tocar: tocarCavalete,
      // o pincel do armário solto no cavalete faz o próximo passo
      recebe(ctx, nome) { if (nome !== 'pincel') return false; tocarCavalete(ctx); return true; },
    },
    quadroTempo: {
      desenho: e => variante('tempo-' + ((e && e.tempo) || 0) + '-' + ((e && e.dias) || 0), () => quadroTempo((e && e.tempo) || 0, (e && e.dias) || 0)),
      tocar: tocarQuadroTempo,
    },
    prateleiraInstrumentos: { tocar: tocarPrateleira },
    chocalho: { tocar: tocarChocalho },
    tambor: { tocar: tocarTambor },
    xilofone: { tocar: tocarXilofone },
  };

  // ================================================================ os itens (no mundo) e os tampos
  /** Monta a lista dos itens da sala (uma vez, na hora de exportar). x, y = o (0,0) do desenho no mundo. */
  function itens(L) {
    const { x0, piso } = L, parede = piso - 24, X = d => x0 + d;
    const MESAS = [[X(1435), COR.amarelo, COR.azul, COR.rosa, COR.verde], [X(1845), COR.verde, COR.coral, COR.azul, COR.laranja]];
    const lista = [
      { id: 'tapeteRoda', nome: 'tapete', tipo: 'tapete', preso: true, x: X(960), y: piso + 2, desenho: tapeteRoda },
      { id: 'sino', nome: 'sino', tipo: 'solto', preso: true, x: X(160), y: piso - 300, desenho: sino },
      { id: 'quadroTempo', nome: 'calendário', tipo: 'solto', preso: true, x: X(640), y: piso - 400, desenho: () => quadroTempo(0) },
      { id: 'cabideiro', nome: 'cabide', tipo: 'solto', preso: true, x: X(510), y: piso - 300, desenho: cabideiro },
      { id: 'estanteBaixa', nome: 'estante', tipo: 'chao', preso: true, x: X(850), y: parede, desenho: estanteBaixa },
      { id: 'caixaBrinquedos', nome: 'caixa de brinquedos', tipo: 'chao', preso: true, x: X(1100), y: parede + 2, k: .85, desenho: () => caixaBrinquedos() },
      { id: 'prateleiraInstrumentos', nome: 'prateleira', tipo: 'solto', preso: true, x: X(1100), y: piso - 190, desenho: prateleiraInstrumentos },
      { id: 'chocalho', nome: 'chocalho', tipo: 'apoia', x: X(1012), y: piso - 256, desenho: chocalho },
      { id: 'tambor', nome: 'tambor', tipo: 'apoia', x: X(1078), y: piso - 256, desenho: tambor },
      { id: 'xilofone', nome: 'xilofone', tipo: 'apoia', x: X(1160), y: piso - 256, desenho: xilofone },
      { id: 'almofada1', nome: 'almofada', tipo: 'chao', x: X(730), y: piso + 8, desenho: () => almofada(COR.amarelo) },
      { id: 'almofada2', nome: 'almofada', tipo: 'chao', x: X(1195), y: piso + 10, desenho: () => almofada(COR.rosa) },
      { id: 'almofada3', nome: 'almofada', tipo: 'chao', x: X(965), y: piso + 24, k: .85, desenho: () => almofada(COR.azulCl) },
      // o relógio desce um pouco, para ficar embaixo do fio das bandeirinhas (o varal tem um vão na frente dele)
      { id: 'relogioSala', nome: 'relógio', tipo: 'solto', preso: true, x: X(RELOGIO_X), y: piso - 660, desenho: () => relogio() },
      { id: 'lousa', nome: 'lousa', tipo: 'solto', preso: true, x: X(1640), y: piso - 270, desenho: () => lousa() },
    ];
    // as duas mesinhas, cada uma com duas cadeirinhas (atrás da mesa) e a folha e o pote de giz em cima
    MESAS.forEach(([x, , , c1, c2], k) => {
      ACOES['cadeirinha' + (k * 2 + 1)] = cadeirinhaAcao(c1, -1);
      ACOES['cadeirinha' + (k * 2 + 2)] = cadeirinhaAcao(c2, 1);
      lista.push({ id: 'cadeirinha' + (k * 2 + 1), nome: 'cadeirinha', tipo: 'chao', x: x - 150, y: piso - 6, desenho: () => cadeirinha(c1, -1) },
        { id: 'cadeirinha' + (k * 2 + 2), nome: 'cadeirinha', tipo: 'chao', x: x + 150, y: piso - 6, desenho: () => cadeirinha(c2, 1) });
    });
    MESAS.forEach(([x, tampo, pernas], k) => {
      lista.push({ id: 'mesinha' + (k + 1), nome: 'mesinha', tipo: 'chao', preso: true, x, y: piso, desenho: () => mesinha(tampo, pernas) },
        { id: 'folhaDesenho' + (k + 1), nome: 'desenho', tipo: 'apoia', x: x - 50, y: piso - 148, desenho: () => folhaDesenho(false, k ? 'casinha' : 'sol') },
        { id: 'poteGiz' + (k + 1), nome: 'giz de cera', tipo: 'apoia', x: x + 70, y: piso - 148, desenho: poteGiz });
    });
    lista.push(
      { id: 'mural', nome: 'mural', tipo: 'solto', preso: true, x: X(2210), y: piso - 470, desenho: () => mural() },
      { id: 'cavalete', nome: 'cavalete', tipo: 'chao', preso: true, x: X(2150), y: piso - 10, desenho: () => cavalete() },
      { id: 'armarioMateriais', nome: 'armário', tipo: 'chao', preso: true, x: X(2425), y: parede, desenho: () => armario() },
    );
    return lista;
  }
  const APOIOS = {
    mesinha1: [[-140, 140, -148]], mesinha2: [[-140, 140, -148]],
    prateleiraInstrumentos: [[-116, 116, -66]],
    estanteBaixa: [[-122, 122, -204]],
    cavalete: [[-104 * CAV_K, 104 * CAV_K, BANDEJA]],
  };

  ESC.partes.sala = {
    fundo, objetos,
    itens: itens(ESC.L.sala),
    acoes: ACOES,
    apoios: APOIOS,
    catalogo: {
      mochila: () => mochila(COR.coral, COR.amarelo), cabideiro, sino, janela, quadroTempo: () => quadroTempo(0), estanteBaixa, tapeteRoda,
      almofada: () => almofada(COR.amarelo), lousa: () => lousa(), relogio: () => relogio(), mesinha, cadeirinha: () => cadeirinha(COR.rosa), folhaDesenho: () => folhaDesenho(), poteGiz,
      mural: () => mural(), armario: () => armario(), caixaBrinquedos: () => caixaBrinquedos(), cavalete: () => cavalete(), prateleiraInstrumentos, chocalho, tambor, xilofone,
    },
  };
  ESC.janela = janela;
  // para o dia de aula (js/escola/aula.js): a mochila de cada um, os ganchos, a cena de pintura e a lousa
  ESC.mochila = cor => mochila(cor, BOLSO[cor] || COR.amarelo);
  ESC.SALA = {
    /** onde fica cada gancho (o ponto em que a alça encaixa), no desenho do cabideiro: na ordem de ESC.TURMA */
    ganchos: ESC.TURMA.map((t, k) => ({ id: t.id, x: -CABIDE_W / 2 + 55 + k * CABIDE_PASSO + 6, y: -6 })),
    pintarComPipoca,
    PINCEL_CASA, CAV_K, CAV_Y, VERDE_T, TINTAS,
    /** a pintura pronta da vez (a flor = 0), do jeito que fica na folha do cavalete: para levar ao mural e à geladeira */
    pinturaPronta: (d = 0) => `<g transform="translate(0 ${CAV_Y}) scale(${CAV_K})">${PINTURAS[d].map(Q => Q.tracos.map(t => tracoTinta(t, Q.cor, Q.larg)).join('')).join('')}</g>`,
    lousaArea: { w: 780, h: 360 },
  };
})();
