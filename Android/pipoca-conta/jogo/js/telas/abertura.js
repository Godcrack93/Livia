/* Mundo da Pipoca — tela de abertura (dono: agente de arte).
   A FRENTE DA CASA DA PIPOCA (o jogo começa por ela): a casa com a chaminé soltando fumaça, a Pipoca acenando no caminho
   da porta (tocar nela: ela se apresenta), a placa de madeira com o logo, o botão grande Jogar (ícone play) e, no canto,
   dois botões pequenos e separados: a engrenagem (configurações) e o cadeado (área dos pais, pelo portão dos adultos).
   Jogar abre a porta, e a tela mergulha por ela para dentro da casa.
   Depois do primeiro toque, a Pipoca pede uma vez: "Toque no botão verde para jogar!" (apontando para o botão).
   Toques de adulto (no cadeado e no portão aberto por cima da abertura) não contam como primeiro toque.
   data-teste: pipoca, jogar, opcoes (a engrenagem), opcoes-adultos (o cadeado). */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util;

  const FALA_OI = 'Oi! Eu sou a Pipoca! Vamos brincar e aprender?';
  const FALA_JOGAR = 'Toque no botão verde para jogar!';

  /* Onde cada coisa fica (palco 1600 × 900): a casa à esquerda, a Pipoca no caminho, à direita da porta, e a placa com o
     logo e o Jogar à direita (é para lá que a Pipoca aponta quando pede o Jogar). */
  const T = '#3A2A5A';
  const PORTA = { x: 372, y: 446, l: 168, a: 246 };

  /** A frente da casa, parada, em DUAS camadas (SVG 1600 × 900): [o céu, os morros e o caminho; a casa (sem a folha da
   *  porta, que abre) e o jardim]. As nuvens passam entre as duas. */
  function fachada() {
    const P = PORTA;
    const linha = (d, cor, w, extra = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
    const forma = (d, cor, w = 6) => `<path d="${d}" fill="${cor}" stroke="${T}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const ret = (x, y, w, h, cor, rx = 8, sw = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${cor}" stroke="${T}" stroke-width="${sw}"/>`;
    const bola = (x, y, r, cor, sw = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"${sw ? ` stroke="${T}" stroke-width="${sw}"` : ''}/>`;
    const flor = (x, y, cor) => linha(`M${x} ${y} v 34`, '#3F9E5A', 5) + [0, 72, 144, 216, 288].map(a => `<circle cx="${x + Math.cos(a * Math.PI / 180) * 9}" cy="${y + Math.sin(a * Math.PI / 180) * 9}" r="8" fill="${cor}" stroke="${T}" stroke-width="3"/>`).join('') + bola(x, y, 5.5, '#FFD94A', 2.5);
    let s = `<rect width="1600" height="900" fill="#BFE8FF"/>`;
    s += bola(1010, 118, 62, '#FFD94A') + bola(1010, 118, 78, '#FFE98A').replace('/>', ' opacity=".45"/>');
    // os morros de trás e o gramado
    s += `<path d="M0 560 Q 220 430 470 540 T 900 520 T 1300 500 T 1600 540 V 900 H 0 Z" fill="#9BDC8E"/>`;
    s += `<path d="M0 660 Q 400 610 800 650 T 1600 640 V 900 H 0 Z" fill="#7FCF74"/>`;
    // uma árvore atrás da placa e os arbustos
    s += ret(1452, 430, 34, 250, '#A9703F', 10) + bola(1470, 380, 104, '#5DBE6A', 6) + bola(1408, 430, 62, '#5DBE6A', 6) + bola(1532, 436, 58, '#5DBE6A', 6) + bola(1470, 400, 86, '#5DBE6A') + bola(1440, 352, 16, '#8FE08A') + bola(1508, 330, 10, '#8FE08A');
    s += bola(60, 668, 70, '#4FB060', 6) + bola(150, 690, 52, '#4FB060', 6) + bola(100, 690, 56, '#4FB060');
    // o caminho de terra da porta até a beirada da tela
    s += `<path d="M${P.x - 6} ${P.y + P.a} Q ${P.x + 60} 770 ${P.x + 210} 900 H ${P.x + 560} Q ${P.x + 300} 760 ${P.x + P.l + 6} ${P.y + P.a} Z" fill="#F2DDB0" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    s += [[470, 760], [560, 820], [640, 870], [520, 850]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="7" fill="#E2C58E"/>`).join('');
    // (daqui para a frente é a camada da FRENTE: as nuvens passam por trás da casa)
    const tras = s;
    s = '';
    // a chaminé (atrás do telhado) e a casa
    s += ret(566, 150, 62, 130, '#D98A5A', 8) + ret(556, 136, 82, 26, '#C97343', 8);
    s += ret(110, 326, 600, 366, '#FFF4E6', 14);
    s += `<rect x="116" y="640" width="588" height="46" fill="#F2DDB0"/>` + linha('M116 640 H 704', T, 5);
    s += forma('M70 340 L 410 108 L 750 340 Z', '#FF7A6B', 7) + linha('M150 300 L 410 122 L 670 300', '#FFA79B', 9, 'opacity=".9"');
    s += [[250, 262], [330, 208], [490, 208], [570, 262], [410, 270]].map(([x, y]) => linha(`M${x - 22} ${y} q 22 16 44 0`, '#E0604F', 5)).join('');
    s += bola(410, 236, 44, '#BFE8FF', 6) + linha('M410 192 V 280 M366 236 H 454', T, 5);            // a janelinha do sótão
    // a janela, com a cortina e a floreira
    s += ret(168, 430, 150, 132, '#BFE8FF', 12) + linha('M243 430 V 562 M168 496 H 318', T, 5);
    s += forma('M168 436 Q 214 470 174 556 H 168 Z', '#FF8FC2', 4) + forma('M318 436 Q 272 470 312 556 H 318 Z', '#FF8FC2', 4);
    s += ret(154, 562, 178, 30, '#C98A55', 8) + flor(186, 540, '#FF7A6B') + flor(243, 532, '#B48BE0') + flor(300, 540, '#FFB84A');
    // o vão da porta (o lado de dentro, quentinho) com o batente; a folha da porta é pintada à parte, para abrir
    s += ret(P.x - 14, P.y - 14, P.l + 28, P.a + 14, '#C98A55', 12) + `<rect x="${P.x}" y="${P.y}" width="${P.l}" height="${P.a}" fill="#5A3B2E"/>`;
    s += `<rect x="${P.x}" y="${P.y + P.a - 64}" width="${P.l}" height="64" fill="#FFC27A" opacity=".55"/><rect x="${P.x}" y="${P.y}" width="${P.l}" height="${P.a}" fill="#FFD9A0" opacity=".28"/>`;
    s += ret(P.x - 34, P.y + P.a - 6, P.l + 68, 22, '#E2C58E', 8) + forma(`M${P.x - 20} ${P.y - 44} Q ${P.x + P.l / 2} ${P.y - 84} ${P.x + P.l + 20} ${P.y - 44} V ${P.y - 20} H ${P.x - 20} Z`, '#FF7A6B', 6);
    // os vasos ao lado da porta e as flores do jardim
    s += forma(`M${P.x - 76} 640 h 44 l -6 46 h -32 Z`, '#D98A5A', 5) + bola(P.x - 54, 618, 26, '#4FB060', 5) + bola(P.x - 62, 606, 7, '#FF8FC2') + bola(P.x - 44, 614, 7, '#FFD94A');
    s += flor(820, 800, '#FF8FC2') + flor(880, 836, '#FFB84A') + flor(250, 780, '#B48BE0') + flor(196, 820, '#FF7A6B') + flor(1560, 770, '#FF8FC2') + flor(960, 770, '#B48BE0');
    const svg = d => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">${d}</svg>`;
    return [svg(tras), svg(s)];
  }
  /** a folha da porta (do tamanho de PORTA; gira pela dobradiça da esquerda para abrir) */
  function folhaDaPorta() {
    const P = PORTA;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${P.l} ${P.a}" width="${P.l}" height="${P.a}">` +
      `<rect x="3" y="3" width="${P.l - 6}" height="${P.a - 3}" rx="10" fill="#4DA3FF" stroke="${T}" stroke-width="6"/>` +
      `<rect x="26" y="28" width="${P.l - 52}" height="84" rx="10" fill="#7DBDFF" stroke="${T}" stroke-width="5"/><rect x="26" y="134" width="${P.l - 52}" height="86" rx="10" fill="#7DBDFF" stroke="${T}" stroke-width="5"/>` +
      `<circle cx="${P.l - 30}" cy="126" r="11" fill="#FFD94A" stroke="${T}" stroke-width="5"/><path d="M40 44 h 30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/></svg>`;
  }
  /** a placa de madeira onde fica o logo (540 × 330: a tábua em cima e os dois pés fincados na grama) */
  const placaDeMadeira = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 330" width="540" height="330">` +
    `<rect x="96" y="150" width="26" height="176" rx="8" fill="#A9703F" stroke="${T}" stroke-width="6"/><rect x="418" y="150" width="26" height="176" rx="8" fill="#A9703F" stroke="${T}" stroke-width="6"/>` +
    `<rect x="6" y="14" width="528" height="224" rx="30" fill="${T}"/><rect x="6" y="6" width="528" height="224" rx="30" fill="#FFF8E8" stroke="${T}" stroke-width="7"/>` +
    `<rect x="22" y="22" width="496" height="192" rx="20" fill="none" stroke="#E8D6B0" stroke-width="5" stroke-dasharray="3 16" stroke-linecap="round"/>` +
    `<circle cx="34" cy="34" r="7" fill="#C98A55" stroke="${T}" stroke-width="3"/><circle cx="506" cy="34" r="7" fill="#C98A55" stroke="${T}" stroke-width="3"/></svg>`;

  function estilo() {
    U.estilo('abertura', `
      .tela-abertura { background: #BFE8FF; overflow: hidden; }
      /* a cena (a casa, a porta e a Pipoca): é ela que cresce para dentro da porta quando o jogo começa */
      .pc-abertura-cena { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; z-index: 1; transform-origin: ${PORTA.x + PORTA.l / 2}px ${PORTA.y + PORTA.a * .55}px; }
      .pc-abertura-cena.entrando { transition: transform .56s cubic-bezier(.5, 0, .9, .4), opacity .3s linear .28s; transform: scale(5.2); opacity: 0; }
      .pc-abertura-fundo, .pc-abertura-fundo svg { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; display: block; }
      .pc-abertura-porta { position: absolute; left: ${PORTA.x}px; top: ${PORTA.y}px; width: ${PORTA.l}px; height: ${PORTA.a}px; z-index: 2; transform-origin: 0 50%;
        transition: transform .36s cubic-bezier(.3, 1.3, .5, 1); }
      .pc-abertura-porta svg { display: block; }
      .pc-abertura-cena.porta-aberta .pc-abertura-porta { transform: perspective(900px) rotateY(-74deg); }
      /* a fumaça da chaminé e as nuvens (só transform e opacity) */
      .pc-abertura-fumaca { position: absolute; left: 574px; top: 96px; width: 46px; height: 46px; border-radius: 50%; background: #fff; opacity: 0; z-index: 1; animation: pcAberturaFumaca 5.4s linear infinite; }
      @keyframes pcAberturaFumaca { 0% { transform: translate(0, 0) scale(.5); opacity: 0; } 12% { opacity: .9; } 100% { transform: translate(70px, -150px) scale(1.7); opacity: 0; } }
      .pc-abertura-nuvem { position: absolute; top: 70px; left: -260px; width: 240px; height: 76px; z-index: 0; animation: pcAberturaNuvem 70s linear infinite; }
      .pc-abertura-nuvem::before, .pc-abertura-nuvem::after { content: ''; position: absolute; background: #fff; border-radius: 60px; }
      .pc-abertura-nuvem::before { left: 0; top: 30px; width: 240px; height: 46px; }
      .pc-abertura-nuvem::after { left: 54px; top: 0; width: 110px; height: 70px; }
      @keyframes pcAberturaNuvem { to { transform: translateX(1900px); } }
      /* a placa de madeira com o logo, em duas linhas */
      .pc-abertura-placa { position: absolute; left: 1010px; top: 196px; width: 540px; height: 330px; z-index: 5; pointer-events: none; }
      .pc-abertura-placa svg { position: absolute; left: 0; top: 0; display: block; }
      .logo.pc-abertura-logo { position: absolute; left: 20px; top: 22px; width: 500px; font-size: 92px; line-height: .98; white-space: normal; z-index: 1; pointer-events: none; }
      .logo.pc-abertura-logo .logo-letra { -webkit-text-stroke-width: 6px; }
      .pc-abertura-pipoca { position: absolute; left: 596px; top: 392px; width: 384px; height: 415px; z-index: 6; cursor: pointer; touch-action: manipulation; }
      .pc-abertura-corpo { width: 100%; height: 100%; }
      .pc-abertura-corpo svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .botao-grande.pc-abertura-jogar { position: absolute; left: 1068px; top: 590px; height: 172px; padding: 0 80px 0 60px; border-radius: 86px; gap: 22px;
        font-size: 82px; z-index: 7; box-shadow: 0 12px 0 var(--tinta); }
      .botao-grande.pc-abertura-jogar svg { width: 94px; height: 94px; }
      .pc-abertura-pais { position: absolute; top: 4px; width: 132px; height: 132px; display: grid; place-items: center; z-index: 8;
        cursor: pointer; touch-action: manipulation; }
      .pc-abertura-pais.engrenagem { right: 134px; }
      .pc-abertura-pais.cadeado { right: 10px; }
      .pc-abertura-pais .botao-icone { width: 92px; height: 92px; pointer-events: none; }
      .pc-abertura-pais .botao-icone svg { width: 54px; height: 54px; }
      .pc-abertura-pais.apertado .botao-icone { transform: translateY(5px); box-shadow: 0 2px 0 var(--tinta); }
      .pc-abertura-balao { position: absolute; left: 846px; top: 26px; width: max-content; max-width: 470px; padding: 14px 26px 16px; z-index: 9;
        background: var(--papel); border: 5px solid var(--tinta); border-radius: 32px; box-shadow: 0 6px 0 rgba(58, 42, 90, .18);
        font: 600 34px/1.22 var(--fonte); color: var(--tinta); pointer-events: none; transform-origin: 8% 100%; }
      .pc-abertura-balao::after { content: ''; position: absolute; left: 14px; bottom: -21px; width: 32px; height: 32px; background: var(--papel);
        border-right: 5px solid var(--tinta); border-bottom: 5px solid var(--tinta); transform: rotate(62deg) skew(14deg, 14deg); border-radius: 0 0 6px 0; }
      .pc-abertura-saindo > .pc-abertura-placa, .pc-abertura-saindo > .pc-abertura-jogar, .pc-abertura-saindo > .pc-abertura-pais, .pc-abertura-saindo > .pc-abertura-balao { transition: opacity .22s linear; opacity: 0; pointer-events: none; }
      .pc-abertura-balao.mostra { animation: pcAberturaBalao .3s cubic-bezier(.3, 1.6, .5, 1) both; }
      @keyframes pcAberturaBalao { from { transform: scale(.4); opacity: 0; } }
    `);
  }

  /** a arte da frente da casa, para a última cena da introdução (telas/intro.js) */
  PC.abertura = { fachada, folhaDaPorta, PORTA };

  PC.telas.registrar('abertura', {
    voltarPara: null,          // na abertura, o voltar do Android fecha o app (o sistema cuida)
    criar(raiz) {
      estilo();
      let vivo = true;
      const timers = [];
      const depois = (ms, fn) => { const t = setTimeout(() => { if (vivo) fn(); }, U.duracao(ms)); timers.push(t); return t; };

      // a cena: a frente da casa, as nuvens passando, a fumaça da chaminé e a folha da porta (que abre no Jogar)
      const cena = U.el('div', { class: 'pc-abertura-cena' });
      const [tras, frente] = fachada();
      cena.appendChild(U.el('div', { class: 'pc-abertura-fundo', 'aria-hidden': 'true', html: tras }));
      [[0, 70, 1], [-34, 190, .7]].forEach(([atraso, y, k]) => cena.appendChild(U.el('div', { class: 'pc-abertura-nuvem', 'aria-hidden': 'true', style: `top:${y}px;animation-delay:${atraso}s;scale:${k}` })));
      cena.appendChild(U.el('div', { class: 'pc-abertura-fundo', 'aria-hidden': 'true', html: frente }));
      [0, -1.8, -3.6].forEach(atraso => cena.appendChild(U.el('div', { class: 'pc-abertura-fumaca', 'aria-hidden': 'true', style: `animation-delay:${atraso}s` })));
      cena.appendChild(U.el('div', { class: 'pc-abertura-porta', 'aria-hidden': 'true', html: folhaDaPorta() }));
      const placa = U.el('div', { class: 'pc-abertura-placa', html: placaDeMadeira() });

      const logo = U.el('h1', { class: 'logo pc-abertura-logo', html: PC.arte.logo(), 'aria-label': 'Mundo da Pipoca' });

      // ------------------------------------------------------------ a Pipoca (tocar: ela se apresenta)
      const pip = U.el('div', { class: 'pc-abertura-pipoca', teste: 'pipoca', role: 'button', tabindex: '0', 'aria-label': 'Pipoca, a sagui' });
      const corpo = U.el('div', { class: 'pc-abertura-corpo' });
      pip.appendChild(corpo);
      // a Pipoca viva (js/pipoca.js): acena, fala e pula por conta própria
      const boneco = PC.pipoca.criar(corpo, { pose: 'acena' });
      let pose = 'acena';
      const posar = nome => { pose = nome; boneco.pose(nome); };
      const falando = liga => { pip.classList.toggle('falando', liga); boneco.falar(liga); };

      const balao = U.el('div', { class: 'pc-abertura-balao', hidden: true });
      let falaSeq = 0, timerBalao = 0;
      /** A Pipoca fala com balão e boca mexendo; volta a acenar no fim. Resolve com o resultado de PC.voz.falar. */
      function dizer(texto, poseFala) {
        const meu = ++falaSeq;
        clearTimeout(timerBalao);
        posar(poseFala);
        balao.textContent = texto;
        balao.hidden = false;
        balao.classList.remove('mostra'); void balao.offsetWidth; balao.classList.add('mostra');
        falando(true);
        // sem voz no aparelho, o balão fica um tempinho para o adulto ler
        const leitura = U.esperar(1200 + texto.length * 40);
        return Promise.all([PC.voz.falar(texto), leitura]).then(([r]) => {
          if (vivo && meu === falaSeq) {
            falando(false);
            posar('acena');
            timerBalao = depois(700, () => { if (meu === falaSeq) balao.hidden = true; });
          }
          return r;
        });
      }
      function calar() {
        falaSeq++;
        clearTimeout(timerBalao);
        balao.hidden = true;
        falando(false);
        posar('acena');
      }

      const pular = () => boneco.pular(30);

      let apresentando = false, falouJogar = false, tocou = false, entrando = false;
      function apresentar() {
        if (!vivo) return;
        pular();
        if (apresentando) return;                  // toques repetidos durante a fala: só o pulinho
        apresentando = true;
        dizer(FALA_OI, 'feliz').then(r => {
          apresentando = false;
          if (vivo && r !== 'interrompida' && !falouJogar) falarJogar();
        });
      }
      PC.aoTocar(pip, apresentar, { som: false });

      // ------------------------------------------------------------ botão Jogar
      const jogar = PC.ui.botaoGrande('Jogar', () => {
        if (!vivo) return;
        if (entrando) return;
        entrando = true;
        PC.som.iniciar();
        calar(); PC.voz.parar();
        // a porta abre, a Pipoca dá um pulinho, e a tela mergulha pela porta: o jogo é o mundo, e começa na casa dela
        pular();
        // a primeira vez: a introdução conta quem é a Pipoca e a mudança, e é ela que entra pela porta (telas/intro.js)
        if (!PC.dados.extra('introVista') && PC.telas.existe('intro')) { depois(260, () => PC.telas.ir('intro')); return; }
        cena.classList.add('porta-aberta');
        depois(380, () => { cena.classList.add('entrando'); raiz.classList.add('pc-abertura-saindo'); });   // (a placa e os botões somem: quem entra é a casa)
        depois(900, () => PC.telas.ir('livre', { lugar: 'casa' }));
      }, { icone: 'play', cor: '#5CC84A' });
      jogar.classList.add('pc-abertura-jogar', 'toque-pulsa');
      jogar.dataset.teste = 'jogar';

      // o portão dos adultos abre por cima da abertura, dentro desta tela
      const portaoNaFrente = () => { try { return !!(PC.portao && PC.portao.aberto && PC.portao.aberto()); } catch (e) { return false; } };

      function falarJogar() {
        if (falouJogar || !vivo) return;
        if (portaoNaFrente()) { tocou = false; return; }   // um adulto está no portão: o pedido espera o próximo toque
        falouJogar = true;
        dizer(FALA_JOGAR, 'aponta');
        depois(500, () => U.animar(jogar, [
          { transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(1.14) rotate(-3deg)', offset: 0.25 },
          { transform: 'scale(1.14) rotate(3deg)', offset: 0.5 }, { transform: 'scale(1.1) rotate(-2deg)', offset: 0.75 },
          { transform: 'scale(1) rotate(0deg)' },
        ], { duration: 900, easing: 'ease-in-out' }));
      }

      // ------------------------------------------------------------ a engrenagem (configurações) e o cadeado (área dos pais)
      const cantinho = (classe, teste, rotulo, icone) => U.el('div', { class: 'pc-abertura-pais ' + classe, teste, role: 'button', tabindex: '0', 'aria-label': rotulo },
        U.el('div', { class: 'botao-icone', 'aria-hidden': 'true', html: PC.arte.icone(icone) }));
      const pais = cantinho('engrenagem', 'opcoes', 'Configurações', 'engrenagem'), cadeado = cantinho('cadeado', 'opcoes-adultos', 'Área dos pais (para adultos)', 'cadeado');
      let portaoAberto = false;
      PC.aoTocar(pais, () => {
        if (portaoAberto || !vivo || entrando) return;
        PC.opcoes.abrir({ aoAbrir: () => { calar(); PC.voz.parar(); }, pais: abrirPais });
      });
      PC.aoTocar(cadeado, () => { if (!entrando) abrirPais(); });
      /** Cadeado do menu: o portão antes da área dos pais. */
      function abrirPais() {
        if (portaoAberto || !vivo) return;
        portaoAberto = true;
        calar();
        PC.voz.parar();
        let pedido;
        try { pedido = PC.portao.pedir(); } catch (e) { console.error(e); pedido = Promise.resolve(false); }
        // se o adulto cortou a apresentação (ou o pedido) antes do "Toque no botão verde", o pedido fica para o
        // próximo toque da criança depois que o portão fechar
        const liberarPedido = () => { if (!falouJogar) tocou = false; };
        Promise.resolve(pedido).then(ok => {
          portaoAberto = false;
          liberarPedido();
          if (ok && vivo) PC.telas.ir('pais');
        }, e => { portaoAberto = false; liberarPedido(); console.error(e); });
      }


      // ------------------------------------------------------------ primeiro toque: pede o Jogar uma vez
      // Toques de adulto (no cadeado e no portão aberto por cima) não contam: o pedido fica para o toque da criança.
      function primeiroToque(ev) {
        if (tocou || !vivo || portaoNaFrente() || PC.opcoes.aberto()) return;
        const alvo = ev.target && ev.target.closest ? ev.target.closest('[data-teste]') : null;
        const nome = alvo ? alvo.dataset.teste : '';
        if (nome.indexOf('opcoes') === 0) return;          // a engrenagem e o menu são de adulto também
        tocou = true;
        if (nome === 'jogar') { falouJogar = true; return; }
        if (nome === 'pipoca') {
          // a apresentação pede o Jogar no fim; se o toque não virou apresentação (dedo escorregou), pede assim mesmo
          depois(900, () => { if (!apresentando && !falouJogar) falarJogar(); });
          return;
        }
        falarJogar();
      }
      raiz.addEventListener('pointerdown', primeiroToque, true);

      cena.append(pip); placa.appendChild(logo);
      raiz.append(cena, placa, jogar, pais, cadeado, balao);

      return {
        destruir() {
          if (!vivo) return;
          vivo = false;
          timers.forEach(clearTimeout);
          clearTimeout(timerBalao);
          raiz.removeEventListener('pointerdown', primeiroToque, true);
        },
        /** Para testes: o que a abertura está mostrando. */
        estado() {
          return { pose, falando: pip.classList.contains('falando'), balao: balao.hidden ? '' : balao.textContent,
            pediuJogar: falouJogar };
        },
      };
    },
  });
})();
