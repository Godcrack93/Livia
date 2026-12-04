/* Mundo da Pipoca — o DIA DE AULA na escola: o condutor.
   A escola (telas/casa.js com o lugar 'escola') cria o condutor quando abre: PC.aula.criar(api, { chegando, params }).
   O roteiro de cada dia mora no arquivo do dia (escola/segunda.js...) e registra: PC.aula.dia(nome, { momentos: [...] }).
   Cada momento é uma função async (h, retomado) que conduz a turma e espera os gestos da criança com as ferramentas `h`
   (abaixo). Entre uma tarefa e a outra há uma PAUSA LIVRE (h.pausa): tudo se solta, a Pipoca pode ser pega para
   brincar e a próxima tarefa espera na plaquinha, até a criança tocar o sininho (ali ou na mão da Capi).
   Regras do dia (SEGUNDA.md): ninguém erra; a criança conduz (nada passa sozinho); o que está em jogo brilha;
   parada 5 s → a mãozinha mostra o gesto; 12 s → a Capi repete o pedido apontando; o dia é salvo no começo de cada
   momento (voltando, o momento recomeça com a turma já no lugar).

   O que a tela pede do condutor:
     travado()   no dia de aula as coisas não saem do lugar (tocar continua valendo)
     conduz()    a aula está conduzindo (quem fala é ela)
     chegou()    o carro chegou: o dia começa (devolve true se a aula cuida da chegada)
     tocou(alvo) um toque: { item: id } | { pipoca: true } | { visita: nome } | { ponto: {x, y} } — true = era dela
                 (os três primeiros também levam `ponto`, o lugar do dedo no mundo: ver atrasDoDedo)
     reanexar()  a camada dos itens foi refeita: as peças que moram nela voltam (as mochilas nas costas)
     destruir(), teste (atalhos dos testes) */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util, NS = 'http://www.w3.org/2000/svg';
  const DIAS = {}, ORDEM_DIAS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'];
  const CHAVE = 'escolaAula';
  const T = '#3A2A5A';
  const ESC = () => window.ESCOLA;
  const n = v => Math.round(v * 10) / 10;

  const CSS = `
    .pc-aula-el { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
    .pc-aula-el > .in { width: 100%; height: 100%; }
    .pc-aula-el svg { display: block; overflow: visible; }
    .pc-aula-el.toca { pointer-events: auto; touch-action: none; cursor: pointer; }
    .pc-aula-brilho { position: absolute; left: 0; top: 0; pointer-events: none; border-radius: 50%;
      background: radial-gradient(closest-side, rgba(255,246,160,.95), rgba(255,232,110,.55) 55%, rgba(255,232,110,0));
      animation: pcAulaBrilho 1.6s ease-in-out infinite; will-change: opacity, transform; }
    @keyframes pcAulaBrilho { 0%, 100% { opacity: .3; transform: scale(.94); } 50% { opacity: 1; transform: scale(1.05); } }
    .pc-aula-veu { position: absolute; inset: 0; background: #FFF8EA; opacity: 0; pointer-events: none; z-index: 40; transition: opacity .45s ease; }
    .pc-aula-veu.ve { opacity: 1; }
    .pc-aula-capa { position: absolute; inset: 0; z-index: 39; }

    /* a plaquinha de missão: no alto, entre o botão de voltar (e o de modo) e o da engrenagem */
    .pc-missao { position: absolute; left: 345px; width: 740px; top: 12px; z-index: 30; display: flex; flex-direction: column;
      align-items: center; pointer-events: none; font-family: var(--fonte); color: var(--tinta); }
    .pc-missao .cartao { position: relative; pointer-events: auto; touch-action: manipulation; cursor: pointer; max-width: 740px;
      background: #FFF8E8; border: 5px solid var(--tinta); border-radius: 30px; box-shadow: 0 6px 0 var(--tinta);
      transform: translateY(-200px); transition: transform .38s cubic-bezier(.3, 1.35, .5, 1); will-change: transform; }
    .pc-missao.ve .cartao { transform: none; }
    .pc-missao.vez .cartao { background: #FBF3FF; }
    .pc-missao.vez .cartao::after { content: ''; position: absolute; inset: -13px; border-radius: 40px; border: 6px solid #B48BE0;
      pointer-events: none; animation: pcMissaoAnel 1.6s ease-in-out infinite; will-change: opacity, transform; }
    @keyframes pcMissaoAnel { 0%, 100% { opacity: .2; transform: scale(.995); } 50% { opacity: 1; transform: scale(1.012); } }
    .pc-missao .corpo { display: flex; align-items: center; gap: 14px; padding: 8px 16px 8px 10px; }
    .pc-missao .figs { display: flex; gap: 6px; flex: none; }
    .pc-missao .fig { position: relative; width: 76px; height: 76px; flex: none; }
    .pc-missao .figs.muitas .fig { width: 62px; height: 62px; }
    .pc-missao .disco { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; background: #fff; border: 4px solid var(--tinta); }
    .pc-missao .disco svg { position: absolute; inset: 4px; width: calc(100% - 8px); height: calc(100% - 8px); overflow: visible; }
    .pc-missao .disco.rosto svg { inset: 0; width: 100%; height: 100%; }
    .pc-missao .selo { position: absolute; right: -6px; bottom: -6px; width: 32px; height: 32px; border-radius: 50%; background: #fff;
      border: 3px solid var(--tinta); }
    .pc-missao .selo svg { width: 100%; height: 100%; display: block; }
    .pc-missao .certo { position: absolute; left: -6px; top: -6px; width: 34px; height: 34px; transform: scale(0); }
    .pc-missao .certo svg, .pc-missao .okGrande svg { width: 100%; height: 100%; display: block; }
    .pc-missao .tx { display: flex; flex-direction: column; line-height: 1.08; min-width: 0; }
    .pc-missao .tag { font-size: 19px; font-weight: 700; letter-spacing: .07em; color: #7D8A99; }
    .pc-missao.vez .tag { color: #8A55C8; }
    .pc-missao .frase { font-size: 31px; font-weight: 700; }
    .pc-missao .conta { font-size: 22px; font-weight: 600; color: #8A7458; margin-top: 2px; }
    .pc-missao .conta:empty { display: none; }
    .pc-missao .ajuda { flex: none; width: 46px; height: 46px; border-radius: 50%; background: #fff; border: 4px solid var(--tinta);
      display: grid; place-items: center; font-size: 30px; font-weight: 700; line-height: 1; margin-left: 2px; }
    .pc-missao .ajuda.nao { display: none; }
    /* na pausa livre, o "?" vira o sininho de continuar: maior, amarelo e balançando */
    .pc-missao .ajuda.sino { width: 70px; height: 70px; background: #FFC93C; box-shadow: 0 4px 0 var(--tinta); animation: pcMissaoSino 1.6s ease-in-out infinite; transform-origin: 50% 18%; }
    .pc-missao .ajuda.sino svg { width: 46px; height: 46px; display: block; overflow: visible; }
    @keyframes pcMissaoSino { 0%, 60%, 100% { transform: rotate(0deg); } 70% { transform: rotate(14deg); } 80% { transform: rotate(-11deg); } 90% { transform: rotate(6deg); } }
    .pc-missao.pausa .cartao { background: #FFFBEA; }
    .pc-missao.pausa .tag { color: #C98A1B; }
    .pc-missao .okGrande { position: absolute; right: -18px; top: 50%; width: 92px; height: 92px; margin-top: -46px; transform: scale(0); pointer-events: none; }
    .pc-missao .como { pointer-events: auto; margin-top: 12px; max-width: 700px; background: #fff; border: 4px dashed #CDB68E; border-radius: 22px;
      padding: 8px 20px; font-size: 24px; font-weight: 600; line-height: 1.2; display: none; }
    .pc-missao .como b { color: #8A55C8; }
    .pc-missao.ve .como.aberta { display: block; }
    .pc-missao .dias { display: flex; gap: 10px; margin-top: 10px; padding: 6px 12px; border-radius: 16px; background: #FFF8E8;
      border: 3px solid var(--tinta); opacity: 0; transition: opacity .3s; }
    .pc-missao.ve .dias { opacity: 1; }
    .pc-missao .dias i { width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 3px solid var(--tinta); }
    .pc-missao .dias i.feito { background: var(--verde); }
    .pc-missao .dias i.agora { background: var(--ouro); transform: scale(1.3); }
  `;

  /** Cabeças (do pé ao alto da cabeça, px do mundo), para os balõezinhos e os números da contagem. */
  const ALTO = { capi: 450, bolota: 320, kiko: 360, tuca: 310, pipoca: 330 };

  // ======================================================================== desenhos do dia (peças simples)
  const ARTE = {
    /** balãozinho de figura (sem letras): (0,0) = a ponta do rabinho, embaixo; a figura vai no meio (0, -78) */
    balao: dentro => `<path d="M-62 -140 H 62 Q 80 -140 80 -122 V -40 Q 80 -22 62 -22 H 16 L 0 0 L -12 -22 H -62 Q -80 -22 -80 -40 V -122 Q -80 -140 -62 -140 Z" fill="#fff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
      `<g transform="translate(0 -81)">${dentro}</g>`,
    /** o número da contagem numa bolinha (0,0) = meio */
    numero: (k, cor = '#FFD23F') => `<circle r="40" fill="${cor}" stroke="${T}" stroke-width="6"/><circle cx="-14" cy="-16" r="8" fill="#fff" opacity=".55"/>` +
      `<text y="17" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="50" fill="${T}">${k}</text>`,
    /** o sininho de mão da Capi: (0,0) = o cabo (onde a mão segura); a boca fica embaixo */
    sininho: () => `<path d="M-6 -4 V -40" stroke="${T}" stroke-width="16" stroke-linecap="round"/><path d="M-6 -4 V -40" stroke="#B9773F" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M-40 52 Q -38 2 -6 0 Q 26 2 28 52 Q 32 58 38 60 L -50 60 Q -44 58 -40 52 Z" fill="#FFC93C" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M-26 20 Q -22 8 -12 6" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/><g data-a="badalo"><circle cx="-6" cy="66" r="9" fill="#B9773F" stroke="${T}" stroke-width="5"/></g>`,
    /** o certinho verde (svg inteiro) */
    certo: () => `<svg viewBox="-50 -50 100 100" xmlns="${NS}"><circle r="44" fill="#5DBB63" stroke="${T}" stroke-width="7"/>` +
      `<path d="M-21 1 L -6 15 L 22 -14" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    /** o dedinho que toca (com a ondinha do toque) */
    dedo: () => `<circle cx="-2" cy="-36" r="22" fill="none" stroke="#B48BE0" stroke-width="6"/><circle cx="-2" cy="-36" r="36" fill="none" stroke="#B48BE0" stroke-width="4" opacity=".5"/>` +
      `<path d="M-12 -34 Q -12 -46 -2 -46 Q 8 -46 8 -34 V -4 Q 20 -10 28 -2 Q 36 8 30 22 L 22 44 Q 18 54 6 54 H -14 Q -26 54 -30 42 L -38 12 Q -40 2 -32 0 Q -24 -2 -12 10 Z" fill="#FFE0C2" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
  };

  /** Os rostos para a plaquinha: o bicho parado, recortado na cabeça (viewBox de cada desenho). */
  const ROSTO = { capi: '62 32 176 176', bolota: '74 40 142 142', kiko: '74 98 146 146', tuca: '90 10 196 196', pipoca: '34 4 202 202' };
  const rostos = {};
  function rostoDe(nome) {
    if (!rostos[nome]) {
      const s = nome === 'pipoca' ? PC.pipoca.svg('normal') : PC.boneco.svg(nome, 'normal');
      rostos[nome] = s.replace(/viewBox="[^"]*"/, `viewBox="${ROSTO[nome]}"`);
    }
    return rostos[nome];
  }

  // ======================================================================== o condutor
  function criar(api, op = {}) {
    U.estilo('aula', CSS);
    const timers = [], pecas = new Set();
    let vivo = true;
    let conduzindo = false;     // a aula está no comando (o dia está acontecendo)
    let travar = false;          // as coisas não saem do lugar (todo o dia, menos o recreio livre)
    let espera = null;           // { aceita(alvo), ok } — o gesto que o momento espera agora
    let dia = null, momentoAgora = -1, gestos = 0;
    const viva = () => vivo && api.vivo();
    const vis = api.visitas();
    const turma = {};            // os controles do roteiro (visita.js: ordem) — capi, bolota, kiko, tuca
    const NOMES = ['capi', 'kiko', 'tuca', 'bolota'];

    // ---------------------------------------------------------------- tempo
    /** espera ms (o dia sumiu: não volta nunca — o roteiro fica parado ali e é recolhido) */
    const esperar = ms => new Promise(ok => { timers.push(setTimeout(() => { if (viva()) ok(); }, U.duracao(ms))); });
    const quadro = () => new Promise(ok => requestAnimationFrame(t => { if (viva()) ok(t); }));
    /** anima de 0 a 1 em ms (fn(u) a cada quadro) */
    async function tween(ms, fn, ease = u => u) {
      const t0 = performance.now(), dur = Math.max(1, U.duracao(ms));
      for (;;) {
        const t = await quadro(), u = Math.min(1, (t - t0) / dur);
        fn(ease(u), u);
        if (u >= 1) return;
      }
    }
    const suave = u => u * u * (3 - 2 * u);

    // ---------------------------------------------------------------- estado guardado
    function lerEstado() {
      const g = PC.dados.extra(CHAVE);
      return Object.assign({ feitos: {}, dia: null, momento: 0, lembrancas: [] }, g && typeof g === 'object' ? g : {});
    }
    function guardar(fn) { const e = lerEstado(); fn(e); PC.dados.extra(CHAVE, e); return e; }

    // ---------------------------------------------------------------- peças no mundo
    /** Uma peça desenhada no mundo. caixa = [x, y, l, a] do desenho (o (0,0) do desenho fica no ponto do mundo dado em
     *  mover). Mora no fx (por cima de tudo) ou na camada dos itens, logo atrás de `atras` (um elemento: a Pipoca, um
     *  amigo). toca: recebe toques (PC.arrastar). */
    function peca(svg, caixa, op = {}) {
      const [bx, by, bl, ba] = caixa, k = op.k || 1;
      const el = U.el('div', { class: 'pc-aula-el' + (op.toca ? ' toca' : '') });
      if (op.teste) el.dataset.teste = op.teste;
      el.style.width = (bl * k) + 'px'; el.style.height = (ba * k) + 'px';
      el.innerHTML = `<div class="in"><svg viewBox="${bx} ${by} ${bl} ${ba}" width="${bl * k}" height="${ba * k}" xmlns="${NS}">${svg}</svg></div>`;
      const p = {
        el, in: el.firstChild, x: 0, y: 0, k, atras: op.atras || null, caixa,
        mover(x, y) { p.x = x; p.y = y; el.style.transform = `translate3d(${n(x + bx * k)}px, ${n(y + by * k)}px, 0)`; },
        trocar(s) { el.firstChild.firstChild.innerHTML = s; },
        tirar() { el.remove(); pecas.delete(p); },
        /** a origem das animações de dentro (escala, giro) no ponto (x, y) do desenho */
        origem(x, y) { p.in.style.transformOrigin = `${n((x - bx) * k)}px ${n((y - by) * k)}px`; },
        parte: nome => el.querySelector(`[data-a="${nome}"]`),
      };
      pecas.add(p);
      colocar(p);
      p.mover(op.x || 0, op.y || 0);
      return p;
    }
    function colocar(p) {
      if (p.atras && p.atras.parentNode) p.atras.parentNode.insertBefore(p.el, p.atras);
      else api.fx.appendChild(p.el);
    }
    /** aparece com um "pop" (escala 0 → 1,12 → 1), saindo do ponto (x, y) do desenho */
    function pop(p, ms = 240, x = 0, y = 0) {
      p.origem(x, y);
      return U.animar(p.in, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'scale(1)' }], { duration: ms, easing: 'ease-out' });
    }
    function sumir(p, ms = 180) {
      return U.animar(p.in, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }).then(() => p.tirar());
    }
    /** leva a peça de onde está até (x, y) em arco (altura `arco` acima da reta), em ms */
    function voar(p, x, y, ms = 600, arco = 120) {
      const x0 = p.x, y0 = p.y;
      return tween(ms, u => p.mover(x0 + (x - x0) * u, y0 + (y - y0) * u - Math.sin(Math.PI * u) * arco), suave);
    }

    // ---------------------------------------------------------------- quem segue quem (mochila nas costas)
    const seguindo = new Map();   // peça -> { quem, dx, dy }
    let rafSegue = 0;
    function grudar(p, quem, dx, dy) { seguindo.set(p, { quem, dx, dy }); if (!rafSegue) rafSegue = requestAnimationFrame(seguir); }
    function soltar(p) { seguindo.delete(p); }
    function seguir() {
      rafSegue = 0;
      if (!vivo || !seguindo.size) return;
      seguindo.forEach((s, p) => { if (!p.el.isConnected) { seguindo.delete(p); return; } const q = pos(s.quem); p.mover(q.x + s.dx, q.y + s.dy); });
      rafSegue = requestAnimationFrame(seguir);
    }
    const pos = quem => (quem === 'pipoca' ? api.pipoca.pos() : turma[quem].pos());
    const elDe = quem => (quem === 'pipoca' ? api.pipoca.el : turma[quem].el);

    // ---------------------------------------------------------------- falas e balões
    /** A Capi fala (a frase fica muda até ser gravada; a boca só mexe se tiver som) */
    async function capiDiz(texto, pose = 'fala') {
      const c = turma.capi;
      if (pose) c.pose(pose);
      const f = PC.voz.falar(texto);
      setTimeout(() => { if (viva() && PC.voz.falando() && !PC.voz.silenciosa()) c.rig.falar(true); }, 40);
      await f;
      if (viva()) c.rig.falar(false);
      await esperar(150);
    }
    const pipocaDiz = texto => api.pipoca.diz(texto);
    /** balãozinho de figura em cima de alguém, por ms (0 = fica até tirar); devolve a peça */
    function balao(quem, dentro, ms = 1800, sentado = false) {
      const q = pos(quem), k = .9;
      const p = peca(ARTE.balao(dentro), [-86, -146, 172, 152], { k, x: q.x + 24, y: q.y - ALTO[quem] - (sentado ? -30 : 10) });
      pop(p, 260, 0, 0);
      if (ms) esperar(ms).then(() => { if (p.el.isConnected) sumir(p); });
      return p;
    }

    // ---------------------------------------------------------------- brilho do que está em jogo
    /** alvos: id de item, peça, ou caixa { x0, y0, x1, y1 } do mundo. Devolve a função que apaga. */
    function brilhar(alvos) {
      const els = [];
      (Array.isArray(alvos) ? alvos : alvos ? [alvos] : []).forEach(a => {
        let b = null, antes = null;
        if (typeof a === 'string') { b = api.caixa(a); const i = api.item(a); antes = i && i.el; }
        else if (a && a.el && a.caixa) { const [bx, by, bl, ba] = a.caixa; b = { x0: a.x + bx * a.k, y0: a.y + by * a.k, x1: a.x + (bx + bl) * a.k, y1: a.y + (by + ba) * a.k }; antes = a.el; }
        else if (a && a.x0 != null) b = a;
        if (!b) return;
        const w = (b.x1 - b.x0) + 120, h = (b.y1 - b.y0) + 120;
        const el = U.el('div', { class: 'pc-aula-brilho' });
        el.style.width = w + 'px'; el.style.height = h + 'px';
        el.style.left = n(b.x0 - 60) + 'px'; el.style.top = n(b.y0 - 60) + 'px';   // (só a escala e a opacidade animam: a placa de vídeo faz sozinha)
        if (antes && antes.parentNode) antes.parentNode.insertBefore(el, antes); else api.fx.insertBefore(el, api.fx.firstChild);
        els.push(el);
      });
      return () => els.forEach(e => e.remove());
    }

    // ---------------------------------------------------------------- a mãozinha e a Capi repetindo
    let ultimoToque = performance.now();
    const marcarToque = () => { ultimoToque = performance.now(); };
    api.raiz.addEventListener('pointerdown', marcarToque, true);
    /** Fica de olho enquanto a criança não faz o gesto: aos 5 s a mãozinha; aos 12 s a Capi repete; e de novo. */
    function ajudante(o) {
      let dicaFeita = false, dica = null;
      marcarToque();
      const mostrarDica = () => {
        dicaFeita = true;
        if (dica) { dica.parar(); dica = null; }
        const d = o.dica && o.dica();
        if (d) {
          const de = api.naTela(d.de.x, d.de.y), para = d.para ? api.naTela(d.para.x, d.para.y) : null;
          dica = PC.ui.dica(de, para, { raiz: api.raiz, vezes: 2 });
        }
        missao.chamar();
      };
      const t = setInterval(() => {
        if (!viva()) return;
        const parado = performance.now() - ultimoToque;
        if (parado > U.duracao(5000) && !dicaFeita) mostrarDica();
        if (parado > U.duracao(12000)) {
          marcarToque(); dicaFeita = false;
          missao.abrirComo();
          if (o.repete) o.repete();
        }
      }, 400);
      timers.push(t);
      return {
        parar() { clearInterval(t); if (dica) dica.parar(); },
        /** a criança (ou quem está com ela) tocou na plaquinha: a mãozinha e o pedido da Capi, já */
        agora() { marcarToque(); mostrarDica(); if (o.repete) o.repete(); },
      };
    }
    let ajudaAtual = null;       // o ajudante do gesto que está sendo esperado (a plaquinha chama)

    // ---------------------------------------------------------------- a plaquinha de missão (no alto da tela)
    /* O que fazer agora, para quem ainda não ouve a Capi (as falas estão mudas) e para os pais, que leem: as figuras e os
       rostos (para a criança), a linha de cima (OLHE = só assistir; SUA VEZ = a criança faz, a moldura pulsa), a frase,
       a contagem e, tocando nela, o "como fazer" (que também abre sozinho quando a Capi repete o pedido, aos 12 s).
       Embaixo, uma bolinha por parte do dia. Uma peça só, fora do mundo; anima só posição, tamanho e opacidade. */
    const missao = (() => {
      const el = U.el('div', { class: 'pc-missao', teste: 'missao' });
      const cartao = U.el('div', { class: 'cartao', role: 'button', 'aria-label': 'O que fazer agora', teste: 'missao-cartao' });
      const corpo = U.el('div', { class: 'corpo' });
      const figs = U.el('div', { class: 'figs' });
      const tag = U.el('div', { class: 'tag' }), frase = U.el('div', { class: 'frase' }), conta = U.el('div', { class: 'conta' });
      const ajuda = U.el('div', { class: 'ajuda', html: '?' });
      const okGrande = U.el('div', { class: 'okGrande', html: ARTE.certo() });
      const como = U.el('div', { class: 'como', teste: 'missao-como' });
      const dias = U.el('div', { class: 'dias' });
      corpo.append(figs, U.el('div', { class: 'tx' }, tag, frase, conta), ajuda);
      cartao.append(corpo, okGrande);
      el.append(cartao, como, dias);
      api.raiz.appendChild(el);
      let atual = null, saindo = 0, aoSino = null;    // aoSino: a pausa livre espera o toque na plaquinha
      const SINO = `<svg viewBox="-70 -60 140 150" xmlns="${NS}">${ARTE.sininho()}</svg>`;
      const caixas = new Map();    // figura -> viewBox (medida uma vez)

      /** uma figura num disco: svg inteiro, ou o desenho solto (o viewBox sai da medida dele) */
      function figura(f) {
        const disco = U.el('div', { class: 'disco' });
        if (typeof f === 'object') { if (f.fundo) disco.style.background = f.fundo; f = f.svg; }
        if (f.startsWith('<svg')) { disco.innerHTML = f; return disco; }
        disco.innerHTML = `<svg xmlns="${NS}" viewBox="${caixas.get(f) || '-60 -60 120 120'}"><g>${f}</g></svg>`;
        if (!caixas.has(f)) {
          // (medida depois de entrar na página)
          requestAnimationFrame(() => {
            const g = disco.querySelector('g');
            if (!g || !g.isConnected) return;
            try {
              const b = g.getBBox(), l = Math.max(b.width, b.height) * 1.12, vb = `${n(b.x + b.width / 2 - l / 2)} ${n(b.y + b.height / 2 - l / 2)} ${n(l)} ${n(l)}`;
              caixas.set(f, vb); g.parentNode.setAttribute('viewBox', vb);
            } catch (e) { /* (sem medida: fica a caixa padrão) */ }
          });
        }
        return disco;
      }
      function rosto(nome) {
        const fig = U.el('div', { class: 'fig' });
        const disco = U.el('div', { class: 'disco rosto', html: rostoDe(nome) });
        const t = ESC() && ESC().TURMA_TODA.find(o => o.id === nome);
        if (t) disco.style.borderColor = t.cor;
        fig.appendChild(disco);
        if (t) fig.appendChild(U.el('div', { class: 'selo', html: `<svg viewBox="-40 -40 80 80" xmlns="${NS}">${ESC().icone(t.simbolo, .9)}</svg>` }));
        return fig;
      }
      function marcarDias() {
        const D = DIAS[dia], total = D ? D.momentos.length - 1 : 0, agora = momentoAgora - 1;   // (a chegada não conta)
        if (dias.childElementCount !== total) { dias.innerHTML = ''; for (let k = 0; k < total; k++) dias.appendChild(U.el('i')); }
        Array.from(dias.children).forEach((b, k) => { b.className = k < agora ? 'feito' : k === agora ? 'agora' : ''; });
      }
      const textoConta = () => (atual && atual.conta ? (atual.rotulo ? atual.rotulo + ' · ' : '') + atual.conta[0] + ' de ' + atual.conta[1] : '');
      const pulinho = alvo => U.animar(alvo, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });

      cartao.addEventListener('pointerdown', ev => {
        ev.stopPropagation();
        if (!atual) return;
        if (aoSino) { const f = aoSino; aoSino = null; f(); return; }      // (pausa livre: tocar aqui continua a aula)
        if (PC.som.clique) PC.som.clique();
        pulinho(corpo);
        abrirComo();
        if (ajudaAtual) ajudaAtual.agora();
      });
      function abrirComo() { if (atual && atual.como) como.classList.add('aberta'); }

      return {
        /** mostra (ou troca) a missão. o = { vez, tag, rostos: [nomes], figuras: [svg | {svg, fundo}], frase,
         *  conta: [feitos, total], rotulo (antes da conta), como (o "como fazer" para quem lê) } */
        mostrar(o) {
          clearTimeout(saindo);
          const jaVia = el.classList.contains('ve');
          atual = Object.assign({}, o, o.conta ? { conta: o.conta.slice() } : {});
          figs.innerHTML = '';
          (o.rostos || []).forEach(nome => figs.appendChild(rosto(nome)));
          (o.figuras || []).forEach(f => { const fig = U.el('div', { class: 'fig' }); fig.appendChild(figura(f)); figs.appendChild(fig); });
          figs.classList.toggle('muitas', figs.childElementCount >= 3);
          Array.from(figs.children).forEach(f => f.appendChild(U.el('div', { class: 'certo', html: ARTE.certo() })));
          tag.textContent = o.tag || (o.vez ? 'SUA VEZ' : 'OLHE');
          frase.textContent = o.frase || '';
          conta.textContent = textoConta();
          como.innerHTML = o.como ? '<b>Como fazer:</b> ' : '';
          if (o.como) como.appendChild(document.createTextNode(o.como));
          como.classList.remove('aberta');
          ajuda.classList.toggle('nao', !o.como && !o.sino);
          ajuda.innerHTML = o.sino ? SINO : '?'; ajuda.classList.toggle('sino', !!o.sino); el.classList.toggle('pausa', !!o.sino);
          if (!o.sino) aoSino = null;
          okGrande.getAnimations().forEach(a => a.cancel());
          el.classList.toggle('vez', !!o.vez);
          marcarDias();
          if (!jaVia) el.classList.add('ve'); else pulinho(corpo);
        },
        /** A pausa livre: mostra a PRÓXIMA tarefa (o = como em mostrar) com o sininho no lugar do "?" e devolve uma Promise
         *  que cumpre quando a criança toca na plaquinha. tocarSino() cumpre de fora (a criança tocou na Capi). */
        aguardar(o) {
          this.mostrar(Object.assign({}, o, { tag: 'PRÓXIMA', vez: false, sino: true, como: null }));
          return new Promise(ok => { aoSino = ok; });
        },
        tocarSino() { if (aoSino) { const f = aoSino; aoSino = null; f(); } },
        /** a contagem andou (k feitos); com figura de cada passo, ela ganha o certinho */
        contar(k) {
          if (!atual || !atual.conta) return;
          atual.conta[0] = k;
          conta.textContent = textoConta();
          pulinho(conta);
        },
        /** o certinho na figura k (o amigo respondeu, o passo foi feito) */
        certo(k = 0) {
          const c = figs.children[k] && figs.children[k].querySelector('.certo');
          if (!c) return;
          U.animar(c, [{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
        },
        /** muda só o "como fazer" (a missão de vários passos) */
        como(txt) { if (!atual) return; atual.como = txt; como.innerHTML = '<b>Como fazer:</b> '; como.appendChild(document.createTextNode(txt)); ajuda.classList.remove('nao'); },
        /** a missão foi cumprida: o certinho grande e a plaquinha sobe */
        pronta() {
          if (!atual) return Promise.resolve();
          if (PC.som.acerto) PC.som.acerto();
          atual = null;
          U.animar(okGrande, [{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .7 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
          return new Promise(ok => { saindo = setTimeout(() => { el.classList.remove('ve', 'vez'); como.classList.remove('aberta'); ok(); }, U.duracao(900)); });
        },
        /** sai sem certinho */
        tirar() { clearTimeout(saindo); atual = null; aoSino = null; el.classList.remove('ve', 'vez', 'pausa'); como.classList.remove('aberta'); },
        /** a mãozinha apareceu: a plaquinha chama junto */
        chamar() { if (atual && el.classList.contains('ve')) pulinho(cartao.firstChild); },
        abrirComo,
        destruir() { clearTimeout(saindo); el.remove(); },
        estado: () => ({ ve: el.classList.contains('ve'), vez: el.classList.contains('vez'), frase: frase.textContent, conta: conta.textContent, como: como.classList.contains('aberta') ? como.textContent : '' }),
      };
    })();

    /** O que o momento espera e está debaixo do dedo, atrás do que foi tocado (alvo.ponto = o dedo no mundo): uma coisa
     *  que brilha (as de `brilho`), a Pipoca ou um amigo. Sem nada: null. */
    function atrasDoDedo(alvo) {
      const w = alvo.ponto;
      if (!w || !espera) return null;
      for (const id of espera.itens) {
        if (alvo.item === id) continue;
        const b = api.caixa(id);
        if (b && w.x > b.x0 - 20 && w.x < b.x1 + 20 && w.y > b.y0 - 20 && w.y < b.y1 + 20) return { item: id, ponto: w };
      }
      for (const q of ['pipoca'].concat(NOMES)) {
        if ((q === 'pipoca' ? alvo.pipoca : alvo.visita === q) || (q !== 'pipoca' && !turma[q])) continue;
        const c = pos(q), outro = q === 'pipoca' ? { pipoca: true, ponto: w } : { visita: q, ponto: w };
        if (Math.abs(w.x - c.x) < 110 && w.y < c.y + 20 && w.y > c.y - ALTO[q] && espera.aceita(outro)) return outro;
      }
      return null;
    }

    /**
     * Espera um gesto da criança. o = {
     *   aceita(alvo)   o toque que vale (os de tocou()); deixa: true = o toque também faz o que faria (a torneira abre)
     *   prender(ok)    o momento liga o gesto dele (uma peça arrastável chama ok(valor) quando acontece)
     *   brilho         o que brilha enquanto espera (ids, peças, caixas)
     *   dica()         { de: {x, y}, para?: {x, y} } no mundo: a mãozinha (toque em `de`, ou arrastar de `de` a `para`)
     *   repete()       a Capi repete o pedido (aos 12 s parada)
     * } -> Promise(valor)
     */
    async function gesto(o) {
      const apagar = brilhar(o.brilho);
      const aj = ajudante(o);
      ajudaAtual = aj;
      const r = await new Promise(ok => {
        espera = { aceita: o.aceita || (() => false), ok, deixa: !!o.deixa, itens: [].concat(o.brilho || []).filter(b => typeof b === 'string') };
        if (o.prender) o.prender(v => { if (espera && espera.ok === ok) espera = null; ok(v); });
      });
      aj.parar(); apagar();
      if (ajudaAtual === aj) ajudaAtual = null;
      gestos++;
      return r;
    }

    // ---------------------------------------------------------------- andar
    /** a velocidade de cada um quando a turma vai para os lugares (px/s): depressa, para a criança não ficar esperando;
     *  o Bolota é o mais devagar, mas não fica para trás */
    const VEL = { capi: 250, kiko: 260, tuca: 250, bolota: 200 };
    let ultimoFoco = null;       // para onde a câmera olhava na última arrumação (a volta da pausa olha para lá de novo)
    /** A Pipoca anda pulando (como no cavalete: ela só anda no ar) até x */
    let andaPip = 0;             // cada caminhada nova (ou um corte de cena) para a anterior
    function pipocaAnda(x, vel = 300) {
      const meu = ++andaPip;
      return new Promise(ok => {
        api.pipoca.livre();
        const p0 = api.pipoca.pos(), dx = x - p0.x, dist = Math.abs(dx);
        if (dist < 6) { ok(); return; }
        const ms = Math.max(300, dist / vel * 1000), pulos = Math.max(1, Math.round(ms / 300)), dur = U.duracao(ms) || 1;
        api.pipoca.rig.saltitar(16, (dur / pulos) || 1, pulos);
        api.pipoca.rig.olhar(Math.sign(dx), 0, dur);
        const t0 = performance.now();
        const passo = t => {
          if (!viva()) return;
          if (meu !== andaPip) { ok(); return; }
          const u = Math.min(1, (t - t0) / dur);
          api.pipoca.mover(p0.x + dx * u, api.C.pisoDe('dentro'));
          if (u < 1) requestAnimationFrame(passo); else ok();
        };
        requestAnimationFrame(passo);
      });
    }
    /**
     * A turma vai junto para os lugares do próximo momento: a Capi na frente, depois o Kiko, a Tuca, a Pipoca e o Bolota
     * por último, devagar. A câmera acompanha a Pipoca. Longe demais (do refeitório ao pátio), andam um pouco e a tela
     * clareia e abre lá (corte). destinos = { capi: x, kiko: x, tuca: x, bolota: x, pipoca: x }; foco = {x, y}.
     */
    async function fila(destinos, o = {}) {
      if (o.foco) ultimoFoco = o.foco;
      const pp = api.pipoca.pos();
      const longe = Math.abs((destinos.pipoca != null ? destinos.pipoca : pp.x) - pp.x) > 2200;
      const vai = [];
      const ordem = ['capi', 'kiko', 'tuca', 'pipoca', 'bolota'];
      if (longe) {
        // andam um trecho para o lado do destino, a tela clareia, todos aparecem lá e a tela volta
        const dir = Math.sign(destinos.pipoca - pp.x) || 1;
        ordem.forEach((q, k) => { if (destinos[q] == null) return; const x0 = pos(q).x; vai.push(esperar(k * 160).then(() => (q === 'pipoca' ? pipocaAnda(x0 + dir * 420) : turma[q].ir(x0 + dir * 420, { vel: VEL[q] })))); });
        await esperar(1100);
        await clarear(true);
        andaPip++;
        ordem.forEach(q => { if (destinos[q] == null) return; if (q === 'pipoca') api.pipoca.mover(destinos.pipoca, api.C.pisoDe('dentro')); else turma[q].por(destinos[q]); });
        const f = o.foco || { x: destinos.pipoca, y: api.C.pisoDe('dentro') - 200 };
        api.focar(f.x, f.y, 1);
        await esperar(250);
        await clarear(false);
        return;
      }
      let seguindoCam = true;
      ordem.forEach((q, k) => {
        if (destinos[q] == null) return;
        const atraso = k * 170;
        vai.push(esperar(atraso).then(() => (q === 'pipoca' ? pipocaAnda(destinos.pipoca) : turma[q].ir(destinos[q], { vel: VEL[q] }))));
      });
      // a câmera vai junto com a Pipoca (suave), e no fim mostra o lugar do momento
      (async () => { while (seguindoCam && viva()) { const p = api.pipoca.pos(); api.seguir(p.x, p.y - 200); await quadro(); } })();
      await Promise.all(vai);
      seguindoCam = false;
      if (o.foco) { api.focar(o.foco.x, o.foco.y, 700); await esperar(500); }
    }
    /** véu claro por cima da tela (corte de cena) */
    let veu = null;
    function clarear(sim) {
      if (!veu) { veu = U.el('div', { class: 'pc-aula-veu' }); api.raiz.appendChild(veu); }
      veu.classList.toggle('ve', sim);
      return esperar(480);
    }
    /** põe todo mundo direto nos lugares (voltando para um momento salvo) */
    function porTodos(destinos, foco) {
      if (foco) ultimoFoco = foco;
      andaPip++;
      Object.keys(destinos).forEach(q => { if (q === 'pipoca') { api.pipoca.livre(); api.pipoca.mover(destinos.pipoca, api.C.pisoDe('dentro')); } else if (turma[q]) turma[q].por(destinos[q]); });
      if (foco) api.focar(foco.x, foco.y, 1);
    }

    // ---------------------------------------------------------------- o sininho da Capi (troca de momento)
    async function sininho() {
      const c = turma.capi, q = c.pos();
      c.pose('acena');
      const s = peca(ARTE.sininho(), [-60, -50, 120, 130], { k: .8, x: q.x + 92, y: q.y - 410 });
      pop(s, 200, -6, 0);
      await esperar(220);
      s.origem(-6, -40);
      if (PC.som.sino) PC.som.sino();
      // balança no cabo: 4 idas e voltas que diminuem (o badalo atrasa um pouquinho)
      await U.animar(s.in, [[0, 0], [.15, 22], [.35, -18], [.55, 12], [.75, -7], [.9, 3], [1, 0]].map(([o, a]) => ({ offset: o, transform: `rotate(${a}deg)` })), { duration: U.duracao(1100), easing: 'ease-in-out' });
      await sumir(s, 160);
      c.pose('normal');
    }

    // ---------------------------------------------------------------- a pausa livre entre duas tarefas
    let pausaOk = null;          // a pausa está valendo: tocar na Capi (ou no sininho da plaquinha) continua
    const AMIGOS = ['kiko', 'tuca', 'bolota'];
    const POSES_DE_FOLGA = ['feliz', 'danca', 'pensa', 'acena', 'normal'];
    /**
     * PAUSA LIVRE: a tarefa acabou e a próxima espera. o = { rostos, figuras, frase (os da plaquinha da PRÓXIMA tarefa),
     *   semVolta: true = depois da pausa a turma vai para outro lugar (ninguém precisa voltar para onde estava),
     *   fimDoMomento: true = a pausa fecha o momento (sair agora e voltar depois começa no momento seguinte) }
     * 0 ms: as coisas se soltam e a Pipoca pode ser pega; quem estava sentado levanta; a Capi fica com o sininho na mão
     * e os amigos passeiam por perto (não saem do cômodo, nem são arrastados). A cada 30 s o sininho balança uma vez.
     * A criança toca o sininho (na plaquinha ou na Capi): as coisas voltam para o lugar e travam, a Pipoca e os amigos
     * voltam depressa para onde estavam (sem semVolta) e o roteiro segue.
     */
    async function pausa(o = {}) {
      const piso = api.C.pisoDe('dentro'), c = turma.capi;
      if (o.fimDoMomento) guardar(e => { e.momento = momentoAgora + 1; });
      // a foto de onde cada um estava (para a volta)
      api.pipoca.levantar();
      const pip0 = api.pipoca.pos(), foto = { pip: pip0, pipSentada: Math.abs(pip0.y - piso) > 4, amigos: {} };
      AMIGOS.forEach(q => { foto.amigos[q] = { x: turma[q].pos().x, chao: turma[q].chao() }; });
      if (foto.pipSentada) { api.pipoca.rig.pose('normal'); api.pipoca.mover(pip0.x, piso); }
      travar = false;
      let emPausa = true;
      const folgar = async q => {
        const a = turma[q];
        await esperar(200 + Math.random() * 700);
        while (emPausa && viva()) {
          await a.ir(foto.amigos[q].x + (Math.random() - .5) * 2 * (o.raio || 230), { vel: 130, pose: POSES_DE_FOLGA[Math.floor(Math.random() * POSES_DE_FOLGA.length)] });
          if (!emPausa) return;
          if (Math.random() < .35) a.som();
          await esperar(1400 + Math.random() * 2400);
        }
      };
      AMIGOS.forEach(folgar);
      // a Capi com o sininho
      c.pose('acena');
      const q0 = c.pos(), sino = peca(ARTE.sininho(), [-60, -50, 120, 130], { k: .8, x: q0.x + 92, y: q0.y - 410 });
      pop(sino, 200, -6, 0);
      const balancar = () => { sino.origem(-6, -40); if (PC.som.sino) PC.som.sino(); missao.chamar();
        U.animar(sino.in, [[0, 0], [.2, 18], [.45, -14], [.7, 8], [1, 0]].map(([f, g]) => ({ offset: f, transform: `rotate(${g}deg)` })), { duration: U.duracao(800), easing: 'ease-in-out' }); };
      const lembrete = setInterval(() => { if (viva() && emPausa) balancar(); }, 30000);
      timers.push(lembrete);
      await new Promise(ok => { pausaOk = ok; missao.aguardar(o).then(ok); });
      // ---- a criança tocou o sininho: a aula continua
      pausaOk = null; emPausa = false; clearInterval(lembrete);
      balancar();
      travar = true;
      missao.tirar();
      api.voltarAoLugar(api.C.inicial().map(i => i.id));
      api.pipoca.livre();
      if (!o.semVolta) {
        if (ultimoFoco) api.focar(ultimoFoco.x, ultimoFoco.y, 600);
        const longe = Math.abs(api.pipoca.pos().x - foto.pip.x) > 1800;
        if (longe) { await clarear(true); andaPip++; api.pipoca.mover(foto.pip.x, piso); AMIGOS.forEach(q => turma[q].por(foto.amigos[q].x)); if (ultimoFoco) api.focar(ultimoFoco.x, ultimoFoco.y, 1); await esperar(200); await clarear(false); }
        await Promise.all(AMIGOS.map(q => turma[q].ir(foto.amigos[q].x, { vel: 320 }).then(() => { if (foto.amigos[q].chao != null) turma[q].sentar(foto.amigos[q].chao); }))
          .concat(longe ? [] : [pipocaAnda(foto.pip.x, 440)]));
        if (foto.pipSentada) { api.pipoca.rig.pose('sentada'); api.pipoca.mover(foto.pip.x, foto.pip.y); }
      } else AMIGOS.forEach(q => { turma[q].pose('normal'); });
      await sumir(sino, 160);
      c.pose('normal');
      await esperar(250);
    }

    // ---------------------------------------------------------------- as ferramentas dos momentos
    const h = {
      api, turma, ARTE, esperar, tween, quadro, suave,
      peca, pop, sumir, voar, grudar, soltar, pos, elDe,
      capiDiz, pipocaDiz, balao, brilhar, gesto, pausa, pipocaAnda, fila, porTodos, sininho, clarear,
      vivo: viva,
      /** a plaquinha de missão no alto: mostrar(o), contar(k), certo(k), como(txt), pronta(), tirar() */
      missao,
      /** som próprio de um amigo (ou de todos, um depois do outro) */
      somDe(quem, k) { if (turma[quem]) turma[quem].som(k); },
      /** a turma toda comemora (cada um com o seu jeito), sentada ou de pé */
      async festa(sentados = false) {
        ['bolota', 'kiko', 'tuca'].forEach((q, k) => esperar(k * 120).then(() => { turma[q].momento(sentados ? 'sentada+palmas' : 'palmas', 1300); turma[q].som(k); }));
        api.pipoca.rig.momento(sentados ? 'sentada' : 'comemora', 1300);
        if (!sentados) api.pipoca.rig.pular(20);
        if (PC.som.acerto) PC.som.acerto();
        await esperar(1300);
      },
      /** a Capi aponta para x (vira para lá) */
      capiAponta(x) { const c = turma.capi; c.virar(x - c.pos().x); c.pose('aponta'); },
      /** guarda o estado de um item e redesenha */
      estadoDe(id) { const i = api.item(id); return i ? i.e : {}; },
      mudou(id) { const cx = api.ctx(id); if (cx) cx.mudou(); },
      /** o dia salvo: guardar(fn) */
      guardar, lerEstado,
      /** o dia acabou (antes de a Pipoca ir embora: a tela some com o carro) */
      concluir() {
        const D = DIAS[dia];
        guardar(e => { e.feitos[dia] = true; e.dia = null; e.momento = 0; if (D && D.lembranca && e.lembrancas.indexOf(D.lembranca) < 0) e.lembrancas.push(D.lembranca); });
      },
      /** o recreio livre: as coisas voltam a mexer (true) ou param (false) */
      soltarCoisas(sim) { travar = !sim; },
    };

    // ---------------------------------------------------------------- correr o dia
    async function correrDia(nome, desde) {
      const D = DIAS[nome];
      if (!D) return;
      dia = nome; conduzindo = true; travar = true;
      NOMES.forEach(q => { turma[q] = vis && vis.ordem(q); });
      if (NOMES.some(q => !turma[q])) { console.warn('aula: falta alguém da turma'); conduzindo = false; travar = false; return; }
      if (desde === 0 && D.preparar) D.preparar(h);
      for (let k = desde; k < D.momentos.length && viva(); k++) {
        momentoAgora = k;
        guardar(e => { e.dia = nome; e.momento = k; });
        try { await D.momentos[k](h, k === desde && desde > 0); missao.tirar(); }
        catch (err) {
          missao.tirar();
          // (um erro no roteiro: o dia para ali — sem dar o dia por feito — e a escola fica de brincar)
          console.error('aula', nome, k, err);
          conduzindo = false; travar = false; NOMES.forEach(q => vis.solto(q));
          return;
        }
      }
      if (!viva()) return;
      // fim do dia (o último momento já levou a Pipoca embora, ou não)
      guardar(e => { e.feitos[nome] = true; e.dia = null; e.momento = 0; if (D.lembranca && e.lembrancas.indexOf(D.lembranca) < 0) e.lembrancas.push(D.lembranca); });
      conduzindo = false; travar = false;
      NOMES.forEach(q => vis.solto(q));
    }
    /** O dia que vem agora: o que estava pela metade; senão, o primeiro que ainda não foi (só existem os que têm roteiro). */
    function proximoDia() {
      const e = lerEstado();
      if (e.dia && DIAS[e.dia]) return { nome: e.dia, desde: e.momento || 0 };
      const nome = ORDEM_DIAS.find(d => DIAS[d] && !e.feitos[d]);
      return nome ? { nome, desde: 0 } : null;
    }
    /** livre: a escola de brincar (a turma solta, as coisas mexem) */
    function brincarLivre() { conduzindo = false; travar = false; }

    // a decisão de quando a escola abre
    const prox = proximoDia();
    const livreDeVez = op.params && op.params.aula === false;
    const vaiConduzir = !livreDeVez && !!prox;
    if (vaiConduzir) {
      conduzindo = true; travar = true;
      // (os amigos já ficam no comando do roteiro: ninguém sai passeando antes de começar)
      NOMES.forEach(q => { turma[q] = vis && vis.ordem(q); });
      if (!op.chegando) timers.push(setTimeout(() => { if (viva()) correrDia(prox.nome, prox.desde); }, U.duracao(600)));
    }

    return {
      travado: () => travar,
      conduz: () => conduzindo,
      chegou() {
        if (!vaiConduzir) return false;
        correrDia(prox.nome, prox.desde);
        return true;
      },
      tocou(alvo) {
        if (!conduzindo) return false;
        if (pausaOk) {                                                   // pausa livre: só a Capi (com o sininho) é da aula
          if (alvo.visita === 'capi') { missao.tocarSino(); return true; }
          if (alvo.visita && turma[alvo.visita]) { turma[alvo.visita].pular(12); turma[alvo.visita].som(); return true; }
          return false;
        }
        if (espera && espera.aceita(alvo)) { const e = espera; espera = null; e.ok(alvo); return !e.deixa; }
        // o dedo pegou outra coisa (um amigo na frente do cavalete): se o que o momento espera está ali atrás, é ele que vale
        const atras = espera ? atrasDoDedo(alvo) : null;
        if (atras) {
          const e = espera;
          if (e.deixa && atras.item) api.brincar(atras.item);            // (o toque também faz o que a coisa faz: a torneira abre)
          if (e.aceita(atras)) { if (espera === e) espera = null; e.ok(atras); }
          return true;
        }
        // um amigo tocado fora do combinado: um pulinho e o som dele (o roteiro segue)
        if (alvo.visita && turma[alvo.visita] && alvo.visita !== 'capi') { turma[alvo.visita].pular(12); turma[alvo.visita].som(); return true; }
        if (alvo.visita === 'capi') { turma.capi.pular(10); return true; }
        return false;
      },
      reanexar() { pecas.forEach(p => { if (p.atras) colocar(p); }); },
      destruir() {
        vivo = false;
        timers.forEach(t => { clearTimeout(t); clearInterval(t); });
        cancelAnimationFrame(rafSegue);
        api.raiz.removeEventListener('pointerdown', marcarToque, true);
        pecas.forEach(p => p.el.remove()); pecas.clear();
        if (veu) veu.remove();
        missao.destruir();
      },
      teste: {
        estado: () => ({ dia, momento: momentoAgora, conduzindo, travar, espera: !!espera, pausa: !!pausaOk, gestos, guardado: lerEstado(), missao: missao.estado() }),
        /** continua a aula numa pausa livre (como tocar o sininho) */
        sino: () => { if (!pausaOk) return false; missao.tocarSino(); return true; },
        /** faz o gesto que está sendo esperado (alvo como em tocou), ou devolve false */
        tocar: alvo => (espera && espera.aceita(alvo) ? (() => { const e = espera; espera = null; e.ok(alvo); return true; })() : false),
        /** completa a espera atual com o valor dado (os gestos de arrastar) */
        fazer: v => { if (!espera) return false; const e = espera; espera = null; e.ok(v); return true; },
        h,
      },
    };
  }

  PC.aula = {
    criar,
    /** o estilo da plaquinha de missão (a história usa a mesma plaquinha na casa: js/historia.js) */
    estilo: () => U.estilo('aula', CSS),
    /** registra o roteiro de um dia: { preparar(h), momentos: [async (h, retomado) => ...], lembranca } */
    dia(nome, def) { DIAS[nome] = def; },
    dias: () => Object.keys(DIAS),
    /** testes: apaga o dia guardado (a escola volta a começar pela segunda) */
    zerar() { PC.dados.extra(CHAVE, undefined); },
  };
})();
