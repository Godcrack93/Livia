/* Mundo da Pipoca — o roteiro da SEGUNDA-FEIRA na escola (o primeiro dia de aula da Pipoca). O roteiro escrito, com as
   regras e as falas, está em SEGUNDA.md; o condutor e as ferramentas (h) estão em js/escola/aula.js.
   Chegada (portão) · 1 roda (mochila, chamada, contagem, tempo) · 2 letra P (lousa, traçar, cestinha do P) ·
   3 pintura (a flor, com a mistura azul + amarelo) · 4 mãos e lanche · 5 recreio (plantar a cenoura, brincar, tchau).
   Entre uma tarefa e a outra há uma pausa livre (h.pausa, com a figura e a frase da PRÓXIMA tarefa): a criança brinca
   o quanto quiser e toca o sininho para continuar.
   Os lugares de cada um saem dos itens da escola (api.item(id)): mudar um móvel de lugar no desenho leva a turma junto. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util, ESC = window.ESCOLA;
  const T = '#3A2A5A', COR = ESC.COR;
  const n = v => Math.round(v * 10) / 10;
  const CHAO = ESC.CHAO;
  const SENTA_CADEIRA = CHAO - 6 - 86;      // o assento das cadeirinhas (sala.js: lugares y = -86, y do item = piso - 6)
  const SENTA_BANCO = CHAO - 10 - 42;       // o assento dos banquinhos do refeitório
  const SENTA_CHAO = CHAO - 26;             // sentado no tapete da roda (as pernas ficam na frente, no chão)
  const AMIGOS = ['bolota', 'kiko', 'tuca'];
  const corDe = id => ESC.TURMA.find(t => t.id === id).cor;
  const simboloDe = id => ESC.TURMA.find(t => t.id === id).simbolo;
  const iconeDe = (id, k = 1) => ESC.icone(simboloDe(id), k);
  /** o nome com o artigo, para a plaquinha ("a Capi está chamando o Kiko") */
  const COM_ARTIGO = { bolota: 'o Bolota', kiko: 'o Kiko', tuca: 'a Tuca', pipoca: 'a Pipoca' };
  /** a figura do P da lousa (para a plaquinha) */
  const FIG_P = () => ({ svg: ESC.texto(0, 32, 'P', 92, '#fff'), fundo: '#3F7D5C' });

  // ======================================================================== desenhos novos do dia
  /** cestinha de vime: (0,0) = meio do fundo, no chão; a boca fica em y = -70 */
  function cestinha() {
    let s = `<ellipse cx="0" cy="2" rx="120" ry="12" fill="#000" opacity=".12"/>`;
    s += `<path d="M-120 -70 L -100 0 H 100 L 120 -70 Z" fill="#E0A574" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let y = -56; y < 0; y += 16) s += `<path d="M${n(-118 + (y + 70) * .28)} ${y} H ${n(118 - (y + 70) * .28)}" stroke="#B9773F" stroke-width="4" opacity=".8"/>`;
    for (let x = -90; x <= 90; x += 30) s += `<path d="M${x} -66 L ${n(x * .86)} -4" stroke="#B9773F" stroke-width="3.5" opacity=".6"/>`;
    s += `<rect x="-128" y="-82" width="256" height="18" rx="9" fill="#C98A52" stroke="${T}" stroke-width="6"/>`;
    return s;
  }
  /** potinho de tinta (de segurar): (0,0) = meio do fundo; cor = a tinta (aparece na boca e no corpo) */
  function potinho(cor) {
    return `<ellipse cx="0" cy="2" rx="44" ry="7" fill="#000" opacity=".12"/>` +
      `<path d="M-40 -84 L -34 -6 Q -34 0 -28 0 H 28 Q 34 0 34 -6 L 40 -84 Z" fill="#fff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
      `<g data-a="tinta"><path d="M-37 -50 L -34 -8 H 34 L 37 -50 Z" fill="${cor}"/><ellipse cx="0" cy="-80" rx="36" ry="9" fill="${cor}" stroke="${T}" stroke-width="5"/></g>` +
      `<path d="M-26 -70 V -20" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;
  }
  /** saquinho de sementes com a figura da cenoura: (0,0) = meio do fundo */
  function saquinho() {
    return `<path d="M-46 0 L -50 -120 Q -50 -128 -42 -128 H 42 Q 50 -128 50 -120 L 46 0 Z" fill="#F7E2B5" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M-50 -112 L -38 -124 L -26 -112 L -14 -124 L -2 -112 L 10 -124 L 22 -112 L 34 -124 L 50 -112" fill="none" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
      `<g transform="translate(0 -56) rotate(20)"><path d="M-10 -32 Q 0 -38 10 -32 L 2 34 Q 0 38 -2 34 Z" fill="${COR.laranja}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M0 -34 L -10 -54 M0 -34 L 0 -58 M0 -34 L 10 -54" stroke="${COR.verdeEsc}" stroke-width="6" stroke-linecap="round"/></g>`;
  }
  /** a sementinha (gota marrom), (0,0) = meio */
  const semente = () => `<ellipse cx="0" cy="0" rx="13" ry="9" fill="#8A5A2B" stroke="${T}" stroke-width="4" transform="rotate(-25)"/><circle cx="-4" cy="-3" r="3" fill="#fff" opacity=".5"/>`;
  /** a pazinha de cavar (cabo para cima): (0,0) = a ponta da pá */
  const pa = () => `<path d="M0 -150 V -50" stroke="${T}" stroke-width="16" stroke-linecap="round"/><path d="M0 -150 V -50" stroke="${COR.amarelo}" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M-26 -56 H 26 L 20 -14 Q 0 8 -20 -14 Z" fill="${COR.azul}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
  /** a folha pintada da Pipoca (a flor), com a tachinha: (0,0) = a tachinha */
  function folhaFlor(tachinha = true) {
    const P = ESC.SALA, k = P.CAV_K;
    // a folha do cavalete: 184 × 232 (na escala do cavalete), a pintura vem em coordenadas do cavalete
    let s = `<g transform="translate(0 ${n(282 * k - P.CAV_Y + 8)})"><rect x="${n(-92 * k)}" y="${n(-398 * k + P.CAV_Y)}" width="${n(184 * k)}" height="${n(232 * k)}" rx="6" fill="#fff" stroke="${T}" stroke-width="5"/>` + P.pinturaPronta(0) + '</g>';
    if (tachinha) s += `<circle cx="0" cy="0" r="9" fill="${COR.coral}" stroke="${T}" stroke-width="4"/>`;
    return s;
  }
  /** o raio de sol que entra pela janela e chega ao chão (um trapézio claro) */
  const raioDeSol = (l0, l1, alto) => `<path d="M${-l0 / 2} 0 H ${l0 / 2} L ${l1 / 2 + 120} ${alto} H ${-l1 / 2 + 120} Z" fill="#FFF2A8" opacity=".5"/>`;
  /** o desenho que cada amigo mostra no fim da pintura (dentro do balão) */
  const DESENHO_AMIGO = {
    bolota: () => `<rect x="-40" y="-36" width="80" height="70" rx="6" fill="#fff" stroke="${T}" stroke-width="4"/>` + ESC.icone('coracao', .9),
    kiko: () => `<rect x="-40" y="-36" width="80" height="70" rx="6" fill="#fff" stroke="${T}" stroke-width="4"/><path d="M-22 22 V 0 L 0 -20 L 22 0 V 22 Z" fill="${COR.laranja}" stroke="${T}" stroke-width="3.5"/>`,
    tuca: () => `<rect x="-40" y="-36" width="80" height="70" rx="6" fill="#fff" stroke="${T}" stroke-width="4"/>` + ESC.icone('sol', .8),
  };

  // ======================================================================== ajudas comuns
  /** Uma peça arrastável pela criança (a mochila, a semente, um pote, uma lancheira). op = {
   *    pegar(w)   começou (w = ponto do mundo)        mover(w)   o dedo andou
   *    soltar(w)  largou: devolve true se valeu (senão a peça volta para (x0, y0) voando) }
   *  A peça anda com o dedo pelo ponto onde foi pega. */
  function arrastavel(h, p, op) {
    let pega = null, x0 = 0, y0 = 0;
    return PC.arrastar(p.el, {
      aoComecar: q => {
        const w = h.api.paraMundo(q);
        x0 = p.x; y0 = p.y; pega = { dx: w.x - p.x, dy: w.y - p.y };
        p.el.style.zIndex = 30;
        PC.som.pegar();
        if (op.pegar) op.pegar(w);
      },
      aoMover: q => { if (!pega) return; const w = h.api.paraMundo(q); p.mover(w.x - pega.dx, w.y - pega.dy); if (op.mover) op.mover(w); },
      aoSoltar: q => {
        if (!pega) return;
        const w = h.api.paraMundo(q); pega = null; p.el.style.zIndex = '';
        if (!op.soltar(w)) { PC.som.soltar(); h.voar(p, x0, y0, 380, 40); if (op.voltou) op.voltou(); }
      },
      aoCancelar: () => { if (!pega) return; pega = null; p.el.style.zIndex = ''; h.voar(p, x0, y0, 300, 30); if (op.voltou) op.voltou(); },
      aoTocar: () => { if (op.tocar) op.tocar(); else { PC.som.clique(); U.animar(p.in, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 300 }); } },
    });
  }
  const perto = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  const itemX = (h, id) => { const i = h.api.item(id); return i ? i.x : 0; };

  /* A mochila nas costas faz parte do desenho de cada um (o corpo dela atrás, as alças na frente: boneco.js vestir
     ('mochila'), e a Pipoca rig.mochila(cor)). Quando ela sai das costas (pendurar no gancho), some do desenho e uma
     mochila inteira (a do cabideiro, ESC.mochila) aparece no mesmo lugar, atrás do ombro, e é ela que voa. */
  const COSTAS = { pipoca: [-26, -60], bolota: [-30, -64], kiko: [-28, -70], tuca: [-30, -58] };   // o fundo da mochila nas costas
  const vestidas = new Set();
  function vestirMochila(h, quem, sim, op) {
    if (sim) vestidas.add(quem); else vestidas.delete(quem);
    if (quem === 'pipoca') { if (h.api.pipoca.rig.mochila) h.api.pipoca.rig.mochila(sim ? corDe('pipoca') : null, op || {}); }
    else h.turma[quem].vestir('mochila', sim ? 'sim' : null);
  }
  /* A mochila que sai das costas é a mesma do cabideiro (ESC.mochila), no mesmo tamanho do começo ao fim, e é levada
     pela ALCINHA de cima: é por ela que se segura, que ela balança e que ela entra no gancho. No desenho dela, o fundo
     fica em (0, 0) e a alça em ALCA; no cabideiro, a mochila pendurada gira em volta do gancho (ESC.SALA.ganchos). */
  const ALCA = [6, -156];
  const GANCHO = `<path d="M0 -14 q 0 22 16 22" fill="none" stroke="${T}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M0 -14 q 0 22 16 22" fill="none" stroke="${COR.cinza}" stroke-width="4" stroke-linecap="round"/>`;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  function novaMochila(h, quem, atras) {
    const p = h.peca(ESC.mochila(corDe(quem)), [-62, -168, 124, 172], { atras });
    p.origem(ALCA[0], ALCA[1]);
    p.ang = 0;
    p.alca = (x, y) => p.mover(x - ALCA[0], y - ALCA[1]);                 // a alça em (x, y) do mundo
    p.ondeAlca = () => ({ x: p.x + ALCA[0], y: p.y + ALCA[1] });
    p.girar = a => { p.ang = a; p.in.style.transform = `rotate(${n(a)}deg)`; };
    return p;
  }
  /** a mochila sai das costas: some do desenho e a inteira aparece no mesmo lugar e tamanho, ainda atrás do corpo */
  function tirarDasCostas(h, quem) {
    vestirMochila(h, quem, false);
    const q = h.pos(quem), [dx, dy] = COSTAS[quem];
    const p = novaMochila(h, quem, h.elDe(quem));
    p.mover(q.x + dx, q.y + dy);
    return p;
  }
  /** passa para a frente de tudo (quando já saiu de trás do corpo de quem leva: a troca de camada não se vê) */
  function paraFrente(h, p) { if (p.atras) { p.atras = null; h.api.fx.appendChild(p.el); } }
  /** o valor no tempo u (0 a 1) de quadros-chave [[u, valor], ...], suave entre eles */
  function chave(lista, u) {
    for (let k = 1; k < lista.length; k++) {
      if (u <= lista[k][0]) { const [u0, a] = lista[k - 1], [u1, b] = lista[k], t = (u - u0) / ((u1 - u0) || 1); return a + (b - a) * t * t * (3 - 2 * t); }
    }
    return lista[lista.length - 1][1];
  }
  /** A subida até o gancho (quem pendura: a mochila sai das costas, sobe pelo lado da cabeça e para com a alça 18 acima
   *  da ponta do gancho, inclinada): primeiro sobe, depois vai de lado até lá (400 ms). */
  async function subirAteGancho(h, p, G, quem) {
    const B = { x: p.x, y: p.y }, A = { x: G.x - ALCA[0], y: G.y - 18 - ALCA[1] }, kx = h.pos(quem).x;
    await h.tween(400, u => {
      const ux = h.suave(lim((u - .25) / .75, 0, 1)), uy = 1 - (1 - u) * (1 - u);
      p.mover(B.x + (A.x - B.x) * ux, B.y + (A.y - B.y) * uy);
      p.girar(-8 * uy);
      // (só passa para a frente quando já saiu toda de trás de quem leva: a beirada dela longe da cabeça)
      const lado = Math.sign(A.x - kx) || -1, borda = lado < 0 ? kx - (p.x + 62) : (p.x - 62) - kx;
      if (borda > 70) paraFrente(h, p);
    });
    paraFrente(h, p);
  }
  /** O encaixe (a alça já está acima do gancho): 0–150 desce 18 e entra no gancho (o gancho é desenhado por cima da
   *  alça, como no cabideiro), 150 o som; 150–260 assenta (desce 3 e volta); 260–960 balança cada vez menos em volta do
   *  gancho (6°, −4°, 2,5°, −1°, 0). No fim, a do desenho do cabideiro fica no lugar: mesmo tamanho, lugar e ângulo. */
  async function encaixar(h, p, G, pendurada) {
    const gEl = h.peca(GANCHO, [-14, -24, 44, 40], { x: G.x - 6, y: G.y + 6 });
    const a0 = p.ang;
    await h.tween(150, u => { p.alca(G.x, G.y - 18 * (1 - u)); }, u => u * u);
    PC.som.encaixar();
    await h.tween(110, u => p.alca(G.x, G.y + 3 * Math.sin(Math.PI * u)));
    const CH = [[0, a0], [.18, 6], [.4, -4], [.6, 2.5], [.8, -1], [1, 0]];
    await h.tween(700, u => p.girar(chave(CH, u)));
    pendurada();
    p.tirar(); gEl.tirar();
  }
  function tirarMochilas(h) { Array.from(vestidas).forEach(q => vestirMochila(h, q, false)); }
  function porMochilas(h, op) { ['pipoca'].concat(AMIGOS).forEach(q => vestirMochila(h, q, true, q === 'pipoca' ? op : null)); }

  // ======================================================================== o dia
  let pinturaMural = null;   // a flor no mural (peça)

  /** Antes do dia: as coisas que o roteiro usa voltam para o lugar e para o estado do começo. */
  function preparar(h) {
    const ids = ['cadeirinha1', 'cadeirinha2', 'cadeirinha3', 'cadeirinha4', 'regador', 'bola', 'pazinha', 'baldinho']
      .concat(ESC.TURMA.map((t, k) => 'banquinho' + (k + 1)), ESC.TURMA.map(t => 'lancheira' + t.id[0].toUpperCase() + t.id.slice(1)));
    h.api.voltarAoLugar(ids);
    const est = (id, e) => { const i = h.api.item(id); if (!i) return; Object.keys(i.e).forEach(k => delete i.e[k]); Object.assign(i.e, e); h.api.redesenhar(id); };
    est('quadroTempo', { tempo: 2, dias: 0 });       // (chuva: um toque e vira sol, o tempo da janela)
    est('lousa', { letra: '' });
    est('cavalete', { pintura: 0, passo: 0 });
    est('cabideiro', { vazio: true });
    h.api.salvar();
  }
  /** os lugares de cada momento (onde cada um começa: ao voltar para um momento salvo, todos aparecem ali) */
  function lugares(h) {
    const cab = h.api.item('cabideiro'), tap = itemX(h, 'tapeteRoda');
    return {
      chegada: { capi: ESC.PORTAO.x + 150, kiko: 1580, tuca: 1440, bolota: 1720, pipoca: ESC.CARRO.x - ESC.CARRO.saida * 560 },
      // (o gancho da Pipoca fica livre: ninguém para na frente dele)
      cabide: { kiko: cab.x - 450, tuca: cab.x - 270, bolota: cab.x - 90, pipoca: cab.x + 330, capi: cab.x + 590 },
      roda: { kiko: tap - 450, pipoca: tap - 230, capi: tap, tuca: tap + 230, bolota: tap + 450 },
      // (as cadeirinhas 1, 2 e 4: a 2 e a 3 ficam encostadas uma na outra)
      lousa: { pipoca: itemX(h, 'lousa') - 580, capi: itemX(h, 'lousa') - 100, bolota: itemX(h, 'cadeirinha1'), kiko: itemX(h, 'cadeirinha2'), tuca: itemX(h, 'cadeirinha4') },
      cavalete: { pipoca: itemX(h, 'cavalete') - 160, capi: itemX(h, 'armarioMateriais') + 70 },
      banheiro: { pipoca: itemX(h, 'piaBanheiro2') - 120, bolota: itemX(h, 'piaBanheiro2') + 140, kiko: itemX(h, 'piaBanheiro2') + 280, tuca: itemX(h, 'piaBanheiro2') + 420, capi: ESC.L.banheiro.x1 + 100 },
      lanche: Object.assign({ capi: h.api.caixa('mesaLanche').x0 - 110 }, ...ESC.TURMA.map((t, k) => ({ [t.id]: itemX(h, 'banquinho' + (k + 1)) }))),
      horta: { capi: itemX(h, 'canteiroSemana') - 230, pipoca: itemX(h, 'canteiroSemana') - 430, kiko: itemX(h, 'canteiroSemana') - 640, tuca: itemX(h, 'canteiroSemana') - 820, bolota: itemX(h, 'canteiroSemana') - 1000 },
      portao: { capi: ESC.PORTAO.x + 160, kiko: 1500, tuca: 1660, bolota: 1820, pipoca: ESC.PORTAO.x - 120 },
    };
  }
  const focoDe = (x, alto = 230) => ({ x, y: CHAO - alto });

  // ------------------------------------------------------------------------ chegada
  async function chegada(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma;
    if (retomado) h.porTodos(L.chegada, focoDe(1300));
    else {
      // a turma ainda está dentro (some), a Capi espera no portão
      tm.capi.por(L.chegada.capi);
      ['kiko', 'tuca', 'bolota'].forEach(q => { tm[q].por(ESC.P0 + 160); tm[q].mostrar(false); });
    }
    // as mochilas: cada um com a sua nas costas
    porMochilas(h);
    api.focar(1300, CHAO - 260, 900);
    tm.capi.virar(-1);
    tm.capi.pose('acena');
    await h.esperar(700);
    // a turma aparece na porta: o Kiko espia primeiro, a Tuca saltita, o Bolota vem atrás
    if (!retomado) {
      const sai = (q, x, atraso, vel) => h.esperar(atraso).then(() => { tm[q].mostrar(true); return tm[q].ir(x, { vel, pose: 'acena' }); });
      await Promise.all([sai('kiko', L.chegada.kiko, 0, 170).then(() => tm.kiko.som(0)), sai('tuca', L.chegada.tuca, 500, 150).then(() => tm.tuca.som(1)), sai('bolota', L.chegada.bolota, 1100, 90)]);
      ['kiko', 'tuca', 'bolota'].forEach(q => tm[q].virar(-1));
    }
    await h.capiDiz('Bom dia, Pipoca! Que bom que você chegou!', 'acena');
    api.pipoca.rig.momento('acena', 1200); api.pipoca.rig.pular(18);
    await h.esperar(900);
    tm.capi.pose('normal');
  }

  // ------------------------------------------------------------------------ 1. chegada e roda (sala)
  async function roda(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma, cab = api.item('cabideiro');
    const ganchoDe = id => { const g = ESC.SALA.ganchos.find(o => o.id === id); return { x: cab.x + g.x, y: cab.y + g.y }; };   // onde a alça encaixa (o pivô da mochila pendurada)
    if (retomado) {
      h.porTodos(L.chegada, focoDe(1300));
      porMochilas(h);
      const c = api.item('cabideiro'); c.e.vazio = true; c.e.pipoca = false; api.redesenhar('cabideiro');
    }
    if (!retomado) await h.sininho();
    // ---- 1a. pendurar a mochila: cada amigo vai até o seu gancho, tira a mochila das costas, sobe e pendura
    await h.fila(L.cabide, { foco: focoDe(cab.x + 40, 250) });
    AMIGOS.forEach(q => h.turma[q].virar(1));
    const cabide = api.item('cabideiro');
    h.missao.mostrar({ rostos: AMIGOS, frase: 'A turma está pendurando as mochilas' });
    for (const q of AMIGOS) {
      const G = ganchoDe(q), k = ESC.TURMA.findIndex(t => t.id === q);
      await tm[q].ir(G.x + 175, { vel: 270 });                 // do lado do gancho, sem encostar na mochila pendurada
      tm[q].virar(-1); tm[q].pose('feliz');                    // braços para cima
      await h.esperar(150);
      const m = tirarDasCostas(h, q);
      await subirAteGancho(h, m, G, q);
      await encaixar(h, m, G, () => { cabide.e.vazio = true; cabide.e.so = (cabide.e.so || []).concat(k); api.redesenhar('cabideiro'); });
      tm[q].som(k);
      h.missao.certo(AMIGOS.indexOf(q));
      tm[q].ir(L.cabide[q], { vel: 270 }).then(() => tm[q].virar(1));   // volta para o lugar (o próximo já vai)
      await h.esperar(250);
    }
    await h.esperar(700);
    // (todas penduradas: o cabideiro volta a ter as mochilas dos amigos no desenho)
    delete cabide.e.so; cabide.e.vazio = false; api.redesenhar('cabideiro'); api.salvar();
    // a vez da Pipoca: o gancho dela brilha; a criança tira a mochila das costas dela e leva pela alça até o gancho
    const gp = ganchoDe('pipoca');
    tm.capi.virar(-1); tm.capi.pose('aponta');
    let mp = null, laco = 0, alvo = null;
    const pegaEl = h.peca('<rect x="-80" y="-120" width="160" height="150" fill="transparent"/>', [-80, -120, 160, 150], { toca: true, teste: 'aula-mochila' });
    const posPega = () => { const q = api.pipoca.pos(); pegaEl.mover(q.x - 40, q.y - 120); };
    posPega();
    const marcaGancho = h.peca('', [-10, -10, 20, 20], { x: gp.x, y: gp.y, teste: 'aula-gancho' });   // (testes: onde soltar)
    /** a mochila vai atrás do dedo pela alça (um pouco atrasada), pendurada: balança para trás conforme o dedo anda;
     *  perto do gancho, ela já se inclina como quem vai pendurar */
    function seguirDedo() {
      laco = 0;
      if (!mp || !alvo || !h.vivo()) return;
      const a = mp.ondeAlca(), nx = a.x + (alvo.x - a.x) * .35, ny = a.y + (alvo.y - a.y) * .35, vx = nx - a.x;
      mp.alca(nx, ny);
      const pertoG = Math.hypot(nx - gp.x, ny - gp.y) < 110;
      mp.girar(mp.ang + ((pertoG ? -6 : lim(vx * 1.3, -16, 16)) - mp.ang) * .2);
      const pq = api.pipoca.pos();
      if (Math.hypot(nx - pq.x, ny - (pq.y - 150)) > 110) paraFrente(h, mp);
      laco = requestAnimationFrame(seguirDedo);
    }
    function devolver() {
      cancelAnimationFrame(laco); laco = 0;
      const volta = mp; mp = null; alvo = null;
      if (!volta) return;
      PC.som.soltar();
      const q = api.pipoca.pos(), x0 = volta.x, y0 = volta.y, x1 = q.x + COSTAS.pipoca[0], y1 = q.y + COSTAS.pipoca[1], a0 = volta.ang;
      h.tween(420, u => { volta.mover(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * 50); volta.girar(a0 * (1 - u)); }, h.suave)
        .then(() => { volta.tirar(); vestirMochila(h, 'pipoca', true); posPega(); });
    }
    let largou = null;
    h.missao.mostrar({ vez: true, figuras: [ESC.mochila(corDe('pipoca'))], frase: 'Pendure a mochila da Pipoca',
      como: 'Arraste a mochila das costas da Pipoca até o gancho que está brilhando.' });
    await h.gesto({
      brilho: [{ x0: gp.x - 70, y0: gp.y - 20, x1: gp.x + 70, y1: gp.y + 160 }],
      dica: () => { const q = api.pipoca.pos(); return { de: { x: q.x - 40, y: q.y - 180 }, para: { x: gp.x, y: gp.y } }; },
      repete: () => { tm.capi.pose('aponta'); h.balao('capi', '<g transform="scale(.42) translate(0 80)">' + ESC.mochila(corDe('pipoca')) + '</g>', 1600); },
      prender: ok => {
        largou = PC.arrastar(pegaEl.el, {
          aoComecar: q => { if (mp) return; mp = tirarDasCostas(h, 'pipoca'); PC.som.pegar(); alvo = api.paraMundo(q); if (!laco) laco = requestAnimationFrame(seguirDedo); },
          aoMover: q => { if (mp) alvo = api.paraMundo(q); },
          aoSoltar: () => {
            if (!mp) return;
            const a = mp.ondeAlca();
            if (Math.hypot(a.x - gp.x, a.y - gp.y) < 150) { cancelAnimationFrame(laco); laco = 0; ok(true); }
            else devolver();
          },
          aoCancelar: devolver,
          aoTocar: () => { api.pipoca.rig.pular(10); PC.som.pulo(); },
        });
      },
    });
    if (largou) largou();
    pegaEl.tirar(); marcaGancho.tirar();
    // a alça vai para cima do gancho e encaixa; a turma faz "ehh!"
    if (!mp) { mp = tirarDasCostas(h, 'pipoca'); await subirAteGancho(h, mp, gp, 'pipoca'); }   // (o teste completa sem arrastar)
    else { const a = mp.ondeAlca(), a0 = mp.ang; await h.tween(150, u => { mp.alca(a.x + (gp.x - a.x) * u, a.y + (gp.y - 18 - a.y) * u); mp.girar(a0 + (-6 - a0) * u); }, h.suave); }
    await encaixar(h, mp, gp, () => { cabide.e.pipoca = true; api.redesenhar('cabideiro'); api.salvar(); });
    h.missao.pronta();
    AMIGOS.forEach((q, k) => h.esperar(k * 140).then(() => { tm[q].momento('feliz', 1200); tm[q].som(k + 2); }));
    api.pipoca.rig.momento('feliz', 1200);
    await h.esperar(1300);
    await h.pausa({ semVolta: true, rostos: ['pipoca'], figuras: [h.ARTE.dedo()], frase: 'Responda à chamada' });

    // ---- 1b. a roda: todos vão para o tapete e sentam
    await h.capiDiz('Vamos fazer a roda!', 'acena');
    await h.fila(L.roda, { foco: focoDe(L.roda.capi, 240) });
    ['kiko', 'pipoca'].forEach(q => q === 'pipoca' || tm[q].virar(1));
    ['tuca', 'bolota'].forEach(q => tm[q].virar(-1));
    AMIGOS.forEach((q, k) => h.esperar(k * 160).then(() => tm[q].sentar(SENTA_CHAO)));
    api.pipoca.rig.pose('sentada'); api.pipoca.mover(L.roda.pipoca, SENTA_CHAO + 14);
    tm.capi.virar(1); tm.capi.pose('normal');
    await h.esperar(800);

    // ---- 1c. a chamada: a Capi aponta e chama; cada um levanta a mão e faz o som; o símbolo aparece em cima
    for (const [k, q] of ['bolota', 'kiko', 'tuca'].entries()) {
      h.missao.mostrar({ rostos: [q], frase: 'A Capi está chamando ' + COM_ARTIGO[q], rotulo: 'Chamada', conta: [k + 1, 4] });
      h.capiAponta(L.roda[q]);
      await h.capiDiz(ESC.TURMA.find(t => t.id === q).nome + '?', null);
      if (q === 'bolota') { tm.bolota.pose('sentada+surpresa'); await h.esperar(700); }   // tímido: encolhe e depois levanta devagar
      tm[q].pose('sentada+acena'); tm[q].som(1);
      h.balao(q, iconeDe(q, 1.1), 1500, true);
      h.missao.certo(0);
      await h.esperar(1300);
      tm[q].pose('sentada');
    }
    h.capiAponta(L.roda.pipoca);
    h.missao.mostrar({ vez: true, rostos: ['pipoca'], figuras: [h.ARTE.dedo()], frase: 'Responda à chamada', rotulo: 'Chamada', conta: [4, 4],
      como: 'A Capi chamou a Pipoca. Toque na Pipoca para ela dizer "presente!"' });
    await h.capiDiz('Pipoca?', null);
    await h.gesto({
      aceita: a => a.pipoca,
      dica: () => { const q = api.pipoca.pos(); return { de: { x: q.x, y: q.y - 150 } }; },
      repete: () => { h.capiAponta(L.roda.pipoca); h.capiDiz('Pipoca?', null); },
    });
    api.pipoca.rig.pose('acena'); api.pipoca.rig.pular(20);
    h.balao('pipoca', iconeDe('pipoca', 1.1), 1500, true);
    h.missao.certo(0); h.missao.pronta();
    await h.pipocaDiz('Presente!');
    await h.esperar(400);
    api.pipoca.rig.pose('sentada');
    tm.capi.pose('feliz');
    await h.esperar(500);
    await h.pausa({ figuras: [h.ARTE.dedo()], frase: 'Conte os amigos da roda' });

    // ---- 1d. quantos vieram? a criança toca em cada um da roda (a Capi não entra na conta)
    tm.capi.pose('pensa');
    await h.capiDiz('Quantos amigos vieram hoje?', 'pensa');
    const contados = [], numeros = [];
    const daRoda = ['kiko', 'pipoca', 'tuca', 'bolota'];
    h.missao.mostrar({ vez: true, figuras: [h.ARTE.dedo()], frase: 'Conte os amigos da roda', rotulo: 'Toque em cada um', conta: [0, daRoda.length],
      como: 'Toque em cada um que está sentado no tapete, um de cada vez (a Pipoca também conta!).' });
    while (contados.length < daRoda.length) {
      const a = await h.gesto({
        aceita: al => { const q = al.pipoca ? 'pipoca' : al.visita; return daRoda.indexOf(q) >= 0 && contados.indexOf(q) < 0; },
        dica: () => { const q = daRoda.find(o => contados.indexOf(o) < 0), p = h.pos(q); return { de: { x: p.x, y: p.y - 140 } }; },
        repete: () => h.capiDiz('Quantos amigos vieram hoje?', 'pensa'),
      });
      const q = a.pipoca ? 'pipoca' : a.visita, k = contados.push(q), p = h.pos(q);
      if (q === 'pipoca') api.pipoca.rig.pular(22); else tm[q].pular(22);
      const num = h.peca(h.ARTE.numero(k), [-46, -46, 92, 92], { k: .9, x: p.x, y: p.y - ALTO_SENTADO[q] });
      h.pop(num, 260, 0, 40);
      numeros.push(num);
      PC.som.contar(k);
      PC.voz.falar(String(k));
      h.missao.contar(k);
    }
    await h.esperar(700);
    // os números se juntam no meio da roda e viram um 4 grandão
    const meio = { x: L.roda.capi, y: CHAO - 520 };
    await Promise.all(numeros.map((num, k) => h.esperar(k * 90).then(() => h.voar(num, meio.x, meio.y, 520, 60))));
    numeros.forEach(num => num.tirar());
    const quatro = h.peca(h.ARTE.numero(daRoda.length, COR.verde), [-46, -46, 92, 92], { k: 1.6, x: meio.x, y: meio.y });
    h.missao.pronta();
    h.pop(quatro, 320);
    PC.som.acerto();
    await h.capiDiz('Quatro amigos! Que turma bonita!', 'palmas');
    await h.festa(true);
    h.sumir(quatro);
    await h.pausa({ figuras: [ESC.icone('sol')], frase: 'Como está o tempo hoje?' });

    // ---- 1e. o tempo: a Capi aponta a janela; lá fora o sol (o raio de sol entra pela janela); a criança toca o quadro
    const jan = { x: L.roda.capi, y: CHAO - 390 };
    // (atrás de todo mundo: a luz cai no chão e na parede, não em cima da turma)
    const raio = h.peca(raioDeSol(260, 520, 390), [-400, -10, 800, 420], { x: jan.x, y: jan.y, atras: api.camada.firstChild });
    raio.el.style.opacity = '0';
    U.animar(raio.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'forwards' });
    tm.capi.virar(-1); tm.capi.pose('aponta');
    api.focar(itemX(h, 'quadroTempo') + 200, CHAO - 380, 800);
    await h.capiDiz('Como está o tempo hoje?', 'aponta');
    const qt = api.item('quadroTempo');
    h.missao.mostrar({ vez: true, figuras: [ESC.icone('sol')], frase: 'Como está o tempo hoje?',
      como: 'Lá fora está sol. Toque no quadro do tempo até aparecer o sol.' });
    await h.gesto({
      deixa: true,
      brilho: 'quadroTempo',
      prender: ok => { h.conferirTempo = () => h.esperar(420).then(() => { if (qt.e.tempo === 0) ok(true); }); },
      aceita: a => { if (a.item === 'quadroTempo') h.conferirTempo(); return false; },
      dica: () => { const b = api.caixa('quadroTempo'); return { de: { x: (b.x0 + b.x1) / 2, y: b.y0 + 90 } }; },
      repete: () => { tm.capi.pose('aponta'); h.capiDiz('Como está o tempo hoje?', 'aponta'); },
    });
    // a figurinha do sol: a bolinha da segunda acende com uma estrelinha
    await h.esperar(300);
    qt.e.dias = 1; api.redesenhar('quadroTempo');
    h.missao.pronta();
    const cq = api.ctx('quadroTempo'); cq.particulas('estrela', -100, -60, 5, { dy: -70, espalha: 60 }); PC.som.acerto();
    tm.capi.pose('joia');
    await h.esperar(1200);
    U.animar(raio.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).then(() => raio.tirar());
    tm.capi.pose('normal');
    await h.pausa({ semVolta: true, fimDoMomento: true, figuras: [FIG_P()], frase: 'Escreva a letra P' });
  }
  /** a altura do número da contagem em cima de quem está sentado na roda */
  const ALTO_SENTADO = { pipoca: 330, kiko: 360, tuca: 300, bolota: 310 };

  // ------------------------------------------------------------------------ 2. a letra do dia (lousa)
  async function letra(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma, lousa = api.item('lousa');
    const sentarAmigos = () => AMIGOS.forEach((q, k) => h.esperar(k * 150).then(() => { tm[q].sentar(SENTA_CADEIRA); }));
    if (retomado) { h.porTodos(L.lousa, focoDe(lousa.x - 360, 330)); sentarAmigos(); }
    else {
      await h.sininho();
      AMIGOS.forEach(q => tm[q].levantar());
      api.pipoca.rig.pose('normal'); api.pipoca.mover(api.pipoca.pos().x, CHAO);
      await h.fila(L.lousa, { foco: focoDe(lousa.x - 360, 330) });
      sentarAmigos();
    }
    lousa.e.letra = ''; api.redesenhar('lousa');
    tm.capi.virar(-1);
    // ---- 2a. a Capi escreve o P na lousa (devagar, com o giz)
    await h.capiDiz('Hoje a ajudante é a Pipoca! Pipoca começa com P!', 'fala');
    // o P: haste de cima para baixo, depois a barriga (coordenadas do mundo)
    const P0 = { x: lousa.x - 360, y: lousa.y - 300 }, ALT = 210, BAR = 130;
    const haste = [P0, { x: P0.x, y: P0.y + ALT }];
    const barriga = []; for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + Math.PI * k / 16; barriga.push({ x: P0.x + 40 + Math.cos(a) * (BAR - 40) * 1.05, y: P0.y + 56 + Math.sin(a) * 56 }); }
    barriga.unshift({ x: P0.x, y: P0.y }); barriga.push({ x: P0.x, y: P0.y + 112 });
    const caminho = haste.concat(barriga);
    const dDe = pts => pts.map((q, k) => `${k ? 'L' : 'M'}${n(q.x - P0.x)} ${n(q.y - P0.y)}`).join(' ');
    const svgP = (feito, pontilhado) => `<path d="${dDe(haste)} ${dDe(barriga)}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="${pontilhado ? '1 24' : 'none'}" opacity="${pontilhado ? .8 : 0}"/>` +
      `<path data-a="feito" d="${feito}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>`;
    const pP = h.peca(svgP('', false), [-60, -40, BAR + 120, ALT + 80], { x: P0.x, y: P0.y });
    tm.capi.pose('escreve');
    PC.som.giz();
    // escreve: a haste (600 ms) e a barriga (800 ms)
    const traco = pP.parte('feito');
    const parcial = (pts, u) => { const m = Math.max(1, Math.round(u * (pts.length - 1))); const fim = pts.slice(0, m + 1); return dDe(fim); };
    const hasteDensa = []; for (let k = 0; k <= 10; k++) hasteDensa.push({ x: P0.x, y: P0.y + ALT * k / 10 });
    await h.tween(600, u => traco.setAttribute('d', parcial(hasteDensa, u)));
    PC.som.giz();
    await h.tween(800, u => traco.setAttribute('d', dDe(hasteDensa) + ' ' + parcial(barriga, u)));
    tm.capi.pose('normal');
    await h.esperar(400);
    // a Capi dá um passo para o lado (a lousa fica livre)
    await tm.capi.ir(L.lousa.capi + 250, { vel: 180 });
    tm.capi.virar(-1);
    // ---- 2b. passar o giz: o P vira pontilhado e a criança passa o dedo (o traço aparece onde o dedo passa)
    pP.trocar(svgP('', true));
    const pontos = hasteDensa.concat(barriga.slice(1));
    const ate = (() => { const l = [0]; for (let k = 1; k < pontos.length; k++) l.push(l[k - 1] + Math.hypot(pontos[k].x - pontos[k - 1].x, pontos[k].y - pontos[k - 1].y)); return l; })();
    let prog = 0;
    const desenhar = () => {
      const f = pP.parte('feito'), h1 = pontos.slice(0, Math.min(prog, 10) + 1), b = prog > 10 ? [P0].concat(pontos.slice(11, prog + 1)) : [];
      f.setAttribute('d', (h1.length > 1 ? dDe(h1) : '') + (b.length > 1 ? ' ' + dDe(b) : ''));
    };
    const toque = h.peca('<rect x="-90" y="-80" width="320" height="380" fill="transparent"/>', [-90, -80, 320, 380], { toca: true, x: P0.x, y: P0.y, teste: 'aula-tracar' });
    let solta = null;
    h.missao.mostrar({ vez: true, figuras: [FIG_P()], frase: 'Escreva a letra P',
      como: 'Passe o dedo por cima do P pontilhado da lousa: primeiro o risco de cima para baixo, depois a barriga.' });
    await h.gesto({
      dica: () => (prog < 10 ? { de: pontos[prog], para: pontos[10] } : { de: P0, para: pontos[Math.min(pontos.length - 1, 19)] }),
      repete: () => { tm.capi.pose('aponta'); h.capiDiz('Pipoca começa com P!', 'aponta'); },
      prender: ok => {
        const andar = w => {
          // o dedo puxa o traço: avança até o ponto mais adiante que está perto do dedo (sem voltar)
          for (let k = Math.min(pontos.length - 1, prog + 6); k > prog; k--) if (perto(w, pontos[k], 80)) { prog = k; desenhar(); if (PC.som.giz && k % 3 === 0) PC.som.giz(); break; }
          if (prog >= pontos.length - 1) ok(true);
        };
        solta = PC.arrastar(toque.el, { aoComecar: q => andar(api.paraMundo(q)), aoMover: q => andar(api.paraMundo(q)), aoSoltar: () => {}, aoTocar: () => {} });
        h.tracarTudo = () => { prog = pontos.length - 1; desenhar(); ok(true); };
      },
    });
    if (solta) solta();
    toque.tirar();
    pP.trocar(svgP(dDe(hasteDensa) + ' ' + dDe(barriga), false));
    h.missao.pronta();
    pP.origem(60, 100);
    U.animar(pP.in, [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 500 });
    api.ctx('lousa').particulas('estrela', P0.x + 60 - lousa.x, P0.y + 100 - lousa.y, 6, { dy: -80, espalha: 140 });
    await h.festa(true);
    await h.pausa({ figuras: [FIG_P(), cestinha()], frase: 'O que começa com P?' });

    // ---- 2c. a cestinha do P: o que começa com P pula para perto do P; o resto dança na cestinha
    const cesta = { x: L.lousa.pipoca - 280, y: CHAO + 20 };
    const pc = h.peca(cestinha(), [-134, -90, 268, 100], { x: cesta.x, y: cesta.y });
    api.pipoca.rig.momento('feliz', 1000);
    h.pop(pc, 300, 0, 0);
    PC.som.pegar();
    const COISAS = [
      { nome: 'pincel', p: true, arte: () => `<g transform="rotate(-50) translate(-10 30)">${PC.pipoca.pincel(null)}</g>`, cx: [-60, -100, 120, 120] },
      { nome: 'bola', p: false, arte: () => ESC.desenho('bola'), cx: [-80, -150, 160, 170], k: .55 },
      { nome: 'pá', p: true, arte: () => pa(), cx: [-40, -160, 80, 170], k: .7 },
      { nome: 'tambor', p: false, arte: () => ESC.desenho('tambor'), cx: [-80, -120, 160, 130], k: .7 },
      { nome: 'pote', p: true, arte: () => ESC.desenho('poteGiz1'), cx: [-40, -70, 80, 80], k: .9 },
    ];
    const pecasCesta = COISAS.map((c, k) => {
      const q = h.peca(c.arte(), c.cx, { k: (c.k || .8) * 1.15, toca: true, x: cesta.x - 176 + k * 88, y: cesta.y - 74, teste: 'aula-cesta-' + k });
      q.coisa = c;
      h.pop(q, 240, 0, 0);
      return q;
    });
    // (no alto da lousa, à direita do P: embaixo ficam as cabeças da turma sentada)
    const VAGAS = [0, 1, 2].map(k => ({ x: P0.x + BAR + 70 + k * 100, y: P0.y + 110 }));
    let noP = 0;
    const offs = [];
    h.missao.mostrar({ vez: true, figuras: [FIG_P(), cestinha()], frase: 'O que começa com P?', rotulo: 'Achadas', conta: [0, 3],
      como: 'Toque nas coisas da cesta que começam com P: o pincel, a pá e o pote.' });
    await h.gesto({
      brilho: [pc],
      dica: () => { const q = pecasCesta.find(o => !o.foi); return q ? { de: { x: q.x, y: q.y - 40 } } : null; },
      repete: () => h.capiDiz('Pipoca começa com P!', 'aponta'),
      prender: ok => pecasCesta.forEach(q => offs.push(PC.arrastar(q.el, {
        aoTocar: async () => {
          if (q.foi || q.ocupada) return;
          q.ocupada = true;
          api.pipoca.rig.olhar(Math.sign(q.x - api.pipoca.pos().x), .3, 1200);
          PC.voz.falar(q.coisa.nome[0].toUpperCase() + q.coisa.nome.slice(1) + '!');
          if (q.coisa.p) {
            q.foi = true;
            const v = VAGAS[noP++];
            PC.som.pulo();
            await h.voar(q, v.x, v.y, 650, 160);
            PC.som.encaixar();
            h.missao.contar(noP);
            // o P sorri (dá um pulinho)
            U.animar(pP.in, [{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 360 });
            if (noP >= 3) ok(true);
          } else {
            q.origem(0, 0);
            PC.som.piu();
            await U.animar(q.in, [0, 12, -12, 10, -6, 0].map((a, i) => ({ transform: `translateY(${i % 2 ? -10 : 0}px) rotate(${a}deg)` })), { duration: 800 });
          }
          q.ocupada = false;
        },
      }))),
    });
    offs.forEach(f => f());
    h.missao.pronta();
    await h.capiDiz('Pincel, pá e pote! Todos começam com P!', 'palmas');
    await h.festa(true);
    pecasCesta.forEach(q => { if (!q.foi) h.sumir(q); });
    h.sumir(pc);
    // o P da Capi vira a letra do dia da lousa (as três coisas e o P desenhado saem; a lousa fica com "P p")
    await h.esperar(300);
    pecasCesta.forEach(q => { if (q.foi) h.sumir(q, 260); });
    lousa.e.letra = 'P'; api.redesenhar('lousa'); api.salvar();
    await h.sumir(pP, 260);
    await h.pausa({ semVolta: true, fimDoMomento: true, figuras: [ESC.icone('flor')], frase: 'Pinte a flor' });
  }

  // ------------------------------------------------------------------------ 3. pintura no cavalete (a flor)
  async function pintura(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma, cav = api.item('cavalete');
    if (retomado) { h.porTodos(Object.assign({}, L.lousa, L.cavalete), focoDe(cav.x + 100, 330)); AMIGOS.forEach(q => tm[q].sentar(SENTA_CADEIRA)); }
    else { await h.sininho(); await h.fila(L.cavalete, { foco: focoDe(cav.x + 100, 330) }); }
    cav.e.pintura = 0; cav.e.passo = 0; api.redesenhar('cavalete');
    tm.capi.virar(-1);
    // a Capi tira o pincel do armário e entrega: o pincel voa da mão dela para a da Pipoca
    tm.capi.pose('acena');
    await h.capiDiz('Vamos pintar!', 'acena');
    const cq = tm.capi.pos();
    const c = api.cena('armarioMateriais', 'pincel', cq.x - 60, cq.y - 300);
    if (!c) return;
    const pp = api.pipoca.pos(), voa = c.el, dx = pp.x - cq.x + 30, dy = pp.y - cq.y + 120;
    await U.animar(voa, [{ transform: 'translate(0px, 0px)' }, { transform: `translate(${n(dx)}px, ${n(dy)}px)` }], { duration: U.duracao(600), easing: 'ease-in-out' });
    voa.style.left = (parseFloat(voa.style.left) + dx) + 'px'; voa.style.top = (parseFloat(voa.style.top) + dy) + 'px';   // (fica lá: a cena tira da mão)
    // os amigos "pintam" nas mesinhas enquanto isso (de vez em quando olham e se mexem)
    let amigosPintam = true;
    (async () => { let k = 0; while (amigosPintam && h.vivo()) { const q = AMIGOS[k++ % 3]; tm[q].momento('sentada+pensa', 900); await h.esperar(1400); } })();
    const fim = new Promise(ok => {
      c.cena.antesDoPasso = async ps => {
        if (ps === 0) { await misturar(h); return; }
        h.missao.mostrar({ vez: true, figuras: [ESC.icone('flor')], frase: 'Pinte a flor', rotulo: 'Partes pintadas', conta: [ps, 4],
          como: 'Toque no cavalete e a Pipoca pinta a próxima parte da flor.' });
        await h.gesto({
          aceita: a => a.item === 'cavalete' || a.pipoca,
          brilho: 'cavalete',
          dica: () => { const b = api.caixa('cavalete'); return { de: { x: (b.x0 + b.x1) / 2, y: b.y0 + 80 } }; },
          repete: () => { tm.capi.pose('aponta'); },
        });
        h.missao.mostrar({ figuras: [ESC.icone('flor')], frase: 'A Pipoca está pintando', rotulo: 'Partes pintadas', conta: [ps, 4] });
      };
      c.cena.depoisDoFim = () => {
        h.missao.mostrar({ figuras: [ESC.icone('flor')], frase: 'A flor está pronta!', rotulo: 'Partes pintadas', conta: [4, 4] });
        h.missao.pronta();
        ok();
      };
    });
    ESC.SALA.pintarComPipoca(c.ctx, c.cena);
    await fim;
    amigosPintam = false;
    // os amigos mostram as folhas deles
    AMIGOS.forEach((q, k) => h.esperar(k * 200).then(() => { tm[q].pose('sentada+feliz'); h.balao(q, DESENHO_AMIGO[q](), 1800, true); tm[q].som(k); }));
    await h.esperar(1200);
    // a flor vai para o mural, com uma tachinha (a folha sai do cavalete e voa até lá)
    const mural = api.caixa('mural'), folha = api.caixa('cavalete');
    pinturaMural = h.peca(folhaFlor(), [-90, -10, 180, 220], { k: 1, x: (folha.x0 + folha.x1) / 2, y: folha.y0 + 10 });
    cav.e.passo = 0; cav.e.pintura = 0; api.redesenhar('cavalete');
    await h.voar(pinturaMural, mural.x1 - 40, mural.y0 + 30, 800, 120);
    PC.som.encaixar();
    pinturaMural.origem(0, 0);
    await U.animar(pinturaMural.in, [0, 6, -4, 2, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 600 });
    tm.capi.pose('feliz');
    await h.capiDiz('Que flor linda! Você vai levar para casa no fim do dia.', 'feliz');
    api.pipoca.rig.momento('comemora', 1200); api.pipoca.rig.pular(16);
    await h.esperar(900);
    await h.pausa({ semVolta: true, fimDoMomento: true, figuras: [ESC.icone('gota')], frase: 'Lave as mãos para o lanche' });
  }
  /** a etapa do caule: a Capi segura o azul e o amarelo; a criança leva um até o outro e aparece o verde */
  async function misturar(h) {
    const api = h.api, tm = h.turma, cq = tm.capi.pos();
    tm.capi.pose('normal');
    // um pote em cada mão, na altura da barriga dela
    const az = h.peca(potinho(COR.azul), [-50, -100, 100, 110], { toca: true, x: cq.x - 75, y: cq.y - 170, teste: 'aula-pote-azul' });
    const am = h.peca(potinho(COR.amarelo), [-50, -100, 100, 110], { toca: true, x: cq.x + 75, y: cq.y - 170, teste: 'aula-pote-amarelo' });
    h.pop(az, 240); h.pop(am, 240);
    api.focar(cq.x - 200, cq.y - 260, 600);
    await h.capiDiz('Azul com amarelo fica verde!', 'fala');
    const offs = [];
    h.missao.mostrar({ vez: true, figuras: [potinho(COR.azul), potinho(COR.amarelo)], frase: 'Azul + amarelo = ?',
      como: 'Arraste um potinho de tinta até o outro para misturar as duas cores.' });
    const quem = await h.gesto({
      brilho: [az, am],
      dica: () => ({ de: { x: az.x, y: az.y - 50 }, para: { x: am.x, y: am.y - 50 } }),
      repete: () => { tm.capi.pose('aponta'); },
      prender: ok => [[az, am], [am, az]].forEach(([de, para]) => offs.push(arrastavel(h, de, { soltar: w => { if (!perto(w, { x: para.x, y: para.y - 50 }, 120)) return false; ok([de, para]); return true; } }))),
    });
    offs.forEach(f => f());
    const [de, para] = quem;
    // o pote que veio derrama no outro: inclina, a tinta cai, o outro gira em redemoinho e fica verde
    await h.voar(de, para.x - 70, para.y - 110, 260, 20);
    de.origem(0, -60);
    await U.animar(de.in, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(60deg)' }], { duration: 300, fill: 'forwards' });
    PC.som.gluglu ? PC.som.gluglu() : PC.som.bolha();
    para.origem(0, -60);
    await U.animar(para.in, [0, 10, -10, 8, -6, 4, 0].map(a => ({ transform: `rotate(${a}deg)` })), { duration: 700 });
    para.trocar(potinho(ESC.SALA.VERDE_T));
    de.trocar(potinho('#fff'));
    h.missao.mostrar({ vez: true, figuras: [potinho(COR.azul), potinho(COR.amarelo), potinho(ESC.SALA.VERDE_T)], frase: 'Azul + amarelo = verde!' });
    h.missao.pronta();
    api.ctx('cavalete').particulas('estrela', (para.x - api.item('cavalete').x), para.y - 120 - api.item('cavalete').y, 5, { dy: -70, espalha: 80 });
    tm.capi.pose('joia');
    await h.esperar(900);
    h.sumir(de); h.sumir(para);
    tm.capi.pose('normal');
  }

  // ------------------------------------------------------------------------ 4. mãos e lanche
  async function lanche(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma;
    if (retomado) h.porTodos(L.banheiro, focoDe(itemX(h, 'piaBanheiro2') + 150, 300));
    else {
      if (pinturaMural) { pinturaMural.tirar(); pinturaMural = null; }
      await h.sininho();
      AMIGOS.forEach(q => tm[q].levantar());
      await h.fila(L.banheiro, { foco: focoDe(itemX(h, 'piaBanheiro2') + 150, 300) });
    }
    AMIGOS.forEach(q => tm[q].virar(-1));
    const primeira = !h.lerEstado().feitos.segunda;
    if (primeira) await h.capiDiz('Antes do lanche, mãos limpinhas!', 'fala');
    // ---- 4a. lavar as mãos: a Pipoca na pia dela; a criança toca a torneira
    api.pipoca.ocupar('piaBanheiro2', 0);
    h.missao.mostrar({ vez: true, figuras: [ESC.icone('gota')], frase: 'Lave as mãos para o lanche', como: 'Toque na torneira da pia.' });
    await h.gesto({
      deixa: true,
      aceita: a => a.item === 'piaBanheiro2',
      brilho: 'piaBanheiro2',
      dica: () => { const b = api.caixa('piaBanheiro2'); return { de: { x: b.x0 + 70, y: b.y0 + 40 } }; },
      repete: () => { tm.capi.pose('aponta'); },
    });
    h.missao.pronta();
    // ela lava (a cena da pia) e os amigos lavam na outra pia, um depois do outro
    const outra = itemX(h, 'piaBanheiro1') - 120;
    await h.esperar(2600);
    const pia = api.item('piaBanheiro2');
    if (pia.e.ligado) api.brincar('piaBanheiro2');     // fecha a torneira
    await h.esperar(500);
    api.pipoca.levantar();
    api.pipoca.rig.momento('feliz', 1400);
    for (const q of AMIGOS) {
      await tm[q].ir(outra + 40, { vel: 250 });
      tm[q].virar(-1); tm[q].pose('palmas');
      api.ctx('piaBanheiro1').particulas('bolha', -80, -170, 4, { dy: -50, espalha: 30 });
      PC.som.bolha();
      await h.esperar(1300);
      tm[q].pose('feliz');
      await tm[q].ir(L.banheiro[q] + 120, { vel: 250 });
    }
    await h.pausa({ semVolta: true, figuras: [ESC.desenho('lancheiraPipoca')], frase: 'Entregue as lancheiras' });
    // ---- 4b. o lanche: todos sentam à mesa; a Capi traz as lancheiras misturadas numa bandeja
    await h.sininho();
    await h.fila(L.lanche, { foco: focoDe(itemX(h, 'mesaLanche') - 220, 300) });
    AMIGOS.forEach((q, k) => h.esperar(k * 140).then(() => tm[q].sentar(SENTA_BANCO)));
    api.pipoca.ocupar('banquinho' + (ESC.TURMA.findIndex(t => t.id === 'pipoca') + 1), 0);
    tm.capi.virar(-1);
    const idDe = q => 'lancheira' + q[0].toUpperCase() + q.slice(1);
    const DONOS = ESC.TURMA.map(t => t.id);
    DONOS.forEach(q => { const i = api.item(idDe(q)); if (i && i.el) i.el.style.visibility = 'hidden'; });
    const mesa = api.caixa('mesaLanche'), bx = L.lanche.capi + 10, by = mesa.y0 + 40;   // (a bandeja nas mãos da Capi)
    const bandeja = h.peca(`<rect x="-230" y="-14" width="460" height="20" rx="10" fill="${COR.lilasCl}" stroke="${T}" stroke-width="6"/>`, [-240, -20, 480, 30], { x: bx, y: by });
    // a ordem da bandeja é misturada (a da Pipoca fica por último)
    const ordem = ['tuca', 'bolota', 'kiko', 'pipoca'];
    const lanc = ordem.map((q, k) => {
      // (a caixa de toque do tamanho da lancheira: uma não cobre a do lado)
      const p = h.peca(ESC.desenho(idDe(q)), [-64, -122, 128, 126], { k: .8, toca: true, x: bx - 165 + k * 110, y: by - 12, teste: 'aula-lancheira-' + q });
      p.dono = q; p.casa = { x: p.x, y: p.y };
      return p;
    });
    h.missao.mostrar({ vez: true, figuras: [ESC.desenho(idDe('pipoca'))], frase: 'Entregue as lancheiras', rotulo: 'Entregues', conta: [0, DONOS.length],
      como: 'Arraste cada lancheira até o dono dela. O desenho na lancheira (estrela, círculo, triângulo, pipoca) mostra de quem é.' });
    await h.capiDiz('Cada um com a sua lancheira!', 'fala');
    const comendo = [];
    for (let vez = 0; vez < DONOS.length; vez++) {
      const offs = [];
      const quer = lanc.filter(p => !p.foi);
      const certo = await h.gesto({
        brilho: [bandeja],                       // (um brilho só, na bandeja: quatro pesam no aparelho fraco)
        dica: () => { const p = quer.find(o => !o.foi); if (!p) return null; const d = h.pos(p.dono); return { de: { x: p.x, y: p.y - 50 }, para: { x: d.x, y: d.y - 120 } }; },
        repete: () => h.capiDiz('Cada um com a sua lancheira!', 'aponta'),
        prender: ok => quer.forEach(p => offs.push(arrastavel(h, p, {
          soltar: w => {
            const q = DONOS.find(d => perto(w, { x: h.pos(d).x, y: h.pos(d).y - 120 }, 130));
            if (!q || comendo.indexOf(q) >= 0) return false;
            if (q === p.dono) { ok(p); return true; }
            // de outro: o amigo olha, faz o som e aponta o dono (o balãozinho mostra o símbolo do dono); a lancheira volta
            if (q !== 'pipoca') { tm[q].som(); h.balao(q, iconeDe(p.dono, 1.1), 1500, true); tm[q].momento('sentada+pensa', 1200); }
            return false;
          },
        }))),
      });
      offs.forEach(f => f());
      certo.foi = true;
      // vai para o lugar dela na mesa, aparece a de verdade e o dono abre e come
      const it = api.item(idDe(certo.dono));
      await h.voar(certo, it.x, it.y, 360, 50);
      certo.tirar();
      it.el.style.visibility = '';
      PC.som.encaixar();
      comendo.push(certo.dono);
      h.missao.contar(comendo.length);
      api.brincar(idDe(certo.dono));               // o fecho salta e a tampa abre: a comida preferida sobe
      if (certo.dono === 'pipoca') { await h.esperar(700); api.pipoca.comer(idDe('pipoca')); }
      else { const q = certo.dono; h.esperar(500).then(() => { tm[q].pose('sentada+come'); tm[q].som(); }); }
    }
    bandeja.tirar();
    h.missao.pronta();
    await h.esperar(4000);
    AMIGOS.forEach(q => tm[q].pose('sentada+feliz'));
    await h.capiDiz('Hora do recreio!', 'acena');
    await h.pausa({ semVolta: true, fimDoMomento: true, figuras: [pa(), semente(), ESC.desenho('regador')], frase: 'Plante uma cenoura' });
  }

  // ------------------------------------------------------------------------ 5. recreio (plantar na horta), brincar e tchau
  async function recreio(h, retomado) {
    const L = lugares(h), api = h.api, tm = h.turma, can = api.item('canteiroSemana');
    const fHorta = focoDe(can.x - 250, 320);
    if (retomado) h.porTodos(L.horta, fHorta);
    else {
      await h.sininho();
      AMIGOS.forEach(q => tm[q].levantar());
      api.pipoca.levantar();
      await h.fila(L.horta, { foco: fHorta });
    }
    AMIGOS.forEach(q => tm[q].virar(1));
    tm.capi.virar(1);
    // o saquinho de sementes na mão da Capi
    const cq = tm.capi.pos();
    const saco = h.peca(saquinho(), [-56, -136, 112, 140], { k: .8, x: cq.x + 70, y: cq.y - 170 });
    h.pop(saco, 240, 0, -60);
    h.missao.mostrar({ vez: true, figuras: [pa(), semente(), ESC.desenho('regador')], frase: 'Plante uma cenoura', rotulo: 'Passos', conta: [0, 3],
      como: 'Primeiro toque na terra do canteiro para cavar um buraquinho.' });
    await h.capiDiz('Vamos plantar uma cenoura!', 'acena');
    // ---- 5a. cavar: a criança toca o canteiro e a pazinha cava um buraquinho
    const terra = { x: can.x, y: can.y - 76 };
    await h.gesto({
      aceita: a => a.item === 'canteiroSemana',
      brilho: 'canteiroSemana',
      dica: () => ({ de: { x: terra.x, y: terra.y - 10 } }),
      repete: () => { tm.capi.pose('aponta'); },
    });
    const paP = h.peca(pa(), [-30, -156, 60, 166], { k: .9, x: terra.x + 20, y: terra.y - 120 });
    for (let k = 0; k < 2; k++) {
      await h.voar(paP, terra.x + 20, terra.y + 4, 180, 0);
      // torrõezinhos de terra pulam para os lados
      [-1, 1, .4].forEach((lado, j) => { const t = h.peca(`<circle r="9" fill="#6E4426" stroke="${T}" stroke-width="3"/>`, [-14, -14, 28, 28], { x: terra.x, y: terra.y - 4 }); h.voar(t, terra.x + lado * (50 + j * 14), terra.y + 6, 380, 50 + j * 16).then(() => h.sumir(t, 150)); });
      PC.som.clique();
      await h.voar(paP, terra.x + 30, terra.y - 90, 220, 0);
    }
    h.sumir(paP);
    const buraco = h.peca(`<ellipse cx="0" cy="0" rx="26" ry="9" fill="#3E2614" stroke="${T}" stroke-width="4"/>`, [-34, -14, 68, 28], { x: terra.x, y: terra.y });
    h.pop(buraco, 200);
    h.missao.certo(0); h.missao.contar(1); h.missao.como('Agora arraste a sementinha até o buraco.');
    // ---- 5b. a sementinha: a criança arrasta do saquinho até o buraco
    const sem = h.peca(semente(), [-20, -16, 40, 32], { k: 1.6, toca: true, x: saco.x, y: saco.y - 120, teste: 'aula-semente' });
    h.pop(sem, 220);
    let off = null;
    await h.gesto({
      brilho: [sem],
      dica: () => ({ de: { x: sem.x, y: sem.y }, para: terra }),
      repete: () => { tm.capi.pose('aponta'); },
      prender: ok => { off = arrastavel(h, sem, { soltar: w => { if (!perto(w, terra, 110)) return false; ok(true); return true; } }); },
    });
    if (off) off();
    await h.voar(sem, terra.x, terra.y, 260, 30);
    sem.tirar();
    // a terra fecha por cima com um montinho e a plaquinha pula
    buraco.trocar(`<path d="M-30 4 Q 0 -22 30 4 Z" fill="#6E4426" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`);
    PC.som.soltar();
    api.ctx('canteiroSemana').pular();
    h.missao.certo(1); h.missao.contar(2); h.missao.como('Agora toque no regador para regar a sementinha.');
    await h.esperar(600);
    // ---- 5c. regar: a criança toca o regador (ele voa e rega, como já faz)
    await h.gesto({
      deixa: true,
      aceita: a => a.item === 'regador',
      brilho: 'regador',
      dica: () => { const b = api.caixa('regador'); return { de: { x: (b.x0 + b.x1) / 2, y: b.y0 + 40 } }; },
      repete: () => { tm.capi.pose('aponta'); },
    });
    h.missao.certo(2); h.missao.contar(3);
    await h.esperar(1800);
    h.missao.pronta();
    buraco.tirar(); h.sumir(saco);
    h.festa(false);
    await h.esperar(1300);
    // ---- 5d. brincar: um minutinho livre (40 s, ou até a criança tocar a Capi com o sino)
    const P = ESC.PATIO;
    tm.kiko.ir(P.escorregador + 260, { vel: 240 }).then(() => tm.kiko.pose('feliz'));
    tm.tuca.ir(P.balanco - 200, { vel: 230 }).then(() => tm.tuca.pose('danca'));
    tm.bolota.ir(P.areia - 220, { vel: 180 }).then(() => tm.bolota.pose('sentada'));
    h.soltarCoisas(true);
    await h.esperar(300);
    const s = h.peca(h.ARTE.sininho(), [-60, -50, 120, 130], { k: .7, x: tm.capi.pos().x + 90, y: tm.capi.pos().y - 400 });
    h.pop(s, 200);
    h.missao.mostrar({ tag: 'RECREIO', figuras: [h.ARTE.sininho()], frase: 'Hora de brincar!',
      como: 'Brinque à vontade no pátio. Para voltar e se despedir, toque na Capi.' });
    await h.gesto({ aceita: a => a.visita === 'capi', prender: ok => h.esperar(40000).then(() => ok('tempo')) });
    h.missao.tirar();
    s.tirar();
    h.soltarCoisas(false);
    // ---- 5e. fim: o sino, a turma no portão com as mochilas (a da Pipoca com a flor enroladinha) e o tchau
    api.pipoca.livre();
    await h.sininho();
    const fim = L.portao;
    await h.fila(Object.assign({}, fim), { foco: focoDe(ESC.PORTAO.x + 200, 260) });
    // cada um pegou a sua no caminho; a da Pipoca leva a flor enroladinha (o canudo aparecendo em cima)
    porMochilas(h, { canudo: true });
    ['kiko', 'tuca', 'bolota'].forEach(q => tm[q].virar(-1));
    tm.capi.virar(-1);
    ['capi', 'kiko', 'tuca', 'bolota'].forEach(q => tm[q].pose('acena'));
    api.pipoca.rig.pose('acena');
    await h.capiDiz('Tchau, Pipoca! Até amanhã!', 'acena');
    AMIGOS.forEach((q, k) => h.esperar(k * 150).then(() => tm[q].som(k)));
    await h.esperar(900);
    // o dia acabou: fica guardado antes de ela entrar no carro (a escola some com a viagem)
    h.concluir();
    api.viajar('casa');
  }

  PC.aula.dia('segunda', { preparar, momentos: [chegada, roda, letra, pintura, lanche, recreio], lembranca: 'flor' });
})();
