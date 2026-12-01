/* Escola — o PÁTIO com o parquinho e, no fundo, a HORTINHA.
   Da esquerda para a direita: bebedouro | amarelinha pintada no chão (e a bola) | escorregador com telhadinho |
   balanço de dois lugares | gangorra | ipê grande com a caixa de areia embaixo | hortinha (canteiros, o canteiro da
   semana na frente, tomateiro, girassóis e o regador). Cerca de ripas no fundo e varal de bandeirinhas por cima.
   Quase tudo é item tocável (ver "itens" e "ACOES" no fim); no cenário ficam só o poste, as bandeirinhas e a placa. */
(function () {
  'use strict';
  const { T, r, c, e, p, l, f, fr, fe, brilho, tom, em, n, sombra } = CASA;
  const ESC = window.ESCOLA, COR = ESC.COR;
  const X = { bebedouro: 6860, amarelinha: 7000, bola: 7760, escorregador: 8265, balanco: 9370, gangorra: 10035, arvore: 10650, areia: 10630, horta: 11220, semana: 10990, regador: 11145 };   // (a horta tem espaço próprio: o mundo vai até ESC.W = 11600)
  ESC.PATIO = X;
  const U = () => PC.util;
  const acaso = (a, b) => a + U().acaso() * (b - a);

  // ================================================================ fundo (atrás do chão): moitas, cerca do fundo
  function fundo(L) {
    const { x0, x1, piso } = L, base = piso - 40;
    let s = '';
    // moitas atrás da cerca
    for (let x = x0 + 120, k = 0; x < x1; x += 420, k++) s += c(x, base - 200, 90 + (k % 3) * 20, '#69C25A', 5) + c(x + 90, base - 170, 70, '#7CD36B', 5) + fe(x - 20, base - 240, 30, 14, '#9BE07A');
    // cerca de ripas de madeira clarinha (com pontinha) e as duas travessas
    s += r(x0, base - 190, x1 - x0 - 10, 16, '#F3DDB8', 6, 5) + r(x0, base - 80, x1 - x0 - 10, 16, '#F3DDB8', 6, 5);
    for (let x = x0 + 20; x < x1 - 10; x += 44) s += p(`M${x} ${base} V ${base - 200} L ${x + 14} ${base - 222} L ${x + 28} ${base - 200} V ${base} Z`, '#FFF1D6', 4);
    s += r(x1 - 34, base - 280, 30, 300, '#E0A574', 6, 5);      // o mourão do fim do terreno
    return s;
  }

  // ================================================================ desenhos
  /** Bebedouro de pedestal, com degrauzinho para os pequenos (à esquerda, meio atrás do pé: a Pipoca sobe nele e se
      debruça na bacia para beber).
      (0,0) = meio, no chão. Parado, sem água (§13). botao: o desenho do botão (o toque troca por um que afunda). */
  const BEB_BOTAO = c(48, -164, 10, COR.coral, 4);
  function bebedouro(botao = BEB_BOTAO) {
    let s = sombra(-40, 2, 120, 7);
    s += r(-140, -34, 110, 34, COR.amarelo, 8, 5) + fr(-132, -28, 80, 6, '#fff', 3, .4);               // o degrau
    s += r(-40, -150, 80, 150, COR.cinza, 14, 6) + fr(-30, -140, 14, 130, '#fff', 6, .4);
    s += p('M-70 -150 L 70 -150 Q 66 -184 0 -186 Q -66 -184 -70 -150 Z', COR.azul, 6) + fe(0, -172, 44, 8, '#BFE8FF');
    s += l('M24 -176 Q 24 -200 6 -200', T, 12) + l('M24 -176 Q 24 -200 6 -200', '#B9B3CC', 5);
    return s + botao;
  }
  // o jato: sai do bico (0, -200) e cai na bacia; com a Pipoca no degrau (a boca dela ~50 à esquerda do bico, na
  // mesma altura), é um arquinho curto e baixo que termina no canto da boca
  const JATO_BACIA = 'M0 -200 Q -22 -236 -30 -176', JATO_BOCA = 'M0 -200 Q -16 -210 -32 -195';

  // ---- amarelinha: as casas (1 a 8 e o céu) ficam numa lista, para o desenho e para acender uma por uma
  const AQ = 84, AYA = -34, AYB = 34, AYM = 0;
  const AMA_TINTA = [COR.coral, COR.laranja, COR.amarelo, COR.verde, COR.azul, COR.lilas];
  /** [{ n, d, cor, claro, nx, ny }]: o contorno de cada casa, a cor da tinta, o tom do desenho e onde fica o número */
  const AMA_CASAS = (() => {
    const lista = [];
    [[1], [2], [3], [4, 5], [6], [7, 8]].forEach((cs, i) => {
      const x = i * AQ, cor = AMA_TINTA[i];
      if (cs.length === 1) lista.push({ n: cs[0], cor, claro: .55, d: `M${x + 8} ${AYA} H ${x + AQ} L ${x + AQ - 8} ${AYB} H ${x} Z`, nx: x + AQ / 2, ny: AYM + 12 });
      else {
        lista.push({ n: cs[0], cor, claro: .55, d: `M${x + 8} ${AYA} H ${x + AQ} L ${x + AQ - 4} ${AYM} H ${x + 4} Z`, nx: x + AQ / 2, ny: AYA + 28 });
        lista.push({ n: cs[1], cor, claro: .4, d: `M${x + 4} ${AYM} H ${x + AQ - 4} L ${x + AQ - 8} ${AYB} H ${x} Z`, nx: x + AQ / 2, ny: AYM + 30 });
      }
    });
    return lista;
  })();
  const AMA_CEU = (() => { const xc = 6 * AQ; return `M${xc + 8} ${AYA} Q ${xc + 150} ${AYA - 4} ${xc + 150} ${AYM} Q ${xc + 150} ${AYB + 4} ${xc} ${AYB} Z`; })();
  const numAma = (x, y, k, cor) => `<text x="${n(x)}" y="${n(y)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="38" fill="${cor}" transform="translate(0 ${n(y)}) scale(1 .55) translate(0 ${n(-y)})">${k}</text>`;
  /** Amarelinha pintada no chão (deitada: os quadros do par ficam um atrás do outro). (0,0) = começo, no meio da faixa do chão. */
  function amarelinha() {
    let s = r(-30, AYA - 6, 9 * AQ + 10, AYB - AYA + 12, '#E9E3DA', 14, 0) + fr(-30, AYA - 6, 9 * AQ + 10, 8, '#fff', 6, .35);
    AMA_CASAS.forEach(k => { s += p(k.d, tom(k.cor, k.claro), 4).replace(`stroke="${T}"`, `stroke="${k.cor}"`); });
    AMA_CASAS.forEach(k => { s += numAma(k.nx, k.ny, k.n, tom(k.cor, -.25)); });
    // o céu (meia-lua) no fim
    s += p(AMA_CEU, '#E3D6FF', 4).replace(`stroke="${T}"`, `stroke="${COR.lilas}"`);
    s += em(6 * AQ + 64, AYM, .5, ESC.icone('estrela'));
    // a pedrinha no 3
    s += e(2 * AQ + 30, 14, 12, 6, '#A89DB8', 3);
    return s;
  }
  /** a bola sem o brilho, com o (0,0) no MEIO (para girar rolando: o brilho é da luz, não gira junto) */
  const bolaGira = (cor = COR.coral) => c(0, 0, 38, cor, 5) + l('M-38 0 Q 0 18 38 0 M0 -38 Q -16 0 0 38', '#fff', 6);
  const brilhoBola = () => brilho(-14, -18, 10, 6, -20, .55);
  const bolaSo = (cor = COR.coral) => em(0, -38, 1, bolaGira(cor) + brilhoBola());
  function bola(cor = COR.coral) {
    return sombra(0, 2, 34, 6) + bolaSo(cor);
  }

  // ---- escorregador, nas medidas da Pipoca: ela de pé no chão fica com a cabeça na altura do piso da casinha; sentada
  // lá em cima, a cabeça fica longe do telhado e dos postes, e a grade passa na frente da barriga.
  // Visto de lado, como uma coisa de verdade, em camadas (o que está mais longe primeiro):
  //   o fundo: os postes, o telhado, a escada, os pés da rampa, a borda de trás da rampa, a calha da rampa (a superfície
  //   onde se escorrega) e o tampo do piso;
  //   quem está em cima: a bola guardada ou rolando (no desenho) e a Pipoca (por cima do desenho);
  //   a frente (frenteDaCasinha): a parede da frente da rampa, a beirada da frente do piso e a grade da frente. O lugar
  //   da Pipoca desenha essa mesma frente por cima dela: sentada, a beirada cobre o bumbum e os pés, como cobre o pé da
  //   bola. A grade só fica do lado do piso; a boca da rampa é um vão aberto.
  const ESC_H = 320;
  /** o piso da casinha vai de PISO_X0 a PISO_X1; a grade da frente vai até GRADE_X1 (dali até a rampa é a boca aberta) */
  const PISO_X0 = -250, PISO_X1 = 210, GRADE_X1 = 95;
  /** os postes da torre (atrás), longe de onde ficam a cabeça dela e a bola */
  const POSTES = [PISO_X0 + 10, PISO_X1 - 10];
  /** a calha (superfície) do tampo do piso e da rampa: 28 de altura acima da beirada da frente */
  const CALHA = 28;
  /** A rampa, pelo meio da faixa (72 de largura): a parede da frente vai de 36 abaixo até 8 acima do meio, e a calha de
      8 a 36 acima (a mesma altura do tampo do piso: no começo, a calha continua o tampo). A borda de trás fica a 44. */
  const RAMPA_L = 72, RAMPA_FRENTE = 8;
  const SEG_RAMPA = [[[PISO_X1 - 10, -ESC_H + RAMPA_FRENTE], [330, -ESC_H + 14], [400, -150], [540, -96]], [[540, -96], [600, -72], [660, -66], [730, -66]]];
  const bz = (a, b, cc, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * cc + t * t * t * d; };
  const dz = (a, b, cc, d, t) => { const u = 1 - t; return 3 * u * u * (b - a) + 6 * u * t * (cc - b) + 3 * t * t * (d - cc); };
  /** pontos do meio da rampa, de cima para baixo, com passos por pedaço: [x, y, inclinação em graus] */
  function amostrarRampa(passos) {
    const pts = [];
    SEG_RAMPA.forEach(([a, b, cc, d], k) => {
      for (let i = k ? 1 : 0; i <= passos; i++) {
        const t = i / passos, x = bz(a[0], b[0], cc[0], d[0], t), y = bz(a[1], b[1], cc[1], d[1], t);
        pts.push([x, y, Math.atan2(dz(a[1], b[1], cc[1], d[1], t), dz(a[0], b[0], cc[0], d[0], t)) * 180 / Math.PI]);
      }
    });
    return pts;
  }
  /** o ponto a "acima" do meio da rampa, na perpendicular (acima = para o lado de cima da faixa) */
  const acimaDaRampa = ([x, y, a], acima) => { const g = a * Math.PI / 180; return [x + Math.sin(g) * acima, y - Math.cos(g) * acima]; };
  /** a linha paralela ao meio da rampa, "acima" dele (as camadas da rampa são traços grossos por essas linhas) */
  const linhaDaRampa = acima => amostrarRampa(24).map((pt, k) => { const [x, y] = acimaDaRampa(pt, acima); return `${k ? 'L' : 'M'}${n(x)} ${n(y)}`; }).join(' ');
  const CLARO = tom(COR.amarelo, .38);
  /** a frente: a parede da frente da rampa, a beirada da frente do piso e a grade da frente (ver as camadas acima) */
  function frenteDaCasinha() {
    const H = ESC_H, AZ = COR.azul, parede = linhaDaRampa((RAMPA_FRENTE - RAMPA_L / 2) / 2), alto = (RAMPA_FRENTE + RAMPA_L / 2);
    let s = l(parede, T, alto + 12) + l(parede, COR.amarelo, alto) + l(linhaDaRampa(RAMPA_FRENTE - 6), '#FFF0A8', 5).replace('/>', ' opacity=".8"/>');
    s += r(PISO_X0 - 6, -H, PISO_X1 - PISO_X0 + 12, 26, COR.amarelo, 8, 6) + fr(PISO_X0 + 2, -H + 6, PISO_X1 - PISO_X0 - 4, 5, '#fff', 3, .35);
    s += r(PISO_X0 + 2, -H - 72, GRADE_X1 - PISO_X0, 14, AZ, 6, 5);
    for (let x = PISO_X0 + 26; x < GRADE_X1 - 6; x += 32) s += l(`M${x} ${-H - 62} V ${-H}`, T, 9) + l(`M${x} ${-H - 62} V ${-H}`, AZ, 4);
    return s;
  }
  /** Escorregador com escadinha, casinha (piso com grade e telhadinho) e a rampa amarela. (0,0) = meio, no chão.
      emCima: o que fica em cima do piso ou na calha da rampa, atrás da frente (a bola guardada, ou rolando);
      chao: o que fica no chão, embaixo de tudo (a sombra da bola descendo). */
  function escorregador(emCima = '', chao = '') {
    const H = ESC_H, AZ = COR.azul, AM = COR.amarelo;
    let s = sombra(240, 2, 560, 14) + chao;
    POSTES.forEach(x => { s += l(`M${x} 0 V ${-H - 420}`, T, 28) + l(`M${x} 0 V ${-H - 420}`, COR.coral, 16); });
    // telhadinho
    const tm = (PISO_X0 + PISO_X1) / 2, tb = -H - 410;
    s += p(`M${PISO_X0 - 60} ${tb} L ${tm} ${tb - 160} L ${PISO_X1 + 60} ${tb} Z`, COR.verde, 7) +
      l(`M${PISO_X0 - 14} ${tb - 10} L ${tm} ${tb - 134} L ${PISO_X1 + 14} ${tb - 10}`, COR.verdeEsc, 5) + c(tm, tb - 172, 16, AM, 5);
    // a escada (inclinada, à esquerda): chega no lado esquerdo do piso
    const ea = [PISO_X0 - 185, 0], eb = [PISO_X0 - 45, -H];
    [0, 56].forEach(dx => { s += l(`M${ea[0] + dx} 0 L ${eb[0] + dx} ${-H}`, T, 20) + l(`M${ea[0] + dx} 0 L ${eb[0] + dx} ${-H}`, AZ, 10); });
    for (let k = 1; k < 7; k++) { const t = k / 7, x = ea[0] + (eb[0] - ea[0]) * t, y = -H * t; s += l(`M${n(x - 4)} ${n(y)} L ${n(x + 60)} ${n(y)}`, T, 13) + l(`M${n(x - 4)} ${n(y)} L ${n(x + 60)} ${n(y)}`, '#FFFFFF', 6); }
    // os pés da rampa, a borda de trás e a calha
    const pes = [360, 620].map(x => { const pt = PONTOS_RAMPA_FINO.find(q => q[0] >= x); return `M${x} ${n(pt[1])} V 0`; }).join(' ');
    s += l(pes, T, 18) + l(pes, COR.coral, 9);
    const borda = linhaDaRampa(RAMPA_L / 2 + 8), meio = linhaDaRampa(0);
    s += l(borda, T, 18) + l(borda, COR.laranja, 9) + l(meio, T, RAMPA_L + 12) + l(meio, CLARO, RAMPA_L);
    // o tampo do piso (a calha da casinha), que cobre o começo arredondado da calha da rampa
    s += r(PISO_X0, -H - CALHA, PISO_X1 - PISO_X0, CALHA + 4, CLARO, 6, 5);
    return s + emCima + frenteDaCasinha();
  }
  const PONTOS_RAMPA = amostrarRampa(8), PONTOS_RAMPA_FINO = amostrarRampa(32);

  // ---- a bola esperando no alto do escorregador e a descida dela pela rampa
  const BOLA_R = 38;
  /** quanto o pé de quem está sentado (ou da bola) fica acima do meio da rampa: na calha, 6 abaixo da beirada da
      parede da frente (ela cobre o pé); no piso, o mesmo: 6 abaixo do alto da beirada do piso */
  const PE_NA_CALHA = RAMPA_FRENTE - 6;
  /** onde fica o pé da bola guardada: em cima do piso, atrás da beirada e da grade, entre o poste e a Pipoca */
  const BOLA_TOPO = { x: -165, y: -ESC_H + 6 };
  /** o chão no desenho do escorregador (o item fica 10 acima do piso) */
  const CHAO_ESC = 10;
  // 0-150 sai da plataforma até a beirada · 150-870 desce a rampa acelerando
  const ROLA_PLAT = 150, ROLA_RAMPA = 720, ROLA_MS = ROLA_PLAT + ROLA_RAMPA, ROLA_PASSO = 25;
  /** A descida inteira: quadros [ms, x, y, graus] do MEIO da bola, a velocidade de saída (px/ms, na direção do fim da
      rampa). Ela fica sempre na calha: atrás da parede da frente da rampa e da beirada do piso. */
  const ROLA = (() => {
    // o caminho do meio da bola na rampa: o meio da rampa levantado na perpendicular, e o comprimento acumulado
    const rampa = amostrarRampa(64).map(pt => acimaDaRampa(pt, BOLA_R + PE_NA_CALHA));
    const acum = [0];
    for (let k = 1; k < rampa.length; k++) acum.push(acum[k - 1] + Math.hypot(rampa[k][0] - rampa[k - 1][0], rampa[k][1] - rampa[k - 1][1]));
    const L = acum[acum.length - 1];
    const noCaminho = s => {
      let k = 1;
      while (k < acum.length - 1 && acum[k] < s) k++;
      const u = Math.max(0, Math.min(1, (s - acum[k - 1]) / (acum[k] - acum[k - 1])));
      return [rampa[k - 1][0] + (rampa[k][0] - rampa[k - 1][0]) * u, rampa[k - 1][1] + (rampa[k][1] - rampa[k - 1][1]) * u];
    };
    const a0 = [BOLA_TOPO.x, BOLA_TOPO.y - BOLA_R], d1 = Math.hypot(rampa[0][0] - a0[0], rampa[0][1] - a0[1]);
    // na plataforma ela sai do parado e chega na beirada já rolando (v0); na rampa acelera por igual, como o que cai
    const v0 = .45, acel = 2 * (L - v0 * ROLA_RAMPA) / (ROLA_RAMPA * ROLA_RAMPA);
    const dist = t => {
      if (t <= ROLA_PLAT) { const u = t / ROLA_PLAT; return d1 * (3 * u * u - 2 * u * u * u) + v0 * ROLA_PLAT * (u * u * u - u * u); }
      const u = t - ROLA_PLAT;
      return d1 + v0 * u + acel * u * u / 2;
    };
    const ponto = s => (s <= d1 ? [a0[0] + (rampa[0][0] - a0[0]) * s / d1, a0[1] + (rampa[0][1] - a0[1]) * s / d1] : noCaminho(s - d1));
    // rolando sem escorregar: gira (no sentido do relógio, indo para a direita) o caminho andado dividido pelo raio
    const quadros = [];
    const nq = Math.round(ROLA_MS / ROLA_PASSO);      // (o último quadro cai exatamente em ROLA_MS: o 100% da animação)
    for (let k = 0; k <= nq; k++) { const t = k * ROLA_MS / nq, s = dist(t), [x, y] = ponto(s); quadros.push([t, x, y, s / BOLA_R * 180 / Math.PI]); }
    return { quadros, vSaida: v0 + acel * ROLA_RAMPA, fim: quadros[quadros.length - 1] };
  })();
  /** a sombra da bola no chão quando o pé dela está a "alto" do chão (a mesma conta da sombra do chão do motor) */
  const sombraAlto = alto => { const k = Math.max(0, Math.min(1, 1 - alto / 700)); return { s: .4 + .6 * k, op: .3 + .7 * k }; };
  /** A bola rolando (quadros em escPBolaRola) e a sombra dela no chão (escPBolaSombra). (o brilho é da luz: anda com a
      bola, mas não gira) */
  const bolaRolando = ms => `<g style="animation:escPBolaRola ${ms}ms linear both"><g style="animation:escPBolaGira ${ms}ms linear both">${bolaGira()}</g>${brilhoBola()}</g>`;
  const sombraRolando = ms => `<g style="animation:escPBolaSombra ${ms}ms linear both"><ellipse rx="37" ry="13" fill="${T}" opacity=".2"/></g>`;
  /** a bola parada na plataforma (pé em BOLA_TOPO) */
  const bolaNoTopo = () => em(BOLA_TOPO.x, BOLA_TOPO.y, 1, bolaSo());
  /** a bola chegando na plataforma: vem de onde o dedo soltou (dx, dy do pé), cai, amassa, sobe 6 e assenta */
  const bolaChegando = ({ dx, dy }) => em(BOLA_TOPO.x, BOLA_TOPO.y, 1,
    `<g style="transform-box:fill-box;transform-origin:50% 100%;--dx:${n(dx)}px;--dy:${n(dy)}px;animation:escPBolaAssenta .24s both">${bolaSo()}</g>`);

  // ---- a Pipoca no escorregador: lá em cima, sentada no piso da casinha (atrás da grade), ou embaixo, em pé na grama
  // depois do pulinho do fim da rampa. Sentada (de frente ou de perfil), o desenho dela vai até BUMBUM acima do ponto
  // dos pés: o bumbum fica PE_NA_CALHA acima do meio da rampa (na calha, 6 abaixo da beirada da parede da frente) e,
  // no piso, 6 abaixo do alto da beirada do piso.
  const BUMBUM = 23;
  const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const ESC_TOPO = { x: 0, y: -ESC_H + 6 + BUMBUM };
  const PONTA_RAMPA = PONTOS_RAMPA_FINO[PONTOS_RAMPA_FINO.length - 1];
  /** embaixo: em pé na grama, uns 120 depois da ponta da rampa (onde o pulinho pousa) */
  const ESC_CHAO = { x: Math.round(PONTA_RAMPA[0] + 120), y: CHAO_ESC };
  /** A descida DE LADO (ESCOLA-ANIMACOES.md, "A Pipoca de perfil"), com os pés dela já em ESC_CHAO (o lugar muda
      primeiro) e uma animação de transform no elemento dela que a leva de lá de cima até ali:
        0–VIRA        no alto, vira de perfil sentada (a virada de pipoca.js) e fica olhando para a rampa;
        VIRA–SAI      escorrega o piso até a boca e desce a calha até a ponta: o bumbum sempre na superfície (cada
                      quadro gira o desenho com a inclinação da rampa EM VOLTA DO BUMBUM), começando devagar e
                      embalando como o que desce de verdade (a conta da energia, com um pouco de atrito);
        SAI–POUSA     sai da ponta com a velocidade da descida, faz um arco curto (sobe 30, anda 120) e pousa em pé.
      cam: os quadros [dx, dy, graus, t] (px do item em relação ao ponto final; t de 0 a 1 de POUSA), e o arco do
      pulinho em `pulo` ([ms desde SAI, x, y] dos pés), para a sombra no chão acompanhar. */
  const DESCE = (() => {
    const VIRA = 260, RAMPA = 1100, SOBE_PULO = 30;
    // o bumbum: do lugar dela no piso até a boca (de 25 em 25: ela vai pegando velocidade) e pela calha até a ponta,
    // com a inclinação da superfície
    const piso = [];
    for (let x = ESC_TOPO.x; x < PONTA_RAMPA[0] && x < PISO_X1 - 10; x += 25) piso.push([x, ESC_TOPO.y - BUMBUM, 0]);
    const cam = piso.concat(PONTOS_RAMPA_FINO.map(pt => acimaDaRampa(pt, PE_NA_CALHA).concat(pt[2])));
    // a velocidade de cada ponto: o empurrãozinho do começo (no piso ela sai do parado) mais a altura que já desceu
    // (a energia de quem cai), e na parte reta do fim ela freia um pouco (o atrito); o tempo de cada trecho é a
    // distância dividida pela velocidade média
    const EMPURRA = 50, FREIA = .55, RETA = 540;
    let s = 0, t = 0;
    const tempos = [0], vel = [];
    cam.forEach(([x, y], k) => {
      const d = k ? Math.hypot(x - cam[k - 1][0], y - cam[k - 1][1]) : 0;
      s += d;
      vel.push(Math.sqrt(2 * EMPURRA * Math.min(1, (s + 10) / 70) + 2 * (y - cam[0][1])) * (1 - FREIA * suave((x - RETA) / (PONTA_RAMPA[0] - RETA))));
      if (k) { t += d / ((vel[k] + vel[k - 1]) / 2); tempos.push(t); }
    });
    const escala = RAMPA / t, vSai = vel[vel.length - 1] / escala;              // px por ms na ponta
    // o pulinho: anda 120 com a velocidade da saída; sobe SOBE_PULO acima de onde estava e cai até o chão (uma parábola)
    const de = { x: PONTA_RAMPA[0], y: cam[cam.length - 1][1] + BUMBUM };
    const PULO = Math.round((ESC_CHAO.x - de.x) / vSai), desce = ESC_CHAO.y - de.y;
    const raizG = (Math.sqrt(2 * SOBE_PULO) + Math.sqrt(2 * SOBE_PULO + 2 * desce)) / PULO, g = raizG * raizG, vy = Math.sqrt(2 * g * SOBE_PULO);
    const SAI = VIRA + RAMPA, POUSA = SAI + PULO;
    // do bumbum (girado com a rampa) para o ponto dos pés: o desenho gira em volta dos pés, então os pés vão para onde
    // o bumbum cai na superfície menos o bumbum girado
    const g0 = a => a * Math.PI / 180;
    const quadro = (x, y, a, ms) => [x - ESC_CHAO.x - BUMBUM * Math.sin(g0(a)), y - ESC_CHAO.y + BUMBUM * Math.cos(g0(a)), a, ms / POUSA];
    const quadros = [quadro(cam[0][0], cam[0][1], 0, 0), quadro(cam[0][0], cam[0][1], 0, VIRA)]
      .concat(cam.slice(1).map(([x, y, a], k) => quadro(x, y, a, VIRA + tempos[k + 1] * escala)));
    const pulo = [];
    for (let k = 1; k <= 8; k++) {
      const u = k / 8 * PULO, x = de.x + vSai * u, y = de.y - vy * u + g * u * u / 2;
      pulo.push([u, x, y]);
      quadros.push([x - ESC_CHAO.x, y - ESC_CHAO.y, 0, (SAI + u) / POUSA]);
    }
    // a parte íngreme (mais de 22°): ela se joga mais para trás enquanto passa por ela
    const ingreme = cam.map(([, , a], k) => (a > 22 ? VIRA + tempos[k] * escala : null)).filter(v => v != null);
    return { cam: quadros, pulo, de, VIRA, SAI, POUSA, PULO, vSai, ingreme: [ingreme[0], ingreme[ingreme.length - 1]], MS: POUSA + 180 + 220 };
  })();
  /** A sombra dela no chão durante o pulinho do fim da rampa (escPPipSombra): embaixo dela, menor e mais clara quanto
      mais alto, e no pouso igual à sombra dos pés (que o motor mostra quando ela fica no chão). Na rampa não tem: a
      sombra é da rampa. */
  const SOMBRA_PIP = { rx: 90.5, ry: 9.3 };          // a sombra dos pés dela (92 × 9.5 no desenho dela, escala .984)
  const sombraPipAlto = alto => { const k = Math.max(0, Math.min(.75, alto / 118)); return { s: 1 - k * .55, op: 1 - k * .8 }; };
  const sombraDoPulo = ms => `<g style="animation:escPPipSombra ${U().duracao(DESCE.PULO)}ms linear ${ms}ms both">` +
    `<ellipse rx="${SOMBRA_PIP.rx}" ry="${SOMBRA_PIP.ry}" fill="rgba(58,42,90,.18)"/></g>`;
  /** O pulinho dela, em pé na grama, quando a bola desce o escorregador: alto o bastante para os pés passarem por cima
      da bola (que sai da ponta subindo 10°), com uma folga. cam: os quadros de levarPipoca (subida que freia no alto e
      descida que acelera); a sombra no chão (escPPipSombraPula) segue os mesmos quadros. */
  const PULA_BOLA = (() => {
    const [, xf, yf] = ROLA.fim, topoDaBola = yf - BOLA_R - Math.tan(10 * Math.PI / 180) * (ESC_CHAO.x - xf);
    const ALTO = Math.round(CHAO_ESC - topoDaBola + 14), k = ALTO / 150;
    // (fica no alto de SOBE_ATE até .76: a bola leva uns 170 ms para passar por baixo dela inteira, e sobra uma folga)
    const cam = [[0, 0], [-95, .1], [-135, .2], [-150, .3], [-150, .76], [-135, .84], [-95, .92], [0, 1]].map(([y, t]) => [0, y * k, 0, t]);
    // ATRASO: a bola de verdade (a física do motor) chega uns 100 ms depois da conta de cima (medido na tira de quadros)
    return { MS: 760, SOBE_ATE: .3, ATRASO: 60, ALTO, cam };
  })();

  // ---- balanço
  const BAL_H = 560, BAL_X = [-120, 120], BAL_CORES = [COR.amarelo, COR.rosa];
  /** Um assento pendurado: (0,0) = onde as correntes prendem na trave. */
  const assento = cor => l(`M-50 0 V ${BAL_H - 110} M50 0 V ${BAL_H - 110}`, T, 6) + l(`M-50 0 V ${BAL_H - 110} M50 0 V ${BAL_H - 110}`, '#B9B3CC', 3).replace('/>', ' stroke-dasharray="10 6"/>') +
    r(-62, BAL_H - 116, 124, 22, cor, 10, 5) + c(-50, 6, 7, COR.cinza, 3) + c(50, 6, 7, COR.cinza, 3);
  /** Balanço de dois lugares (cavalete em A nas pontas). (0,0) = meio, no chão. Assento a 90 do chão.
      mexe[k]: '' parado | 'vai' (balançando sem parar, com a Pipoca) | 'solta' (um empurrãozinho que para sozinho) */
  function balanco(mexe = ['', '']) {
    const H = BAL_H, AZ = COR.turquesa;
    let s = sombra(0, 2, 290, 11);
    [-240, 240].forEach(x => { s += l(`M${x - 60} 0 L ${x} ${-H} L ${x + 60} 0`, T, 26) + l(`M${x - 60} 0 L ${x} ${-H} L ${x + 60} 0`, AZ, 15) + l(`M${x - 34} -160 H ${x + 34}`, T, 10); });
    s += l(`M-260 ${-H} H 260`, T, 30) + l(`M-260 ${-H} H 260`, COR.coral, 18);
    BAL_X.forEach((x, k) => {
      const a = assento(BAL_CORES[k]);
      // (fill-box 50% 0: o meio de cima do assento = onde as correntes prendem na trave)
      const anim = mexe[k] === 'vai' ? `--g:${BAL_GRAUS}deg;animation:escPVaivem ${BAL_MS}ms cubic-bezier(.62, 0, .38, 1) infinite alternate`
        : mexe[k] === 'solta' ? `--a:${k ? -9 : 11}deg;animation:escPSolta 1.5s ease-in-out ${k * .12}s both` : '';
      s += em(x, -H, 1, anim ? `<g style="transform-box:fill-box;transform-origin:50% 0;${anim}">${a}</g>` : a);
    });
    return s;
  }
  const BAL_GRAUS = 16, BAL_MS = 1250;

  // ---- gangorra
  const GANG_INC = 9;
  /** Gangorra de dois (prancha inclinada sobre o cavalete, pegadores e assentos). (0,0) = meio, no chão.
      de: (só na hora de virar) a inclinação de onde a prancha vem, para ela girar até inc. */
  function gangorra(inc = -GANG_INC, de = null) {
    let s = sombra(0, 2, 330, 11);
    s += p('M-60 0 L 0 -110 L 60 0 Z', COR.coral, 6) + c(0, -104, 16, COR.amarelo, 5);
    let prancha = r(-320, -16, 640, 30, COR.amarelo, 12, 6) + fr(-310, -10, 620, 6, '#fff', 3, .4) +
      [-250, 250].map(x => r(x - 50, -32, 100, 20, COR.verde, 8, 5) + l(`M${x + (x < 0 ? 60 : -60)} -16 V -86 H ${x + (x < 0 ? 40 : -40)}`, T, 14) + l(`M${x + (x < 0 ? 60 : -60)} -16 V -86 H ${x + (x < 0 ? 40 : -40)}`, COR.azul, 7)).join('');
    // girando: a prancha vem da inclinação antiga (o (0,0) do <g> é o eixo, em cima do cavalete)
    if (de != null) prancha = `<g style="transform-origin:0 0;--de:${de - inc}deg;animation:escPGang .45s cubic-bezier(.5, 0, .3, 1.3) both">${prancha}</g>`;
    s += em(0, -110, 1, prancha, inc);
    return s;
  }
  /** Onde ficam os pés da Pipoca sentada no assento da esquerda, com a prancha inclinada inc graus. */
  function pontaGangorra(inc) {
    const a = inc * Math.PI / 180, x = -250, y = -32;
    return { x: x * Math.cos(a) - y * Math.sin(a), y: -110 + x * Math.sin(a) + y * Math.cos(a) + 46 };
  }

  /** Árvore grande (um ipê-roxo, para variar do amarelo da casa) com a sombra redonda no chão. (0,0) = pé do tronco. */
  const COPA = [[-180, -500, 120], [180, -520, 120], [0, -600, 160], [-110, -650, 120], [110, -680, 120], [0, -760, 100], [-230, -600, 80], [230, -620, 84]];
  function arvore() {
    let s = fe(0, 4, 330, 30, T, .16);
    s += p('M-40 0 C -30 -120 -46 -260 -24 -420 L 26 -420 C 40 -260 34 -120 46 0 Z', '#8A5A34', 6) + l('M-10 -330 Q -80 -400 -140 -440 M14 -380 Q 90 -440 150 -470 M0 -400 V -520', '#8A5A34', 18);
    s += l('M-16 -60 q 10 -30 0 -60 M14 -160 q -8 -30 2 -60', '#6E4426', 4);
    s += COPA.map(([x, y, rr]) => c(x, y, rr, '#C38BEB', 7)).join('') + COPA.map(([x, y, rr]) => fe(x, y, rr - 4, rr - 4, '#C38BEB')).join('') +
      // volume: um claro em cima de cada "bola" da copa
      COPA.map(([x, y, rr]) => fe(x - rr * .25, y - rr * .4, rr * .4, rr * .2, '#D9B3F5', .8)).join('');
    [[-120, -560], [60, -620], [150, -540], [-40, -700], [-200, -640], [100, -730], [0, -500], [200, -660]].forEach(([x, y]) => { s += fe(x, y, 18, 11, '#A86FD6') + fe(x + 6, y - 4, 6, 4, '#F3E3FF'); });
    s += brilho(-60, -760, 50, 18, -20, .3);
    // florzinhas caídas no chão
    [[-200, 10], [-90, 26], [60, 14], [180, 24], [250, 6]].forEach(([x, y]) => { s += fe(x, y, 9, 4, '#C38BEB'); });
    return s;
  }
  // ---- o castelo de areia, montado passo a passo (um toque = uma parte, cada uma saindo de um balde virado)
  const AREIA = '#F2CC6A', AREIA_ESC = '#E0B04E';
  const ameias = (x, y, w) => { let s = ''; for (let k = 0; k < 3; k++) s += r(x + k * (w / 3) + 1, y - 12, w / 3 - 4, 14, AREIA, 3, 3.5); return s; };
  /** as partes, na ordem: [desenho, x do meio, y de baixo, largura] (o balde cai em cima de cada uma) */
  const CASTELO = [
    [r(-142, -124, 104, 50, AREIA, 6, 4) + p('M-102 -74 V -96 Q -90 -110 -78 -96 V -74 Z', AREIA_ESC, 3.5) + ameias(-142, -124, 104), -90, -74, 104],   // a base, com a portinha
    [r(-160, -176, 40, 102, AREIA, 6, 4) + ameias(-160, -176, 40) + e(-140, -144, 6, 9, AREIA_ESC, 3), -140, -74, 40],                                  // a torre da esquerda
    [r(-60, -176, 40, 102, AREIA, 6, 4) + ameias(-60, -176, 40) + e(-40, -144, 6, 9, AREIA_ESC, 3), -40, -74, 40],                                      // a torre da direita
    [l('M-90 -136 V -196', T, 6) + l('M-90 -136 V -196', COR.madEsc, 3), -90, -136, 30],                                                             // o mastro (a bandeira vai à parte)
  ];
  /** a bandeirinha (presa no mastro em (-90, -196)); tremula: balança 2 vezes em volta do mastro */
  const bandeira = (tremula = false) => {
    const b = p('M-90 -196 L -58 -186 L -90 -174 Z', COR.coral, 3.5);
    return tremula ? `<g style="transform-box:view-box;transform-origin:-90px -185px;animation:escPTremula .7s ease-in-out 2 both">${b}</g>` : b;
  };
  const partesCastelo = (ate) => CASTELO.slice(0, ate).map(([d], k) => d + (k === 3 ? bandeira() : '')).join('');
  /** Caixa de areia (moldura de madeira) com o montinho de areia e o castelo no passo dado (0 a 4). (0,0) = meio, no chão.
      meio: o que vai entre o castelo e a moldura (a parte nova chegando, o balde caindo). */
  function caixaDeAreia(castelo = 0, meio = '') {
    let s = sombra(0, 6, 230, 10);
    s += p('M-180 -60 Q -120 -110 -40 -84 Q 20 -120 90 -86 Q 150 -104 184 -60 Z', '#F7DC8A', 5);
    s += partesCastelo(castelo) + meio;
    s += r(-210, -70, 420, 70, COR.mad, 10, 6) + fr(-200, -62, 400, 8, '#fff', 4, .3) + l('M-210 -36 H 210', COR.madEsc, 4);
    s += r(-226, -80, 40, 82, COR.madEsc, 8, 5) + r(186, -80, 40, 82, COR.madEsc, 8, 5);
    return s;
  }
  const baldeSo = (cor = COR.amarelo, alca = true) => (alca ? l('M-30 -60 Q 0 -100 30 -60', T, 6) : '') + p('M-34 -64 L 34 -64 L 26 0 L -26 0 Z', cor, 5) + r(-38, -70, 76, 14, tom(cor, -.12), 6, 4) + brilho(-14, -36, 6, 18, 10, .4);
  function baldinho(cor = COR.amarelo) {
    return sombra(0, 2, 34, 5) + baldeSo(cor);
  }
  function pazinha(cor = COR.azul) {
    return em(0, 0, 1, l('M0 -10 L 0 -90', T, 14) + l('M0 -10 L 0 -90', cor, 7) + r(-12, -110, 24, 24, cor, 8, 4) + p('M-22 -14 L 22 -14 L 16 14 Q 0 22 -16 14 Z', cor, 5), 30);
  }
  /** Uma planta do canteiro (qual: 'alface' | 'cenoura' | 'morango') no ponto x. */
  function plantinha(qual, x) {
    if (qual === 'alface') return c(x, -100, 26, '#9BE07A', 5) + c(x - 10, -110, 14, '#C7F29E', 3) + c(x + 10, -108, 12, '#7CD36B', 3);
    if (qual === 'cenoura') return l(`M${x} -90 L ${x - 14} -150 M${x} -90 L ${x} -160 M${x} -90 L ${x + 14} -150`, T, 10) + l(`M${x} -90 L ${x - 14} -150 M${x} -90 L ${x} -160 M${x} -90 L ${x + 14} -150`, COR.verde, 5) + p(`M${x - 12} -92 L ${x + 12} -92 L ${x} -76 Z`, COR.laranja, 4);
    return c(x, -104, 22, '#7CD36B', 5) + p(`M${x - 8} -96 Q ${x} -80 ${x + 8} -96 Q ${x} -104 ${x - 8} -96 Z`, COR.coral, 3);
  }
  /** A caixa de madeira dos canteiros elevados. terra: a cor da terra (molhada fica mais escura). */
  const caixaCanteiro = (terra = '#6E4426') => sombra(0, 2, 120, 8) + r(-110, -86, 220, 86, COR.madEsc, 8, 6) + fr(-104, -78, 208, 14, terra, 4) + l('M-110 -44 H 110', '#9A6232', 4);
  /** Canteiro elevado de madeira com as plantinhas (qual: 'alface' | 'cenoura' | 'morango'). (0,0) = meio, no chão.
      mexe: as folhas balançam (o toque). */
  function canteiro(qual = 'alface', mexe = false) {
    let s = caixaCanteiro();
    for (let k = 0; k < 4; k++) {
      const pl = plantinha(qual, -78 + k * 52);
      s += mexe ? `<g style="transform-box:fill-box;transform-origin:50% 100%;--a:${k % 2 ? -12 : 12}deg;animation:escPSolta .9s ease-in-out ${k * .06}s both">${pl}</g>` : pl;
    }
    return s;
  }

  // ---- o canteiro da semana: a cenoura que a turma planta na segunda e colhe na sexta
  const SEMANA_X = [-78, -26, 26, 78];
  /** a cenoura inteira (para a colheita): (0,0) = a ponta de cima */
  const cenoura = () => l('M0 0 L -12 -34 M0 0 L 0 -40 M0 0 L 12 -34', T, 9) + l('M0 0 L -12 -34 M0 0 L 0 -40 M0 0 L 12 -34', COR.verde, 4.5) +
    p('M-14 0 Q 0 -4 14 0 L 2 58 Q 0 62 -2 58 Z', COR.laranja, 4) + l('M-6 16 h 6 M2 30 h 5', tom(COR.laranja, -.2), 3);
  /** fase 0: só a terra com os furinhos, e a plaquinha com a figura da semente (a cenoura) */
  function semanaTerra() {
    return SEMANA_X.map(x => fe(x, -80, 16, 5, '#4E2E18')).join('') +
      r(84, -176, 10, 96, COR.mad, 4, 4) + r(52, -224, 74, 58, COR.branco, 12, 5) + em(89, -204, .62, cenoura(), 30);
  }
  /** fase 1: brotinhos de duas folhas */
  const broto = x => l(`M${x} -78 Q ${x - 2} -96 ${x} -108`, T, 8) + l(`M${x} -78 Q ${x - 2} -96 ${x} -108`, COR.verdeEsc, 4) +
    p(`M${x} -106 Q ${x - 26} -124 ${x - 30} -104 Q ${x - 12} -96 ${x} -106 Z`, COR.verde, 3.5) + p(`M${x} -106 Q ${x + 24} -128 ${x + 30} -110 Q ${x + 14} -98 ${x} -106 Z`, COR.verde, 3.5);
  /** fase 2: a ramagem da cenoura, ainda sem a cenoura aparecer */
  const ramagem = (x, alto) => {
    const d = `M${x} -84 Q ${x - 8} ${-84 - alto * .5} ${x - 20} ${-84 - alto * .9} M${x} -84 L ${x} ${-84 - alto} M${x} -84 Q ${x + 8} ${-84 - alto * .5} ${x + 20} ${-84 - alto * .9}`;
    return l(d, T, 10) + l(d, COR.verde, 5) + [[-20, .9], [0, 1], [20, .9]].map(([dx, k]) => fe(x + dx, -84 - alto * k, 9, 6, '#9BE07A')).join('');
  };
  /** fase 3: ramagem cheia e o ombro laranja da cenoura saindo da terra */
  const pronta = x => ramagem(x, 86) + p(`M${x - 15} -76 Q ${x} -92 ${x + 15} -76 Z`, COR.laranja, 4) + brilho(x - 5, -82, 4, 2, 0, .6);
  /** O canteiro da semana na fase dada (0 = terra com a plaquinha da semente, 1 = brotinho, 2 = planta,
      3 = pronta para colher). molhado: a terra fica escura (acabou de regar). (0,0) = meio, no chão. */
  function canteiroSemana(fase = 0, molhado = false, mexe = false) {
    let s = caixaCanteiro(molhado ? '#4E2E18' : '#6E4426');
    if (fase <= 0) return s + semanaTerra();
    // mexe (o toque): cada pé balança no ponto em que sai da terra
    return s + SEMANA_X.map((x, k) => {
      const pl = fase === 1 ? broto(x) : fase === 2 ? ramagem(x, 56) : pronta(x);
      return mexe ? `<g style="transform-box:view-box;transform-origin:${x}px -80px;--a:${k % 2 ? -10 : 10}deg;animation:escPSolta .9s ease-in-out ${k * .06}s both">${pl}</g>` : pl;
    }).join('');
  }
  canteiroSemana.FASES = 4;

  /** Tomateiro na estaca. (0,0) = pé, no chão. mexe: as folhas balançam (o toque). */
  const TOMATES = [[-30, -130], [26, -200], [-20, -250], [20, -96]];
  /** um tomate maduro com o (0,0) no meio (é a parte solta que a Pipoca come) */
  const tomate = () => c(0, 0, 16, '#FF5A4E', 4) + p('M-6 -14 L 0 -20 L 6 -14', COR.verdeEsc, 3) + brilho(-5, -5, 4, 3, -20, .6);
  /** Tomateiro na estaca. (0,0) = pé, no chão. mexe: as folhas balançam (o toque).
      tem[k]: o tomate k está no pé (os comidos voltam depois de um tempo); cada um é uma parte solta (data-solta="tk"). */
  function tomateiro(mexe = false, tem = [true, true, true, true]) {
    let s = r(-6, -300, 12, 300, COR.mad, 4, 4);
    let planta = l('M0 -20 Q -30 -100 0 -160 Q 30 -220 0 -280', '#4FAE45', 10);
    [[-34, -100], [30, -160], [-28, -220], [24, -260], [0, -60]].forEach(([x, y]) => { planta += p(`M0 ${y} Q ${x} ${y - 30} ${x * 1.6} ${y - 8} Q ${x} ${y + 8} 0 ${y} Z`, COR.verde, 4); });
    TOMATES.forEach(([x, y], k) => {
      if (tem[k]) planta += `<g data-solta="t${k}"><rect x="${x - 26}" y="${y - 28}" width="52" height="52" fill="#000" fill-opacity="0"/>${em(x, y, 1, tomate())}</g>`;
    });
    s += mexe ? `<g style="transform-box:view-box;transform-origin:0px -20px;--a:5deg;animation:escPSolta 1s ease-in-out both">${planta}</g>` : planta;
    return s;
  }
  /** Girassol (alto: passa da cerca). (0,0) = pé. reverencia: a cabeça inclina no talo e volta, e as pétalas
      balançam atrasadas (o toque). */
  function girassol(alt = 380, reverencia = false) {
    let s = l(`M0 0 Q 10 ${-alt / 2} 0 ${-alt}`, T, 14) + l(`M0 0 Q 10 ${-alt / 2} 0 ${-alt}`, COR.verdeEsc, 7);
    s += p(`M4 ${-alt * .45} Q 50 ${-alt * .55} 60 ${-alt * .45} Q 40 ${-alt * .38} 4 ${-alt * .45} Z`, COR.verde, 4);
    let petalas = '';
    for (let k = 0; k < 12; k++) petalas += em(0, -alt, 1, e(0, -46, 14, 26, COR.amarelo, 4), k * 30);
    const miolo = c(0, -alt, 30, '#8A5A34', 5) + [[-10, -8], [8, -10], [0, 6], [12, 6], [-12, 8]].map(([x, y]) => fe(x, -alt + y, 3, 3, '#5E3A20')).join('');
    if (!reverencia) return s + petalas + miolo;
    // a cabeça gira no ponto em que o talo a segura (embaixo do miolo) e achata um pouco (o rosto da flor se
    // virando para baixo); as pétalas balançam em volta do miolo
    return s + `<g style="transform-box:view-box;transform-origin:0px ${-alt + 30}px;animation:escPReverencia .7s ease-in-out both">` +
      `<g style="transform-box:view-box;transform-origin:0px ${-alt}px;--a:7deg;animation:escPSolta .8s ease-in-out .12s both">${petalas}</g>${miolo}</g>`;
  }
  /** Regador sem a sombra: (0,0) = meio do fundo; o bico fica em (89, -102). */
  const regadorSo = (cor = COR.verde) => l('M30 -50 L 84 -96', T, 16) + l('M30 -50 L 84 -96', cor, 8) + r(76, -112, 26, 20, cor, 6, 4) +
    r(-46, -80, 92, 80, cor, 14, 5) + l('M-40 -80 Q 0 -126 40 -80', T, 8) + brilho(-20, -54, 8, 20, 10, .35);
  function regador(cor = COR.verde) { return sombra(0, 2, 60, 6) + regadorSo(cor); }
  /** Plaquinha da horta (só figuras: uma folha e uma gota). */
  function placaHorta() {
    return r(-6, -200, 12, 200, COR.madEsc, 4, 4) + r(-70, -250, 140, 80, COR.branco, 14, 5) +
      em(-28, -210, 1, p('M0 22 Q -30 0 0 -24 Q 30 0 0 22 Z', COR.verde, 4) + l('M0 22 V -18', COR.verdeEsc, 3)) + em(28, -210, .6, ESC.icone('gota'));
  }
  /** Varal de bandeirinhas entre dois pontos (mesma cara do da sala). */
  function bandeirinhas(xa, ya, xb, yb, cai = 70) {
    const mx = (xa + xb) / 2, my = (ya + yb) / 2 + cai;
    let s = l(`M${xa} ${ya} Q ${mx} ${my + cai} ${xb} ${yb}`, T, 4);
    const pt = t => [(1 - t) * (1 - t) * xa + 2 * (1 - t) * t * mx + t * t * xb, (1 - t) * (1 - t) * ya + 2 * (1 - t) * t * (my + cai) + t * t * yb];
    for (let t = .06, k = 0; t < .96; t += .07, k++) {
      const [x, y] = pt(t);
      s += p(`M${n(x - 20)} ${n(y)} L ${n(x + 20)} ${n(y)} L ${n(x)} ${n(y + 46)} Z`, ESC.ARCO[k % 6], 3.5);
    }
    return s;
  }
  function poste(alt = 700) {
    return r(-12, -alt, 24, alt, '#FFFFFF', 8, 5) + [1, 2, 3, 4, 5, 6, 7, 8].map(k => fr(-10, -alt + k * 80, 20, 30, COR.coral, 0, .85)).join('') + c(0, -alt - 10, 18, COR.amarelo, 5);
  }

  // ================================================================ o cenário (o que não é item)
  function objetos(L) {
    const { piso } = L;
    let s = '';
    // varal de bandeirinhas: da marquise até o poste e do poste até a árvore
    s += em(7700, piso - 20, 1, poste(720));
    s += bandeirinhas(6740, piso - 560, 7700, piso - 740, 40) + bandeirinhas(7700, piso - 740, X.arvore - 120, piso - 900, 60);
    s += em(X.horta - 20, piso - 30, 1, placaHorta());
    return s;
  }

  // ================================================================ os itens (no mesmo lugar dos desenhos antigos)
  function itens(L) {
    const { piso } = L;
    const it = (id, nome, tipo, x, y, desenho, preso = true) => ({ id, nome, tipo, x, y, preso, desenho });
    return [
      it('amarelinha', 'amarelinha', 'tapete', X.amarelinha, piso, amarelinha),
      it('bebedouro', 'bebedouro', 'chao', X.bebedouro, piso - 10, bebedouro),
      it('bola', 'bola', 'solto', X.bola, piso + 18, () => bola(), false),
      it('escorregador', 'escorregador', 'chao', X.escorregador, piso - 10, escorregador),
      it('balanco', 'balanço', 'chao', X.balanco, piso - 14, () => balanco()),
      it('gangorra', 'gangorra', 'chao', X.gangorra, piso, () => gangorra()),
      it('ipe', 'ipê', 'chao', X.arvore, piso - 30, arvore),
      it('caixaDeAreia', 'caixa de areia', 'chao', X.areia, piso + 12, () => caixaDeAreia()),
      // (de apoiar: no chão, ou no tampo da caixa de areia)
      it('baldinho', 'baldinho', 'apoia', X.areia + 120, piso, () => baldinho(), false),
      it('pazinha', 'pazinha', 'apoia', X.areia + 190, piso, () => pazinha(), false),
      // hortinha
      it('girassolAlto', 'girassol', 'chao', X.horta + 250, piso - 34, () => girassol(420)),
      it('girassol', 'girassol', 'chao', X.horta + 160, piso - 34, () => girassol(360)),
      it('canteiroAlface', 'alface', 'chao', X.horta + 60, piso - 4, () => canteiro('alface')),
      it('tomateiro', 'tomateiro', 'chao', X.horta + 210, piso - 20, () => tomateiro()),
      it('canteiroSemana', 'cenoura', 'chao', X.semana, piso + 34, () => canteiroSemana(0)),
      it('regador', 'regador', 'apoia', X.regador, piso, () => regador(), false),
    ];
  }

  // ================================================================ o que cada coisa faz no modo brincar
  // (o formato e o ctx estão no topo de js/casa/acoes.js). Só o item tocado se mexe e todas as animações param
  // sozinhas, menos o balanço com a Pipoca (que balança até tocar de novo, como o da casa).
  if (typeof document !== 'undefined' && !document.querySelector('style[data-escola-patio]')) {
    const st = document.createElement('style');
    st.setAttribute('data-escola-patio', '');
    // a folhinha que desce a rampa do escorregador (os pontos da própria rampa, um pouco acima dela): até 72% na
    // rampa, aos 82% pousa na grama depois da ponta, e fica lá até sumir (a opacidade é de outro <g>)
    const nr = PONTOS_RAMPA.length - 1;
    const folha = PONTOS_RAMPA.map(([x, y, a], k) => `${Math.round(k / nr * 72)}% { transform: translate(${n(acimaDaRampa([x, y, a], RAMPA_FRENTE + 12)[0])}px, ${n(acimaDaRampa([x, y, a], RAMPA_FRENTE + 12)[1])}px) rotate(${Math.round(a + k * 25)}deg); }`).join(' ') +
      ` 82%, 100% { transform: translate(${n(PONTOS_RAMPA[nr][0] + 46)}px, 0px) rotate(${Math.round(PONTOS_RAMPA[nr][2] + nr * 25 + 40)}deg); }`;
    // a bola descendo o escorregador (ver ROLA): o meio dela, o giro e a sombra no chão embaixo dela (aparece enquanto
    // ela sai da plataforma: parada lá em cima, a sombra é da plataforma)
    const pc = t => n(t / ROLA_MS * 100) + '%';
    const bolaRola = ROLA.quadros.map(([t, x, y]) => `${pc(t)} { transform: translate(${n(x)}px, ${n(y)}px); }`).join(' ');
    const bolaGiro = ROLA.quadros.map(([t, , , g]) => `${pc(t)} { transform: rotate(${n(g)}deg); }`).join(' ');
    const bolaSombra = ROLA.quadros.map(([t, x, y]) => {
      const { s, op } = sombraAlto(CHAO_ESC - (y + BOLA_R));
      return `${pc(t)} { transform: translate(${n(x)}px, ${CHAO_ESC}px) scale(${n(s)}); opacity: ${n(op * Math.min(1, t / ROLA_PLAT))}; }`;
    }).join(' ');
    // a sombra da Pipoca no chão no pulinho do fim da rampa (DESCE.pulo: [ms, x, y] dos pés) e no pulinho da bola: a
    // altura é a dos pés (sentada, o desenho vai até BUMBUM acima deles), a mesma conta da sombra dos pés dela
    const pipSombra = [[0, DESCE.de.x, DESCE.de.y]].concat(DESCE.pulo).map(([t, x, y], k) => {
      const { s, op } = sombraPipAlto(CHAO_ESC - y);
      return `${n(t / DESCE.PULO * 100)}% { transform: translate(${n(x)}px, ${CHAO_ESC}px) scale(${n(s)}, 1); opacity: ${n(op * Math.min(1, k / 2))}; }`;
    }).join(' ');
    const pipSombraPula = PULA_BOLA.cam.map(([, y, , t]) => {
      const { s, op } = sombraPipAlto(-y);
      return `${n(t * 100)}% { transform: translate(${ESC_CHAO.x}px, ${CHAO_ESC}px) scale(${n(s)}, 1); opacity: ${n(op)}; }`;
    }).join(' ');
    st.textContent = `
      @keyframes escPVaivem { from { transform: rotate(calc(var(--g) * -1)); } to { transform: rotate(var(--g)); } }
      @keyframes escPSolta { 0%, 100% { transform: none; } 22% { transform: rotate(var(--a, 8deg)); } 52% { transform: rotate(calc(var(--a, 8deg) * -.65)); } 78% { transform: rotate(calc(var(--a, 8deg) * .3)); } }
      @keyframes escPGang { from { transform: rotate(var(--de)); } to { transform: none; } }
      @keyframes escPQuica { 0% { transform: scale(1.18, .82); animation-timing-function: ease-out; } 18% { transform: translateY(-150px) scale(.94, 1.06); animation-timing-function: ease-in; }
        36% { transform: scale(1.2, .8); animation-timing-function: ease-out; } 52% { transform: translateY(-70px); animation-timing-function: ease-in; }
        68% { transform: scale(1.12, .88); animation-timing-function: ease-out; } 80% { transform: translateY(-24px); animation-timing-function: ease-in; } 92% { transform: scale(1.05, .95); } 100% { transform: none; } }
      @keyframes escPAcende { from { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.12); opacity: 1; } to { transform: none; opacity: 1; } }
      @keyframes escPJoga { 0% { transform: none; opacity: 0; } 10% { opacity: 1; } 45% { transform: translate(calc(var(--dx) * .5), var(--up)) rotate(calc(var(--gira, 90deg) * .5)); }
        80% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--gira, 90deg)); opacity: 0; } }
      @keyframes escPFolha { ${folha} }
      @keyframes escPFolhaOp { 0% { opacity: 0; } 5%, 90% { opacity: 1; } 100% { opacity: 0; } }
      @keyframes escPBolaRola { ${bolaRola} }
      @keyframes escPBolaGira { ${bolaGiro} }
      @keyframes escPBolaSombra { ${bolaSombra} }
      @keyframes escPPipSombra { ${pipSombra} }
      @keyframes escPPipSombraPula { ${pipSombraPula} }
      @keyframes escPBolaAssenta { 0% { transform: translate(var(--dx), var(--dy)); animation-timing-function: cubic-bezier(.5, 0, 1, 1); }
        55% { transform: scale(1.14, .86); animation-timing-function: ease-out; } 78% { transform: translateY(-6px) scale(.97, 1.03); animation-timing-function: ease-in; } 100% { transform: none; } }
      @keyframes escPSoAte { from { visibility: visible; } to { visibility: hidden; } }
      @keyframes escPSoDepois { from { visibility: hidden; } to { visibility: visible; } }
      @keyframes escPApaga { from { opacity: 1; } to { opacity: 0; } }
      @keyframes escPJato { 0% { stroke-dashoffset: 1; opacity: 0; } 1% { opacity: 1; } 12.5%, 83.3% { stroke-dashoffset: 0; } 98% { opacity: 1; } 100% { stroke-dashoffset: -1; opacity: 0; } }
      @keyframes escPListra { 0%, 12% { opacity: 0; } 17%, 78% { opacity: .85; } 83%, 100% { opacity: 0; } }
      @keyframes escPCorre { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -.16; } }
      @keyframes escPBotao { 0% { transform: none; } 7.7%, 84.6% { transform: translateX(-5px) scale(.6); } 100% { transform: none; } }
      @keyframes escPOnda { 0% { transform: scale(.3); opacity: 0; } 15% { opacity: .9; } 100% { transform: scale(1.4); opacity: 0; } }
      @keyframes escPGota { 0% { transform: none; opacity: 0; animation-timing-function: cubic-bezier(.5, 0, 1, 1); } 8% { opacity: 1; }
        80% { transform: translate(var(--dx, 0px), var(--dy)); opacity: 1; } 100% { transform: translate(var(--dx, 0px), var(--dy)) scale(1.3, .5); opacity: 0; } }
      @keyframes escPPo { 0% { transform: scale(.4); opacity: 0; } 12% { opacity: .9; } 100% { transform: translate(var(--dx), var(--dy)) scale(1.3); opacity: 0; } }
      @keyframes escPGrao { 0% { transform: none; opacity: 0; } 6% { opacity: 1; } 35% { transform: translate(calc(var(--dx) * .5), var(--up)); animation-timing-function: ease-in; }
        65%, 85% { transform: translate(var(--dx), var(--dy)); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }
      @keyframes escPFlor { 0% { transform: none; opacity: 0; } 4% { opacity: 1; }
        10% { transform: translate(calc(var(--dx) * .125 + 30px), calc(var(--dy) * .125)) rotate(-20deg); } 30% { transform: translate(calc(var(--dx) * .375 - 30px), calc(var(--dy) * .375)) rotate(20deg); }
        50% { transform: translate(calc(var(--dx) * .625 + 30px), calc(var(--dy) * .625)) rotate(-20deg); } 70% { transform: translate(calc(var(--dx) * .875 - 30px), calc(var(--dy) * .875)) rotate(20deg); }
        80%, 96% { transform: translate(var(--dx), var(--dy)) rotate(0deg); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }
      @keyframes escPReverencia { 0%, 100% { transform: none; } 40%, 55% { transform: rotate(15deg) scale(.96, .8); } }
      @keyframes escPTremula { 0%, 100% { transform: none; } 30% { transform: skewY(-12deg) scaleX(.86); } 70% { transform: skewY(8deg) scaleX(.94); } }
      @keyframes escPBalde { 0% { transform: translateY(-240px); opacity: 0; animation-timing-function: cubic-bezier(.55, 0, 1, 1); } 8% { opacity: 1; }
        70% { transform: none; animation-timing-function: ease-out; } 80% { transform: scale(1.1, .86); opacity: 1; } 100% { transform: translateY(-14px); opacity: 0; } }
      @keyframes escPSombraBalde { 0% { transform: scale(.3); opacity: 0; } 70% { transform: none; opacity: 1; } 80%, 100% { opacity: 0; } }
      @keyframes escPParte { 0% { opacity: 0; } 1% { opacity: 1; transform: scale(1.18, .7); } 45% { transform: scale(.94, 1.07); } 75% { transform: scale(1.02, .98); } 100% { transform: none; opacity: 1; } }
      @keyframes escPDesmorona { 0% { transform: none; opacity: 1; } 100% { transform: scale(1.3, .05); opacity: 0; } }
      @keyframes escPVoa { 0% { transform: none; } 10% { transform: translate(calc(var(--tx) * .3), calc(var(--ty) * .9 - 40px)); }
        25% { transform: translate(var(--tx), var(--ty)); } 33%, 72% { transform: translate(var(--tx), var(--ty)) rotate(var(--ang)); } 80% { transform: translate(var(--tx), var(--ty)); } 90% { transform: translate(calc(var(--tx) * .3), calc(var(--ty) * .9 - 40px)); } 100% { transform: none; } }
      @keyframes escPSombraVoa { 0%, 100% { transform: none; opacity: 1; } 25%, 80% { transform: translateX(var(--tx)) scale(var(--enc)); opacity: var(--op); } }
      @keyframes escPDerrama { 0%, 100% { transform: none; } 28%, 66% { transform: rotate(-38deg); } }
      @keyframes escPCava { 0%, 100% { transform: none; } 30% { transform: rotate(20deg) translateY(6px); } 52% { transform: rotate(-26deg) translateY(-8px); } }`;
    document.head.appendChild(st);
  }

  /** Mexidas curtas: ficam fora do estado guardado (não voltam ao abrir a escola de novo). estado -> { nome } */
  const curtas = new WeakMap();
  const agora = (est, nome) => !!est && (curtas.get(est) || {}).nome === nome;
  /** liga a mexida "nome" por ms e redesenha; no fim, roda fim() (se houver) e redesenha parado */
  function mexida(ctx, nome, ms, fim) {
    const marca = { nome };
    curtas.set(ctx.estado, marca);
    ctx.mudou();
    ctx.depois(ms, () => {
      if (curtas.get(ctx.estado) !== marca) return;    // tocou de novo: a mexida nova cuida do fim
      curtas.delete(ctx.estado);
      if (fim) fim();
      ctx.mudou();
    });
  }
  /** Cada estado desenhado uma vez só (o motor pede o desenho de novo a cada redesenho). */
  const guardados = {};
  const guardado = (chave, fn) => (guardados[chave] != null ? guardados[chave] : (guardados[chave] = fn()));
  /** A sombra da bola é a do chão (o motor a mantém, porque a bola tem física: ctx.sombraEl()). No quique no lugar ela fica no chão e encolhe e clareia nos altos, no compasso de escPQuica. */
  function sombraQuica(ctx) {
    const sh = ctx.sombraEl && ctx.sombraEl();
    if (!sh || !sh.classList.contains('pc-casa-sombra') || !sh.animate) return;
    const base = sh.style.transform || '', op = parseFloat(sh.style.opacity) || 1;
    const q = (t, k, o) => ({ offset: t, transform: `${base} scale(${k})`, opacity: n(op * o) });
    try {
      sh.animate([q(0, 1.1, 1), q(.18, .5, .45), q(.36, 1.1, 1), q(.52, .72, .7), q(.68, 1.05, 1), q(.8, .88, .85), q(.92, 1.02, 1), q(1, 1, 1)],
        { duration: U().duracao(1400), easing: 'ease-in-out' });
    } catch (err) { /* sem animação: a sombra só fica parada */ }
  }
  /** o regador: quanto ele inclina para regar e onde fica o bico depois de inclinar (o bico (89, -102) girado em volta de (0, -40)) */
  const REGA_ANG = 30, BICO_INCLINADO = (() => { const a = REGA_ANG * Math.PI / 180, x = 89, y = -62; return [Math.round(x * Math.cos(a) - y * Math.sin(a)), Math.round(-40 + x * Math.sin(a) + y * Math.cos(a))]; })();
  /** o caminho do regador de agora (estado -> { tx, ty }) */
  const rotas = new WeakMap();
  /** quanto tempo um tomate comido leva para voltar ao pé (ms) */
  const TOMATE_VOLTA = 20000;
  /** a parte k do castelo chegando: o balde virado cai do alto (com a sombra crescendo embaixo), faz "tump" e some;
      no tump a parte aparece amassadinha e assenta, e sobe um pozinho de areia dos lados */
  function chegaParte(k) {
    const [d, cx, baixo, larg] = CASTELO[k], s = Math.max(.45, Math.min(1.2, larg / 80));
    const balde = `<g transform="translate(${cx} ${baixo}) scale(${n(s)})"><g style="transform-box:fill-box;transform-origin:50% 100%;animation:escPBalde .5s both">` +
      `<g transform="translate(0 -70) scale(1 -1)">${baldeSo(COR.azul, false)}</g></g></g>`;
    const somb = `<g transform="translate(${cx} ${baixo + 2})"><g style="transform-box:fill-box;transform-origin:50% 50%;animation:escPSombraBalde .5s both">${fe(0, 0, 40 * s, 6, T, .16)}</g></g>`;
    const parte = `<g style="transform-box:view-box;transform-origin:${cx}px ${baixo}px;animation:escPParte .35s ease-out .35s both">${d + (k === 3 ? bandeira() : '')}</g>`;
    return somb + parte + balde + po(cx - larg / 2 - 4, baixo, '#F2CC6A', .35) + po(cx + larg / 2 + 4, baixo, '#F7DC8A', .37);
  }
  /** coisinhas jogadas para longe (areia, cenouras): cada uma faz um arco e some. pecas = [[desenho, x, y], ...] */
  function joga(pecas, op) {
    return pecas.map(([d, x, y], k) => `<g transform="translate(${n(x)} ${n(y)})"><g style="--dx:${n(acaso(op.dx[0], op.dx[1]))}px;--up:${n(acaso(op.up[0], op.up[1]))}px;--dy:${n(acaso(op.dy[0], op.dy[1]))}px;--gira:${Math.round(acaso(-op.gira, op.gira))}deg;animation:escPJoga ${op.ms}s ease-out ${n(k * (op.passo || .05))}s both">${d}</g></g>`).join('');
  }
  const graoDeAreia = () => c(0, 0, acaso(5, 8), U().escolher(['#F7DC8A', '#F2CC6A', '#E8C878']), 3);
  /** pozinho que sai do chão no ponto (x, y): 3 nuvenzinhas que abrem para os lados e somem (atraso em s) */
  const po = (x, y, cor, atraso = 0) => [[-1, 0], [1, 0], [0, 1]].map(([lado, meio]) =>
    `<g transform="translate(${n(x + lado * 10)} ${n(y - 6)})"><g style="transform-box:fill-box;transform-origin:50% 50%;--dx:${n(lado * acaso(34, 50))}px;--dy:${n(-acaso(10, 22) - meio * 12)}px;animation:escPPo .55s ease-out ${atraso}s both">` +
    `<circle r="${n(acaso(10, 15))}" fill="${cor}" opacity=".9"/></g></g>`).join('');
  /** grãos de areia que saem de (x, y), fazem um arquinho e pousam no chão (y = chao), ficam um instante e somem */
  const graosAteOChao = (qtos, x, y, chao, op) => Array.from({ length: qtos }, (_, k) =>
    `<g transform="translate(${n(x + acaso(-6, 6))} ${n(y)})"><g style="--dx:${n(acaso(op.dx[0], op.dx[1]))}px;--up:${n(acaso(op.up[0], op.up[1]))}px;--dy:${n(chao - y - 4)}px;animation:escPGrao ${op.ms}s linear ${n(op.atraso + k * .05)}s both">${graoDeAreia()}</g></g>`).join('');
  /** uma gota (o (0,0) é a ponta de baixo) */
  const gota = (cor = '#7CC8FF') => p('M0 0 Q -7 -6 0 -18 Q 7 -6 0 0 Z', cor, 2.5);
  /** ondinha na água em (x, y): um anel que abre e some (atraso em s, quantas vezes) */
  const onda = (x, y, atraso, vezes) => `<g transform="translate(${x} ${y})"><g style="transform-box:fill-box;transform-origin:50% 50%;animation:escPOnda .42s ease-out ${atraso}s ${vezes} both">` +
    `<ellipse rx="16" ry="4.5" fill="none" stroke="#fff" stroke-width="3"/></g></g>`;
  /** o jato do bebedouro pelo caminho d: nasce no bico e cresce até a ponta (150 ms), corre com listras claras e
      encolhe do bico para a ponta (os traços com pathLength="1" e stroke-dashoffset, CLEAN_CODE §13).
      naBacia: a ondinha onde ele cai (a ponta do caminho JATO_BACIA). */
  const jato = (d, naBacia) => `<path d="${d}" pathLength="1" fill="none" stroke="#3A9BE0" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 1" style="animation:escPJato 1.2s linear .1s both"/>` +
    `<path d="${d}" pathLength="1" fill="none" stroke="#8FD6FF" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 1" style="animation:escPJato 1.2s linear .1s both"/>` +
    `<g style="animation:escPListra 1.2s linear .1s both"><path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray=".06 .1" style="animation:escPCorre .3s linear infinite"/></g>` +
    (naBacia ? onda(-30, -174, .25, 2) + onda(-30, -174, .46, 1) : '');
  /** gotas que saem de (x, y) e caem até o chão (y = chao), em seguida (atraso em s, passo entre elas em s) */
  const gotasAte = (qtas, x, y, chao, atraso, passo) => Array.from({ length: qtas }, (_, k) =>
    `<g transform="translate(${n(x + acaso(-4, 4))} ${n(y)})"><g style="--dx:${n(acaso(-6, 10))}px;--dy:${n(chao - y + acaso(-3, 3))}px;animation:escPGota .42s linear ${n(atraso + k * passo)}s both">${gota()}</g></g>`).join('');

  // ---- a Pipoca andando por um caminho (escorregar, pular amarelinha, subir e descer na gangorra)
  // O motor só sabe pôr a Pipoca parada num lugar (ctx.pipocaEl() dá o elemento dela). Para ela ir de um ponto a outro, o lugar muda primeiro (ela já
  // fica no ponto final) e uma animação de transform no próprio desenho dela a leva do ponto de partida até lá
  // (quadros relativos ao ponto final: o último é sempre "parada"). Se a animação não existir, ela só aparece lá.
  let animPip = null;
  function pararPipoca() {
    acabarPerfil();
    if (!animPip) return;
    const { a, el } = animPip;
    animPip = null;
    try { a.cancel(); } catch (err) { /* já acabou */ }
    el.style.transformOrigin = '';
  }
  /** caminho: [[dx, dy, graus, t], ...] (px do mundo em relação ao ponto final; t de 0 a 1) */
  function levarPipoca(ctx, caminho, ms, easing = 'linear') {
    pararPipoca();
    const el = ctx.pipocaEl && ctx.pipocaEl();
    if (!el || !el.animate) return;
    try {
      el.style.transformOrigin = '162px 316px';         // os pés dela (o motor põe o desenho 162 à esquerda e 316 acima dos pés)
      const a = el.animate(caminho.map(([dx, dy, g, t]) => ({ transform: `translate(${n(dx)}px, ${n(dy)}px) rotate(${n(g || 0)}deg)`, offset: t })), { duration: U().duracao(ms), easing });
      animPip = { a, el };
      a.onfinish = () => { if (animPip && animPip.a === a) { animPip = null; el.style.transformOrigin = ''; } };
    } catch (err) { console.error(err); }
  }

  // ---- os lugares que mudam de ponto (o motor lê x e y do lugar a cada vez: aqui eles dependem do momento)
  /** escorregador (ver ESC_TOPO, ESC_CHAO e DESCE): embaixo = a descida já começou (o lugar dela é na grama);
      noChao = ela está de pé no chão (a sombra dos pés aparece e a frente da casinha sai de cima dela: na descida e no
      pulinho da bola ela está no ar); emPe = o boneco de frente (escondido durante a descida de perfil) já fica de pé;
      perfil = a descida de lado em andamento ({ pf, frente }); desde = quando ela começou a subir (performance.now()),
      para a frente trocar na hora certa mesmo que o motor peça o desenho da frente de novo no meio do caminho */
  const escorrega = { embaixo: false, noChao: false, emPe: false, perfil: null, desde: 0 };
  /** A volta pela escada: de pé na grama, anda até o pé da escada, sobe os degraus e, lá no alto, dá um pulinho POR
      CIMA da grade para dentro da casinha e senta. Na grama e na escada ela fica na frente de tudo; no alto do pulinho
      (chega: os pés acima do corrimão) a frente volta, sem cobrir nada, e ela desce atrás da grade. */
  const SOBE = (() => {
    const MS = 2800, H = ESC_H, pe = PISO_X0 - 157, topo = PISO_X0 - 17;          // o meio da escada, embaixo e em cima
    const rel = ([x, y], t) => [x - ESC_TOPO.x, y - ESC_TOPO.y, 0, t];
    const cam = [rel([ESC_CHAO.x, ESC_CHAO.y], 0), rel([pe, 10], .5),
      rel([pe + (topo - pe) / 3, -H / 3], .6), rel([pe + (topo - pe) * 2 / 3, -H * 2 / 3], .7), rel([topo, -H], .8),
      rel([-150, -H - 95], .88), rel([ESC_TOPO.x, ESC_TOPO.y], 1)];
    return { MS, cam, naEscada: Math.round(MS * .5), chega: Math.round(MS * .88) };
  })();
  // amarelinha: a Pipoca de pé numa casa (1 a 8) ou no céu; os passos do pulo (o par 4-5 e 7-8 no meio dos dois)
  const AMA_PASSOS = [[42, 0], [126, 0], [210, 0], [294, -8], [294, 10], [378, 0], [462, -8], [462, 10], [568, 0]];
  const amaPe = { passo: 0 };
  // gangorra: a ponta da esquerda sobe e desce (o estado guarda a inclinação; o desenho avisa qual é a de agora)
  let gangInc = -GANG_INC;

  /** A descida de lado (quadros-chave em DESCE e em ESCOLA-ANIMACOES.md): o lugar dela passa a ser a grama e a
      animação a leva de lá de cima até ali. Por cima, o desenho de PERFIL (pipoca.js) faz o resto: vira de perfil
      sentada, escorrega no "uiii", encolhe as pernas no pulinho, pousa em pé com um amassadinho e vira de frente. */
  function descerDeLado(ctx) {
    const D = DESCE, el = ctx.pipocaEl && ctx.pipocaEl(), svg = el && el.firstElementChild;
    Object.assign(escorrega, { embaixo: true, noChao: false, emPe: false });
    mexida(ctx, 'desce', D.MS);                         // (o lugar muda: ela já fica na grama, a animação vem de cima)
    levarPipoca(ctx, D.cam, D.POUSA);
    ctx.mostrar(sombraDoPulo(Math.round(U().duracao(D.SAI))), D.POUSA + 30);
    ctx.depois(D.VIRA, () => ctx.som('escorregar'));
    // no pouso: a sombra dos pés volta (a do pulinho termina igual a ela, no mesmo lugar) e a frente da casinha sai de
    // cima dela; pulo() e o pozinho da grama
    ctx.depois(D.POUSA, () => {
      if (!escorrega.embaixo) return;
      escorrega.noChao = true; escorrega.emPe = true;
      ctx.mudou();
      ctx.som('pulo');
      ctx.mostrar(po(ESC_CHAO.x + 34, 8, '#EEF8E2') + po(ESC_CHAO.x - 34, 8, '#DDF2C8', .04), 700);
    });
    // a cara alegre de frente quando ela termina de virar (depois do fim da mexida, que põe a pose do lugar)
    ctx.depois(D.MS + 30, () => { if (escorrega.embaixo && !escorrega.perfil) ctx.pipocaMomento('feliz', 1100); });
    if (!svg || !PC.pipoca.perfil) return;
    const frente = { el: svg, semSombra: svg.querySelector('[data-p="semSombra"]') };
    const pf = PC.pipoca.perfil(el);
    pf.mostrar(false);
    pf.pose('sentada', true);
    const vez = escorrega.perfil = { pf, frente };
    const ainda = () => escorrega.perfil === vez;
    // A. no alto, vira de perfil sentada, olhando para a rampa; o boneco de frente (escondido) já fica de pé
    PC.pipoca.virada(frente, pf);
    // B. escorrega no "uiii" (bem para trás na parte íngreme; a mola leva uns 100 ms, então troca um pouco antes)
    ctx.depois(D.VIRA - 60, () => ainda() && pf.pose('uiii'));
    ctx.depois(D.ingreme[0] - 100, () => ainda() && pf.pose('uiiiTras'));
    ctx.depois(D.ingreme[1] - 60, () => ainda() && pf.pose('uiii'));
    ctx.depois(D.VIRA, () => { if (ainda()) { escorrega.emPe = true; ctx.mudou(); } });
    // C. sai da ponta encolhendo as pernas; estica para pousar em pé e amassa um pouquinho no chão
    ctx.depois(D.SAI - 30, () => ainda() && pf.pose('salta'));
    ctx.depois(D.POUSA - 90, () => ainda() && pf.pose('pe'));
    ctx.depois(D.POUSA, () => { if (ainda()) { pf.corpo({ agacha: .14 }); ctx.depois(90, () => ainda() && pf.corpo({ agacha: 0 })); } });
    // D. vira de frente, em pé
    ctx.depois(D.POUSA + 180, () => { if (ainda()) PC.pipoca.virada(pf, frente).then(() => { if (ainda()) acabarPerfil(); }); });
  }
  /** a descida de lado acabou (ou foi interrompida: a criança pegou a Pipoca): o perfil sai e o boneco de frente volta */
  function acabarPerfil() {
    const v = escorrega.perfil;
    if (!v) return;
    escorrega.perfil = null;
    v.pf.destruir();
    v.frente.semSombra.getAnimations().forEach(a => a.cancel());
    v.frente.el.style.visibility = '';
  }

  /** de onde a bola veio ao ser solta na plataforma (estado do escorregador -> { dx, dy } do pé dela) */
  const chegadas = new WeakMap();
  /** A bola guardada desce: sai da plataforma rolando (atrás da grade), desce a rampa na frente dela acelerando e, no
      fim da rampa, a bola de verdade volta ao mundo no mesmo quadro em que a do desenho some, voando com a física.
      Com a Pipoca sentada embaixo, ela dá um pulinho e a bola passa por baixo. */
  function rolarBola(ctx) {
    const est = ctx.estado, [, xf, yf] = ROLA.fim;
    mexida(ctx, 'rola', ROLA_MS, () => {
      // a velocidade da descida, para a frente e um pouco para cima (10°), em px/s
      const v = ROLA.vSaida * 1000, g = -10 * Math.PI / 180;
      ctx.devolverItem('bola', xf, yf + BOLA_R, v * Math.cos(g), v * Math.sin(g));
      est.bola = false;                                  // (a mexida redesenha em seguida: sem a bola, no mesmo quadro)
    });
    ctx.depois(ROLA_PLAT, () => ctx.som('escorregar'));
    if (est.pip == null || !escorrega.embaixo || !escorrega.noChao) return;
    // o pulinho (PULA_BOLA): ela já está no alto quando a bola chega no rabo dela (uns 110 antes dos pés) e só desce
    // depois de a bola passar. No ar, a sombra fica no chão (sombraDaBolaPula) e a dos pés some.
    const vx = ROLA.vSaida * Math.cos(10 * Math.PI / 180), x = ESC_CHAO.x - 110;
    const chega = x <= xf ? ROLA.quadros.find(q => q[1] >= x)[0] : ROLA_MS + (x - xf) / vx;
    ctx.depois(Math.max(0, chega - PULA_BOLA.MS * PULA_BOLA.SOBE_ATE + PULA_BOLA.ATRASO), () => {
      if (est.pip == null || !escorrega.embaixo || !escorrega.noChao) return;
      const el = ctx.pipocaEl && ctx.pipocaEl();
      escorrega.noChao = false;
      if (el) el.classList.add('no-ar');                  // (a classe do motor que esconde a sombra dos pés; o lugar diz o mesmo)
      levarPipoca(ctx, PULA_BOLA.cam, PULA_BOLA.MS);
      ctx.mostrar(`<g style="animation:escPPipSombraPula ${U().duracao(PULA_BOLA.MS)}ms linear both"><ellipse rx="${SOMBRA_PIP.rx}" ry="${SOMBRA_PIP.ry}" fill="rgba(58,42,90,.18)"/></g>`, PULA_BOLA.MS);
      ctx.pipocaCara({ feliz: 1, bAbre: .9, bLarg: 16, corar: 1, bO: .5 }, PULA_BOLA.MS + 300);
      PC.som.pulo();
      ctx.depois(PULA_BOLA.MS, () => {
        if (!escorrega.embaixo || escorrega.noChao) return;
        escorrega.noChao = true;
        if (el) el.classList.remove('no-ar');
      });
    });
  }

  /** o regador molhou o canteiro da semana; a cada 3 regadas a planta passa de fase (pronta, só molha: colhe-se no toque) */
  function regarSemana(ctx) {
    const est = ctx.estado, fase = est.fase || 0;
    if (fase >= 3) { mexida(ctx, 'molhado', 1600); return; }
    est.agua = (est.agua || 0) + 1;
    if (est.agua < 3) { mexida(ctx, 'molhado', 1600); return; }
    est.agua = 0;
    est.fase = fase + 1;
    mexida(ctx, 'molhado', 1600);
    ctx.pular();
    ctx.depois(250, () => { ctx.som('acerto'); ctx.particulas('estrela', 0, -170, 5, { dy: -100, espalha: 110 }); });
  }
  /** colhe: as cenouras pulam para fora e o canteiro volta a ser só terra */
  function colher(ctx) {
    const est = ctx.estado;
    est.fase = 0; est.agua = 0;
    ctx.mudou();
    ctx.som('pulo');
    ctx.depois(160, () => ctx.som('festa'));
    ctx.mostrar(joga(SEMANA_X.map(x => [em(0, 0, .9, cenoura()), x, -96]), { dx: [-60, 60], up: [-260, -180], dy: [-40, 20], gira: 200, ms: 1.3, passo: .08 }), 1500);
    ctx.particulas('estrela', 0, -200, 6, { dy: -120, espalha: 140 });
  }

  const ACOES = {
    // bebedouro: o botão afunda e o jato nasce no bico, cresce até a bacia, corre e encolhe do bico para a bacia,
    // com uma última gota. Com a Pipoca em pé no degrau, o jato sobe mais e termina na boca dela, e ela bebe.
    // (0-100 botão afunda · 100-250 o jato cresce · 250-1100 corre · 1100-1300 encolhe e o botão volta · 1350 última gota)
    bebedouro: {
      desenho: est => (agora(est, 'jato') ? guardado('bebedouroJato', () => bebedouro(
        `<g style="transform-box:fill-box;transform-origin:50% 50%;animation:escPBotao 1.3s ease-in-out both">${BEB_BOTAO}</g>`)) : ESC.desenho('bebedouro')),
      // a Pipoca em pé no degrau, debruçada na bacia: o bebedouro fica NA FRENTE dela (a bacia passa na frente do
      // queixo e o bico fica do lado da boca), e o jato, que é do desenho do bebedouro, também
      lugares: [{ x: -54, y: -34, pose: 'normal', noChao: true, alcance: [150, 320, 160], atrasDe: ['bebedouro'] }],
      tocar(ctx) {
        const est = ctx.estado;
        if (agora(est, 'jato')) return;
        const bebe = est.pip != null;
        mexida(ctx, 'jato', 1750);                        // (a mexida redesenha o item: o que vai por cima vem depois)
        ctx.som('clique');
        ctx.depois(100, () => PC.som.jato(1.1));
        // a última gota pinga do bico na bacia e faz uma ondinha
        let s = `<g transform="translate(2 -196)"><g style="--dy:22px;animation:escPGota .2s linear 1.3s both">${gota()}</g></g>` + onda(2, -173, 1.5, 1);
        s = jato(bebe ? JATO_BOCA : JATO_BACIA, !bebe) + s;
        ctx.mostrar(s, 1750);
        if (!bebe) return;
        ctx.olhar();
        ctx.pipocaCara({ cabRot: -6 }, 250);               // (inclina a cabeça para o lado do bico)
        ctx.depois(250, () => ctx.pipocaCara({ palE: 1, palD: 1, fecCurva: 1, bAbre: .45, bLarg: 8, bO: 1, bSorriso: .4, corar: .6, cabRot: -6 }, 850));
        ctx.depois(400, () => PC.som.gole());
        ctx.depois(800, () => PC.som.gole());
        ctx.depois(1150, () => ctx.pipocaCara({ feliz: 1, bAbre: .7, bLarg: 15, corar: .9 }, 1000));
      },
    },
    // amarelinha: as casas acendem de 1 até o céu, contando; com a Pipoca em cima, ela pula de casa em casa
    amarelinha: {
      lugares: [{
        get x() { return AMA_PASSOS[amaPe.passo][0]; },
        get y() { return AMA_PASSOS[amaPe.passo][1]; },
        get pegaX() { return 320 - AMA_PASSOS[amaPe.passo][0]; },     // pega em toda a amarelinha (o meio dela)
        pose: 'normal', noChao: true, alcance: [320, 220, 140],
        aoEntrar() { amaPe.passo = 0; },
        aoSair() { amaPe.passo = 0; pararPipoca(); },
      }],
      tocar(ctx) {
        if (agora(ctx.estado, 'conta')) return;           // ainda contando
        const PASSO = 430, PULO = 300, NC = AMA_PASSOS.length;
        const quando = k => k * PASSO + PULO;             // a hora em que a casa k acende (e ela pousa nela)
        const total = quando(NC - 1);
        // as casas acendem uma por uma (cor forte, número branco), ficam acesas até o fim e apagam juntas em 300
        const acende = (d, cor, k, extra) => `<g style="transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:escPAcende .35s ease-out ${(quando(k) / 1000).toFixed(2)}s both">` +
          p(d, cor, 4).replace(`stroke="${T}"`, `stroke="${tom(cor, -.2)}"`) + (extra || '') + '</g>';
        mexida(ctx, 'conta', total + 200);                // (antes do mostrar: o 1º redesenho troca o <svg> do item)
        ctx.mostrar(`<g style="animation:escPApaga .3s ease-in ${((total + 600) / 1000).toFixed(2)}s both">` +
          AMA_CASAS.map((cs, k) => acende(cs.d, cs.cor, k, numAma(cs.nx, cs.ny, cs.n, '#fff'))).join('') +
          acende(AMA_CEU, COR.lilas, NC - 1, em(6 * AQ + 64, AYM, .7, ESC.icone('estrela'))) + '</g>', total + 950);
        AMA_CASAS.forEach((cs, k) => ctx.depois(quando(k), () => PC.som.contar(cs.n)));
        ctx.depois(total, () => {
          ctx.som('acerto');
          ctx.particulas('estrela', 6 * AQ + 64, -40, 6, { dy: -130, espalha: 120 });
        });
        if (ctx.estado.pip == null) return;
        // a Pipoca vai pulando: de onde está até a casa 1, e de casa em casa até o céu (onde fica)
        const de = AMA_PASSOS[amaPe.passo], fim = AMA_PASSOS[NC - 1];
        amaPe.passo = NC - 1;
        ctx.mudou();                                      // (a Pipoca vai para o céu: o lugar dela mudou)
        const cam = [];
        AMA_PASSOS.forEach((pt, k) => {
          const ant = k ? AMA_PASSOS[k - 1] : de, t0 = (quando(k) - PULO) / total, t1 = quando(k) / total;
          cam.push([ant[0] - fim[0], ant[1] - fim[1], 0, t0]);
          cam.push([(ant[0] + pt[0]) / 2 - fim[0], (ant[1] + pt[1]) / 2 - fim[1] - 70, 0, (t0 + t1) / 2]);
          cam.push([pt[0] - fim[0], pt[1] - fim[1], 0, t1]);
        });
        levarPipoca(ctx, cam, total);
        ctx.pipocaMomento('feliz', total);
        AMA_PASSOS.forEach((pt, k) => ctx.depois(quando(k) - PULO, () => PC.som.pulo()));
        ctx.depois(total + 260, () => ctx.pipocaMomento('comemora', 1200));     // (depois do fim da mexida, que volta a pose do lugar)
      },
    },
    // bola: jogada com o dedo, voa e quica (a física é do motor); o toque faz quicar no lugar
    bola: {
      comPipoca: 'chuta', fisica: { raio: 38 },
      // quicando no lugar: só a bola pula (amassando no chão); a sombra é a do chão, do motor (a bola tem física), e
      // encolhe e clareia quando ela sobe (ver sombraQuica)
      desenho: est => (agora(est, 'quica') ? guardado('bolaQuica', () => `<g style="transform-box:fill-box;transform-origin:50% 100%;animation:escPQuica 1.4s both">${bolaSo()}</g>`) : ESC.desenho('bola')),
      tocar(ctx) {
        if (agora(ctx.estado, 'quica')) return;
        mexida(ctx, 'quica', 1450);
        sombraQuica(ctx);
        ctx.som('pulo'); ctx.depois(500, () => ctx.som('pulo')); ctx.depois(950, () => ctx.som('pulo'));
      },
    },
    // escorregador: com a Pipoca lá em cima, ela escorrega sentada até embaixo; embaixo, ela volta pela escada;
    // a bola solta pela criança na plataforma fica esperando lá em cima (atrás da grade) e desce rolando no toque;
    // sem nada, só uma folhinha desce escorregando e pousa na grama
    escorregador: {
      // est.bola: a bola está guardada lá em cima (o motor marca na bola e.dentro = 'escorregador'; o desenho só recebe
      // o estado do escorregador, por isso ele guarda a marca dele também)
      desenho(est) {
        if (!est || !est.bola) return ESC.desenho('escorregador');
        if (agora(est, 'rola')) {
          const ms = Math.round(U().duracao(ROLA_MS));
          return guardado('escRola' + ms, () => escorregador(bolaRolando(ms), sombraRolando(ms)));
        }
        if (agora(est, 'assenta') && chegadas.get(est)) return escorregador(bolaChegando(chegadas.get(est)));
        return guardado('escBola', () => escorregador(bolaNoTopo()));
      },
      // a bola solta em cima da plataforma (com uma folga boa: é criança soltando) fica lá
      acolhe(ctx, id, ponto) {
        const est = ctx.estado;
        if (id !== 'bola' || est.bola || agora(est, 'rola')) return false;
        const o = ctx.noMundo(0, 0), k = (ctx.noMundo(1, 0).x - o.x) || 1;
        const x = (ponto.x - o.x) / k, y = (ponto.y - o.y) / k;          // o meio da bola, no desenho do escorregador
        if (x < PISO_X0 - 90 || x > PISO_X1 + 10 || y < -ESC_H - 280 || y > -ESC_H + 40) return false;
        est.bola = true;
        // ela vem de onde o dedo soltou e cai pelo menos 20 na plataforma
        chegadas.set(est, { dx: Math.max(-140, Math.min(140, x - BOLA_TOPO.x)), dy: Math.min(-20, y + BOLA_R - BOLA_TOPO.y) });
        mexida(ctx, 'assenta', 260);                      // (o encaixar() é do motor)
        return true;
      },
      lugares: [{
        get x() { return escorrega.embaixo ? ESC_CHAO.x : ESC_TOPO.x; },
        get y() { return escorrega.embaixo ? ESC_CHAO.y : ESC_TOPO.y; },
        get pegaX() { return escorrega.embaixo ? 0 : -60; },          // (solta perto da torre, ela sobe)
        get alcance() { return escorrega.embaixo ? [140, 200, 120] : [260, 340, 360]; },
        // sentada lá em cima (e o boneco de frente, escondido, na descida até ela virar de perfil); de pé na grama
        get pose() { return escorrega.embaixo && escorrega.emPe ? 'normal' : 'sentada'; },
        get noChao() { return escorrega.noChao; },
        // em cima e na rampa ela fica atrás da frente (a mesma do desenho, por cima dela); de pé na grama, longe da
        // rampa, a frente sai. Na volta pela escada a frente volta no alto do pulinho por cima da grade: ver SOBE.
        frente(est) {
          if (!agora(est, 'sobe')) return escorrega.noChao ? '' : frenteDaCasinha();
          const chega = Math.round(U().duracao(SOBE.chega) - (performance.now() - escorrega.desde));
          if (chega <= 0) return frenteDaCasinha();
          return `<g style="animation:escPSoDepois ${chega}ms step-end both">${frenteDaCasinha()}</g>`;
        },
        aoEntrar() { Object.assign(escorrega, { embaixo: false, noChao: false, emPe: false, desde: 0 }); },
        aoSair() { Object.assign(escorrega, { embaixo: false, noChao: false, emPe: false, desde: 0 }); pararPipoca(); },
      }],
      tocar(ctx) {
        const est = ctx.estado;
        if (agora(est, 'desce') || agora(est, 'sobe') || agora(est, 'rola') || agora(est, 'assenta')) return;
        // (a marca do escorregador segue a do motor: quem diz se a bola está lá é a própria bola)
        if (!!est.bola !== ctx.guarda('bola')) { est.bola = ctx.guarda('bola'); ctx.mudou(); }
        const emCima = est.pip != null && !escorrega.embaixo;
        // a Pipoca lá em cima escorrega primeiro (a bola fica); sem ela lá em cima, a bola desce
        if (est.bola && !emCima) { rolarBola(ctx); return; }
        if (est.pip == null) {
          if (agora(est, 'folha')) return;
          mexida(ctx, 'folha', 1700);                    // (só para não somar toques: o desenho não muda)
          ctx.som('pagina');
          ctx.mostrar(`<g style="animation:escPFolhaOp 1.6s linear both"><g style="animation:escPFolha 1.6s cubic-bezier(.45, 0, .75, 1) both">` +
            `${em(0, 0, 1.8, p('M-12 8 Q -14 -12 12 -12 Q 12 10 -12 8 Z', '#5CC84A', 3.5) + l('M-10 6 L 8 -8', '#3E9A36', 2.5))}</g></g>`, 1650);
          return;
        }
        if (!escorrega.embaixo) { descerDeLado(ctx); return; }
        // volta lá para cima (ver SOBE): anda na grama (com a sombra nos pés) até a escada; os degraus fazem clique e o
        // pulinho para dentro da casinha faz pulo
        const MS = SOBE.MS, el = ctx.pipocaEl && ctx.pipocaEl();
        Object.assign(escorrega, { embaixo: false, noChao: true, emPe: false, desde: performance.now() });
        mexida(ctx, 'sobe', MS);                        // (no fim ela volta a ficar sentada, no mesmo quadro em que chega)
        levarPipoca(ctx, SOBE.cam, MS);
        ctx.pipocaMomento('normal', MS);
        // no pé da escada ela sai do chão: a sombra dos pés some (como no resto da subida)
        ctx.depois(SOBE.naEscada, () => {
          if (escorrega.embaixo || !escorrega.noChao) return;
          escorrega.noChao = false;
          if (el) el.classList.add('no-ar');
        });
        [.6, .7, .8].forEach(t => ctx.depois(MS * t, () => ctx.som('clique')));
        ctx.depois(MS * .82, () => ctx.som('pulo'));
      },
    },
    // balanço: a Pipoca senta num dos dois assentos; o toque faz balançar (e parar); vazio, o assento só balança um pouco
    balanco: {
      desenho(est) {
        const vai = est && est.vai && est.pip != null ? est.pip : -1, solta = agora(est, 'solta');
        if (vai < 0 && !solta) return ESC.desenho('balanco');
        const mexe = BAL_X.map((x, k) => (k === vai ? 'vai' : solta ? 'solta' : ''));
        return guardado('balanco|' + mexe.join(','), () => balanco(mexe));
      },
      lugares: BAL_X.map(x => ({
        x, y: -66, pose: 'balanca', alcance: [80, 320, 190],
        mexe: (est, info) => (est && est.vai ? { tipo: 'gira', graus: BAL_GRAUS, pivo: [x, -BAL_H], ms: BAL_MS } : null),
        aoSair(ctx) { delete ctx.estado.vai; },
      })),
      tocar(ctx) {
        const est = ctx.estado;
        if (est.pip == null) {
          mexida(ctx, 'solta', 1700);
          ctx.som('rangido');
          return;
        }
        est.vai = !est.vai;
        ctx.som(est.vai ? 'pulo' : 'soltar');
        if (est.vai) { ctx.pipocaCara({ feliz: 1, bAbre: .8, bLarg: 16 }, 1400); ctx.depois(BAL_MS, () => { if (est.vai) ctx.som('rangido'); }); }
        ctx.mudou();
      },
    },
    // gangorra: uma ponta sobe e a outra desce (e assim por diante); a Pipoca, sentada na ponta da esquerda, vai junto
    gangorra: {
      desenho(est) {
        const inc = est && est.virada ? GANG_INC : -GANG_INC;
        gangInc = inc;
        if (agora(est, 'vira')) return guardado('gangorra' + inc, () => gangorra(inc, -inc));
        return inc === -GANG_INC ? ESC.desenho('gangorra') : guardado('gangorraVirada', () => gangorra(inc));
      },
      lugares: [{
        get x() { return pontaGangorra(gangInc).x; },
        get y() { return pontaGangorra(gangInc).y; },
        pose: 'sentada', alcance: [130, 300, 200],
        aoSair() { pararPipoca(); },
      }],
      tocar(ctx) {
        const est = ctx.estado, antes = pontaGangorra(est.virada ? GANG_INC : -GANG_INC);
        est.virada = !est.virada;
        mexida(ctx, 'vira', 500);
        ctx.som('rangido');
        const agoraPt = pontaGangorra(gangInc);
        if (est.pip != null) {
          levarPipoca(ctx, [[antes.x - agoraPt.x, antes.y - agoraPt.y, 0, 0], [0, 0, 0, 1]], 450, 'cubic-bezier(.5, 0, .3, 1.3)');
          if (agoraPt.y < antes.y) ctx.pipocaCara({ feliz: 1, bAbre: .9, bLarg: 16, corar: .9 }, 900);
        }
        // a ponta que bate no chão dá um pulinho de poeira
        ctx.depois(380, () => { ctx.som('pulo'); ctx.particulas('estrela', est.virada ? 300 : -300, -10, 2, { dy: -60, espalha: 50 }); });
      },
    },
    // ipê: 7 florzinhas se soltam de dentro da copa, caem balançando como folha e param no chão (400) antes de sumir
    ipe: {
      tocar(ctx) {
        if (agora(ctx.estado, 'flores')) return;
        ctx.som('pagina');
        const flor = () => em(0, 0, 1, c(0, -6, 7, '#C38BEB', 2.5) + c(6, 2, 7, '#B57BE6', 2.5) + c(-6, 2, 7, '#D9B3F5', 2.5) + c(0, 0, 3, COR.amarelo, 0), Math.round(acaso(0, 120)));
        let fim = 0;
        // saem da metade esquerda da copa e pousam na grama à esquerda da caixa de areia (embaixo da caixa e do
        // canteiro elas ficariam escondidas)
        const flores = Array.from({ length: 7 }, (_, k) => {
          const [x, y, rr] = COPA[[0, 6, 3, 0, 6, 3, 0][k]], px = x + acaso(-.5, .3) * rr, py = y + acaso(-.3, .5) * rr;
          const dx = -255 - k * 13 - px, dy = acaso(22, 30) - py, ms = 2400 + acaso(-150, 150), atraso = k * 120;     // (80% do tempo caindo; 16% parada no chão)
          fim = Math.max(fim, atraso + ms);
          return `<g transform="translate(${n(px)} ${n(py)})"><g style="--dx:${n(dx)}px;--dy:${n(dy)}px;animation:escPFlor ${Math.round(ms)}ms ease-in-out ${atraso}ms both">${flor()}</g></g>`;
        }).join('');
        mexida(ctx, 'flores', fim + 100);
        ctx.mostrar(flores, fim + 50);
      },
    },
    // caixa de areia: cada toque vira um balde de areia que cai e faz "tump"; sai uma parte do castelo (a base, a torre
    // da esquerda, a da direita, a bandeirinha). Pronto, a bandeira tremula; o toque seguinte desmorona e começa de novo.
    // (0-350 o balde cai · 350 tump: som, pozinho e a parte chega amassadinha · 420-500 o balde some)
    caixaDeAreia: {
      desenho(est) {
        const passo = (est && est.castelo) || 0, mx = (curtas.get(est) || {}).nome;
        if (mx === 'monta') return guardado('areiaMonta' + passo, () => caixaDeAreia(passo - 1, chegaParte(passo - 1)));
        if (mx === 'tremula') return guardado('areiaTremula', () => caixaDeAreia(3, CASTELO[3][0] + bandeira(true)));
        if (mx === 'cai') return guardado('areiaCai', () => caixaDeAreia(0, `<g style="transform-box:view-box;transform-origin:-90px -74px;animation:escPDesmorona .3s ease-in both">${partesCastelo(4)}</g>` +
          po(-130, -76, '#F2CC6A') + po(-50, -76, '#F7DC8A', .05)));
        return passo ? guardado('areia' + passo, () => caixaDeAreia(passo)) : ESC.desenho('caixaDeAreia');
      },
      tocar(ctx) {
        const est = ctx.estado, passo = est.castelo || 0;
        if (agora(est, 'monta') || agora(est, 'tremula') || agora(est, 'cai')) return;
        if (passo >= 4) {
          mexida(ctx, 'cai', 380, () => { est.castelo = 0; });
          ctx.som('soltar');
          return;
        }
        est.castelo = passo + 1;
        mexida(ctx, 'monta', 700, () => {
          if (est.castelo < 4) return;
          ctx.som('acerto');
          mexida(ctx, 'tremula', 1450);
        });
        ctx.som('pegar');
        ctx.depois(350, () => ctx.som('pulo'));
      },
    },
    // baldinho: inclina para o lado, derrama um tiquinho de areia que cai no chão e some, e volta
    baldinho: {
      desenho: est => (agora(est, 'derrama') ? guardado('baldeDerrama', () => sombra(0, 2, 34, 5) +
        `<g style="transform-box:view-box;transform-origin:-26px 0px;animation:escPDerrama .9s ease-in-out both">${baldeSo()}</g>`) : ESC.desenho('baldinho')),
      tocar(ctx) {
        if (agora(ctx.estado, 'derrama')) return;
        mexida(ctx, 'derrama', 1250);
        ctx.som('pegar');
        // a boca do balde inclinado (38° em volta do pé da esquerda) fica perto de (-78, -48)
        ctx.mostrar(graosAteOChao(5, -78, -46, 0, { dx: [-30, -8], up: [-36, -30], ms: .7, atraso: .28 }), 1200);
      },
    },
    // pazinha: cava (inclina para dentro e para fora) e joga um pouquinho de areia, que cai no chão
    pazinha: {
      desenho: est => (agora(est, 'cava') ? guardado('pazinhaCava', () => `<g style="transform-box:view-box;transform-origin:0px 10px;animation:escPCava .9s ease-in-out both">${pazinha()}</g>`) : ESC.desenho('pazinha')),
      tocar(ctx) {
        if (agora(ctx.estado, 'cava')) return;
        mexida(ctx, 'cava', 1300);
        ctx.som('pegar');
        ctx.mostrar(graosAteOChao(5, -10, -14, 0, { dx: [-20, -6], up: [-110, -80], ms: .75, atraso: .42 }), 1250);
      },
    },
    // girassóis: a cabeça faz uma reverência (inclina 15° no talo e volta) e as pétalas balançam
    girassolAlto: {
      desenho: est => (agora(est, 'reverencia') ? guardado('girassolAltoReverencia', () => girassol(420, true)) : ESC.desenho('girassolAlto')),
      tocar(ctx) { if (agora(ctx.estado, 'reverencia')) return; mexida(ctx, 'reverencia', 950); ctx.som('piu'); },
    },
    girassol: {
      desenho: est => (agora(est, 'reverencia') ? guardado('girassolReverencia', () => girassol(360, true)) : ESC.desenho('girassol')),
      tocar(ctx) { if (agora(ctx.estado, 'reverencia')) return; mexida(ctx, 'reverencia', 950); ctx.som('piu'); },
    },
    // canteiro de alface: as folhas balançam
    canteiroAlface: {
      desenho: est => (agora(est, 'mexe') ? guardado('alfaceMexe', () => canteiro('alface', true)) : ESC.desenho('canteiroAlface')),
      tocar(ctx) { mexida(ctx, 'mexe', 1000); ctx.som('pagina'); ctx.particulas('folha', 0, -130, 2, { dy: -80, espalha: 70 }); },
    },
    // tomateiro: o toque balança as folhas; os tomates maduros saem no dedo e a Pipoca come (voltam depois de um tempo)
    tomateiro: {
      desenho(est) {
        const tem = TOMATES.map((_, k) => !(est && (est.solta === 't' + k || (est.comido && est.comido[k] > Date.now()))));
        const mexe = agora(est, 'mexe'), chave = tem.map(Number).join('') + (mexe ? 'm' : '');
        return chave === '1111' ? ESC.desenho('tomateiro') : guardado('tomateiro' + chave, () => tomateiro(mexe, tem));
      },
      solta: TOMATES.reduce((o, [x, y], k) => {
        o['t' + k] = {
          tipo: 'comida', cor: '#FF5A4E', escala: 1.6, gancho: [x, y], desenho: () => tomate(),
          // comido: fica fora do pé por um tempo e volta (o desenho confere a hora; o depois só redesenha)
          comido(ctx) {
            const est = ctx.estado;
            est.comido = (est.comido || []).slice();
            est.comido[k] = Date.now() + TOMATE_VOLTA;
            ctx.depois(TOMATE_VOLTA + 50, () => ctx.mudou());
          },
        };
        return o;
      }, {}),
      tocar(ctx) {
        if (agora(ctx.estado, 'mexe')) return;
        mexida(ctx, 'mexe', 1050);
        ctx.som('pagina');
      },
    },
    // o canteiro da semana: o toque balança a planta (a rega é do regador); pronta (fase 3), o toque colhe
    canteiroSemana: {
      desenho(est) {
        const fase = (est && est.fase) || 0, molhado = agora(est, 'molhado'), mexe = agora(est, 'mexe');
        return fase || molhado ? guardado(`semana${fase}${molhado ? 'm' : ''}${mexe ? 'x' : ''}`, () => canteiroSemana(fase, molhado, mexe)) : ESC.desenho('canteiroSemana');
      },
      tocar(ctx) {
        const fase = ctx.estado.fase || 0;
        if (fase >= 3) { colher(ctx); return; }
        if (!fase || agora(ctx.estado, 'mexe')) { ctx.som('clique'); return; }      // (só terra: nada para balançar)
        mexida(ctx, 'mexe', 1000);
        ctx.som('pagina');
      },
    },
    // regador: perto do canteiro da semana (até 600 px), voa até ficar em cima dele, inclina, as gotas saem do bico e
    // caem na terra, e volta; conta uma regada. Longe, inclina no lugar e derrama umas gotas no chão.
    // (0-400 sobe e vai · 400-1200 inclina e rega · 1200-1600 volta)
    regador: {
      desenho(est) {
        const rt = agora(est, 'rega') && rotas.get(est);
        if (!rt) return ESC.desenho('regador');
        // a sombra fica no chão: anda embaixo dele e encolhe e clareia enquanto ele está no alto
        const alto = rt.ty < -40;
        return guardado(`regador${rt.tx}|${rt.ty}`, () => `<g style="transform-box:fill-box;transform-origin:50% 50%;--tx:${rt.tx}px;--enc:${alto ? .55 : .9};--op:${alto ? .4 : .8};animation:escPSombraVoa 1.6s ease-in-out both">${sombra(0, 2, 60, 6)}</g>` +
          `<g style="transform-box:view-box;transform-origin:0px -40px;--tx:${rt.tx}px;--ty:${rt.ty}px;--ang:${REGA_ANG}deg;animation:escPVoa 1.6s ease-in-out both">${regadorSo()}</g>`);
      },
      tocar(ctx) {
        const est = ctx.estado;
        if (agora(est, 'rega')) return;
        const eu = ctx.noMundo(0, 0), k = (ctx.noMundo(1, 0).x - eu.x) || 1;
        const semana = ctx.perto(600).find(o => o.id === 'canteiroSemana');
        let rt, chao;
        if (semana) {
          // o bico (depois de inclinar) fica 110 acima do meio da terra do canteiro
          const sc = semana.contexto(), w = sc.noMundo(0, 0), sx = Math.round((w.x - eu.x) / k), sy = Math.round((w.y - eu.y) / k);
          rt = { tx: sx - BICO_INCLINADO[0], ty: sy - 78 - 110 - BICO_INCLINADO[1] };
          chao = sy - 76;
          ctx.depois(720, () => regarSemana(sc));
        } else {
          rt = { tx: 0, ty: -12 };
          chao = 0;
        }
        rotas.set(est, rt);
        mexida(ctx, 'rega', 1650);
        ctx.som('pegar');
        ctx.depois(560, () => ctx.som('regar'));
        ctx.mostrar(gotasAte(6, rt.tx + BICO_INCLINADO[0], rt.ty + BICO_INCLINADO[1], chao, .56, .1), 1600);
      },
    },
  };

  ESC.partes.patio = {
    fundo, objetos,
    catalogo: {
      bebedouro, amarelinha, bola: () => bola(), escorregador, balanco: () => balanco(), gangorra: () => gangorra(), arvore, caixaDeAreia: () => caixaDeAreia(),
      baldinho: () => baldinho(), pazinha: () => pazinha(), canteiro, canteiroSemana, tomateiro: () => tomateiro(), girassol, regador: () => regador(), placaHorta,
    },
    itens: itens(ESC.L.patio),
    acoes: ACOES,
    // a borda de madeira da caixa de areia (o baldinho e a pazinha podem ficar em cima dela)
    apoios: { caixaDeAreia: [[-200, 200, -68]] },
  };
})();
