/* Mundo da Pipoca — a INTRODUÇÃO (CAPITULO-1.md, "A introdução e os pais"): quem é a Pipoca e que ela acabou de se mudar.
   Uns 50 segundos, em cinco cenas que passam sozinhas e emendam na casa nova:
     1. Esta é a Pipoca     um grão de milho cai, treme e ESTOURA: é a Pipoca (os tufos dela são pipoca; daí o nome)
     2. A família           a Mamãe Canjica e o Papai Paçoca chegam, abraçam e acenam (o nome de cada um numa plaquinha)
     3. A mudança           o apartamento antigo cheio de caixas; o Papai passa com uma pilha alta demais, que balança, e a
                            Pipoca pula de trás de uma caixa
     4. A viagem            o carro na frente e o caminhão da mudança atrás, pela estrada; passam pela escola nova
     5. A casa nova         a casa da tela inicial; o carro chega, todos descem, o Papai abre a porta e entram: o jogo
                            começa (a casa com as caixas e a primeira missão: js/historia.js)
   A criança não precisa fazer nada. Cada cena tem um toque que diverte (não muda a história): tocar estoura pipoca,
   faz os pais pularem, balança as caixas, buzina, bate na porta. PULAR é para os adultos: segurar o botãozinho do canto
   por 1 segundo. As frases de baixo são para os pais lerem (a narração entra na gravação: gravacao/AUDIOS-PENDENTES.md).
   Abre uma vez, no primeiro Jogar (PC.dados.extra('introVista')); dá para rever pelo livro da Pipoca.
   data-teste: intro, intro-frase, intro-pular. Testes: PC.debug.intro = { cena(), terminar() }. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util, NS = 'http://www.w3.org/2000/svg', T = '#3A2A5A';
  const CHAO = 770;                                     // onde os personagens pisam nas cenas de dentro
  const ALT_PIP = 300, ALT_PAI = 466;                   // a altura do desenho de cada um (a mesma proporção da folha dos pais)

  const CSS = `
    .tela-intro { background: #FFE9C9; overflow: hidden; }
    .pc-intro-cena { position: absolute; inset: 0; opacity: 0; transition: opacity .35s ease; }
    .pc-intro-cena.ve { opacity: 1; }
    .pc-intro-cena > svg.fundo, .pc-intro-camada { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; display: block; pointer-events: none; }
    .pc-intro-camada svg { display: block; }
    .pc-intro-ator { position: absolute; left: 0; top: 0; pointer-events: none; will-change: transform; }
    .pc-intro-ator svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .pc-intro-ator > div { width: 100%; height: 100%; position: relative; }
    .pc-intro-frase { position: absolute; left: 50%; top: 22px; transform: translateX(-50%) translateY(-170px); max-width: 1180px; padding: 14px 40px 16px; z-index: 20;
      background: #FFF8E8; border: 6px solid ${T}; border-radius: 36px; box-shadow: 0 7px 0 ${T}; font: 700 44px/1.15 var(--fonte); color: ${T}; text-align: center;
      white-space: nowrap; transition: transform .4s cubic-bezier(.3, 1.4, .5, 1); pointer-events: none; }
    .pc-intro-frase.ve { transform: translateX(-50%); }
    .pc-intro-nome { position: absolute; padding: 6px 22px 8px; background: #fff; border: 5px solid ${T}; border-radius: 22px; box-shadow: 0 5px 0 ${T};
      font: 700 32px/1 var(--fonte); color: ${T}; transform: translateX(-50%) scale(0); transition: transform .35s cubic-bezier(.3, 1.6, .5, 1); z-index: 6; white-space: nowrap; }
    .pc-intro-nome.ve { transform: translateX(-50%) scale(1); }
    .pc-intro-pular { position: absolute; right: 22px; top: 18px; width: 86px; height: 86px; border-radius: 50%; z-index: 30; cursor: pointer; touch-action: none; opacity: .75; }
    .pc-intro-pular svg { width: 100%; height: 100%; display: block; }
    .pc-intro-pular .aro { stroke-dasharray: 226; stroke-dashoffset: 226; }
    .pc-intro-pular.segura .aro { transition: stroke-dashoffset 1s linear; stroke-dashoffset: 0; }
    .pc-intro-estouro { position: absolute; width: 60px; height: 60px; margin: -30px 0 0 -30px; pointer-events: none; z-index: 9; }
    .pc-intro-estouro svg { width: 100%; height: 100%; overflow: visible; }
    .pc-intro-balanca { animation: pcIntroBalanca .7s ease-in-out infinite alternate; transform-origin: 50% 100%; }
    @keyframes pcIntroBalanca { from { transform: rotate(-3.5deg); } to { transform: rotate(3.5deg); } }
    .pc-intro-balanca.forte { animation-duration: .22s; }
    .pc-intro-sacode { animation: pcIntroSacode .5s ease-in-out infinite; }
    @keyframes pcIntroSacode { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
    .pc-intro-corre { animation: pcIntroCorre 5s linear infinite; }
    @keyframes pcIntroCorre { from { transform: translateX(-800px); } to { transform: translateX(0); } }
    .pc-intro-corre.longe { animation-duration: 14s; }
    .pc-intro-porta { position: absolute; z-index: 2; transform-origin: 0 50%; transition: transform 1.1s cubic-bezier(.4, 0, .3, 1); }
    .pc-intro-porta.aberta { transform: perspective(900px) rotateY(-74deg); }
    .pc-intro-cena.entra { transition: transform 1.2s cubic-bezier(.6, 0, .5, 1), opacity .4s linear .8s; transform: scale(5.2); opacity: 0; }
  `;

  // ======================================================================== os desenhos das cenas
  const svg = (dentro, extra = '') => `<svg class="fundo" xmlns="${NS}" viewBox="0 0 1600 900" width="1600" height="900" ${extra}>${dentro}</svg>`;
  /** o palco das duas primeiras cenas: um fundo quentinho com um círculo de luz e confetes parados */
  function palcoClaro() {
    let s = `<rect width="1600" height="900" fill="#FFE9C9"/><circle cx="800" cy="470" r="430" fill="#FFF4E0"/><ellipse cx="800" cy="${CHAO + 6}" rx="640" ry="46" fill="#F2D9B0"/>`;
    [[160, 150, '#FF7A6B'], [300, 300, '#FFC93C'], [1340, 180, '#2EC4B6'], [1460, 360, '#B48BE0'], [220, 560, '#2EC4B6'], [1400, 600, '#FF8FC2'], [90, 380, '#B48BE0'], [1250, 90, '#FFC93C']]
      .forEach(([x, y, c], k) => { s += `<rect x="${x}" y="${y}" width="26" height="14" rx="5" fill="${c}" transform="rotate(${k * 37} ${x} ${y})" opacity=".8"/>`; });
    return svg(s);
  }
  /** o grão de milho (uns 70 × 86, em volta do meio) */
  const GRAO = `<svg viewBox="-45 -52 90 104" xmlns="${NS}"><path d="M0 -44 C 26 -44 38 -14 34 12 C 30 36 16 46 0 46 C -16 46 -30 36 -34 12 C -38 -14 -26 -44 0 -44 Z" fill="#FFC93C" stroke="${T}" stroke-width="6"/>` +
    `<path d="M-12 -30 C -22 -18 -24 0 -20 14" fill="none" stroke="#FFE98A" stroke-width="8" stroke-linecap="round"/><ellipse cx="0" cy="34" rx="14" ry="8" fill="#FFF3C4"/></svg>`;
  const FLOCO = `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><g fill="#FFFAF0" stroke="${T}" stroke-width="5"><circle cx="-8" cy="4" r="14"/><circle cx="10" cy="-2" r="13"/><circle cx="0" cy="-12" r="11"/></g><g fill="#FFFAF0"><circle cx="-8" cy="4" r="11.5"/><circle cx="10" cy="-2" r="10.5"/><circle cx="0" cy="-12" r="8.5"/></g><circle cx="-4" cy="-2" r="3" fill="#FFE9A6"/></svg>`;
  /** uma caixa da mudança (a mesma da história), com (0,0) no meio da base */
  const caixa = (cor = '#FFC93C', est = 0) => (PC.historia && PC.historia.caixaArte ? PC.historia.caixaArte(cor, '', est) : `<rect x="-92" y="-130" width="184" height="130" rx="8" fill="#D9A86A" stroke="${T}" stroke-width="5.5"/>`);
  const em = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  /** o apartamento antigo: pequeno, sem quintal — a parede lilás, a janela com os prédios e o chão de taco */
  function apartamento() {
    let s = `<rect width="1600" height="900" fill="#E4DAF5"/><rect y="${CHAO - 30}" width="1600" height="${930 - CHAO}" fill="#D9B98A"/><rect y="${CHAO - 30}" width="1600" height="12" fill="#C9A274"/>`;
    for (let x = 60; x < 1600; x += 190) s += `<path d="M${x} ${CHAO} l 120 0" stroke="#C9A274" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M${x + 90} ${CHAO + 60} l 120 0" stroke="#C9A274" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    // a janela: só prédios lá fora
    s += `<rect x="600" y="130" width="400" height="300" rx="16" fill="#BFE8FF" stroke="${T}" stroke-width="7"/>`;
    [[620, 250, 70, '#C9C1E8'], [700, 200, 80, '#B9B3CC'], [790, 270, 64, '#D9D4E6'], [862, 220, 76, '#C9C1E8'], [946, 290, 40, '#B9B3CC']].forEach(([x, y, w, c]) => {
      s += `<rect x="${x}" y="${y}" width="${w}" height="${430 - y}" fill="${c}"/>`;
      for (let yy = y + 16; yy < 410; yy += 34) for (let xx = x + 12; xx < x + w - 14; xx += 26) s += `<rect x="${xx}" y="${yy}" width="12" height="16" fill="#FFF3C4" opacity=".8"/>`;
    });
    s += `<path d="M800 130 V 430 M600 280 H 1000" stroke="${T}" stroke-width="6"/><rect x="584" y="426" width="432" height="22" rx="8" fill="#fff" stroke="${T}" stroke-width="6"/>`;
    // as marcas dos quadros que já saíram da parede e as caixas empilhadas nos cantos
    s += `<rect x="150" y="200" width="150" height="110" rx="8" fill="none" stroke="#CDBDF0" stroke-width="5" stroke-dasharray="10 12"/><rect x="1290" y="230" width="120" height="150" rx="8" fill="none" stroke="#CDBDF0" stroke-width="5" stroke-dasharray="10 12"/>`;
    s += em(150, CHAO, 1.1, caixa('#FF8FC2')) + em(150, CHAO - 150, 1, caixa('#4DA3FF')) + em(350, CHAO + 20, 1.15, caixa('#7CCB5E')) + em(1440, CHAO + 10, 1.15, caixa('#2EC4B6')) + em(1470, CHAO - 152, .95, caixa('#FF7A6B'));
    return svg(s);
  }
  /** o caminhão da mudança (de lado, virado para a esquerda; (0,0) = o meio, as rodas no chão; uns 620 de largura) */
  function caminhao(semRodas) {
    const roda = x => `<circle cx="${x}" cy="-56" r="58" fill="${T}"/><circle cx="${x}" cy="-56" r="27" fill="#D9D4E6" stroke="#B9B3CC" stroke-width="5"/>`;
    let s = `<ellipse cx="0" cy="2" rx="330" ry="16" fill="${T}" opacity=".16"/>`;
    s += `<rect x="-110" y="-400" width="420" height="320" rx="20" fill="#FFC93C" stroke="${T}" stroke-width="7"/><rect x="-96" y="-386" width="392" height="26" rx="10" fill="#FFE27A"/>`;
    s += `<path d="M-110 -80 V -300 H -220 Q -262 -300 -282 -252 L -312 -180 V -80 Z" fill="#2EC4B6" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<path d="M-136 -276 H -216 Q -244 -276 -258 -244 L -280 -190 H -136 Z" fill="#BFE8FF" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<rect x="-336" y="-128" width="60" height="30" rx="12" fill="#D9D4E6" stroke="${T}" stroke-width="5"/><ellipse cx="-300" cy="-160" rx="12" ry="18" fill="#FFE27A" stroke="${T}" stroke-width="4"/>`;
    // o desenho da lateral: uma casinha e duas caixas (a mudança)
    s += em(40, -150, .62, caixa('#FF8FC2')) + em(170, -150, .62, caixa('#4DA3FF')) + em(105, -236, .55, caixa('#7CCB5E'));
    s += `<path d="M-60 -106 H 280" stroke="#F2B21C" stroke-width="8" stroke-linecap="round"/>`;
    return semRodas ? s : s + roda(-196) + roda(150) + roda(236);
  }
  /** a escola nova, vista da estrada (uns 420 × 330; (0,0) = o meio da base) */
  function escola() {
    let s = `<rect x="-200" y="-230" width="400" height="230" rx="10" fill="#FFF8E8" stroke="${T}" stroke-width="6"/><path d="M-226 -224 H 226 L 190 -300 H -190 Z" fill="#7F77DD" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<rect x="-36" y="-110" width="72" height="110" rx="8" fill="#FF7A6B" stroke="${T}" stroke-width="5"/>`;
    [-150, -92, 62, 120].forEach(x => { s += `<rect x="${x}" y="-170" width="40" height="52" rx="6" fill="#BFE8FF" stroke="${T}" stroke-width="4"/>`; });
    s += `<rect x="-84" y="-216" width="168" height="40" rx="10" fill="#FFC93C" stroke="${T}" stroke-width="5"/><text x="0" y="-186" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="${T}">ESCOLA</text>`;
    s += `<path d="M0 -300 V -372" stroke="${T}" stroke-width="5"/><path d="M0 -372 h 54 l -14 16 l 14 16 h -54 Z" fill="#FF8FC2" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`;
    return s;
  }
  /** a faixa de morros e árvores da estrada (2400 de largura: desliza e emenda a cada 800) */
  function faixa(longe) {
    let s = '';
    for (let k = 0; k < 3; k++) {
      const x = k * 800;
      s += longe ? `<path d="M${x} 560 Q ${x + 200} 380 ${x + 400} 520 T ${x + 800} 560 V 700 H ${x} Z" fill="#9BDC8E"/>`
        : `<path d="M${x} 640 Q ${x + 220} 580 ${x + 420} 630 T ${x + 800} 640 V 760 H ${x} Z" fill="#7FCF74"/>` +
          [[140, 610], [520, 624]].map(([ax, ay]) => `<rect x="${x + ax - 9}" y="${ay - 70}" width="18" height="80" rx="6" fill="#A9703F" stroke="${T}" stroke-width="4"/><circle cx="${x + ax}" cy="${ay - 100}" r="52" fill="#5DBE6A" stroke="${T}" stroke-width="5"/>`).join('');
    }
    return `<svg xmlns="${NS}" viewBox="0 0 2400 900" width="2400" height="900">${s}</svg>`;
  }
  const RODA_CAM = `<circle r="58" fill="${T}"/><circle r="27" fill="#D9D4E6" stroke="#B9B3CC" stroke-width="5"/><path d="M0 -24 V -10 M0 10 V 24" stroke="#B9B3CC" stroke-width="5" stroke-linecap="round"/>`;
  const estrada = () => svg(`<rect width="1600" height="900" fill="#BFE8FF"/><circle cx="1320" cy="150" r="64" fill="#FFD94A"/><ellipse cx="300" cy="150" rx="110" ry="30" fill="#fff"/><ellipse cx="880" cy="230" rx="80" ry="24" fill="#fff"/>`);
  const asfalto = () => svg(`<rect y="720" width="1600" height="180" fill="#A8A2B8"/><rect y="716" width="1600" height="10" fill="#8E88A0"/><rect y="880" width="1600" height="20" fill="#7FCF74"/>`, 'style="z-index:1"');

  // ======================================================================== a tela
  PC.telas.registrar('intro', {
    voltarPara: null,
    criar(raiz, params) {
      U.estilo('intro', CSS);
      let vivo = true, acabou = false, cenaK = 0, cena = null, aoToque = null;
      const timers = [], vivos = [];
      /** espera ms; se a introdução acabou (ou foi pulada) no meio, a cena para aí */
      const espera = ms => new Promise((ok, erro) => { const t = setTimeout(() => (vivo && !acabou ? ok() : erro(new Error('fim'))), U.duracao ? U.duracao(ms) : ms); timers.push(t); });
      const som = (nome, ...a) => { if (PC.som[nome]) PC.som[nome](...a); };

      const frase = U.el('div', { class: 'pc-intro-frase', teste: 'intro-frase' });
      const pular = U.el('div', { class: 'pc-intro-pular', teste: 'intro-pular', role: 'button', 'aria-label': 'Pular a introdução (segure)',
        html: `<svg viewBox="-45 -45 90 90" xmlns="${NS}"><circle r="38" fill="#fff" stroke="${T}" stroke-width="5"/><circle class="aro" r="36" fill="none" stroke="#FFC93C" stroke-width="8" transform="rotate(-90)"/>` +
          `<path d="M-14 -14 L 4 0 L -14 14 Z M6 -14 L 24 0 L 6 14 Z" fill="${T}"/></svg>` });
      raiz.append(frase, pular);
      // pular: só segurando 1 segundo (um toque de criança não pula)
      let timerPular = 0;
      const soltaPular = () => { clearTimeout(timerPular); pular.classList.remove('segura'); };
      pular.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); pular.classList.add('segura'); timerPular = setTimeout(() => terminar(), 1000); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => pular.addEventListener(t, soltaPular));
      raiz.addEventListener('pointerdown', ev => { if (aoToque && !acabou) { const p = PC.palco.paraVirtual(ev.clientX, ev.clientY); try { aoToque(p); } catch (e) { console.error(e); } } });

      function dizer(texto) { frase.classList.remove('ve'); timers.push(setTimeout(() => { frase.textContent = texto; frase.classList.add('ve'); }, 250)); }

      // ---------------------------------------------------------------- os atores (bonecos postos pelos pés)
      /** um ator: `criar(el)` põe o boneco dentro; (x, y) = onde ficam os pés; pe = a fração da altura onde está o chão */
      function ator(larg, alt, pe, x, y, criar) {
        const el = U.el('div', { class: 'pc-intro-ator' }), dentro = U.el('div');
        el.style.width = larg + 'px'; el.style.height = alt + 'px';
        el.appendChild(dentro); cena.appendChild(el);
        const a = { el, dentro, x, y, k: 1, boneco: criar ? criar(dentro) : null };
        const por = () => { el.style.transform = `translate(${Math.round(a.x - larg / 2)}px, ${Math.round(a.y - alt * pe)}px) scale(${a.k})`; };
        el.style.transformOrigin = `50% ${pe * 100}%`;
        a.mover = (nx, ny, ms, k, curva) => { el.style.transition = ms ? `transform ${ms}ms ${curva || (k === undefined ? 'linear' : 'ease-in')}` : 'none'; a.x = nx; if (ny != null) a.y = ny; if (k !== undefined) a.k = k; por(); return espera(ms || 0); };
        /** põe já (sem transição): é o que o andar usa, quadro a quadro */
        a.poe = (nx, ny) => { el.style.transition = 'none'; a.x = nx; if (ny != null) a.y = ny; por(); };
        a.z = z => { el.style.zIndex = z; return a; };
        if (a.boneco && a.boneco.destruir) vivos.push(a.boneco);
        por();
        return a;
      }
      const pipoca = (x, y, pose, alt = ALT_PIP) => ator(alt * 250 / 270, alt, 263 / 270, x, y, el => PC.pipoca.criar(el, { pose }));
      const pai = (nome, x, y, pose, alt = ALT_PAI) => ator(alt * 300 / 420, alt, 402 / 420, x, y, el => PC.boneco.criar(nome, el, { pose }));
      const deLado = (nome, vista, x, y, alt = ALT_PAI) => ator(alt * 300 / 420, alt, 402 / 420, x, y, el => PC.pais.vivo(nome, vista, el));
      const coisa = (html, larg, alt, pe, x, y) => { const a = ator(larg, alt, pe, x, y, null); a.dentro.innerHTML = html; return a; };
      /** um floquinho de pipoca que estoura em (x, y) e voa */
      function estouro(x, y, n = 1) {
        for (let k = 0; k < n; k++) {
          const f = U.el('div', { class: 'pc-intro-estouro', html: FLOCO });
          f.style.left = x + 'px'; f.style.top = y + 'px';
          cena.appendChild(f);
          const ang = Math.random() * 6.283, d = 110 + Math.random() * 190;
          U.animar(f, [{ transform: 'translate(0, 0) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d * .6}px, ${Math.sin(ang) * d * .6 - 90}px) scale(1.2) rotate(120deg)`, opacity: 1, offset: .5 },
            { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d + 60}px) scale(.9) rotate(260deg)`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
          timers.push(setTimeout(() => f.remove(), 950));
        }
      }
      /** a emenda da mudança: uma caixa enorme passa na frente e "limpa" a tela; devolve a função que termina de passar */
      async function passaCaixa() {
        const c = U.el('div', { html: `<div style="position:absolute;left:0;right:0;top:390px;height:120px;background:#F7E7BD;border-top:8px solid ${T};border-bottom:8px solid ${T}"></div>` });
        c.style.cssText = `position:absolute;left:0;top:-20px;width:2000px;height:940px;z-index:15;background:#D9A86A;border:12px solid ${T};border-radius:30px;box-sizing:border-box;pointer-events:none;transform:translateX(-2050px)`;
        raiz.insertBefore(c, frase);
        frase.classList.remove('ve');
        som('escorregar');
        U.animar(c, [{ transform: 'translateX(-2050px)' }, { transform: 'translateX(-200px)' }], { duration: 430, easing: 'cubic-bezier(.5, 0, .8, .6)', fill: 'forwards' });
        await espera(450);
        return () => { U.animar(c, [{ transform: 'translateX(-200px)' }, { transform: 'translateX(1700px)' }], { duration: 430, easing: 'cubic-bezier(.2, .4, .5, 1)', fill: 'forwards' }); timers.push(setTimeout(() => c.remove(), 470)); };
      }
      async function novaCena(fundoHtml, seco) {
        const velha = cena;
        if (velha && seco) velha.remove();
        else if (velha) { velha.classList.remove('ve'); frase.classList.remove('ve'); await espera(360); velha.remove(); }
        vivos.splice(0).forEach(b => { try { b.destruir(); } catch (e) { /* ok */ } });
        aoToque = null;
        cena = U.el('div', { class: 'pc-intro-cena', html: fundoHtml || '' });
        if (seco) { cena.style.transition = 'none'; timers.push(setTimeout(() => { if (cena) cena.style.transition = ''; }, 500)); }
        raiz.insertBefore(cena, frase);
        void cena.offsetWidth; cena.classList.add('ve');
        cenaK++;
      }

      // ---------------------------------------------------------------- as cenas
      // ---------------------------------------------------------------- o elenco que anda e vira (INTRO-ANIMACOES.md)
      /** o próximo quadro (para os movimentos feitos quadro a quadro); a cena para aí se a introdução acabou */
      const quadro = () => new Promise((ok, erro) => requestAnimationFrame(t => (vivo && !acabou ? ok(t) : erro(new Error('fim')))));
      /** chama fn(u de 0 a 1, ms) a cada quadro, por `ms` */
      async function porTempo(ms, fn) { const t0 = performance.now(); for (;;) { const t = await quadro(), u = Math.min(1, (t - t0) / ms); fn(u, t - t0); if (u >= 1) return; } }
      /** um movimento de corpo inteiro (amassa, estica, pula) no miolo do ator, em quadros-chave; espera acabar */
      function corpo(a, quadros, ms) { U.animar(a.dentro, quadros, { duration: ms, fill: 'forwards' }); return espera(ms); }
      /** um personagem inteiro: de frente é o boneco vivo (a.frente: poses, pulo), de lado ANDA de verdade (a.caminhar),
       *  e vira com a cabeça girando (a.giro). (x, y) = os pés. */
      function gente(nome, x, y, alt) {
        const pip = nome === 'pipoca', larg = alt * (pip ? 250 / 270 : 300 / 420), pe = pip ? 263 / 270 : 402 / 420;
        let g;
        const a = ator(larg, alt, pe, x, y, el => (g = PC.andante.giro(nome, el)));
        a.dentro.style.transformOrigin = `50% ${pe * 100}%`;
        a.giro = g; a.frente = a.boneco = g.frente;
        const k = pip ? alt * 1.0933 / 360 : alt / 420, W = g.andante;          // px por unidade do desenho de lado
        W.aoAndar = dx => a.poe(a.x + dx * k);
        /** anda até xd: vira para lá, arranca, e freia na distância certa para parar em cima do ponto */
        a.caminhar = async (xd, vel = 1) => {
          const dir = xd > a.x ? 1 : -1;
          if (Math.abs(g.olha() - dir * 90) > 1) await g.virar(dir * 90, 460);
          W.velocidade(vel);
          const freio = vel * vel * W.passo / 5.2 * k;
          while ((xd - a.x) * dir > freio) await quadro();
          W.velocidade(0);
          while (!W.parado()) await quadro();
        };
        return a;
      }
      /** coisas soltas que voam, caem e QUICAM no chão (flocos de pipoca, pedaços de casca): gravidade de verdade */
      function chuva(lista, chao) {
        const G = 2600, t0 = performance.now();
        let antes = t0;
        const passo = agora => {
          if (!vivo || acabou) return;
          const dt = Math.min(.04, (agora - antes) / 1000); antes = agora;
          const idade = agora - t0;
          lista.forEach(f => {
            if (!f.deita) {
              f.vy += G * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
              if (f.y > chao && f.vy > 0) { f.y = chao; f.vy *= -.42; f.vx *= .6; f.vr *= .5; if (Math.abs(f.vy) < 150) f.deita = true; else if (!f.bateu) { f.bateu = true; som('tique', 2); } }
            }
            f.el.style.transform = `translate(${n1(f.x)}px, ${n1(f.y)}px) rotate(${n1(f.rot)}deg) scale(${f.k})`;
            if (idade > f.vida) f.el.style.opacity = Math.max(0, 1 - (idade - f.vida) / 400);
          });
          if (idade < 3600) requestAnimationFrame(passo); else lista.forEach(f => f.el.remove());
        };
        requestAnimationFrame(passo);
      }
      const n1 = v => Math.round(v * 10) / 10;
      let pip = null;                                    // a Pipoca fica no palco da cena 1 para a 2 (uma emenda na outra)

      // ---------------------------------------------------------------- as cenas
      /** 1. um grão de milho cai, quica, esquenta e ESTOURA: é a Pipoca */
      async function cenaPipoca() {
        await novaCena(palcoClaro());
        aoToque = p => { som('estouro'); estouro(p.x, p.y, 3); };
        pip = gente('pipoca', 800, CHAO, 410).z(3);
        pip.el.style.opacity = 0; pip.frente.pose('surpresa');
        const sombra = coisa(`<svg viewBox="-60 -14 120 28" xmlns="${NS}"><ellipse rx="56" ry="11" fill="#D9B988"/></svg>`, 120, 28, .5, 800, CHAO + 2);
        const grao = coisa(GRAO, 90, 104, .96, 800, CHAO);
        grao.dentro.style.transformOrigin = '50% 96%';
        grao.dentro.style.transform = 'translateY(-900px)';
        sombra.dentro.style.transform = 'scale(.25)'; sombra.dentro.style.opacity = .3;
        await espera(300);
        // cai (a sombra cresce embaixo), bate e amassa, quica duas vezes, cada vez menos
        som('escorregar');
        U.animar(sombra.dentro, [{ transform: 'scale(.25)', opacity: .3 }, { transform: 'scale(1.15)', opacity: 1, offset: .4 }, { transform: 'scale(.7)', opacity: .7, offset: .56 }, { transform: 'scale(1.05)', opacity: 1, offset: .72 },
          { transform: 'scale(.88)', opacity: .9, offset: .82 }, { transform: 'scale(1)', opacity: 1, offset: .92 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1400, fill: 'forwards' });
        timers.push(setTimeout(() => som('flop'), 560), setTimeout(() => som('tique', 1), 1010), setTimeout(() => som('tique', 0), 1290));
        const sobe = 'cubic-bezier(.2, .6, .4, 1)', desce = 'cubic-bezier(.6, 0, .9, .5)';
        await corpo(grao, [
          { transform: 'translateY(-900px) scale(.94, 1.1)', easing: desce },
          { transform: 'translateY(0) scale(.94, 1.1)', offset: .4, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.4, .58)', offset: .45, easing: 'ease-out' },                 // amassa
          { transform: 'translateY(-20px) scale(.9, 1.14)', offset: .5, easing: sobe },
          { transform: 'translateY(-170px) scale(1, 1)', offset: .61, easing: desce },                     // o 1º quique
          { transform: 'translateY(0) scale(.96, 1.06)', offset: .72, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.24, .76)', offset: .755, easing: sobe },
          { transform: 'translateY(-58px) scale(1, 1)', offset: .83, easing: desce },                      // o 2º, menor
          { transform: 'translateY(0) scale(1, 1)', offset: .91, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.1, .9)', offset: .945, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1, 1)' }], 1400);
        // esquenta: mais alaranjado, treme cada vez mais rápido, três fiapos de vapor
        [0, 300, 600].forEach((t, q) => timers.push(setTimeout(() => {
          if (!vivo || acabou) return;
          const v = U.el('div', { class: 'pc-intro-estouro', html: `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><path d="M0 26 C -14 14 12 6 0 -6 C -10 -16 8 -22 0 -28" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>` });
          v.style.left = (800 + [-34, 30, -4][q]) + 'px'; v.style.top = (CHAO - 120) + 'px'; cena.appendChild(v);
          U.animar(v, [{ transform: 'translateY(20px) scale(.5)', opacity: 0 }, { transform: 'translateY(-30px) scale(1)', opacity: .9, offset: .3 }, { transform: 'translateY(-130px) scale(1.3)', opacity: 0 }], { duration: 800, easing: 'ease-out', fill: 'forwards' });
          timers.push(setTimeout(() => v.remove(), 850));
          som('tique', q + 2);
        }, t)));
        let fase = 0, antes = 0;
        await porTempo(950, (u, ms) => {
          fase += (ms - antes) * (.035 + .075 * u * u); antes = ms;
          const j = Math.sin(fase) * (1.5 + 8 * u);
          grao.dentro.style.transform = `translateX(${n1(j)}px) rotate(${n1(j * .7)}deg) scale(${n1(10 + .6 * u) / 10}, ${n1(10 + .6 * u) / 10})`;
          grao.dentro.style.filter = `hue-rotate(${n1(-20 * u)}deg) saturate(${n1(10 + 6 * u) / 10})`;
        });
        // incha (a preparação) e ESTOURA
        await corpo(grao, [{ transform: 'scale(1.06, 1.06)' }, { transform: 'scale(1.22, .8)', offset: .45, easing: 'ease-out' }, { transform: 'scale(1.42, 1.46)' }], 150);
        som('estouro');
        const clarao = U.el('div'); clarao.style.cssText = 'position:absolute;inset:0;background:#fff;z-index:8;pointer-events:none';
        cena.appendChild(clarao);
        U.animar(clarao, [{ opacity: 1 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 170, fill: 'forwards' });
        timers.push(setTimeout(() => clarao.remove(), 200));
        grao.el.remove(); sombra.el.remove();
        // a casca voa em pedaços e os flocos saem em arco e quicam no chão
        const voam = [];
        const solta = (html, k, vida, forca) => {
          const el = U.el('div', { class: 'pc-intro-estouro', html }); el.style.left = '0'; el.style.top = '0'; cena.appendChild(el);
          const ang = -Math.PI / 2 + (Math.random() - .5) * 2.5, v = forca * (.55 + Math.random() * .6);
          voam.push({ el, k, vida, x: 800, y: CHAO - 60, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, rot: Math.random() * 360, vr: (Math.random() - .5) * 900 });
        };
        const CASCA = `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><path d="M-18 8 C -14 -14 6 -20 18 -10 L 8 -2 L 12 10 L -2 6 Z" fill="#FFC93C" stroke="${T}" stroke-width="5" stroke-linejoin="round"/></svg>`;
        for (let q = 0; q < 6; q++) solta(CASCA, .8, 1300, 1150);
        for (let q = 0; q < 13; q++) solta(FLOCO, .55 + Math.random() * .35, 2300 + Math.random() * 600, 1350);
        chuva(voam, CHAO + 4);
        // a Pipoca sai de dentro esticada para cima, cai, amassa e volta
        pip.el.style.opacity = 1;
        timers.push(setTimeout(() => som('pulo'), 40), setTimeout(() => som('flop'), 620));
        await corpo(pip, [
          { transform: 'translateY(0) scale(.2, .2)', easing: 'ease-out' },
          { transform: 'translateY(-70px) scale(.8, 1.26)', offset: .14, easing: sobe },
          { transform: 'translateY(-150px) scale(1, 1.04)', offset: .4, easing: desce },
          { transform: 'translateY(0) scale(.95, 1.08)', offset: .66, easing: 'ease-out' },
          { transform: 'translateY(0) scale(1.16, .82)', offset: .75, easing: 'ease-out' },                // amassa
          { transform: 'translateY(0) scale(.96, 1.05)', offset: .88, easing: 'ease-in-out' },
          { transform: 'translateY(0) scale(1, 1)' }], 920);
        pip.frente.pose('feliz');
        dizer('Esta é a Pipoca!');
        await espera(700);
        pip.frente.pose('acena');
        await espera(2300);
        pip.frente.pose('feliz');
        som('pulo');
        await pip.giro.voltinha(820);
        pip.frente.pular(26);
        await espera(1100);
      }
      /** 2. a Mamãe e o Papai chegam ANDANDO, abraçam de verdade e acenam (no mesmo palco: a 1 emenda na 2) */
      async function cenaFamilia() {
        if (!pip) { await novaCena(palcoClaro()); pip = gente('pipoca', 800, CHAO, 410).z(3); } else cenaK++;
        const p = pip, mae = gente('canjica', -280, CHAO + 4, 636).z(2), papai = gente('pacoca', 1880, CHAO + 4, 636).z(2);
        mae.giro.angulo(90); papai.giro.angulo(-90);
        const deFrente = a => Math.abs(a.giro.olha()) < 1;
        aoToque = q => { const quem = q.x < 640 ? mae : q.x > 960 ? papai : p; if (deFrente(quem)) { quem.frente.pular(26); som('pulo'); } };
        // a Pipoca ouve passos: olha para um lado e para o outro
        p.frente.pose('normal');
        p.giro.cabeca(-55); await espera(520);
        p.giro.cabeca(55); await espera(560);
        dizer('Ela mora com a Mamãe e o Papai.');
        const chegam = Promise.all([mae.caminhar(500), papai.caminhar(1100)]);
        p.giro.cabeca(-50); await espera(650);
        p.giro.cabeca(0); await espera(420);
        p.frente.pose('feliz'); p.frente.pular(34); som('pulo');
        await espera(650);
        p.frente.pular(22);
        await chegam;
        // viram de frente, um depois do outro, e a Pipoca pula de alegria
        mae.giro.virar(0, 560); await espera(140); await papai.giro.virar(0, 560);
        p.frente.pular(30); som('pulo');
        await espera(480);
        // o abraço ENCOSTA: os dois se abaixam e chegam junto, os braços dão a volta, as cabeças se juntam
        mae.frente.pose('abracaD'); papai.frente.pose('abracaE'); p.frente.pose('carinho');
        const chega = 'cubic-bezier(.3, 1.3, .5, 1)';
        mae.mover(606, null, 420, undefined, chega); await papai.mover(994, null, 420, undefined, chega);
        som('acerto');
        // apertam (amassa de leve) e balançam juntos
        const aperta = (a, lado) => U.animar(a.dentro, [{ transform: 'none' }, { transform: `translateX(${lado * 10}px) scale(.97, 1.02)`, offset: .14, easing: 'ease-out' }, { transform: `translateX(${lado * 4}px) rotate(${lado * -1.6}deg)`, offset: .4, easing: 'ease-in-out' },
          { transform: `translateX(${lado * 4}px) rotate(${lado * 1.6}deg)`, offset: .7, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1900, fill: 'forwards' });
        aperta(mae, 1); aperta(papai, -1);
        U.animar(p.dentro, [{ transform: 'none' }, { transform: 'scale(.93, 1.05)', offset: .14, easing: 'ease-out' }, { transform: 'scale(.95, 1.03) rotate(-2deg)', offset: .4, easing: 'ease-in-out' },
          { transform: 'scale(.95, 1.03) rotate(2deg)', offset: .7, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1900, fill: 'forwards' });
        await espera(1950);
        // soltam: cada um volta para o seu lugar; a Mamãe e o Papai se ajeitam
        mae.frente.pose('solta'); papai.frente.pose('solta'); p.frente.pose('feliz');
        mae.mover(470, null, 460, undefined, 'ease-in-out'); await papai.mover(1130, null, 460, undefined, 'ease-in-out');
        mae.frente.momento('feliz', 800); papai.frente.momento('pensa', 800);
        await espera(900);
        // acenam os três; as plaquinhas dos nomes caem de cima e quicam
        mae.frente.pose('acena'); papai.frente.pose('acena'); p.frente.pose('acena');
        [['Mamãe Canjica', 470], ['Papai Paçoca', 1130]].forEach(([nome, x], q) => {
          const n = U.el('div', { class: 'pc-intro-nome ve', text: nome }); n.style.left = x + 'px'; n.style.top = (CHAO + 40) + 'px'; n.style.transition = 'none'; n.style.opacity = 0; cena.appendChild(n);
          timers.push(setTimeout(() => { n.style.opacity = 1; som('flop');
            U.animar(n, [{ transform: 'translateX(-50%) translateY(-900px)', easing: desce }, { transform: 'translateX(-50%) translateY(0) scale(1.12, .8)', offset: .5, easing: sobe }, { transform: 'translateX(-50%) translateY(-46px)', offset: .68, easing: desce },
              { transform: 'translateX(-50%) translateY(0) scale(1.06, .92)', offset: .86, easing: 'ease-out' }, { transform: 'translateX(-50%) translateY(0)' }], { duration: 760, fill: 'forwards' }); }, 150 + q * 260));
        });
        const sobe = 'cubic-bezier(.2, .6, .4, 1)', desce = 'cubic-bezier(.6, 0, .9, .5)';
        await espera(3600);
        pip = null;
      }
      /** 3. o apartamento antigo: a Mamãe fecha uma caixa com fita; o Papai entra ANDANDO com três caixas nos braços (a
       *  pilha é um pêndulo de três partes), tropeça no rolo de fita e corre para ficar embaixo dela; a caixa do meio
       *  treme, as abas abrem e a Pipoca pula de dentro; depois saem os três */
      async function cenaMudanca() {
        { const abre = await passaCaixa(); await novaCena(apartamento(), true); abre(); }
        const minha = cena;
        const svgCaixa = cor => `<svg viewBox="-130 -230 260 260" xmlns="${NS}" style="overflow:visible">${caixa(cor)}</svg>`;
        dizer('Hoje é dia de mudança!');
        // ---- a Mamãe e a caixa que ela fecha com fita
        const mae = gente('canjica', 380, CHAO + 4, 636).z(2);
        coisa(svgCaixa('#FFC93C'), 260, 260, 230 / 260, 600, CHAO + 44).z(3);
        const fita = U.el('div'); fita.style.cssText = `position:absolute;left:508px;top:${CHAO + 44 - 150}px;width:184px;height:20px;background:#F7E7BD;border:4px solid ${T};border-radius:6px;z-index:4;transform-origin:0 50%;transform:scaleX(0)`;
        cena.appendChild(fita);
        // ---- a caixa do meio (com abas que abrem) e a Pipoca escondida dentro (só aparece o que passa da boca da caixa)
        const BX = 830, BY = CHAO + 34;
        const janela = U.el('div'); janela.style.cssText = `position:absolute;left:0;top:0;width:1600px;height:${BY - 30}px;overflow:hidden;z-index:2;pointer-events:none`;
        cena.appendChild(janela);
        const p = gente('pipoca', BX, BY + 330, 330);
        janela.appendChild(p.el);
        const cx = coisa(`<svg viewBox="-150 -260 300 290" xmlns="${NS}" style="overflow:visible"><rect x="-112" y="-150" width="224" height="150" rx="8" fill="#B48BE0" stroke="${T}" stroke-width="6"/>` +
          `<rect x="-112" y="-150" width="224" height="26" fill="#9A6FD0" opacity=".5"/><path d="M-30 -84 h 60 M-30 -62 h 38" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>` +
          `<g class="aba" style="transform-origin:-112px -150px;transition:transform .32s cubic-bezier(.3,1.7,.5,1)"><rect x="-112" y="-164" width="114" height="18" rx="6" fill="#CDA9F0" stroke="${T}" stroke-width="6"/></g>` +
          `<g class="aba" style="transform-origin:112px -150px;transition:transform .32s cubic-bezier(.3,1.7,.5,1)"><rect x="-2" y="-164" width="114" height="18" rx="6" fill="#CDA9F0" stroke="${T}" stroke-width="6"/></g></svg>`, 300, 290, 260 / 290, BX, BY).z(3);
        const abas = cx.dentro.querySelectorAll('.aba');
        // ---- o rolo de fita esquecido no chão
        const rolo = coisa(`<svg viewBox="-30 -30 60 60" xmlns="${NS}"><circle r="24" fill="#F7E7BD" stroke="${T}" stroke-width="6"/><circle r="9" fill="#D9B98A" stroke="${T}" stroke-width="5"/><path d="M0 -24 V -9" stroke="${T}" stroke-width="3"/></svg>`, 60, 60, .96, 1385, CHAO + 84).z(5);
        // ---- o Papai, de lado, com as três caixas apoiadas nas MÃOS
        const papai = gente('pacoca', 1900, CHAO + 70, 636).z(6), W = papai.giro.andante, K = 636 / 420;
        papai.giro.angulo(-90); W.carregar(true);
        const pilha = U.el('div'); pilha.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:7;pointer-events:none';
        cena.appendChild(pilha);
        const andares = [];
        [['#FFC93C', .96], ['#FF7A6B', .88], ['#2EC4B6', .8]].forEach(([cor, k], q) => {
          const d = U.el('div', { html: svgCaixa(cor) }); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
          const g = d.firstChild; g.style.cssText = `position:absolute;overflow:visible;width:${260 * k}px;height:${260 * k}px;left:${-130 * k}px;top:${-230 * k}px`;
          (q ? andares[q - 1].d : pilha).appendChild(d); andares.push({ d, sobe: q ? 134 * [.96, .88][q - 1] : 0, a: 0, v: 0 });
        });
        // a pilha: cada caixa é uma mola presa na de baixo (atrasa, passa do ponto e volta); o que empurra é o Papai
        // acelerar ou frear, mais o balanço de cada passo
        let xAnt = papai.x, vAnt = 0, acS = 0, fase = 0, tAnt = performance.now();
        (async () => {
          for (;;) {
            const t = await quadro(), dt = lim((t - tAnt) / 1000, .004, .04); tAnt = t;
            if (cena !== minha) return;
            const vx = (papai.x - xAnt) / dt; xAnt = papai.x;
            acS += ((vx - vAnt) / dt - acS) * Math.min(1, dt * 7); vAnt = vx;
            fase += Math.abs(vx) * dt / 62;
            const alvo = lim(-acS * .012, -13, 13) + (Math.abs(vx) > 25 ? 2.2 * Math.sin(fase) : 0);
            andares.forEach((c, q) => {
              const quer = q ? andares[q - 1].a * 1.35 : alvo;
              c.v += ((quer - c.a) * 74 - c.v * 5.4) * dt; c.a = lim(c.a + c.v * dt, -24, 24);
              c.d.style.transform = `translate(0, ${-c.sobe}px) rotate(${n1(c.a - (q ? andares[q - 1].a : 0))}deg)`;
            });
            const m = W.maos(), dir = W.direcao();
            pilha.style.transform = `translate(${n1(papai.x + dir * (m[0] - 150) * K)}px, ${n1(papai.y - (402 - m[1]) * K)}px)`;
          }
        })().catch(() => {});
        aoToque = () => { andares[2].v += 150 * (Math.random() < .5 ? -1 : 1); som('rangido'); };
        // ---- 0,0 s: a Mamãe puxa a fita, alisa e aprova
        mae.frente.pose('aponta');
        await espera(350);
        som('rangido');
        U.animar(fita, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 520, easing: 'cubic-bezier(.3, 0, .3, 1)', fill: 'forwards' });
        // ---- 1,2 s: o Papai entra com a pilha
        W.velocidade(1);
        await espera(700);
        mae.frente.pose('joia');
        while (papai.x > 1425) await quadro();
        // ---- o tropeço no rolo: a pilha vai para a frente, ele corre três passinhos para ficar embaixo dela
        som('flop');
        andares.forEach((c, q) => { c.v -= 150 + 70 * q; });
        U.animar(rolo.dentro, [{ transform: 'none' }, { transform: 'translate(-150px, -70px) rotate(-300deg)', offset: .25, easing: 'cubic-bezier(.6, 0, .9, .5)' }, { transform: 'translate(-300px, 0) rotate(-620deg)', offset: .5, easing: 'ease-out' },
          { transform: 'translate(-560px, 0) rotate(-1300deg)' }], { duration: 1500, easing: 'cubic-bezier(.2, .6, .4, 1)', fill: 'forwards' });
        mae.frente.pose('surpresa');
        W.boca('abre');
        W.velocidade(1.8);
        await espera(430);
        W.velocidade(0);
        while (!W.parado()) await quadro();
        await espera(700);
        W.boca('sorri'); mae.frente.pose('feliz');
        await espera(900);
        // ---- a caixa do meio treme; as abas abrem uma de cada vez; a Pipoca pula de dentro
        mae.frente.pose('solta');
        U.animar(cx.dentro, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(q => ({ transform: q === 8 ? 'none' : `translateX(${q % 2 ? 7 : -7}px) rotate(${q % 2 ? 1.6 : -1.6}deg)` })), { duration: 640, fill: 'forwards' });
        som('tique', 1);
        await espera(700);
        abas[0].style.transform = 'rotate(-128deg)'; som('tique', 3);
        await espera(240);
        abas[1].style.transform = 'rotate(128deg)'; som('tique', 4);
        await espera(260);
        p.frente.pose('feliz'); som('pulo');
        await p.mover(BX, BY - 16, 340, undefined, 'cubic-bezier(.3, 1.6, .5, 1)');
        // papel picado e o susto: a caixa de cima do Papai escorrega e volta
        const papeis = [];
        ['#FF7A6B', '#FFC93C', '#2EC4B6', '#FF8FC2', '#4DA3FF', '#7CCB5E'].forEach((cor, q) => { for (let r = 0; r < 3; r++) {
          const el = U.el('div', { class: 'pc-intro-estouro', html: `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><rect x="-13" y="-7" width="26" height="14" rx="5" fill="${cor}"/></svg>` }); el.style.left = '0'; el.style.top = '0'; cena.appendChild(el);
          const ang = -Math.PI / 2 + (Math.random() - .5) * 1.7, v = 650 + Math.random() * 600;
          papeis.push({ el, k: .9, vida: 1500 + Math.random() * 500, x: BX, y: BY - 190, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, rot: q * 40, vr: (Math.random() - .5) * 900 });
        } });
        chuva(papeis, CHAO + 60);
        andares[2].v += 210; andares[1].v -= 60; W.boca('abre');
        mae.frente.pose('palmas');
        dizer('Tchau, apartamento! Vamos para a casa nova.');
        await espera(900);
        W.boca('sorri'); p.frente.pose('acena');
        await espera(900);
        mae.frente.pose('acena');
        await espera(1900);
        // ---- saem: o Papai na frente com a pilha, a Pipoca pula da caixa e vai atrás, a Mamãe por último
        mae.frente.pose('solta'); p.frente.pose('feliz');
        W.velocidade(1.6);
        await espera(700);
        cena.appendChild(p.el); p.z(5);
        som('pulo');
        U.animar(p.dentro, [{ transform: 'translateY(0) scale(.94, 1.08)', easing: 'cubic-bezier(.2, .6, .4, 1)' }, { transform: 'translateY(-210px) scale(1, 1)', offset: .5, easing: 'cubic-bezier(.6, 0, .9, .5)' },
          { transform: 'translateY(0) scale(.96, 1.06)', offset: .86, easing: 'ease-out' }, { transform: 'translateY(0) scale(1.14, .84)', offset: .93, easing: 'ease-out' }, { transform: 'translateY(0) scale(1, 1)' }], { duration: 640, fill: 'forwards' });
        await p.mover(BX - 190, CHAO + 64, 550);
        som('flop');
        await espera(160);
        const saem = Promise.all([p.caminhar(-260, 1.25), espera(500).then(() => mae.caminhar(-300, 1.1))]);
        await Promise.race([saem.then(async () => { while (papai.x > -260) await quadro(); }), espera(7000)]);
      }
      // ---------------------------------------------------------------- os veículos vivos
      const n2 = v => Math.round(v * 100) / 100, lim = (v, a, b) => Math.max(a, Math.min(b, v));
      /** um veículo de lado, virado para a esquerda: a carroceria fica em MOLAS (afunda, empina, treme com o motor) e as
       *  rodas giram na velocidade do chão. vb = o viewBox do desenho; rodas = [[x, y]...] no desenho (a 1ª é a da frente).
       *  passo(dt, v, ac): v = a velocidade para a esquerda (px/s), ac = a aceleração; lomba(q): a roda q passou na lombada */
      function veiculo(corpoSvg, vb, rodas, rodaSvg, rr, larg, x, y) {
        const [mx, my, w, h] = vb, alt = larg * h / w, k = larg / w;
        const a = coisa('', larg, alt, -my / h, x, y);
        const corpo = U.el('div', { html: `<svg viewBox="${vb.join(' ')}" xmlns="${NS}" style="overflow:visible">${corpoSvg}</svg>` });
        corpo.style.cssText = 'position:absolute;inset:0;transform-origin:50% 86%';
        a.dentro.appendChild(corpo);
        const rs = rodas.map(([rx, ry]) => {
          const d = U.el('div', { html: `<svg viewBox="${-rr} ${-rr} ${2 * rr} ${2 * rr}" xmlns="${NS}">${rodaSvg}</svg>` });
          d.style.cssText = `position:absolute;left:${(rx - mx) * k}px;top:${(ry - my) * k}px;width:${2 * rr * k}px;height:${2 * rr * k}px;margin:${-rr * k}px 0 0 ${-rr * k}px`;
          a.dentro.appendChild(d); return { d, sobe: 0, x: rx * k };
        });
        const st = { y: 0, vy: 0, p: 0, vp: 0, rot: 0, motor: true, t: 0 };
        a.corpo = corpo; a.st = st; a.rodas = rs;
        a.passo = (dt, v, ac) => {
          st.t += dt; st.rot -= v * dt / (rr * k) * 57.3;
          const alvoP = lim(ac * .007, -5, 5);                   // acelerando a frente levanta; freando, afunda
          st.vp += ((alvoP - st.p) * 60 - st.vp * 4.6) * dt; st.p += st.vp * dt;
          st.vy += (-st.y * 110 - st.vy * 7) * dt; st.y += st.vy * dt;
          const treme = st.motor ? Math.sin(st.t * 46) * .8 : 0;
          corpo.style.transform = `translateY(${n1(st.y + treme)}px) rotate(${n2(st.p)}deg)`;
          rs.forEach(r => { r.sobe += -r.sobe * Math.min(1, dt * 12); r.d.style.transform = `translateY(${n1(-r.sobe)}px) rotate(${n1(st.rot)}deg)`; });
        };
        a.lomba = q => { rs[q].sobe = 18; st.vy -= 170; st.vp += (q === 0 ? 1 : -1) * 48; som('tambor'); };
        return a;
      }
      const carroVivo = (larg, x, y) => { const C = window.CASA; return veiculo(C && C.carro ? C.carro(true) : '', [-380, -460, 760, 480], [[-200, -66], [200, -66]], C && C.roda ? C.roda() : '', 76, larg, x, y); };

      /** 4. a viagem: a estrada corre em camadas na velocidade do carro; passam pela escola nova (o carro diminui, a Capi
       *  acena da porta, a Pipoca acena do vidro) e por uma lombada; no fim o carro acelera e sai */
      async function cenaViagem() {
        { const abre = await passaCaixa(); await novaCena(estrada(), true); abre(); }
        const minha = cena;
        // as camadas: nuvens (quase paradas), morros de longe, árvores, a cerca de perto e as faixas da pista
        const camada = (html, fator, z) => { const el = U.el('div', { class: 'pc-intro-camada', html }); if (z) el.style.zIndex = z; cena.appendChild(el); return [el, fator]; };
        const larga = dentro => `<svg xmlns="${NS}" viewBox="0 0 2400 900" width="2400" height="900">${dentro}</svg>`;
        const camadas = [
          camada(larga([0, 800, 1600].map(x => `<ellipse cx="${x + 180}" cy="110" rx="96" ry="26" fill="#fff"/><ellipse cx="${x + 560}" cy="250" rx="70" ry="20" fill="#fff" opacity=".85"/>`).join('')), .04),
          camada(faixa(true), .14), camada(faixa(false), .42)];
        cena.insertAdjacentHTML('beforeend', asfalto());
        camadas.push(camada(larga(Array.from({ length: 12 }, (_, q) => `<rect x="${q * 200 + 90}" y="676" width="16" height="50" rx="5" fill="#C9A274" stroke="${T}" stroke-width="4"/>`).join('') + `<path d="M0 694 H 2400" stroke="#C9A274" stroke-width="8"/>`), 1, 1),
          camada(larga(Array.from({ length: 12 }, (_, q) => `<rect x="${q * 200 + 30}" y="800" width="110" height="12" rx="6" fill="#fff"/>`).join('')), 1, 1));
        // a escola, com a Capi na porta
        const esc = coisa(`<svg viewBox="-240 -390 480 400" xmlns="${NS}">${escola()}</svg>`, 480, 400, 390 / 400, -600, 724).z(1);
        if (PC.boneco && PC.boneco.criar) { const c = U.el('div'); c.style.cssText = 'position:absolute;left:61%;top:60%;width:25%;height:39%'; esc.dentro.appendChild(c); try { vivos.push(PC.boneco.criar('capi', c, { pose: 'acena' })); } catch (e) { /* sem a Capi */ } }
        const lom = coisa(`<svg viewBox="-70 -30 140 34" xmlns="${NS}"><path d="M-64 0 Q 0 -44 64 0 Z" fill="#FFC93C" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M-22 -16 l -8 14 M10 -19 l -8 17 M38 -10 l -6 9" stroke="${T}" stroke-width="5" stroke-linecap="round"/></svg>`, 140, 34, .9, -600, 852).z(2);
        const carro = carroVivo(418, 560, 850).z(3);
        const cam = veiculo(caminhao(true), [-360, -420, 720, 440], [[-196, -56], [150, -56], [236, -56]], RODA_CAM, 60, 520, 1180, 850).z(3);
        // a Pipoca na janela de trás e o Papai dirigindo (vão junto com a carroceria)
        const jan = (html, l, t, w, h, estilo) => { const d = U.el('div', { html }); Object.assign(d.style, { position: 'absolute', left: l + '%', top: t + '%', width: w + '%', height: h + '%', overflow: 'hidden', borderRadius: '10px' }); d.firstChild.setAttribute('style', estilo); carro.corpo.appendChild(d); return d; };
        const ESTILO_PIP = 'position:absolute;left:-28%;top:-22%;width:150%;height:auto';
        const janPip = jan(PC.pipoca.svg('feliz'), 53.5, 26.5, 22, 22, ESTILO_PIP);
        const pipNoVidro = pose => { janPip.innerHTML = PC.pipoca.svg(pose); janPip.firstChild.setAttribute('style', ESTILO_PIP); };
        jan(PC.pais.perfil('pacoca'), 31, 26.5, 15.5, 22, 'position:absolute;left:-150%;top:-58%;width:400%;height:auto;transform:scaleX(-1)');
        aoToque = () => { som('buzina'); carro.st.vy -= 190; };
        // a fumacinha do escapamento
        timers.push(setInterval(() => {
          if (cena !== minha || acabou) return;
          const f = U.el('div', { class: 'pc-intro-estouro', html: `<svg viewBox="-30 -30 60 60" xmlns="${NS}"><circle r="16" fill="#fff" opacity=".85"/></svg>` });
          f.style.left = (carro.x + 200) + 'px'; f.style.top = '806px'; f.style.zIndex = 2; cena.appendChild(f);
          U.animar(f, [{ transform: 'scale(.3)', opacity: .9 }, { transform: 'translate(150px, -30px) scale(1.3)', opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
          timers.push(setTimeout(() => f.remove(), 720));
        }, 280));
        // o mundo anda: tudo vem da velocidade do carro
        let v = 520, alvoV = 520, dist = 0, tAnt = performance.now();
        const mundo = [];
        (async () => {
          for (;;) {
            const t = await quadro(), dt = lim((t - tAnt) / 1000, .004, .04); tAnt = t;
            if (cena !== minha) return;
            const dv = lim(alvoV - v, -330 * dt, 330 * dt); v += dv; dist += v * dt;
            camadas.forEach(([el, f]) => { el.style.transform = `translateX(${n1((dist * f) % 800 - 800)}px)`; });
            mundo.forEach(m => {
              const antes = m.a.x; m.a.poe(m.x0 + dist - m.d0);
              if (m.lomba) [carro, cam].forEach(vei => vei.rodas.forEach((r, q) => { const xr = vei.x + r.x; if (antes < xr && m.a.x >= xr) vei.lomba(q); }));
            });
            carro.passo(dt, v, dv / dt); cam.passo(dt, v, dv / dt * .7);
          }
        })().catch(() => {});
        dizer('Lá vai a família, com o caminhão da mudança atrás!');
        await espera(2600);
        // a escola vem vindo: o carro diminui a marcha para olhar
        mundo.push({ a: esc, x0: -420, d0: dist });
        alvoV = 230;
        await espera(1300);
        dizer('Olha a escola nova da Pipoca!');
        som('buzina'); carro.st.vy -= 130;
        pipNoVidro('acena');
        await espera(4300);
        alvoV = 580;
        await espera(1500);
        pipNoVidro('feliz');
        // a lombada: as rodas da frente sobem, depois as de trás; o caminhão vem em seguida
        mundo.push({ a: lom, x0: -150, d0: dist, lomba: true });
        await espera(3300);
        // o carro acelera e sai pela esquerda; o caminhão vai atrás
        alvoV = 760;
        carro.mover(-420, null, 1500, undefined, 'cubic-bezier(.5, 0, .9, .5)');
        await espera(350);
        await cam.mover(-560, null, 1700, undefined, 'cubic-bezier(.5, 0, .9, .5)');
      }
      /** 5. a casa nova: o carro entra e FREIA, todos descem; a Pipoca corre na frente; o Papai acha a chave, abre a porta
       *  devagar, a Pipoca entra correndo, os pais entram e a câmera vai junto */
      async function cenaCasa() {
        const AB = PC.abertura;
        const [tras, frente] = AB ? AB.fachada() : ['', ''];
        await novaCena('');
        const minha = cena;
        const P = AB ? AB.PORTA : { x: 372, y: 446, l: 168, a: 246 };
        cena.style.transformOrigin = `${P.x + P.l / 2}px ${P.y + P.a * .55}px`;
        cena.insertAdjacentHTML('beforeend', `<div class="pc-intro-camada">${tras}</div><div class="pc-intro-camada">${frente}</div>`);
        // a luz de dentro, que sai pelo chão quando a porta abre
        const luz = U.el('div', { html: `<svg viewBox="0 0 300 120" xmlns="${NS}" style="width:100%;height:100%"><path d="M66 0 H 234 L 300 120 H 0 Z" fill="#FFF3C4" opacity=".75"/></svg>` });
        luz.style.cssText = `position:absolute;left:${P.x + P.l / 2 - 150}px;top:${P.y + P.a - 4}px;width:300px;height:120px;z-index:1;opacity:0;transition:opacity 1s ease;pointer-events:none`;
        cena.appendChild(luz);
        const porta = U.el('div', { class: 'pc-intro-porta', html: AB ? AB.folhaDaPorta() : '' });
        Object.assign(porta.style, { left: P.x + 'px', top: P.y + 'px', width: P.l + 'px', height: P.a + 'px' });
        cena.appendChild(porta);
        aoToque = q => { if (Math.abs(q.x - (P.x + P.l / 2)) < 140 && q.y > P.y - 40 && q.y < P.y + P.a + 40) { som('tambor'); porta.animate([{ translate: '0 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 160 }); } else som('piu'); };
        const BASE = P.y + P.a + 58, MEIO = P.x + P.l / 2;             // onde eles pisam, e o meio da porta
        // ---- o carro entra e freia: a frente afunda, volta e balança; o motor desliga
        const carro = carroVivo(470, 2050, 856).z(5);
        dizer('Chegamos! Esta é a casa nova.');
        som('buzina');
        { let vc = 940, tAnt = performance.now(); const ac = -(940 * 940) / (2 * 650);
          while (vc > 0) { const t = await quadro(), dt = lim((t - tAnt) / 1000, .004, .04); tAnt = t; vc = Math.max(0, vc + ac * dt); carro.poe(carro.x - vc * dt); carro.passo(dt, vc, vc > 0 ? ac : 0); } }
        let tA = performance.now();
        (async () => { for (;;) { const t = await quadro(), dt = lim((t - tA) / 1000, .004, .04); tA = t; if (cena !== minha) return; carro.passo(dt, 0, 0); } })().catch(() => {});
        await espera(650);
        carro.st.motor = false;
        await espera(350);
        // ---- descem: a Pipoca pula para fora primeiro; o Papai e a Mamãe aparecem por cima do carro e dão a volta
        const p = gente('pipoca', carro.x - 150, BASE + 34, 232).z(6);
        som('portaCarro'); carro.st.vy += 70;
        p.frente.pose('feliz'); som('pulo');
        U.animar(p.dentro, [{ transform: 'translateY(0) scale(.5, .5)', easing: 'cubic-bezier(.2, .6, .4, 1)' }, { transform: 'translateY(-150px) scale(1, 1.05)', offset: .45, easing: 'cubic-bezier(.6, 0, .9, .5)' },
          { transform: 'translateY(0) scale(.96, 1.06)', offset: .84, easing: 'ease-out' }, { transform: 'translateY(0) scale(1.15, .84)', offset: .92, easing: 'ease-out' }, { transform: 'translateY(0) scale(1, 1)' }], { duration: 620, fill: 'forwards' });
        await p.mover(carro.x - 470, BASE + 34, 520);
        som('flop');
        const papai = gente('pacoca', carro.x - 120, BASE + 8, 360).z(4), mae = gente('canjica', carro.x + 40, BASE + 16, 360).z(4);
        [papai, mae].forEach((a, q) => { a.giro.angulo(-90); a.el.style.opacity = 0; timers.push(setTimeout(() => { a.el.style.opacity = 1; som('portaCarro'); carro.st.vy += 60;
          U.animar(a.dentro, [{ transform: 'translateY(70px)' }, { transform: 'translateY(-8px)', offset: .7 }, { transform: 'translateY(0)' }], { duration: 380, easing: 'ease-out', fill: 'forwards' }); }, 150 + q * 420)); });
        await espera(1000);
        p.frente.pular(26);
        await Promise.all([papai.caminhar(carro.x - 360), espera(300).then(() => mae.caminhar(carro.x - 245))]);
        await Promise.all([papai.giro.virar(0, 520), mae.giro.virar(0, 520)]);
        papai.frente.pose('feliz'); mae.frente.pose('aponta');
        await espera(1300);
        // ---- a Pipoca corre na frente; os pais andam atrás
        papai.frente.pose('solta'); mae.frente.pose('solta');
        const chegam = Promise.all([p.caminhar(MEIO + 260, 1.7), espera(450).then(() => papai.caminhar(MEIO + 120)), espera(800).then(() => mae.caminhar(MEIO + 400))]);
        await chegam;
        p.giro.virar(0, 420);
        // ---- o Papai procura a chave, acha, mostra, põe na fechadura e gira
        await papai.giro.virar(0, 480);
        papai.frente.pose('pensa');
        await espera(900);
        const chave = coisa(`<svg viewBox="-30 -30 60 60" xmlns="${NS}"><g stroke="${T}" stroke-width="5" stroke-linejoin="round" fill="#FFC93C"><circle cx="-10" cy="0" r="13"/><path d="M2 -5 H 26 V 5 H 20 V 12 H 13 V 5 H 2 Z"/></g><circle cx="-12" cy="0" r="4.5" fill="#fff" stroke="${T}" stroke-width="3"/></svg>`, 64, 64, .5, papai.x, BASE - 300).z(7);
        papai.frente.pose('joia'); som('acerto');
        U.animar(chave.dentro, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.3) rotate(10deg)', offset: .6 }, { transform: 'scale(1) rotate(0)' }], { duration: 380, fill: 'forwards' });
        p.frente.pular(24);
        await espera(1000);
        papai.frente.pose('solta');
        papai.giro.virar(-90, 480);
        await chave.mover(P.x + P.l - 24, P.y + P.a * .54, 520, undefined, 'cubic-bezier(.4, 0, .3, 1)');
        som('tique', 3);
        await corpo(chave, [{ transform: 'rotate(0)' }, { transform: 'rotate(90deg)' }], 260);
        som('tique', 5);
        await espera(200);
        chave.el.remove();
        // ---- a porta abre devagar, com rangido; a luz de dentro sai pelo chão
        porta.classList.add('aberta'); luz.style.opacity = 1; som('rangido');
        dizer('Vamos entrar?');
        await espera(1250);
        // ---- a Pipoca espia e entra correndo; os pais se olham, sorriem e entram
        const entra = async (a, ms) => { a.el.style.transition = 'none'; U.animar(a.el, [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); await corpo(a, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-34px) scale(.8)' }], ms); };
        p.frente.pular(22); som('pulo');
        await espera(450);
        await p.caminhar(MEIO + 6, 1.7);
        await p.giro.virar(180, 300);
        await entra(p, 360);
        papai.giro.cabeca(papai.giro.olha() + 150); mae.giro.virar(-90, 400);
        await espera(600);
        await papai.caminhar(MEIO + 14, .9);
        await papai.giro.virar(180, 380);
        entra(papai, 520);
        await mae.caminhar(MEIO + 40);
        await mae.giro.virar(180, 380);
        entra(mae, 520);
        await espera(260);
        // ---- a câmera avança para a porta e emenda na casa
        frase.classList.remove('ve');
        cena.classList.add('entra');
        await espera(1220);
      }

      /** acabou (ou foi pulada): marca como vista e começa o jogo, na casa nova */
      function terminar() {
        if (acabou) return;
        acabou = true;
        PC.dados.extra('introVista', true);
        timers.forEach(t => { clearTimeout(t); clearInterval(t); });
        PC.telas.ir('livre', { lugar: 'casa' });
      }
      (async () => {
        try { const todas = [cenaPipoca, cenaFamilia, cenaMudanca, cenaViagem, cenaCasa], de = Math.max(1, (params && +params.cena) || +(/[#&]cena=(\d)/.exec(location.hash) || [])[1] || 1);      // params.cena: começa nela (testes)
          for (let q = de - 1; q < todas.length; q++) await todas[q](); } catch (e) { if (e.message !== 'fim') console.error(e); }
        if (vivo) terminar();
      })();

      if (PC.debug) PC.debug.intro = { cena: () => cenaK, frase: () => (frase.classList.contains('ve') ? frase.textContent : ''), terminar, acabou: () => acabou };
      return {
        voltar() { terminar(); return true; },
        destruir() {
          vivo = false;
          timers.forEach(t => { clearTimeout(t); clearInterval(t); });
          clearTimeout(timerPular);
          vivos.forEach(b => { try { b.destruir(); } catch (e) { /* ok */ } });
          if (PC.debug) PC.debug.intro = null;
        },
      };
    },
  });
})();
