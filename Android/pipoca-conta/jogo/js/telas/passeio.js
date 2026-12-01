/* Mundo da Pipoca — a viagem de carro (o mapa da cidade).
   A Pipoca entrou no carro num lugar (params.de: 'casa', 'escola'...) e a criança escolhe para onde ir tocando num lugar
   do mapa. O carro anda pela estrada até lá e a tela do lugar abre com a chegada ({ lugar, chegando: true }:
   telas/casa.js). Voltar = o carro volta para onde estava.
   Os lugares do mapa ficam em LUGARES (o desenho de cada um e o ponto da estrada onde ele fica). A estrada é um caminho
   só, que passa por todos na ordem; a viagem vai pelo trecho entre os dois. Lugar novo (ROADMAP-PASSEIOS.md): um item
   em LUGARES, um ponto na estrada e o lugar registrado em PC.lugares. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util;
  const NS = 'http://www.w3.org/2000/svg';

  /** A estrada (no desenho 1600 × 900): da casa (esquerda, embaixo) até a escola (direita, em cima). */
  const ESTRADA = 'M 440 718 C 540 712 580 640 660 570 C 760 480 860 470 980 520 C 1100 570 1200 560 1280 470 C 1330 410 1350 380 1350 360';
  /** Cada lugar: onde fica o desenho e em que fração da estrada (0 a 1) o carro para. */
  const LUGARES = [
    { id: 'casa', nome: 'Casa', x: 215, y: 640, t: 0 },
    { id: 'escola', nome: 'Escola', x: 1350, y: 270, t: 1 },
  ];

  function css() {
    return `
      .tela-passeio { background: #BDE6A5; overflow: hidden; }
      .tela-passeio .pc-passeio-mapa { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; }
      .tela-passeio .pc-passeio-mapa svg { display: block; overflow: visible; }
      .tela-passeio .pc-passeio-lugar { position: absolute; width: 330px; height: 300px; margin: -230px 0 0 -165px; cursor: pointer; }
      .tela-passeio .pc-passeio-lugar svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .tela-passeio .pc-passeio-lugar.destino::after { content: ''; position: absolute; left: 30px; right: 30px; bottom: -6px; height: 64px;
        border-radius: 50%; border: 8px solid #FFF; box-shadow: 0 0 0 5px #9B7BFF; animation: pc-passeio-onda 1.4s ease-out infinite; }
      @keyframes pc-passeio-onda { from { transform: scale(.7); opacity: 1; } to { transform: scale(1.25); opacity: 0; } }
      .tela-passeio .pc-passeio-lugar.pula { animation: pc-passeio-pula .45s ease-out; }
      @keyframes pc-passeio-pula { 40% { transform: translateY(-22px) scale(1.04); } }
      .tela-passeio .pc-passeio-carro { position: absolute; left: 0; top: 0; width: 220px; height: 142px; margin: -122px 0 0 -110px;
        pointer-events: none; will-change: transform; }
      .tela-passeio .pc-passeio-carro svg { width: 100%; height: 100%; display: block; overflow: visible; }
      .tela-passeio .pc-passeio-carro .vira { position: absolute; inset: 0; }
      .tela-passeio .pc-passeio-carro.direita .vira { transform: scaleX(-1); }
      .tela-passeio .pc-passeio-carro .lataria { position: absolute; inset: 0; }
      .tela-passeio .pc-passeio-carro .roda { position: absolute; width: 44px; height: 44px; }
      .tela-passeio .pc-passeio-carro.anda .roda { animation: pc-carro-roda .42s linear infinite; }
      .tela-passeio .pc-passeio-carro.anda .lataria { animation: pc-carro-anda .2s ease-in-out infinite alternate; }
      @keyframes pc-carro-roda { to { transform: rotate(-360deg); } }
      @keyframes pc-carro-anda { to { transform: translateY(-5px); } }
      .tela-passeio .pc-passeio-mao { position: absolute; width: 120px; height: 120px; pointer-events: none; opacity: 0; transition: opacity .3s; }
      .tela-passeio .pc-passeio-mao.ve { opacity: 1; animation: pc-passeio-mao 1.1s ease-in-out infinite; }
      @keyframes pc-passeio-mao { 50% { transform: translate(-14px, -14px); } }
    `;
  }

  // ---------------------------------------------------------------- desenhos (com os ajudantes da casa: CASA.r etc.)
  function chao() {
    const K = window.CASA, { r, c, p, l, f, fe, em } = K;
    let s = `<rect x="-200" y="-200" width="2000" height="1300" fill="#BDE6A5"/>`;
    // manchas de grama, um laguinho e um morro ao fundo
    s += f('M-200 210 Q 300 90 700 170 Q 1100 250 1500 130 Q 1700 90 1800 120 V -200 H -200 Z', '#A8DDB5');
    s += fe(300, 300, 160, 60, '#ABDB90') + fe(1160, 760, 220, 70, '#ABDB90') + fe(760, 300, 120, 40, '#ABDB90');
    s += em(760, 760, 1, p('M-160 0 Q -170 -70 -60 -80 Q 40 -110 140 -60 Q 210 -20 160 30 Q 60 80 -60 60 Q -150 50 -160 0 Z', '#7CC8FF', 6) +
      fe(-30, -30, 60, 14, '#fff', .5) + fe(70, 10, 30, 8, '#fff', .4));
    // árvores
    const arvore = (x, y, k, cor) => em(x, y, k, K.sombra(0, 0, 60, 12) + r(-12, -90, 24, 92, '#8A5A34', 8, 5) + c(0, -130, 66, cor, 6) + c(-38, -100, 40, cor, 5) + c(40, -104, 44, cor, 5) + fe(-16, -150, 22, 12, '#fff', .3));
    [[560, 340, .9, '#5DBB4A'], [470, 390, .7, '#7CD36B'], [1030, 300, .8, '#5DBB4A'], [1500, 640, 1, '#7CD36B'], [1420, 760, .75, '#5DBB4A'],
      [90, 380, .8, '#7CD36B'], [880, 840, .8, '#5DBB4A'], [1220, 220, .6, '#7CD36B']].forEach(a => { s += arvore(...a); });
    // florzinhas
    [[340, 820], [420, 500], [700, 420], [1090, 420], [1530, 480], [990, 690], [180, 860]].forEach(([x, y], i) => {
      s += c(x, y, 9, ['#FF8FC2', '#FFD23F', '#FFF', '#B48CFF'][i % 4], 3) + c(x, y, 3, '#FF9F43', 0);
    });
    // a estrada: borda escura, asfalto e a faixa do meio tracejada
    s += l(ESTRADA, '#3A2A5A', 96) + l(ESTRADA, '#8D86A3', 80) + l(ESTRADA, '#FFE27A', 7).replace('/>', ' stroke-dasharray="34 30"/>');
    return s;
  }
  /** A casa da Pipoca, pequenininha (a mesma cara da de verdade: telhado de barro, dois andares). (0,0) = o pé. */
  function casinha() {
    const { r, p, c, fr, l } = window.CASA;
    return window.CASA.sombra(0, 0, 150, 14) + r(-130, -190, 260, 190, '#F6E3C8', 6, 6) + l('M-130 -96 H 130', '#C9A77E', 6) +
      p('M-160 -186 L -80 -290 L 80 -290 L 160 -186 Z', '#E8634F', 6) +
      r(-100, -170, 60, 54, '#BFE8FF', 8, 5) + r(40, -170, 60, 54, '#BFE8FF', 8, 5) + r(-100, -76, 60, 54, '#BFE8FF', 8, 5) +
      r(40, -80, 52, 80, '#FF9F43', 8, 5) + c(80, -40, 5, '#3A2A5A', 0) + fr(-130, -14, 260, 14, '#E6CDAA');
  }
  /** A escola pequenininha: telhado azul, o frontão de arco-íris e a placa colorida. (0,0) = o pé. */
  function escolinha() {
    const { r, p, c, l, em } = window.CASA, ARCO = ['#FF7A6B', '#FF9F43', '#FFD23F', '#7CD36B', '#4D9DE0', '#B48CFF'];
    let s = window.CASA.sombra(0, 0, 170, 14) + r(-160, -160, 320, 160, '#FFF8EA', 6, 6) +
      p('M-185 -156 L -120 -232 L 120 -232 L 185 -156 Z', '#4D9DE0', 6) + p('M-60 -158 L 0 -226 L 60 -158 Z', '#FFE88A', 5);
    ARCO.forEach((cor, i) => { const R = 44 - i * 6; s += `<path d="M${-R} -164 A ${R} ${R * .7} 0 0 1 ${R} -164" fill="none" stroke="${cor}" stroke-width="6"/>`; });
    s += r(-140, -130, 64, 54, '#BFE8FF', 8, 5) + r(76, -130, 64, 54, '#BFE8FF', 8, 5) + r(-30, -96, 60, 96, '#4D9DE0', 8, 5) + c(18, -50, 5, '#FFD23F', 2);
    // a placa ESCOLA (cada letra de uma cor) num arco por cima do portãozinho
    s += r(-120, -300, 240, 62, '#FFFFFF', 18, 5) + l('M-80 -238 V -232 M80 -238 V -232', '#3A2A5A', 5);
    [...'ESCOLA'].forEach((ch, i) => { s += `<text x="${-88 + i * 35}" y="-254" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="40" fill="${ARCO[i]}" stroke="#3A2A5A" stroke-width="5" paint-order="stroke">${ch}</text>`; });
    return s + em(-196, -6, .9, r(-6, -110, 12, 110, '#8D86A3', 4, 4) + p('M0 -170 L 40 -130 L 0 -90 L -40 -130 Z', '#FFD23F', 5));
  }
  const DESENHO = { casa: casinha, escola: escolinha };

  PC.telas.registrar('passeio', {
    voltarPara: null,
    criar(raiz, params) {
      U.estilo('passeio', css());
      const de = (params && params.de) || 'casa';
      let vivo = true, andando = false, raf = 0, motor = null;
      const timers = [];

      const mapa = U.el('div', { class: 'pc-passeio-mapa' });
      mapa.innerHTML = `<svg viewBox="0 0 1600 900" width="1600" height="900" xmlns="${NS}">${chao()}<path class="caminho" d="${ESTRADA}" fill="none" stroke="none"/></svg>`;
      raiz.appendChild(mapa);
      const caminho = mapa.querySelector('.caminho'), total = caminho.getTotalLength();

      // os lugares (tocar = ir para lá)
      const els = {};
      LUGARES.forEach(lg => {
        const el = U.el('div', { class: 'pc-passeio-lugar' + (lg.id !== de ? ' destino' : ''), teste: 'lugar-' + lg.id, role: 'button', 'aria-label': lg.nome });
        el.style.left = lg.x + 'px'; el.style.top = lg.y + 'px';
        el.innerHTML = `<svg viewBox="-200 -330 400 360" xmlns="${NS}">${DESENHO[lg.id]()}</svg>`;
        PC.aoTocar(el, () => ir(lg), { som: false });
        raiz.appendChild(el);
        els[lg.id] = el;
      });

      // o carro, na estrada, em frente ao lugar de onde saiu
      const K = window.CASA;
      const carro = U.el('div', { class: 'pc-passeio-carro', teste: 'carro' });
      // (lataria e rodas em camadas próprias: o carro anda e as rodas giram sem redesenhar nada)
      const k = 220 / 760;
      carro.innerHTML = `<div class="vira"><div class="lataria"><svg viewBox="-380 -470 760 490" xmlns="${NS}">${K.carro(true)}</svg></div>` +
        K.RODAS.map(x => `<div class="roda" style="left:${((x + 380) * k - 22).toFixed(1)}px;top:${((K.RODA_Y + 470) * k - 22).toFixed(1)}px"><svg viewBox="-76 -76 152 152" xmlns="${NS}">${K.roda()}</svg></div>`).join('') + '</div>';
      raiz.appendChild(carro);
      const lugarDe = id => LUGARES.find(l => l.id === id) || LUGARES[0];
      let tAgora = lugarDe(de).t;
      /** Põe o carro no ponto t (0 a 1) da estrada, virado para onde ele anda (dir: +1 indo para o fim da estrada). */
      function porCarro(t, dir) {
        const pt = caminho.getPointAtLength(U.limitar(t, 0, 1) * total);
        const pt2 = caminho.getPointAtLength(U.limitar(t + .01 * (dir || 1), 0, 1) * total);
        let ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
        const direita = pt2.x >= pt.x;
        if (!direita) ang -= 180;                      // (indo para a esquerda: o desenho já olha para lá)
        carro.classList.toggle('direita', direita);
        carro.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px) rotate(${(U.limitar(ang, -40, 40)).toFixed(1)}deg)`;
      }
      porCarro(tAgora, tAgora < .5 ? 1 : -1);

      /** A viagem: o carro anda pela estrada até o lugar e a tela do lugar abre com a chegada. */
      function ir(lg) {
        if (andando || !vivo) return;
        if (lg.id === de) { PC.som.buzina(); els[lg.id].classList.remove('pula'); void els[lg.id].offsetWidth; els[lg.id].classList.add('pula'); return; }
        andando = true;
        mao.classList.remove('ve');
        PC.som.clique();
        els[lg.id].classList.remove('pula'); void els[lg.id].offsetWidth; els[lg.id].classList.add('pula');
        const t0 = tAgora, t1 = lg.t, dir = Math.sign(t1 - t0) || 1, dur = U.duracao(3600) || 1, ini = performance.now();
        carro.classList.add('anda');
        if (PC.som.loop) { motor = PC.som.loop('motor'); motor.volume(.8); }
        const passo = t => {
          if (!vivo) return;
          const u = Math.min(1, (t - ini) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          tAgora = t0 + (t1 - t0) * e;
          porCarro(tAgora, dir);
          if (u < 1) { raf = requestAnimationFrame(passo); return; }
          carro.classList.remove('anda');
          if (motor) { motor.parar(); motor = null; }
          PC.som.buzina();
          timers.push(setTimeout(() => { if (vivo) PC.telas.ir('livre', { lugar: lg.id, chegando: true }); }, U.duracao(500)));
        };
        raf = requestAnimationFrame(passo);
      }

      // a mãozinha de dica: aponta o lugar para onde dá para ir (se a criança não tocar logo)
      const mao = U.el('div', { class: 'pc-passeio-mao', html: PC.arte.mao() });
      raiz.appendChild(mao);
      const alvo = LUGARES.find(l => l.id !== de);
      mao.style.left = (alvo.x + 40) + 'px'; mao.style.top = (alvo.y - 40) + 'px';
      timers.push(setTimeout(() => { if (vivo && !andando) mao.classList.add('ve'); }, U.duracao(2200)));

      // voltar e a engrenagem
      const bVoltar = PC.ui.botaoIcone('voltar', 'Voltar', () => PC.telas.voltar());
      bVoltar.dataset.teste = 'voltar';
      const bOpcoes = PC.opcoes.botao();
      bOpcoes.classList.add('pc-hud-opcoes-esq');
      raiz.appendChild(U.el('div', { class: 'hud' }, U.el('div', { class: 'hud-esq' }, bVoltar, bOpcoes)));

      // indo direto (a volta da escola no fim do dia de aula: params.para = 'casa'), o carro sai sozinho
      const direto = params && params.para && LUGARES.find(l => l.id === params.para && l.id !== de);
      if (direto) timers.push(setTimeout(() => { if (vivo) ir(direto); }, U.duracao(700)));
      else timers.push(setTimeout(() => { if (vivo) PC.voz.falar('Para onde vamos?'); }, U.duracao(400)));

      if (!PC.modoApp && PC.debug) PC.debug.passeio = { ir: id => { const lg = LUGARES.find(l => l.id === id); if (!lg) return false; ir(lg); return true; }, andando: () => andando };

      return {
        /** Voltar: o carro volta para o lugar de onde saiu (chega de novo lá). */
        voltar() { if (!andando) PC.telas.ir('livre', { lugar: de, chegando: true }); return true; },
        destruir() {
          vivo = false;
          cancelAnimationFrame(raf);
          timers.forEach(clearTimeout);
          if (motor) motor.parar();
          if (PC.debug && PC.debug.passeio) delete PC.debug.passeio;
        },
      };
    },
  });
})();
