/* Mundo da Pipoca — minijogo de COZINHAR: a TELA (COZINHAR.md). Junta a arte (arte.js, arte-telas.js, ingredientes*.js),
   o mundo (mundo.js: física e calor) e os efeitos (efeitos.js), recebe os dedos e toca os sons.
   A cozinha tem TRÊS TELAS (COZINHAR.md, seção 14), e a criança passa de uma para a outra pelas setas (ou pelas bolinhas):
     PREPARO  a geladeira, a tábua grande e a faca, o liquidificador, a tigela, o sal e a pimenta, e a BANDEJA: o que
              fica nela aparece no fogão
     FOGÃO    as duas bocas, o forno, o prato, os utensílios e, embaixo, a GAVETA DE TÁBUA com o que veio da bandeja:
              puxar um item traz uma tabuinha, que se despeja na panela ou no forno
     MESA     o prato grande na frente da Pipoca, o copo de suco e a sineta
   O mundo é um só e não para: o fogo continua aceso enquanto a criança está no preparo (a seta do fogão solta fumaça
   quando tem coisa passando do ponto).
   Como é desenhada (para aguentar celular fraco):
     - o que nunca se mexe em cada tela vira UMA imagem de fundo (são três, trocadas na hora);
     - tudo o que se mexe (chamas, panelas, comida, utensílios, fumaça) é pintado numa tela de pintura (canvas) por cima,
       a partir de desenhos prontos (cada SVG vira uma figurinha uma vez só, ao abrir, já no tamanho e no giro em que
       fica parado: assim é copiado ponto a ponto, sem reamostrar);
     - a Pipoca (o boneco vivo de sempre) só aparece na MESA, grande, atrás da toalha.
   Os dedos são cuidados aqui mesmo (não por PC.arrastar), para valerem dois ao mesmo tempo: um segura a frigideira
   e o outro mexe a colher.
   Abre com PC.telas.ir('cozinhar', { de: 'casa' }). Testes: PC.debug.cozinhar() (no fim do arquivo). */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util, COZ = PC.cozinhar, A = COZ.arte, K = COZ.TELAS, LP = K.preparo, LF = K.fogao, LM = K.mesa, NS = 'http://www.w3.org/2000/svg';
  const T = '#3A2A5A', hip = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const ORDEM = K.ordem, NOME = { preparo: 'Preparo', fogao: 'Fogão', mesa: 'Mesa' };
  /** quanto a tábua grande (preparo) e o prato da mesa são maiores que os desenhos deles */
  const KT = LP.tabua.k || 1, KP = LM.prato.k || 1, KL = LP.liquidificador.k || 1;
  /** onde fica a boca da Pipoca quando ela está na mesa (a comida e o canudo vão até lá) */
  const BOCA = { x: LM.pipoca.x + LM.pipoca.l * .54, y: LM.pipoca.y + LM.pipoca.l * 1.08 * .5 };

  const CSS = `
    .tela-cozinhar { background: #F6EBD9; }
    .pc-coz-cena { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; z-index: 0; }
    .pc-coz-cena.entra-d { animation: pc-coz-entra-d .22s ease-out; }
    .pc-coz-cena.entra-e { animation: pc-coz-entra-e .22s ease-out; }
    @keyframes pc-coz-entra-d { from { transform: translateX(80px); opacity: 0; } }
    @keyframes pc-coz-entra-e { from { transform: translateX(-80px); opacity: 0; } }
    .pc-coz-fundo, .pc-coz-frente, .pc-coz-tela { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; display: block; }
    .pc-coz-fundo, .pc-coz-frente { pointer-events: none; visibility: hidden; }
    .pc-coz-frente { z-index: 2; }
    .pc-coz-tela { touch-action: none; z-index: 3; }
    .pc-coz-pipoca { position: absolute; pointer-events: none; }
    .pc-coz-pipoca > div { width: 100%; }
    .pc-coz-pipoca svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .pc-coz-hud .botao-icone { position: absolute; left: 24px; top: 12px; }
    .pc-coz-hud .botao-icone.pc-coz-caderno-botao { left: auto; right: 24px; }
    /* as setas de passar de tela e as bolinhas de "onde estou" */
    .pc-coz-seta { position: absolute; width: 124px; height: 124px; margin: -62px 0 0 -62px; border: 0; padding: 0; background: none; border-radius: 50%;
      cursor: pointer; touch-action: manipulation; z-index: 6; -webkit-tap-highlight-color: transparent; }
    .pc-coz-seta svg { position: absolute; left: -38px; top: -68px; width: 200px; height: 210px; pointer-events: none; overflow: visible; }
    .pc-coz-seta .fum { display: none; }
    .pc-coz-seta.fumaca .fum { display: block; }
    .pc-coz-seta.fumaca .normal { display: none; }
    .pc-coz-seta.fumaca { animation: pc-coz-chama .55s ease-in-out infinite alternate; }
    @keyframes pc-coz-chama { to { transform: scale(1.13); } }
    .pc-coz-bolas { position: absolute; left: ${K.bolinhas.x - 93}px; top: ${K.bolinhas.y - 31}px; width: 186px; height: 62px; z-index: 6; }
    .pc-coz-bolas svg { width: 100%; height: 100%; display: block; overflow: visible; pointer-events: none; }
    .pc-coz-bolas button { position: absolute; top: 0; width: 62px; height: 62px; border: 0; padding: 0; background: none; border-radius: 50%; cursor: pointer;
      touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
    /* a plaquinha do alto: o pedido (SUA VEZ) e, depois de servir, o que a Pipoca achou */
    .pc-coz-placa { position: absolute; left: 430px; width: 740px; top: 12px; z-index: 5; display: flex; flex-direction: column; align-items: center;
      pointer-events: none; font-family: var(--fonte); color: var(--tinta); }
    .pc-coz-placa .cartao { pointer-events: auto; touch-action: manipulation; cursor: pointer; display: flex; align-items: center; gap: 14px; max-width: 740px;
      padding: 8px 16px 8px 10px; background: #FBF3FF; border: 5px solid var(--tinta); border-radius: 30px; box-shadow: 0 6px 0 var(--tinta);
      transition: transform .38s cubic-bezier(.3, 1.35, .5, 1); will-change: transform; }
    .pc-coz-placa.some .cartao { transform: translateY(-200px); }
    .pc-coz-placa.resultado .cartao { background: #FFF8E8; }
    .pc-coz-placa .figura { width: 76px; height: 76px; flex: none; border-radius: 50%; background: #fff; border: 4px solid var(--tinta); overflow: hidden; }
    .pc-coz-placa .figura svg { width: 100%; height: 100%; display: block; }
    .pc-coz-placa .tx { display: flex; flex-direction: column; line-height: 1.08; min-width: 0; }
    .pc-coz-placa .tag { font-size: 19px; font-weight: 700; letter-spacing: .07em; color: #8A55C8; }
    .pc-coz-placa.resultado .tag { color: #2E9E5B; }
    .pc-coz-placa .frase { font-size: 30px; font-weight: 700; }
    .pc-coz-placa .ajuda { flex: none; width: 46px; height: 46px; border-radius: 50%; background: #fff; border: 4px solid var(--tinta); display: grid; place-items: center;
      font-size: 30px; font-weight: 700; line-height: 1; }
    .pc-coz-placa.resultado .ajuda { display: none; }
    .pc-coz-placa .como { pointer-events: auto; margin-top: 12px; max-width: 760px; width: max-content; background: #fff; border: 4px dashed #CDB68E; border-radius: 22px; padding: 8px 20px;
      font-size: 24px; font-weight: 600; line-height: 1.2; display: none; }
    .pc-coz-placa .como b { color: #8A55C8; }
    .pc-coz-placa .como i { display: block; margin-top: 6px; font-size: 20px; font-style: normal; color: #8A7458; }
    .pc-coz-placa .como.aberta { display: block; }
    .pc-coz-placa .passos { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 12px; }
    .pc-coz-placa .passo { display: flex; align-items: center; gap: 6px; background: #FBF3FF; border: 3px solid #E1D2F2; border-radius: 22px; padding: 6px 12px 6px 8px; }
    .pc-coz-placa .passo .n { flex: none; width: 34px; height: 34px; border-radius: 50%; background: #8A55C8; color: #fff; font-size: 22px; font-weight: 700; display: grid; place-items: center; }
    .pc-coz-placa .passo .ic { flex: none; width: 66px; height: 66px; display: block; }
    .pc-coz-placa .passo .ic svg { width: 100%; height: 100%; display: block; }
    .pc-coz-placa .passo .mais { font-size: 30px; font-weight: 700; color: #8A7458; line-height: 1; }
    .pc-coz-placa .passo .seta { flex: none; width: 40px; height: 28px; display: block; }
    .pc-coz-placa .passo .seta svg { width: 100%; height: 100%; display: block; }
    .pc-coz-placa.some .como, .pc-coz-placa.resultado .como { display: none; }
    /* o caderno de receitas */
    .pc-coz-caderno { position: absolute; inset: 0; z-index: 20; background: rgba(58, 42, 90, .5); display: grid; place-items: center; font-family: var(--fonte); color: var(--tinta); }
    .pc-coz-caderno .livro { position: relative; width: 1320px; background: #FFF8E8; border: 6px solid var(--tinta); border-radius: 40px; box-shadow: 0 10px 0 var(--tinta); padding: 22px 34px 30px; }
    .pc-coz-caderno h2 { margin: 0 0 14px; font-size: 44px; font-weight: 700; }
    .pc-coz-caderno .conta { position: absolute; right: 150px; top: 34px; font-size: 30px; font-weight: 600; color: #8A7458; }
    .pc-coz-caderno .grade { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px 14px; }
    .pc-coz-caderno .rec { text-align: center; font-size: 21px; font-weight: 600; line-height: 1.1; }
    .pc-coz-caderno .rec .prato { width: 168px; height: 168px; margin: 0 auto 6px; border-radius: 50%; background: #fff; border: 5px solid var(--tinta); box-shadow: 0 5px 0 rgba(58, 42, 90, .2); overflow: hidden; }
    .pc-coz-caderno .rec .prato svg { width: 100%; height: 100%; display: block; }
    .pc-coz-caderno .rec.falta .prato { border-style: dashed; background: #F3ECE0; box-shadow: none; display: grid; place-items: center; font-size: 78px; font-weight: 700; color: #CDB68E; }
    .pc-coz-caderno .rec.falta { color: #A8987E; }
    .pc-coz-caderno .botao-icone { position: absolute; right: 26px; top: 18px; }
  `;

  /** a cor do aro que mostra como está o lado de baixo de um pedaço: no ponto, tostado, queimado */
  const COR_DE_BAIXO = [null, null, '#D9963C', '#70442A', '#17110F'];
  /** os ingredientes da geladeira, na ordem das vagas (a manteiga sai da manteigueira, no fogão) */
  const GELADEIRA = ['bife', 'ovo', 'tomate', 'cebola', 'cenoura', 'batata', 'banana', 'pao', 'queijo', 'milho', 'panqueca'];
  /** o que sai da geladeira já pronto para a panela (o resto sai inteiro: corta-se na tábua, quebra-se ou despeja-se) */
  const DIRETO = { bife: true };
  /* Os utensílios: [id, a tela dele, o lugar (casa), o pivô (por onde gira), a FORMA por onde se pega no desenho dele:
     [x, y, raio] (redondo) ou [x0, y0, x1, y1, meia largura] (comprido: a faca, a colher), o desenho]. A forma é justa,
     do tamanho do desenho: um círculo folgado em volta da faca roubava o toque de tudo o que estava perto dela. */
  const UTENSILIOS = [
    ['tampa', 'fogao', LF.tampa, [0, 0], [0, 0, 122], () => A.tampa({ semSombra: true })],
    ['colher', 'fogao', LF.colher, [0, 60], [0, -160, 0, 166, 32], () => A.colher()],
    ['espatula', 'fogao', LF.espatula, [0, 60], [0, -178, 0, 166, 36], () => A.espatula()],
    ['oleo', 'fogao', LF.oleo, [0, -66], [0, -136, 0, -8, 34], () => A.oleo()],
    ['jarra', 'fogao', LF.jarra, [0, -62], [6, -62, 62], () => A.jarra()],
    ['faca', 'preparo', LP.faca, [-50, 0], [-118, 0, 182, 2, 22], () => A.faca()],
    ['sal', 'preparo', LP.sal, [0, -34], [0, -34, 42], () => A.tempero(false)],
    ['pimenta', 'preparo', LP.pimenta, [0, -34], [0, -34, 42], () => A.tempero(true)],
    ['palitos', 'preparo', LP.palitos, [0, 0], [0, -14, 74], () => A.cortadorDePalitos()],
  ];

  // ======================================================================== as figurinhas (cada SVG vira uma imagem)
  const esticado = (k, s) => `<g transform="scale(${k})">${s}</g>`;
  /** a lista de tudo o que a tela pinta: [chave, svg] */
  function listaDeDesenhos() {
    const d = [];
    Object.keys(COZ.ING).forEach(id => {
      const g = COZ.ING[id];
      d.push([id + ':inteiro', g.inteiro()]);
      ['pedaco'].concat((g.outras || []).map(o => o[0])).forEach(forma => { for (let e = 0; e < 5; e++) d.push([id + ':' + forma + ':' + e, g[forma](e)]); });
    });
    // (a comida vista de lado, para dentro do forno: ingredientes-forno.js)
    Object.keys(COZ.ING).forEach(id => { const L = COZ.ING[id].deLado || {}; Object.keys(L).forEach(forma => { for (let e = 0; e < 5; e++) d.push([id + ':lado:' + forma + ':' + e, L[forma](e)]); }); });
    d.push(['frig', A.frigideira({ semSombra: true })], ['frig:sombra', `<g fill="${T}">${A.SILHUETA.frig()}</g>`], ['frig:oleo', A.camadaOleo()], ['frig:quente', A.camadaQuente()]);
    d.push(['panela', A.panela({ semSombra: true })], ['panela:sombra', `<g fill="${T}">${A.SILHUETA.panela()}</g>`], ['panela:agua', A.camadaAgua()]);
    d.push(['tabua', esticado(KT, A.tabua())], ['prato', A.prato()], ['pratoG', esticado(KP, A.prato())], ['sineta', esticado(LM.sineta.k || 1, A.sineta())]);
    d.push(['tabuinha', A.tabuinha()], ['liqui', esticado(KL, A.liquidificador(null, 0, true))], ['liqui:frente', esticado(KL, A.liquidificadorFrente())], ['liqui:tampa', esticado(KL, A.liquidificadorTampa())], ['forno:1', A.forno(true)], ['copo:vazio', A.copo('#F7FBFF')]);
    d.push(['forno:dentro:0', A.fornoDentro(false)], ['forno:dentro:1', A.fornoDentro(true)], ['forno:porta', A.fornoPorta()]);
    d.push(['tampa:sombra', `<g fill="${T}">${A.SILHUETA.tampa()}</g>`]);
    [1, 2].forEach(nv => [0, 1, 2].forEach(f => {
      d.push([`chama:${nv}:${f}`, A.chamas(nv, f / 3)]);
      [150, 135].forEach(R => d.push([`lambe:${R}:${nv}:${f}`, A.lambidas(nv, f / 3, R)]));
    }));
    [1, 2].forEach(nv => d.push([`seletor:${nv}`, A.seletorFogo(nv)]));        // (o apagado já está no fundo)
    // (os utensílios já no tamanho e no giro em que descansam)
    UTENSILIOS.forEach(([id, , casa, , , svg]) => d.push([id, `<g transform="rotate(${casa.rot || 0}) scale(${casa.k || 1})">${svg()}</g>`]));
    return d;
  }
  /** mede cada desenho (num SVG escondido) e faz a imagem dele na qualidade Q. -> Promise<{ chave: { c, x, y, w, h } }> */
  function fazerFigurinhas(desenhos, Q) {
    const medidor = document.createElementNS(NS, 'svg');
    medidor.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible;visibility:hidden');
    medidor.innerHTML = desenhos.map(d => `<g>${d[1]}</g>`).join('');
    document.body.appendChild(medidor);
    const caixas = Array.from(medidor.children).map(g => { const b = g.getBBox(); return { x: Math.floor(b.x - 10), y: Math.floor(b.y - 10), w: Math.ceil(b.width + 20), h: Math.ceil(b.height + 20) }; });
    medidor.remove();
    const figs = {};
    return Promise.all(desenhos.map(([chave, svg], k) => new Promise(ok => {
      const b = caixas[k], img = new Image();
      const url = URL.createObjectURL(new Blob([`<svg xmlns="${NS}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${Math.ceil(b.w * Q)}" height="${Math.ceil(b.h * Q)}">${svg}</svg>`], { type: 'image/svg+xml' }));
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = Math.ceil(b.w * Q); c.height = Math.ceil(b.h * Q);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        figs[chave] = { c, x: b.x, y: b.y, w: b.w, h: b.h };
        URL.revokeObjectURL(url);
        // (a figurinha pronta, num formato que o navegador pinta mais depressa do que uma tela de pintura)
        if (window.createImageBitmap) createImageBitmap(c).then(bm => { figs[chave].c = bm; ok(); }, ok); else ok();
      };
      img.onerror = () => { console.error('cozinhar: desenho não abriu', chave); URL.revokeObjectURL(url); ok(); };
      img.src = url;
    }))).then(() => figs);
  }

  // ------------------------------------------------------------------------ os fundos parados das três telas
  const em = (q, s) => `<g transform="translate(${q.x} ${q.y}) rotate(${q.rot || 0}) scale(${q.k || 1})">${s}</g>`;
  /** o meio da vaga k da geladeira */
  const vagaG = k => { const G = LP.gaveta; return { x: G.x + G.margem + G.passo * (k + .5), y: G.y + 48 + (G.a - 58) / 2 }; };
  /** PREPARO: a bancada, a lixeira, a tigela, a bandeja e a geladeira cheia (a tábua, a faca, o liquidificador e os
   *  temperos se mexem: são pintados por cima) */
  function fundoPreparo() {
    let s = A.bancada() + em(LP.lixeira, A.lixeira()) + em(LP.tigela, A.tigela()) + em(LP.bandeja, A.bandeja(LP.bandeja.l, LP.bandeja.a)) + A.gaveta(GELADEIRA.length);
    GELADEIRA.forEach((id, k) => { const g = COZ.ING[id], v = vagaG(k); if (g) s += `<g transform="translate(${v.x} ${v.y}) scale(${g.naGaveta || .62})">${g.inteiro()}</g>`; });
    return s;
  }
  /** FOGÃO: a bancada, o pano, a lixeira, o forno apagado, a manteigueira, o fogão apagado e a gaveta de tábua vazia */
  const fundoFogao = () => A.bancada() + em(LF.pano, A.pano()) + em(LF.lixeira, A.lixeira()) + em(LF.forno, A.forno(false)) + em(LF.manteiga, A.manteigueira()) +
    A.fogao({ fogo: [0, 0], lugar: LF }) + A.gavetaDeTabua([], 8);

  // o botão de brincar do fogão da casa (telas/casa.js mostra quando a Pipoca chega perto): uma frigideira com um ovo
  PC.minis = PC.minis || {};
  PC.minis.fogao = { tela: 'cozinhar', nome: 'Cozinhar',
    icone: `<svg viewBox="-50 -50 100 100" xmlns="${NS}"><path d="M22 22 L 44 44" stroke="${T}" stroke-width="17" stroke-linecap="round"/><path d="M22 22 L 44 44" stroke="#C98A55" stroke-width="9" stroke-linecap="round"/>` +
      `<circle cx="-6" cy="-6" r="34" fill="#4A4760" stroke="${T}" stroke-width="6"/><circle cx="-6" cy="-6" r="24" fill="#2A2836"/>` +
      `<path d="M-22 -8 Q -24 -24 -8 -22 Q 8 -26 10 -10 Q 14 6 -2 8 Q -18 12 -22 -8 Z" fill="#fff" stroke="${T}" stroke-width="3"/><circle cx="-5" cy="-7" r="7" fill="#FFB61E" stroke="${T}" stroke-width="3"/></svg>` };

  // ======================================================================== a tela
  PC.telas.registrar('cozinhar', {
    voltarPara: null,
    criar(raiz, params) {
      U.estilo('cozinhar', CSS);
      let vivo = true, pronto = false, raf = 0, antes = 0, figs = {}, figsG = {};
      let telaAgora = (params && ORDEM.indexOf(params.tela) >= 0 && params.tela) || 'preparo';
      /* a nitidez da tela de pintura: a do aparelho (até 1,5), fixa. (Medido: baixar a nitidez no meio do jogo PIORA,
         porque as figurinhas deixam de ser copiadas ponto a ponto e passam a ser reamostradas a cada pintura.) */
      const Q = lim(PC.palco.escala * (window.devicePixelRatio || 1), .75, 1.5);

      // ---------------------------------------------------------------- o que aparece
      const urls = [];
      const imagem = (classe, svg) => {
        const url = URL.createObjectURL(new Blob([`<svg xmlns="${NS}" viewBox="0 0 1600 900" width="1600" height="900">${svg}</svg>`], { type: 'image/svg+xml' }));
        urls.push(url);
        const im = U.el('img', { class: classe, alt: '' });
        im.src = url;
        if (im.decode) im.decode().catch(() => {});                   // (já abre a imagem: trocar de tela não pode piscar)
        return im;
      };
      const fundos = { preparo: imagem('pc-coz-fundo', fundoPreparo()), fogao: imagem('pc-coz-fundo', fundoFogao()), mesa: imagem('pc-coz-fundo', A.mesaFundo()) };
      const frente = imagem('pc-coz-frente', A.mesaFrente());       // (a toalha: fica na frente da Pipoca)
      const tela = U.el('canvas', { class: 'pc-coz-tela', teste: 'coz-tela' });
      let ctx = tela.getContext('2d');
      tela.width = Math.round(1600 * Q); tela.height = Math.round(900 * Q);
      const pipEl = U.el('div'), pipCx = U.el('div', { class: 'pc-coz-pipoca' }, pipEl);
      const rig = PC.pipoca.criar(pipEl, { pose: 'torce' });
      if (rig.avental) rig.avental(true);
      const cena = U.el('div', { class: 'pc-coz-cena' }, fundos.preparo, fundos.fogao, fundos.mesa, pipCx, frente, tela);
      const bCaderno = PC.ui.botaoIcone('album', 'Caderno de receitas', () => abrirCaderno());
      bCaderno.classList.add('pc-coz-caderno-botao'); bCaderno.dataset.teste = 'coz-caderno';
      const hud = U.el('div', { class: 'hud pc-coz-hud' }, PC.ui.botaoIcone('voltar', 'Voltar', () => PC.telas.voltar()), bCaderno);
      const placa = U.el('div', { class: 'pc-coz-placa some', teste: 'coz-placa' });
      const pFig = U.el('div', { class: 'figura' }), pTag = U.el('div', { class: 'tag' }), pFrase = U.el('div', { class: 'frase' }), pComo = U.el('div', { class: 'como' });
      const pCartao = U.el('div', { class: 'cartao', role: 'button', teste: 'coz-placa-cartao' }, pFig, U.el('div', { class: 'tx' }, pTag, pFrase), U.el('div', { class: 'ajuda', html: '?' }));
      placa.append(pCartao, pComo);
      // as setas (esquerda e direita) e as bolinhas das três telas
      const bSeta = [U.el('button', { class: 'pc-coz-seta', teste: 'coz-seta-e' }), U.el('button', { class: 'pc-coz-seta', teste: 'coz-seta-d' })];
      bSeta.forEach((b, k) => { b.style.left = K.setas[k].x + 'px'; b.style.top = K.setas[k].y + 'px'; b.addEventListener('pointerdown', ev => { ev.preventDefault(); irPara(b.dataset.destino); }); });
      const bolasSvg = U.el('div'), bolas = U.el('div', { class: 'pc-coz-bolas' }, bolasSvg);
      ORDEM.forEach((id, k) => { const b = U.el('button', { teste: 'coz-ir-' + id }); b.style.left = k * 62 + 'px'; b.setAttribute('aria-label', NOME[id]); b.addEventListener('pointerdown', ev => { ev.preventDefault(); irPara(id); }); bolas.appendChild(b); });
      raiz.append(cena, bSeta[0], bSeta[1], bolas, hud, placa);

      // ---------------------------------------------------------------- o mundo, os efeitos e os sons
      const fx = COZ.efeitos.criar(130);
      const m = COZ.mundo.criar(aoEvento);
      const som = PC.som;
      const laco = { chiado: som.loop('chiado'), fervura: som.loop('fervura'), fogo: som.loop('fogo'), liqui: som.loop('liquidificador') };
      const tocar = (nome, ...a) => { if (som[nome]) som[nome](...a); };
      let reacao = 0;                                    // (a Pipoca não reage a tudo ao mesmo tempo)
      const pipoca = (pose, ms = 1300) => { if (m.t < reacao) return; reacao = m.t + ms / 1000; rig.momento(pose, ms); };
      let dicaOvo = 0, sinoEm = -9, bebe = 0, porta = 0, abreAte = 0;   // (porta: quanto o forno está aberto, de 0 a 1)            // a dica do ovo na tigela; a sineta balançando; a Pipoca tomando o suco

      /* os utensílios: { id, tela, casa: {x, y, rot, k}, x, y, rot, pivo, toque } (ver UTENSILIOS) */
      const FERR = UTENSILIOS.map(([id, qual, casa, pivo, toque]) => ({ id, tela: qual, casa, x: casa.x, y: casa.y, rot: casa.rot || 0, k: casa.k || 1, pivo, toque, pega: false, naPanela: null, alto: 0 }));
      const ferr = id => FERR.find(f => f.id === id);
      /** um ponto do desenho do utensílio (x, y), no mundo (com o giro dele) */
      function pontoDe(f, x, y) {
        const P = pivoDe(f), a = f.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = (x - f.pivo[0]) * f.k, dy = (y - f.pivo[1]) * f.k;
        return { x: P.x + dx * c - dy * s, y: P.y + dx * s + dy * c };
      }
      /** onde está o pivô do utensílio no mundo ((f.x, f.y) é o (0,0) do desenho quando ele está no giro de casa) */
      function pivoDe(f) {
        const a = (f.casa.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), px = f.pivo[0] * f.k, py = f.pivo[1] * f.k;
        return { x: f.x + px * c - py * s, y: f.y + px * s + py * c };
      }

      // ---------------------------------------------------------------- passar de uma tela para a outra
      const setaSvg = (dir, destino, fumaca) => `<svg class="${fumaca ? 'fum' : 'normal'}" viewBox="-100 -130 200 210" xmlns="${NS}">${A.seta(dir, A.FIGURA_DE[destino](), fumaca)}</svg>`;
      /** arruma o que é de cada tela: o fundo, a Pipoca (no canto ou na mesa), as setas e as bolinhas */
      function arrumar() {
        const k = ORDEM.indexOf(telaAgora), mesa = telaAgora === 'mesa', P = mesa ? LM.pipoca : LP.pipoca, alt = Math.round(P.l * 270 / 250);
        ORDEM.forEach(id => { fundos[id].style.visibility = id === telaAgora ? 'visible' : 'hidden'; });
        frente.style.visibility = mesa ? 'visible' : 'hidden';
        // (na mesa, a Pipoca fica ATRÁS da toalha, que a cobre da barriga para baixo; nas outras, por cima de tudo, no canto)
        pipCx.style.display = mesa ? '' : 'none';                     // (a Pipoca só aparece na mesa; no canto dela ficou a lixeira)
        Object.assign(pipCx.style, { left: P.x + 'px', top: P.y + 'px', width: P.l + 'px', height: (mesa ? LM.toalha - P.y : alt) + 'px', overflow: mesa ? 'hidden' : 'visible', zIndex: mesa ? 1 : 4 });
        pipEl.style.height = alt + 'px';
        rig.pose(mesa ? 'feliz' : 'torce');
        [-1, 1].forEach((dir, i) => {
          const destino = ORDEM[k + dir], b = bSeta[i];
          b.style.display = destino ? '' : 'none'; b.classList.remove('fumaca');
          if (!destino) return;
          b.dataset.destino = destino; b.setAttribute('aria-label', NOME[destino]);
          b.innerHTML = setaSvg(dir, destino, false) + (destino === 'fogao' ? setaSvg(dir, destino, true) : '');
        });
        bolasSvg.innerHTML = `<svg viewBox="-93 -31 186 62" xmlns="${NS}">${A.bolinhas(telaAgora)}</svg>`;
        raiz.dataset.cozTela = telaAgora;
      }
      function irPara(qual, semAnimar) {
        if (!pronto || servindo || qual === telaAgora || ORDEM.indexOf(qual) < 0) return false;
        soltarTudo();
        const lado = ORDEM.indexOf(qual) > ORDEM.indexOf(telaAgora) ? 'd' : 'e';
        if (telaAgora === 'mesa') soltarGrandes();
        telaAgora = qual;
        fx.limpar();
        arrumar();
        if (qual === 'mesa') pedirGrandes();
        tocar('clique');
        if (!semAnimar) { cena.classList.remove('entra-d', 'entra-e'); void cena.offsetWidth; cena.classList.add('entra-' + lado); }
        return true;
      }
      /** a seta que leva ao fogão solta fumaça quando tem coisa passando do ponto lá */
      let proxFumaca = 0;
      function passoSetas() {
        if (m.t < proxFumaca) return;
        proxFumaca = m.t + .3;
        const avisa = telaAgora !== 'fogao' && m.passandoDoPonto();
        bSeta.forEach(b => b.classList.toggle('fumaca', avisa && b.dataset.destino === 'fogao' && b.style.display !== 'none'));
      }
      /* Na mesa o prato aparece ampliado (KP): a comida que está nele ganha figurinhas maiores, feitas na hora de entrar
         (ampliar as pequenas deixaria tudo borrado). Enquanto não ficam prontas, valem as pequenas. */
      const chavesDe = p => { if (p.forma === 'inteiro') return [p.ing + ':inteiro']; const e = Math.min(4, Math.floor(p.ck[p.lados === 2 ? p.lado : 0])); return [p.ing + ':' + p.forma + ':' + e, p.ing + ':' + p.forma + ':' + Math.min(4, e + 1)]; };
      let svgDe = {};
      function pedirGrandes() {
        const quero = {};
        m.pecas.forEach(p => { if (p.em === 'prato') chavesDe(p).forEach(c => { if (!figsG[c] && svgDe[c]) quero[c] = svgDe[c]; }); });
        const lista = Object.keys(quero).map(c => [c, quero[c]]);
        if (lista.length) fazerFigurinhas(lista, Q * KP).then(f => { if (vivo && telaAgora === 'mesa') Object.assign(figsG, f); });
      }
      function soltarGrandes() { Object.keys(figsG).forEach(c => { const b = figsG[c].c; if (b && b.close) b.close(); }); figsG = {}; }
      /** o copo com o suco na cor certa (feito quando o liquidificador termina) */
      function fazerCopo(cor) { fazerFigurinhas([['copo', A.copo(cor)]], Q).then(f => { if (vivo) figs.copo = f.copo; }); }

      // ---------------------------------------------------------------- o que acontece no mundo vira som, efeito e reação
      /** onde o pedaço aparece na tela do fogão (o que está no forno aparece na janela dele) */
      const lugarDe = p => (p.em === 'forno' ? { x: LF.forno.x, y: LF.forno.y - 70 } : p);
      function aoEvento(tipo, d) {
        const p = d.p, noFogao = telaAgora === 'fogao', noPreparo = telaAgora === 'preparo';
        if (tipo === 'ponto') { if (noFogao) { const q = lugarDe(p); fx.brilho(q.x, q.y); } tocar('plim'); pipoca('feliz', 1200); }
        else if (tipo === 'queimou') { if (noFogao) { const q = lugarDe(p); for (let k = 0; k < 6; k++) fx.fumaca(q.x, q.y - (p.em === 'forno' ? 110 : 0)); } pipoca('surpresa', 1500); }
        else if (tipo === 'estourou') {
          tocar('estouro');
          const pan = typeof p.em === 'object' ? p.em : null;
          if (pan && !pan.tampa) { p.vz = 200 + Math.random() * 230; p.z = .01; p.vx = pan.vx + (Math.random() - .5) * 340; p.vy = pan.vy + (Math.random() - .5) * 340; p.w = (Math.random() - .5) * 12; p.semVirar = true; p.em = null; }
          else if (pan) pan.tremeTampa = .25;
          pipoca('comemora', 900);
        }
        else if (tipo === 'pulo') tocar('pulo');
        else if (tipo === 'pouso') {
          const pan = typeof d.onde === 'object' ? d.onde : null, aqui = p.tela === telaAgora;
          // (legume inteiro não vai para a panela: volta para a bandeja do preparo, onde se corta)
          if (pan && p.forma === 'inteiro' && p.fatias) { m.paraBandeja(p); tocar('pulo'); return; }
          if (pan && pan.temp > .4 && pan.agua < .2 && p.ck[0] < 3) { tocar('tss'); if (aqui) { for (let k = 0; k < 5; k++) fx.gota(p.x + (Math.random() - .5) * p.r, p.y + (Math.random() - .5) * p.r); fx.vapor(p.x, p.y); } }
          else if (pan && pan.agua > .2) { tocar('splash'); if (aqui) fx.respingo(p.x, p.y, '#BFE8FF', 5); }
          else tocar('flop');
        }
        else if (tipo === 'lixo' || tipo === 'guardou' || tipo === 'naBandeja' || tipo === 'voltou') tocar('soltar');
        else if (tipo === 'encaixou') tocar('encaixar');
        else if (tipo === 'noForno') { tocar('encaixar'); abreAte = m.t + .55; }                 // (a porta fica aberta um instante e fecha)
        else if (tipo === 'saiuDoForno') { if (d.n) tocar('plim'); abreAte = m.t + .9; }
        else if (tipo === 'serviu' && d.pan === 'forno') abreAte = m.t + .8;
        else if (tipo === 'cortou') { tocar('corte'); if (noPreparo) fx.respingo(p.x, p.y, p.ing === 'bife' ? '#F2A0A8' : '#FFE9B0', 3); }
        else if (tipo === 'palitos') { tocar('corte'); tocar('flop'); if (noPreparo) fx.respingo(p.x, p.y, '#FFF3C4', 8); pipoca('feliz', 1000); }
        else if (tipo === 'ovo') { tocar('ovoQuebra'); if (noFogao) fx.respingo(d.x, d.y, '#FFF6D8', 6); }
        else if (tipo === 'despejou') tocar(d.ing === 'milho' ? 'chocalho' : 'gole');
        else if (tipo === 'mexido') pipoca('joia', 1200);
        else if (tipo === 'derreteu') { tocar('tss'); if (noFogao) fx.vapor(p.x, p.y); }
        else if (tipo === 'noLiqui') { tocar('flop'); porNaJarra(p.ing, p.forma, p.x, p.forma === 'inteiro' ? 0 : Math.max(p.ck[0], p.ck[1])); }
        else if (tipo === 'escorre') { if (telaAgora === 'fogao' && Math.random() < .5) fx.grao(d.pan.x - 110, d.pan.y + 96, d.pan.agua > .04 ? '#8FD3F2' : '#FFD23F', null); }
        else if (tipo === 'naoCoube') { tocar('quase'); pipoca('pensa', 1000); }
        else if (tipo === 'naTigela') { tocar(p.ing === 'ovo' ? 'ovoQuebra' : 'flop'); if (noPreparo) fx.respingo(LP.tigela.x, LP.tigela.y, p.ing === 'ovo' ? '#FFF6D8' : m.corDe([p.ing]), 4); }
        else if (tipo === 'batendo') pipoca('surpresa', 900);
        else if (tipo === 'suco') { tocar('plim'); fazerCopo(d.copo.cor); if (noPreparo) fx.brilho(LP.copo.x, LP.copo.y - 20); pipoca('comemora', 1300); }
        else if (tipo === 'massa') { tocar('gole'); if (noPreparo) fx.brilho(p.x, p.y); pipoca('joia', 1200); }
        else if (tipo === 'semOvo') { tocar('quase'); dicaOvo = m.t + 2.2; pipoca('pensa', 1400); }
      }

      // ---------------------------------------------------------------- os dedos
      const dedos = new Map();              // pointerId -> { tipo, alvo, dx, dy, x, y, vx, vy, t0, andou }
      const ponto = ev => PC.palco.paraVirtual(ev.clientX, ev.clientY);

      /** a que distância o ponto q está da forma do utensílio (0 ou menos = em cima dele) */
      function longeDe(f, q) {
        const t = f.toque;
        if (t.length === 3) { const c = pontoDe(f, t[0], t[1]); return hip(q.x - c.x, q.y - c.y) - t[2] * f.k; }
        const a = pontoDe(f, t[0], t[1]), b = pontoDe(f, t[2], t[3]), vx = b.x - a.x, vy = b.y - a.y;
        const u = lim(((q.x - a.x) * vx + (q.y - a.y) * vy) / (vx * vx + vy * vy), 0, 1);
        return hip(q.x - a.x - vx * u, q.y - a.y - vy * u) - t[4] * f.k;
      }
      /** o utensílio desta tela em q (com `folga` px em volta): o mais perto; a faca só ganha se não houver outro */
      function pegarFerramenta(q, folga = 0) {
        let melhor = null, dm = 1e9;
        for (const f of FERR) {
          if (f.tela !== telaAgora || f.pega || f.naPanela) continue;
          const d = longeDe(f, q);
          if (d > folga) continue;
          const nota = d + (f.id === 'faca' ? 1000 : 0);
          if (nota < dm) { dm = nota; melhor = f; }
        }
        return melhor;
      }
      /** a tampa que está em cima de uma panela pega-se por ela */
      function pegarTampaDaPanela(q) {
        const tp = ferr('tampa'), pan = tp.naPanela;
        if (telaAgora !== 'fogao' || !pan || hip(q.x - pan.x, q.y - pan.y) > pan.Rext) return null;
        pan.tampa = false; tp.naPanela = null; tp.x = pan.x; tp.y = pan.y;
        return tp;
      }
      /** o pedaço de comida desta tela em q (com `folga` px em volta dele): o mais perto do dedo */
      function pegarPeca(q, folga = 14) {
        let melhor = null, dm = 1e9;
        for (const p of m.pecas) {
          if (p.tela !== telaAgora || p.pega || p.em === 'forno' || p.em === 'tabuinha' || (p.z > 30 && p.em === null)) continue;
          if (typeof p.em === 'object' && p.em && p.em.tampa) continue;
          const d = hip(q.x - p.x, q.y - p.y);
          if (d < p.r + folga && d < dm) { dm = d; melhor = p; }
        }
        return melhor;
      }
      /** O que o dedo pegou, nesta ordem: a tampa da panela; a comida que está bem debaixo do dedo; um utensílio em que o
       *  dedo encostou (a faca por último); a comida ali por perto; um utensílio ali por perto. */
      function pegarAlgo(q) {
        const tampa = pegarTampaDaPanela(q);
        if (tampa) return { f: tampa };
        let p = pegarPeca(q, -4);
        if (p) return { p };
        let f = pegarFerramenta(q, 0);
        if (f) return { f };
        p = pegarPeca(q, 16);
        if (p) return { p };
        f = pegarFerramenta(q, 18);
        return f ? { f } : null;
      }
      function pegarPanela(q) {
        for (const pan of [m.frig, m.panela]) {
          if (pan.pega) continue;
          if (hip(q.x - pan.x, q.y - pan.y) < pan.Rext + 6) return pan;
          if (pan.id === 'frig') {                                   // o cabo: um trecho a 125°
            const a = 125 * Math.PI / 180, cx = pan.x + Math.cos(a) * 250, cy = pan.y + Math.sin(a) * 250;
            if (hip(q.x - cx, q.y - cy) < 100 && Math.abs((q.x - pan.x) * Math.sin(a) - (q.y - pan.y) * Math.cos(a)) < 46) return pan;
          }
        }
        return null;
      }
      const novaNaMao = (ing, forma, q, qual) => ({ tipo: 'peca', alvo: m.novaPeca(ing, forma, q.x, q.y, { pega: true, em: null, tela: qual, tx: q.x, ty: q.y, a: 0 }), dx: 0, dy: 0 });

      /** o dedo desceu no PREPARO, fora da comida e dos utensílios: a geladeira, o liquidificador, a tigela ou a tábua */
      function descerNoPreparo(q) {
        const G = LP.gaveta, B = LP.liquidificador, tb = m.tabua;
        if (q.y > G.y + 30 && q.x > G.x) {
          const k = GELADEIRA.findIndex((_, i) => Math.abs(q.x - vagaG(i).x) < G.passo / 2);
          if (k < 0) return null;
          tocar('gaveta');
          return novaNaMao(GELADEIRA[k], DIRETO[GELADEIRA[k]] ? 'pedaco' : 'inteiro', q, 'preparo');
        }
        // um toque no liquidificador liga (se tiver alguma coisa no copo); na tigela, mistura a massa
        if (Math.abs(q.x - B.x) < 78 * KL && q.y > B.y - 284 * KL && q.y < B.y + 12) { if (!m.baterLiqui()) tocar('clique'); return null; }
        if (hip(q.x - LP.tigela.x, q.y - LP.tigela.y) < 88) { if (m.tigela.ings.length) m.baterTigela(); else tocar('clique'); return null; }
        // a tábua pega-se por onde não tem comida, e leva-se até a bandeja
        if (!tb.pega && Math.abs(q.x - tb.x) < 158 * KT && Math.abs(q.y - tb.y) < 128 * KT) { tb.pega = true; tocar('pegar'); return { tipo: 'panela', alvo: tb, dx: tb.x - q.x, dy: tb.y - q.y }; }
        return null;
      }
      /** o dedo desceu no FOGÃO: os seletores do fogo, a manteigueira, o forno, a gaveta de tábua ou uma panela */
      function descerNoFogao(q) {
        const G = LF.gaveta, F = m.FORNO;
        // o seletor de potência de cada boca: toca-se direto na tecla (apagado, fogo baixo, fogo alto)
        for (let k = 0; k < LF.seletores.length; k++) {
          const S = LF.seletores[k], nv = Math.round((q.x - S.x) / A.SELETOR_PASSO) + 1;
          if (Math.abs(q.y - S.y) > 44 || nv < 0 || nv > 2 || Math.abs(q.x - S.x - (nv - 1) * A.SELETOR_PASSO) > 40) continue;
          if (m.fogo[k] !== nv) { m.fogo[k] = nv; tocar(nv ? 'acender' : 'clique'); } else tocar('clique');
          return null;
        }
        if (Math.abs(q.x - LF.manteiga.x) < 58 && Math.abs(q.y - LF.manteiga.y) < 42) { tocar('pegar'); return novaNaMao('manteiga', 'pedaco', q, 'fogao'); }
        // um toque no forno: com comida, ela sai para o prato; vazio, liga e desliga
        if (q.x > F.x0 && q.x < F.x1 && q.y > F.y0 && q.y < F.y1) {
          if (m.pecas.some(p => p.em === 'forno')) m.tirarDoForno();
          else { m.forno.aceso = !m.forno.aceso; tocar(m.forno.aceso ? 'acender' : 'clique'); }
          return null;
        }
        // a gaveta de tábua: puxar um item traz a tabuinha com ele
        if (q.y > G.y + 40 && q.x > G.x) {
          const k = Math.floor((q.x - G.x - G.margem) / G.passo), t = k >= 0 ? m.pegarGrupo(k, q.x, q.y - 24) : null;
          if (!t) return null;
          tocar('gaveta');
          return { tipo: 'tabuinha', alvo: t, dx: 0, dy: -24 };
        }
        const pan = pegarPanela(q);
        if (!pan) return null;
        pan.pega = true; tocar('pegar');
        return { tipo: 'panela', alvo: pan, dx: pan.x - q.x, dy: pan.y - q.y };
      }

      function aoDescer(ev) {
        if (!pronto || servindo || dedos.has(ev.pointerId)) return;
        const q = ponto(ev);
        if (telaAgora === 'mesa') { if (hip(q.x - LM.sineta.x, q.y - (LM.sineta.y - 40)) < 92) servir(); return; }
        let d = null;
        const algo = pegarAlgo(q), f = algo && algo.f, p = algo && algo.p;
        if (f) { f.pega = true; d = { tipo: 'ferr', alvo: f, dx: f.x - q.x, dy: f.y - q.y }; tocar('pegar'); }
        else if (p) { p.pega = true; p.tx = q.x; p.ty = q.y; p.em = null; p.paraPrato = false; p.paraPanela = null; p.paraOnde = null; d = { tipo: 'peca', alvo: p, dx: 0, dy: 0 }; tocar('pegar'); }
        else d = telaAgora === 'preparo' ? descerNoPreparo(q) : descerNoFogao(q);
        if (!d) return;
        Object.assign(d, { x: q.x, y: q.y, vx: 0, vy: 0, t0: performance.now(), andou: 0, tAnt: performance.now() });
        dedos.set(ev.pointerId, d);
        try { tela.setPointerCapture(ev.pointerId); } catch (e) { /* ok */ }
        ev.preventDefault();
      }
      function aoMover(ev) {
        const d = dedos.get(ev.pointerId);
        if (!d) return;
        const q = ponto(ev), agora = performance.now(), dt = Math.max(.004, (agora - d.tAnt) / 1000);
        const vx = (q.x - d.x) / dt, vy = (q.y - d.y) / dt;
        d.vx += (vx - d.vx) * .5; d.vy += (vy - d.vy) * .5; d.andou += hip(q.x - d.x, q.y - d.y); d.x = q.x; d.y = q.y; d.tAnt = agora;
        fx.soprar(q.x, q.y, vx, vy);                                  // abanar a fumaça
        if (d.tipo === 'panela' || d.tipo === 'tabuinha') { d.alvo.tx = q.x + d.dx; d.alvo.ty = q.y + d.dy; }
        else if (d.tipo === 'peca') { d.alvo.tx = q.x; d.alvo.ty = q.y - 10; }
        else if (d.tipo === 'ferr') usarFerramenta(d, q);
      }
      /** o dedo largou o que segurava */
      function largar(d, toque) {
        if (d.tipo === 'panela') { d.alvo.pega = false; tocar('soltar'); }
        else if (d.tipo === 'tabuinha') d.alvo.pega = false;         // (o mundo decide: despeja ali ou volta para a gaveta)
        else if (d.tipo === 'peca') soltarPeca(d.alvo, toque, d);
        else if (d.tipo === 'ferr') soltarFerramenta(d.alvo);
      }
      function aoSubir(ev) {
        const d = dedos.get(ev.pointerId);
        if (!d) return;
        dedos.delete(ev.pointerId);
        largar(d, d.andou < 14 && performance.now() - d.t0 < 350);
      }
      /** larga tudo o que está na mão (a criança passou para outra tela) */
      function soltarTudo() { dedos.forEach(d => largar(d, false)); dedos.clear(); }

      function soltarPeca(p, toque, d) {
        p.pega = false;
        const v = hip(d.vx, d.vy), k = v > 700 ? 700 / v : 1;
        p.vx = d.vx * k * .6; p.vy = d.vy * k * .6; p.vz = 0; p.semVirar = true; p.em = null;
        const onde = m.ondeCai(p.x, p.y, p.r, p.tela);
        // um toque no legume inteiro que está na tábua: corta uma fatia (para quem ainda não usa a faca)
        if (toque && m.cortavel(p) && onde === 'tabua') { m.cortar(p); return; }
      }

      // ---------------------------------------------------------------- os utensílios na mão
      function usarFerramenta(d, q) {
        const f = d.alvo;
        if (f.id === 'faca' || f.id === 'palitos') { f.dedo = { x: q.x + d.dx, y: q.y + d.dy }; return; }      // (quem leva a faca e o cortador são passoFaca e passoCortador)
        f.x = q.x + d.dx; f.y = q.y + d.dy;
        const v = hip(d.vx, d.vy);
        if (f.id === 'colher') { const c = pontoDe(f, 0, -116); m.mexer(c.x, c.y, 34 * f.k, d.vx, d.vy); }
        else if (f.id === 'espatula') { const c = pontoDe(f, 0, -128); if (v > 140) m.virar(c.x, c.y, 40 * f.k); else m.mexer(c.x, c.y, 30 * f.k, d.vx * .5, d.vy * .5); }
        else if ((f.id === 'sal' || f.id === 'pimenta') && v > 260 && m.t > (f.prox || 0)) {
          f.prox = m.t + .08;
          const cor = f.id === 'sal' ? '#FFFFFF' : '#C0392B', campo = f.id, qual = f.tela;
          tocar('tempero');
          for (let k = 0; k < 2; k++) fx.grao(f.x, f.y + 6, cor, (x, y) => { const p = m.pecas.find(o => o.tela === qual && !o.pega && hip(o.x - x, o.y - y) < o.r + 4); if (p) p[campo]++; });
        }
      }
      function soltarFerramenta(f) {
        f.pega = false; f.dedo = null; f.alvo = null; f.fase = 0;
        if (f.id === 'tampa') {
          const pan = m.panelas.find(o => !o.tampa && hip(f.x - o.x, f.y - o.y) < 90);
          if (pan) { pan.tampa = true; f.naPanela = pan; tocar('encaixar'); return; }
        }
        tocar('soltar');
      }
      /* A FACA na mão. Ela não inclina mais: anda em pé, como descansa (a ponta para cima), e o MEIO DA LÂMINA é o que vale.
         Quando o meio da lâmina chega perto de um legume inteiro que está na tábua, a faca ENCAIXA nele sozinha (uma linha
         tracejada mostra onde vai o corte) e corta em compasso: a lâmina balança de um lado para o outro por cima do
         legume e, a cada balanço, sai uma fatia ("tchac"). Afastou o dedo, ela desencaixa. */
      const LAMINA = 96, COMPASSO = .46;       // o meio da lâmina no desenho da faca; segundos por fatia
      function passoFaca(f, dt) {
        const d = f.dedo || (f.dedo = { x: f.x, y: f.y }), alc = LAMINA * f.k, cx = d.x, cy = d.y - alc;
        let alvo = null, dm = 1e9;
        for (const p of m.pecas) {
          if (!m.cortavel(p) || p.em !== 'tabua' || p.pega || p.z > 0) continue;
          const q = hip(cx - p.x, cy - p.y);
          if (q < p.r + (f.alvo === p ? 90 : 46) && q < dm) { dm = q; alvo = p; }      // (encaixada, só solta se o dedo for longe)
        }
        f.alvo = alvo;
        let tx = d.x, ty = d.y, rot = f.casa.rot || 0;
        if (alvo) {
          tx = alvo.x + alvo.r * .22; ty = alvo.y + alc;
          if (hip(f.x - tx, f.y - ty) < 16) {
            const antes = f.fase || 0;
            f.fase = antes + dt / COMPASSO;
            rot += Math.sin(f.fase * 6.283) * 15;
            if (Math.floor(f.fase + .75) > Math.floor(antes + .75)) m.cortar(alvo);       // (no fim do balanço: sai a fatia)
          } else f.fase = 0;
        } else f.fase = 0;
        const k = Math.min(1, dt * 16);
        f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
        f.rot += (rot - f.rot) * Math.min(1, dt * 24);
        f.alto += (1 - f.alto) * Math.min(1, dt * 12);
      }
      /* O CORTADOR DE PALITOS na mão. Como a faca, anda com o dedo e ENCAIXA sozinho na batata inteira que está na tábua
         quando chega perto dela; encaixado, APERTA (desce e amassa um instante) e a batata sai em palitos, de uma vez. Só
         serve para a batata. */
      function passoCortador(f, dt) {
        const d = f.dedo || (f.dedo = { x: f.x, y: f.y });
        let alvo = null, dm = 1e9;
        for (const p of m.pecas) {
          if (p.ing !== 'batata' || p.forma !== 'inteiro' || !p.fatias || p.em !== 'tabua' || p.pega || p.z > 0) continue;
          const q = hip(d.x - p.x, d.y - p.y);
          if (q < p.r + (f.alvo === p ? 100 : 60) && q < dm) { dm = q; alvo = p; }
        }
        f.alvo = alvo;
        let tx = d.x, ty = d.y;
        if (alvo) {
          tx = alvo.x; ty = alvo.y;
          if (hip(f.x - tx, f.y - ty) < 16) { f.fase = (f.fase || 0) + dt / .34; if (f.fase >= 1) { m.cortarEmPalitos(alvo); f.alvo = null; f.fase = 0; f.aperto = .22; } } else f.fase = 0;
        } else f.fase = 0;
        const k = Math.min(1, dt * 16);
        f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
        f.aperto = Math.max(0, (f.aperto || 0) - dt);
        f.alto += ((alvo ? 1 - (f.fase || 0) * 1.6 : 1) - f.alto) * Math.min(1, dt * 18);         // (encaixado, ele DESCE em cima da batata)
      }
      /** os utensílios a cada quadro: quem está solto volta para o lugar; o óleo e a jarra despejam quando estão por cima de uma panela */
      function passoFerramentas(dt) {
        for (const f of FERR) {
          if (f.id === 'faca' && f.pega) { passoFaca(f, dt); continue; }
          if (f.id === 'palitos' && f.pega) { passoCortador(f, dt); continue; }
          let rotAlvo = f.casa.rot || 0;
          if (f.pega) {
            const pan = m.panelas.find(o => hip(f.x - o.x - 40 * f.k, f.y - 70 * f.k - o.y) < o.R + 20);
            if (f.id === 'sal' || f.id === 'pimenta') rotAlvo = 150;
            else if (f.id === 'oleo' && pan && pan.id === 'frig') {
              rotAlvo = -112; pan.oleo = Math.min(1, pan.oleo + dt * .7);
              if (Math.random() < dt * 30) fx.grao(f.x - 62 * f.k, f.y - 86 * f.k, '#FFD23F', null);
              if (m.t > (f.prox || 0)) { f.prox = m.t + .45; tocar('gole'); }
            } else if (f.id === 'jarra' && pan) {
              rotAlvo = -100;
              if (Math.random() < dt * 40) fx.grao(f.x - 58 * f.k, f.y - 84 * f.k, '#8FD3F2', null);
              if (pan.id === 'panela') pan.agua = Math.min(1, pan.agua + dt * .55);
              else if (pan.temp > .4 && Math.random() < dt * 14) { fx.vapor(pan.x + (Math.random() - .5) * 120, pan.y + (Math.random() - .5) * 120); tocar('tss'); }
              if (m.t > (f.prox || 0)) { f.prox = m.t + .5; tocar('agua'); tocar('gole'); }
            }
          } else if (!f.naPanela) {
            const k = Math.min(1, dt * 11);
            f.x += (f.casa.x - f.x) * k; f.y += (f.casa.y - f.y) * k;
            if (hip(f.casa.x - f.x, f.casa.y - f.y) < .4) { f.x = f.casa.x; f.y = f.casa.y; }
          }
          f.rot += (rotAlvo - f.rot) * Math.min(1, dt * 12);
          if (Math.abs(rotAlvo - f.rot) < .3) f.rot = rotAlvo;        // (parado no giro de casa: cópia ponto a ponto)
          f.alto += ((f.pega ? 1 : 0) - f.alto) * Math.min(1, dt * 12);
          if (!f.pega && f.alto < .02) f.alto = 0;
        }
      }

      /** O forno ABRE quando alguma coisa vai entrar ou sair: a tabuinha chegando com comida, um pedaço na mão por cima
       *  dele, e um instante depois de receber ou de soltar a comida. Depois fecha sozinho. */
      function passoForno(dt) {
        const F = m.FORNO, t = m.tabuinha, noForno = (x, y, folga) => x > F.x0 - folga && x < F.x1 + folga && y > F.y0 - folga && y < F.y1 + folga;
        let quer = m.t < abreAte || (!!t && !t.voltando && noForno(t.tx - 10, t.ty, 40));
        if (!quer) dedos.forEach(d => { if (d.tipo === 'peca' && d.alvo.tela === 'fogao' && noForno(d.alvo.x, d.alvo.y, 30)) quer = true; });
        if (quer && porta < .05 && telaAgora === 'fogao') tocar('gaveta');
        porta += ((quer ? 1 : 0) - porta) * Math.min(1, dt * (quer ? 14 : 9));
        if (!quer && porta < .02) porta = 0;
      }

      // ---------------------------------------------------------------- o vapor, a fumaça e os sons de cada quadro
      let vaporTampa = [0, 0];
      function passoEfeitos(dt) {
        const aqui = telaAgora === 'fogao', perto = aqui ? 1 : .4;      // (de outra tela, o fogão ouve-se de longe e não solta nada aqui)
        let ferve = 0;
        if (aqui) for (const p of m.pecas) {
          if (p.em === 'forno') {                                      // o forno: fumaça por cima quando o que está lá passa do ponto
            if (m.forno.temp > .3 && p.ck[0] >= 3 && Math.random() < dt * (p.ck[0] >= 4 ? 5 : 2)) { const x = LF.forno.x + (Math.random() - .5) * 180, y = LF.forno.y - 196; if (p.ck[0] >= 4) fx.fumaca(x, y); else fx.vapor(x, y, 1); }
            continue;
          }
          const pan = typeof p.em === 'object' ? p.em : null;
          if (!pan || p.z > 0 || pan.temp < .15 || pan.agua > .2 || pan.tampa || (p.forma === 'inteiro' && p.fatias)) continue;
          const e = p.lados === 2 ? p.ck[1 - p.lado] : p.ck[0], q = pan.temp;
          if (e >= 4) { if (q > .3 && Math.random() < dt * 5.5) fx.fumaca(p.x, p.y); }
          else if (e >= 3) { if (Math.random() < dt * 3.2 * q) fx.vapor(p.x, p.y, 1); }
          else {
            if (Math.random() < dt * 1.7 * q) fx.vapor(p.x, p.y, 0);
            if (p.classe !== 'grao' && Math.random() < dt * (pan.oleo > .2 ? 10 : 4.5) * q) { const a = Math.random() * 6.283; fx.gota(p.x + Math.cos(a) * p.r * .9, p.y + Math.sin(a) * p.r * .9); }
          }
        }
        m.panelas.forEach((pan, k) => {
          const tem = m.pecas.some(p => p.em === pan);
          // a água: bolhinhas quando esquenta, bolhas grandes e vapor quando ferve
          if (pan.agua > .2 && pan.temp > .4) {
            const f = (pan.temp - .4) / .6;
            if (aqui && !pan.tampa && Math.random() < dt * 26 * f * f) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 92; fx.bolha(pan.x + Math.cos(a) * r, pan.y + Math.sin(a) * r, 5 + f * 11); }
            if (aqui && !pan.tampa && pan.temp > .8 && Math.random() < dt * 5) fx.vapor(pan.x + (Math.random() - .5) * 120, pan.y + (Math.random() - .5) * 120);
            if (pan.temp > .8) ferve = Math.max(ferve, f);
          }
          const sua = pan.tampa && pan.temp > .45 && (pan.agua > .2 || tem) ? 1 : 0;
          vaporTampa[k] += (sua - vaporTampa[k]) * Math.min(1, dt * (sua ? .7 : 2));
          if (pan.tremeTampa > 0) pan.tremeTampa -= dt;
          if (pan.tampa && pan.agua > .2 && pan.temp > .85 && Math.random() < dt * 2) { pan.tremeTampa = .2; if (aqui) fx.vapor(pan.x + 70, pan.y - 62); }
        });
        // o liquidificador batendo: respingos coloridos lá dentro (os de fora são só enfeite)
        if (telaAgora === 'preparo' && m.liqui.batendo > 0 && Math.random() < dt * 9) fx.respingo(LP.liquidificador.x + (Math.random() - .5) * 60 * KL, LP.liquidificador.y - 250 * KL, m.corDe(m.liqui.ings, m.liqui.formas), 1);
        laco.chiado.volume(m.chiado() * .8 * perto);
        laco.fervura.volume(ferve * .7 * perto);
        laco.fogo.volume(m.fogo[0] || m.fogo[1] || m.forno.aceso ? .5 * perto : 0);
        laco.liqui.volume(m.liqui.batendo > 0 ? (telaAgora === 'preparo' ? .7 : .3) : 0);
      }

      // ---------------------------------------------------------------- o pedido, servir e a reação da Pipoca
      const R = COZ.receitas;
      let servindo = false, pedido = (params && params.pedido && R.obter(params.pedido)) || R.proximoPedido(), timerPlaca = 0;
      const agenda = [];                     // [quando (m.t), o que fazer]: os passos de quando a Pipoca prova
      const daqui = (seg, fn) => agenda.push([m.t + seg, fn]);
      const pratoSvg = dentro => `<svg viewBox="-84 -84 168 168" xmlns="${NS}">${dentro}</svg>`;
      const maiuscula = s => s[0].toUpperCase() + s.slice(1);
      /* O PASSO A PASSO EM IMAGENS (a criança não lê): cada passo é uma fileira "isto + isto ➜ ali". As figurinhas são os
         desenhos do próprio jogo, encolhidos (cada uma medida uma vez). O último passo é sempre o prato pronto e a sineta. */
      const ICONES = {
        tigela: () => A.tigela(), liquidificador: () => A.liquidificador('#FFB84A', .5), copo: () => A.copo('#FFB84A'), forno: () => A.forno(true),
        frigideira: () => A.lambidas(2, 0, 150) + A.frigideira({ semSombra: true }), panela: () => A.lambidas(2, 0, 135) + A.panela({ semSombra: true }),
        cortar: () => A.tabua() + `<g transform="translate(34 30) rotate(-58) scale(.9)">${A.faca()}</g>`,
        oleo: () => A.oleo(), manteiga: () => A.manteigueira(), tampa: () => A.tampa({ semSombra: true }), colher: () => A.colher(), espatula: () => A.espatula(),
        sineta: () => A.sineta(), massa: () => COZ.ING.panqueca.inteiro(), palitos: () => A.cortadorDePalitos(),
      };
      const iconeFeito = {};
      /** a figurinha `nome` (um ICONE, 'ing', 'ing:fatia' ou um svg já pronto em `desenho`) como um <svg> justo no desenho */
      function icone(nome, desenho) {
        if (!desenho && iconeFeito[nome]) return iconeFeito[nome];
        const partes = nome.split(':'), g = COZ.ING[partes[0]];
        const dentro = desenho || (ICONES[nome] ? ICONES[nome]() : g ? (partes[1] === 'fatia' ? g.pedaco(0) : partes[1] && g[partes[1]] ? g[partes[1]](0) : g.inteiro()) : '');
        const medidor = document.createElementNS(NS, 'svg');
        medidor.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible;visibility:hidden');
        medidor.innerHTML = `<g>${dentro}</g>`;
        document.body.appendChild(medidor);
        const b = medidor.firstChild.getBBox();
        medidor.remove();
        const svg = `<svg viewBox="${Math.floor(b.x - 4)} ${Math.floor(b.y - 4)} ${Math.ceil(b.width + 8)} ${Math.ceil(b.height + 8)}" xmlns="${NS}">${dentro}</svg>`;
        if (!desenho) iconeFeito[nome] = svg;
        return svg;
      }
      const SETA = `<svg viewBox="0 0 44 30" xmlns="${NS}"><path d="M5 15 H 34 M24 5 L 36 15 L 24 25" fill="none" stroke="#8A55C8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      function passosDe(rec) {
        const cx = U.el('div', { class: 'passos' });
        const pronto = rec.id === 'suco' ? icone('copo') : icone('', A.prato() + `<g transform="scale(.82)">${rec.prato()}</g>`);
        (rec.passos || []).concat([[[pronto], 'sineta']]).forEach((ps, k) => {
          const el = U.el('div', { class: 'passo' }, U.el('span', { class: 'n', text: String(k + 1) }));
          ps[0].forEach((nome, i) => { if (i) el.appendChild(U.el('span', { class: 'mais', text: '+' })); el.appendChild(U.el('span', { class: 'ic', html: nome[0] === '<' ? nome : icone(nome) })); });
          el.append(U.el('span', { class: 'seta', html: SETA }), U.el('span', { class: 'ic', html: icone(ps[1]) }));
          cx.appendChild(el);
        });
        return cx;
      }
      function mostrarPedido() {
        placa.classList.remove('resultado');
        if (!pedido) { placa.classList.add('some'); return; }
        pTag.textContent = 'SUA VEZ'; pFrase.textContent = 'A Pipoca quer ' + pedido.nome;
        pFig.innerHTML = pratoSvg(pedido.prato());
        pComo.innerHTML = ''; pComo.appendChild(passosDe(pedido)); pComo.title = pedido.como;
        pComo.classList.remove('aberta');
        placa.classList.remove('some');
      }
      function mostrarResultado(tag, frase, desenho) {
        clearTimeout(timerPlaca);
        placa.classList.add('resultado'); placa.classList.remove('some');
        pTag.textContent = tag; pFrase.textContent = frase; pFig.innerHTML = desenho ? pratoSvg(desenho) : '';
        pFig.style.display = desenho ? '' : 'none';
        timerPlaca = setTimeout(() => { if (!vivo) return; pFig.style.display = ''; mostrarPedido(); }, 4200);
      }
      pCartao.addEventListener('pointerdown', ev => { ev.stopPropagation(); if (!placa.classList.contains('resultado')) { tocar('clique'); pComo.classList.toggle('aberta'); } });

      const POSE = { delicia: 'comemora', queimado: 'ops', pimenta: 'surpresa', cru: 'ops', sal: 'pensa', maluca: 'danca', vazio: 'pensa' };
      /** A sineta (na mesa): a Pipoca come o que está no prato (os pedaços voam um a um até a boca dela), toma o suco do
       *  copo pelo canudo, e reage. A receita reconhecida entra no caderno. */
      function servir() {
        if (servindo) return;
        tocar('sino'); sinoEm = m.t;
        const noPrato = m.pecas.filter(p => p.em === 'prato'), suco = m.copo, sucoBom = !!suco && R.sucoBom(suco.ings);
        if (!noPrato.length && !suco) { rig.momento('pensa', 1400); mostrarResultado('OPA!', R.TEXTO.vazio, null); return; }
        const como = noPrato.length ? R.reacao(noPrato) : sucoBom ? 'delicia' : 'maluca', receita = R.reconhecer(noPrato);
        servindo = true;
        rig.momento('feliz', 700);
        let t = .35;
        if (noPrato.length) {
          daqui(.25, () => rig.falar(true));                                // mastiga
          noPrato.forEach((p, k) => {
            daqui(t + k * .16, () => { p.come = m.t; });
            daqui(t + k * .16 + .3, () => { m.tirar(p); tocar('gole'); fx.respingo(BOCA.x, BOCA.y + 14, '#FFE9B0', 3); });
          });
          t += noPrato.length * .16 + .6;
          daqui(t - .1, () => rig.falar(false));
        }
        if (suco) {
          daqui(t, () => { bebe = m.t; });
          daqui(t + .5, () => tocar('gole')); daqui(t + .85, () => tocar('gole'));
          daqui(t + 1.15, () => { m.copo = null; });
          t += 1.7;
        }
        daqui(t, () => {
          rig.momento(POSE[como], 2200);
          if (como === 'delicia') { tocar('acerto'); for (let k = 0; k < 3; k++) fx.brilho(BOCA.x + (k - 1) * 90, BOCA.y - 150); }
          else if (como === 'queimado') { for (let k = 0; k < 4; k++) fx.fumaca(BOCA.x, BOCA.y - 20); tocar('quase'); }
          else if (como === 'pimenta') { fx.respingo(BOCA.x, BOCA.y, '#FF7A3C', 10); fx.respingo(BOCA.x, BOCA.y, '#FFC93C', 6); tocar('tss'); }
          else tocar(como === 'maluca' ? 'piu' : 'quase');
          const novaDoPrato = receita && como !== 'sal' ? R.marcar(receita.id) : false, novaDoCopo = sucoBom ? R.marcar('suco') : false, nova = novaDoPrato || novaDoCopo;
          const eraOPedido = !!pedido && ((receita && receita.id === pedido.id && como === 'delicia') || (pedido.id === 'suco' && sucoBom));
          if (nova) { tocar('festa'); for (let k = 0; k < 4; k++) fx.brilho(1528 + (k - 2) * 30, 110); }
          const tag = nova ? 'RECEITA NOVA!' : eraOPedido ? 'É ISSO MESMO!' : 'PRONTO!';
          if (novaDoCopo && !novaDoPrato) mostrarResultado(tag, 'Hmmm! Suco!', R.obter('suco').prato());      // (a novidade foi o suco)
          else if (noPrato.length) mostrarResultado(tag, receita && como === 'delicia' ?'Hmmm! ' + maiuscula(receita.nome) + '!' : R.TEXTO[como], receita ? receita.prato() : novaDoCopo ? R.obter('suco').prato() : null);
          else mostrarResultado(tag, sucoBom ? R.TEXTO.suco : R.TEXTO.sucoMaluco, R.obter('suco').prato());
          if (eraOPedido || nova) pedido = (params && params.pedido && !eraOPedido && R.obter(params.pedido)) || R.proximoPedido();
          daqui(1.1, () => { servindo = false; });
        });
      }
      function passoAgenda() { for (let k = agenda.length - 1; k >= 0; k--) if (m.t >= agenda[k][0]) { const fn = agenda[k][1]; agenda.splice(k, 1); fn(); } }

      /** o caderno de receitas: as que já foram feitas, com o desenho do prato; as outras, uma interrogação */
      let caderno = null;
      function abrirCaderno() {
        if (caderno) return;
        const feitas = R.feitas(), n = R.LISTA.filter(q => feitas[q.id]).length;
        const grade = U.el('div', { class: 'grade' });
        R.LISTA.forEach(q => grade.appendChild(feitas[q.id] ? U.el('div', { class: 'rec' }, U.el('div', { class: 'prato', html: pratoSvg(q.prato()) }), maiuscula(q.nome)) :
          U.el('div', { class: 'rec falta' }, U.el('div', { class: 'prato', text: '?' }), '…')));
        const fechar = () => { if (caderno) { caderno.remove(); caderno = null; } };
        const b = PC.ui.botaoIcone('x', 'Fechar', fechar);
        caderno = U.el('div', { class: 'pc-coz-caderno', teste: 'coz-caderno-aberto' }, U.el('div', { class: 'livro' }, U.el('h2', { text: 'Caderno de receitas' }), U.el('div', { class: 'conta', text: n + ' de ' + R.LISTA.length }), b, grade));
        caderno.addEventListener('pointerdown', ev => { if (ev.target === caderno) fechar(); });
        raiz.appendChild(caderno);
      }

      // ---------------------------------------------------------------- pintar
      /* a VISTA: tudo é pintado em (vox + vk·x, voy + vk·y). No fogão e no preparo é 1:1; na mesa, a comida do prato é
         ampliada junto com ele; nas vagas da gaveta de tábua, encolhida. */
      let vk = 1, vox = 0, voy = 0;
      /** pinta a figurinha `chave` com o (0,0) dela em (x, y), girada (rad) e esticada */
      function fig(chave, x, y, rot = 0, sx = 1, sy = sx, op = 1) {
        const s = (vk > 1 && figsG[chave]) || figs[chave];
        if (!s) return;
        ctx.globalAlpha = op;
        // sem giro nem esticão (as panelas, as chamas, os utensílios parados): cópia ponto a ponto, em pontos inteiros
        // da tela — é o caminho rápido do navegador (medido: uma panela grande "reamostrada" a cada quadro derruba o ritmo)
        if (vk === 1 && rot === 0 && sx === 1 && sy === 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.c, Math.round(Q * (x + s.x)), Math.round(Q * (y + s.y))); return; }
        const c = Math.cos(rot), n = Math.sin(rot), q = Q * vk;
        ctx.setTransform(q * c * sx, q * n * sx, -q * n * sy, q * c * sy, Q * (vox + vk * x), Q * (voy + vk * y));
        ctx.drawImage(s.c, s.x, s.y, s.w, s.h);
      }
      const solto = () => { ctx.setTransform(Q * vk, 0, 0, Q * vk, Q * vox, Q * voy); ctx.globalAlpha = 1; };
      const vista = (k, ox, oy) => { vk = k; vox = ox; voy = oy; };

      /** pinta um pedaço. fora = { x, y, s }: noutro lugar e tamanho (a janela do forno, a vaga da gaveta) */
      function pintarPeca(p, fora) {
        const chave = p.ing + ':' + p.forma, noAr = p.z > 0 && !fora;
        const fy = noAr && !p.semVirar ? Math.max(.14, Math.abs(Math.cos(p.giro))) : 1;
        const lado = noAr && !p.semVirar && Math.cos(p.giro) < 0 ? 1 - p.lado : p.lado;
        let x = p.x, y = p.y - p.z * .25, s = (p.escala || 1) * (1 + p.z / 260);
        if (fora) { x = fora.x; y = fora.y; s = (p.escala || 1) * fora.s; }
        else if (p.come != null) {                                    // (na mesa: voando do prato até a boca da Pipoca)
          const u = lim((m.t - p.come) / .3, 0, 1), e = u * u, x0 = vox + vk * x, y0 = voy + vk * y;
          x = (x0 + (BOCA.x - x0) * e - vox) / vk; y = (y0 + (BOCA.y - y0) * e - Math.sin(u * Math.PI) * 50 - voy) / vk; s *= 1 - .6 * e;
        }
        if (p.treme && !fora) { x += Math.sin(m.t * 60 + p.id) * 1.6; y += Math.cos(m.t * 53 + p.id * 2) * 1.6; }
        if (noAr && p.z > 2) {                                        // a sombra se solta quando sobe
          solto(); ctx.globalAlpha = .2; ctx.fillStyle = T;
          ctx.beginPath(); ctx.ellipse(p.x + p.z * .3, p.y + p.z * .32, p.r * .95, p.r * .8, 0, 0, 6.3); ctx.fill();
        }
        const deita = (fora && fora.ay) || 1;                         // (no forno: vista de frente, deitada na grade)
        if (p.forma === 'inteiro') { fig(chave, x, y, deita < 1 ? 0 : p.a, s, s * fy * deita); return; }
        const e = Math.min(4, p.ck[p.lados === 2 ? lado : 0]), e0 = Math.floor(e), fr = e0 < 4 ? Math.max(0, (e - e0 - .72) / .28) : 0;
        // o ovo ainda mole treme feito gelatina quando a frigideira se mexe
        let sx = s, sy = s * fy * deita;
        if (p.ing === 'ovo' && p.forma === 'pedaco' && e < 1.4 && typeof p.em === 'object' && p.em) { const g = Math.min(.12, hip(p.em.vx, p.em.vy) / 4000 + hip(p.em.ax, p.em.ay) / 90000) * Math.sin(m.t * 26); sx *= 1 + g; sy *= 1 - g; }
        // o lado de baixo aparece numa beiradinha em volta (é assim que se vê que está dourando, ou queimando, por baixo)
        // (um aro na cor do estado de baixo: mais barato de pintar do que uma segunda figurinha por pedaço)
        if (p.lados === 2 && !noAr && !fora && typeof p.em === 'object' && p.em) {
          const eb = Math.floor(Math.min(4, p.ck[1 - lado]));
          if (eb > e0 && eb >= 2) { solto(); ctx.strokeStyle = COR_DE_BAIXO[eb]; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(x + 2, y + 3, p.r * .98, p.r * (p.classe === 'pesado' ? .8 : .98), p.a, 0, 6.3); ctx.stroke(); }
        }
        const a = p.forma === 'bolo' || deita < 1 ? 0 : p.a;
        fig(chave + ':' + e0, x, y, a, sx, sy);
        if (fr > 0) fig(chave + ':' + (e0 + 1), x, y, a, sx, sy, fr);
        if ((p.sal || p.pimenta) && !fora) {                          // os grãozinhos de tempero ficam à vista
          solto();
          const q = Math.min(10, p.sal), w = Math.min(10, p.pimenta);
          for (let k = 0; k < q + w; k++) { const g = (p.id * 7 + k * 2.4) % 6.283, d = ((k * 37 + p.id * 13) % 100) / 100 * p.r * .7 * s; ctx.fillStyle = k < q ? '#FFFFFF' : '#C0392B'; ctx.beginPath(); ctx.arc(x + Math.cos(g + p.a) * d, y + Math.sin(g + p.a) * d, 2.2, 0, 6.3); ctx.fill(); }
        }
      }
      function pintarPanela(pan, k) {
        const sobe = pan.alto, nome = pan.id === 'frig' ? 'frig' : 'panela', achata = pan.inclina > .02 ? 1 - pan.inclina * .1 : 1;   // (levantada, ela não cresce: só a sombra se afasta)
        fig(nome + ':sombra', pan.x + 9 + sobe * 16, pan.y + 11 + sobe * 20, 0, 1, 1, .17);
        fig(nome, pan.x, pan.y, 0, 1, achata);
        if (pan.id === 'frig') { if (pan.oleo > .03 && opc.oleo) fig('frig:oleo', pan.x, pan.y, 0, 1, achata, Math.min(1, pan.oleo * 1.2)); if (pan.temp > .05 && opc.quente) { ctx.globalCompositeOperation = 'lighter'; fig('frig:quente', pan.x, pan.y, 0, 1, achata, Math.min(1, pan.temp) * .7); ctx.globalCompositeOperation = 'source-over'; } }   // (o brilho quente soma luz)
        else if (pan.agua > .03 && opc.agua) fig('panela:agua', pan.x - pan.vx * .012, pan.y - pan.vy * .012, 0, 1, achata, Math.min(1, pan.agua * 1.3));
        for (const p of m.pecas) if (p.em === pan && !p.pega) pintarPeca(p);
        if (pan.agua > .2 && opc.agua) { solto(); ctx.globalAlpha = .26 * pan.agua; ctx.fillStyle = '#8FD3F2'; ctx.beginPath(); ctx.arc(pan.x, pan.y, 114, 0, 6.3); ctx.fill(); }   // a comida fica debaixo d'água
        if (pan.tampa) {
          const tr = pan.tremeTampa > 0 ? Math.sin(m.t * 70) * 2.4 : 0;
          fig('tampa', pan.x + tr, pan.y - Math.abs(tr));
          if (vaporTampa[k] > .02) { solto(); ctx.globalAlpha = .6 * vaporTampa[k]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(pan.x, pan.y, 110, 0, 6.3); ctx.fill(); }
        }
      }
      function pintarFerramenta(f) {
        if (f.naPanela) return;
        // (a figurinha já vem no tamanho e no giro de casa: aqui só entra o giro A MAIS; gira em volta do pivô)
        const P = pivoDe(f), a = f.rot * Math.PI / 180, px = P.x, py = P.y - f.alto * 10;
        const c = Math.cos(a), s = Math.sin(a), ox = -f.pivo[0] * f.k, oy = -f.pivo[1] * f.k;
        if (f.id === 'tampa') fig('tampa:sombra', f.x + 9 + f.alto * 14, f.y + 11 + f.alto * 18, 0, 1, 1, .17);
        const am = f.aperto > 0 ? 1 - Math.sin(f.aperto / .22 * Math.PI) * .1 : 1;                 // (o cortador amassa um instante quando corta)
        fig(f.id, px + ox * c - oy * s, py + ox * s + oy * c, (f.rot - (f.casa.rot || 0)) * Math.PI / 180, am, 2 - am);
      }
      const opc = { suave: true, oleo: true, quente: true, agua: true, miudos: true, nuvens: true, lambe: true };
      /** o que fica por cima de tudo numa tela: os miúdos, a comida no ar, o que está na mão e as nuvens */
      function porCima(qual) {
        solto(); if (opc.miudos) fx.desenharMiudos(ctx);
        for (const p of m.pecas) if (p.tela === qual && p.em === null && !p.pega) pintarPeca(p);
        FERR.forEach(f => { if (f.tela === qual && f.pega) pintarFerramenta(f); });
        for (const p of m.pecas) if (p.tela === qual && p.pega) pintarPeca(p);
        solto(); if (opc.nuvens) fx.desenharNuvens(ctx);
      }
      /** a figurinha de uma comida que foi posta no liquidificador ou na tigela (a de verdade: a fatia, o legume inteiro...),
       *  encolhida para caber num círculo de raio r. (O ovo inteiro, lá dentro, já aparece quebrado.) */
      function miniatura(ing, forma, x, y, r, rot = 0, op = 1, estado = 0) {
        const g = COZ.ING[ing];
        if (!g) return;
        if (ing === 'ovo' && forma === 'inteiro') forma = 'pedaco';
        const chave = forma === 'inteiro' || !g[forma] ? ing + ':inteiro' : ing + ':' + forma + ':' + lim(Math.floor(estado), 0, 4), s = figs[chave];
        if (!s) return;
        // (cabe pelo tamanho REAL do desenho, o lado maior: a cenoura inteira é comprida e, medida pelo raio, saía do copo)
        fig(chave, x, y, rot, Math.min(1.5, 2 * r / Math.max(s.w - 20, s.h - 20)), undefined, op);
      }

      /* O COPO DO LIQUIDIFICADOR tem física própria (só para ver: quem manda no que entrou é o mundo). Cada coisa que entra
         cai lá dentro NO TAMANHO DELA (o que é comprido, como a cenoura e a banana inteiras, entra em pé), bate no fundo e
         nas paredes de vidro, e as coisas se empilham umas nas outras. Batendo, tudo rodopia e some no suco.
         jarra = [{ chave, x, y (em volta do pé do liquidificador), vx, vy, r, a (giro), w, esc }] */
      const jarra = [];
      /** a meia largura de dentro do copo na altura y (ele é mais largo em cima) */
      const meiaLargura = y => (38 + 12 * lim((-78 * KL - y) / (162 * KL), 0, 1)) * KL;
      /* COMO CADA COISA ENTRA NO COPO (o mundo só sabe o que entrou; aqui é o que se vê):
           - fatias e legumes inteiros: como são, 10% menores (assim cabe mais, e mal se nota);
           - a tigelinha de MILHO: não entra a tigela — caem os grãos, um a um;
           - o OVO inteiro: quebra na boca do copo e cai a clara com a gema;
           - o BIFE entra também (a cozinha é livre): o suco fica marrom e a Pipoca acha maluco;
           - a tigelinha de MASSA: despeja — vira um caldo no fundo do copo (caldos), e não uma tigela lá dentro. */
      const caldos = [];
      let despejo = -9, caldoAlto = 0;       // quando a massa começou a ser despejada; a altura do caldo agora (sobe aos poucos)
      let tampa = 0, tampaAte = 0;           // quanto a tampa do copo está aberta (0 a 1); fica aberta até (m.t)
      let naJarra = 0;                       // quantas coisas do mundo já estão representadas aqui
      function corpoNaJarra(chave, xMundo, k = 1, atraso = 0) {
        const s = figs[chave], w = s ? s.w - 20 : 60, h = s ? s.h - 20 : 60, curto = Math.min(w, h), comprido = Math.max(w, h) > curto * 1.35;
        const esc = .9 * k * Math.min(1, 84 * KL / curto);            // (só encolhe mais o que não passaria pela boca do copo)
        jarra.push({ nasceu: m.t, chave, esc, r: curto / 2 * esc * .86, x: lim(xMundo - LP.liquidificador.x, -26 * KL, 26 * KL) + (Math.random() - .5) * 20, y: -238 * KL - atraso * 500, vx: (Math.random() - .5) * 90, vy: 160,
          a: comprido ? (w > h ? 1.5708 : 0) + (Math.random() - .5) * .35 : Math.random() * 6.283, w: comprido ? 0 : (Math.random() - .5) * 7, comprido });
      }
      function porNaJarra(ing, forma, xMundo, estado = 0) {
        const g = COZ.ING[ing];
        naJarra++;
        if (!g) return;
        if (ing === 'milho' && forma === 'inteiro') { for (let k = 0; k < 14; k++) corpoNaJarra('milho:pedaco:0', xMundo, 1.25, k * .05); tocar('chocalho'); return; }
        if (ing === 'panqueca' && forma === 'inteiro') { caldos.push('#F3CF6E'); despejo = m.t; tocar('gole'); tocar('splash'); return; }
        if (ing === 'ovo' && forma === 'inteiro') { corpoNaJarra('ovo:pedaco:0', xMundo, .8); tocar('ovoQuebra'); return; }
        // (como ela ESTÁ: a carne assada entra assada, e não crua)
        corpoNaJarra(forma === 'inteiro' || !g[forma] ? ing + ':inteiro' : ing + ':' + forma + ':' + lim(Math.floor(estado), 0, 4), xMundo);
      }
      /** a pilha de dentro do copo ainda deixa essa coisa passar pela boca? (o mundo pergunta antes de deixar entrar) */
      m.cabeNoCopo = p => {
        const g = COZ.ING[p.ing], chave = p.forma === 'inteiro' || !g[p.forma] ? p.ing + ':inteiro' : p.ing + ':' + p.forma + ':0', s = figs[chave];
        const alto = p.forma === 'inteiro' && (p.ing === 'milho' || p.ing === 'panqueca') ? 36 * KL : s ? Math.min(s.w, s.h) - 20 : 60;
        let topo = -84 * KL - Math.min(150, 46 * caldos.length) * KL;
        // (só o que já ASSENTOU: o que acabou de entrar ainda está lá em cima, caindo, e não é pilha. Antes contava, o copo
        // parecia cheio logo depois de cada coisa cair, e a tábua desistia de despejar no meio)
        jarra.forEach(o => { if (m.t - o.nasceu > .7 && Math.abs(o.vy) < 260) topo = Math.min(topo, o.y - o.r); });
        return topo + 238 * KL >= alto * .7;
      };
      function passoJarra(dt) {
        const lq = m.liqui, bate = lq.batendo > 0, chao = -84 * KL;
        /* A TAMPA abre quando alguma coisa vai entrar: um pedaço na mão chegando perto da boca do copo, a tábua encostada
           despejando, e um instante depois de cada coisa cair. Batendo, fica fechada. */
        const boca = { x: LP.liquidificador.x, y: LP.liquidificador.y - 200 * KL };
        let pede = m.tabua.zona === 'liqui' || m.tabua.para === 'liqui';
        if (!pede) dedos.forEach(d => { if (d.tipo === 'peca' && d.alvo.tela === 'preparo' && hip(d.alvo.x - boca.x, d.alvo.y - boca.y) < 190 * KL) pede = true; });
        // (também enquanto alguma coisa ainda está no ar por cima do copo, ou caindo lá dentro sem ter assentado)
        if (!pede) pede = m.pecas.some(p => p.em === null && !p.pega && p.tela === 'preparo' && (p.paraOnde === 'liqui' || hip(p.x - boca.x, p.y - boca.y) < 150 * KL)) ||
          jarra.some(o => o.y < -150 * KL && Math.abs(o.vy) > 120);
        /* UM movimento só: abre quando alguma coisa vai entrar e só fecha depois de MEIO SEGUNDO sem nada pedindo. (Antes
           cada motivo valia sozinho: soltar o pedaço mandava fechar, ele cair lá dentro mandava abrir de novo, e a tampa
           ficava abrindo e fechando.) */
        if (pede && !bate) tampaAte = m.t + .5;
        const quer = !bate && m.t < tampaAte;
        if (quer && tampa < .05 && telaAgora === 'preparo') tocar('clique');
        tampa += ((quer ? 1 : 0) - tampa) * Math.min(1, dt * (quer ? 16 : 8));
        if (!quer && tampa < .02) tampa = 0;
        caldoAlto += (Math.min(150, 46 * caldos.length) - caldoAlto) * Math.min(1, dt * 4);
        if (!lq.ings.length) { jarra.length = 0; caldos.length = 0; naJarra = 0; caldoAlto = 0; return; }
        while (naJarra < lq.ings.length) porNaJarra(lq.ings[naJarra], (lq.formas || [])[naJarra] || 'pedaco', LP.liquidificador.x, (lq.estados || [])[naJarra] || 0);   // (posto por fora, sem cair)
        for (let v = 0; v < 2; v++) {
          const h = dt / 2;
          jarra.forEach((o, k) => {
            o.vy += 1700 * h;
            if (bate) { o.vx += Math.sin(m.t * 19 + k * 2.3) * 5200 * h; o.vy -= (1500 + 1900 * Math.abs(Math.sin(m.t * 13 + k))) * h; o.w += Math.sin(m.t * 7 + k) * 60 * h; }
            o.x += o.vx * h; o.y += o.vy * h;
            if (!o.comprido || bate) o.a += o.w * h;
            if (o.y > chao - o.r) { o.y = chao - o.r; o.vy *= -.22; o.vx *= .8; o.w *= .7; }
            if (o.y < -236 * KL + o.r && bate) { o.y = -236 * KL + o.r; o.vy = Math.abs(o.vy) * .3; }
            const m2 = Math.max(0, meiaLargura(o.y) - o.r);
            if (o.x > m2) { o.x = m2; o.vx *= -.3; } else if (o.x < -m2) { o.x = -m2; o.vx *= -.3; }
          });
          for (let i = 0; i < jarra.length; i++) for (let j = i + 1; j < jarra.length; j++) {
            const a = jarra[i], b = jarra[j], dx = b.x - a.x, dy = b.y - a.y, soma = (a.r + b.r) * .92, d = Math.hypot(dx, dy) || 1;
            if (d >= soma) continue;
            const nx = dx / d, ny = dy / d, o = (soma - d) / 2;
            a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
            const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny;
            if (va > vb) { const me = (va + vb) / 2; a.vx += (me - va) * nx * 1.2; a.vy += (me - va) * ny * 1.2; b.vx += (me - vb) * nx * 1.2; b.vy += (me - vb) * ny * 1.2; }
          }
        }
      }
      /** o liquidificador (maior: KL): o que está no copo, no tamanho de verdade, e, batendo, o suco tomando conta */
      function pintarLiquidificador() {
        const B = LP.liquidificador, lq = m.liqui, n = lq.ings.length, bate = lq.batendo > 0;
        const x = B.x + (bate ? Math.sin(m.t * 90) * 2.6 : 0), y = B.y + (bate ? Math.cos(m.t * 71) * 1.4 : 0);
        fig('liqui', x, y);
        if (n) {
          // (o que está no copo é recortado pelo vidro: nada aparece para fora dele)
          solto(); ctx.save();
          ctx.beginPath(); ctx.moveTo(x - 47 * KL, y - 240 * KL); ctx.lineTo(x + 47 * KL, y - 240 * KL); ctx.lineTo(x + 37 * KL, y - 81 * KL); ctx.lineTo(x - 37 * KL, y - 81 * KL); ctx.closePath(); ctx.clip();
          const u = bate ? lim(1 - lq.batendo / 2.2, 0, 1) : 0;
          if (caldos.length && !bate) {
            /* a MASSA despejada: um fio grosso cai da boca do copo por meio segundo, e o caldo amarelo sobe no fundo, com a
               beirada de cima mais escura e um brilho (antes era uma faixa clarinha parada, que nem se via) */
            const alto = caldoAlto * KL, lg = (38 + 12 * alto / (162 * KL)) * KL, topo = y - 82 * KL - alto, caindo = m.t - despejo < .55;
            solto();
            if (caindo) { const larg = 16 * KL * Math.sin(Math.min(1, (m.t - despejo) / .55) * Math.PI) + 6; ctx.fillStyle = caldos[0]; ctx.fillRect(x - larg / 2 + Math.sin(m.t * 30) * 2, y - 240 * KL, larg, 240 * KL - 82 * KL - alto + 6); }
            ctx.fillStyle = caldos[0]; ctx.globalAlpha = .97;
            ctx.beginPath(); ctx.moveTo(x - lg, topo); ctx.quadraticCurveTo(x, topo - (caindo ? 12 : 6), x + lg, topo); ctx.lineTo(x + 38 * KL, y - 82 * KL); ctx.lineTo(x - 38 * KL, y - 82 * KL); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1; ctx.strokeStyle = '#D9A93C'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - lg, topo); ctx.quadraticCurveTo(x, topo - (caindo ? 12 : 6), x + lg, topo); ctx.stroke();
            ctx.strokeStyle = '#FFF3C4'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - lg * .6, topo + 14); ctx.lineTo(x - lg * .15, topo + 12); ctx.stroke();
          }
          jarra.forEach(o => fig(o.chave, x + o.x, y + o.y, o.a, o.esc * (1 - u * .55), undefined, Math.max(0, 1 - u * 1.4)));
          if (bate) {
            const nivel = Math.min(.92, .3 + .1 * n), topo = y - (84 + 150 * nivel) * KL, lg = (40 + 12 * nivel) * KL, onda = Math.sin(m.t * 22) * 9;
            solto(); ctx.globalAlpha = .45 + .5 * Math.min(1, u * 1.6); ctx.fillStyle = m.corDe(lq.ings, lq.formas);
            ctx.beginPath(); ctx.moveTo(x - lg, topo + onda); ctx.quadraticCurveTo(x, topo - 16 - onda, x + lg, topo - onda); ctx.lineTo(x + 38 * KL, y - 82 * KL); ctx.lineTo(x - 38 * KL, y - 82 * KL); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fff';
            for (let k = 0; k < 6; k++) { const v = (m.t * 1.7 + k * .19) % 1; ctx.globalAlpha = .55 * (1 - v); ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.1 + m.t * 9) * 30 * KL, y - (92 + v * 150 * nivel) * KL, 3 + k % 3 * 1.6, 0, 6.3); ctx.fill(); }
            ctx.globalAlpha = 1;
          }
          ctx.restore();
        }
        fig('liqui:frente', x, y);
        fig('liqui:tampa', x + 58 * KL, y - 251 * KL, 1.25 * tampa);   // (aberta, ela levanta pela dobradiça, do lado da alça)
      }
      /** a tigela: o que foi posto nela; e a dica de que falta o ovo (um ovo piscando por cima) */
      function pintarTigela() {
        const G = LP.tigela, ings = m.tigela.ings;
        if (ings.length) {
          ings.forEach((ing, k) => { const a = k * 1.05 + .4, d = ings.length > 1 ? 30 : 0; miniatura(ing, (m.tigela.formas || [])[k] || 'pedaco', G.x + Math.cos(a) * d, G.y + Math.sin(a) * d, 30, k * 1.3, 1, (m.tigela.estados || [])[k] || 0); });
        }
        if (m.t < dicaOvo) {
          const u = dicaOvo - m.t, pisca = .55 + .45 * Math.sin(m.t * 9);
          fig('ovo:inteiro', G.x + 14, G.y - 118 - Math.abs(Math.sin(m.t * 5)) * 12, 0, .8, .8, Math.min(1, u * 2) * pisca);
          solto(); ctx.globalAlpha = Math.min(1, u * 2); ctx.strokeStyle = T; ctx.lineWidth = 9; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(G.x - 62, G.y - 118); ctx.lineTo(G.x - 30, G.y - 118); ctx.moveTo(G.x - 46, G.y - 134); ctx.lineTo(G.x - 46, G.y - 102); ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      function pintarPreparo() {
        const tb = m.tabua;
        /** a tábua com o que está em cima dela (levantada, sobe um pouco; despejando na bandeja, inclina para ela) */
        const pintarTabua = () => { const inc = tb.inclina > .02 ? tb.inclina : 0; fig('tabua', tb.x, tb.y - tb.alto * 8, inc * (tb.para === 'lixo' ? -.05 : .035), 1 - inc * .05, 1); for (const p of m.pecas) if (p.em === 'tabua' && !p.pega) pintarPeca(p); };
        const tabuaFora = tb.pega || hip(tb.x - LP.tabua.x, tb.y - LP.tabua.y) > 12;       // (levada até a bandeja, fica por cima de tudo)
        if (!tabuaFora) pintarTabua();
        for (const p of m.pecas) if (p.tela === 'preparo' && (p.em === 'bandeja' || p.em === 'bancada') && !p.pega) pintarPeca(p);
        pintarTigela();
        pintarLiquidificador();
        if (m.copo) fig('copo', LP.copo.x, LP.copo.y, 0, .8);
        FERR.forEach(f => { if (f.tela === 'preparo' && !f.pega) pintarFerramenta(f); });
        if (tabuaFora) pintarTabua();
        // a faca encaixada num legume: a linha tracejada de onde vai o corte
        const fk = ferr('faca');
        if (fk.pega && fk.alvo) {
          const p = fk.alvo, x = p.x + p.r * .22;
          solto(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.setLineDash([9, 11]); ctx.globalAlpha = .95;
          ctx.beginPath(); ctx.moveTo(x, p.y - p.r - 10); ctx.lineTo(x, p.y + p.r + 10); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 1;
        }
        porCima('preparo');
      }

      /** a figurinha de uma vaga da gaveta de tábua: a tabuinha com o grupo em cima, em miniatura (refeita só quando o grupo muda) */
      const vagas = [];
      function figurinhaDaVaga(k, g) {
        const assin = g.chave + '×' + g.pecas.length + (figs.tabuinha ? '' : '?');
        let v = vagas[k];
        if (!v) { v = vagas[k] = { c: document.createElement('canvas'), assin: '' }; v.c.width = Math.ceil(LF.gaveta.vaga * Q); v.c.height = Math.ceil((LF.gaveta.a - 62) * Q); }
        if (v.assin === assin) return v.c;
        v.assin = assin;
        const fora = ctx, cx = v.c.width / 2 / Q, cy = v.c.height / 2 / Q;
        ctx = v.c.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, v.c.width, v.c.height);
        vista(.72, cx - 4, cy); fig('tabuinha', 0, 0);
        vista(.62, cx - 10, cy);
        g.pecas.slice(0, 6).forEach((p, i) => { const a = i * 2.4, d = g.pecas.length > 1 ? 24 + (i > 3 ? 14 : 0) : 0; pintarPeca(p, { x: Math.cos(a) * d, y: Math.sin(a) * d * .75, s: 1 }); });
        ctx.globalAlpha = 1;
        ctx = fora; vista(1, 0, 0);
        return v.c;
      }
      function pintarFogao() {
        const fase = Math.floor(m.t * 11) % 3, F = LF.forno;
        // as bocas acesas: a chama (ou as pontinhas dela em volta da panela) e a tecla acesa do seletor
        LF.bocas.forEach((b, k) => {
          const nv = m.fogo[k];
          if (!nv) return;
          const pan = m.panelas.find(o => o.boca === k);
          if (opc.lambe || !pan) fig(pan ? `lambe:${pan.Rext}:${nv}:${fase}` : `chama:${nv}:${fase}`, b.x, b.y);
          fig(`seletor:${nv}`, LF.seletores[k].x, LF.seletores[k].y);
        });
        // o forno: a luz acende aos poucos; o que está assando aparece pela janela
        const quente = Math.min(1, m.forno.temp * 1.4), aberto = Math.min(1, porta * 1.6);
        if (m.forno.temp > .03) fig('forno:1', F.x, F.y, 0, 1, 1, quente);
        // (aberto: a boca do forno aparece inteira, com a grade; a porta deita para a frente)
        if (porta > .02) { fig('forno:dentro:0', F.x, F.y, 0, 1, 1, aberto); if (m.forno.temp > .03) fig('forno:dentro:1', F.x, F.y, 0, 1, 1, aberto * quente); }
        // a comida fica DEITADA na grade, numa assadeira, e aparece pela janela ou pela boca aberta. Cada coisa tem o seu
        // desenho VISTO DE LADO (ingredientes-forno.js); só o que não tem (raro) usa o de cima, achatado
        const la = m.pecas.filter(p => p.em === 'forno');
        if (la.length) {
          const larg = Math.min(92, 34 + la.length * 26);
          solto(); ctx.fillStyle = T; ctx.beginPath(); ctx.ellipse(F.x, F.y - 47, larg + 4, 13, 0, 0, 6.3); ctx.fill();
          ctx.fillStyle = '#C3CEDC'; ctx.beginPath(); ctx.ellipse(F.x, F.y - 50, larg, 10, 0, 0, 6.3); ctx.fill();
          ctx.fillStyle = '#E4EBF5'; ctx.beginPath(); ctx.ellipse(F.x, F.y - 52, larg - 8, 6.5, 0, 0, 6.3); ctx.fill();
        }
        la.forEach((p, k) => {
          const x = F.x + (k - (la.length - 1) / 2) * Math.min(56, 150 / la.length), s = la.length > 2 ? .52 : .66, e = Math.min(4, Math.floor(p.ck[0]));
          const lado = p.ing + ':lado:' + p.forma + ':' + e, fr = e < 4 ? Math.max(0, (p.ck[0] - e - .72) / .28) : 0;
          if (!figs[lado]) { pintarPeca(p, { x, y: F.y - 56, s, ay: .42 }); return; }
          fig(lado, x, F.y - 51, 0, s);
          if (fr > 0) fig(p.ing + ':lado:' + p.forma + ':' + (e + 1), x, F.y - 51, 0, s, s, fr);
        });
        if (la.length && m.forno.temp > .03) { solto(); ctx.globalAlpha = .2 * m.forno.temp * (1 - aberto); ctx.fillStyle = '#FF9A3C'; ctx.fillRect(F.x - 98, F.y - 110, 196, 78); ctx.globalAlpha = 1; }
        if (porta > .02) fig('forno:porta', F.x, F.y - 14, 0, 1, Math.max(.06, porta));
        fig('prato', m.prato.x, m.prato.y);
        for (const p of m.pecas) if (p.em === 'prato' && !p.pega) pintarPeca(p);
        // a gaveta de tábua: cada grupo da bandeja na sua vaga
        m.grupos().forEach((g, k) => {
          const v = A.vagaDaTabua(k), c = figurinhaDaVaga(k, g);
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
          ctx.drawImage(c, Math.round(Q * v.x - c.width / 2), Math.round(Q * v.y - c.height / 2));
        });
        for (const p of m.pecas) if (p.tela === 'fogao' && p.em === 'bancada' && !p.pega) pintarPeca(p);
        const naMao = m.panelas.filter(o => o.pega), pousadas = m.panelas.filter(o => !o.pega);
        pousadas.forEach(pan => pintarPanela(pan, m.panelas.indexOf(pan)));
        FERR.forEach(f => { if (f.tela === 'fogao' && !f.pega) pintarFerramenta(f); });
        naMao.forEach(pan => pintarPanela(pan, m.panelas.indexOf(pan)));
        // a tabuinha que saiu da gaveta, com o que leva (despejando, inclina)
        const t = m.tabuinha;
        if (t) {
          const inc = t.inclina > .02 ? t.inclina : 0, rot = Math.abs(t.rot || 0) > .004 ? t.rot : 0;      // (encostada na panela, ela vira a ponta para dentro)
          fig('tabuinha', t.x, t.y, rot, 1 - inc * .07, 1);
          for (const p of m.pecas) if (p.em === 'tabuinha') pintarPeca(p);
        }
        porCima('fogao');
      }
      function pintarMesa() {
        const P = LM.prato, C = LM.copo, S = LM.sineta;
        fig('pratoG', P.x, P.y);
        // o copo: vazio, com suco, ou indo até a boca da Pipoca (ela toma pelo canudo) e voltando vazio
        if (bebe) {
          const u = m.t - bebe, ida = lim(u / .4, 0, 1), volta = lim((u - 1.25) / .4, 0, 1), e = ida * ida * (3 - 2 * ida) * (1 - volta * volta * (3 - 2 * volta));
          fig(m.copo && figs.copo ? 'copo' : 'copo:vazio', C.x + (BOCA.x - 72 - C.x) * e, C.y + (BOCA.y + 56 - C.y) * e, 0, 1 + .15 * e);
          if (u > 1.7) bebe = 0;
        } else fig(m.copo && figs.copo ? 'copo' : 'copo:vazio', C.x, C.y);
        const bal = m.t - sinoEm < .7 ? Math.sin((m.t - sinoEm) * 38) * .2 * (1 - (m.t - sinoEm) / .7) : 0;
        fig('sineta', S.x, S.y, bal);
        // a comida do prato, ampliada junto com ele
        vista(KP, P.x - m.prato.x * KP, P.y - m.prato.y * KP);
        for (const p of m.pecas) if (p.em === 'prato' && p.come == null) pintarPeca(p);
        for (const p of m.pecas) if (p.em === 'prato' && p.come != null) pintarPeca(p);
        vista(1, 0, 0);
        solto(); if (opc.miudos) fx.desenharMiudos(ctx);
        if (opc.nuvens) fx.desenharNuvens(ctx);
      }
      function pintar() {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
        ctx.imageSmoothingEnabled = opc.suave;
        vista(1, 0, 0);
        if (telaAgora === 'preparo') pintarPreparo(); else if (telaAgora === 'fogao') pintarFogao(); else pintarMesa();
      }

      // ---------------------------------------------------------------- o laço
      let lentos = 0;
      function passo(dt) {
        m.passo(dt / 2); m.passo(dt / 2);
        passoAgenda(); passoFerramentas(dt); passoJarra(dt); passoForno(dt); passoEfeitos(dt); passoSetas(); fx.passo(dt);
      }
      function quadro(agora) {
        if (!vivo) return;
        raf = requestAnimationFrame(quadro);
        const dt = Math.min(.05, (agora - antes) / 1000 || .016);
        antes = agora;
        // (aparelho que não dá conta: menos nuvens; a física continua inteira)
        lentos = dt > .036 ? lentos + 1 : Math.max(0, lentos - .5);
        if (lentos > 24) { lentos = 0; fx.limitar(60); }
        passo(dt); pintar();
      }
      tela.addEventListener('pointerdown', aoDescer);
      tela.addEventListener('pointermove', aoMover);
      tela.addEventListener('pointerup', aoSubir);
      tela.addEventListener('pointercancel', aoSubir);

      arrumar();
      const desenhos = listaDeDesenhos();
      desenhos.forEach(d => { svgDe[d[0]] = d[1]; });
      fazerFigurinhas(desenhos, Q).then(f => {
        if (!vivo) return;
        figs = f;
        // (cada figurinha é pintada uma vez já agora: a primeira pintura de cada uma custa mais, e assim esse custo
        // não cai no meio da brincadeira, quando a comida muda de estado)
        Object.keys(figs).forEach(k => fig(k, 800, 450));
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
        pronto = true; antes = performance.now();
        mostrarPedido();
        raf = requestAnimationFrame(quadro);
      });

      // ---------------------------------------------------------------- testes (só no navegador)
      if (PC.debug) PC.debug.cozinhar = () => ({
        m, fx, FERR, ctx, opc, servir, K, placa: () => ({ tag: pTag.textContent, frase: pFrase.textContent, some: placa.classList.contains('some') }), pronto: () => pronto, figurinhas: () => Object.keys(figs).length, get Q() { return Q; },
        /** em que tela está; ir para outra (sem a animação de entrada) */
        tela: () => telaAgora, ir: qual => irPara(qual, true), servindo: () => servindo,
        /** o meio da vaga k: da geladeira (preparo) e da gaveta de tábua (fogão) */
        vagaDaGeladeira: k => vagaG(typeof k === 'string' ? GELADEIRA.indexOf(k) : k), vagaDaTabua: k => A.vagaDaTabua(k),
        /** anda o tempo sem esperar (segundos), pintando no fim */
        avancar(seg) { for (let k = 0; k < seg * 60; k++) passo(1 / 60); pintar(); return m.t; },
        /** põe um pedaço: onde = 'frig' | 'panela' | 'prato' | 'fogao' (a bancada do fogão) | 'tabua' | 'bandeja' | 'bancada' (a do preparo) */
        por(ing, forma, onde, dx = 0, dy = 0) {
          const pan = onde === 'frig' ? m.frig : onde === 'panela' ? m.panela : null, noFogao = !!pan || onde === 'prato' || onde === 'fogao';
          const c = pan || (onde === 'tabua' ? m.tabua : onde === 'prato' ? m.prato : onde === 'bandeja' ? LP.bandeja : onde === 'fogao' ? { x: 1180, y: 250 } : { x: 800, y: 250 });
          return m.novaPeca(ing, forma, c.x + dx, c.y + dy, { em: pan || (onde === 'fogao' ? 'bancada' : onde), tela: noFogao ? 'fogao' : 'preparo' });
        },
        /** quanto custa um quadro (ms): o mundo e os efeitos, e a pintura */
        medir(n = 60) { let t0 = performance.now(); for (let k = 0; k < n; k++) passo(1 / 60); const a = (performance.now() - t0) / n; t0 = performance.now(); for (let k = 0; k < n; k++) pintar(); return { passo: Math.round(a * 100) / 100, pintar: Math.round((performance.now() - t0) / n * 100) / 100 }; },
        resumo: () => m.pecas.map(p => ({ ing: p.ing, forma: p.forma, tela: p.tela, em: p.em && p.em.id || p.em, ck: p.ck.map(v => Math.round(v * 100) / 100), lado: p.lado, z: Math.round(p.z) })),
        /** quadros por segundo medidos em `seg` segundos */
        fps: (seg = 3) => new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < seg * 1000) requestAnimationFrame(f); else ok(Math.round(n / ((performance.now() - t0) / 1000))); }; requestAnimationFrame(f); }),
      });

      return {
        voltar() { if (caderno) { caderno.remove(); caderno = null; return true; } PC.telas.ir('livre', { lugar: (params && params.de) || 'casa' }); return true; },
        destruir() {
          vivo = false; cancelAnimationFrame(raf); clearTimeout(timerPlaca);
          Object.keys(laco).forEach(k => laco[k].parar());
          urls.forEach(u => URL.revokeObjectURL(u));
          soltarGrandes();
          if (rig && rig.destruir) rig.destruir();
          if (PC.debug) PC.debug.cozinhar = null;
        },
      };
    },
  });
})();
