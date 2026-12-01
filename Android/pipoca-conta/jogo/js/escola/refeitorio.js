/* Escola — o BANHEIRINHO e o REFEITÓRIO (o dia anda nessa ordem: lava as mãos, depois o lanche).
   Banheiro: duas pias baixinhas com o espelho comprido, a prateleira das escovas em cima dele (um copinho para cada
   amigo da turma, com o símbolo dele), as toalhinhas (uma de cada, com o símbolo bordado) e o vasinho atrás de um
   biombo colorido (o vaso não fica à mostra no meio de tudo).
   Refeitório: pia baixa (lavar as mãos antes do lanche), filtro de água com as canequinhas, janela, cartaz das frutas
   e a mesa comprida com seis banquinhos (a turma inteira, com a Pipoca) e a lancheira de cada um.
   Quase tudo é ITEM tocável (ver "Os itens" em base.js); só a janela e o cartaz ficam no cenário.
   As animações seguem ESCOLA-ANIMACOES.md (quadros-chave, pivôs e sons de cada item). */
(function () {
  'use strict';
  const { T, r, c, e, p, l, f, fr, fe, brilho, tom, em, sombra } = CASA;
  const ESC = window.ESCOLA, COR = ESC.COR;
  const AGUA = '#8FD0FF';

  // ================================================================ ajudantes das animações
  // Cada movimento é um desenho do item com a parte que se mexe animada em CSS: ao trocar o desenho (ctx.mudou), a
  // animação começa do zero, e o último quadro é o desenho parado seguinte. Os quadros-chave ficam numa folha de estilo
  // pequena, posta uma vez só.
  if (typeof document !== 'undefined' && !document.getElementById('esc-refeitorio-css')) {
    const css = document.createElement('style');
    css.id = 'esc-refeitorio-css';
    css.textContent = [
      '@keyframes escRGira{from{transform:rotate(0)}to{transform:rotate(var(--a))}}',
      '@keyframes escRDesgira{from{transform:rotate(var(--a))}to{transform:rotate(0)}}',
      '@keyframes escRNasce{from{transform:scaleY(0)}to{transform:scaleY(1)}}',
      '@keyframes escRSome{from{transform:scaleY(1)}to{transform:scaleY(0)}}',
      '@keyframes escRAparece{from{opacity:0}to{opacity:1}}',
      // a gota: escondida até cair, cai acelerando e some ao chegar
      '@keyframes escRGota{0%{opacity:0;transform:none}5%{opacity:1;transform:none}90%{opacity:1;transform:translateY(var(--d))}100%{opacity:0;transform:translateY(var(--d))}}',
      // a torneirinha do filtro: abre, fica aberta enquanto a caneca enche e fecha
      '@keyframes escRTorneirinha{0%{transform:rotate(0)}9%{transform:rotate(70deg)}82%{transform:rotate(70deg)}91%,100%{transform:rotate(0)}}',
      '@keyframes escRMarola{20%{transform:rotate(-8deg)}45%{transform:rotate(6deg)}70%{transform:rotate(-3deg)}88%{transform:rotate(1deg)}}',
      '@keyframes escREscova{0%,100%{transform:none}40%{transform:translateY(-14px) rotate(6deg)}75%{transform:none}87%{transform:translateY(-2px)}}',
      '@keyframes escRToalha{15%{transform:rotate(10deg)}35%{transform:rotate(-7deg)}55%{transform:rotate(4.5deg)}75%{transform:rotate(-2deg)}90%{transform:rotate(.8deg)}}',
      '@keyframes escRBotao{0%{transform:none}11%{transform:translateY(6px)}89%{transform:translateY(6px)}100%{transform:none}}',
      '@keyframes escRTreme{0%,100%{transform:none}10%,50%,90%{transform:translateX(2px)}30%,70%{transform:translateX(-2px)}}',
      '@keyframes escRBrilho{from{transform:translateX(0)}to{transform:translateX(var(--d))}}',
      // o banquinho arrastado para trás: escorrega 14 com os pés da frente levantando 3° (gira nos pés de trás)
      '@keyframes escRBanco{0%,100%{transform:none}35%{transform:translateX(-14px) rotate(-3deg)}70%{transform:translateX(-4px) rotate(-1deg)}}',
      '@keyframes escRBancoChao{0%,100%{transform:none}35%{transform:translateX(-14px)}70%{transform:translateX(-4px)}}',
      // o tampo da mesa: dois "toc" (aos 0 e aos 180 de 400)
      '@keyframes escRToc{0%,30%,45%,75%,100%{transform:none}10%,55%{transform:translateY(3px)}}',
      '@keyframes escRPulinho{0%,100%{transform:none}45%{transform:translateY(-6px)}}',
      // a tampa da lancheira: a frente deita para trás (some de lado) e o lado de dentro levanta, passa um pouco e volta
      '@keyframes escRTampaAbre{0%{transform:scaleY(.001)}70%{transform:scaleY(1.12)}100%{transform:scaleY(1)}}',
      '@keyframes escRSobe{from{transform:translateY(10px)}to{transform:none}}',
      '@keyframes escRDesce{from{transform:none;opacity:1}to{transform:translateY(10px);opacity:0}}',
      '@keyframes escRFecho{from{transform:scaleY(1)}to{transform:scaleY(-.7)}}',
      '@keyframes escRFechoVolta{from{transform:scaleY(-.7)}to{transform:scaleY(1)}}',
      // as frutas: pulam, caem de volta e amassam um pouquinho no fundo da fruteira
      '@keyframes escRFruta{0%,100%{transform:none}35%{transform:translateY(-16px)}62%{transform:none}76%{transform:scale(1.1,.86)}90%{transform:scale(.97,1.03)}}',
      '@keyframes escRCaiNaFruteira{0%{transform:translateY(-46px);opacity:0}12%{opacity:1}65%{transform:none}80%{transform:scale(1.12,.84)}100%{transform:none}}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(css);
  }
  /** estilo de uma animação CSS (ms) que segura o primeiro quadro até começar e o último no fim */
  const anim = (nome, ms, atraso = 0, curva = 'ease-out', extra = '') => `animation:${nome} ${ms}ms ${curva} ${atraso}ms both;${extra}`;
  /** um grupo que gira ou estica em volta do ponto (px, py) do desenho (o pivô de verdade: a dobradiça, o bico...) */
  const piv = (px, py, estilo, conteudo) =>
    `<g transform="translate(${px} ${py})"><g style="transform-box:view-box;transform-origin:0 0;${estilo}"><g transform="translate(${-px} ${-py})">${conteudo}</g></g></g>`;
  /** um grupo que se mexe em volta da própria caixa (ox, oy em %): para as frutas amassarem no próprio pé */
  const caixa = (ox, oy, estilo, conteudo) => `<g style="transform-box:fill-box;transform-origin:${ox}% ${oy}%;${estilo}">${conteudo}</g>`;
  /** cada desenho de estado é montado uma vez só (o motor pede o desenho a cada redesenho) */
  const guardados = {};
  const variante = (chave, fazer) => guardados[chave] || (guardados[chave] = fazer());

  // Os movimentos de um instante (a tampa abrindo, as escovas pulando) ficam fora do estado guardado: a escola nunca
  // reabre no meio de uma animação.
  const fase = new WeakMap();
  const faseDe = e => (e && fase.get(e)) || null;
  /** põe o item na fase "qual" por ms (redesenha) e depois volta ao desenho parado; fim() roda antes do redesenho */
  function momento(ctx, qual, ms, fim) {
    const est = ctx.estado, tok = { qual };
    fase.set(est, tok);
    ctx.mudou();
    ctx.depois(ms, () => { if (fase.get(est) !== tok) return; fase.delete(est); if (fim) fim(); ctx.mudou(); });
    return tok;
  }
  const emFase = (e, qual) => { const f = faseDe(e); return !!f && f.qual === qual; };

  /** O fio de água de um bico em (x, y0) até y1: a água com listras claras descendo (corre sem parar). */
  const fio = (x, y0, y1, w = 10) => r(x - w / 2, y0, w, y1 - y0, AGUA, w / 2, 3) +
    `<path class="casa-escorre" d="M${x} ${y0 + 4} V ${y1 - 3}" stroke="#fff" stroke-width="${Math.max(2, w / 4)}" stroke-linecap="round" stroke-dasharray="8 12"/>`;
  /** uma gota que se solta de (x, y) e cai d (depois de atraso ms) */
  const gota = (x, y, d, atraso, ms = 200) =>
    `<g style="${anim('escRGota', ms, atraso, 'ease-in', `--d:${d}px;`)}"><path d="M${x} ${y - 7} Q ${x + 5} ${y} ${x} ${y + 4} Q ${x - 5} ${y} ${x} ${y - 7} Z" fill="${AGUA}" stroke="${T}" stroke-width="2"/></g>`;
  /** A alavanca de uma torneira (pivô em x, y), apontando para cima e à direita; aberta = girada 90°. */
  const alavanca = (x, y, cor) => l(`M${x} ${y} l 13 -13`, T, 10) + l(`M${x} ${y} l 13 -13`, cor, 4) + c(x + 13, y - 13, 5, cor, 3) + c(x, y, 7, cor, 4);
  /** a alavanca no estado: '' fechada, 'aberta', 'abre' (girando para abrir), 'fecha' (voltando) */
  const manopla = (x, y, cor, est) => {
    const a = alavanca(x, y, cor);
    if (est === 'aberta') return piv(x, y, 'transform:rotate(90deg)', a);
    if (est === 'abre') return piv(x, y, anim('escRGira', 150, 0, 'ease-in-out', '--a:90deg;'), a);
    if (est === 'fecha') return piv(x, y, anim('escRDesgira', 150, 0, 'ease-in-out', '--a:90deg;'), a);
    return a;
  };

  /** Onde estão as mãos da Pipoca, no desenho do item (para as bolhinhas saírem delas). */
  function maosDaPipoca(ctx) {
    const pe = ctx.pipocaEl && ctx.pipocaEl(), it = ctx.el && ctx.el();
    if (!pe || !it || !it.viewBox) return null;
    const maos = ['eM', 'dM'].map(k => pe.querySelector(`[data-p="${k}"]`)).filter(Boolean);
    if (!maos.length) return null;
    let sx = 0, sy = 0;
    maos.forEach(m => { const b = m.getBoundingClientRect(); sx += b.left + b.width / 2; sy += b.top + b.height / 2; });
    sx /= maos.length; sy /= maos.length;
    const rc = it.getBoundingClientRect(), vb = it.viewBox.baseVal, k = (ctx.noMundo(1, 0).x - ctx.noMundo(0, 0).x) || 1;
    if (!rc.width || !rc.height) return null;
    return { x: ((sx - rc.left) / rc.width * vb.width + vb.x) / k, y: ((sy - rc.top) / rc.height * vb.height + vb.y) / k };
  }

  /**
   * A ação de uma pia de criança: tocar abre a torneira (a alavanca gira e o fio de água nasce no bico e cresce até a
   * cuba); tocar de novo fecha (o fio se desprende do bico e cai, com uma última gota). A Pipoca fica em pé ao lado
   * (lugar no chão) e, com a água correndo, lava as mãos: as bolhinhas saem das mãos dela.
   * bica = [x, y do bico, y da cuba]; desenhar(m) = a pia com a alavanca no estado m; lugarX = onde a Pipoca fica;
   * torneira(m) = só o cano e a alavanca: com ela no lugar, a torneira e a água são desenhadas de novo POR CIMA dela
   * (lugar.frente), nas mesmas posições, para a água cair nas mãos dela e não atrás da orelha.
   */
  function acaoPia(id, [bx, by, cuba], desenhar, lugarX, torneiraArte) {
    const lavando = new WeakMap();
    // enquanto ela lava, a cada pouco saem duas ou três bolhinhas das mãos (só com a água aberta e ela no lugar)
    function lavar(ctx) {
      const est = ctx.estado, vez = (lavando.get(est) || 0) + 1;
      lavando.set(est, vez);
      const bolhas = () => {
        if (lavando.get(est) !== vez || !est.ligado || est.pip == null) return;
        const m = maosDaPipoca(ctx);
        if (m) { ctx.particulas('bolha', m.x, m.y, 3, { dy: -55, espalha: 26, ms: 900, seguidas: 200 }); ctx.som('bolha'); }
        ctx.depois(1700, bolhas);
      };
      ctx.depois(350, bolhas);
    }
    function torneira(ctx) {
      const est = ctx.estado;
      est.ligado = !est.ligado;
      ctx.som('clique');
      momento(ctx, est.ligado ? 'abre' : 'fecha', est.ligado ? 320 : 560);
      if (est.ligado) lavar(ctx);
    }
    const alavancaDe = est => { const f = faseDe(est); return f ? f.qual : (est.ligado ? 'aberta' : ''); };
    function agua(est) {
      if (emFase(est, 'fecha')) {
        // o fio solta do bico: encolhe para baixo, até a cuba; aos 300 a última gota cai do bico
        return piv(bx, cuba, anim('escRSome', 200, 0, 'ease-in'), fio(bx, by, cuba)) + gota(bx, by + 6, cuba - by - 10, 300, 220);
      }
      if (!est.ligado) return '';
      const onda = `<g class="casa-pulsa" style="animation-duration:.5s">${fe(bx, cuba, 15, 3.5, AGUA)}</g>`;
      if (emFase(est, 'abre')) return piv(bx, by, anim('escRNasce', 150, 150, 'ease-in'), fio(bx, by, cuba)) + `<g style="${anim('escRAparece', 80, 290)}">${onda}</g>`;
      return fio(bx, by, cuba) + onda;
    }
    return {
      somLigado: est => (est.ligado ? 'agua' : null),
      desenho: est => { const m = alavancaDe(est); return m ? variante(id + '-' + m, () => desenhar(m)) : ESC.desenho(id); },
      sobre: agua,
      lugares: [{
        x: lugarX, y: 0, noChao: true, alcance: [130, 320, 120],
        pose: (info, est) => (est.ligado ? 'lava' : 'normal'),
        frente: est => torneiraArte(alavancaDe(est)) + agua(est),
        aoEntrar(ctx) { if (ctx.estado.ligado) lavar(ctx); },
        tocar: torneira,
      }],
      tocar: torneira,
    };
  }

  // ================================================================ REFEITÓRIO
  function fundoRefeitorio(L) {
    const { x0, x1, topo, piso } = L, ch = piso - 40, W = x1 - x0;
    let s = fr(x0, topo, W, ch - topo, '#FFF0DF');
    // bolinhas de laranja clarinho na parede
    let i = 0;
    for (let y = topo + 120; y < ch - 320; y += 80, i++) for (let x = x0 + 40 + (i % 2) * 50; x < x1 - 20; x += 100) s += fe(x, y, 9, 9, '#FFE0C2');
    // meia parede de azulejo verde-menta em xadrez
    const az = ch - 280;
    s += fr(x0, az, W, ch - az, '#E6FAF0');
    for (let y = az, row = 0; y < ch; y += 40, row++) for (let x = x0 + (row % 2) * 40; x < x1; x += 80) s += fr(x, y, 40, 40, '#BDEFD6');
    for (let y = az + 40; y < ch; y += 40) s += l(`M${x0} ${y} H ${x1}`, '#A8E2C4', 2);
    s += r(x0 - 4, az - 10, W + 8, 20, COR.turquesa, 6, 4);
    s += fr(x0, topo, W, 24, '#FFFFFF') + l(`M${x0} ${topo + 24} H${x1}`, '#F0D8BC', 4);
    // piso de lajotinha cor de pêssego
    s += fr(x0, ch, W, 80, '#FBD9C4');
    for (let row = 0; row < 2; row++) for (let x = x0 + (row % 2) * 60, k = 0; x < x1; x += 120, k++) s += fr(x, ch + row * 40, 60, 40, '#F4C6AA');
    s += fr(x0, ch, W, 10, T, 0, .07) + r(x0 - 4, ch - 22, W + 8, 24, '#FFFFFF', 3, 4) + l(`M${x0} ${ch} H${x1}`, T, 5);
    return s;
  }
  /** a torneira da pia baixa: o cano e a alavanca (man: o estado da alavanca) */
  const torneiraBaixa = man => l('M40 -140 V -196 Q 40 -214 18 -214 L 6 -214', T, 14) + l('M40 -140 V -196 Q 40 -214 18 -214 L 6 -214', COR.cinza, 7) + manopla(40, -168, COR.coral, man);
  /** Pia baixa (lavar as mãos): gabinete de 120, cuba, torneira com alavanca, sabonete e o porta-papel na parede.
      man = a alavanca ('' fechada, 'aberta', 'abre', 'fecha'). (0,0) = meio, no chão. */
  function piaBaixa(cor = COR.azul, comPapel = true, man = '') {
    let s = sombra(0, 2, 130, 8);
    s += r(-110, -120, 220, 120, cor, 12, 6) + r(-96, -104, 92, 90, tom(cor, .25), 8, 4) + r(4, -104, 92, 90, tom(cor, .25), 8, 4) + c(-14, -60, 6, COR.amarelo, 3) + c(14, -60, 6, COR.amarelo, 3);
    s += r(-124, -140, 248, 26, COR.branco, 10, 5);
    s += p('M-64 -140 Q -60 -116 0 -116 Q 60 -116 64 -140 Z', '#DDEFFF', 4);                         // a cuba (só a beirada aparece)
    s += torneiraBaixa(man);
    s += e(-80, -150, 20, 10, COR.rosa, 4) + brilho(-86, -153, 8, 3, 0, .6);                          // o sabonete
    if (comPapel) s += r(-60, -330, 90, 100, COR.branco, 12, 5) + r(-50, -240, 70, 16, '#F6F2FA', 4, 3) + fr(-48, -300, 66, 10, COR.azulCl, 4);
    return s;
  }
  // ---- o filtro: a torneirinha enche a canequinha que fica embaixo dela
  const CANECA_K = 1.35, BICO_FILTRO = [53, -158], CANECA = [55, -110 - 14 * CANECA_K], FUNDO_CANECA = -110 - 3 * CANECA_K;
  /** Canequinha de plástico transparente colorido (dá para ver a água dentro). (0,0) = o meio. nivel 0 a 1;
      estiloAgua anima a água (sobe, balança) em volta do fundo dela. */
  function canequinha(cor, nivel = 0, estiloAgua = '') {
    let s = `<rect x="-15" y="-14" width="30" height="28" rx="7" fill="${cor}" fill-opacity=".35"/>`;
    if (nivel > 0) {
      const h = 22 * nivel;
      s += piv(0, 12, estiloAgua, fr(-12, 12 - h, 24, h, AGUA, 4) + fe(0, 12 - h + 1, 11, 2, '#fff', .55));
    }
    s += l('M14 -6 q 11 1 0 14', T, 8) + l('M14 -6 q 11 1 0 14', cor, 3.5);                           // a asa
    s += `<rect x="-15" y="-14" width="30" height="28" rx="7" fill="none" stroke="${T}" stroke-width="4"/>` + fr(-15, -14, 30, 6, cor, 3) + l('M-15 -14 H 15', T, 4);
    return s + brilho(-8, 0, 3, 8, 0, .6);
  }
  /** Filtro de água num armarinho baixo, com a torneirinha (alavanca em cima) e a canequinha embaixo dela, e as
      canequinhas da turma penduradas. caneca: 'vazia' | 'cheia' | 'enche' (a animação de encher) | 'marola' (a água
      balança) | 'fora' (a criança levou). (0,0) = meio, no chão. */
  function filtro(caneca = 'vazia') {
    let s = sombra(0, 2, 110, 8) + r(-100, -110, 200, 110, COR.amarelo, 12, 6) + r(-86, -96, 172, 82, tom(COR.amarelo, .3), 8, 4) + c(0, -56, 7, COR.coral, 3);
    // o filtro de barro: duas "panelas" empilhadas
    s += r(-50, -250, 100, 140, '#E58E5E', 26, 6) + l('M-50 -186 H 50', T, 5) + fr(-38, -238, 18, 110, '#fff', 8, .25) + r(-56, -268, 112, 26, '#D47A4A', 12, 5) + c(0, -276, 12, '#D47A4A', 4);
    // a torneirinha: a alavanca (gira no pé), o corpo e o bico virado para baixo
    const man = l('M36 -190 V -206', T, 9) + l('M36 -190 V -206', COR.azul, 4) + c(36, -209, 5, COR.coral, 3);
    s += caneca === 'enche' ? piv(36, -190, anim('escRTorneirinha', 1100, 0, 'linear'), man) : man;
    s += r(28, -192, 32, 14, COR.azul, 5, 4) + r(48, -182, 10, 24, COR.azul, 4, 3);
    const [bx, by] = BICO_FILTRO;
    if (caneca === 'enche') {
      // 100–250: o fio nasce no bico e chega no fundo da caneca; 900–1100: solta do bico e cai; 1000: a última gota
      s += piv(bx, FUNDO_CANECA, anim('escRSome', 200, 900, 'ease-in'), piv(bx, by, anim('escRNasce', 150, 100, 'ease-in'), fio(bx, by, FUNDO_CANECA, 6)));
      s += gota(bx, by + 5, 30, 1000, 150);
    }
    if (caneca !== 'fora') {
      const cheia = caneca === 'cheia' || caneca === 'marola';
      const agua = caneca === 'enche' ? anim('escRNasce', 650, 250, 'ease-out') : caneca === 'marola' ? anim('escRMarola', 700, 0, 'ease-out') : '';
      const arte = em(CANECA[0], CANECA[1], CANECA_K, canequinha(COR.coral, caneca === 'vazia' ? 0 : 1, agua));
      // cheia, a caneca sai no dedo (com uma almofada invisível maior, para o dedo acertar)
      s += cheia ? `<g data-solta="caneca"><rect x="${CANECA[0] - 30}" y="${CANECA[1] - 30}" width="66" height="52" fill="#000" fill-opacity="0"/>${arte}</g>` : arte;
    }
    // as canequinhas da turma, cada uma de uma cor, penduradas
    s += r(-110, -340, 220, 14, COR.mad, 6, 4);
    [COR.coral, COR.verde, COR.azul, COR.lilas, COR.laranja].forEach((cor, k) => {
      const x = -84 + k * 42;
      s += l(`M${x} -326 v 10`, T, 4) + r(x - 15, -316, 30, 34, cor, 8, 4) + l(`M${x + 14} -308 q 10 2 0 14`, T, 4);
    });
    return s;
  }
  /** Mesa comprida do lanche (tampo a 150, com toalhinha xadrez). toc: o tampo baixa duas vezes. (0,0) = meio, no chão. */
  const MESA_W = 760;
  function mesaComprida(w = MESA_W, toc = false) {
    let s = sombra(0, 2, w / 2 + 30, 10);
    [-w / 2 + 40, w / 2 - 40].forEach(x => { s += l(`M${x} -130 V -4`, T, 22) + l(`M${x} -130 V -4`, COR.madEsc, 13); });
    let tampo = r(-w / 2, -150, w, 24, COR.mad, 10, 6);
    // toalha xadrez vermelho e branco pendendo um pouco
    const tw = w - 80;
    tampo += r(-tw / 2, -152, tw, 44, COR.branco, 6, 5);
    for (let x = -tw / 2, k = 0; x < tw / 2; x += 24, k++) tampo += fr(x, -152 + (k % 2) * 22, 12, 22, '#FF9A8C', 0, .9);
    for (let x = -tw / 2 + 12; x < tw / 2; x += 24) tampo += fr(x, -152 + 11, 12, 11, '#FFC7BF', 0, .9);
    tampo += r(-tw / 2, -152, tw, 44, 'none', 6, 5);
    return s + (toc ? `<g style="${anim('escRToc', 400, 0, 'ease-out')}">${tampo}</g>` : tampo);
  }
  /** Banquinho redondo (assento a 80). arrasta: escorrega para trás e volta, girando nos pés de trás (a sombra fica no
      chão e só escorrega junto). (0,0) = meio, no chão. */
  function banquinho(cor, arrasta = false) {
    const corpo = l('M-22 -70 L -28 -2 M22 -70 L 28 -2', T, 12) + l('M-22 -70 L -28 -2 M22 -70 L 28 -2', COR.madEsc, 5) +
      e(0, -80, 46, 14, cor, 5) + fe(0, -84, 30, 6, tom(cor, .35));
    if (!arrasta) return sombra(0, 2, 42, 6) + corpo;
    return `<g style="${anim('escRBancoChao', 400, 0, 'ease-in-out')}">${sombra(0, 2, 42, 6)}</g>` + piv(-28, -2, anim('escRBanco', 400, 0, 'ease-in-out'), corpo);
  }
  /** Banana de verdade, deitada como um sorriso (a mesma na lancheira, na fruteira e no cartaz): casca com volume (o
      lado de cima mais claro, a barriga de baixo mais escura), a quina da casca ao comprido, o cabinho com a pontinha
      escura, o umbiguinho marrom na outra ponta e umas pintinhas. (0,0) = o meio dela; uns 84 de comprido. */
  function bananaArte() {
    const CASCA = 'M-38 -16 C -30 26 30 28 38 -20 C 22 -6 -22 -6 -38 -16 Z';
    let s = f(CASCA, '#FFD84A');
    s += f('M-35 -11 C -27 22 27 24 36 -16 C 26 8 -22 12 -35 -11 Z', '#F2B71E');                       // a barriga, na sombra
    s += f('M-33 -14 C -18 -4 18 -5 33 -18 C 18 -10 -18 -10 -33 -14 Z', '#FFF0A6', .9);                // a luz no lado de cima
    s += l('M-32 -6 C -16 12 16 13 34 -12', '#E3A512', 2.8).replace('/>', ' opacity=".7"/>');           // a quina da casca
    s += fe(-10, 8, 2.4, 1.5, '#B57A1E', .5) + fe(6, 10, 2, 1.3, '#B57A1E', .45) + fe(20, 4, 1.8, 1.2, '#B57A1E', .4);   // pintinhas
    s += brilho(-14, -6, 10, 3, 12, .6);
    s += `<path d="${CASCA}" fill="none" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`;
    // o cabinho curto (sai da ponta de cima) com a pontinha escura, e o umbiguinho na ponta de baixo
    s += l('M35 -18 Q 38 -23 40 -28', T, 9.5) + l('M35 -18 Q 38 -23 40 -28', '#A8843C', 4.5) + c(40.5, -29.5, 3.6, '#5A3A1E', 2.4);
    s += c(-38, -16, 3.2, '#5A3A1E', 2.2);
    return s;
  }
  /* A comida preferida de cada amigo (aparece quando a lancheira abre). (0,0) = o meio da comida. */
  const COMIDA = {
    banana: () => em(0, 4, .95, bananaArte()),
    paoDeQueijo: () => [[-18, 4, 13], [16, 6, 12], [0, -6, 14]].map(([x, y, rr]) => c(x, y, rr, '#F6D27A', 3.5) + brilho(x - 4, y - 5, 4, 2.5, -20, .7) + fe(x + 4, y + 2, 2, 2, '#D9A441')).join(''),
    maca: () => em(0, 2, .55, ESC.icone('maca')),
    uva: () => [[-10, -8], [10, -8], [0, 4], [-14, 4], [14, 4], [-6, 14], [6, 14]].map(([x, y]) => c(x, y, 8, COR.lilas, 3)).join('') + p('M0 -16 Q 8 -28 20 -22 Q 12 -12 0 -16 Z', COR.verde, 3),
    boloDeCenoura: () => r(-24, -10, 48, 26, COR.laranja, 5, 4) + p('M-26 -8 Q -20 -20 -12 -12 Q -6 -20 0 -12 Q 6 -20 12 -12 Q 20 -20 26 -8 Z', '#7A4A2A', 3.5) + fe(-12, 6, 2.5, 2.5, tom(COR.laranja, -.2)) + fe(8, 2, 2.5, 2.5, tom(COR.laranja, -.2)),
    pipoca: () => em(0, 0, .6, ESC.icone('pipoca')),
  };
  const PREFERIDA = { bolota: 'banana', kiko: 'paoDeQueijo', tuca: 'maca', lele: 'uva', jaci: 'boloDeCenoura', pipoca: 'pipoca' };
  /* A lancheira de frente: a caixa embaixo (de -46 a 0) e a tampa em cima, presa na dobradiça de trás, na beirada de
     cima da caixa (y = -46). Fechada, vemos a frente da tampa (com a alça); aberta, a tampa deitou para trás e vemos o
     lado de dentro dela em pé atrás da caixa, e a comida aparecendo por cima da beirada. */
  const DOBRA = -46, COMIDA_Y = -62, COMIDA_K = 1.15;
  const frenteDaTampa = cor => l('M-20 -64 Q -20 -88 0 -88 Q 20 -88 20 -64', T, 12) + l('M-20 -64 Q -20 -88 0 -88 Q 20 -88 20 -64', tom(cor, -.2), 5) +
    r(-46, -68, 92, 26, tom(cor, -.1), 12, 5) + brilho(-30, -60, 8, 3, 0, .5);
  const dentroDaTampa = cor => r(-44, -86, 88, 42, tom(cor, .45), 10, 5) + r(-36, -80, 72, 30, tom(cor, .65), 6, 0);
  const fecho = () => r(-8, -52, 16, 12, COR.amarelo, 4, 3);
  /**
   * fase: 'fechada' | 'abre' (0–100 o fecho salta; 100–320 a tampa gira para trás; 300–450 a comida sobe 10) |
   * 'aberta' (a comida é parte solta) | 'fecha' (a comida desce, a tampa volta; no fim o fecho encaixa).
   * comida = o nome da comida, ou null (vazia ou na mão da criança).
   */
  function lancheira(cor, simb = 'estrela', faseL = 'fechada', comida = null) {
    const frente = r(-46, -46, 92, 46, cor, 12, 5) + em(0, -22, .5, ESC.icone(simb));
    if (faseL === 'fechada') return frenteDaTampa(cor) + frente + fecho();
    const arteComida = comida ? em(0, COMIDA_Y, COMIDA_K, COMIDA[comida]()) : '';
    let s = '';
    if (faseL === 'abre') {
      // a frente da tampa deita (some de lado na dobradiça) e o lado de dentro levanta
      s += piv(0, DOBRA, anim('escRTampaAbre', 140, 180, 'ease-out'), dentroDaTampa(cor));
      s += comida ? `<g style="${anim('escRSobe', 150, 300, 'ease-out')}">${arteComida}</g>` : '';
      s += frente + piv(0, DOBRA, anim('escRSome', 90, 100, 'ease-in'), frenteDaTampa(cor));
      return s + piv(0, -40, anim('escRFecho', 100, 0, 'ease-out'), fecho());
    }
    if (faseL === 'fecha') {
      s += piv(0, DOBRA, anim('escRSome', 110, 0, 'ease-in'), dentroDaTampa(cor));
      s += comida ? `<g style="${anim('escRDesce', 110, 0, 'ease-in')}">${arteComida}</g>` : '';
      s += frente + piv(0, DOBRA, anim('escRNasce', 110, 110, 'ease-out'), frenteDaTampa(cor));
      return s + piv(0, -40, anim('escRFechoVolta', 80, 200, 'ease-in'), fecho());
    }
    // aberta: a comida sai no dedo (almofada invisível só acima da beirada da caixa)
    s += dentroDaTampa(cor);
    if (comida) s += `<g data-solta="comida"><rect x="-40" y="${COMIDA_Y - 30}" width="80" height="${DOBRA - COMIDA_Y + 30}" fill="#000" fill-opacity="0"/>${arteComida}</g>`;
    return s + frente + piv(0, -40, 'transform:scaleY(-.7)', fecho());
  }
  /** Fruteira com maçã, banana e uvas. faseF: '' | 'pula' (as frutas pulam em onda e amassam no fundo) | 'volta' (a
      maçã cai de volta na fruteira); comMaca: a maçã está lá (ela é parte solta). (0,0) = meio, embaixo. */
  const MACA = [-24, -40];
  const macaArte = () => c(0, 0, 20, COR.coral, 4) + l('M0 -20 q 2 -10 8 -14', T, 3) + brilho(-7, -7, 4, 6, 20, .5);
  function fruteira(faseF = '', comMaca = true) {
    const pula = (k, x) => (faseF === 'pula' ? caixa(50, 100, anim('escRFruta', 520, k * 90, 'ease-in-out'), x) : x);
    let s = '';
    if (comMaca) {
      let maca = em(MACA[0], MACA[1], 1, macaArte());
      maca = faseF === 'volta' ? caixa(50, 100, anim('escRCaiNaFruteira', 520, 0, 'ease-in'), maca) : pula(0, maca);
      s += `<g data-solta="maca"><rect x="${MACA[0] - 26}" y="${MACA[1] - 30}" width="52" height="52" fill="#000" fill-opacity="0"/>${maca}</g>`;
    }
    // uma pencazinha de duas bananas encostadas na borda, curvas para cima
    s += pula(1, em(22, -52, .72, bananaArte(), -28) + em(28, -44, .72, bananaArte(), -16));
    s += pula(2, [[16, -44], [28, -44], [22, -34], [10, -34], [34, -34]].map(([x, y]) => c(x, y, 8, COR.lilas, 3)).join(''));
    s += p('M-56 -30 Q -50 0 0 0 Q 50 0 56 -30 Z', COR.turquesa, 5);
    return s;
  }
  /** Cartaz das frutas (só figuras). (0,0) = embaixo. */
  function cartazFrutas() {
    let s = r(-150, -200, 300, 200, COR.branco, 16, 6) + r(-150, -200, 300, 40, COR.verde, 16, 6) + fr(-146, -172, 292, 12, COR.verde);
    s += c(-130, -186, 7, COR.coral, 3) + c(130, -186, 7, COR.coral, 3);
    // duas fileiras de figuras: maçã, banana, uva / cenoura, laranja, melancia
    s += em(-90, -118, .8, ESC.icone('maca'));
    s += em(-5, -112, .82, bananaArte(), -8);
    s += em(85, -118, .7, [[-10, -20], [10, -20], [0, -4], [-14, -4], [14, -4], [-6, 12], [6, 12], [0, 26]].map(([x, y]) => c(x, y, 10, COR.lilas, 3.5)).join('') + p('M0 -30 Q 10 -46 24 -40 Q 14 -28 0 -30 Z', COR.verde, 3));
    s += em(-90, -46, .6, p('M-14 -30 L 14 -30 L 0 40 Z', COR.laranja, 5) + p('M-6 -30 Q -16 -54 -2 -50 Q 0 -60 6 -50 Q 18 -54 6 -30 Z', COR.verde, 4), 30);
    s += em(-5, -48, .75, c(0, 0, 26, COR.laranja, 5) + p('M0 -26 Q 10 -40 20 -32 Q 12 -24 0 -26 Z', COR.verde, 3) + brilho(-8, -8, 6, 4, -20, .5));
    s += em(85, -40, .7, p('M-40 -10 A 40 40 0 0 0 40 -10 Z', COR.coral, 5) + l('M-34 -10 A 34 34 0 0 0 34 -10', '#5FB848', 8) + fe(-10, 2, 3, 4, T) + fe(10, 2, 3, 4, T) + fe(0, 10, 3, 4, T));
    return s;
  }
  // no cenário ficam só a janela e o cartaz; o resto é item
  function objetosRefeitorio(L) {
    const { x0, piso } = L;
    return em(x0 + 760, piso - 390, 1, ESC.janela(320, 280, COR.verde)) + em(x0 + 1160, piso - 380, 1, cartazFrutas());
  }
  const Id = t => t.id[0].toUpperCase() + t.id.slice(1);
  /* Onde fica cada lancheira em cima da mesa (dx do meio da mesa), na ordem de ESC.TURMA; a fruteira fica no meio. */
  // (um lugar à mesa para cada um: o banquinho e, na frente dele, a lancheira; a turma de agora cabe com folga)
  const LUGAR_MESA = Math.min(210, 640 / Math.max(1, ESC.TURMA.length - 1));
  const LANCHEIRA_DX = ESC.TURMA.map((_, k, l) => (k - (l.length - 1) / 2) * LUGAR_MESA);
  const LANCHEIRA_K = .9;
  function itensRefeitorio(L) {
    const { x0, piso } = L, parede = piso - 24, mx = x0 + 900;
    const lista = [
      { id: 'piaRefeitorio', nome: 'pia', tipo: 'chao', preso: true, x: x0 + 170, y: parede, desenho: () => piaBaixa(COR.azul) },
      { id: 'filtro', nome: 'filtro de água', tipo: 'chao', preso: true, x: x0 + 420, y: parede, desenho: () => filtro() },
    ];
    // os banquinhos antes da mesa (a mesa fica na frente deles), um para cada um da turma
    ESC.TURMA.forEach((t, k) => lista.push({ id: 'banquinho' + (k + 1), nome: 'banquinho', tipo: 'chao', x: mx + (k - (ESC.TURMA.length - 1) / 2) * LUGAR_MESA, y: piso - 10, desenho: () => banquinho(t.cor) }));
    lista.push({ id: 'mesaLanche', nome: 'mesa', tipo: 'chao', preso: true, x: mx, y: piso, desenho: () => mesaComprida() });
    ESC.TURMA.forEach((t, k) => lista.push({
      id: 'lancheira' + Id(t), nome: 'lancheira', tipo: 'apoia', x: mx + LANCHEIRA_DX[k], y: piso - 152, k: LANCHEIRA_K, desenho: () => lancheira(t.cor, t.simbolo),
    }));
    lista.push({ id: 'fruteira', nome: 'fruteira', tipo: 'apoia', x: mx + 10, y: piso - 152, desenho: () => fruteira() });
    return lista;
  }
  /** o dia de hoje (a lancheira vazia se enche de novo quando a escola abre num outro dia) */
  const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const vaziaHoje = est => est.vaziaEm === hoje();
  /** quanto tempo a maçã comida leva para voltar à fruteira */
  const MACA_VOLTA = 12000;
  const temMaca = est => !est.macaEm || Date.now() >= est.macaEm;

  const acoesRefeitorio = {
    piaRefeitorio: acaoPia('piaRefeitorio', [6, -207, -130], m => piaBaixa(COR.azul, true, m), -100, torneiraBaixa),
    // filtro: a torneirinha enche a canequinha; cheia, a criança leva até a Pipoca e ela bebe (a caneca volta vazia)
    filtro: {
      desenho: est => {
        if (est.solta === 'caneca') return variante('filtro-fora', () => filtro('fora'));
        const f = faseDe(est);
        if (f) return variante('filtro-' + f.qual, () => filtro(f.qual));
        return est.cheia ? variante('filtro-cheia', () => filtro('cheia')) : ESC.desenho('filtro');
      },
      solta: { caneca: { tipo: 'bebida', cor: AGUA, escala: 1.6, gancho: CANECA, desenho: () => em(0, 0, CANECA_K, canequinha(COR.coral, 1)), comido(ctx) { delete ctx.estado.cheia; } } },
      tocar(ctx) {
        const est = ctx.estado;
        if (faseDe(est) || est.solta) return;                    // enchendo, ou a caneca está na mão da criança
        if (est.cheia) { ctx.som('bolha'); momento(ctx, 'marola', 700); return; }
        ctx.som('clique');
        ctx.depois(250, () => ctx.som('gluglu'));
        momento(ctx, 'enche', 1100, () => { est.cheia = true; });
      },
    },
    // mesa: toc-toc no tampo, e o que está em cima dá um pulinho 40 depois de cada toc
    mesaLanche: {
      desenho: est => (emFase(est, 'toc') ? variante('mesa-toc', () => mesaComprida(MESA_W, true)) : ESC.desenho('mesaLanche')),
      tocar(ctx) {
        if (faseDe(ctx.estado)) return;
        momento(ctx, 'toc', 420);
        ctx.som('clique');
        ctx.depois(180, () => ctx.som('clique'));
        const topo = ctx.noMundo(0, -152);
        const emCima = ctx.perto(MESA_W).filter(o => /^(lancheira|fruteira)/.test(o.id)).map(o => o.contexto())
          .filter(o => { const q = o.noMundo(0, 0); return Math.abs(q.y - topo.y) < 30 && Math.abs(q.x - topo.x) < MESA_W / 2; });
        [40, 220].forEach(ms => ctx.depois(ms, () => emCima.forEach(o => {
          const el = o.el();
          if (el && el.animate) el.animate([{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: PC.util.duracao(170), easing: 'ease-out' });
        })));
      },
    },
    // fruteira: as frutas pulam em onda; a maçã sai no dedo (a Pipoca come) e volta depois de um tempo
    fruteira: {
      desenho: est => {
        const f = faseDe(est), maca = temMaca(est) && est.solta !== 'maca';
        const q = f ? f.qual : '';
        return q || !maca ? variante('fruteira-' + q + '-' + maca, () => fruteira(q, maca)) : ESC.desenho('fruteira');
      },
      solta: { maca: { tipo: 'comida', cor: COR.coral, escala: 1.4, gancho: MACA, desenho: () => macaArte(),
        comido(ctx) {
          const est = ctx.estado;
          est.macaEm = Date.now() + MACA_VOLTA;
          ctx.depois(MACA_VOLTA, () => { if (!temMaca(est)) return; delete est.macaEm; momento(ctx, 'volta', 560); ctx.depois(370, () => ctx.som('pulo')); });
        } } },
      tocar(ctx) {
        const est = ctx.estado;
        if (faseDe(est)) return;
        if (est.macaEm && temMaca(est)) delete est.macaEm;      // (o tempo passou com a escola fechada)
        momento(ctx, 'pula', 720);
        [0, 1, 2].forEach(k => ctx.depois(k * 90 + 330, () => ctx.som('pulo')));
      },
    },
  };
  // banquinhos: sem ninguém, o banquinho é arrastado um pouquinho; com a Pipoca sentada, ela balança as pernas
  ESC.TURMA.forEach((t, k) => {
    const id = 'banquinho' + (k + 1);
    acoesRefeitorio[id] = {
      // sentada no banquinho, ela fica atrás da mesa (a mesa e o que está em cima dela ficam na frente)
      lugares: [{ x: 0, y: -42, pose: 'sentada', alcance: [70, 300, 150], atrasDe: ['mesaLanche', 'fruteira'].concat(ESC.TURMA.map(o => 'lancheira' + Id(o))) }],
      desenho: est => (emFase(est, 'arrasta') ? variante(id + '-arrasta', () => banquinho(t.cor, true)) : ESC.desenho(id)),
      tocar(ctx) {
        const est = ctx.estado;
        if (est.pip != null) {
          // as pernas vão e vêm, alternadas, e ela sorri
          [0, 1, 2, 3, 4, 5].forEach(v => ctx.depois(v * 150, () => ctx.pipocaCara({ feliz: 1, bAbre: .5, bSorriso: 1.3, peEX: v % 2 ? -15 : -34, peEY: v % 2 ? -20 : -46, peDX: v % 2 ? 34 : 15, peDY: v % 2 ? -46 : -20 }, v === 5 ? 300 : 400)));
          ctx.som('pulo');
          return;
        }
        if (faseDe(est)) return;
        momento(ctx, 'arrasta', 420);
        ctx.som('rangido');
      },
    };
  });
  // lancheiras: o fecho salta, a tampa abre e a comida preferida do dono sobe; a criança dá a comida para a Pipoca
  ESC.TURMA.forEach(t => {
    const id = 'lancheira' + Id(t), nome = PREFERIDA[t.id];
    let vez = 0;                                                   // (cada abertura tem o seu "fecha sozinha")
    const comidaDe = est => (vaziaHoje(est) || est.solta === 'comida' ? null : nome);
    function fechar(ctx) {
      momento(ctx, 'fecha', 240);
      ctx.depois(200, () => ctx.som('encaixar'));
    }
    // fecha sozinha: 5 s sem ninguém tirar (se a comida está no dedo, espera ela voltar ou ser comida)
    function fecharSozinha(ctx, ms) {
      const est = ctx.estado, minha = ++vez;
      ctx.depois(ms, () => {
        if (minha !== vez || !emFase(est, 'aberta')) return;
        if (est.solta) { fecharSozinha(ctx, 600); return; }
        fechar(ctx);
      });
    }
    acoesRefeitorio[id] = {
      desenho: est => {
        const f = faseDe(est), q = f ? f.qual : 'fechada', comida = comidaDe(est);
        return q === 'fechada' ? ESC.desenho(id) : variante(id + '-' + q + '-' + !!comida, () => lancheira(t.cor, t.simbolo, q, comida));
      },
      solta: { comida: { tipo: 'comida', escala: COMIDA_K * 1.2, gancho: [0, COMIDA_Y], desenho: () => COMIDA[nome](),
        comido(ctx) {
          // comida tirada: a lancheira fica vazia até a escola abrir num outro dia, e fecha sozinha em 600
          ctx.estado.vaziaEm = hoje();
          fecharSozinha(ctx, 600);
        } } },
      tocar(ctx) {
        const est = ctx.estado, f = faseDe(est);
        if (f && f.qual !== 'aberta') return;                      // no meio do abrir ou do fechar
        if (f) { vez++; fechar(ctx); return; }
        ctx.som('fecho');
        momento(ctx, 'abre', 460, () => { fase.set(est, { qual: 'aberta' }); });
        fecharSozinha(ctx, comidaDe(est) ? 5000 : 1500);           // vazia: só mostra que não tem nada e fecha
      },
    };
  });

  // ================================================================ BANHEIRO
  function fundoBanheiro(L) {
    const { x0, x1, topo, piso } = L, ch = piso - 40, W = x1 - x0;
    let s = fr(x0, topo, W, ch - topo, '#E2F8FF');
    // azulejo branco até a metade, com uma faixa de pastilhas coloridas
    const az = ch - 440;
    s += fr(x0, az, W, ch - az, '#FFFFFF');
    for (let y = az + 50; y < ch; y += 50) s += l(`M${x0} ${y} H ${x1}`, '#D5EEF6', 3);
    for (let x = x0 + 50; x < x1; x += 50) s += l(`M${x} ${az} V ${ch}`, '#D5EEF6', 3);
    for (let x = x0, k = 0; x < x1; x += 25, k++) s += fr(x + 2, az + 152, 21, 21, ESC.ARCO[k % 6], 3, .85);
    s += r(x0 - 4, az - 10, W + 8, 20, COR.azul, 6, 4);
    // gotinhas na parede de cima
    for (let x = x0 + 70, k = 0; x < x1 - 40; x += 140, k++) s += em(x, topo + 140 + (k % 2) * 60, .45, ESC.icone('gota'));
    s += fr(x0, topo, W, 24, '#FFFFFF') + l(`M${x0} ${topo + 24} H${x1}`, '#C3E4F0', 4);
    // piso de pastilha azul e branca
    s += fr(x0, ch, W, 80, '#EAF6FF');
    for (let row = 0; row < 4; row++) for (let x = x0 + (row % 2) * 20, k = 0; x < x1; x += 40, k++) s += fr(x, ch + row * 20, 20, 20, '#B8DDF7');
    s += fr(x0, ch, W, 10, T, 0, .07) + r(x0 - 4, ch - 22, W + 8, 24, '#FFFFFF', 3, 4) + l(`M${x0} ${ch} H${x1}`, T, 5);
    return s;
  }
  /** a torneira da pia de coluna: o cano e a alavanca */
  const torneiraColuna = (cor, man) => l('M50 -142 V -190 Q 50 -206 30 -206 L 18 -206', T, 13) + l('M50 -142 V -190 Q 50 -206 30 -206 L 18 -206', COR.cinza, 6) + manopla(50, -166, cor, man);
  /** Pia baixinha de coluna (a criança alcança: a beirada fica a 120), com a alavanca da torneira (man: '' fechada,
      'aberta', 'abre', 'fecha'). (0,0) = meio, no chão. */
  function piaColuna(cor = COR.turquesa, man = '') {
    let s = sombra(0, 2, 70, 7) + r(-34, -110, 68, 110, COR.branco, 14, 5) + fr(-24, -100, 12, 90, COR.azulCl, 6, .7);
    s += p('M-84 -132 L 84 -132 Q 80 -96 0 -96 Q -80 -96 -84 -132 Z', COR.branco, 6) + r(-92, -142, 184, 18, cor, 9, 5);
    s += torneiraColuna(cor, man);
    s += e(-60, -150, 16, 8, COR.amarelo, 4);
    return s;
  }
  /** Espelho comprido com moldura de ondinhas. (0,0) = embaixo. */
  const ESPELHO = [320, 180];
  function espelho(w = ESPELHO[0], h = ESPELHO[1]) {
    let s = r(-w / 2 - 18, -h - 18, w + 36, h + 36, COR.lilas, 26, 6) + r(-w / 2, -h, w, h, '#DDF3FF', 16, 5);
    s += p(`M${-w / 2 + 40} ${-20} L ${-w / 2 + 130} ${-h + 20} L ${-w / 2 + 170} ${-h + 20} L ${-w / 2 + 80} -20 Z`, '#FFFFFF', 0).replace('/>', ' opacity=".7"/>');
    s += p(`M${-w / 2 + 110} ${-20} L ${-w / 2 + 200} ${-h + 20} L ${-w / 2 + 216} ${-h + 20} L ${-w / 2 + 126} -20 Z`, '#FFFFFF', 0).replace('/>', ' opacity=".6"/>');
    for (let x = -w / 2, k = 0; x < w / 2 - 20; x += 60, k++) s += c(x + 30, -h - 18, 8, ESC.ARCO[k % 6], 3.5);
    return s;
  }
  /** a faixa de brilho que atravessa o vidro na diagonal em 600, recortada dentro da moldura */
  const brilhoDoEspelho = (w, h) => {
    const x0 = -w / 2 - 130;
    return `<clipPath id="esc-vidro-espelho"><rect x="${-w / 2 + 3}" y="${-h + 3}" width="${w - 6}" height="${h - 6}" rx="14"/></clipPath>` +
      `<g clip-path="url(#esc-vidro-espelho)"><g style="${anim('escRBrilho', 600, 0, 'ease-in-out', `--d:${w + 150}px;`)}">` +
      `<path d="M${x0} 0 L ${x0 + 90} ${-h} L ${x0 + 140} ${-h} L ${x0 + 50} 0 Z" fill="#fff" opacity=".85"/>` +
      `<path d="M${x0 + 64} 0 L ${x0 + 154} ${-h} L ${x0 + 166} ${-h} L ${x0 + 76} 0 Z" fill="#fff" opacity=".6"/></g></g>`;
  };
  /* A turma, para os copinhos e as toalhinhas: um de cada, na ordem de ESC.TURMA (a Pipoca é a última). */
  const PASSO_COPO = 48, PASSO_TOALHA = 50;
  /** Prateleira das escovas: um copo por amigo, com o símbolo dele, e a escova dentro (o pé dela no fundo do copo).
      pulando: cada escova pula do copo e cai de volta, em onda. (0,0) = embaixo da prateleira. */
  function prateleiraEscovas(pulando = false) {
    const meia = ESC.TURMA.length * PASSO_COPO / 2 + 10;
    let s = r(-meia, -16, meia * 2, 18, COR.branco, 6, 5) + l(`M${-meia + 24} 2 l 16 22 M${meia - 24} 2 l -16 22`, T, 6);
    ESC.TURMA.forEach((t, k) => {
      const x = (k - (ESC.TURMA.length - 1) / 2) * PASSO_COPO;
      const escova = em(x + 4, -60, 1, r(-4, -60, 9, 60, tom(t.cor, -.1), 4, 3) + r(-7, -76, 15, 22, '#fff', 5, 3) + l('M-3 -72 v 14 M3 -72 v 14', COR.azulCl, 2.5), 10);
      s += pulando ? piv(x + 4, -60, anim('escREscova', 360, k * 70, 'ease-in-out'), escova) : escova;
      s += em(x, 0, 1, p('M-20 -66 L 20 -66 L 16 -16 L -16 -16 Z', t.cor, 4) + em(0, -40, .34, ESC.icone(t.simbolo)));
    });
    return s;
  }
  /** Toalheiro com uma toalhinha por amigo (a cor e o símbolo bordado de cada um); balancando: elas balançam na barra,
      em onda, e param no lugar. (0,0) = embaixo do toalheiro. */
  function toalheiro(balancando = false) {
    const qtd = ESC.TURMA.length, meia = qtd * PASSO_TOALHA / 2 + 6;
    let s = '';
    ESC.TURMA.forEach((t, k) => {
      const x = (k - (qtd - 1) / 2) * PASSO_TOALHA;
      const toalha = p(`M${x - 22} -16 L ${x + 22} -16 L ${x + 22} 110 Q ${x} 104 ${x - 22} 110 Z`, t.cor, 4) + fr(x - 18, 84, 36, 8, '#fff', 2, .5) + em(x, 40, .4, ESC.icone(t.simbolo));
      s += balancando ? piv(x, -12, anim('escRToalha', 1300, k * 80, 'ease-in-out'), toalha) : toalha;
    });
    // a barra por cima das dobras (as toalhas ficam penduradas nela)
    return s + l(`M${-meia} -10 H ${meia}`, T, 14) + l(`M${-meia} -10 H ${meia}`, COR.cinza, 6) + c(-meia - 4, -10, 10, COR.cinza, 4) + c(meia + 4, -10, 10, COR.cinza, 4);
  }
  /** Biombo baixinho de três painéis coloridos, na frente do vasinho. (0,0) = meio, no chão. */
  function biombo() {
    let s = sombra(0, 4, 84, 7);
    [[-50, COR.coral, 'estrela'], [0, COR.amarelo, 'flor'], [50, COR.verde, 'coracao']].forEach(([x, cor, simb]) => {
      s += p(`M${x - 26} 6 V -92 Q ${x - 26} -112 ${x} -112 Q ${x + 26} -112 ${x + 26} -92 V 6 Z`, cor, 5) +
        fr(x - 18, -96, 10, 90, '#fff', 5, .3) + em(x, -60, .4, ESC.icone(simb));
    });
    return s + l('M-24 -80 V -8 M24 -80 V -8', T, 4);
  }
  /** Vasinho sanitário infantil, baixinho, atrás do biombo (só a caixinha e a tampa aparecem). O botão da descarga fica
      em cima da caixinha. descarga: o botão afunda e a caixa treme (a água descendo). (0,0) = meio, no chão. */
  function vasinho(descarga = false) {
    let s = sombra(0, 2, 70, 7);
    const botao = r(-40, -200, 24, 20, COR.azul, 5, 3);
    let cx = (descarga ? `<g style="${anim('escRBotao', 900, 0, 'ease-in-out')}">${botao}</g>` : botao) +
      r(-60, -186, 64, 96, COR.branco, 12, 5) + brilho(-48, -160, 4, 14, 0, .5);                              // a caixinha
    if (descarga) cx = `<g style="${anim('escRTreme', 600, 120, 'linear')}">${cx}</g>`;
    s += cx;
    s += p('M-30 -6 L 30 -6 L 36 -60 L -40 -60 Z', COR.branco, 5);
    s += r(-64, -84, 140, 26, COR.branco, 12, 5);                                                              // o assento
    s += r(-60, -94, 132, 14, COR.amarelo, 7, 4);
    return s + em(6, 0, 1, biombo());
  }
  // no cenário não sobra nada: tudo do banheirinho é tocável
  const objetosBanheiro = () => '';
  function itensBanheiro(L) {
    const { x0, piso } = L, parede = piso - 24;
    return [
      { id: 'espelhoBanheiro', nome: 'espelho', tipo: 'solto', preso: true, x: x0 + 220, y: piso - 300, desenho: () => espelho() },
      { id: 'prateleiraEscovas', nome: 'escovas', tipo: 'solto', preso: true, x: x0 + 220, y: piso - 540, k: .85, desenho: () => prateleiraEscovas() },
      { id: 'piaBanheiro1', nome: 'pia', tipo: 'chao', preso: true, x: x0 + 130, y: parede, desenho: () => piaColuna(COR.turquesa) },
      { id: 'piaBanheiro2', nome: 'pia', tipo: 'chao', preso: true, x: x0 + 310, y: parede, desenho: () => piaColuna(COR.rosa) },
      { id: 'toalheiro', nome: 'toalhinhas', tipo: 'solto', preso: true, x: x0 + 495, y: piso - 250, k: .66, desenho: () => toalheiro() },
      { id: 'vasinho', nome: 'vasinho', tipo: 'chao', preso: true, x: x0 + 655, y: parede, k: .8, desenho: () => vasinho() },
    ];
  }
  const acoesBanheiro = {
    piaBanheiro1: acaoPia('piaBanheiro1', [16, -200, -140], m => piaColuna(COR.turquesa, m), -120, m => torneiraColuna(COR.turquesa, m)),
    piaBanheiro2: acaoPia('piaBanheiro2', [16, -200, -140], m => piaColuna(COR.rosa, m), -120, m => torneiraColuna(COR.rosa, m)),
    // espelho: uma faixa de brilho atravessa o vidro; no fim, uma faísca no canto
    espelhoBanheiro: {
      tocar(ctx) {
        if (faseDe(ctx.estado)) return;
        fase.set(ctx.estado, { qual: 'brilho' });
        ctx.depois(640, () => fase.delete(ctx.estado));
        ctx.som('figurinha');
        ctx.mostrar(brilhoDoEspelho(ESPELHO[0], ESPELHO[1]), 640);
        ctx.depois(600, () => ctx.particulas('faisca', ESPELHO[0] / 2 - 22, -ESPELHO[1] + 22, 1, { dy: -20, espalha: 6, ms: 500 }));
      },
    },
    // escovas: cada uma pula do seu copinho, em onda, com um clique baixinho
    prateleiraEscovas: {
      desenho: est => (emFase(est, 'pula') ? variante('escovas-pulam', () => prateleiraEscovas(true)) : ESC.desenho('prateleiraEscovas')),
      tocar(ctx) {
        if (faseDe(ctx.estado)) return;
        momento(ctx, 'pula', ESC.TURMA.length * 70 + 380);
        ESC.TURMA.forEach((t, k) => ctx.depois(k * 70 + 130, () => ctx.som('clique')));
      },
    },
    // toalhinhas: balançam na barra, em onda
    toalheiro: {
      desenho: est => (emFase(est, 'balanca') ? variante('toalhas-balancam', () => toalheiro(true)) : ESC.desenho('toalheiro')),
      tocar(ctx) {
        if (faseDe(ctx.estado)) return;
        ctx.som('pagina');
        momento(ctx, 'balanca', 1300 + ESC.TURMA.length * 80);
      },
    },
    // vasinho: o botão afunda, a descarga faz "fshhh" e a caixinha treme; aos 800 o botão volta
    vasinho: {
      desenho: est => (emFase(est, 'descarga') ? variante('vasinho-descarga', () => vasinho(true)) : ESC.desenho('vasinho')),
      tocar(ctx) {
        if (faseDe(ctx.estado)) return;                            // já está dando a descarga
        momento(ctx, 'descarga', 920);
        ctx.depois(120, () => ctx.som('descarga'));
      },
    },
  };

  ESC.partes.banheiro = {
    fundo: fundoBanheiro, objetos: objetosBanheiro,
    catalogo: { piaColuna, espelho, prateleiraEscovas, toalheiro, vasinho, biombo },
    itens: itensBanheiro(ESC.L.banheiro),
    acoes: acoesBanheiro,
    apoios: { piaBanheiro1: [[-92, -50, -142]], piaBanheiro2: [[-92, -50, -142]] },
  };
  ESC.partes.refeitorio = {
    fundo: fundoRefeitorio, objetos: objetosRefeitorio,
    catalogo: { piaBaixa, filtro, mesaComprida, banquinho: () => banquinho(COR.coral), lancheira: () => lancheira(COR.coral), fruteira, cartazFrutas },
    itens: itensRefeitorio(ESC.L.refeitorio),
    acoes: acoesRefeitorio,
    apoios: { piaRefeitorio: [[-124, -64, -140]], mesaLanche: [[-MESA_W / 2 + 10, MESA_W / 2 - 10, -152]] },
  };
})();
