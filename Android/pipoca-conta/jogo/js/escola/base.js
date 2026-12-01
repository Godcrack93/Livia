/* Escola da Pipoca — o prédio inteiro de lado, como a Casa da Pipoca, e o LUGAR que a tela do brincar livre abre
   (telas/casa.js com { lugar: 'escola' }; PC.lugares.escola). Usa os ajudantes de desenho de js/casa/base.js
   (CASA.r/c/e/p/l/f/fr/fe/brilho/sombra/tom/em), com o mesmo contorno, e o mesmo carro da família (CASA.carro).

   O mundo vai de x = 0 a ESCOLA.W, e de y = 0 a ESCOLA.H. A escola é TÉRREA: dentro e fora os pés pisam em
   y = ESCOLA.CHAO. A faixa do chão (a "fundura" onde os personagens andam) vai de CHAO - 40 a CHAO + 40.
   Da esquerda para a direita (o dia de aula anda nessa ordem: ESCOLA.md): rua com a vaga do carro | calçada, portão e
   banco | sala | banheirinho | refeitório | pátio e parquinho | hortinha.

   Cada parte mora em ESCOLA.partes.<nome> = { fundo(L), objetos(L), catalogo: { objeto: () => svg } }.
   Cada objeto é uma função própria, desenhada em volta de (0,0) = o meio do pé no chão (nos objetos de parede, o meio
   da beirada de baixo), para virar coisa tocável/arrastável depois. Tudo em coordenadas do MUNDO, sem filtros.
   Por enquanto os objetos fazem parte do cenário (imagem parada); a etapa seguinte os transforma em itens tocáveis. */
(function () {
  'use strict';
  const { T, r, c, e, p, l, f, fr, fe, brilho, tom, em, n, sombra } = CASA;
  const ESC = window.ESCOLA = { T, partes: {} };

  // ---------------------------------------------------------------- medidas
  ESC.W = 11600; ESC.H = 2100;
  ESC.CHAO = 1880;            // onde os pés pisam (dentro e fora, sem degrau: escola de criança pequena)
  ESC.BEIRAL = 1000;          // a borda do telhado
  ESC.FORRO = 1040;           // o teto dos cômodos, por dentro (pé-direito de 840)
  ESC.PORTA = 520;            // altura dos vãos de porta (a Capi tem uns 420, as crianças uns 300)
  ESC.P0 = 1700; ESC.P1 = 6520;              // faces de fora das paredes de fora
  ESC.CARRO = { x: 520 };                    // o carro parado na vaga (meio do carro, rodas no chão)
  ESC.PORTAO = { x: 1210 };                  // o meio do portão
  // paredes (x = face esquerda, w = espessura); todas têm um vão de porta no térreo. A placa diz o que tem do outro lado.
  ESC.MUROS = [
    { x: 1700, w: 60, fora: true, placa: 'estrela' },     // a porta da escola
    { x: 4300, w: 40, placa: 'gota' },                    // sala -> banheirinho (lavar as mãos antes do lanche)
    { x: 5060, w: 40, placa: 'maca' },                    // banheirinho -> refeitório
    { x: 6460, w: 60, fora: true, placa: 'sol' },         // refeitório -> pátio
  ];
  const piso = ESC.CHAO, topo = ESC.FORRO;
  ESC.L = {
    entrada: { x0: 0, x1: 1700, topo: 0, piso },
    sala: { x0: 1760, x1: 4300, topo, piso },
    banheiro: { x0: 4340, x1: 5060, topo, piso },
    refeitorio: { x0: 5100, x1: 6460, topo, piso },
    patio: { x0: 6520, x1: ESC.W, topo: 0, piso },
  };
  // cores da escola (bem diferentes da casa: nada de bege e telha de barro)
  ESC.COR = {
    azul: '#4D9DE0', azulEsc: '#2F78C4', azulCl: '#BFE3FF', ceu: '#9AD7FF',
    amarelo: '#FFD23F', amareloEsc: '#F2B21B', amareloCl: '#FFE88A',
    coral: '#FF7A6B', rosa: '#FF8FC2', lilas: '#B48CFF', lilasCl: '#E3D6FF',
    verde: '#7CD36B', verdeEsc: '#4FAE45', laranja: '#FF9F43', turquesa: '#2EC4B6',
    branco: '#FFFFFF', creme: '#FFF8EA', mad: '#E0A574', madEsc: '#B9773F', cinza: '#D9D4E6',
  };
  const COR = ESC.COR;
  ESC.ARCO = [COR.coral, COR.laranja, COR.amarelo, COR.verde, COR.azul, COR.lilas];   // o "arco-íris" da escola
  /* A turma desta sala e o símbolo de cada um (a criança ainda não lê: o símbolo marca o que é de quem — o gancho da
     mochila, o copinho da escova, a lancheira). A cor é a da mochila. A Pipoca é a última (o símbolo dela: uma pipoca).
     Os outros amigos (Jaci, Gui, Juca, Pulo) entram depois, com os símbolos que sobrarem (coração, flor...). */
  ESC.TURMA_TODA = [
    { id: 'bolota', nome: 'Bolota', simbolo: 'estrela', cor: COR.coral },
    { id: 'kiko', nome: 'Kiko', simbolo: 'circulo', cor: COR.azul },
    { id: 'tuca', nome: 'Tuca', simbolo: 'triangulo', cor: COR.verde },
    { id: 'lele', nome: 'Lelê', simbolo: 'quadrado', cor: COR.laranja, ainda: true },
    { id: 'jaci', nome: 'Jaci', simbolo: 'lua', cor: COR.rosa, ainda: true },
    { id: 'pipoca', nome: 'Pipoca', simbolo: 'pipoca', cor: COR.lilas },
  ];
  /* A turma de hoje: quem já existe (ainda: true = ainda não tem boneco; as coisas dela ficam guardadas — o gancho, o
     copinho, a lancheira, o banquinho, a fatia do tapete — até ela chegar à escola). */
  ESC.TURMA = ESC.TURMA_TODA.filter(t => !t.ainda);

  /** texto em letra de forma, com contorno por fora */
  ESC.texto = (x, y, txt, tam, cor, sw = 0, extra = '') => `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${tam}" fill="${cor}"` +
    (sw ? ` stroke="${T}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke"` : '') + `${extra}>${txt}</text>`;
  /** ícones simples (placas das portas, etiquetas): (0,0) no meio, uns 60 de largura */
  ESC.icone = function (qual, k = 1) {
    const g = {
      estrela: () => p(estrela(0, 0, 30, 13, 5), COR.amarelo, 4),
      maca: () => p('M0 -16 C -14 -28 -34 -20 -32 2 C -30 24 -14 34 0 26 C 14 34 30 24 32 2 C 34 -20 14 -28 0 -16 Z', COR.coral, 4) +
        l('M0 -16 Q 2 -26 8 -32', T, 4) + p('M4 -24 Q 18 -38 26 -26 Q 14 -18 4 -24 Z', COR.verde, 3) + brilho(-16, -6, 6, 10, 20, .5),
      gota: () => p('M0 -32 C 14 -12 26 0 26 12 C 26 28 14 34 0 34 C -14 34 -26 28 -26 12 C -26 0 -14 -12 0 -32 Z', COR.azul, 4) + brilho(-10, 10, 5, 10, 15, .55),
      sol: () => c(0, 0, 18, COR.amarelo, 4) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return l(`M${n(Math.cos(a) * 25)} ${n(Math.sin(a) * 25)} L ${n(Math.cos(a) * 33)} ${n(Math.sin(a) * 33)}`, T, 5); }).join(''),
      coracao: () => p('M0 26 C -30 4 -30 -22 -12 -22 C -4 -22 0 -14 0 -10 C 0 -14 4 -22 12 -22 C 30 -22 30 4 0 26 Z', COR.rosa, 4),
      circulo: () => c(0, 0, 22, COR.azul, 4),
      triangulo: () => p('M0 -24 L 24 18 L -24 18 Z', COR.verde, 4),
      quadrado: () => r(-20, -20, 40, 40, COR.laranja, 6, 4),
      lua: () => p('M8 -26 A 26 26 0 1 0 22 14 A 20 20 0 1 1 8 -26 Z', COR.lilas, 4),
      // o símbolo da Pipoca: uma pipoca estourada (três bolinhas de nuvem com o miolo amarelinho)
      pipoca: () => c(-12, 6, 15, '#FFF8E6', 4) + c(12, 6, 15, '#FFF8E6', 4) + c(0, -10, 17, '#FFF8E6', 4) + c(-3, -2, 5, COR.amarelo, 0) + c(9, 6, 4, COR.amareloCl, 0),
      flor: () => [0, 1, 2, 3, 4].map(i => { const a = i * Math.PI * 2 / 5 - Math.PI / 2; return c(Math.cos(a) * 14, Math.sin(a) * 14, 11, COR.rosa, 3.5); }).join('') + c(0, 0, 9, COR.amarelo, 3.5),
    };
    return em(0, 0, k, (g[qual] || g.estrela)());
  };
  function estrela(cx, cy, R, rr, pontas) {
    let d = '';
    for (let i = 0; i < pontas * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / pontas, raio = i % 2 ? rr : R;
      d += (i ? ' L ' : 'M') + n(cx + Math.cos(a) * raio) + ' ' + n(cy + Math.sin(a) * raio);
    }
    return d + ' Z';
  }
  ESC.estrela = estrela;

  // ---------------------------------------------------------------- céu, morros e o chão de fora
  function ceu() {
    const W = ESC.W, H = ESC.H, Y = ESC.CHAO;
    let s = `<defs><linearGradient id="escCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC8FF"/><stop offset=".8" stop-color="#D6F1FF"/></linearGradient></defs>` +
      `<rect x="-20" y="-20" width="${W + 40}" height="${Y + 40}" fill="url(#escCeu)"/>`;
    let morros = `M-60 ${Y - 60}`;
    for (let x = -60; x < W + 600; x += 1400) morros += ` Q ${x + 700} ${Y - 420 - (x % 3) * 40} ${x + 1400} ${Y - 140}`;
    s += f(morros + ` V ${Y} H -60 Z`, '#A8DDB5');
    let morros2 = `M-60 ${Y - 40}`;
    for (let x = 400; x < W + 900; x += 1100) morros2 += ` Q ${x - 550} ${Y - 260} ${x} ${Y - 70}`;
    s += f(morros2 + ` V ${Y} H -60 Z`, '#93D3A2');
    const nuvem = (x, y, k) => em(x, y, k, p('M-90 20 Q -110 -20 -60 -26 Q -50 -70 0 -62 Q 40 -90 74 -50 Q 120 -54 112 -8 Q 130 20 96 26 Z', '#fff', 5) + f('M-80 18 Q 0 30 96 22 Q 60 34 -60 32 Z', '#D6ECFA'));
    s += nuvem(300, 380, 1.2) + nuvem(1300, 220, .9) + nuvem(2800, 300, 1.1) + nuvem(4400, 180, .8) + nuvem(6000, 330, 1.2) +
      nuvem(7600, 200, 1) + nuvem(8900, 420, 1.3) + nuvem(10100, 250, .9);
    // sol de criança no alto do pátio
    s += em(8300, 560, 1, solzinho());
    return s;
  }
  function solzinho() {
    let d = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, L = k % 2 ? 150 : 176, w = .15, R = 100;
      d += `M${n(Math.cos(a - w) * R)} ${n(Math.sin(a - w) * R)} L ${n(Math.cos(a) * L)} ${n(Math.sin(a) * L)} L ${n(Math.cos(a + w) * R)} ${n(Math.sin(a + w) * R)} Z `;
    }
    return `<circle r="140" fill="#FFF3B0" opacity=".5"/><path d="${d}" fill="#FFC93C" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
      c(0, 0, 106, COR.amarelo, 7) + fe(0, 10, 90, 84, '#FFE27A') + l('M-44 -10 q 14 -16 28 0 M16 -10 q 14 -16 28 0', T, 7) +
      fe(-54, 22, 17, 10, '#FF9F7A', .7) + fe(54, 22, 17, 10, '#FF9F7A', .7) + p('M-22 22 Q 0 50 22 22 Q 0 32 -22 22 Z', COR.coral, 6);
  }
  /** o chão de fora: rua, meio-fio, calçada (até o prédio) e, depois do prédio, o gramado do pátio; embaixo, a terra */
  function chaoDeFora() {
    const Y = ESC.CHAO, W = ESC.W, H = ESC.H, ch = Y - 40;
    let s = '';
    // gramado embaixo de tudo (o corte do terreno)
    s += fr(-20, Y + 40, W + 40, H - Y, '#79C95B') + fr(-20, Y + 70, W + 40, H - Y, '#6CBB50');
    for (let x = 20; x < W; x += 97) s += l(`M${x} ${Y + 100 + (x % 3) * 22} q 5 -14 10 0 q 5 -18 10 0`, '#4FA23A', 4);
    // a rua (asfalto), com a faixa amarela tracejada e a vaga
    s += fr(-20, ch, 1000, 80, '#77728C') + fr(-20, ch, 1000, 12, '#8B86A0');
    for (let x = 30; x < 980; x += 150) s += p(`M${x} ${Y + 24} l 80 0 l -6 8 l -80 0 Z`, '#FFE27A', 0);
    // a vaga: linhas brancas inclinadas (vistas em perspectiva)
    [ESC.CARRO.x - 420, ESC.CARRO.x + 420].forEach(x => { s += p(`M${x - 6} ${ch + 2} l 12 0 l 16 76 l -12 0 Z`, '#fff', 0); });
    // meio-fio e calçada de pedrinhas
    s += r(980, ch - 6, 40, 86, COR.cinza, 6, 5);
    s += fr(1020, ch, ESC.P0 - 1020, 80, '#F0E6D4');
    for (let y = ch + 6, i = 0; y < Y + 40; y += 24, i++) for (let x = 1030 + (i % 2) * 30; x < ESC.P0 - 10; x += 60) s += fr(x, y, 52, 18, i % 2 ? '#E6D9C2' : '#F7EEDF', 6);
    s += l(`M1020 ${ch} H ${ESC.P0}`, T, 5);
    // o gramado do pátio (a faixa onde se anda)
    s += fr(ESC.P1, ch, W - ESC.P1 + 20, 80, '#8EDB6E') + fr(ESC.P1, ch, W - ESC.P1 + 20, 14, '#A8E68A');
    for (let x = ESC.P1 + 30; x < W; x += 64) s += l(`M${x} ${Y + 20 + (x % 5) * 3} q 4 -12 8 0 q 4 -14 8 0`, '#5FB848', 3.5);
    s += l(`M${ESC.P1} ${ch} H ${W + 20}`, T, 5);
    // a linha do chão (onde o terreno é cortado)
    s += l(`M-20 ${Y + 40} H ${W + 20}`, T, 6);
    return s;
  }

  // ---------------------------------------------------------------- a entrada (rua, calçada, portão, banco)
  function entrada() {
    const Y = ESC.CHAO;
    let s = '';
    // placa de "crianças" na rua e o poste de luz
    s += em(120, Y - 30, 1, placaCriancas()) + em(930, Y - 30, 1, posteDeLuz());
    // grade da escola (no fundo da calçada), do meio-fio até o prédio, com o portão aberto
    s += gradeFundo(1060, ESC.P0 - 10, Y - 40);
    s += em(ESC.PORTAO.x, Y - 8, 1, portao());
    s += em(1570, Y - 26, .85, banco()) + em(1652, Y - 30, .7, vasoDeFlor(COR.rosa));
    return s;
  }
  /** Grade baixa no fundo da calçada (de ripinhas coloridas), desenhada atrás de tudo. */
  function gradeFundo(xa, xb, base) {
    let s = r(xa, base - 150, xb - xa, 16, COR.branco, 8, 5) + r(xa, base - 60, xb - xa, 14, COR.branco, 7, 4);
    let i = 0;
    for (let x = xa + 16; x < xb - 20; x += 46, i++) {
      if (Math.abs(x - ESC.PORTAO.x) < 150) continue;           // o vão do portão
      s += p(`M${x} ${base} V ${base - 170} L ${x + 15} ${base - 192} L ${x + 30} ${base - 170} V ${base} Z`, ESC.ARCO[i % 6], 4);
    }
    return s;
  }
  /** O portão da escola: dois pilares coloridos, o arco com a placa ESCOLA e as duas folhas abertas (encostadas na
      grade). (0,0) = o meio do vão, no chão. Vão de 240: passa a Capi com folga. */
  function portao() {
    const PIL = '#FF9F43';
    let s = '';
    // as folhas abertas (para trás, contra a grade), em grade de ferro azul
    const folha = (x0, dir) => {
      const xa = dir > 0 ? x0 : x0 - 120, quadro = `M${xa} -200 H ${xa + 120} V -14 H ${xa} Z`;
      let g = l(quadro, T, 16) + l(quadro, COR.azulEsc, 8) + l(`M${xa} -107 H ${xa + 120}`, COR.azulEsc, 6);
      for (let k = 1; k < 5; k++) g += l(`M${xa + k * 24} -200 V -14`, COR.azulEsc, 6);
      return g;
    };
    s += folha(-150, -1) + folha(150, 1);
    // pilares
    [-150, 150].forEach(x => {
      s += sombra(x, 2, 60, 8) + r(x - 34, -440, 68, 440, PIL, 10, 6) + fr(x - 22, -430, 12, 420, '#fff', 6, .3) +
        [0, 1, 2, 3].map(k => fr(x - 30, -380 + k * 96, 60, 6, tom(PIL, -.15), 2, .8)).join('') +
        r(x - 46, -470, 92, 36, COR.amarelo, 12, 6) + c(x, -486, 20, COR.coral, 5);
    });
    // o arco por cima do vão
    s += l('M-150 -470 Q 0 -600 150 -470', T, 28) + l('M-150 -470 Q 0 -600 150 -470', COR.azul, 16);
    // a placa ESCOLA (cada letra de uma cor)
    const W = 460, H = 130, y0 = -680;
    s += r(-W / 2, y0, W, H, COR.branco, 30, 7) + r(-W / 2 + 12, y0 + 12, W - 24, H - 24, 'none', 22, 4).replace(`stroke="${T}"`, `stroke="${COR.azulCl}"`);
    s += l(`M-120 ${y0 + H} L -110 -560 M120 ${y0 + H} L 110 -560`, T, 8);
    const letras = 'ESCOLA', cores = [COR.coral, COR.laranja, COR.amareloEsc, COR.verdeEsc, COR.azul, COR.lilas];
    [...letras].forEach((ch, i) => { s += ESC.texto(-175 + i * 70, y0 + 98, ch, 88, cores[i], 9); });
    s += em(-W / 2 - 4, y0 + 8, .6, ESC.icone('estrela')) + em(W / 2 + 4, y0 + 8, .6, ESC.icone('estrela'));
    return s;
  }
  /** Banco de esperar (de ripas coloridas). (0,0) no chão, no meio. */
  function banco() {
    let s = sombra(0, 2, 150, 9);
    s += l('M-110 0 V -70 M110 0 V -70 M-100 -80 L -110 -180 M100 -80 L 110 -180', T, 16) + l('M-110 0 V -70 M110 0 V -70 M-100 -80 L -110 -180 M100 -80 L 110 -180', COR.azulEsc, 8);
    s += r(-150, -96, 300, 24, COR.coral, 10, 5) + r(-150, -80, 300, 20, tom(COR.coral, -.12), 8, 4);
    s += r(-140, -196, 280, 30, COR.amarelo, 12, 5) + r(-140, -150, 280, 30, COR.verde, 12, 5);
    s += brilho(-60, -186, 50, 5, 0, .5) + brilho(-60, -140, 50, 5, 0, .4);
    return s;
  }
  /** vaso de flor (tijolinho) */
  function vasoDeFlor(cor) {
    let s = sombra(0, 2, 50, 6) + p('M-44 -70 L 44 -70 L 34 0 L -34 0 Z', '#E8846A', 5) + r(-50, -84, 100, 22, '#F29C80', 8, 5);
    s += l('M-10 -84 Q -20 -130 -36 -150 M0 -84 V -170 M12 -84 Q 24 -120 40 -140', COR.verdeEsc, 6);
    [[-36, -152], [0, -176], [40, -142]].forEach(([x, y]) => {
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; s += c(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 10, cor, 3.5); }
      s += c(x, y, 8, COR.amarelo, 3);
    });
    s += p('M-24 -100 Q -50 -112 -56 -96 Q -40 -88 -24 -100 Z', COR.verde, 4) + p('M24 -110 Q 50 -124 58 -106 Q 40 -98 24 -110 Z', COR.verde, 4);
    return s;
  }
  function placaCriancas() {
    let s = r(-8, -360, 16, 360, '#8D86A3', 4, 4);
    s += em(0, -420, 1, p('M0 -90 L 90 0 L 0 90 L -90 0 Z', COR.amarelo, 7) + p('M0 -74 L 74 0 L 0 74 L -74 0 Z', 'none', 3) +
      // duas criancinhas de mão dada (silhueta)
      c(-20, -30, 11, T, 0) + c(22, -26, 10, T, 0) + p('M-30 -14 L -10 -14 L -6 30 L -14 30 L -20 6 L -26 30 L -34 30 Z', T, 0) +
      p('M12 -12 L 32 -12 L 34 30 L 26 30 L 22 8 L 18 30 L 10 30 Z', T, 0) + l('M-8 -6 L 14 -6', T, 6));
    return s;
  }
  function posteDeLuz() {
    return r(-10, -640, 20, 640, '#8D86A3', 6, 5) + l('M0 -630 Q 0 -690 -70 -690', T, 16) + l('M0 -630 Q 0 -690 -70 -690', '#8D86A3', 8) +
      p('M-110 -700 L -30 -700 L -46 -662 L -94 -662 Z', '#6E6888', 5) + fe(-70, -654, 30, 10, '#FFF3B0') + r(-20, -60, 40, 60, '#6E6888', 8, 5);
  }
  // ---------------------------------------------------------------- o prédio: telhado, forro, paredes, marquises
  /** Telhado baixinho de quatro águas, de telha azul, com a faixa do beiral de bolinhas coloridas e um frontão no meio
      com o sol. Cada fileira de telhas é UM caminho só. */
  function telhado() {
    const x0 = ESC.P0 - 140, x1 = ESC.P1 + 140, beiral = ESC.BEIRAL;
    const sobe = 300, corre = sobe / Math.tan(28 * Math.PI / 180), top = beiral - sobe;
    const ra = x0 + corre, rb = x1 - corre;
    const BASE = COR.azul, ESCURO = COR.azulEsc, CLARO = '#7DB9F0';
    const d = `M${n(x0)} ${beiral} L ${n(ra)} ${top} L ${n(rb)} ${top} L ${n(x1)} ${beiral} Z`;
    let s = `<clipPath id="esc-telhado"><path d="${d}"/></clipPath><path d="${d}" fill="${BASE}"/>`;
    let g = f(`M${n(x0)} ${beiral} L ${n(ra)} ${top} L ${n(ra + 50)} ${top} L ${n(x0 + 170)} ${beiral} Z`, ESCURO) +
      f(`M${n(x1)} ${beiral} L ${n(rb)} ${top} L ${n(rb - 50)} ${top} L ${n(x1 - 170)} ${beiral} Z`, ESCURO);
    const fileira = 50, larg = 60;
    let k = 0;
    for (let y = beiral - 10; y > top - fileira; y -= fileira, k++) {
      const xa = x0 - 80 + (k % 2) * larg / 2;
      let barrigas = `M${n(xa)} ${n(y)}`, luz = '';
      for (let x = xa; x < x1 + 80; x += larg) { barrigas += ` q ${larg / 2} ${n(fileira * .42)} ${larg} 0`; luz += `M${n(x + 14)} ${n(y - fileira * .55)} q ${n(larg * .2)} -6 ${n(larg * .42)} 0 `; }
      if (k % 3 === 1) g += fr(x0, y - fileira, x1 - x0, fileira, CLARO, 0, .35);
      g += l(barrigas, ESCURO, 5) + l(luz, '#FFFFFF', 4).replace('/>', ' opacity=".25"/>');
    }
    g += brilho((ra + rb) / 2 - 700, top + 70, 480, 20, -2, .16);
    s += `<g clip-path="url(#esc-telhado)">${g}</g><path d="${d}" fill="none" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>`;
    const capa = (xa, ya, xb, yb) => l(`M${n(xa)} ${n(ya)} L ${n(xb)} ${n(yb)}`, T, 30) + l(`M${n(xa)} ${n(ya)} L ${n(xb)} ${n(yb)}`, ESCURO, 18);
    s += capa(x0 + 40, beiral - 16, ra, top) + capa(x1 - 40, beiral - 16, rb, top) + capa(ra, top, rb, top);
    // frontão com o sol sorrindo, em cima da sala
    s += frontao(3030, beiral);
    // cata-vento colorido na cumeeira, em cima do refeitório
    s += catavento(5000, top);
    // a faixa do beiral: bolinhas coloridas sobre o branco
    s += r(x0 - 14, beiral - 10, x1 - x0 + 28, 34, COR.branco, 10, 7);
    for (let x = x0 + 30, i = 0; x < x1 - 10; x += 70, i++) s += c(x, beiral + 7, 9, ESC.ARCO[i % 6], 3.5);
    return s;
  }
  function frontao(x, beiral) {
    const w = 330, h = 250, yb = beiral - 4;
    let s = p(`M${x - w} ${yb} L ${x} ${yb - h} L ${x + w} ${yb} Z`, COR.amareloCl, 8);
    // arco-íris pintado no frontão
    ESC.ARCO.slice().reverse().forEach((cor, i) => {
      const R = 190 - i * 22;
      s += `<path d="M${x - R} ${yb - 14} A ${R} ${R * .62} 0 0 1 ${x + R} ${yb - 14}" fill="none" stroke="${cor}" stroke-width="22"/>`;
    });
    s += `<path d="M${x - 70} ${yb - 14} A 70 ${n(70 * .62)} 0 0 1 ${x + 70} ${yb - 14} Z" fill="${COR.amareloCl}"/>`;
    s += l(`M${x - w - 20} ${yb + 4} L ${x} ${yb - h - 14} L ${x + w + 20} ${yb + 4}`, T, 30) + l(`M${x - w - 20} ${yb + 4} L ${x} ${yb - h - 14} L ${x + w + 20} ${yb + 4}`, COR.coral, 18);
    s += c(x, yb - h - 30, 22, COR.amarelo, 6);
    return s;
  }
  function catavento(x, y) {
    let s = l(`M${x} ${y} V ${y - 200}`, T, 10) + l(`M${x} ${y} V ${y - 200}`, COR.cinza, 5);
    const cores = [COR.coral, COR.amarelo, COR.azul, COR.verde];
    for (let k = 0; k < 4; k++) s += em(x, y - 200, 1, p('M0 0 L 0 -70 Q 46 -60 0 0 Z', cores[k], 5), k * 90 + 20);
    return s + c(x, y - 200, 10, COR.branco, 4);
  }
  /** forro (laje), fundação, paredes com os vãos de porta, plaquinhas com ícone em cima das portas e as marquises */
  function estrutura() {
    const { P0, P1, BEIRAL, FORRO, CHAO } = ESC, ch = CHAO - 40, alto = CHAO - ESC.PORTA;
    let s = '';
    s += r(P0, BEIRAL + 10, P1 - P0, FORRO - BEIRAL - 10, '#FFFDF6', 0, 6);          // o forro
    s += r(P0 - 16, CHAO + 40, P1 - P0 + 32, 40, '#C9BFD9', 4, 6);                      // a fundação
    for (const W of ESC.MUROS) {
      const fora = !!W.fora, cor = fora ? '#FFC94D' : '#F3EEFA', borda = fora ? '#F2B21B' : '#DCD3EC';
      // a passagem (a grossura da parede, vista de lado) e o batente colorido
      s += fr(W.x, alto, W.w, ch - alto, tom(cor, -.12)) + fr(W.x, ch, W.w, 80, tom(cor, -.2), 0, .7);
      s += r(W.x, FORRO - 4, W.w, alto - FORRO + 4, cor, 0, 6) + fr(W.x + 6, FORRO, 8, alto - FORRO, '#fff', 0, .4);
      if (fora) for (let y = FORRO + 50; y < alto - 20; y += 70) s += fr(W.x + 8, y, W.w - 16, 6, borda, 2, .7);
      s += p(`M${W.x - 20} ${alto} Q ${W.x + W.w / 2} ${alto - 40} ${W.x + W.w + 20} ${alto} L ${W.x + W.w + 20} ${alto + 18} L ${W.x - 20} ${alto + 18} Z`, fora ? COR.coral : COR.turquesa, 6);
      s += l(`M${W.x} ${alto + 18} V ${ch} M${W.x + W.w} ${alto + 18} V ${ch}`, tom(cor, -.3), 6);
      // a plaquinha com ícone (a criança não lê: o ícone diz o que tem do outro lado)
      const px = W.x + W.w / 2, py = alto - 120;
      s += c(px, py, 52, COR.branco, 6) + c(px, py, 42, 'none', 3).replace(`stroke="${T}"`, `stroke="${COR.azulCl}"`) + em(px, py, 1.05, ESC.icone(W.placa));
    }
    // a porta da escola (folha aberta para dentro, de lado: um quadrilátero que "vem" para perto) e o capacho
    const xp = P0 + 60;
    s += p(`M${xp} ${alto + 22} L ${xp + 84} ${alto + 2} L ${xp + 84} ${ch + 34} L ${xp} ${ch - 2} Z`, COR.azul, 6) +
      e(xp + 44, alto + 110, 22, 30, COR.azulCl, 5) + c(xp + 70, ch - 230, 9, COR.amarelo, 4) + fr(xp + 8, alto + 200, 66, 6, '#fff', 3, .35);
    // marquises (cobertura colorida com franja de ondinhas) na porta de entrada e na saída para o pátio
    s += marquise(P0 - 280, P0 + 10, alto - 40) + marquise(P1 - 10, P1 + 220, alto - 40);
    return s;
  }
  function marquise(xa, xb, y) {
    let s = r(xa, y - 26, xb - xa, 30, COR.branco, 8, 6);
    const cores = [COR.coral, COR.amarelo];
    for (let x = xa, i = 0; x < xb; x += 50, i++) s += p(`M${x} ${y + 2} h 50 v 10 q -25 36 -50 0 Z`, cores[i % 2], 4);
    // coluna fininha listrada na ponta solta
    const xc = xa < ESC.P0 ? xa + 24 : xb - 24;
    s += r(xc - 12, y + 10, 24, ESC.CHAO - 30 - y - 10, COR.branco, 8, 5) +
      [1, 2, 3, 4, 5, 6, 7].map(k => fr(xc - 10, y + 10 + k * 70, 20, 22, COR.azul, 0, .8)).join('') + r(xc - 22, ESC.CHAO - 46, 44, 20, COR.cinza, 6, 4);
    return s;
  }

  // ---------------------------------------------------------------- montagem
  ESC.portao = portao; ESC.banco = banco; ESC.vasoDeFlor = vasoDeFlor;
  ESC.catalogoEntrada = { portao, banco, vasoDeFlor: () => vasoDeFlor(COR.rosa), placaCriancas, posteDeLuz };
  function parte(nome, qual) {
    try { const P = ESC.partes[nome]; return P && P[qual] ? P[qual](ESC.L[nome]) : ''; } catch (err) { console.error(nome, qual, err); return ''; }
  }
  /**
   * As camadas do cenário, de trás para a frente, cada uma com a faixa de x que ela ocupa (a tela desenha cada pedaço
   * do mundo só com as camadas que passam por ali: ESCOLA.cenarioEm). Cada camada é desenhada uma vez e guardada.
   */
  let camadas = null;
  function montarCamadas() {
    const L = ESC.L, W = ESC.W, nomes = ['sala', 'banheiro', 'refeitorio'];
    const faixa = (nm, folga) => [L[nm].x0 - folga, L[nm].x1 + folga];
    const predio = [ESC.P0 - 340, ESC.P1 + 300];
    return [[[-50, W + 50], ceu()], [faixa('patio', 120), parte('patio', 'fundo')], [[-50, W + 50], chaoDeFora()], [predio, telhado()]]
      .concat(nomes.map(nm => [faixa(nm, 60), parte(nm, 'fundo')]))
      .concat([[predio, estrutura()], [[-50, ESC.P0 + 80], entrada()]])
      .concat(nomes.concat('patio').map(nm => [faixa(nm, nm === 'patio' ? 300 : 160), parte(nm, 'objetos')]));
  }
  ESC.cenario = function () {
    if (!camadas) camadas = montarCamadas();
    return camadas.map(c => c[1]).join('');
  };
  ESC.cenarioEm = function (xa, xb) {
    if (!camadas) camadas = montarCamadas();
    return camadas.filter(([[a, b]]) => b > xa && a < xb).map(c => c[1]).join('');
  };
  /** O mundo inteiro de uma vez (páginas de conferência): o cenário, o carro parado, os itens e o que vier por cima. */
  ESC.mundo = function (extra) {
    return ESC.cenario() + em(ESC.CARRO.x, ESC.CARRO.y, 1, CASA.carro()) + ESC.ordenar(ESC.inicial()).map(i => ESC.desenharEm(i)).join('') + (extra || '');
  };

  // ---------------------------------------------------------------- a escola como LUGAR (o que telas/casa.js lê)
  // Tudo que a tela usa da casa, com o jeito da escola: um andar só ('dentro', debaixo do forro; 'fora', a calçada e o
  // pátio), sem paredes que barram (todas têm porta), sem baú, sem noite e sem tomadas. Os itens tocáveis vêm na
  // próxima etapa (por enquanto a lista é vazia e os objetos fazem parte do cenário).
  ESC.id = 'escola';
  ESC.chave = 'escola';
  ESC.X0 = 0; ESC.TOPO = 0;
  ESC.CARRO.y = ESC.CHAO; ESC.CARRO.saida = -1;          // o carro chega e sai pela rua, à esquerda
  ESC.INICIO = { x: 1400, y: ESC.CHAO };                   // a Pipoca começa entre o portão e a porta
  ESC.BAU = false;
  ESC.aula = true;                                         // a escola tem dia de aula (js/escola/aula.js, segunda.js...)
  ESC.TOMADAS = [];
  ESC.chegada = 'Chegamos na escola!';
  ESC.falas = {
    primeira: 'Esta é a minha escola!',
    voltou: 'Oba, voltei para a escola!',
    toque: ['Oi!', 'Que escola bonita!', 'Vamos brincar?'],
  };
  /** Quem já está na escola quando a Pipoca chega (personagens vivos: js/casa/visita.js). */
  ESC.GENTE = [{ quem: 'capi', x: 3300, y: ESC.CHAO },
    { quem: 'tuca', x: 2450, y: ESC.CHAO }, { quem: 'bolota', x: 2950, y: ESC.CHAO }, { quem: 'kiko', x: 3900, y: ESC.CHAO }];   // (perto da lousa: o meio da sala é o tapete da roda)
  ESC.andarEm = (x, y) => (x > ESC.P0 && x < ESC.P1 && y > ESC.BEIRAL ? 'dentro' : 'fora');
  ESC.pisoDe = () => ESC.CHAO;
  ESC.topoDe = andar => (andar === 'dentro' ? ESC.FORRO : 40);
  ESC.limitesX = andar => (andar === 'dentro' ? [ESC.P0 + 64, ESC.P1 - 64] : [20, ESC.W - 20]);
  ESC.PAREDES = { dentro: [], fora: [] };
  /* O que é sólido lá fora (a bola bate e rola nisso): o telhado (as medidas de telhado()) e as paredes de fora, do beiral
     até o alto das portas (embaixo ficam as portas abertas: a bola pode entrar). Segmentos [x1, y1, x2, y2]. */
  (function () {
    const x0 = ESC.P0 - 140, x1 = ESC.P1 + 140, beiral = ESC.BEIRAL, sobe = 300, corre = sobe / Math.tan(28 * Math.PI / 180);
    const topo = beiral - sobe, ra = x0 + corre, rb = x1 - corre, porta = ESC.CHAO - ESC.PORTA;
    ESC.SOLIDOS = [[x0, beiral, ra, topo], [ra, topo, rb, topo], [rb, topo, x1, beiral],
      [ESC.P0, beiral, ESC.P0, porta], [ESC.P1, beiral, ESC.P1, porta]];
  })();
  ESC.trechoFora = cx => (cx < ESC.P0 ? [20, ESC.P0 - 30] : cx > ESC.P1 ? [ESC.P1 + 30, ESC.W - 20] : [20, ESC.W - 20]);
  ESC.zonaVisita = (x, andar) => (andar === 'dentro' ? [ESC.P0 + 140, ESC.P1 - 140] : x < ESC.P0 ? [1080, ESC.P0 - 80] : [ESC.P1 + 80, ESC.W - 80]);
  /* Os itens: as coisas da escola que a criança toca (e, as soltas, arrasta). Cada parte diz os seus em
       ESC.partes.<nome>.itens = [{ id, nome, tipo, x, y, k?, preso?, desenho() }]   (x, y no mundo; tipo como na casa:
         'chao' | 'tapete' | 'apoia' | 'solto'; preso = não sai do lugar: lousa, sino, pias, brinquedos do parquinho)
       ESC.partes.<nome>.acoes = { id: { tocar(ctx), desenho(e), sobre(e), lugares, fisica, somLigado... } }  (o mesmo
         formato da casa: ver o topo de js/casa/acoes.js; a tela encontra as ações pela parte do item)
       ESC.partes.<nome>.apoios = { id: [[x de, x até, y], ...] }   (tampos onde as coisas 'apoia' ficam em cima)
     O que não é item fica em objetos(L), no cenário (janelas, bandeirinhas, cartazes). */
  ESC.ITENS = {}; ESC.APOIOS = {}; ESC.GRUDA = {}; ESC.LUZES = {};
  let lista = null;
  function registrar() {
    if (lista) return lista;
    lista = [];
    Object.keys(ESC.partes).forEach(nome => {
      const P = ESC.partes[nome];
      (P.itens || []).forEach(it => {
        if (ESC.ITENS[it.id]) { console.error('item repetido na escola:', it.id); return; }
        ESC.ITENS[it.id] = { id: it.id, parte: nome, nome: it.nome, aba: it.aba || 'moveis', tipo: it.tipo || 'chao', desenho: it.desenho, preso: !!it.preso };
        lista.push({ id: it.id, x: it.x, y: it.y, k: it.k || 1, rot: it.rot || 0 });
      });
      Object.assign(ESC.APOIOS, P.apoios || {});
    });
    return lista;
  }
  ESC.registrarItens = registrar;
  ESC.inicial = () => registrar().map(i => Object.assign({}, i));
  const cacheDesenho = {};
  ESC.desenho = id => {
    registrar();
    if (cacheDesenho[id] == null) { const it = ESC.ITENS[id]; try { cacheDesenho[id] = it ? String(it.desenho()) : ''; } catch (e) { console.error('item', id, e); cacheDesenho[id] = ''; } }
    return cacheDesenho[id];
  };
  ESC.desenharEm = i => em(i.x, i.y, i.k || 1, ESC.desenho(i.id), i.rot || 0);
  ESC.ordenar = l => l.filter(i => ESC.ITENS[i.id] && ESC.ITENS[i.id].tipo === 'tapete').concat(l.filter(i => ESC.ITENS[i.id] && ESC.ITENS[i.id].tipo !== 'tapete'));
  ESC.itemDoPremio = () => null;
  ESC.em = em;
  /** O desenho do mapinha: o telhado azul, o prédio com as paredes, o ipê e o escorregador. */
  ESC.mapinha = function () {
    const { P0, P1, BEIRAL, CHAO } = ESC;
    return `<path d="M${P0 - 140} ${BEIRAL} L ${P0 + 420} ${BEIRAL - 300} L ${P1 - 420} ${BEIRAL - 300} L ${P1 + 140} ${BEIRAL} Z" fill="${COR.azul}"/>` +
      `<rect x="${P0}" y="${BEIRAL}" width="${P1 - P0}" height="${CHAO + 40 - BEIRAL}" fill="#FFF8EA"/>` +
      `<path d="${ESC.MUROS.map(m => `M${m.x + m.w / 2} ${BEIRAL} V ${CHAO - ESC.PORTA}`).join(' ')}" stroke="${COR.lilas}" stroke-width="80"/>` +
      `<rect x="20" y="${CHAO - 40}" width="980" height="80" fill="#77728C"/>` +
      `<circle cx="10450" cy="${CHAO - 760}" r="380" fill="${COR.lilas}"/><rect x="10420" y="${CHAO - 760}" width="60" height="760" fill="#8A5A34"/>` +
      `<path d="M7980 ${CHAO} L 8100 ${CHAO - 420} L 8460 ${CHAO}" stroke="${COR.amarelo}" stroke-width="70" fill="none"/>`;
  };
  window.PC.lugares = window.PC.lugares || {};
  window.PC.lugares.escola = ESC;
})();
