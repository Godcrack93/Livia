/* Mundo da Pipoca — o MOTOR DA HISTÓRIA (MUNDO-DA-PIPOCA.md, seções 3 e 4; CAPITULO-1.md).
   O jogo anda em DIAS. Cada dia tem uma fila de PASSOS (ir para a escola, abrir a caixa do dia, dormir) e a plaquinha de
   missão mostra o passo de agora. A criança nunca é obrigada: pode brincar o quanto quiser; a história só anda quando
   ela faz o passo. Dormir na cama, de noite, passa para o dia seguinte.

   Capítulo 1 — Casa nova: a Pipoca acabou de se mudar. A casa começa com o básico e SETE CAIXAS DA MUDANÇA empilhadas na
   sala; cada dia tem a sua caixa, que aparece no cômodo dela. Abrir a caixa (rasgar a fita, abrir as abas, puxar as
   coisas) traz as coisas novas para o BAÚ, que só mostra o que já foi descoberto.

   PC.historia.estado()              { cap, dia, passo, caixas: { quarto: true }, desc: [ids], novos: [ids] } (guardado)
   PC.historia.descoberto(id)        a coisa já saiu de alguma caixa? (o baú da casa mostra só essas, mais as de sempre)
   PC.historia.novo(id)              saiu da caixa e ainda não foi posta na casa (a cartinha do baú ganha uma estrela)
   PC.historia.diaAtual(), passoAtual(), DIAS, CAIXAS
   PC.historia.naCasa(api, op)       o condutor da história dentro da casa (telas/casa.js): as caixas, a plaquinha, a noite
   PC.historia.abrirLivro(raiz)      o LIVRO DA PIPOCA: onde a história parou (os dias, os cômodos arrumados, os capítulos)
   PC.historia.zerar()               testes: a história volta para o dia da chegada

   TOQUE JUSTO (memória do projeto): a caixa do dia é tocada pela forma do desenho dela, e ganha de quem está na frente
   (a Pipoca, um móvel): é o que a história espera. Arrastar continua sendo da Pipoca ou do móvel. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util, NS = 'http://www.w3.org/2000/svg', T = '#3A2A5A';
  const CHAVE = 'historia';

  // ======================================================================== o capítulo 1
  /** as caixas da mudança: o cômodo (para onde ela vai), o nome falado, a figura da etiqueta e o que vem dentro */
  const CAIXAS = {
    quarto: { nome: 'do quarto', comodo: 'quarto', figura: 'ursinho', cor: '#FF8FC2', lugar: { x: 1560, andar: 'cima' },
      itens: ['ursinho', 'abajur', 'tapeteQuarto', 'despertador', 'pantufas', 'mobile', 'quadroArcoIris'] },
    cozinha: { nome: 'da cozinha', comodo: 'cozinha', figura: 'panela', cor: '#FFC93C', lugar: { x: 5600, andar: 'baixo' },
      itens: ['pipoqueira', 'liquidificador', 'panela', 'fruteira', 'filtro', 'escorredor', 'panoDePrato'] },
    banheiro: { nome: 'do banheiro', comodo: 'banheiro', figura: 'pato', cor: '#4DA3FF', lugar: { x: 5900, andar: 'cima' },
      itens: ['pato', 'sabonete', 'espelho', 'copoEscovas', 'tapeteBanheiro', 'papel', 'plantaBanheiro'] },
    sala: { nome: 'da sala', comodo: 'sala', figura: 'tv', cor: '#2EC4B6', lugar: { x: 2700, andar: 'baixo' },
      itens: ['tv', 'rack', 'poltrona', 'tapeteSala', 'luminariaPe', 'quadroPaisagem', 'relogio'] },
    brinquedos: { nome: 'dos brinquedos', comodo: 'quarto', figura: 'bola', cor: '#9B7BFF', lugar: { x: 2250, andar: 'cima' },
      itens: ['bola', 'piao', 'carrinho', 'pipa', 'bau', 'livros', 'prateleiraQuarto'] },
    quintal: { nome: 'do quintal', comodo: 'quintal', figura: 'regador', cor: '#7CCB5E', lugar: { x: 8900, andar: 'fora' },
      itens: ['piscininha', 'rede', 'casinhaPassarinho', 'mesinha', 'banco', 'baldinho', 'varal'] },
    enfeites: { nome: 'dos enfeites', comodo: 'sala', figura: 'bandeirinhas', cor: '#FF7A6B', lugar: { x: 3000, andar: 'baixo' },
      itens: ['bandeirinhas', 'luzinhas', 'luzinhasCurtas', 'quadroFlor', 'vasinho', 'plantaSala'] },
  };
  /** os dias do capítulo, na ordem: a caixa de cada um e a escola (só entra quando o dia de aula já existe: PC.aula) */
  const DIAS = [
    { id: 'chegada', nome: 'Domingo', curto: 'D', titulo: 'A chegada', caixa: 'quarto' },
    { id: 'segunda', nome: 'Segunda', curto: 'S', titulo: 'O primeiro dia de aula', caixa: 'cozinha', escola: 'segunda' },
    { id: 'terca', nome: 'Terça', curto: 'T', titulo: 'A horta', caixa: 'banheiro', escola: 'terca' },
    { id: 'quarta', nome: 'Quarta', curto: 'Q', titulo: 'A noite do cinema', caixa: 'sala', escola: 'quarta' },
    { id: 'quinta', nome: 'Quinta', curto: 'Q', titulo: 'A primeira visita', caixa: 'brinquedos', escola: 'quinta' },
    { id: 'sexta', nome: 'Sexta', curto: 'S', titulo: 'Os convites', caixa: 'quintal', escola: 'sexta' },
    { id: 'sabado', nome: 'Sábado', curto: 'S', titulo: 'A festa', caixa: 'enfeites' },
  ];
  const CAPITULOS = [
    { n: 1, titulo: 'Casa nova' }, { n: 2, titulo: 'A grande festa da cidade' }, { n: 3, titulo: 'As sementes do Vovô Tufo' }, { n: 4, titulo: 'Vem aí um irmãozinho' },
  ];
  /** as falas novas da história (sem áudio gravado ainda: aparecem só no balão; ver gravacao/AUDIOS-PENDENTES.md) */
  const FALA = {
    chegada: 'Chegamos na casa nova! Quanta caixa!',
    novaCaixa: 'Uma caixa da mudança! O que será que tem dentro?',
    outroDia: 'Essa caixa é para outro dia!',
    cheia: 'Tudo no baú! Agora é só arrumar.',
    noite: 'Já está de noite. Que sono!',
    bomDia: 'Bom dia!',
    fim: 'A casa nova está arrumadinha!',
  };

  // ======================================================================== o estado guardado
  function estado() {
    const g = PC.dados.extra(CHAVE);
    const e = Object.assign({ v: 1, cap: 1, dia: 0, passo: 0, caixas: {}, desc: [], novos: [] }, g && typeof g === 'object' ? g : {});
    e.dia = U.limitar(e.dia | 0, 0, DIAS.length - 1);
    return e;
  }
  function guardar(muda) { const e = estado(); muda(e); PC.dados.extra(CHAVE, e); return e; }
  const diaAtual = () => DIAS[estado().dia];
  /** a escola desse dia existe no jogo (o roteiro do dia está registrado em PC.aula)? */
  const temEscola = d => !!(d.escola && PC.aula && PC.aula.dias().indexOf(d.escola) >= 0);
  const escolaFeita = d => !!(((PC.dados.extra('escolaAula') || {}).feitos || {})[d.escola]);
  /** a fila de passos do dia: [escola], caixa, dormir (o último dia termina com o fim do capítulo) */
  function passosDe(d) {
    const p = [];
    if (temEscola(d)) p.push('escola');
    p.push('caixa');
    p.push(d === DIAS[DIAS.length - 1] ? 'fim' : 'dormir');
    return p;
  }
  function passoAtual() { const e = estado(), d = DIAS[e.dia], p = passosDe(d); return p[Math.min(e.passo, p.length - 1)]; }
  /** o passo de agora foi feito: anda para o próximo (no fim do dia, quem passa o dia é dormir) */
  function avancar() { return guardar(e => { const p = passosDe(DIAS[e.dia]); if (e.passo < p.length - 1) e.passo++; }); }
  function proximoDia() { return guardar(e => { if (e.dia < DIAS.length - 1) { e.dia++; e.passo = 0; } }); }

  // ======================================================================== os desenhos
  const n = v => Math.round(v * 10) / 10;
  /** A CAIXA DA MUDANÇA (de frente, um pouco de cima; (0,0) = o meio da base; uns 190 × 170). est: 0 fechada com a fita,
   *  1 a fita rasgada, 2 as abas abertas (vazia ou não), 3 achatada (indo embora). etiqueta = svg da figura (no quadrado) */
  function caixaArte(cor, etiqueta, est = 0) {
    const PAPEL = '#D9A86A', PAPEL_S = '#C08A4E', PAPEL_L = '#E8C28C', FITA = '#F4E3B8';
    if (est === 3) return `<path d="M-104 0 L -96 -20 H 96 L 104 0 Z" fill="${PAPEL}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    let s = `<ellipse cx="6" cy="2" rx="104" ry="12" fill="${T}" opacity=".16"/>`;
    // as abas abertas aparecem atrás da caixa (para os lados e para trás)
    if (est === 2) s += `<path d="M-88 -128 L -122 -176 L -40 -168 L -6 -128 Z" fill="${PAPEL_S}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M88 -128 L 122 -176 L 40 -168 L 6 -128 Z" fill="${PAPEL_S}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<path d="M-84 -128 L -70 -146 H 70 L 84 -128 Z" fill="#7A5230" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<rect x="-92" y="-130" width="184" height="130" rx="8" fill="${PAPEL}" stroke="${T}" stroke-width="5.5"/>`;
    s += `<rect x="-86" y="-124" width="22" height="118" rx="4" fill="${PAPEL_L}" opacity=".8"/><path d="M60 -126 V -6" stroke="${PAPEL_S}" stroke-width="7" opacity=".6"/>`;
    if (est < 2) {
      // a tampa fechada (as duas abas de cima vistas de frente) e a fita, inteira ou rasgada no meio
      s += `<path d="M-96 -130 L -86 -150 H 86 L 96 -130 Z" fill="${PAPEL_L}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -150 V -130" stroke="${PAPEL_S}" stroke-width="4"/>`;
      s += est === 0 ? `<rect x="-14" y="-152" width="28" height="64" rx="3" fill="${FITA}" stroke="${T}" stroke-width="3.5"/>`
        : `<path d="M-14 -152 H 14 V -134 L 6 -128 L 0 -134 L -6 -127 L -14 -133 Z" fill="${FITA}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-14 -88 V -112 L -6 -118 L 0 -112 L 7 -119 L 14 -113 V -88 Z" fill="${FITA}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round" transform="rotate(8 0 -100)"/>`;
    }
    // a etiqueta: um quadrado branco com a cor da caixa e a figura do que tem dentro
    s += `<rect x="-46" y="-104" width="92" height="80" rx="10" fill="#fff" stroke="${T}" stroke-width="4.5"/><rect x="-46" y="-104" width="92" height="14" rx="6" fill="${cor}"/>`;
    s += etiqueta ? `<g transform="translate(0 -56)">${etiqueta}</g>` : '';
    s += `<path d="M62 -40 l 14 -14 m -14 0 l 14 14" stroke="${PAPEL_S}" stroke-width="5" stroke-linecap="round"/>`;   // o "x" de caneta
    return s;
  }
  /** uma figura (svg de um item da casa) encolhida para caber num quadrado de lado `lado`, centrada em (0,0) */
  function caber(arte, medida, lado) {
    const k = lado / Math.max(medida.l, medida.a);
    return `<g transform="scale(${n(k)}) translate(${n(-(medida.x + medida.l / 2))} ${n(-(medida.y + medida.a / 2))})">${arte}</g>`;
  }
  const svgSolto = (dentro, vb) => `<svg xmlns="${NS}" viewBox="${vb}">${dentro}</svg>`;
  /** o carrinho da família visto de lado (a figura da missão de ir à escola) */
  const carrinho = () => `<path d="M-58 4 V -18 Q -56 -34 -36 -36 L -22 -58 Q -18 -64 -8 -64 H 26 Q 36 -64 42 -56 L 56 -36 Q 66 -34 66 -20 V 4 Z" fill="#FF7A6B" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M-16 -54 H 6 V -38 H -28 Z M14 -54 H 32 L 44 -38 H 14 Z" fill="#BFE8FF" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
    `<circle cx="-30" cy="6" r="14" fill="#4B4068" stroke="${T}" stroke-width="4.5"/><circle cx="40" cy="6" r="14" fill="#4B4068" stroke="${T}" stroke-width="4.5"/><circle cx="-30" cy="6" r="5" fill="#D3DCE7"/><circle cx="40" cy="6" r="5" fill="#D3DCE7"/>`;
  /** o livro da Pipoca (o botão do HUD) */
  const LIVRO_ICONE = `<svg viewBox="-50 -50 100 100" xmlns="${NS}"><path d="M-36 -30 Q -18 -38 0 -28 Q 18 -38 36 -30 V 32 Q 18 24 0 34 Q -18 24 -36 32 Z" fill="#FFC93C" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` +
    `<path d="M0 -28 V 34" stroke="${T}" stroke-width="5"/><path d="M-26 -14 Q -14 -18 -8 -14 M-26 -2 Q -14 -6 -8 -2 M8 -14 Q 14 -18 26 -14 M8 -2 Q 14 -6 26 -2" fill="none" stroke="#B8860B" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M14 18 l 3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 Z" fill="#FF7A6B" stroke="${T}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

  // ======================================================================== a plaquinha de missão na casa
  /* A mesma plaquinha da escola (o estilo vem de escola/aula.js: PC.aula.estilo), mais simples: a figura, o "SUA VEZ", a
     frase e o "?" (o "Como fazer", para os pais lerem). Tocar nela abre o "Como fazer" e leva a câmera até o alvo. */
  function plaquinha(raiz, aoTocar) {
    if (PC.aula && PC.aula.estilo) PC.aula.estilo();
    const el = U.el('div', { class: 'pc-missao pc-hist-missao', teste: 'missao' });
    const cartao = U.el('div', { class: 'cartao', role: 'button', 'aria-label': 'O que fazer agora', teste: 'missao-cartao' });
    const figs = U.el('div', { class: 'figs' }), tag = U.el('div', { class: 'tag' }), frase = U.el('div', { class: 'frase' });
    const ajuda = U.el('div', { class: 'ajuda', html: '?' }), como = U.el('div', { class: 'como', teste: 'missao-como' });
    cartao.append(U.el('div', { class: 'corpo' }, figs, U.el('div', { class: 'tx' }, tag, frase), ajuda));
    el.append(cartao, como);
    raiz.appendChild(el);
    let atual = null;
    cartao.addEventListener('pointerdown', ev => {
      ev.stopPropagation();
      if (!atual) return;
      if (PC.som.clique) PC.som.clique();
      U.animar(cartao.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 320 });
      if (atual.como) como.classList.toggle('aberta');
      if (aoTocar) aoTocar(atual);
    });
    return {
      mostrar(o) {
        atual = o;
        figs.innerHTML = '';
        (o.figuras || []).forEach(f => { const fig = U.el('div', { class: 'fig' }); fig.appendChild(U.el('div', { class: 'disco', html: f })); figs.appendChild(fig); });
        tag.textContent = o.tag || 'SUA VEZ'; frase.textContent = o.frase || '';
        como.innerHTML = o.como ? '<b>Como fazer:</b> ' : ''; if (o.como) como.appendChild(document.createTextNode(o.como));
        como.classList.remove('aberta');
        ajuda.classList.toggle('nao', !o.como);
        el.classList.toggle('vez', o.vez !== false);
        el.classList.add('ve');
      },
      tirar() { atual = null; el.classList.remove('ve', 'vez'); como.classList.remove('aberta'); },
      estado: () => ({ ve: el.classList.contains('ve'), tag: tag.textContent, frase: frase.textContent, como: como.classList.contains('aberta') }),
      destruir() { el.remove(); },
    };
  }

  // ======================================================================== o condutor dentro da casa
  const CSS = `
    .pc-hist-caixa { position: absolute; width: 260px; height: 260px; margin: -230px 0 0 -130px; pointer-events: none; }
    .pc-hist-caixa svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .pc-hist-caixa.dia > svg { animation: pcHistChama 1.6s ease-in-out infinite; transform-origin: 50% 88%; }
    @keyframes pcHistChama { 0%, 70%, 100% { transform: none; } 78% { transform: rotate(-3deg) scale(1.03); } 86% { transform: rotate(3deg) scale(1.03); } }
    .pc-hist-caixa.mexe > svg { animation: pcHistMexe .4s ease-in-out; }
    @keyframes pcHistMexe { 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } }
    .pc-hist-caixa .brilho { position: absolute; left: 50%; top: 4%; width: 70px; height: 70px; margin-left: -35px; pointer-events: none; animation: pcHistBrilho 1.6s ease-in-out infinite; }
    @keyframes pcHistBrilho { 0%, 100% { transform: translateY(0) scale(.8); opacity: .3; } 50% { transform: translateY(-14px) scale(1); opacity: 1; } }
    .pc-hist-voa { position: absolute; width: 150px; height: 150px; margin: -75px 0 0 -75px; pointer-events: none; z-index: 9; }
    .pc-hist-voa svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .pc-hist-noite { position: absolute; inset: 0; z-index: 60; background: #1E1838; opacity: 0; pointer-events: none; transition: opacity .9s ease;
      display: grid; place-items: center; font: 700 80px/1 var(--fonte); color: #FFF3C4; }
    .pc-hist-noite.ve { opacity: 1; pointer-events: auto; }
    .pc-hist-noite span { display: block; text-align: center; }
    .pc-hist-noite small { display: block; margin-top: 18px; font-size: 40px; color: #CDBDF0; }
    .pc-casa-hud .botao-icone.pc-hist-livro-botao { left: 24px; top: 128px; }
    .pc-casa-carta.novo { position: relative; }
    .pc-casa-carta.novo::after { content: ''; position: absolute; right: -6px; top: -6px; width: 34px; height: 34px; pointer-events: none;
      background: center / contain no-repeat url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="-20 -20 40 40"><path d="M0 -17 L 5 -6 L 17 -5 L 8 3 L 11 15 L 0 9 L -11 15 L -8 3 L -17 -5 L -5 -6 Z" fill="#FFC93C" stroke="#3A2A5A" stroke-width="3" stroke-linejoin="round"/></svg>`).replace(/'/g, '%27')}"); animation: pcHistBrilho 1.4s ease-in-out infinite; }
  `;

  function naCasa(api, op = {}) {
    U.estilo('historia', CSS);
    const C = api.C;
    let vivo = true, aberta = null;                     // aberta: a caixa sendo aberta agora ({ id, est, tirados })
    const timers = [];
    const depois = (ms, fn) => { const t = setTimeout(() => { if (vivo && api.vivo()) fn(); }, U.duracao(ms)); timers.push(t); return t; };
    const pisoDo = andar => C.pisoDe(andar);
    const medida = id => api.medirArte(C.desenho(id));
    const etiqueta = id => (C.ITENS[id] ? caber(C.desenho(id), medida(id), 70) : '');

    // ---------------------------------------------------------------- as caixas no mundo
    const els = {};                                     // id da caixa -> { el, x, y, dia (é a do dia?) }
    /** onde a caixa fica: a do dia, no cômodo dela (com o passo da caixa em vista); as outras, empilhadas na sala */
    function lugarDaCaixa(id, pilha) {
      if (!pilha) { const L = CAIXAS[id].lugar; return { x: L.x, y: pisoDo(L.andar) }; }
      return { x: 3260 + (pilha.k % 2) * 200 - (pilha.k >= 4 ? 100 : 0), y: pisoDo('baixo') - Math.floor(pilha.k / 2) * 128 };
    }
    function montarCaixas() {
      Object.keys(els).forEach(k => { els[k].el.remove(); delete els[k]; });
      const e = estado(), d = DIAS[e.dia], passo = passoAtual();
      const fechadas = DIAS.map(o => o.caixa).filter(id => !e.caixas[id]);
      let k = 0;
      fechadas.forEach(id => {
        const doDia = id === d.caixa && passo === 'caixa';
        const p = lugarDaCaixa(id, doDia ? null : { k: k++ });
        const el = U.el('div', { class: 'pc-hist-caixa' + (doDia ? ' dia' : ''), teste: 'caixa-' + id });
        el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
        els[id] = { el, x: p.x, y: p.y, dia: doDia, est: 0 };
        desenhar(id);
        if (doDia) el.appendChild(U.el('div', { class: 'brilho', html: `<svg viewBox="-20 -20 40 40" xmlns="${NS}"><path d="M0 -17 L 5 -6 L 17 -5 L 8 3 L 11 15 L 0 9 L -11 15 L -8 3 L -17 -5 L -5 -6 Z" fill="#FFE27A" stroke="${T}" stroke-width="2.5"/></svg>` }));
      });
      reanexar();
    }
    function desenhar(id) {
      const c = els[id];
      if (!c) return;
      const svg = `<svg xmlns="${NS}" viewBox="-130 -230 260 260">${caixaArte(CAIXAS[id].cor, etiqueta(CAIXAS[id].figura), c.est)}</svg>`;
      const velho = c.el.firstElementChild;
      if (velho && velho.tagName.toLowerCase() === 'svg') velho.outerHTML = svg; else c.el.insertAdjacentHTML('afterbegin', svg);
    }
    /** põe as caixas de novo na camada dos itens (a casa refaz a camada quando arruma os itens): atrás da Pipoca */
    function reanexar() {
      const pip = api.pipoca.el;
      Object.keys(els).forEach(id => { const el = els[id].el; if (pip && pip.parentNode === api.camada) api.camada.insertBefore(el, pip); else api.camada.appendChild(el); });
    }
    /** a forma da caixa por onde se toca: o retângulo do desenho (a caixa e a tampa), sem folga para os lados */
    function naCaixa(p) {
      for (const id in els) {
        const c = els[id];
        if (p.x > c.x - 96 && p.x < c.x + 96 && p.y > c.y - 156 && p.y < c.y + 4) return { id, dia: c.dia };
      }
      return null;
    }

    // ---------------------------------------------------------------- abrir a caixa do dia (três toques e as coisas)
    function tocarCaixa(hit) {
      const c = els[hit.id];
      if (!c) return false;
      if (!hit.dia) { c.el.classList.remove('mexe'); void c.el.offsetWidth; c.el.classList.add('mexe'); PC.som.pulo(); api.pipoca.diz(FALA.outroDia); return true; }
      const caixa = CAIXAS[hit.id];
      if (!aberta) aberta = { id: hit.id, tirados: 0 };
      if (c.est === 0) { c.est = 1; PC.som.rasgar(); desenhar(hit.id); api.pipoca.el && api.pipoca.rig.momento && api.pipoca.rig.momento('surpresa', 700); return true; }
      if (c.est === 1) { c.est = 2; PC.som.gaveta ? PC.som.gaveta() : PC.som.pulo(); c.el.classList.remove('dia'); const b = c.el.querySelector('.brilho'); if (b) b.remove(); desenhar(hit.id); return true; }
      // aberta: cada toque tira uma coisa, que pula para fora e voa para o baú
      const id = caixa.itens[aberta.tirados];
      if (!id) return true;
      aberta.tirados++;
      tirar(id, c);
      if (aberta.tirados >= caixa.itens.length) depois(700, () => fecharCaixa(hit.id));
      return true;
    }
    function tirar(id, c) {
      guardar(e => { if (e.desc.indexOf(id) < 0) e.desc.push(id); if (e.novos.indexOf(id) < 0) e.novos.push(id); });
      PC.som.pulo();
      if (!C.ITENS[id]) return;
      const m = medida(id), voa = U.el('div', { class: 'pc-hist-voa', html: svgSolto(caber(C.desenho(id), m, 130), '-75 -75 150 150') });
      voa.style.left = c.x + 'px'; voa.style.top = (c.y - 150) + 'px';
      api.fx.appendChild(voa);
      // pula para cima e para o lado, e depois desce até o baú (embaixo da tela)
      const z = api.zoom(), alvo = api.paraMundo({ x: 260 + (estado().desc.length % 9) * 120, y: 820 });
      const dx = alvo.x - c.x, dy = alvo.y - (c.y - 150), lado = (Math.random() - .5) * 180;
      U.animar(voa, [
        { transform: 'translate(0, 0) scale(.6)', offset: 0 },
        { transform: `translate(${n(lado)}px, -170px) scale(1.15) rotate(${lado > 0 ? 12 : -12}deg)`, offset: .38 },
        { transform: `translate(${n(dx)}px, ${n(dy)}px) scale(${n(.6 / z)})`, opacity: .2, offset: 1 },
      ], { duration: 1050, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
      depois(1060, () => { voa.remove(); api.bau.abrir(C.ITENS[id].aba); });
    }
    function fecharCaixa(id) {
      const c = els[id];
      if (!c) return;
      c.est = 3; desenhar(id); PC.som.soltar();
      guardar(e => { e.caixas[id] = true; });
      aberta = null;
      depois(500, () => {
        U.animar(c.el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(20px)' }], { duration: 400, fill: 'forwards' });
        depois(420, () => { c.el.remove(); delete els[id]; api.pipoca.diz(FALA.cheia); avancar(); mostrarPasso(true); });
      });
    }

    // ---------------------------------------------------------------- a plaquinha e o passo de agora
    const plaq = plaquinha(api.raiz, o => { if (o.alvo) api.focar(o.alvo.x, o.alvo.y - 200); });
    const figuraItem = id => svgSolto(caber(C.desenho(id), medida(id), 100), '-60 -60 120 120');
    function missao() {
      const e = estado(), d = DIAS[e.dia], passo = passoAtual();
      if (passo === 'escola') return { frase: 'Hora da escola! Leve a Pipoca ao carro', figuras: [svgSolto(carrinho(), '-70 -72 140 92')],
        como: 'O carro está lá fora, à esquerda da casa. Toque nele: a Pipoca entra e o mapa da cidade abre. No mapa, toque na escola.', alvo: { x: C.CARRO ? C.CARRO.x : 0, y: C.CHAO } };
      if (passo === 'caixa') {
        const cx = CAIXAS[d.caixa], L = lugarDaCaixa(d.caixa);
        return { frase: 'Abra a caixa ' + cx.nome, figuras: [svgSolto(caixaArte(cx.cor, etiqueta(cx.figura), 0), '-110 -170 220 190')],
          como: 'A caixa brilhante está ' + (L.y < 1200 ? 'lá em cima, ' : '') + (cx.comodo === 'quintal' ? 'no quintal' : 'no cômodo dela') + '. Toque nela: o primeiro toque rasga a fita, o segundo abre e cada toque depois tira uma coisa. Tudo vai para o baú, embaixo da tela.',
          alvo: L };
      }
      if (passo === 'dormir') return { frase: 'Hora de dormir! Pipoca na cama', figuras: [figuraItem('cama')],
        como: 'Arraste a Pipoca até a cama, no quarto (lá em cima). Ela dorme e acorda no dia seguinte, com uma caixa nova.', alvo: (api.caixa('cama') ? { x: (api.caixa('cama').x0 + api.caixa('cama').x1) / 2, y: api.caixa('cama').y1 } : null) };
      return { tag: 'PRONTO', vez: false, frase: 'A casa nova está arrumadinha!', figuras: [figuraItem('bandeirinhas')],
        como: 'Você abriu todas as caixas do capítulo 1. A festa de sábado e o capítulo 2 vêm aí.' };
    }
    function mostrarPasso(anima) {
      const m = missao();
      plaq.mostrar(m);
      montarCaixas();
      // a noite chega quando o dia acabou de verdade (falta só dormir)
      if (passoAtual() === 'dormir' && !api.noite()) depois(anima ? 900 : 0, () => { api.noite(true); if (anima) api.pipoca.diz(FALA.noite); });
      if (anima && m.alvo) depois(400, () => api.focar(m.alvo.x, m.alvo.y - 200, 1100));
    }

    // ---------------------------------------------------------------- olhar o mundo (a escola feita; a Pipoca na cama)
    let dormindo = false;
    function olhar() {
      if (!vivo || !api.vivo()) return;
      const e = estado(), d = DIAS[e.dia], passo = passoAtual();
      if (passo === 'escola' && escolaFeita(d)) { avancar(); mostrarPasso(true); return; }
      if (passo === 'dormir' && !dormindo && api.noite() && api.pipoca.emId() === 'cama') dormir();
      // a estrelinha de "novo" sai quando a coisa já está na casa
      if (e.novos.length) { const ficam = e.novos.filter(id => !api.item(id)); if (ficam.length !== e.novos.length) { guardar(o => { o.novos = ficam; }); api.bau.atualizar(); } }
    }
    const relogio = setInterval(olhar, 400);
    const cortina = U.el('div', { class: 'pc-hist-noite', teste: 'historia-noite' });
    api.raiz.appendChild(cortina);
    /** dormir passa o dia: a tela escurece com o nome do dia novo, amanhece e a Pipoca acorda na cama */
    function dormir() {
      dormindo = true;
      api.pipoca.dormir(true);
      plaq.tirar();
      depois(1400, () => {
        const e = proximoDia(), d = DIAS[e.dia];
        cortina.innerHTML = `<span>${d.nome}<small>${d.titulo}</small></span>`;
        cortina.classList.add('ve');
        if (PC.som.despertador) depois(1600, () => PC.som.despertador());
        depois(2400, () => {
          api.noite(false);
          api.pipoca.dormir(false);
          cortina.classList.remove('ve');
          dormindo = false;
          depois(600, () => { api.pipoca.diz(FALA.bomDia + ' ' + d.nome + '!'); mostrarPasso(true); });
        });
      });
    }

    // ---------------------------------------------------------------- começar
    const e0 = estado(), primeira = !e0.iniciada;
    if (primeira) { guardar(e => { e.iniciada = true; }); depois(900, () => api.pipoca.diz(FALA.chegada)); }
    mostrarPasso(false);

    return {
      /** o toque caiu na forma de uma caixa? (a caixa do dia ganha de quem está na frente) */
      pega: p => naCaixa(p),
      /** o toque (sem arrastar) numa caixa: abre, ou ela balança se for de outro dia */
      tocar: hit => tocarCaixa(hit),
      reanexar,
      /** a história falou ao abrir a casa (a primeira vez: a chegada)? então o boas-vindas da casa fica quieto */
      falou: () => primeira,
      estado: () => Object.assign(estado(), { passoAgora: passoAtual(), placa: plaq.estado(), caixasNaCasa: Object.keys(els).map(id => ({ id, x: els[id].x, y: els[id].y, dia: els[id].dia, est: els[id].est })) }),
      destruir() {
        vivo = false;
        clearInterval(relogio);
        timers.forEach(clearTimeout);
        Object.keys(els).forEach(k => els[k].el.remove());
        plaq.destruir(); cortina.remove();
      },
    };
  }

  // ======================================================================== o livro da Pipoca
  const CSS_LIVRO = `
    .pc-livro { position: absolute; inset: 0; z-index: 70; background: rgba(58, 42, 90, .55); display: grid; place-items: center; font-family: var(--fonte); color: var(--tinta); }
    .pc-livro .paginas { position: relative; width: 1380px; height: 780px; display: grid; grid-template-columns: 1fr 1fr; background: #FFF8E8;
      border: 7px solid var(--tinta); border-radius: 34px; box-shadow: 0 12px 0 var(--tinta); }
    .pc-livro .paginas::after { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 6px; margin-left: -3px; background: #E8D6B0; }
    .pc-livro .pag { padding: 30px 40px; display: flex; flex-direction: column; gap: 14px; }
    .pc-livro h2 { margin: 0; font-size: 46px; line-height: 1.05; }
    .pc-livro .cap { font-size: 24px; font-weight: 700; letter-spacing: .08em; color: #8A55C8; }
    .pc-livro .casa svg { width: 100%; height: auto; display: block; }
    .pc-livro .dias { display: flex; gap: 12px; justify-content: center; }
    .pc-livro .dia { width: 70px; height: 70px; border-radius: 50%; border: 5px solid #CDB68E; background: #F3ECE0; display: grid; place-items: center;
      font-size: 34px; font-weight: 700; color: #A8987E; position: relative; }
    .pc-livro .dia.feito { background: #8FE0B4; border-color: var(--tinta); color: var(--tinta); }
    .pc-livro .dia.agora { background: #FFE27A; border-color: var(--tinta); color: var(--tinta); animation: pcLivroAgora 1.3s ease-in-out infinite; }
    @keyframes pcLivroAgora { 50% { transform: scale(1.12); } }
    .pc-livro .hoje { text-align: center; font-size: 30px; font-weight: 600; }
    .pc-livro .outros { display: grid; grid-template-columns: 1fr; gap: 14px; margin-top: 8px; }
    .pc-livro .fechado { display: flex; align-items: center; gap: 18px; padding: 14px 20px; border: 4px dashed #CDB68E; border-radius: 22px; color: #A8987E; font-size: 28px; font-weight: 700; }
    .pc-livro .fechado svg { width: 54px; height: 54px; flex: none; }
    .pc-livro .botao-icone { position: absolute; right: -22px; top: -26px; z-index: 2; }
    .pc-livro .botao-grande.rever { align-self: center; margin-top: 6px; height: 84px; font-size: 34px; padding: 0 34px 0 26px; }
    .pc-livro .botao-grande.rever svg { width: 44px; height: 44px; }
    .pc-livro .caixas { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
    .pc-livro .cx { width: 76px; text-align: center; font-size: 17px; font-weight: 600; color: #A8987E; }
    .pc-livro .cx svg { width: 76px; height: 70px; display: block; }
    .pc-livro .cx.aberta { color: var(--tinta); }
  `;
  /** a casa cortada ao meio: os cômodos ficam cinza até a caixa deles ser aberta (e a bandeirinha, com a dos enfeites) */
  function casaDoLivro(e) {
    const aberto = cx => !!e.caixas[cx], cor = (cx, c) => (aberto(cx) ? c : '#E4DDD2');
    const comodo = (x, y, w, h, cx, c, nome) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor(cx, c)}" stroke="${T}" stroke-width="5"/>` +
      `<text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="${aberto(cx) ? T : '#A8987E'}">${nome}</text>`;
    let s = `<rect x="0" y="0" width="600" height="330" fill="#BFE8FF"/><rect x="0" y="300" width="600" height="30" fill="#8FD98A"/>`;
    s += `<path d="M30 112 L 230 20 L 430 112 Z" fill="#FF7A6B" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    s += comodo(50, 112, 190, 94, 'quarto', '#FFD3E6', 'quarto') + comodo(240, 112, 170, 94, 'banheiro', '#BFE0FF', 'banheiro');
    s += comodo(50, 206, 190, 94, 'sala', '#BFF0E8', 'sala') + comodo(240, 206, 170, 94, 'cozinha', '#FFE9A8', 'cozinha');
    s += `<rect x="436" y="206" width="140" height="94" fill="${cor('quintal', '#C9F0B8')}" stroke="${T}" stroke-width="4" stroke-dasharray="8 8"/>` +
      `<text x="506" y="236" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="${aberto('quintal') ? T : '#A8987E'}">quintal</text>`;
    if (aberto('brinquedos')) s += `<circle cx="200" cy="168" r="16" fill="#FF7A6B" stroke="${T}" stroke-width="4"/><path d="M186 162 Q 200 156 214 162" stroke="#fff" stroke-width="4" fill="none"/>`;
    if (aberto('enfeites')) s += [80, 120, 160, 200, 240, 280, 320, 360, 400].map((x, k) => `<path d="M${x} ${70 + Math.abs(230 - x) * .46} l 14 22 l 14 -22" fill="${['#FF7A6B', '#FFC93C', '#2EC4B6', '#B48BE0'][k % 4]}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`).join('');
    // as caixas que ainda faltam, na porta
    const faltam = DIAS.filter(d => !e.caixas[d.caixa]).length;           // (as que faltam, empilhadas no canto da sala)
    for (let k = 0; k < Math.min(faltam, 6); k++) s += `<rect x="${60 + (k % 3) * 30}" y="${272 - Math.floor(k / 3) * 26}" width="28" height="24" rx="3" fill="#D9A86A" stroke="${T}" stroke-width="3"/>`;
    return `<svg viewBox="0 0 600 330" xmlns="${NS}">${s}</svg>`;
  }
  function abrirLivro(raiz) {
    U.estilo('historiaLivro', CSS_LIVRO);
    if (raiz.querySelector('.pc-livro')) return null;
    const e = estado(), d = DIAS[e.dia];
    PC.som.pagina && PC.som.pagina();
    const dias = U.el('div', { class: 'dias' });
    DIAS.forEach((o, k) => dias.appendChild(U.el('div', { class: 'dia' + (k < e.dia ? ' feito' : k === e.dia ? ' agora' : ''), text: k < e.dia ? '✓' : o.curto, 'aria-label': o.nome })));
    const cadeado = `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><rect x="-18" y="-4" width="36" height="28" rx="6" fill="#E4DDD2" stroke="#A8987E" stroke-width="4"/><path d="M-11 -4 V -12 a 11 11 0 0 1 22 0 V -4" fill="none" stroke="#A8987E" stroke-width="5"/></svg>`;
    const outros = U.el('div', { class: 'outros' });
    CAPITULOS.slice(1).forEach(c => outros.appendChild(U.el('div', { class: 'fechado', html: cadeado + `<span>Capítulo ${c.n} · ${c.titulo}</span>` })));
    // as caixas da mudança: abertas, coloridas; fechadas, em cinza (a de hoje com a etiqueta dela)
    const caixas = U.el('div', { class: 'caixas' });
    DIAS.forEach(o => { const cx = CAIXAS[o.caixa], ab = !!e.caixas[o.caixa];
      caixas.appendChild(U.el('div', { class: 'cx' + (ab ? ' aberta' : ''), html: `<svg viewBox="-110 -190 220 210" xmlns="${NS}"><g opacity="${ab || o === d ? 1 : .45}">${caixaArte(ab ? cx.cor : '#D8D0C2', '', ab ? 2 : 0)}</g></svg><span>${o.nome}</span>` })); });
    const esq = U.el('div', { class: 'pag' }, U.el('div', { class: 'cap', text: 'CAPÍTULO 1' }), U.el('h2', { text: 'Casa nova' }), U.el('div', { class: 'casa', html: casaDoLivro(e) }),
      U.el('div', { class: 'cap', text: 'AS CAIXAS DA MUDANÇA' }), caixas);
    const caixasAbertas = Object.keys(e.caixas).length;
    const dir = U.el('div', { class: 'pag' },
      U.el('div', { class: 'cap', text: 'A SEMANA' }), dias,
      U.el('div', { class: 'hoje', text: 'Hoje: ' + d.nome + ' · ' + d.titulo }),
      U.el('div', { class: 'hoje', text: caixasAbertas + ' de ' + DIAS.length + ' caixas abertas' }),
      U.el('div', { class: 'cap', text: 'PRÓXIMOS CAPÍTULOS' }), outros);
    // rever o começo da história (a introdução: telas/intro.js)
    if (PC.telas.existe('intro')) { const b = PC.ui.botaoGrande('Ver o começo', () => { livro.remove(); PC.telas.ir('intro', { rever: true }); }, { icone: 'play', cor: '#FFC93C' }); b.classList.add('rever'); b.dataset.teste = 'livro-rever'; dir.appendChild(b); }
    const fechar = () => { livro.remove(); };
    const livro = U.el('div', { class: 'pc-livro', teste: 'livro' }, U.el('div', { class: 'paginas' }, esq, dir, PC.ui.botaoIcone('x', 'Fechar', fechar)));
    livro.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.target === livro) fechar(); });
    raiz.appendChild(livro);
    return livro;
  }
  /** o botão do livro (para os HUDs): abre o livro por cima da tela */
  function botaoLivro(raiz) {
    const b = PC.ui.botaoIcone('livre', 'Livro da Pipoca', () => abrirLivro(raiz));
    b.innerHTML = LIVRO_ICONE;
    b.classList.add('pc-hist-livro-botao'); b.dataset.teste = 'livro-botao';
    return b;
  }

  PC.historia = {
    DIAS, CAIXAS, CAPITULOS, FALA, caixaArte,
    estado, diaAtual, passoAtual,
    descoberto: id => estado().desc.indexOf(id) >= 0,
    novo: id => estado().novos.indexOf(id) >= 0,
    naCasa, abrirLivro, botaoLivro,
    /** testes: a história volta para o dia da chegada (e a casa, para a casa nova) */
    zerar() { PC.dados.extra(CHAVE, undefined); },
    /** testes: vai direto para o dia k (as caixas dos dias de antes, abertas) */
    irParaDia(k) { guardar(e => { e.dia = U.limitar(k, 0, DIAS.length - 1); e.passo = 0; DIAS.slice(0, e.dia).forEach(o => { e.caixas[o.caixa] = true; CAIXAS[o.caixa].itens.forEach(id => { if (e.desc.indexOf(id) < 0) e.desc.push(id); }); }); }); },
  };
})();
