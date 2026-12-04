/* Mundo da Pipoca — tela "livre": a Casa da Pipoca (o Brincar livre novo; PROJETO.md, seção 4, item 6).
   Uma casa de dois andares com quintal, bem maior que a tela (CASA.W × CASA.H, js/casa/base.js). A criança:
     - passeia pela casa arrastando o dedo no vazio (para os lados e para cima e para baixo), com inércia;
     - toca no mapinha (canto de cima) para ir direto a um lugar;
     - tira coisas do baú (embaixo): arrasta a cartinha para cima e solta na casa. Móveis assentam no chão do andar
       onde foram soltos; coisas "soltas" (quadros, enfeites, coisas em cima dos móveis) ficam onde foram soltas;
     - arrasta qualquer coisa da casa para mudar de lugar (perto da borda, a casa passeia junto);
     - guarda: solta a coisa em cima do baú;
     - toca numa coisa: ela pula e a Pipoca diz o nome; toca na Pipoca: ela pula e fala.
   A Pipoca viva (PC.pipoca.criar) mora na casa e também pode ser arrastada.
   A casa fica guardada no aparelho (PC.dados.extra(C.chave)) do jeito que a criança deixou.
   Nesta primeira etapa o baú tem todos os itens; na próxima, só os que a criança ganhou nas estações (figurinhas).
   data-teste: voltar, mapinha, bau, alca-bau, aba-moveis, aba-brinquedos, aba-enfeites, carta-<id>, item-<id>, pipoca. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util;
  const VERSAO = 1;
  const TELA = { l: 1600, a: 900 };
  const BAU = 176;                   // altura do baú aberto
  const BAU_FECHADO = 30;            // só a alça aparece
  const BORDA_AUTO = 130;            // arrastando uma coisa perto da borda, a casa passeia junto
  const ABAS = [
    { id: 'moveis', icone: 'sofa', cor: '#FF7A6B' },
    { id: 'brinquedos', icone: 'bola', cor: '#2EC4B6' },
    { id: 'enfeites', icone: 'quadroFlor', cor: '#FFC93C' },
    { id: 'bichos', icone: 'bicho-fig20', cor: '#9B7BFF' },
  ];
  const Maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
  // madeira do baú: três tábuas com veios e preguinhos (um pedaço de 640 px que se repete na largura)
  const svgUrl = svg => 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  const MADEIRA_BAU = svgUrl((() => {
    const H = BAU + 40, T = '#3A2A5A';
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 ${H}" width="640" height="${H}"><rect width="640" height="${H}" fill="#A9703F"/>`;
    const tabuas = [[22, 78], [78, 136], [136, H]];
    tabuas.forEach(([y0, y1], k) => {
      s += `<rect x="0" y="${y0}" width="640" height="${y1 - y0}" fill="${k % 2 ? '#B27A48' : '#A66D3C'}"/>`;
      s += `<path d="M0 ${y0 + 4} H 640" stroke="#C48C57" stroke-width="3" opacity=".7"/>`;
      // veios
      for (let x = 30 + k * 70; x < 640; x += 210) s += `<path d="M${x} ${y0 + 16} q 40 -8 80 0 t 80 0" fill="none" stroke="#8E5C33" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
      for (let x = 120 + k * 40; x < 640; x += 260) s += `<ellipse cx="${x}" cy="${(y0 + y1) / 2 + 6}" rx="12" ry="5" fill="none" stroke="#8E5C33" stroke-width="2.5" opacity=".5"/>`;
      // emenda da tábua (risco escuro) e preguinhos
      const ex = 140 + k * 160;
      s += `<path d="M${ex} ${y0} V ${y1}" stroke="${T}" stroke-width="3" opacity=".35"/>`;
      s += [ex - 12, ex + 12].map(x => `<circle cx="${x}" cy="${y0 + 14}" r="3.5" fill="#6E4425"/><circle cx="${x - 1}" cy="${y0 + 13}" r="1.3" fill="#E9C9A0"/>`).join('');
      s += `<path d="M0 ${y1} H 640" stroke="${T}" stroke-width="4" opacity=".45"/>`;
    });
    return s + '</svg>';
  })());
  // beirada clara com rebites dourados
  const BEIRADA_BAU = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 22" width="220" height="22"><rect width="220" height="22" fill="#D9A066"/>` +
    `<rect y="0" width="220" height="6" fill="#ECBE85"/><circle cx="40" cy="12" r="5" fill="#FFC93C" stroke="#3A2A5A" stroke-width="2.5"/><circle cx="38.5" cy="10.5" r="1.6" fill="#FFF3B0"/>` +
    `<circle cx="150" cy="12" r="5" fill="#FFC93C" stroke="#3A2A5A" stroke-width="2.5"/><circle cx="148.5" cy="10.5" r="1.6" fill="#FFF3B0"/></svg>`);
  // o fundo do baú, escurinho, com um forro de bolinhas
  const FUNDO_BAU = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><rect width="120" height="120" fill="#6E4425"/>` +
    `<circle cx="30" cy="30" r="6" fill="#7E5230"/><circle cx="90" cy="90" r="6" fill="#7E5230"/><circle cx="90" cy="30" r="3" fill="#7A4E2C"/><circle cx="30" cy="90" r="3" fill="#7A4E2C"/></svg>`);

  function css() {
    return `
      .tela-livre { background: #BFE8FF; overflow: visible; }
      /* a janela e o baú passam das bordas do palco (1600 × 900) até a beirada da tela do aparelho: em celular mais
         comprido que 16:9 não sobram faixas vazias dos lados (ver margens()) */
      .pc-casa-janela { position: absolute; left: 0; top: 0; width: ${TELA.l}px; height: ${TELA.a}px; overflow: hidden; touch-action: none; }
      /* memória de vídeo: o mundo e o cenário têm camada própria por causa do translate3d, SEM will-change. Com
         will-change o navegador guarda a camada sempre no tamanho cheio (ou no maior zoom já usado): com o zoom longe,
         a tela mostra 4× mais mundo e a camada passava a ocupar 4× a 7× a memória de uma tela, e o aparelho começava
         a jogar pedaços fora (tudo piscava). Sem ele, a camada é guardada no tamanho em que aparece. (Ligar e desligar
         o will-change durante o zoom também não serve: a camada inteira é refeita e a tela pisca. O zoom dos botões é
         uma animação do próprio navegador, ver zoomAnimado: ele estica a camada e só a refaz no fim.) */
      .pc-casa-mundo { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
      /* desempenho: o cenário (milhares de formas paradas) vira imagens prontas, em pedaços (ver "pedaços do cenário"),
         numa camada só dele; a Pipoca e a coisa arrastada têm camada própria: o que se mexe nunca redesenha o cenário */
      .pc-casa-cenario { position: absolute; left: 0; top: 0; pointer-events: none; transform: translateZ(0); }
      .pc-casa-cenario img { position: absolute; display: block; user-select: none; -webkit-user-drag: none; }
      .pc-casa-itens { position: absolute; left: 0; top: 0; }
      .pc-casa-item { position: absolute; display: block; overflow: visible; pointer-events: none; transform-origin: 50% 100%; }
      .pc-casa-item * { pointer-events: visiblePainted; }
      .pc-casa-item.pegado, .pc-casa-item.junto { will-change: transform; z-index: 5; }
      .pc-casa-janela.foto-aberta { filter: blur(9px) saturate(.85); }
      .pc-casa-janela.foto-aberta * { animation-play-state: paused !important; }
      .pc-casa-hud, .pc-casa-bau { transition: opacity .3s; }
      .pc-casa-hud.some, .pc-casa-bau.some { opacity: 0; pointer-events: none; }
      .pc-casa-foto { position: absolute; left: -400px; top: -300px; right: -400px; bottom: -300px; z-index: 60;
        background: rgba(40, 30, 80, .3); display: flex; align-items: center; justify-content: center; animation: pcCasaFotoFundo .3s; }
      .pc-casa-foto.sai { opacity: 0; transition: opacity .25s; }
      @keyframes pcCasaFotoFundo { from { opacity: 0; } }
      .pc-casa-foto .moldura { animation: pcCasaFotoAbre .45s cubic-bezier(.3, 1.25, .5, 1); will-change: transform; }
      .pc-casa-foto .moldura svg { display: block; height: 820px; width: auto; }
      @keyframes pcCasaFotoAbre { from { transform: scale(.35) rotate(-4deg); opacity: 0; } }
      .pc-casa-foto .bis { position: absolute; left: calc(50% + 300px); bottom: 360px; width: 116px; height: 116px; border-radius: 50%;
        background: #fff; box-shadow: 0 6px 0 rgba(58, 42, 90, .35); display: none; align-items: center; justify-content: center; cursor: pointer; }
      .pc-casa-foto.com-bis .bis { display: flex; animation: pcCasaBis .4s cubic-bezier(.3, 1.5, .5, 1); }
      .pc-casa-foto .bis svg { width: 70px; height: 70px; }
      .pc-casa-foto .bis.apertado { transform: scale(.92); }
      @keyframes pcCasaBis { from { transform: scale(0); } }
      .pc-casa-foto .pip { position: absolute; left: 610px; bottom: 330px; width: 300px; height: 324px; animation: pcCasaFotoPip .5s .15s backwards; }
      @keyframes pcCasaFotoPip { from { transform: translateX(-260px); opacity: 0; } }
      .pc-casa-fixos, .pc-casa-ceu { position: absolute; left: 0; top: 0; pointer-events: none; }
      .pc-casa-fixos > *, .pc-casa-ceu > * { position: absolute; }
      /* o vidro de noite: céu escuro com estrelinhas, OPACO (com transparência, o sol pintado na paisagem da janela
         aparecia por trás); o caixilho e as cortinas vêm por cima dele (luz.sobreVidro) */
      .pc-casa-vidro-noite { border-radius: 6px; opacity: 0; transition: opacity 1.4s;
        background: radial-gradient(circle at 24% 28%, #FFF7D6 0 1.6px, transparent 2.6px), radial-gradient(circle at 72% 20%, #FFF7D6 0 1.3px, transparent 2.3px),
          radial-gradient(circle at 58% 52%, #FFFFFF 0 1px, transparent 2px), radial-gradient(circle at 16% 66%, #FFFFFF 0 1px, transparent 2px),
          radial-gradient(circle at 86% 62%, #FFF7D6 0 1.2px, transparent 2.2px), linear-gradient(#131943, #1E2759 60%, #2A3766); }
      .pc-casa-mundo.noite .pc-casa-vidro-noite { opacity: 1; }
      .pc-casa-cortina.cima.cai { transform-origin: 50% 0; animation: pcCasaCortina .4s cubic-bezier(.3, 1.3, .5, 1); }
      .pc-casa-cortina.cima.abre { transform-origin: 50% 0; animation: pcCasaAbreCima .4s ease-in forwards; }
      @keyframes pcCasaAbreCima { to { transform: scaleY(.2); opacity: 0; } }
      .pc-casa-cortina.esq { clip-path: inset(-30px 50% -30px -30px); transform-origin: 0 50%; }
      .pc-casa-cortina.dir { clip-path: inset(-30px -30px -30px 50%); transform-origin: 100% 50%; }
      .pc-casa-cortina.lado.cai { animation: pcCasaFechaLado .5s cubic-bezier(.3, 1.15, .5, 1); }
      @keyframes pcCasaFechaLado { from { transform: scaleX(.22); } }
      .pc-casa-cortina.lado.abre { animation: pcCasaAbreLado .42s ease-in forwards; }
      @keyframes pcCasaAbreLado { to { transform: scaleX(.22); opacity: 0; } }
      @keyframes pcCasaCortina { from { transform: scaleY(.25); opacity: .3; } }
      .pc-casa-luz { position: absolute; left: 0; transform-origin: 0 0; pointer-events: none; will-change: transform; z-index: 6; }
      .pc-casa-ceu { z-index: 7; }
      .pc-casa-astro { transition: transform 1.8s cubic-bezier(.5, 0, .3, 1), opacity 1.4s; will-change: transform, opacity; }
      .pc-casa-astro.fora { opacity: 0; transform: translateY(380px) scale(.7); }
      .pc-casa-astro > svg { position: absolute; left: 0; top: 0; }
      .pc-casa-raios { animation: casaGira 40s linear infinite; will-change: transform; }
      .pc-casa-estrela { transition: opacity 1.6s; }
      .pc-casa-ceu.dia .pc-casa-estrela { opacity: 0; }
      .pc-casa-estrela.brilha { animation: casaPisca 1.6s steps(2, jump-none) infinite; }
      .pc-casa-ceu.dia .pc-casa-estrela.brilha { animation: none; }
      .pc-casa-astro-btn { position: absolute; right: 30px; top: 14px; width: 70px; height: 70px; z-index: 2; cursor: pointer; }
      .pc-casa-astro-btn svg { width: 100%; height: 100%; }
      .pc-casa-astro-btn.apertado { transform: scale(.9); }
      .pc-casa-mapinha .ceu { transition: fill 1.4s; }
      .pc-casa-mapinha.noite .ceu { fill: #2B3172; }
      .pc-casa-item.pula { animation: pcCasaPula .45s cubic-bezier(.3, 1.6, .5, 1); }
      /* (anim=nova) pulinhos com antecipação (agacha antes) e altura que varia (--alt, sorteada por item) */
      .pc-anim-nova .pc-casa-item.pula { animation: pcPulaN .55s ease-out; }
      .pc-anim-nova .sala-pula, .pc-anim-nova .coz-pula, .pc-anim-nova .quarto-pula { animation-name: pcPulaN !important; animation-timing-function: ease-out !important; }
      @keyframes pcPulaN { 0% { transform: none; } 14% { transform: scale(1.12, .84); } 42% { transform: translateY(calc(-40px * var(--alt, 1))) scale(.94, 1.08); }
        68% { transform: scale(1.1, .9); } 84% { transform: scale(.97, 1.03); } 100% { transform: none; } }
      /* (anim=nova) enfeites que balançam: amplitude diferente em cada um (--amp) */
      .pc-anim-nova .casa-balanca-solta { animation-name: casaBalancaSoltaN; }
      @keyframes casaBalancaSoltaN { 0% { transform: skewX(0); } 12% { transform: skewX(calc(9deg * var(--amp, 1))); } 30% { transform: skewX(calc(-6.5deg * var(--amp, 1))); }
        50% { transform: skewX(calc(4deg * var(--amp, 1))); } 70% { transform: skewX(calc(-2deg * var(--amp, 1))); } 100% { transform: skewX(0); } }
      .pc-anim-nova .coz-erva { animation-name: cozErvaN; }
      @keyframes cozErvaN { 20% { transform: rotate(calc(-9deg * var(--amp, 1))); } 45% { transform: rotate(calc(7deg * var(--amp, 1))); } 70% { transform: rotate(calc(-4deg * var(--amp, 1))); } 90% { transform: rotate(calc(2deg * var(--amp, 1))); } }
      .pc-anim-nova .quarto-tremula { animation-name: quartoTremulaN; }
      @keyframes quartoTremulaN { 0%, 100% { transform: none; } 15% { transform: rotate(calc(16deg * var(--amp, 1))); } 35% { transform: rotate(calc(-12deg * var(--amp, 1))); } 55% { transform: rotate(calc(7deg * var(--amp, 1))); } 75% { transform: rotate(calc(-3deg * var(--amp, 1))); } }
      .pc-anim-nova .quarto-ginga { animation-name: quartoGingaN; }
      @keyframes quartoGingaN { 0%, 100% { transform: none; } 18% { transform: rotate(calc(10deg * var(--amp, 1))); } 38% { transform: rotate(calc(-8deg * var(--amp, 1))); } 58% { transform: rotate(calc(5deg * var(--amp, 1))); } 78% { transform: rotate(calc(-2deg * var(--amp, 1))); } }
      /* (anim=nova) carrinho: arranca com um tranquinho para trás e para balançando; pião: perde força, cai de lado e levanta */
      .pc-anim-nova .quarto-anda { transform-box: fill-box; transform-origin: 50% 100%; animation-name: quartoAndaN; }
      @keyframes quartoAndaN { 0% { transform: none; } 7% { transform: translateX(-12px); } 40% { transform: translateX(150px); } 45% { transform: translateX(156px) rotate(4deg); }
        50% { transform: translateX(150px) rotate(-2.5deg); } 55% { transform: translateX(150px); } 62% { transform: translateX(162px); } 94% { transform: translateX(-4px) rotate(-3deg); } 97% { transform: rotate(1.5deg); } 100% { transform: none; } }
      .pc-anim-nova .quarto-bamboleia { animation: quartoBamboleiaN 2.2s ease-in-out both; }
      @keyframes quartoBamboleiaN { 0% { transform: rotate(-3deg); } 10% { transform: rotate(3deg); } 20% { transform: rotate(-4deg); } 30% { transform: rotate(4deg); }
        40% { transform: rotate(-6deg); } 50% { transform: rotate(8deg); } 58% { transform: rotate(-11deg); } 66% { transform: rotate(16deg); }
        74% { transform: translateX(14px) rotate(72deg); } 86% { transform: translateX(14px) rotate(72deg); } 93% { transform: rotate(-8deg); } 97% { transform: rotate(3deg); } 100% { transform: none; } }
      @keyframes pcCasaPula { 40% { transform: translateY(-26px) scale(1.04, .96); } 70% { transform: translateY(0) scale(.97, 1.03); } }
      .pc-casa-item.assenta { animation: pcCasaAssenta .32s ease-out; }
      @keyframes pcCasaAssenta { 0% { transform: scale(1.04, .94); } 60% { transform: scale(.98, 1.03); } }
      .pc-casa-item.anima { will-change: transform; }
      .pc-casa-item.treme { animation: pcCasaTreme .5s linear; }
      @keyframes pcCasaTreme { 0%, 100% { transform: none; } 20% { transform: translateX(-5px) rotate(-1.5deg); } 40% { transform: translateX(5px) rotate(1.5deg); }
        60% { transform: translateX(-4px) rotate(-1deg); } 80% { transform: translateX(4px) rotate(1deg); } }
      .pc-casa-item.balanca { animation: pcCasaBalanca 1.2s ease-in-out; transform-origin: 50% 0; }
      @keyframes pcCasaBalanca { 25% { transform: rotate(6deg); } 50% { transform: rotate(-5deg); } 75% { transform: rotate(3deg); } }
      /* peças que se mexem dentro dos desenhos (as ações usam estas classes nos seus <g>) */
      .casa-gira { transform-box: fill-box; transform-origin: center; animation: casaGira .45s linear infinite; }
      .casa-gira-lento { transform-box: fill-box; transform-origin: center; animation: casaGira 2.4s linear infinite; }
      @keyframes casaGira { to { transform: rotate(360deg); } }
      .casa-pisca { animation: casaPisca 1s steps(2, jump-none) infinite; }
      .casa-pisca2 { animation: casaPisca 1s steps(2, jump-none) infinite reverse; }
      @keyframes casaPisca { 0% { opacity: 1; } 100% { opacity: .15; } }
      .casa-brilha { animation: casaBrilha 2.2s ease-in-out infinite; }
      @keyframes casaBrilha { 50% { opacity: .65; } }
      .casa-sobe { animation: casaSobe 2.2s ease-in infinite; }
      @keyframes casaSobe { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-90px); opacity: 0; } }
      .casa-nada { animation: casaNada 6s ease-in-out infinite alternate; }
      @keyframes casaNada { 0% { transform: translateX(-20px); } 100% { transform: translateX(22px); } }
      .casa-treme { transform-box: fill-box; transform-origin: center; animation: casaTremeP .12s linear infinite; }
      @keyframes casaTremeP { 50% { transform: translate(1.5px, -1px) rotate(1deg); } }
      .casa-balanca { transform-box: fill-box; transform-origin: 50% 0; animation: casaBalanca 1.6s ease-in-out infinite alternate; }
      /* balanço que vai morrendo e termina parado no lugar (toalhas): uma vez só, acaba exatamente na posição inicial */
      .casa-balanca-solta { transform-box: fill-box; transform-origin: 50% 0; animation: casaBalancaSolta 1.25s cubic-bezier(.35, .1, .4, 1) both; }
      @keyframes casaBalancaSolta { 0% { transform: skewX(0); } 12% { transform: skewX(9deg); } 30% { transform: skewX(-6.5deg); }
        48% { transform: rotate(4deg); } 65% { transform: rotate(-2.2deg); } 82% { transform: rotate(.9deg); } 100% { transform: rotate(0); } }
      @keyframes casaBalanca { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
      /* água escorrendo: os traços do caminho descem sem parar (stroke-dasharray no próprio caminho) */
      .casa-escorre { animation: casaEscorre .42s linear infinite; }
      @keyframes casaEscorre { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -42; } }
      .casa-respingo { transform-box: fill-box; transform-origin: 50% 100%; animation: casaRespingo .6s ease-out infinite; }
      @keyframes casaRespingo { 0% { transform: scale(.4); opacity: 0; } 40% { opacity: 1; } 100% { transform: translateY(-6px) scale(1.1); opacity: 0; } }
      .casa-pulsa { transform-box: fill-box; transform-origin: center; animation: casaPulsa 1s ease-in-out infinite; }
      @keyframes casaPulsa { 50% { transform: scale(1.12); } }

      /* fios e plugues dos aparelhos elétricos; efeitos (partículas) */
      .pc-casa-fios, .pc-casa-plugues, .pc-casa-fx { position: absolute; left: 0; top: 0; }
      .pc-casa-fios { pointer-events: none; }
      .pc-casa-fio { position: absolute; overflow: visible; pointer-events: none; }
      .pc-casa-plugue { position: absolute; width: 88px; height: 88px; margin: -44px 0 0 -44px; cursor: pointer; pointer-events: auto; }
      .pc-casa-plugue svg { width: 100%; height: 100%; display: block; overflow: visible; pointer-events: none; }
      .pc-casa-plugue.pegado { will-change: transform; z-index: 5; }
      .pc-casa-plugue.chama { animation: pcCasaChama .5s ease-in-out 3; }
      @keyframes pcCasaChama { 50% { transform: scale(1.35) rotate(-12deg); } }
      .pc-casa-fx { pointer-events: none; z-index: 8; }
      /* o botão de brincar (MINIJOGOS.md): aparece em cima de uma coisa que tem minijogo quando a Pipoca chega perto */
      .pc-casa-fx > .pc-casa-mini { pointer-events: auto; }      /* (o que mora no fx não recebe toque; este botão, sim) */
      .pc-casa-mini { position: absolute; width: 116px; height: 116px; margin: -116px 0 0 -58px; border-radius: 50%; background: #FFC93C; border: 6px solid var(--tinta);
        box-shadow: 0 7px 0 var(--tinta); pointer-events: auto; touch-action: none; cursor: pointer; display: grid; place-items: center;
        animation: pcCasaMini 1.1s ease-in-out infinite; will-change: transform; }
      .pc-casa-mini svg { width: 76px; height: 76px; display: block; overflow: visible; }
      .pc-casa-mini::after { content: ''; position: absolute; left: 50%; bottom: -24px; margin-left: -13px; border: 13px solid transparent; border-top: 18px solid var(--tinta); border-bottom: 0; }
      @keyframes pcCasaMini { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-12px) scale(1.06); } }
      .pc-casa-fx > * { position: absolute; pointer-events: none; will-change: transform, opacity; }
      .pc-casa-anel { width: 120px; height: 120px; margin: -60px 0 0 -60px; border-radius: 50%; border: 10px solid #FFE27A;
        box-shadow: 0 0 0 5px var(--tinta); animation: pcCasaAnel .7s ease-out 3; }
      @keyframes pcCasaAnel { from { transform: scale(.4); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }

      /* o botão de modo: brincar (mãozinha) ou ouvir os nomes (balão) */
      .pc-casa-zoom { position: absolute; right: 24px; width: 92px; height: 92px; border-radius: 50%; background: #fff;
        box-shadow: 0 5px 0 rgba(58, 42, 90, .3); display: grid; place-items: center; cursor: pointer; transition: opacity .2s, transform .1s; }
      .pc-casa-zoom svg { width: 60px; height: 60px; }
      .pc-casa-zoom.mais { top: 132px; } .pc-casa-zoom.menos { top: 236px; }
      .pc-casa-zoom.fim { opacity: .4; }
      /* arrumar a casa: o 1º toque pede confirmação (o botão fica coral, com um "certo", por 3 s); o 2º arruma */
      .pc-casa-zoom.arrumar { top: 340px; }
      .pc-casa-zoom.arrumar .certo { display: none; }
      .pc-casa-zoom.arrumar.confirma { background: #FF7A6B; animation: pcCasaPulsa .5s ease-in-out infinite alternate; }
      .pc-casa-zoom.arrumar.confirma .seta { display: none; } .pc-casa-zoom.arrumar.confirma .certo { display: block; }
      @keyframes pcCasaPulsa { to { transform: scale(1.12); } }
      .pc-casa-zoom.apertado { transform: scale(.9); }
      /* seletor deslizante: brincar (mãozinha, à esquerda) | ouvir os nomes (balão, à direita). As duas opções aparecem;
         a bolinha branca fica embaixo da escolhida, e a trilha muda de cor. */
      .pc-casa-modo { position: absolute; left: 140px; top: 20px; width: 196px; height: 96px; cursor: pointer; touch-action: manipulation; }
      .pc-casa-modo * { box-sizing: border-box; }
      .pc-casa-modo .trilho { position: absolute; inset: 0; border-radius: 48px; border: 5px solid var(--tinta); box-shadow: 0 6px 0 var(--tinta);
        background: #9EE6DA; transition: background .25s; }
      .pc-casa-modo.falar .trilho { background: #FFE27A; }
      .pc-casa-modo .bolinha { position: absolute; left: 10px; top: 10px; width: 76px; height: 76px; border-radius: 50%; background: #fff;
        border: 4px solid var(--tinta); box-shadow: 0 4px 0 rgba(58, 42, 90, .35); transition: transform .3s cubic-bezier(.3, 1.4, .5, 1); }
      .pc-casa-modo.falar .bolinha { transform: translateX(100px); }
      .pc-casa-modo .op { position: absolute; top: 20px; width: 56px; height: 56px; display: grid; place-items: center; transition: opacity .25s, transform .25s; }
      .pc-casa-modo .op.brincar { left: 20px; } .pc-casa-modo .op.falar { left: 120px; }   /* centros em x 48 e 148, y 48: os mesmos da bolinha */
      .pc-casa-modo .op svg { width: 52px; height: 52px; display: block; }
      .pc-casa-modo.brincar .op.falar, .pc-casa-modo.falar .op.brincar { opacity: .45; transform: scale(.82); }
      .pc-casa-pipoca.no-ar [data-p="sombra"] { opacity: 0; }
      /* coisa fora do chão (levada pelo dedo, caindo, voando, pulando): a sombra do desenho some e fica a do chão */
      .pc-casa-item.no-ar .casa-sombra { opacity: 0; }
      .pc-casa-sombra.pula { animation: pcSombraPula .55s ease-out; }
      @keyframes pcSombraPula { 0%, 100% { opacity: 1; } 42% { transform: var(--esc) scale(.72); opacity: .6; } }
      .pc-casa-sombra { position: absolute; width: 230px; height: 26px; margin: -13px 0 0 -115px; border-radius: 50%;
        background: rgba(58, 42, 90, .2); pointer-events: none; will-change: transform; }
      .pc-casa-pipoca { position: absolute; width: 300px; height: 324px; cursor: pointer; z-index: 3; will-change: transform; }
      .pc-casa-pipoca.no-carro { opacity: 0; }
      .pc-casa-pipoca.entra-carro { transition: opacity .28s ease-in; }
      .pc-casa-pipoca.sai-carro { transition: opacity .2s ease-out; }
      /* o carro da família, vivo (sai e chega de viagem): a lataria balança enquanto anda, as rodas giram */
      .pc-casa-carro { position: absolute; pointer-events: none; will-change: transform; }
      .pc-casa-carro .vira, .pc-casa-carro .lataria, .pc-casa-carro .roda { position: absolute; }
      .pc-casa-carro .vira { left: 0; top: 0; width: 100%; height: 100%; }
      .pc-casa-carro.direita .vira { transform: scaleX(-1); }
      .pc-casa-carro svg { display: block; overflow: visible; }
      .pc-casa-carro.anda .lataria, .pc-casa-carro.anda .roda { will-change: transform; }
      .pc-casa-carro.anda .roda { animation: pc-carro-roda .42s linear infinite; }
      .pc-casa-carro.anda .lataria { animation: pc-carro-anda .2s ease-in-out infinite alternate; }
      .pc-casa-carro.para .lataria { animation: pc-carro-para .5s ease-out; }
      .pc-casa-carro.buzina .lataria { animation: pc-carro-buzina .5s ease-in-out; }
      @keyframes pc-carro-roda { to { transform: rotate(-360deg); } }
      @keyframes pc-carro-anda { to { transform: translateY(-5px); } }
      @keyframes pc-carro-para { 25% { transform: translateY(7px) rotate(-1.2deg); } 60% { transform: translateY(-4px) rotate(.6deg); } }
      @keyframes pc-carro-buzina { 20%, 60% { transform: scale(1.03, .97); } 40%, 80% { transform: scale(.98, 1.02); } }
      .pc-casa-capa { position: absolute; inset: 0; z-index: 50; }
      .pc-casa-pipoca svg { width: 100%; height: 100%; display: block; overflow: visible; }
      /* a Pipoca num lugar de um móvel: deitada gira em volta dos pés (a cabeça vai para a esquerda, no travesseiro) */
      .pc-casa-pipoca { transform-origin: 162px 315.6px; }
      .pc-casa-pipoca.deitada { transform: rotate(-90deg); }
      .pc-casa-pipoca.deitada [data-p="raboG"] { display: none; }      /* o rabo fica embaixo da coberta */
      .pc-casa-frente { position: absolute; z-index: 4; pointer-events: none; overflow: visible; }
      /* abraço: os braços dela são desenhados por cima do ursinho; os de verdade somem enquanto isso */
      .pc-casa-pipoca.abraca [data-p^="eB"], .pc-casa-pipoca.abraca [data-p^="dB"], .pc-casa-pipoca.abraca [data-p="eM"], .pc-casa-pipoca.abraca [data-p="dM"] { visibility: hidden; }
      /* coisas que ficam na frente da Pipoca enquanto ela usa um lugar (a cortina do box, com ela na banheira) */
      .pc-casa-item.na-frente { z-index: 5; }
      /* parte solta de um item, levada pelo dedo (a toalha fora do gancho) */
      .pc-casa-solta { position: absolute; z-index: 8; pointer-events: none; overflow: visible; will-change: transform; }
      .pc-casa-solta.volta { transition: left .3s ease-in, top .3s ease-in; }
      .pc-casa-solta.esfrega > g { transform-box: fill-box; transform-origin: 50% 30%; animation: pcCasaEsfrega .32s ease-in-out infinite alternate; }
      @keyframes pcCasaEsfrega { from { transform: translate(-38px, -14px) rotate(-12deg); } to { transform: translate(38px, 26px) rotate(12deg); } }
      /* o móvel onde ela está sendo arrastado (ele sobe para z 5): ela e o que fica na frente dela sobem junto */
      .pc-casa-itens.leva-pipoca .pc-casa-pipoca { z-index: 6; }
      .pc-casa-itens.leva-pipoca .pc-casa-frente { z-index: 7; }

      .pc-casa-hud .botao-icone { position: absolute; left: 24px; top: 12px; }
      .pc-casa-hud .botao-icone.pc-casa-opcoes { left: auto; right: 404px; top: 12px; }
      .pc-casa-mapinha { position: absolute; right: 20px; top: 16px; width: 360px; height: 92px; border-radius: 22px; background: #fff;
        border: 5px solid var(--tinta); box-shadow: 0 5px 0 var(--tinta); overflow: hidden; touch-action: none; cursor: pointer; }
      .pc-casa-mapinha svg { position: absolute; left: 8px; top: 8px; width: 334px; height: 66px; }

      .pc-casa-bau { position: absolute; left: 0; width: ${TELA.l}px; height: ${BAU + 40}px; top: ${TELA.a - BAU}px; z-index: 40;
        transition: top .28s cubic-bezier(.3, 1.3, .5, 1); touch-action: none; }
      /* o baú de brinquedos: tábuas de madeira com veios e preguinhos, uma beirada clara com rebites dourados, a
         fechadura dourada (a alça), as etiquetas das abas e o fundo do baú onde ficam as cartinhas. Tudo parado (os
         desenhos de madeira são imagens SVG repetidas: o navegador desenha uma vez). */
      .pc-casa-bau .tampa { position: absolute; inset: 0; background: #A9703F url("${MADEIRA_BAU}") repeat-x 0 0 / 640px ${BAU + 40}px;
        border-top: 6px solid var(--tinta); }
      .pc-casa-bau .beirada { position: absolute; left: 0; right: 0; top: 0; height: 22px; background: #D9A066 url("${BEIRADA_BAU}") repeat-x 0 0 / 220px 22px;
        border-bottom: 5px solid var(--tinta); }
      .pc-casa-alca { position: absolute; left: calc(50% - 62px); top: -40px; width: 124px; height: 62px; border-radius: 22px 22px 14px 14px;
        background: #FFC93C; border: 6px solid var(--tinta); box-shadow: inset 0 -8px 0 #F2A91B, inset 0 6px 0 #FFE38A;
        display: grid; place-items: center; cursor: pointer; z-index: 2; }
      .pc-casa-alca::before, .pc-casa-alca::after { content: ''; position: absolute; top: 22px; width: 10px; height: 10px; border-radius: 50%;
        background: #F2A91B; border: 3px solid var(--tinta); }
      .pc-casa-alca::before { left: 9px; } .pc-casa-alca::after { right: 9px; }
      .pc-casa-alca svg { width: 44px; height: 28px; transition: transform .25s; }
      .pc-casa-alca.apertado { transform: translateY(3px); }
      .pc-casa-bau.fechado .pc-casa-alca svg { transform: rotate(180deg); }
      .pc-casa-abas { position: absolute; left: 18px; top: 32px; display: grid; grid-template-columns: 76px 76px; gap: 8px; }
      .pc-casa-aba { width: 76px; height: 62px; border-radius: 16px; background: #FFF4E6; border: 4px solid var(--tinta); cursor: pointer;
        display: grid; place-items: center; box-shadow: 0 4px 0 var(--tinta); transition: transform .12s, box-shadow .12s; }
      .pc-casa-aba svg { height: 46px; width: 60px; display: block; }
      .pc-casa-aba.atual { background: var(--cor); transform: translateY(3px); box-shadow: 0 1px 0 var(--tinta), inset 0 -6px 0 rgba(58, 42, 90, .18); }
      .pc-casa-cartas-vao { position: absolute; left: 196px; right: 18px; top: 30px; height: 132px; overflow: hidden; border-radius: 22px;
        background: #6E4425 url("${FUNDO_BAU}") repeat 0 0 / 120px 120px; border: 5px solid var(--tinta);
        box-shadow: inset 0 10px 0 rgba(0, 0, 0, .22), inset 0 -4px 0 rgba(255, 255, 255, .08); }
      .pc-casa-cartas { position: absolute; left: 0; top: 0; display: flex; gap: 14px; padding: 8px 12px; will-change: transform; }
      .pc-casa-carta { flex: 0 0 auto; width: 110px; height: 110px; border-radius: 20px; background: #FFFAF0; border: 5px solid var(--tinta);
        box-shadow: 0 5px 0 var(--tinta), inset 0 -8px 0 #F3E6D2; display: grid; place-items: center; }
      .pc-casa-carta svg { width: 90px; height: 90px; display: block; overflow: visible; pointer-events: none; }
      .pc-casa-carta.vazia { background: rgba(255, 244, 230, .08); border: 5px dashed #B98A5C; box-shadow: none; }
      .pc-casa-carta.saiu { opacity: .35; }
    `;
  }

  PC.telas.registrar('livre', {
    voltarPara: 'abertura',
    criar(raiz, params) {
      U.estilo('casa', css());
      const desligar = [];
      let vivo = true;
      // Animações revistas pelos 12 princípios (aprovadas em 13/11/2026). "anim=velha" no endereço mostra as de antes,
      // para comparar (teste/comparar-animacoes.html).
      const NOVA = !/(^|[#&?])anim=velha(&|$)/.test(location.hash + '&' + location.search);
      document.documentElement.classList.toggle('pc-anim-nova', NOVA);
      // O lugar (a casa, a escola...: PC.lugares): as medidas, os andares, o que ele tem. params.lugar escolhe (a casa
      // se não disser); params.chegando: a Pipoca chega de carro (a viagem: telas/passeio.js).
      const C = (PC.lugares && params && PC.lugares[params.lugar]) || window.CASA;
      const EH_CASA = C.id === 'casa';
      const CHEGANDO = !!(params && params.chegando && C.CARRO);
      if (C.registrarItens) C.registrarItens();          // (a escola monta a lista dos itens a partir das partes)

      // ------------------------------------------------------------ estado guardado
      // (a casa guardada antes da história — a casa cheia — não vale mais: a história começa na casa nova, ver h: 1)
      const guardado = (() => { const g = PC.dados.extra(C.chave); return g && g.v === VERSAO && Array.isArray(g.itens) && (!EH_CASA || g.h === 1) ? g : null; })();
      let itens = (guardado ? guardado.itens : C.inicial()).filter(i => C.ITENS[i.id])
        .map(i => ({ id: i.id, x: +i.x, y: +i.y, k: i.k || 1, rot: i.rot || 0, e: i.e && typeof i.e === 'object' ? i.e : {}, t: Number.isInteger(i.t) ? i.t : null }));
      // a geladeira ficou mais larga (nov/2026): pia e fogão que ainda estão no lugar de fábrica antigo vão para o novo
      // (os ímãs de letra saíram do jogo em 13/11/2026: numa casa guardada, eles somem por não estarem mais em C.ITENS)
      const MUDOU = EH_CASA ? { piaCozinha: [4690, 4800], fogao: [4885, 4995] } : {};
      itens.forEach(i => { const m = MUDOU[i.id]; if (m && Math.round(i.x) === m[0]) i.x = m[1]; });
      // coisas que a casa ganhou depois (vêm uma vez para as casas já guardadas; se a criança guardar no baú, ficam lá)
      const NOVIDADES = EH_CASA ? ['quadroSagui', 'balanco'] : [];
      if (guardado) NOVIDADES.forEach(id => {
        if ((guardado.novos || []).indexOf(id) >= 0 || itens.some(i => i.id === id)) return;
        const ini = C.inicial().find(i => i.id === id);
        if (ini) itens.push({ id, x: ini.x, y: ini.y, k: ini.k || 1, rot: ini.rot || 0, e: {}, t: null });
      });
      // as lembranças da escola (a flor da segunda-feira) aparecem uma vez, no lugar delas (a geladeira)
      if (EH_CASA && C.LEMBRANCAS) ((PC.dados.extra('escolaAula') || {}).lembrancas || []).forEach(nm => {
        const l = C.LEMBRANCAS[nm];
        if (!l || !C.ITENS[l.id] || NOVIDADES.indexOf(l.id) >= 0) return;
        NOVIDADES.push(l.id);
        if ((guardado && (guardado.novos || []).indexOf(l.id) >= 0) || itens.some(i => i.id === l.id)) return;
        itens.push({ id: l.id, x: l.x, y: l.y, k: 1, rot: 0, e: {}, t: null });
      });
      // lugar sem baú (a escola): as coisas não saem dele; o que ainda não estava guardado (coisa nova) vem do lugar de fábrica
      if (guardado && !C.BAU) C.inicial().forEach(ini => {
        if (!itens.some(i => i.id === ini.id)) itens.push({ id: ini.id, x: ini.x, y: ini.y, k: ini.k || 1, rot: ini.rot || 0, e: {}, t: null });
      });
      // guardado dentro de um item que não existe mais: volta para o mundo
      itens.forEach(i => { if (i.e.dentro && !itens.some(o => o.id === i.e.dentro)) delete i.e.dentro; });
      // quem está apoiado em quem (o pé a até 12 px de um tampo)
      itens.forEach(i => {
        i.sobre = null;
        if (C.ITENS[i.id].gruda) { i.sobre = grudaEm(i); return; }
        if (C.ITENS[i.id].tipo !== 'apoia') return;
        for (const g of itens) {
          if (g === i || !C.APOIOS[g.id]) continue;
          if (C.APOIOS[g.id].some(([x0, x1, y]) => i.x >= g.x + x0 * g.k - 4 && i.x <= g.x + x1 * g.k + 4 && Math.abs(g.y + y * g.k - i.y) <= 12)) { i.sobre = g; break; }
        }
      });
      // modo do toque: 'brincar' (as coisas funcionam) ou 'falar' (a Pipoca diz o nome). A criança escolhe no botão.
      let modo = guardado && guardado.modo === 'falar' ? 'falar' : 'brincar';
      // luz: dia ou noite, as janelas fechadas de cada cômodo e as luzes do teto acesas
      const luzG = (guardado && guardado.luz) || {};
      let noite = !!(luzG.noite && C.astro);          // (só tem noite o lugar que tem céu de noite)
      const fechadas = Object.assign({}, luzG.fechadas), acesas = Object.assign({}, luzG.acesas);
      const ligados = Object.assign({}, guardado && guardado.ligados);   // coisas do cenário ligadas (o chuveiro)
      const pip = Object.assign({ x: C.INICIO.x, y: C.INICIO.y }, guardado && guardado.pipoca);
      // (o lugar guardado — { id, k } — não é o lugar vivo — { i, k } —: ela volta para lá só depois de a casa estar
      // montada, ver "volta para lá" mais abaixo; até lá, a Pipoca não está em lugar nenhum)
      pip.em = null; pip.dorme = false; pip.mao = null; pip.molhada = false; pip.cena = false;
      // posição guardada estragada (não é número): ela volta para a sala
      if (!Number.isFinite(pip.x) || !Number.isFinite(pip.y)) { pip.x = C.INICIO.x; pip.y = C.INICIO.y; }
      // chegando de carro: a Pipoca desce do carro (ao lado dele, do lado do lugar) e a câmera começa na vaga
      if (CHEGANDO) { pip.x = C.CARRO.x - C.CARRO.saida * 560; pip.y = C.pisoDe('fora'); }
      let bauAberto = C.BAU ? (guardado ? guardado.bau !== false : true) : false;
      const camIni = guardado && guardado.cam && !CHEGANDO ? guardado.cam : { x: pip.x - 760, y: pip.y + 70 - (TELA.a - (C.BAU ? BAU : 0)) };
      let timerSalvar = 0;
      let arrumando = false;       // "arrumar a casa": o que se guarda é a casa como ela vem (o resto volta para o baú)
      const paraGuardar = () => (arrumando ? { v: VERSAO, h: 1, modo, ligados: {}, zoom: Math.round(zoom * 100) / 100, novos: NOVIDADES, historiaTufo: historiaOuvida, luz: { noite, fechadas: {}, acesas: {} },
        itens: C.inicial().map(i => ({ id: i.id, x: i.x, y: i.y, k: i.k || 1, rot: i.rot || 0, e: {}, t: null })),
        pipoca: { x: C.INICIO.x, y: C.INICIO.y }, cam: { x: Math.round(cam.x), y: Math.round(cam.y) }, bau: bauAberto } : { v: VERSAO, h: 1, modo, ligados, zoom: Math.round(zoom * 100) / 100, novos: NOVIDADES, historiaTufo: historiaOuvida, luz: { noite, fechadas, acesas },
        itens: itens.map(i => ({ id: i.id, x: Math.round(i.x), y: Math.round(i.y), k: i.k, rot: i.rot, e: i.e, t: i.t })),
        pipoca: Object.assign({ x: Math.round(pip.x), y: Math.round(pip.y) }, pip.em ? { em: { id: pip.em.i.id, k: pip.em.k }, dorme: !!pip.dorme } : {}),
        cam: { x: Math.round(cam.x), y: Math.round(cam.y) }, bau: bauAberto });
      /** Arruma a casa: os móveis que vêm com ela voltam para o lugar (e o estado) de fábrica; todo o resto volta para o
       *  baú; a Pipoca volta para a sala. A tela é montada de novo a partir do que foi guardado. */
      function arrumarCasa() {
        arrumando = true;
        clearTimeout(timerSalvar); timerSalvar = 0;
        PC.dados.extra(C.chave, paraGuardar());
        PC.telas.ir('livre', { lugar: C.id });
      }
      function salvar() {
        clearTimeout(timerSalvar);
        timerSalvar = setTimeout(() => { timerSalvar = 0; PC.dados.extra(C.chave, paraGuardar()); }, 250);
      }

      // ------------------------------------------------------------ medir desenhos (caixa de cada item, guardada)
      const NS = 'http://www.w3.org/2000/svg';
      const medidor = document.createElementNS(NS, 'svg');
      medidor.setAttribute('style', 'position:absolute;left:-99999px;top:0;width:10px;height:10px;visibility:hidden');
      raiz.appendChild(medidor);
      const caixas = new Map();
      /** A caixa de um desenho (texto SVG) na escala k e giro rot, guardada. */
      function caixaArte(arte, k = 1, rot = 0) {
        const chave = k + '|' + rot + '|' + arte;
        let b = caixas.get(chave);
        if (!b) {
          medidor.innerHTML = C.em(0, 0, k, arte, rot);
          let r = { x: -50, y: -100, width: 100, height: 100 };
          try { const m = medidor.firstChild.getBBox(); if (m.width && m.height) r = { x: m.x, y: m.y, width: m.width, height: m.height }; } catch (e) { /* sem medida */ }
          medidor.innerHTML = '';                     // nada fica escondido ali (nem animação rodando à toa)
          b = { x: r.x - 6, y: r.y - 6, l: r.width + 12, a: r.height + 12 };
          caixas.set(chave, b);
        }
        return b;
      }
      const caixa = (id, k = 1, rot = 0) => caixaArte(C.desenho(id), k, rot);
      // ------------------------------------------------------------ ações (o que cada coisa faz no modo brincar)
      function acaoDe(id) { return (C.acoes && C.acoes[id]) || (C.partes[C.ITENS[id] && C.ITENS[id].parte] || {}).acoes && C.partes[C.ITENS[id].parte].acoes[id] || null; }
      const ligadoNaTomada = i => i.t != null;
      /** O desenho do item no estado dele (a ação pode trocar o desenho: porta aberta, luz acesa...). */
      function arteDe(i) {
        const a = acaoDe(i.id);
        // (3º argumento: em cima de que móvel o item está, e o estado desse móvel: a pipoqueira no fogão aceso)
        if (a && a.desenho) { try { return a.desenho(i.e, ligadoNaTomada(i), i.sobre ? { id: i.sobre.id, e: i.sobre.e } : null); } catch (e) { console.error(i.id, e); } }
        return C.desenho(i.id);
      }
      /** O que vai por cima do desenho enquanto o estado pede (pás girando, tela da TV, luz). */
      function sobreDe(i) {
        const a = acaoDe(i.id);
        if (!a || !a.sobre) return '';
        try { return a.sobre(i.e, ligadoNaTomada(i)) || ''; } catch (e) { console.error(i.id, e); return ''; }
      }
      const caixaDe = i => caixaArte(arteDe(i), i.k, i.rot);

      // a luz é redesenhada no próximo quadro quando algo muda (uma vez só, por mais que mude)
      var pedidoLuz = 0;
      function pedirLuz() { if (!pedidoLuz) pedidoLuz = requestAnimationFrame(() => pintarLuz()); }

      // ------------------------------------------------------------ a janela e o mundo
      const janela = U.el('div', { class: 'pc-casa-janela' });
      const mundo = U.el('div', { class: 'pc-casa-mundo', style: `width:${C.W}px;height:${C.H}px` });
      const cenario = U.el('div', { class: 'pc-casa-cenario' });
      const camada = U.el('div', { class: 'pc-casa-itens' });
      const fiosEl = U.el('div', { class: 'pc-casa-fios' });
      const pluguesEl = U.el('div', { class: 'pc-casa-plugues' });
      const fxEl = U.el('div', { class: 'pc-casa-fx' });
      const fixosEl = U.el('div', { class: 'pc-casa-fixos' });    // janelas fechadas, vidro de noite, luzes do teto
      const ceuEl = U.el('div', { class: 'pc-casa-ceu' });          // sol, lua e estrelas (por cima do escuro)
      const LUZ_ESC = 8, LUZ_L = Math.ceil((C.W - C.X0) / LUZ_ESC), LUZ_A = Math.ceil((C.H - C.TOPO) / LUZ_ESC);
      const luzEl = document.createElement('canvas');               // o escuro e as luzes, pequenininho e ampliado
      luzEl.className = 'pc-casa-luz'; luzEl.width = LUZ_L; luzEl.height = LUZ_A;
      luzEl.style.cssText = `left:${C.X0}px;top:${C.TOPO}px;width:${LUZ_L}px;height:${LUZ_A}px;transform:scale(${LUZ_ESC});display:none`;
      mundo.append(cenario, fixosEl, fiosEl, camada, pluguesEl, luzEl, ceuEl, fxEl);
      janela.appendChild(mundo);
      raiz.appendChild(janela);

      // ------------------------------------------------------------ pedaços do cenário (imagens prontas)
      // O cenário tem milhares de formas. Desenhado direto na tela, o navegador refaz esse desenho a cada pedaço novo que
      // aparece no passeio (pesado em aparelho fraco). Por isso ele vira imagens: cada pedaço (PW × PH do mundo) é um SVG
      // separado, só com as camadas que passam por ali (CASA.cenarioEm), mostrado num <img>. O navegador desenha cada
      // imagem uma vez e depois só move. Primeiro vêm os pedaços da tela; depois os outros, um de cada vez, em segundo
      // plano (preparar um pedaço ocupa o processador: em aparelho fraco, todos juntos travariam a entrada). Medido com a
      // CPU 4× mais lenta: passeio de 21–29 quadros/s (SVG direto na tela) para 42–52 (imagens), parada a 60.
      // o mundo começa em C.TOPO (o telhado alto) e em C.X0 (a vaga do carro, à esquerda do x = 0): IX0 é negativo
      const Y0 = C.TOPO, PW = 1350, PH = (C.H - Y0) / 3, IX0 = Math.floor(C.X0 / PW), IX1 = Math.ceil(C.W / PW) - 1, NY = 3;
      const pedacos = {};          // 'ix,iy' -> { img, url }
      function pedacoSvg(ix, iy) {
        const x = ix * PW, y = Y0 + iy * PH;
        return `<svg xmlns="${NS}" viewBox="${x} ${y} ${PW} ${PH}" width="${PW}" height="${PH}">${C.cenarioEm(x - 10, x + PW + 10)}</svg>`;
      }
      function carregarPedaco(ix, iy) {
        const chave = ix + ',' + iy;
        if (pedacos[chave]) return;
        const url = URL.createObjectURL(new Blob([pedacoSvg(ix, iy)], { type: 'image/svg+xml' }));
        const img = new Image(PW, PH);
        img.alt = '';
        img.decoding = 'async';
        img.style.cssText = `left:${ix * PW}px;top:${Y0 + iy * PH}px;width:${PW + 1}px;height:${PH + 1}px`;
        pedacos[chave] = { img, url };
        pedacos[chave].pronto = new Promise(ok => {
          const pronto = () => { if (vivo && pedacos[chave] && pedacos[chave].img === img) cenario.appendChild(img); ok(); };
          img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(pronto);
          img.onerror = pronto;
        });
        img.src = url;
        return pedacos[chave].pronto;
      }
      function soltarPedaco(chave) {
        const p = pedacos[chave];
        if (!p) return;
        p.img.remove(); p.img.removeAttribute('src'); URL.revokeObjectURL(p.url);
        delete pedacos[chave];
      }
      /** Carrega os pedaços que a tela mostra (e uma margem), os mais perto do meio primeiro. */
      function pedacosPerto() {
        const mx = 700, my = 500;
        const ix0 = Math.max(IX0, Math.floor((cam.x - M.x / zoom - mx) / PW)), ix1 = Math.min(IX1, Math.floor((cam.x + (TELA.l + M.x) / zoom + mx) / PW));
        const iy0 = Math.max(0, Math.floor((cam.y - M.y / zoom - Y0 - my) / PH)), iy1 = Math.min(NY - 1, Math.floor((cam.y - Y0 + (TELA.a + M.y) / zoom + my) / PH));
        const querer = [];
        for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) querer.push([ix, iy]);
        // os da tela primeiro
        const cx = cam.x + TELA.l / 2 / zoom, cy = cam.y + TELA.a / 2 / zoom;
        querer.sort((a, b) => Math.hypot((a[0] + .5) * PW - cx, Y0 + (a[1] + .5) * PH - cy) - Math.hypot((b[0] + .5) * PW - cx, Y0 + (b[1] + .5) * PH - cy));
        return Promise.all(querer.map(([ix, iy]) => carregarPedaco(ix, iy)));
      }
      /** Os pedaços que faltam, um de cada vez, com uma folga entre eles (a criança já pode brincar). */
      async function carregarRestante() {
        const ordem = [];
        for (let iy = 0; iy < NY; iy++) for (let ix = IX0; ix <= IX1; ix++) ordem.push([ix, iy]);
        const cx = cam.x + TELA.l / 2 / zoom;
        ordem.sort((a, b) => Math.abs((a[0] + .5) * PW - cx) - Math.abs((b[0] + .5) * PW - cx));
        for (const [ix, iy] of ordem) {
          if (!vivo) return;
          if (pedacos[ix + ',' + iy]) continue;
          // com o carro andando (saindo ou chegando de viagem), espera: preparar um pedaço trava a animação no aparelho fraco
          while (vivo && carro && carro.el.classList.contains('anda')) await new Promise(ok => setTimeout(ok, 200));
          await carregarPedaco(ix, iy);
          await new Promise(ok => setTimeout(ok, 60));
        }
        if (PC.debug) PC.debug.casaPronta = true;
      }
      let timerPedacos = 0;
      const pedacosLogo = () => { if (!timerPedacos) timerPedacos = setTimeout(() => { timerPedacos = 0; if (vivo) pedacosPerto(); }, 120); };

      // cada item é um <svg> pequeno no lugar dele (só o desenho recebe toques: o vazio em volta não)
      function elItem(i) {
        const arte = arteDe(i), b = caixaArte(arte, i.k, i.rot), sobre = sobreDe(i);
        const el = U.svg(`<svg class="pc-casa-item${sobre ? ' anima' : ''}" viewBox="${b.x} ${b.y} ${b.l} ${b.a}" width="${b.l}" height="${b.a}" xmlns="${NS}">` +
          `<g class="casa-leva" style="transform-origin:${-b.x}px ${-b.y}px">${C.em(0, 0, i.k, arte + (sobre ? `<g class="casa-sobre">${sobre}</g>` : ''), i.rot)}</g><g class="casa-efeitos"/></svg>`);
        el.dataset.teste = 'item-' + i.id;
        el.__item = i;
        el.__marca = [arte, sobre, i.k, i.rot].join('|#|');   // (o primeiro ctx.mudou() sem mudança não troca o desenho)
        i.el = el;
        if (naFrenteDela(i.id)) el.classList.add('na-frente');
        if (NOVA) { if (!i.varia) i.varia = [.75 + U.acaso() * .55, .7 + U.acaso() * .6]; el.style.setProperty('--alt', i.varia[0].toFixed(2)); el.style.setProperty('--amp', i.varia[1].toFixed(2)); }
        posicionar(i);
        vaivemDoItem(i, el);
        if (i.e && i.e.dentro) el.style.display = 'none';            // (guardado dentro de outro item: ver acolherEm)
        return el;
      }
      function posicionar(i) {
        const b = caixaDe(i);
        i.el.style.left = (i.x + b.x) + 'px';
        i.el.style.top = (i.y + b.y) + 'px';
        if (i.fioEl) desenharFio(i);
        if (C.LUZES && C.LUZES[i.id]) pedirLuz();
        if (pip.em && pip.em.i === i) seguirLugar();
        sombraDoItem(i);
      }
      // ---- vaivém: coisas que balançam sem parar com os pontos onde estão presas PARADOS.
      //   { tipo, graus, pivo: [x, y] (no desenho do item), ms }
      //   'inclina': os lados escorregam (a rede: os ganchos de cima ficam no lugar e a barriga vai e vem);
      //   'frente':  gira em volta da linha de cima, para frente e para trás, em perspectiva (o balanço do galho);
      //   'gira':    pêndulo de lado (em volta do pivô).
      // O item inteiro pode balançar (acao.vaivem(estado)); a Pipoca e o que fica na frente dela acompanham, no mesmo
      // compasso (todos começam no instante zero do relógio da página).
      const quadrosVaivem = (mx, extra = '') => {
        const g = mx.graus;
        if (mx.tipo === 'frente') return [{ transform: `perspective(900px) rotateX(${-g}deg)${extra}` }, { transform: `perspective(900px) rotateX(${g}deg)${extra}` }];
        if (mx.tipo === 'inclina') return [{ transform: `skewX(${-g}deg)${extra}` }, { transform: `skewX(${g}deg)${extra}` }];
        // 'escala': para frente e para trás sem 3D (dentro de um svg não há perspectiva): longe = menor e mais alto,
        // perto = maior e mais baixo, com a linha de cima (o pivô) parada. de/ate: [escala x, escala y]
        if (mx.tipo === 'escala') return [{ transform: `scale(${mx.de[0]}, ${mx.de[1]})${extra}` }, { transform: `scale(${mx.ate[0]}, ${mx.ate[1]})${extra}` }];
        return [{ transform: `rotate(${-g}deg)${extra}` }, { transform: `rotate(${g}deg)${extra}` }];
      };
      const opVaivem = mx => ({ duration: mx.ms || 1200, direction: 'alternate', iterations: Infinity, easing: NOVA ? 'cubic-bezier(.62, 0, .38, 1)' : 'ease-in-out' });
      function vaivemDoItem(i, el) {
        const a = acaoDe(i.id);
        if (!a || !a.vaivem || !el.animate) return;
        let mx = null;
        try { mx = a.vaivem(i.e); } catch (e) { console.error(i.id, e); }
        if (!mx || !mx.graus) return;
        const b = caixaDe(i);
        el.style.transformOrigin = `${mx.pivo[0] * i.k - b.x}px ${mx.pivo[1] * i.k - b.y}px`;
        // (só depois de o desenho entrar na página: fora dela a animação não anda)
        requestAnimationFrame(() => {
          if (!vivo || i.el !== el || !el.isConnected) return;
          try { el.animate(quadrosVaivem(mx), opVaivem(mx)).startTime = 0; } catch (e) { console.error(i.id, e); }
        });
      }
      // ------------------------------------------------------------ sons contínuos (aparelhos ligados)
      // acao.somLigado(estado, ligado) -> nome de PC.som.loop ('vento', 'agua', 'fogo', 'aquario', 'tv') ou null. O volume
      // cai com a distância do item ao meio da tela (longe, some) e abaixa enquanto a Pipoca fala.
      const sonsVivos = new Map();          // item -> { nome, h }
      function sincronizarSons() {
        if (!vivo) return;
        const querer = new Map();
        itens.forEach(i => {
          const a = acaoDe(i.id);
          if (!a || !a.somLigado) return;
          let nome = null;
          try { nome = a.somLigado(i.e || {}, ligadoNaTomada(i)); } catch (e) { console.error(i.id, e); }
          if (nome) querer.set(i, nome);
        });
        sonsVivos.forEach((v, i) => { if (querer.get(i) !== v.nome) { v.h.parar(); sonsVivos.delete(i); } });
        querer.forEach((nome, i) => { if (!sonsVivos.has(i)) sonsVivos.set(i, { nome, h: PC.som.loop(nome) }); });
        ajustarSons();
      }
      function ajustarSons() {
        if (!sonsVivos.size) return;
        const cx = cam.x + TELA.l / 2 / zoom, cy = cam.y + (TELA.a - BAU) / 2 / zoom;
        const fala = PC.voz.falando() ? 0.4 : 1;
        sonsVivos.forEach((v, i) => {
          const k = Math.max(0, 1 - Math.hypot(i.x - cx, i.y - 150 - cy) / 1700);
          v.h.volume(k * k * fala);
        });
      }
      const timerSons = setInterval(sincronizarSons, 500);
      function pararSons() { clearInterval(timerSons); clearInterval(timerMini); sonsVivos.forEach(v => v.h.parar()); sonsVivos.clear(); }

      // ---- o botão de brincar: a Pipoca chegou perto de uma coisa que tem minijogo (PC.minis[id] = { tela, icone })
      let miniEl = null, miniDe = null;
      function olharMinis() {
        if (!vivo) return;
        camada.classList.toggle('em-aula', !!(aula && aula.conduz()));      // (no dia de aula o toque nos personagens é justo: visita.js)
        const M = PC.minis || {};
        let perto = null, dm = 480;
        if (C.id === 'casa' && !(aula && aula.conduz())) itens.forEach(i => {
          if (!M[i.id]) return;
          const d = Math.abs(i.x - pip.x);
          if (d < dm && Math.abs(i.y - pip.y) < 260) { dm = d; perto = i; }
        });
        if (perto === miniDe) { if (miniEl && perto) { miniEl.style.left = perto.x + 'px'; miniEl.style.top = (perto.y - 215 * (perto.k || 1)) + 'px'; } return; }
        if (miniEl) { miniEl.remove(); miniEl = null; }
        miniDe = perto;
        if (!perto) return;
        const def = M[perto.id];
        miniEl = U.el('div', { class: 'pc-casa-mini', teste: 'mini-' + perto.id, role: 'button', 'aria-label': def.nome || 'Brincar', html: def.icone });
        miniEl.style.left = perto.x + 'px'; miniEl.style.top = (perto.y - 215 * (perto.k || 1)) + 'px';
        miniEl.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); PC.som.clique(); salvar(); PC.telas.ir(def.tela, { de: C.id }); });
        fxEl.appendChild(miniEl);
        PC.som.pulo();
      }
      const timerMini = setInterval(olharMinis, 300);

      /** Redesenha um item no mesmo lugar da pilha (o estado mudou). */
      function redesenharItem(i) {
        sincronizarSons();
        // o desenho não mudou (sentar numa cadeira não muda a cadeira): nada a trocar na tela
        const marca = [arteDe(i), sobreDe(i), i.k, i.rot].join('|#|');
        if (i.el && i.el.parentNode && i.el.__marca === marca && !(acaoDe(i.id) || {}).vaivem) {
          if (pip.em && pip.em.i === i) atualizarLugar();
          return;
        }
        const velho = i.el, novo = elItem(i);
        novo.__marca = marca;
        if (velho && velho.parentNode) velho.parentNode.replaceChild(novo, velho);
        if (i.sombraEl) { i.sombraEl.remove(); i.sombraEl = null; }
        i.temSombra = null;
        sombraDoItem(i);
        aplicarPortas();
        pedirLuz();
        if (pip.em && pip.em.i === i) atualizarLugar();
      }
      /**
       * Portas que escondem o que está grudado nelas (acao.portaEsconde(estado) -> [x0, y0, x1, y1] no desenho, ou null):
       * com a geladeira aberta vemos o lado de dentro, então os ímãs da porta somem. O lugar deles continua o mesmo.
       */
      function aplicarPortas() {
        itens.forEach(o => { if (o.escondido && o.el) o.el.style.visibility = ''; o.escondido = false; });
        itens.forEach(gl => {
          const a = acaoDe(gl.id);
          if (!a || !a.portaEsconde || !gl.el) return;
          let ar = null;
          try { ar = a.portaEsconde(gl.e); } catch (e) { console.error(e); }
          if (!ar) return;
          emCima(gl).forEach(o => {
            if (!o.el || !C.ITENS[o.id].gruda) return;
            const lx = (o.x - gl.x) / gl.k, ly = (o.y - gl.y) / gl.k;
            if (lx < ar[0] || lx > ar[2] || ly < ar[1] || ly > ar[3]) return;
            o.el.style.visibility = 'hidden'; o.escondido = true;
          });
        });
      }
      function redesenharItens() {
        itens = ordemDeApoio(itens);
        camada.innerHTML = '';
        C.ordenar(itens).forEach(i => { i.sombraEl = null; camada.appendChild(elItem(i)); });
        itens = C.ordenar(itens);
        itens.forEach(sombraDoItem);
        camada.appendChild(pipEl);
        if (frenteEl) camada.appendChild(frenteEl);
        if (visitas) visitas.reanexar();
        if (aula) aula.reanexar();
        if (historia) historia.reanexar();
        itens.forEach(i => { if (acaoDe(i.id) && acaoDe(i.id).eletrico) desenharFio(i); });
        aplicarPortas();
      }

      // ------------------------------------------------------------ fios, plugues e tomadas
      // Cada aparelho elétrico tem um fio que sai do ponto acao.eletrico.fio (coordenadas do desenho) e termina num
      // plugue. Solto, o plugue fica no chão ao lado; a criança arrasta até uma tomada (CASA.TOMADAS) e ele encaixa.
      const FIO_MAX = 760;                   // até onde o fio alcança (px do mundo)
      const PEGA_TOMADA = 95;                // soltar o plugue até essa distância da tomada: encaixa
      const pontaFio = i => { const f = acaoDe(i.id).eletrico.fio || [0, -10]; return { x: i.x + f[0] * i.k, y: i.y + f[1] * i.k }; };
      function descanso(i) {
        const a = pontaFio(i), andar = andarEm(a.x, a.y - 10), chao = pisoDe(andar) - 12;
        const x = U.limitar(a.x + 70, limitesX(andar)[0] + 30, limitesX(andar)[1] - 30);
        // aparelho no chão ou em cima de um móvel: o plugue cai no chão; luzinhas lá no alto da parede: ele fica pendurado
        return { x, y: chao - a.y < 420 ? chao : a.y + 170 };
      }
      const posPlugue = i => (i.t != null ? { x: C.TOMADAS[i.t].x, y: C.TOMADAS[i.t].y + 2 } : (i.plugAqui || descanso(i)));
      const PLUGUE_SOLTO = `<svg viewBox="-44 -44 88 88"><g transform="rotate(90)"><path d="M-9 -30 V -20 M9 -30 V -20" stroke="#B9B3CC" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M-9 -30 V -20 M9 -30 V -20" stroke="#3A2A5A" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="-19" y="-22" width="38" height="40" rx="10" fill="#fff" stroke="#3A2A5A" stroke-width="5"/><rect x="-11" y="16" width="22" height="12" rx="4" fill="#5A4A78"/></g></svg>`;
      const PLUGUE_LIGADO = `<svg viewBox="-44 -44 88 88"><rect x="-21" y="-22" width="42" height="40" rx="11" fill="#fff" stroke="#3A2A5A" stroke-width="5"/>` +
        `<rect x="-12" y="16" width="24" height="12" rx="4" fill="#5A4A78"/><circle cx="0" cy="-3" r="5" fill="#5CC84A" stroke="#3A2A5A" stroke-width="2.5"/></svg>`;
      function desenharFio(i) {
        if (!i.fioEl) {
          i.fioEl = document.createElementNS(NS, 'svg');
          i.fioEl.setAttribute('class', 'pc-casa-fio');
          fiosEl.appendChild(i.fioEl);
          i.plugEl = U.el('div', { class: 'pc-casa-plugue', teste: 'plugue-' + i.id, 'aria-label': 'Plugue' });
          i.plugEl.__item = i;
          pluguesEl.appendChild(i.plugEl);
          i.plugEstado = '';
        }
        const a = pontaFio(i), b = posPlugue(i);
        const piso = pisoDe(andarEm(a.x, a.y - 10));
        // o fio cai em curva e encosta no chão quando sobra fio
        const meioX = (a.x + b.x) / 2, sobra = Math.max(0, FIO_MAX * .55 - Math.hypot(b.x - a.x, b.y - a.y));
        const cy = Math.min(piso + 6, Math.max(a.y, b.y) + 40 + sobra * .5);
        const x0 = Math.min(a.x, b.x, meioX) - 30, y0 = Math.min(a.y, b.y) - 30, x1 = Math.max(a.x, b.x, meioX) + 30, y1 = Math.max(a.y, b.y, cy) + 30;
        const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${meioX.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        i.fioEl.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
        i.fioEl.setAttribute('width', x1 - x0); i.fioEl.setAttribute('height', y1 - y0);
        i.fioEl.style.left = x0 + 'px'; i.fioEl.style.top = y0 + 'px';
        i.fioEl.innerHTML = `<path d="${d}" fill="none" stroke="#3A2A5A" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7C6E96" stroke-width="5" stroke-linecap="round"/>`;
        const est = i.t != null ? 'ligado' : 'solto';
        if (i.plugEstado !== est) { i.plugEl.innerHTML = est === 'ligado' ? PLUGUE_LIGADO : PLUGUE_SOLTO; i.plugEstado = est; }
        i.plugEl.style.left = b.x + 'px'; i.plugEl.style.top = b.y + 'px';
        // ligado na tomada, o plugue fica na parede, ATRÁS dos móveis (junto com os fios); solto ou na mão, na frente
        const pai = est === 'ligado' ? fiosEl : pluguesEl;
        if (i.plugEl.parentNode !== pai) pai.appendChild(i.plugEl);
      }
      function tirarFio(i) {
        if (i.fioEl) i.fioEl.remove();
        if (i.plugEl) i.plugEl.remove();
        i.fioEl = i.plugEl = null; i.t = null; i.plugAqui = null;
      }
      const ocupada = (t, menos) => itens.some(o => o !== menos && o.t === t);
      function tomadaMaisPerto(pt, raio, livre, menos) {
        let melhor = -1, d = raio;
        C.TOMADAS.forEach((tm, k) => { const dd = Math.hypot(tm.x - pt.x, tm.y - pt.y); if (dd < d && (!livre || !ocupada(k, menos))) { d = dd; melhor = k; } });
        return melhor;
      }
      /** Uma tomada pisca (a Pipoca está mostrando onde ligar). */
      function piscarTomada(k) {
        if (k < 0) return;
        const anel = U.el('div', { class: 'pc-casa-anel', style: `left:${C.TOMADAS[k].x}px;top:${C.TOMADAS[k].y}px` });
        fxEl.appendChild(anel);
        setTimeout(() => anel.remove(), U.duracao(2200));
      }
      /** O plugue foi solto em pt: encaixa numa tomada perto (se o fio alcançar) ou volta para o chão. */
      function soltarPlugue(i, pt) {
        const k = tomadaMaisPerto(pt, PEGA_TOMADA, false, i);
        i.plugEl.classList.remove('pegado');
        i.plugAqui = null;
        if (k >= 0 && ocupada(k, i)) { pipocaDiz('Essa tomada já está ocupada!'); PC.som.soltar(); }
        else if (k >= 0 && Math.hypot(C.TOMADAS[k].x - pontaFio(i).x, C.TOMADAS[k].y - pontaFio(i).y) > FIO_MAX) {
          pipocaDiz('O fio não alcança! Leve para mais perto da tomada.'); PC.som.soltar();
        } else if (k >= 0) {
          i.t = k;
          PC.som.encaixar();
          particulas('faisca', C.TOMADAS[k].x, C.TOMADAS[k].y, 6);
          redesenharItem(i);
        } else PC.som.soltar();
        desenharFio(i);
        salvar();
      }
      /** Depois de mudar um aparelho de lugar: se o fio não alcança mais a tomada, o plugue sai. */
      function conferirFio(i) {
        const a = acaoDe(i.id);
        if (!a || !a.eletrico) return;
        if (i.t != null && Math.hypot(C.TOMADAS[i.t].x - pontaFio(i).x, C.TOMADAS[i.t].y - pontaFio(i).y) > FIO_MAX) {
          i.t = null; PC.som.soltar(); redesenharItem(i);
        }
        desenharFio(i);
      }

      // ------------------------------------------------------------ efeitos: partículas que voam e somem
      const PARTICULAS = {
        pipoca: () => `<svg viewBox="-20 -20 40 40" width="40" height="40"><g fill="#FFFAF0" stroke="#3A2A5A" stroke-width="3"><circle cx="-5" cy="2" r="8"/><circle cx="5" cy="1" r="8"/><circle cx="0" cy="-6" r="8"/></g><circle cx="0" cy="2" r="6" fill="#FFFAF0"/><circle cx="2" cy="6" r="2.5" fill="#FFD23F"/></svg>`,
        bolha: () => `<svg viewBox="-20 -20 40 40" width="40" height="40"><circle r="13" fill="#E6F6FF" fill-opacity=".55" stroke="#4DA3FF" stroke-width="3"/><circle cx="-4" cy="-5" r="3.5" fill="#fff"/></svg>`,
        gota: () => `<svg viewBox="-14 -20 28 40" width="28" height="40"><path d="M0 -14 Q 10 2 8 8 A 8 8 0 0 1 -8 8 Q -10 2 0 -14 Z" fill="#7CC8FF" stroke="#3A2A5A" stroke-width="3"/><circle cx="-3" cy="4" r="2" fill="#fff"/></svg>`,
        nota: () => `<svg viewBox="-20 -24 40 48" width="40" height="48"><path d="M4 8 V -16 L 16 -19 V -11 L 4 -8" fill="#3A2A5A" stroke="#3A2A5A" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-2" cy="9" rx="8" ry="6" transform="rotate(-20 -2 9)" fill="${U.escolher(['#9B7BFF', '#FF8FC2', '#2EC4B6', '#FFC93C'])}" stroke="#3A2A5A" stroke-width="3"/></svg>`,
        coracao: () => `<svg viewBox="-18 -16 36 32" width="36" height="32"><path d="M0 10 C -16 -1 -9 -14 0 -6 C 9 -14 16 -1 0 10 Z" fill="#FF7A9A" stroke="#3A2A5A" stroke-width="3" stroke-linejoin="round"/></svg>`,
        estrela: () => `<svg viewBox="-16 -16 32 32" width="32" height="32"><path d="M0 -13 Q 3 -3 13 0 Q 3 3 0 13 Q -3 3 -13 0 Q -3 -3 0 -13 Z" fill="#FFD23F" stroke="#3A2A5A" stroke-width="3" stroke-linejoin="round"/></svg>`,
        faisca: () => `<svg viewBox="-12 -12 24 24" width="24" height="24"><path d="M0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z" fill="#FFE27A" stroke="#3A2A5A" stroke-width="2" stroke-linejoin="round"/></svg>`,
        vapor: () => `<svg viewBox="-24 -20 48 40" width="48" height="40"><g fill="#FFFFFF" fill-opacity=".85" stroke="#B9B3CC" stroke-width="3"><circle cx="-8" cy="4" r="11"/><circle cx="8" cy="2" r="12"/><circle cx="0" cy="-7" r="10"/></g></svg>`,
        vento: () => `<svg viewBox="-30 -12 60 24" width="60" height="24"><path d="M-26 0 Q -8 -10 8 0 T 26 -2" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/><path d="M-26 0 Q -8 -10 8 0 T 26 -2" fill="none" stroke="#9BD3F5" stroke-width="3" stroke-linecap="round"/></svg>`,
        z: () => `<svg viewBox="-16 -16 32 32" width="32" height="32"><text x="0" y="10" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="30" fill="#fff" stroke="#3A2A5A" stroke-width="5" paint-order="stroke">z</text></svg>`,
        folha: () => `<svg viewBox="-16 -16 32 32" width="32" height="32"><path d="M-10 8 Q -12 -10 10 -10 Q 10 10 -10 8 Z" fill="#5CC84A" stroke="#3A2A5A" stroke-width="3"/></svg>`,
      };
      /** n partículas do tipo saindo do ponto (x, y) do mundo. opcoes: { dx, dy (direção média), espalha, ms, sobe } */
      function particulas(tipo, x, y, n = 6, op = {}) {
        if (tipo === 'vento') { ventinhos(x, y, n, op); return; }
        const desenho = PARTICULAS[tipo] || PARTICULAS.estrela;
        const dx = op.dx || 0, dy = op.dy != null ? op.dy : -110, espalha = op.espalha != null ? op.espalha : 80, ms = op.ms || 900;
        for (let k = 0; k < n; k++) {
          const el = U.el('div', { html: desenho() });
          el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.opacity = '0';   // (some antes de começar e depois de acabar)
          el.style.margin = '-20px 0 0 -20px';
          fxEl.appendChild(el);
          const vx = dx + (Math.random() - .5) * espalha * 2, vy = dy + (Math.random() - .5) * espalha;
          const giro = (Math.random() - .5) * 120, atraso = op.seguidas ? k * (op.seguidas) : Math.random() * 120;
          const anim = U.animar(el, [
            { transform: 'translate(0, 0) scale(.4) rotate(0deg)', opacity: 0 },
            { transform: `translate(${vx * .35}px, ${vy * .45}px) scale(1) rotate(${giro * .4}deg)`, opacity: 1, offset: .25 },
            { transform: `translate(${vx}px, ${vy + (op.cai ? 160 : 0)}px) scale(.9) rotate(${giro}deg)`, opacity: 0 },
          ], { duration: ms, delay: atraso, easing: op.cai ? 'cubic-bezier(.2,.6,.6,1)' : 'ease-out', fill: 'both' });
          const fim = () => el.remove();
          if (anim && anim.finished) anim.finished.then(fim, fim); else setTimeout(fim, ms + atraso + 50);
        }
      }

      /**
       * Vento: rajadas que se desenham no ar. Cada uma é um risco ondulado que termina num caracol; ele aparece da
       * ponta de trás para a da frente enquanto anda na direção do vento, e some apagando a partir de trás (como um
       * sopro passando). Vão na direção (dx, dy), com tamanhos, alturas e caracóis (para cima ou para baixo) variados.
       * Desempenho: um SVG pequeno por rajada; só transform e o traço do caminho mudam.
       */
      function ventinhos(x, y, n, op) {
        const dx = op.dx != null ? op.dx : 240, dy = op.dy || 0, espalha = op.espalha != null ? op.espalha : 40;
        const ms = op.ms || 1100, passo = op.seguidas || 140, ang = Math.atan2(dy, dx) * 180 / Math.PI, dist = Math.hypot(dx, dy) || 200;
        for (let k = 0; k < n; k++) {
          const tam = .75 + Math.random() * .45, cima = (k % 2 === 0) !== (Math.random() < .3) ? -1 : 1;
          // risco ondulado (0 a 150) e o caracol na ponta; L = comprimento aproximado do traço
          const d = `M0 0 C 26 ${-10 * cima} 52 ${10 * cima} 80 0 S 120 ${-8 * cima} 138 ${2 * cima} q 16 ${10 * cima} 6 ${22 * cima} q -12 ${8 * cima} -18 ${-4 * cima} q -4 ${-10 * cima} 8 ${-12 * cima}`;
          const L = 230;
          const el = U.el('div', { html: `<svg viewBox="-10 -40 180 80" width="180" height="80" style="overflow:visible"><path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/><path d="${d}" fill="none" stroke="#7CC4F0" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>` });
          const desvio = (Math.random() - .5) * espalha * 2;
          el.style.cssText = `left:${x}px;top:${y}px;margin:-40px 0 0 -10px;opacity:0;transform-origin:10px 40px`;
          fxEl.appendChild(el);
          const atraso = k * passo + Math.random() * 60;
          const base = `rotate(${ang.toFixed(1)}deg) translateY(${desvio.toFixed(1)}px)`;
          const anim = U.animar(el, [
            { transform: `${base} translateX(0) scale(${(tam * .9).toFixed(2)})`, opacity: 0 },
            { transform: `${base} translateX(${(dist * .3).toFixed(0)}px) scale(${tam.toFixed(2)})`, opacity: 1, offset: .2 },
            { transform: `${base} translateX(${(dist * .8).toFixed(0)}px) scale(${tam.toFixed(2)})`, opacity: 1, offset: .75 },
            { transform: `${base} translateX(${dist.toFixed(0)}px) scale(${(tam * 1.05).toFixed(2)})`, opacity: 0 },
          ], { duration: ms, delay: atraso, easing: 'linear', fill: 'both' });
          // o traço: desenha de trás para a frente e depois apaga a partir de trás
          el.querySelectorAll('path').forEach(pth => {
            pth.style.strokeDasharray = `${L} ${L}`;
            U.animar(pth, [{ strokeDashoffset: L }, { strokeDashoffset: 0, offset: .55 }, { strokeDashoffset: -L * .98 }],
              { duration: ms, delay: atraso, easing: 'ease-in-out', fill: 'both' });
          });
          const fim = () => el.remove();
          if (anim && anim.finished) anim.finished.then(fim, fim); else setTimeout(fim, ms + atraso + 50);
        }
      }

      // ------------------------------------------------------------ o que acontece ao tocar numa coisa (modo brincar)
      const timersAcao = [];
      /** O "contexto" que cada ação recebe: o estado, o mundo e os efeitos prontos. */
      function contexto(i) {
        const k = i.k;
        const noMundo = (lx, ly) => ({ x: i.x + lx * k, y: i.y + ly * k });
        const ctx = {
          estado: i.e,
          ligado: ligadoNaTomada(i),
          /** guarda o estado e redesenha o item (o desenho e o "sobre" mudam com o estado) */
          mudou() { redesenharItem(i); emCima(i).forEach(o => { if (o.el && o.el.parentNode) redesenharItem(o); }); salvar(); },   // (o que está em cima pode mudar junto: o fogo acendeu)
          /** desenho por cima do item por ms (coordenadas do desenho do item); devolve uma função que tira antes */
          mostrar(svg, ms = 1200) {
            const g = i.el && i.el.querySelector('.casa-efeitos');
            if (!g) return () => {};
            const sub = document.createElementNS(NS, 'g');
            sub.setAttribute('transform', `rotate(${i.rot || 0}) scale(${k})`);
            sub.innerHTML = svg;
            g.appendChild(sub);
            i.el.classList.add('anima');
            const tirar = () => { sub.remove(); if (i.el && !i.el.querySelector('.casa-sobre') && !g.childNodes.length) i.el.classList.remove('anima'); };
            timersAcao.push(setTimeout(tirar, U.duracao(ms)));
            return tirar;
          },
          particulas(tipo, lx, ly, n, op) { const p = noMundo(lx, ly); particulas(tipo, p.x, p.y, n, op); },
          som(nome) { if (PC.som && PC.som[nome]) PC.som[nome](); },
          diz(texto) { return pipocaDiz(texto); },
          pular() { mexer(i, 'pula'); },
          tremer() { mexer(i, 'treme'); },
          balancar() { mexer(i, 'balanca'); },
          depois(ms, fn) { timersAcao.push(setTimeout(() => { if (vivo) fn(); }, U.duracao(ms))); },
          /** coisas da casa perto deste item (raio em px do mundo), para uma ação mexer em outra (ex.: o fogão e a panela) */
          perto(raio = 260) { return itens.filter(o => o !== i && Math.hypot(o.x - i.x, o.y - i.y) < raio).map(o => ({ id: o.id, estado: o.e, contexto: () => contexto(o) })); },
          noMundo,
          /** a Pipoca olha para cá */
          olhar() { rig.olhar(Math.sign(i.x - pip.x), -.2, 1500); },
          /** a Pipoca, no lugar deste móvel, dorme (true) ou acorda (false) */
          dormir(v) { if (pip.em && pip.em.i === i) dormirNoLugar(v); },
          /** a Pipoca faz uma pose por um tempo */
          pipocaMomento(pose, ms) { rig.momento(pose, ms); },
          /** a Pipoca, sentada ou deitada num lugar e de mãos vazias, pega uma coisa de segurar (um livro); devolve se pegou */
          pipocaPega(def) { return !!pip.em && pegarNaMao(def, i.e); },
          /** o <svg> deste item na tela (para animar partes dele sem redesenhar) */
          el() { return i.el; },
          /** o elemento da Pipoca (para levá-la por um caminho com uma animação de transform: o escorregador) */
          pipocaEl() { return pipEl; },
          /** solta a coisa que este item guardava (acao.acolhe): em (x, y) do desenho deste item, com velocidade (px/s do mundo) */
          devolverItem(id, x, y, vx, vy) { return devolverItem(i, id, i.x + x * i.k, i.y + y * i.k, vx, vy); },
          /** este item guarda a coisa id? */
          guarda(id) { return itens.some(o => o.id === id && o.e && o.e.dentro === i.id); },
          /** a sombra no chão do item, quando ele tem uma (a bola): para animações próprias que sobem (o quique) */
          sombraEl() { return i.sombraEl || null; },
          /** toca em OUTRO item como a criança tocaria (a prateleira faz os instrumentos dela tocarem em sequência) */
          tocarOutro(id) { const o = itens.find(q => q.id === id); if (!o || o === i) return false; brincarCom(o); return true; },
          /** a Pipoca está em pé (não num móvel), no mesmo cômodo e a menos de raio (px do mundo) deste item? */
          /** de que lado deste item está a Pipoca (-1 esquerda, 1 direita) */
          ladoDaPipoca() { return Math.sign(pip.x - i.x) || 1; },
          pipocaPerto(raio = 420) { return !pip.em && !foto && Math.abs(pip.x - i.x) < raio && comodoEm(pip.x, pip.y - 100) === comodoEm(i.x, i.y - 100); },
          /** a Pipoca estava molhada e se seca (devolve se estava) */
          secar() { return secar(); },
          /** a Pipoca faz uma cara por um tempo, sem sair da pose (sentada continua sentada) */
          pipocaCara(r, ms) { expressao(r, ms); },
          /** mostra o desenho deste item grande no meio da tela, com a casa borrada atrás (a foto do sagui) */
          ampliar() { abrirFoto(i); },
        };
        return ctx;
      }
      function mexer(i, classe) {
        if (!i.el) return;
        if (NOVA) i.el.style.setProperty('--alt', (.75 + U.acaso() * .55).toFixed(2));
        i.el.classList.remove('pula', 'treme', 'balanca', 'assenta'); void i.el.offsetWidth; i.el.classList.add(classe);
        if (classe === 'pula') sombraNoPulo(i);
      }

      // ---- a sombra das coisas: fica no chão. O desenho traz a sombra embaixo (CASA.sombra, class casa-sombra); quando a
      // coisa sai do chão (levada pelo dedo, caindo, voando como a bola, pulando), essa sombra some e uma sombra no chão
      // fica embaixo dela, menor e mais clara quanto mais alto ela está. A bola (física) usa sempre a do chão: ela gira
      // e a sombra do desenho giraria junto.
      const temSombra = i => (i.temSombra != null ? i.temSombra : (i.temSombra = /class="casa-sombra"/.test(arteDe(i))));
      function sombraDoItem(i) {
        if (!i.el) return;
        const fisica = !!(acaoDe(i.id) || {}).fisica && !(i.e && i.e.dentro);
        const noAr = fisica || !!i.queda || i.el.classList.contains('pegado');
        if (!noAr || !(temSombra(i) || fisica) || !i.el.parentNode) {            // (a bola sempre tem a do chão)
          if (i.sombraEl) { i.sombraEl.remove(); i.sombraEl = null; }
          i.el.classList.remove('no-ar');
          return;
        }
        i.el.classList.add('no-ar');
        if (!i.sombraEl) i.sombraEl = U.el('div', { class: 'pc-casa-sombra' });
        if (i.sombraEl.nextSibling !== i.el) i.el.parentNode.insertBefore(i.sombraEl, i.el);
        const b = caixaDe(i), cx = i.x + b.x + b.l / 2, chao = chaoEmbaixo(cx, i.y), alto = Math.max(0, chao - i.y);
        const k = U.limitar(1 - alto / 700, 0, 1), larg = Math.min(b.l * .8, 300) / 230;
        i.sombraEl.style.left = cx + 'px'; i.sombraEl.style.top = chao + 'px';
        i.sombraEl.style.transform = `scale(${(larg * (.4 + .6 * k)).toFixed(3)}, ${(.4 + .6 * k).toFixed(3)})`;
        i.sombraEl.style.opacity = (.3 + .7 * k).toFixed(2);
      }
      /** O chão embaixo de (x, y): o piso do andar, ou lá fora o telhado (C.SOLIDOS) se ele estiver embaixo. */
      function chaoEmbaixo(x, y) {
        const andar = andarEm(x, y - 20);
        let chao = pisoDe(andar);
        if (andar === 'fora') (C.SOLIDOS || []).forEach(([x1, y1, x2, y2]) => {
          if (x1 === x2 || x < Math.min(x1, x2) || x > Math.max(x1, x2)) return;
          const sy = y1 + (y2 - y1) * (x - x1) / (x2 - x1);
          if (sy >= y - 6 && sy < chao) chao = sy;
        });
        return chao;
      }
      /** O pulinho (ctx.pular, o toque): a coisa sobe e a sombra fica no chão, encolhendo no alto do pulo. */
      function sombraNoPulo(i) {
        if (!temSombra(i) || !i.el.parentNode || i.el.classList.contains('no-ar')) return;
        const b = caixaDe(i), cx = i.x + b.x + b.l / 2, larg = Math.min(b.l * .8, 300) / 230;
        const el = U.el('div', { class: 'pc-casa-sombra pula' });
        const esc = `scale(${larg.toFixed(3)}, 1)`;
        el.style.cssText = `left:${cx}px;top:${i.y}px;transform:${esc};--esc:${esc}`;
        i.el.parentNode.insertBefore(el, i.el);
        i.el.classList.add('no-ar');
        timersAcao.push(setTimeout(() => { el.remove(); if (i.el && !i.sombraEl) i.el.classList.remove('no-ar'); }, U.duracao(560)));
      }
      function brincarCom(i) {
        const a = acaoDe(i.id);
        rig.olhar(Math.sign(i.x - pip.x), -.2, 1500);
        if (!a) { mexer(i, 'pula'); PC.som.clique(); return; }
        if (a.eletrico && !ligadoNaTomada(i) && !(a.tocarSemTomada && a.tocarSemTomada(contexto(i)))) {
          // aparelho fora da tomada: a Pipoca avisa e mostra a tomada livre mais perto
          mexer(i, 'treme');
          PC.som.soltar();
          pipocaDiz(U.escolher(['Ih, precisa ligar na tomada!', 'Ih, precisa colocar na tomada!']));
          piscarTomada(tomadaMaisPerto(pontaFio(i), 99999, true, i));
          if (i.plugEl) { i.plugEl.classList.remove('chama'); void i.plugEl.offsetWidth; i.plugEl.classList.add('chama'); }
          return;
        }
        const ctx = contexto(i);
        const lg = pip.em && pip.em.i === i ? lugaresDe(i)[pip.em.k] : null;
        if (lg && lg.tocar) { try { lg.tocar(ctx, infoLugar()); } catch (e) { console.error(i.id, e); } return; }
        if (a.tocar) { try { a.tocar(ctx); } catch (e) { console.error(i.id, e); } }
        else if (a.eletrico) {
          // aparelho sem ação própria: liga e desliga
          i.e.ligado = !i.e.ligado; ctx.som(i.e.ligado ? 'clique' : 'soltar'); ctx.mudou();
        }
      }

      // ------------------------------------------------------------ foto ampliada (o quadro do sagui)
      // O quadro aparece grande no meio da tela; a casa fica borrada e PARADA atrás (as animações dela pausam e a
      // Pipoca da casa se esconde: assim o borrado é feito uma vez só, e não a cada quadro, o que pesaria em aparelho
      // fraco). Uma Pipoca própria aparece ao lado da foto. Tocar em qualquer lugar fecha.
      let foto = null;
      // a história da foto (gravada inteira num áudio só: vozes/longas.js). Na 1ª vez toca inteira e não dá para pular;
      // depois, a foto amplia calada e aparece o botão de contar de novo (o balãozinho de fala).
      const FALA_FOTO = 'Olha só! Esse é o meu vovô Tufo! Ele é um sagui-de-tufos-brancos, igualzinho a mim. Sabia que a gente é um macaquinho bem pequenininho do Brasil? Cabe na palma da mão! Olha os tufinhos brancos nas orelhas, e o rabo listrado! A gente mora nas árvores e adora comer frutinhas. Quem tirou essa foto foi Evija Martina.';
      let historiaOuvida = !!(guardado && guardado.historiaTufo);
      function abrirFoto(i) {
        if (foto) return;
        PC.som.pegar();
        const el = U.el('div', { class: 'pc-casa-foto', teste: 'foto', role: 'dialog', 'aria-label': C.ITENS[i.id].nome });
        el.innerHTML = `<div class="moldura"><svg viewBox="-104 -280 208 290" xmlns="${NS}">${C.desenho(i.id)}</svg></div>`;
        const pe = U.el('div', { class: 'pip' });
        el.appendChild(pe);
        janela.classList.add('foto-aberta');
        hud.classList.add('some'); bau.classList.add('some');
        raiz.appendChild(el);
        // a própria Pipoca da casa vai para o lado da foto (uma Pipoca viva só: a casa borrada fica parada)
        if (quedaPipoca) { quedaPipoca.vivo = false; quedaPipoca = null; }
        tirarSombraChao();
        pe.appendChild(pipEl);
        pipEl.style.left = '0px'; pipEl.style.top = '0px';
        // na foto ela fica sempre de pé, mesmo se estava deitada ou balançando num móvel (fecharFoto devolve o lugar)
        pipEl.classList.remove('deitada');
        vaivem.forEach(a => { try { a.cancel(); } catch (e) { /* já acabou */ } });
        vaivem = [];
        pipEl.style.transformOrigin = '';
        rig.pose('feliz');
        rig.olhar(1, -.3, 4000);
        foto = { el, aberta: performance.now(), presa: false };
        const f = foto;
        // botão de contar a história de novo (aparece depois da 1ª vez inteira)
        const bis = U.el('div', { class: 'bis', teste: 'contar-de-novo', role: 'button', 'aria-label': 'Contar a história de novo' });
        bis.innerHTML = ICONE_MODO.falar;
        bis.addEventListener('pointerdown', ev => ev.stopPropagation());
        PC.aoTocar(bis, () => { if (foto === f && !f.presa) contar(); });
        el.appendChild(bis);
        const contar = () => {
          rig.olhar(1, -.3, 2500);
          const fala = pipocaDiz(FALA_FOTO);
          gesticularHistoria(f, fala);
          return fala;
        };
        if (!historiaOuvida) {
          // 1ª vez: a história toca inteira, sem pular (tocar na tela não fecha até acabar)
          f.presa = true;
          setTimeout(() => {
            if (foto !== f) return;
            contar().then(() => {
              if (foto !== f) return;
              f.presa = false;
              historiaOuvida = true; salvar();
              el.classList.add('com-bis');
            });
          }, U.duracao(500));
        } else el.classList.add('com-bis');
        PC.aoTocar(el, () => { if (foto === f && !f.presa && performance.now() - f.aberta > 350) fecharFoto(); }, { som: false });
      }
      /* Enquanto conta a história do vovô Tufo, a Pipoca gesticula e muda a expressão a cada frase (aprovado em
         teste/pipoca-discurso.html, "proposta 2"). As frases começam nos tempos do áudio gravado (as pausas dele). */
      const ROSTOS = {
        encantada: { olhoEsc: 1.14, sobOp: 1, sobEy: -4, sobDy: -4, corar: .95, bSorriso: 1 },
        orgulhosa: { feliz: .85, corar: 1.1, cabRot: 6, sobOp: .6, sobEy: -2, sobDy: -2 },
        risonha: { feliz: 1, corar: 1.05, bSorriso: 1.2, cabRot: -4 },
        curiosa: { olhoEsc: 1.08, sobOp: 1, sobEy: -7, sobDy: -1, sobEr: -6, cabRot: -9 },
        espantada: { olhoEsc: 1.22, sobOp: 1, sobEy: -6, sobDy: -6, corar: .8 },
        sonhadora: { palE: .45, palD: .45, cabRot: 6, corar: 1, olharY: -2 },
        piscadinha: { corar: 1.05 },   // (com o joinha: o rosto é a piscadinha da própria pose, só mais corada)
      };
      const P_FOTO = [1, -.3], P_CRIANCA = [-.1, 0];
      const ROTEIRO_FOTO = [
        ['surpresa', 'encantada', P_FOTO], ['aponta', 'orgulhosa', P_FOTO], ['carinho', 'risonha', P_CRIANCA], ['pensa', 'curiosa', P_CRIANCA],
        ['surpresa', 'espantada', P_CRIANCA], ['aponta', 'encantada', P_FOTO], ['normal', 'sonhadora', P_CRIANCA], ['joia', 'piscadinha', P_CRIANCA]];
      const INICIOS_FOTO = (() => {
        const frases = FALA_FOTO.split(/(?<=[.!?…])\s+/);
        const s = (window.PC_BOCAS || {})['9001-historia-vovo-tufo.mp3'] || '';
        const cues = [...s.matchAll(/([A-HX])(\d+)/g)].map(m => [m[1], +m[2] / 100]);
        const total = cues.length ? cues[cues.length - 1][1] : 22;
        const pausas = cues.filter(c => c[0] === 'X').map(c => c[1]);
        const soma = frases.reduce((a, b) => a + b.length, 0);
        let acc = 0;
        return frases.map((fr, k) => {
          const est = total * acc / soma; acc += fr.length;
          if (!k) return 0;
          const perto = pausas.reduce((m, p) => (Math.abs(p - est) < Math.abs(m - est) ? p : m), Infinity);
          return Math.abs(perto - est) < 1 ? perto : est;
        });
      })();
      function gesticularHistoria(f, fala) {
        let atual = -1, t0 = performance.now();
        const aplicar = k => { const [pose, rosto, olha] = ROTEIRO_FOTO[k]; rig.pose(pose); rig.rosto(ROSTOS[rosto]); rig.olhar(olha[0], olha[1], 8000); };
        const parar = () => { f.gesto = 0; if (rig.rosto) rig.rosto(null); if (foto === f) rig.pose('feliz'); };
        const seguir = () => {
          if (foto !== f || !vivo) { parar(); return; }
          // pelo tempo do áudio gravado; sem ele (voz do aparelho), por uma estimativa do tempo
          let t = PC.voz.tempoAgora ? PC.voz.tempoAgora() : -1;
          if (t < 0) t = (performance.now() - t0) / 1000 * (INICIOS_FOTO[INICIOS_FOTO.length - 1] / 20);
          let k = 0;
          while (k + 1 < INICIOS_FOTO.length && INICIOS_FOTO[k + 1] <= t + .15) k++;
          if (k !== atual) { atual = k; aplicar(k); }
          f.gesto = requestAnimationFrame(seguir);
        };
        aplicar(0); atual = 0;
        f.gesto = requestAnimationFrame(seguir);
        fala.then(() => { cancelAnimationFrame(f.gesto); parar(); });
      }
      function fecharFoto() {
        if (!foto) return;
        if (foto.gesto) cancelAnimationFrame(foto.gesto);
        rig.rosto(null);
        const f = foto; foto = null;
        if (PC.voz.parar) PC.voz.parar();
        PC.som.soltar();
        janela.classList.remove('foto-aberta');
        hud.classList.remove('some'); bau.classList.remove('some');
        // a Pipoca volta para o lugar dela na casa
        camada.appendChild(pipEl);
        posPipoca();
        rig.pose('normal');
        if (pip.em) atualizarLugar();
        f.el.classList.add('sai');
        setTimeout(() => f.el.remove(), U.duracao(260));
      }

      // ------------------------------------------------------------ a Pipoca viva
      const PK = 1.2;
      var visitas = null;                    // personagens de visita (js/casa/visita.js); criado lá embaixo, com a câmera pronta
      var aula = null;                       // o dia de aula (js/escola/aula.js): o roteiro que conduz a escola, quando há
      var historia = null;                   // a história na casa (js/historia.js): as caixas da mudança, a plaquinha, a noite
      const pipEl = U.el('div', { class: 'pc-casa-pipoca', teste: 'pipoca', role: 'img', 'aria-label': 'Pipoca' });
      const rig = PC.pipoca.criar(pipEl, { pose: 'acena' });
      var porCima = [];                                                    // desenhos presos nela por um tempo (o ursinho no abraço, a pipa)
      // ---- (anim=nova) molas por cima da Pipoca: um transform no desenho dela (o svg de dentro), que não briga com o
      // transform da caixa dela (deitada, vaivém). Ao pegar: estica; arrastando: balança pendurada no dedo, atrasada em
      // relação ao movimento; ao pousar: achata e volta com mola; ao sentar: voa em arco até o lugar e se acomoda.
      const ef = { ang: [0, 0, 0], sx: [1, 0, 1], sy: [1, 0, 1], origem: 'pes', seg: false, raf: 0, ult: 0, lx: null, vx: 0, voo: null };
      function efAcordar() { if (NOVA && !ef.raf) { ef.ult = 0; ef.raf = requestAnimationFrame(efPasso); } }
      function efPasso(t) {
        ef.raf = 0;
        const svg = pipEl.firstElementChild;
        if (!vivo || !svg) return;
        const dt = ef.ult ? Math.min(.05, (t - ef.ult) / 1000) : 1 / 60; ef.ult = t;
        if (ef.seg) { if (ef.lx != null) ef.vx = ef.vx * .6 + ((pip.x - ef.lx) / dt) * .4; ef.lx = pip.x; } else { ef.vx = 0; ef.lx = null; }
        ef.ang[2] = ef.seg ? U.limitar(-ef.vx * .022, -22, 22) : 0;
        ef.sy[2] = ef.seg ? 1.05 : 1; ef.sx[2] = ef.seg ? .96 : 1;
        let quieto = !ef.seg;
        for (const k of ['ang', 'sx', 'sy']) {
          const s = ef[k], kk = k === 'ang' ? 90 : 260, am = k === 'ang' ? 8 : 13;
          s[1] += (-(s[0] - s[2]) * kk - s[1] * am) * dt; s[0] += s[1] * dt;
          if (Math.abs(s[0] - s[2]) > .002 || Math.abs(s[1]) > .02) quieto = false;
        }
        let ox = 0, oy = 0;
        if (ef.voo) {
          const v = ef.voo, u = Math.min(1, (t - v.t0) / v.ms), e = 1 - Math.pow(1 - u, 3);
          let dx = v.dx * (1 - e), dy = v.dy * (1 - e) - Math.sin(Math.PI * u) * 70;
          if (pipEl.classList.contains('deitada')) [dx, dy] = [-dy, dx];          // (deitada, o desenho está girado -90°)
          ox = dx; oy = dy; quieto = false;
          if (u >= 1) { ef.voo = null; ef.origem = 'pes'; ef.sy[0] = .86; ef.sx[0] = 1.1; ef.sy[1] = ef.sx[1] = 0; }
        }
        svg.style.transformOrigin = ef.origem === 'mao' ? '50% 22%' : '50% 97%';
        svg.style.transform = quieto ? '' : `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) rotate(${ef.ang[0].toFixed(2)}deg) scale(${ef.sx[0].toFixed(3)}, ${ef.sy[0].toFixed(3)})`;
        if (!quieto) ef.raf = requestAnimationFrame(efPasso);
      }
      function efPegou() { if (!NOVA) return; ef.seg = true; ef.origem = 'mao'; ef.sy[1] += 2.4; ef.sx[1] -= 1.6; efAcordar(); }
      function efPousou(forca) { if (!NOVA) return; ef.seg = false; ef.origem = 'pes'; const f = U.limitar(forca, 0, 1); ef.sy[0] = 1 - .2 * f; ef.sx[0] = 1 + .16 * f; ef.sy[1] = ef.sx[1] = 0; efAcordar(); }
      function posPipoca() {
        pipEl.style.left = (pip.x - 135 * PK) + 'px'; pipEl.style.top = (pip.y - 263 * PK) + 'px'; marcarPipocaNoMapa();
        porCima.forEach(el => { el.style.left = (pip.x - 500) + 'px'; el.style.top = (pip.y - 900) + 'px'; });
      }
      // a Pipoca no mapinha (o mapa é esticado: 1 px de largura = 32 do mundo, de altura = 44; a bolinha compensa)
      var marcaPip = null;
      function marcarPipocaNoMapa() { if (marcaPip) marcaPip.setAttribute('transform', `translate(${Math.round(pip.x)} ${Math.round(pip.y - 150)})`); }
      posPipoca();
      redesenharItens();
      setTimeout(() => {
        // a Pipoca estava num móvel quando a casa foi guardada: volta para lá
        const g = guardado && guardado.pipoca && guardado.pipoca.em;
        itens.forEach(i => { if (i.e) { delete i.e.pip; delete i.e.solta; } });
        const i = g && itens.find(o => o.id === g.id);
        if (vivo && i && lugaresDe(i)[g.k]) { ocupar(i, g.k, false); dormirNoLugar(!!guardado.pipoca.dorme && escuroParaDormir(i)); }
      }, 0);

      // ------------------------------------------------------------ câmera
      // cam = o ponto do mundo que fica no canto (0, 0) do palco. A tela do aparelho pode ir além do palco (mx, my
      // em px virtuais de cada lado): a janela cobre isso também e a câmera nunca mostra o que está fora do mundo.
      const cam = { x: 0, y: 0 };
      const M = { x: 0, y: 0 };
      // zoom: 1 = tamanho normal; menos que 1 mostra mais da casa, mais que 1 chega mais perto. Um ponto da tela p (px
      // virtuais do palco) mostra o ponto do mundo cam + p / zoom.
      const Z_MIN = .5, Z_MAX = 1.35;
      let zoom = U.limitar(+((guardado && guardado.zoom) || 1), Z_MIN, Z_MAX);
      const alturaBau = () => (!C.BAU ? 0 : bauAberto ? BAU : BAU_FECHADO);
      const bauTopo = () => TELA.a + M.y - alturaBau();
      function margens() {
        const e = PC.palco.escala || 1;
        M.x = Math.max(0, Math.round(PC.palco.ox / e)); M.y = Math.max(0, Math.round(PC.palco.oy / e));
        Object.assign(janela.style, { left: -M.x + 'px', top: -M.y + 'px', width: TELA.l + 2 * M.x + 'px', height: TELA.a + 2 * M.y + 'px' });
        Object.assign(bau.style, { left: -M.x + 'px', width: TELA.l + 2 * M.x + 'px' });
        posBau();
        moverCam(cam.x, cam.y);
      }
      function posBau() { bau.style.top = bauTopo() + 'px'; bau.classList.toggle('fechado', !bauAberto); }
      // embaixo, a câmera para quando o gramado fica logo acima do baú (não mostra terra nem o fim do mundo)
      const limY = () => C.CHAO + 80 - bauTopo() / zoom;
      function moverCam(x, y) {
        cam.x = U.limitar(x, C.X0 + M.x / zoom, C.W - (TELA.l + M.x) / zoom);
        cam.y = U.limitar(y, C.TOPO + M.y / zoom, Math.max(C.TOPO + M.y / zoom, limY()));
        mundo.style.transform = `translate3d(${(M.x - cam.x * zoom).toFixed(2)}px, ${(M.y - cam.y * zoom).toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`;
        atualizarMapinha();
        pedacosLogo();
        ajustarSons();
      }
      /** Muda o zoom mantendo parado o ponto do mundo que está embaixo do ponto da tela p (o meio dos dedos, ou o meio
       *  da tela nos botões). */
      function zoomEm(z, p) {
        z = U.limitar(z, Z_MIN, Z_MAX);
        if (Math.abs(z - zoom) < .0005) return;
        const w = telaParaMundo(p);
        zoom = z;
        moverCam(w.x - p.x / zoom, w.y - p.y / zoom);
      }
      const meioDaTela = () => ({ x: TELA.l / 2, y: (bauTopo() - M.y) / 2 });
      let animZoom = 0;
      /** Zoom dos botões: o estado já vai para o fim e quem anima é o navegador (uma animação de transform roda na
       *  placa de vídeo: a camada só estica durante o movimento e é refeita uma vez, no tamanho final; mudando a escala
       *  quadro a quadro pelo código, a camada era refeita a cada quadro e a tela piscava no celular). */
      function zoomAnimado(z) {
        z = U.limitar(z, Z_MIN, Z_MAX);
        acabarZoom();
        const de = mundo.style.transform, dur = U.duracao(260);
        zoomEm(z, meioDaTela());
        const para = mundo.style.transform;
        if (dur > 0 && mundo.animate && de && de !== para) {
          // Enquanto a animação roda, o estilo fica no valor de PARTIDA e só no fim passa para o de chegada. (Com o
          // estilo já no fim, o celular mostrava um quadro do fim antes de a animação começar: a tela piscava.)
          mundo.style.transform = de;
          const a = animZoom = mundo.animate([{ transform: de }, { transform: para }], { duration: dur, easing: 'cubic-bezier(.22, .8, .3, 1)', fill: 'both' });
          a.onfinish = () => { if (animZoom === a) acabarZoom(); };
        }
        mostrarZoom(); salvar();
      }
      /** Termina já a animação do zoom (se houver): o mundo vai para o lugar final (antes de um arraste, de outro zoom). */
      function acabarZoom() {
        const a = animZoom;
        if (!a) return;
        animZoom = 0;
        moverCam(cam.x, cam.y);                 // o estilo vai para o valor final...
        try { a.cancel(); } catch (e) { /* já acabou */ }   // ...e só então a animação sai
      }
      let glide = 0;
      function deslizar(x, y, ms = 600) {
        cancelAnimationFrame(glide);
        const x0 = cam.x, y0 = cam.y, t0 = performance.now(), dur = U.duracao(ms);
        const passo = t => {
          const u = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - u, 3);
          moverCam(x0 + (x - x0) * e, y0 + (y - y0) * e);
          if (u < 1 && vivo) glide = requestAnimationFrame(passo); else salvar();
        };
        glide = requestAnimationFrame(passo);
      }
      let inercia = 0;
      function soltarComInercia(vx, vy) {
        cancelAnimationFrame(inercia);
        let ult = performance.now();
        const passo = t => {
          const dt = Math.min(50, t - ult) / 1000; ult = t;
          vx *= Math.pow(.04, dt); vy *= Math.pow(.04, dt);
          moverCam(cam.x - vx * dt / zoom, cam.y - vy * dt / zoom);
          if (vivo && Math.hypot(vx, vy) > 30) inercia = requestAnimationFrame(passo); else salvar();
        };
        inercia = requestAnimationFrame(passo);
      }

      // ------------------------------------------------------------ luz: janelas, luz do teto, dia e noite
      // Cada cômodo escurece conforme as janelas fechadas e a noite; a luz do teto (interruptor) clareia tudo; as coisas
      // acesas (abajur, luminária, TV, luzinhas...: CASA.LUZES) abrem uma poça de luz quente no escuro do cômodo delas.
      // Desempenho: o escuro é UM canvas pequeno (1/8 do mundo) ampliado pela placa de vídeo, redesenhado só quando
      // algo muda (e a cada quadro só enquanto anoitece ou enquanto uma luz é arrastada). De dia, tudo aberto, ele some.
      // (cada lugar diz os cômodos que escurecem e o pedaço do mundo de cada um: CASA.COMODOS, CASA.AREA, CASA.CORPO)
      const COMODOS = C.COMODOS || [];
      function luzDe(nome) { return (C.partes[nome] && C.partes[nome].luz) || null; }
      const AREA = C.AREA || {};
      const CORPO = C.CORPO || [0, 0, 0, 0];
      const comodoEm = (x, y) => COMODOS.find(nm => { const a = AREA[nm]; return x >= a[0] && x < a[2] && y >= a[1] && y < a[3]; }) || null;
      COMODOS.forEach(nm => { const lz = luzDe(nm); if (lz && (!Array.isArray(fechadas[nm]) || fechadas[nm].length !== lz.janelas.length)) fechadas[nm] = lz.janelas.map(() => false); });
      let noiteK = noite ? 1 : 0;

      /** Um desenho solto no mundo (coordenadas do mundo), num svg do tamanho dele. */
      function svgNoMundo(arte, classe) {
        const b = caixaArte(arte, 1, 0);
        const el = U.svg(`<svg class="${classe || ''}" viewBox="${b.x} ${b.y} ${b.l} ${b.a}" width="${b.l}" height="${b.a}" xmlns="${NS}">${arte}</svg>`);
        el.style.left = b.x + 'px'; el.style.top = b.y + 'px';
        el.__caixa = b;
        return el;
      }
      const fixos = {};   // cômodo -> { janelas: [{ vidro, fechada }], lustre }
      function montarFixos() {
        fixosEl.innerHTML = '';
        COMODOS.concat('quintal').forEach(nm => {
          const lz = luzDe(nm);
          if (!lz) return;
          const f = fixos[nm] = { janelas: [], lustre: null };
          (lz.janelas || []).forEach(j => {
            const vidro = U.el('div', { class: 'pc-casa-vidro-noite', style: `left:${j.x}px;top:${j.y}px;width:${j.w}px;height:${j.h}px` });
            fixosEl.appendChild(vidro);
            f.janelas.push({ vidro, fechada: null });
          });
          desenharFixos(nm);
        });
      }
      function desenharFixos(nm, anima) {
        const lz = luzDe(nm), f = fixos[nm];
        if (!lz || !f) return;
        f.janelas.forEach((jj, k) => {
          // de noite, o que fica por cima do vidro (caixilho, cortinas abertas, babado) vem de novo por cima do escuro
          const querPorCima = noite && lz.sobreVidro;
          if (querPorCima && !jj.porCima) {
            try { jj.porCima = svgNoMundo(lz.sobreVidro(lz.janelas[k], k)); } catch (e) { console.error(nm, e); }
            if (jj.porCima) fixosEl.insertBefore(jj.porCima, jj.vidro.nextSibling);
          } else if (!querPorCima && jj.porCima) {
            // amanhecendo: o escuro do vidro some devagar (1,4 s); o que fica por cima dele só sai depois
            const sai = jj.porCima; jj.porCima = null;
            setTimeout(() => sai.remove(), U.duracao(1600));
          }
          const fech = !!(fechadas[nm] && fechadas[nm][k]);
          if (fech && !jj.fechada) {
            // cortina: as duas metades vêm dos lados para o meio; persiana (lz.fecha 'cima'): desce de cima
            let el;
            try { el = svgNoMundo(lz.fechada(lz.janelas[k], k)); } catch (e) { console.error(nm, e); return; }
            const cima = lz.fecha === 'cima';
            jj.fechada = cima ? [el] : [el, el.cloneNode(true)];
            jj.fechada.forEach((p, n) => {
              p.__caixa = el.__caixa;
              p.setAttribute('class', 'pc-casa-cortina ' + (cima ? 'cima' : 'lado ' + (n ? 'dir' : 'esq')) + (anima ? ' cai' : ''));
            });
            const antes = (jj.porCima || jj.vidro).nextSibling;
            jj.fechada.forEach(p => fixosEl.insertBefore(p, antes));
          } else if (!fech && jj.fechada) {
            const sai = jj.fechada; jj.fechada = null;
            if (anima) {
              sai.forEach(p => { p.classList.remove('cai'); p.classList.add('abre'); });
              setTimeout(() => sai.forEach(p => p.remove()), U.duracao(450));
            } else sai.forEach(p => p.remove());
          }
        });
        if (lz.lustre) {
          const aceso = nm === 'quintal' ? noite : !!acesas[nm];
          if (f.lustre && f.lustre.__aceso === aceso) return;
          if (f.lustre) f.lustre.remove();
          try { f.lustre = svgNoMundo(C.em(lz.lustre.x, lz.lustre.y, 1, lz.lustre.desenho(aceso))); } catch (e) { console.error(nm, e); return; }
          f.lustre.__aceso = aceso;
          fixosEl.appendChild(f.lustre);
        }
      }
      // coisas do cenário que funcionam ao tocar (CASA.partes.<c>.tocaveis: o chuveiro): ligado = desenha `sobre`
      const tocaveis = [];
      Object.keys(C.partes).forEach(nm => (C.partes[nm].tocaveis || []).forEach(t => tocaveis.push(t)));
      function desenharTocavel(t) {
        if (t.el) { t.el.remove(); t.el = null; }
        if (!ligados[t.id]) return;
        try { t.el = svgNoMundo(t.sobre()); } catch (e) { console.error(t.id, e); return; }
        fixosEl.appendChild(t.el);
      }
      /** Toque no cenário: interruptor ou lustre acende/apaga a luz do teto; janela abre/fecha a cortina. */
      function tocarFixo(w) {
        if (tocarCarro(w)) return true;
        for (const t of tocaveis) {
          const [x0, y0, x1, y1] = t.area();
          if (w.x < x0 || w.x > x1 || w.y < y0 || w.y > y1) continue;
          if (modo === 'falar') { PC.som.clique(); pipocaDiz(t.nome); return true; }
          ligados[t.id] = !ligados[t.id];
          if (ligados[t.id] && PC.som[t.som]) PC.som[t.som](); else PC.som.clique();
          desenharTocavel(t); salvar();
          if (pip.em) atualizarLugar();                        // (a Pipoca na banheira reage ao chuveiro)
          return true;
        }
        for (const nm of COMODOS) {
          const lz = luzDe(nm), f = fixos[nm];
          if (!lz || !f) continue;
          const it = lz.interruptor, b = f.lustre && f.lustre.__caixa;
          const noLustre = b && w.x > b.x && w.x < b.x + b.l && w.y > b.y && w.y < b.y + b.a;
          if ((it && Math.abs(w.x - it.x) < 56 && Math.abs(w.y - it.y) < 66) || noLustre) {
            if (modo === 'falar') { PC.som.clique(); pipocaDiz(noLustre ? 'Lustre!' : 'Interruptor!'); return true; }
            acesas[nm] = !acesas[nm]; setTimeout(reverSono, 0);
            PC.som.clique();
            desenharFixos(nm); pedirLuz(); salvar();
            return true;
          }
          const k = (lz.janelas || []).findIndex(j => w.x > j.x - 40 && w.x < j.x + j.w + 40 && w.y > j.y - 60 && w.y < j.y + j.h + 30);
          if (k >= 0) {
            if (modo === 'falar') { PC.som.clique(); pipocaDiz('Janela!'); return true; }
            fechadas[nm][k] = !fechadas[nm][k];
            PC.som.pegar();
            desenharFixos(nm, true); pedirLuz(); salvar();
            return true;
          }
        }
        return false;
      }

      // ---- o escuro
      const lctx = luzEl.getContext('2d');
      function escuroDe(nm) {
        const lz = luzDe(nm), fe = fechadas[nm] || [], n = lz ? lz.janelas.length : 0;
        const frac = n ? fe.filter(Boolean).length / n : 0;
        const base = .6 * frac * (1 - noiteK) + (.72 + .05 * frac) * noiteK;
        return { base, a: acesas[nm] ? base * .1 : base };
      }
      /** As luzes acesas agora (no mundo): { x, y, r, ry, f, cor, ceu } */
      function fontes() {
        const lista = [];
        itens.forEach(i => {
          const fn = C.LUZES && C.LUZES[i.id];
          if (!fn) return;
          let ls = null;
          try { ls = fn(i.e || {}, ligadoNaTomada(i)); } catch (e) { return; }
          if (!ls) return;
          ls.forEach(l => lista.push({ x: i.x + l.x * i.k, y: i.y + l.y * i.k, r: l.r * i.k, ry: (l.ry || l.r) * i.k, f: l.f, cor: l.cor }));
        });
        COMODOS.forEach(nm => {
          const lz = luzDe(nm);
          if (!lz || !lz.lustre || !acesas[nm]) return;
          const [dx, dy] = lz.lustre.lampada || [0, 0];
          lista.push({ x: lz.lustre.x + dx, y: lz.lustre.y + dy, r: 1100, ry: 800, f: .5 });
        });
        const q = luzDe('quintal');
        if (q && q.lustre && noiteK > .01) { const [dx, dy] = q.lustre.lampada || [0, 0]; lista.push({ x: q.lustre.x + dx, y: q.lustre.y + dy, r: 560, f: .85 * noiteK }); }
        if (noiteK > .01 && C.SOL) lista.push({ x: C.SOL.x, y: C.SOL.y, r: 520, f: .5 * noiteK, cor: '#FFF6C8' });
        return lista;
      }
      const rgba = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a.toFixed(3)})`; };
      function pintarLuz() {
        pedidoLuz = 0;
        if (!vivo) return;
        const ext = .7 * noiteK, esc = {};
        let algum = ext > .005;
        COMODOS.forEach(nm => { esc[nm] = escuroDe(nm); if (esc[nm].a > .005) algum = true; });
        luzEl.style.display = algum ? '' : 'none';
        if (!algum) return;
        const g = lctx;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        g.clearRect(0, 0, LUZ_L, LUZ_A);
        g.setTransform(1 / LUZ_ESC, 0, 0, 1 / LUZ_ESC, -C.X0 / LUZ_ESC, -C.TOPO / LUZ_ESC);   // desenha em coordenadas do mundo
        g.fillStyle = 'rgb(14,18,54)';
        if (ext > .005) { g.globalAlpha = ext; g.fillRect(C.X0, C.TOPO, C.W - C.X0, C.H - C.TOPO); }
        COMODOS.forEach(nm => {
          const [x0, y0, x1, y1] = AREA[nm];
          g.clearRect(x0, y0, x1 - x0, y1 - y0);
          if (esc[nm].a > .005) { g.globalAlpha = esc[nm].a; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
        });
        // as luzes: furam o escuro (só dentro do cômodo delas; as de fora, só fora da casa) e pintam um pouco da cor
        fontes().forEach(l => {
          const nm = comodoEm(l.x, l.y);
          const base = nm ? esc[nm].base : ext;
          if (base < .02) return;
          g.save();
          g.beginPath();
          if (nm) { const [x0, y0, x1, y1] = AREA[nm]; g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); }
          else { g.rect(C.X0, C.TOPO, C.W - C.X0, C.H - C.TOPO); g.rect(CORPO[0], CORPO[1], CORPO[2] - CORPO[0], CORPO[3] - CORPO[1]); g.clip('evenodd'); }
          g.translate(l.x, l.y); g.scale(1, l.ry / l.r);
          const fura = g.createRadialGradient(0, 0, 0, 0, 0, l.r);
          fura.addColorStop(0, `rgba(0,0,0,${l.f})`); fura.addColorStop(.4, `rgba(0,0,0,${(l.f * .6).toFixed(3)})`); fura.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = fura;
          g.beginPath(); g.arc(0, 0, l.r, 0, Math.PI * 2); g.fill();
          const t = Math.min(.3, base * .42) * l.f;
          if (t > .01) {
            const cor = l.cor || '#FFC56B', rr = l.r * .75;
            const tinta = g.createRadialGradient(0, 0, 0, 0, 0, rr);
            tinta.addColorStop(0, rgba(cor, t)); tinta.addColorStop(1, rgba(cor, 0));
            g.globalCompositeOperation = 'source-over'; g.fillStyle = tinta;
            g.beginPath(); g.arc(0, 0, rr, 0, Math.PI * 2); g.fill();
          }
          g.restore();
        });
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        // pelo vão da porta dos fundos aparece o quintal: ali vale o escuro de fora
        const PORTA = C.VAO_ESCURO;
        if (!PORTA) return;
        g.clearRect(PORTA[0], PORTA[1], PORTA[2] - PORTA[0], PORTA[3] - PORTA[1]);
        if (ext > .005) { g.globalAlpha = ext; g.fillRect(PORTA[0], PORTA[1], PORTA[2] - PORTA[0], PORTA[3] - PORTA[1]); g.globalAlpha = 1; }
      }

      // ---- o céu: sol, lua e estrelas (vivos, por cima do escuro)
      // (o lugar sem C.astro, como a escola, é só de dia: o sol dele faz parte do cenário)
      const S = C.SOL || { x: -9999, y: -9999 };
      const solEl = U.el('div', { class: 'pc-casa-astro', style: `left:${S.x - 200}px;top:${S.y - 200}px;width:400px;height:400px` });
      const luaEl = U.el('div', { class: 'pc-casa-astro', style: `left:${S.x - 160}px;top:${S.y - 160}px;width:320px;height:320px` });
      if (C.astro) {
        solEl.append(U.svg(`<svg class="pc-casa-raios" viewBox="-200 -200 400 400" width="400" height="400" xmlns="${NS}">${C.astro.raios()}</svg>`),
          U.svg(`<svg viewBox="-200 -200 400 400" width="400" height="400" xmlns="${NS}">${C.astro.sol()}</svg>`));
        luaEl.append(U.svg(`<svg viewBox="-160 -160 320 320" width="320" height="320" xmlns="${NS}">${C.astro.lua()}</svg>`));
      }
      const ESTRELA = 'M0 -10 Q 2 -2 10 0 Q 2 2 0 10 Q -2 2 -10 0 Q -2 -2 0 -10 Z';
      (C.astro ? C.astro.estrelas() : []).forEach(([x, y, r, brilha]) => {
        const el = U.svg(`<svg class="pc-casa-estrela${brilha ? ' brilha' : ''}" viewBox="-11 -11 22 22" width="${r * 2.2}" height="${r * 2.2}" xmlns="${NS}"><path d="${ESTRELA}" fill="#FFF3B0"/></svg>`);
        el.style.left = (x - r * 1.1) + 'px'; el.style.top = (y - r * 1.1) + 'px';
        if (brilha) el.style.animationDelay = (x % 13) / 10 + 's';
        ceuEl.appendChild(el);
      });
      ceuEl.append(solEl, luaEl);
      function mostrarCeu() {
        solEl.classList.toggle('fora', noite);
        luaEl.classList.toggle('fora', !noite);
        ceuEl.classList.toggle('dia', !noite);
        mundo.classList.toggle('noite', noite);
      }
      let animNoite = 0;
      function mudarNoite(v) {
        if (v === noite) return;
        noite = v;
        mostrarCeu();
        mapinha.classList.toggle('noite', noite); mostrarAstroBtn();
        COMODOS.concat('quintal').forEach(nm => desenharFixos(nm));
        cancelAnimationFrame(animNoite);
        const k0 = noiteK, k1 = v ? 1 : 0, t0 = performance.now(), dur = U.duracao(1800);
        const passo = t => {
          if (!vivo) return;
          const u = dur > 0 ? U.limitar((t - t0) / dur, 0, 1) : 1;
          noiteK = k0 + (k1 - k0) * u * u * (3 - 2 * u);
          pintarLuz();
          if (u < 1) animNoite = requestAnimationFrame(passo);
        };
        animNoite = requestAnimationFrame(passo);
        if (noite) reverSono(); else if (pip.em && lugaresDe(pip.em.i)[pip.em.k].dormeDeNoite) dormirNoLugar(false);
        salvar();
      }
      montarFixos();
      tocaveis.forEach(desenharTocavel);
      mostrarCeu();
      pedirLuz();

      // ------------------------------------------------------------ HUD: voltar e mapinha
      const hud = U.el('div', { class: 'hud pc-casa-hud' });
      const bVoltar = PC.ui.botaoIcone('voltar', 'Voltar', () => PC.telas.voltar());
      bVoltar.dataset.teste = 'voltar';
      const mapinha = U.el('div', { class: 'pc-casa-mapinha', teste: 'mapinha', role: 'button', 'aria-label': 'Mapa do lugar' });
      mapinha.innerHTML = `<svg viewBox="${C.X0} ${C.TOPO} ${C.W - C.X0} ${C.H - C.TOPO}" preserveAspectRatio="none" xmlns="${NS}">` +
        `<rect class="ceu" x="${C.X0}" y="${C.TOPO}" width="${C.W - C.X0}" height="${C.H - C.TOPO}" fill="#BFE8FF"/><rect x="${C.X0}" y="${C.CHAO}" width="${C.W - C.X0}" height="${C.H - C.CHAO}" fill="#7CCB5E"/>` +
        C.mapinha() +
        `<rect class="vista" width="${TELA.l}" height="${TELA.a}" fill="rgba(155,123,255,.18)" stroke="#9B7BFF" stroke-width="90"/>` +
        // a Pipoca: uma bolinha marrom de borda branca num anel coral (parado: o mapinha não fica se redesenhando)
        `<g class="pip"><ellipse class="pip-onda" rx="230" ry="312" fill="none" stroke="#FF7A6B" stroke-width="70"/>` +
        `<ellipse rx="170" ry="231" fill="#C98A55" stroke="#FFFFFF" stroke-width="70"/></g></svg>`;
      const vistaMapa = mapinha.querySelector('.vista');
      marcaPip = mapinha.querySelector('.pip');
      marcarPipocaNoMapa();
      // o sol (de dia) ou a lua (de noite) no canto do mapinha: tocar troca o dia pela noite
      const astroBtn = U.el('div', { class: 'pc-casa-astro-btn', teste: 'sol', role: 'button' });
      function mostrarAstroBtn() {
        if (!C.astro) return;
        astroBtn.setAttribute('aria-label', noite ? 'Fazer amanhecer' : 'Fazer anoitecer');
        astroBtn.innerHTML = `<svg viewBox="-200 -200 400 400" xmlns="${NS}">` + (noite ? C.astro.lua() : C.astro.raios() + C.astro.sol()) + '</svg>';
      }
      astroBtn.addEventListener('pointerdown', ev => ev.stopPropagation());
      PC.aoTocar(astroBtn, () => {
        mudarNoite(!noite);
        pipocaDiz(noite ? U.escolher(['Ficou de noite! Boa noite!', 'Olha a lua!']) : U.escolher(['Bom dia! O sol voltou!', 'Amanheceu!']));
      });
      if (C.astro) hud.appendChild(astroBtn);
      mapinha.classList.toggle('noite', noite);
      mostrarAstroBtn();
      function atualizarMapinha() {
        vistaMapa.setAttribute('x', cam.x); vistaMapa.setAttribute('y', cam.y);
        vistaMapa.setAttribute('width', TELA.l / zoom); vistaMapa.setAttribute('height', TELA.a / zoom);
      }
      desligar.push(PC.arrastar(mapinha, {
        limiar: 4,
        aoTocar: (p, ev) => irPeloMapa(ev),
        aoMover: (p, ev) => irPeloMapa(ev, true),
      }));
      function irPeloMapa(ev, ja) {
        if (!ev) return;
        const r = mapinha.getBoundingClientRect();
        const fx = U.limitar((ev.clientX - r.left) / r.width, 0, 1), fy = U.limitar((ev.clientY - r.top) / r.height, 0, 1);
        const x = C.X0 + fx * (C.W - C.X0) - TELA.l / 2 / zoom, y = C.TOPO + fy * (C.H - C.TOPO) - (TELA.a - alturaBau()) / 2 / zoom;
        if (ja) { cancelAnimationFrame(glide); moverCam(x, y); salvar(); } else { PC.som.clique(); deslizar(x, y); }
      }
      // modo: brincar (mãozinha) ou ouvir os nomes (balão). Tocar troca; a Pipoca avisa.
      const ICONE_MODO = {
        brincar: PC.arte.mao().replace('<svg ', '<svg class="pc-casa-mao" '),
        falar: '<svg viewBox="0 0 64 64"><path d="M10 12 H 54 A 8 8 0 0 1 62 20 V 40 A 8 8 0 0 1 54 48 H 28 L 14 58 L 17 48 H 10 A 8 8 0 0 1 2 40 V 20 A 8 8 0 0 1 10 12 Z" fill="#fff" stroke="#3A2A5A" stroke-width="4.5" stroke-linejoin="round"/>' +
          '<path d="M16 30 V 30 M24 24 V 36 M32 19 V 41 M40 23 V 37 M48 29 V 31" stroke="#9B7BFF" stroke-width="5.5" stroke-linecap="round"/></svg>',
      };
      const bModo = U.el('div', { class: 'pc-casa-modo', teste: 'modo', role: 'switch' });
      bModo.innerHTML = `<span class="trilho"></span><span class="bolinha"></span>` +
        `<span class="op brincar" data-teste="modo-brincar">${ICONE_MODO.brincar}</span><span class="op falar" data-teste="modo-falar">${ICONE_MODO.falar}</span>`;
      function mostrarModo() {
        bModo.className = 'pc-casa-modo ' + modo;
        bModo.setAttribute('aria-checked', modo === 'falar' ? 'true' : 'false');
        bModo.setAttribute('aria-label', modo === 'falar' ? 'Modo: ouvir os nomes' : 'Modo: brincar');
      }
      mostrarModo();
      // tocar num lado escolhe aquele modo; tocar no que já está escolhido também troca (fica fácil para quem só toca)
      let ladoTocado = null;
      bModo.addEventListener('pointerdown', ev => {
        const r = bModo.getBoundingClientRect();
        ladoTocado = ev.clientX < r.left + r.width / 2 ? 'brincar' : 'falar';
      });
      PC.aoTocar(bModo, () => {
        const novo = ladoTocado && ladoTocado !== modo ? ladoTocado : (modo === 'falar' ? 'brincar' : 'falar');
        modo = novo;
        mostrarModo();
        pipocaDiz(modo === 'falar' ? 'Agora eu falo o nome das coisas!' : 'Agora é para brincar!');
        salvar();
      });
      // zoom: lupa com + e com − (a criança também pode afastar ou juntar dois dedos na casa)
      const lupa = sinal => `<svg viewBox="0 0 64 64"><circle cx="27" cy="27" r="17" fill="#fff" stroke="#3A2A5A" stroke-width="5"/>` +
        `<path d="M40 40 L 54 54" stroke="#3A2A5A" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M19 27 H 35${sinal > 0 ? ' M27 19 V 35' : ''}" stroke="#9B7BFF" stroke-width="5.5" stroke-linecap="round"/></svg>`;
      const bMais = U.el('div', { class: 'pc-casa-zoom mais', teste: 'zoom-mais', role: 'button', 'aria-label': 'Chegar mais perto', html: lupa(1) });
      const bMenos = U.el('div', { class: 'pc-casa-zoom menos', teste: 'zoom-menos', role: 'button', 'aria-label': 'Ver mais da casa', html: lupa(-1) });
      const bArrumar = U.el('div', { class: 'pc-casa-zoom arrumar', teste: 'arrumar', role: 'button', 'aria-label': 'Arrumar a casa: guardar tudo no baú',
        html: `<svg class="seta" viewBox="0 0 64 64"><path d="M49 32 A 17 17 0 1 1 41 17.6" fill="none" stroke="#3A2A5A" stroke-width="6" stroke-linecap="round"/>` +
          `<path d="M40 6 L 43 19 L 30 21" fill="none" stroke="#3A2A5A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
          `<svg class="certo" viewBox="0 0 64 64"><path d="M16 34 L 28 46 L 49 20" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>` });
      let timerArrumar = 0;
      PC.aoTocar(bArrumar, () => {
        if (bArrumar.classList.contains('confirma')) { clearTimeout(timerArrumar); arrumarCasa(); return; }
        bArrumar.classList.add('confirma');
        timerArrumar = setTimeout(() => bArrumar.classList.remove('confirma'), 3500);
      }, { som: true });
      function mostrarZoom() { bMais.classList.toggle('fim', zoom >= Z_MAX - .01); bMenos.classList.toggle('fim', zoom <= Z_MIN + .01); }
      PC.aoTocar(bMais, () => zoomAnimado(zoom >= .99 ? Z_MAX : Math.min(1, zoom * 1.4)));
      PC.aoTocar(bMenos, () => zoomAnimado(zoom > 1.01 ? 1 : zoom / 1.4));
      mostrarZoom();
      // engrenagem (música, voz e o cadeado dos adultos), ao lado do mapinha
      const bOpcoes = PC.opcoes.botao({ aoAbrir: () => PC.ui.pipoca.calar() });
      bOpcoes.classList.add('pc-casa-opcoes');
      hud.append(bVoltar, bModo, bOpcoes, mapinha, bMais, bMenos);
      if (EH_CASA && PC.historia) hud.appendChild(PC.historia.botaoLivro(raiz));   // (o livro da Pipoca: onde a história parou)
      if (C.BAU) hud.appendChild(bArrumar);            // (arrumar = guardar no baú)
      raiz.appendChild(hud);

      // ------------------------------------------------------------ o baú
      const bau = U.el('div', { class: 'pc-casa-bau' + (bauAberto ? '' : ' fechado'), teste: 'bau' });
      const alca = U.el('div', { class: 'pc-casa-alca', teste: 'alca-bau', role: 'button', 'aria-label': 'Abrir ou fechar o baú' });
      alca.innerHTML = `<svg viewBox="0 0 46 30"><path d="M8 22 L 23 9 L 38 22" fill="none" stroke="#3A2A5A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const abasEl = U.el('div', { class: 'pc-casa-abas' });
      const vao = U.el('div', { class: 'pc-casa-cartas-vao' });
      const cartas = U.el('div', { class: 'pc-casa-cartas' });
      vao.appendChild(cartas);
      bau.append(U.el('div', { class: 'tampa' }), U.el('div', { class: 'beirada' }), alca, abasEl, vao);
      if (!C.BAU) bau.style.display = 'none';      // (o lugar sem baú: as coisas dele já estão lá)
      raiz.appendChild(bau);
      PC.aoTocar(alca, () => { bauAberto = !bauAberto; posBau(); moverCam(cam.x, cam.y); salvar(); });

      function miniatura(id, w, h) {
        const b = caixa(id);
        return `<svg viewBox="${b.x} ${b.y} ${b.l} ${b.a}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}">${C.desenho(id)}</svg>`;
      }
      let aba = 'moveis', rolagem = 0;
      ABAS.forEach(a => {
        const el = U.el('div', { class: 'pc-casa-aba', teste: 'aba-' + a.id, role: 'button', style: '--cor:' + a.cor });
        el.innerHTML = miniatura(a.icone, 60, 46);
        el.__aba = a.id;
        PC.aoTocar(el, () => { aba = a.id; rolagem = 0; montarCartas(); }, { som: true });
        abasEl.appendChild(el);
      });
      const naCasa = id => itens.some(i => i.id === id);
      // o baú tem o que vem com a casa e o que a criança ganhou nas estações (com o modo de desenvolvedor: tudo)
      const deSempre = new Set(C.inicial().map(i => i.id));
      const ganhos = new Set();
      PC.dados.figurinhas().forEach(id => { const it = C.itemDoPremio(id); if (it) ganhos.add(it); });
      const tudo = !!(PC.dev && PC.dev.ativo && PC.dev.ativo());
      // (e o que já saiu das caixas da mudança: js/historia.js)
      const temItem = id => tudo || deSempre.has(id) || ganhos.has(id) || (EH_CASA && PC.historia && PC.historia.descoberto(id));
      function montarCartas() {
        abasEl.querySelectorAll('.pc-casa-aba').forEach(el => el.classList.toggle('atual', el.__aba === aba));
        cartas.innerHTML = '';
        const lista = Object.values(C.ITENS).filter(it => it.aba === aba && !naCasa(it.id) && temItem(it.id));
        lista.forEach(it => {
          const c = U.el('div', { class: 'pc-casa-carta' + (EH_CASA && PC.historia && PC.historia.novo(it.id) ? ' novo' : ''), teste: 'carta-' + it.id, 'aria-label': it.nome });
          c.innerHTML = miniatura(it.id, 90, 90);
          c.__id = it.id;
          cartas.appendChild(c);
        });
        if (!lista.length) cartas.appendChild(U.el('div', { class: 'pc-casa-carta vazia' }));
        rolar(0);
      }
      function rolar(d) {
        const max = Math.max(0, cartas.scrollWidth - vao.clientWidth / 1 + 12);
        rolagem = U.limitar(rolagem + d, 0, max);
        cartas.style.transform = `translateX(${-rolagem}px)`;
      }

      // ------------------------------------------------------------ regras de onde as coisas ficam
      // (os andares, os pisos, os limites e as paredes do meio vêm do lugar: CASA.andarEm etc.)
      var PAREDES = C.PAREDES;
      function andarEm(x, y) { return C.andarEm(x, y); }
      function pisoDe(andar) { return C.pisoDe(andar); }
      function topoDe(andar) { return C.topoDe(andar); }
      function limitesX(andar) { return C.limitesX(andar); }
      /** Acerta o lugar de um item solto em (x, y): móveis no chão do andar, soltos dentro do cômodo, nada atravessando parede. */
      function acomodar(i) {
        const it = C.ITENS[i.id], b = caixaDe(i);
        const meioY = i.y + b.y + b.a / 2;
        let andar = andarEm(i.x, it.tipo === 'solto' || it.tipo === 'apoia' ? meioY : i.y - 20);
        // fora da casa, mas soltou por cima do telhado: cai no quintal
        const [xa, xb] = limitesX(andar);
        i.x = U.limitar(i.x, xa - b.x, xb - (b.x + b.l));
        if (andar !== 'fora') {
          // não deixa atravessar a parede do meio: vai para o lado onde está a maior parte
          for (const px of PAREDES[andar] || []) {
            const e = i.x + b.x, d = e + b.l;
            if (e < px + 24 && d > px - 24) i.x = (i.x < px) ? px - 26 - (b.x + b.l) : px + 26 - b.x;
          }
        }
        const piso = pisoDe(andar);
        i.sobre = null;
        if (it.tipo === 'chao') i.y = piso;
        else if (it.tipo === 'tapete') i.y = piso + 10;
        else if (it.tipo === 'apoia') { const ap = apoioDe(i, andar); i.sobre = ap ? ap.g : null; i.y = ap ? ap.y : piso; }
        else {
          i.y = U.limitar(i.y, topoDe(andar) + 8 - b.y, piso + 36 - (b.y + b.a));
          if (it.gruda) i.sobre = grudaEm(i);
        }
      }
      /** O móvel em que um ímã gruda (a área C.GRUDA dele, com a porta fechada), ou null. */
      function grudaEm(i) {
        for (let n = itens.length - 1; n >= 0; n--) {
          const g = itens[n], ar = C.GRUDA[g.id];
          if (!ar || g === i) continue;
          const lx = (i.x - g.x) / g.k, ly = (i.y - g.y) / g.k;
          if (lx < ar[0] || lx > ar[2] || ly < ar[1] || ly > ar[3]) continue;
          const a = acaoDe(g.id), esc = a && a.portaEsconde ? a.portaEsconde(g.e || {}) : null;
          if (esc && lx >= esc[0] && lx <= esc[2] && ly >= esc[1] && ly <= esc[3]) continue;   // porta aberta: ali não gruda
          return g;
        }
        return null;
      }

      // ------------------------------------------------------------ coisas em cima de coisas
      // As coisas 'apoia' (abajur, livros, brinquedos, panelas...) ficam em cima do primeiro tampo embaixo delas
      // (CASA.APOIOS) ou no chão. Cada uma lembra em quem está apoiada (i.sobre): quando o móvel é arrastado, o que
      // está em cima vai junto; quando ele vai para o baú, o que estava em cima cai.
      const SOBE_TAMPO = 40;    // soltou um pouco abaixo do tampo (na frente da borda): sobe para ele
      function tampos(g) { const a = C.APOIOS[g.id]; return a ? a.map(([x0, x1, y]) => [g.x + x0 * g.k, g.x + x1 * g.k, g.y + y * g.k]) : []; }
      /** O tampo mais alto embaixo dos pés de i, no mesmo andar ({ g, y }), ou null (vai para o chão). */
      function apoioDe(i, andar) {
        const piso = pisoDe(andar), topo = topoDe(andar);
        let melhor = null;
        for (const g of itens) {
          if (g === i || g.queda || !C.APOIOS[g.id]) continue;
          let o = g; while (o && o !== i) o = o.sobre;
          if (o === i) continue;                                      // não apoia em algo que está em cima dele
          for (const [x0, x1, y] of tampos(g)) {
            if (i.x < x0 || i.x > x1 || y < i.y - SOBE_TAMPO || y > piso - 4 || y < topo) continue;
            if (!melhor || y < melhor.y) melhor = { g, y };
          }
        }
        return melhor;
      }
      function emCima(i) { return itens.filter(o => o.sobre === i); }
      /** Leva junto (dx, dy) tudo o que está em cima de i, e o que está em cima disso. */
      function moverJunto(i, dx, dy) {
        if (!dx && !dy) return;
        for (const o of emCima(i)) {
          if (o.queda) { o.queda.vivo = false; o.queda = null; o.y = o.yAlvo; }
          o.x += dx; o.y += dy;
          if (o.el) posicionar(o);
          moverJunto(o, dx, dy);
        }
      }
      function trazerJunto(i, marcar) {
        emCima(i).forEach(o => { trazerParaFrente(o); if (o.el) o.el.classList.toggle('junto', marcar); trazerJunto(o, marcar); });
      }
      /** Na ordem de desenho, o que está em cima de um móvel vem logo depois dele (fica na frente). */
      function ordemDeApoio(lista) {
        const feito = new Set(), res = [];
        const por = o => { if (feito.has(o)) return; feito.add(o); res.push(o); lista.forEach(d => { if (d.sobre === o) por(d); }); };
        lista.forEach(o => { if (!o.sobre || lista.indexOf(o.sobre) < 0) por(o); });
        lista.forEach(por);
        return res;
      }

      // ------------------------------------------------------------ gestos na casa: passear, arrastar coisas, tocar
      let gesto = null;   // { tipo: 'cam' | 'item' | 'pipoca', ... }
      let autoRaf = 0;
      function telaParaMundo(p) { return { x: p.x / zoom + cam.x, y: p.y / zoom + cam.y }; }
      function alvoDe(ev) {
        const t = ev && ev.target;
        if (!t || !t.closest) return null;
        if (t.closest('.pc-casa-pipoca')) return pip.cena ? null : { pipoca: true };     // (numa cena, ela não é pega)
        const pl = t.closest('.pc-casa-plugue');
        if (pl && pl.__item) return { plugue: pl.__item };
        const s = t.closest('.pc-casa-item');
        if (!s || !s.__item) return null;
        // pegou numa parte que sai do item (a toalha do gancho, uma fruta da fruteira; acao.solta): o dedo leva só ela
        const a = acaoDe(s.__item.id), ps = a && a.solta && t.closest('[data-solta]');
        if (ps && a.solta[ps.getAttribute('data-solta')] && !s.__item.e.solta) return { solta: s.__item, parte: ps.getAttribute('data-solta') };
        return { item: s.__item };
      }
      // ---- partes soltas de um item. acao.solta = { nome: { gancho: [x, y] (no desenho do item, de onde ela sai e para
      // onde volta), desenho(e) (com o (0, 0) no ponto por onde o dedo leva), escala, tipo: 'comida' | 'bebida' |
      // 'toalha', cor, comido(ctx) (a parte foi usada: o item acerta o estado dele) } }. No desenho do item, a parte
      // fica dentro de <g data-solta="nome">. O dedo tira a parte e leva; solta em cima da Pipoca, ela usa (come em
      // mordidas, bebe, se seca); em cima de um item que aceita (acao.recebe(ctx, nome, parte) -> true: a fruta no
      // liquidificador), ele fica com ela; em qualquer outro lugar, volta para o item. Enquanto está fora, e.solta = nome.
      const centroPipoca = () => (pip.em && lugaresDe(pip.em.i)[pip.em.k].deitada ? { x: pip.x - 150, y: pip.y } : { x: pip.x, y: pip.y - 150 });
      const bocaPipoca = () => (pip.em && lugaresDe(pip.em.i)[pip.em.k].deitada ? { x: pip.x - 166, y: pip.y } : { x: pip.x, y: pip.y - 166 });
      function pegarSolta(g) {
        const i = g.i, a = acaoDe(i.id).solta[g.parte], k = i.k * (a.escala || 1);
        g.el = U.svg(`<svg class="pc-casa-solta" viewBox="-110 -30 220 240" width="${220 * k}" height="${240 * k}" xmlns="${NS}"><g>${a.desenho(i.e)}</g></svg>`);
        g.el.__k = k; g.el.__nome = g.parte;
        camada.appendChild(g.el);
        i.e.solta = g.parte;
        redesenharItem(i);
        if (a.tipo === 'papel') PC.som.rasgar(); else PC.som.pegar();
      }
      const porSolta = (el, x, y) => { el.style.left = (x - 110 * el.__k) + 'px'; el.style.top = (y - 30 * el.__k) + 'px'; };
      function devolverSolta(i, el) {
        const a = acaoDe(i.id).solta[el.__nome];
        if (a && a.tipo === 'papel') { descartarSolta(i, el, a); return; }   // papel rasgado não volta para o rolo
        el.classList.remove('esfrega'); el.classList.add('volta');
        if (a && itens.indexOf(i) >= 0) { const g = typeof a.gancho === 'function' ? a.gancho(i.e) : a.gancho; porSolta(el, i.x + g[0] * i.k, i.y + g[1] * i.k); }
        timersAcao.push(setTimeout(() => {
          el.remove();
          delete i.e.solta;
          if (vivo && itens.indexOf(i) >= 0) { redesenharItem(i); mexer(i, 'assenta'); PC.som.soltar(); }
        }, U.duracao(300)));
      }
      /** A parte foi usada (comida, bebida, entregue a outro item): some, e o item de onde saiu acerta o estado. */
      function gastarSolta(i, el, parte) {
        el.remove();
        delete i.e.solta;
        if (itens.indexOf(i) < 0) return;
        if (parte.comido) { try { parte.comido(contexto(i)); } catch (e) { console.error(i.id, e); } }
        redesenharItem(i);
        salvar();
      }
      function largarSolta(g) {
        const i = g.i, el = g.el;
        if (!el) return;
        const parte = acaoDe(i.id).solta[el.__nome];
        const w = telaParaMundo(g.ultimo), c = centroPipoca();
        if (foto) { devolverSolta(i, el); return; }
        // a parte decide o que acontece onde foi solta (o potinho de ração em cima do aquário) e volta para o lugar
        if (parte.soltarEm) {
          try { parte.soltarEm(contexto(i), w); } catch (e) { console.error(i.id, e); }
          devolverSolta(i, el);
          return;
        }
        // em cima de um item que aceita esta parte (o mais da frente primeiro)
        const alvo = itens.slice().reverse().find(o => {
          if (o === i || !(acaoDe(o.id) || {}).recebe) return false;
          const b = caixaDe(o);
          return w.x > o.x + b.x - 24 && w.x < o.x + b.x + b.l + 24 && w.y > o.y + b.y - 24 && w.y < o.y + b.y + b.a + 24;
        });
        if (alvo) {
          const ac = acaoDe(alvo.id);
          if (ac.eletrico && !ligadoNaTomada(alvo)) { brincarCom(alvo); devolverSolta(i, el); return; }   // fora da tomada: a Pipoca avisa
          let ok = false;
          try { ok = ac.recebe(contexto(alvo), el.__nome, parte); } catch (e) { console.error(alvo.id, e); }
          if (ok) { gastarSolta(i, el, parte); return; }
        }
        if (parte.tipo === 'papel') {
          const v = pip.em && pip.em.i;
          if (v && v.id === 'vaso' && v.e.fase === 'precisa' && Math.hypot(w.x - c.x, w.y - c.y) < 240) usarPapel(i, el, parte, v);
          else descartarSolta(i, el, parte);
          return;
        }
        if (Math.hypot(w.x - c.x, w.y - c.y) > 200) { devolverSolta(i, el); return; }
        if (parte.tipo === 'comida' || parte.tipo === 'bebida') { comer(i, el, parte); return; }
        if (parte.tipo === 'brinquedo') { abracarParte(i, el, parte); return; }
        // a parte sabe o que a Pipoca faz com ela (o pincel do armário: ela vai pintar no cavalete)
        if (parte.naPipoca && !pip.cena && !pip.em) {
          let ok = false;
          try { ok = parte.naPipoca(contexto(i), cenaPipoca(i, el)); } catch (e) { console.error(i.id, e); }
          if (ok) return;
        }
        // a toalha em cima da Pipoca: ela se esfrega, de olhos fechados; depois fica seca e a toalha volta
        const ms = 2000;
        porSolta(el, c.x, c.y - 70);
        el.classList.add('esfrega');
        PC.som.pagina();
        if (pip.em) expressao({ palE: 1, palD: 1, fecCurva: 1, bSorriso: 1.35, corar: 1 }, ms); else rig.momento('carinho', ms);
        const segue = setInterval(() => { if (!vivo || !el.isConnected) { clearInterval(segue); return; } const q = centroPipoca(); porSolta(el, q.x, q.y - 70); }, 60);
        timersAcao.push(setTimeout(() => {
          clearInterval(segue);
          if (!vivo) return;
          if (!secar()) particulas('estrela', pip.x, pip.y - 190, 4, { dy: -90, espalha: 130 });
          devolverSolta(i, el);
        }, U.duracao(ms)));
      }
      /**
       * Uma CENA com a Pipoca: quem recebe (parte.naPipoca(ctx, cena)) conduz a Pipoca por um tempo (o pincel do armário:
       * ela vai até o cavalete e pinta). Enquanto dura, ela não é pega nem tocada. A cena termina com cena.fim()
       * (a parte volta para o item de onde saiu e a Pipoca volta a ser dela mesma).
       *   cena.el           o elemento da Pipoca (para virar: animação de transform nele)
       *   cena.rig          o boneco dela (pose, momento, rosto, olhar, pular, falar; e.svg = o <svg> da frente)
       *   cena.pos()        { x, y } (os pés, no mundo)        cena.mover(x, y)   põe os pés em (x, y)
       *   cena.paraDesenho(x, y)  o ponto (x, y) do mundo no espaço de desenho da Pipoca (300 × 360, chão em y = 343)
       *   cena.outro(id)    o contexto (ctx) de outro item (o cavalete), ou null
       *   cena.parte        o elemento da parte solta (a cena esconde e mostra)
       *   cena.focar(x, y)  a câmera vai mostrar esse ponto do mundo         cena.vivo()  a tela ainda existe?
       *   cena.doDesenho(X, Y)    o contrário: o ponto do desenho dela no mundo
       *   cena.itemNoMundo(id)    { x, y, k } de outro item
       *   cena.comecar()    a cena começa de verdade: a parte some do dedo e a Pipoca fica só da cena (quem recebe pode
       *                     antes conferir as condições e, se não der, só chamar fim(): nada mudou e a parte volta)
       *   cena.fim()        acaba: a parte volta para o item (saindo da mão dela, se a cena começou), a Pipoca fica de pé e solta
       */
      function cenaPipoca(i, el) {
        let comecou = false;
        // o espaço de desenho dela: (X, Y) do desenho -> mundo = canto + PK * (12 + .82 X, -18.3 + .82 Y)
        const canto = () => ({ x: pip.x - 135 * PK, y: pip.y - 263 * PK });
        return {
          el: pipEl, rig,
          pos: () => ({ x: pip.x, y: pip.y }),
          mover(x, y) { pip.x = x; pip.y = y; posPipoca(); },
          paraDesenho(x, y) { const c = canto(); return { x: ((x - c.x) / PK - 12) / .82, y: ((y - c.y) / PK + 18.3) / .82 }; },
          doDesenho(X, Y) { const c = canto(); return { x: c.x + PK * (12 + .82 * X), y: c.y + PK * (-18.3 + .82 * Y) }; },
          outro(id) { const o = itens.find(q => q.id === id); return o ? contexto(o) : null; },
          itemNoMundo(id) { const o = itens.find(q => q.id === id); return o ? { x: o.x, y: o.y, k: o.k } : null; },
          parte: el,
          focar(x, y) { deslizar(x - TELA.l / 2 / zoom, y - (bauTopo() - M.y) / 2 / zoom, 700); },
          vivo: () => vivo,
          comecar() {
            comecou = true;
            pip.cena = true;
            PC.arrastar.cancelarTodos();
            el.style.visibility = 'hidden';
          },
          fim() {
            if (!comecou) { devolverSolta(i, el); return; }
            if (!pip.cena) return;
            pip.cena = false;
            if (!vivo) return;
            el.style.visibility = '';
            const m = maoDaPipoca();                                        // a parte sai da mão dela
            porSolta(el, m.x, m.y);
            el.getBoundingClientRect();                                     // (assenta ali antes: a volta sai da mão)
            devolverSolta(i, el);
            rig.pose('normal');
            salvar();
          },
        };
      }
      /** Uma parte que não volta (o pedaço de papel): cai um pouquinho, some e o item acerta o estado. */
      function descartarSolta(i, el, parte) {
        el.classList.remove('esfrega');
        el.style.transition = 'top .45s ease-in, opacity .45s, transform .45s';
        el.style.top = (parseFloat(el.style.top) + 90) + 'px'; el.style.opacity = '0'; el.style.transform = 'rotate(25deg)';
        timersAcao.push(setTimeout(() => gastarSolta(i, el, parte), U.duracao(460)));
      }
      /** A Pipoca, sentada na privada, recebe o pedaço de papel: pega, usa (a mão vai para trás, de olhinhos para cima,
       *  disfarçando), joga dentro da privada, levanta, dá a descarga e faz "joia"; depois aponta para a pia (lavar as
       *  mãos). */
      function usarPapel(i, el, parte, v) {
        v.e.fase = 'usando';
        atualizarLugar();                                                  // (o balãozinho some)
        const g = el.firstChild;
        g.style.transition = 'transform .25s'; g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 10%';
        let segue = true;
        const acompanha = () => {
          if (!vivo || !el.isConnected || !segue) return;
          const m = maoDaPipoca();
          porSolta(el, m.x, m.y - 14);
          requestAnimationFrame(acompanha);
        };
        requestAnimationFrame(acompanha);
        PC.som.pegar();
        const em = (ms, fn) => timersAcao.push(setTimeout(() => { if (vivo) fn(); }, U.duracao(ms)));
        const SEGURA = { dX: 220, dY: 232, dCurva: 20, dGira: 0, olharX: 3, olharY: 3, cabRot: 3, bSorriso: 1.2 };
        const ATRAS = { dX: 206, dY: 300, dCurva: 12, dGira: 30, olharX: -2.5, olharY: -4.5, cabRot: -7, bLarg: 6, bAbre: .32, bO: 1, bSorriso: .4, sobOp: 1, sobEy: -4, sobDy: -4, corar: .9 };
        rig.rosto(SEGURA);
        em(450, () => { rig.rosto(ATRAS); g.style.transform = 'scale(.85)'; });
        [0, 1, 2].forEach(k => em(700 + k * 220, () => rig.rosto(Object.assign({}, ATRAS, { dY: k % 2 ? 300 : 290, dX: k % 2 ? 206 : 212 }))));
        em(1450, () => { rig.rosto(Object.assign({}, SEGURA, { dX: 232, dY: 258, olharX: 2, olharY: 5 })); g.style.transform = 'scale(.7) rotate(-20deg)'; });
        em(1750, () => {
          // joga dentro da privada
          segue = false;
          const k = v.k || 1, bx = v.x, by = v.y - 112 * k;
          if (NOVA) {
            // (anim=nova) vai em arco até a privada
            const sx = parseFloat(el.style.left) + 110 * el.__k, sy = parseFloat(el.style.top) + 30 * el.__k, t0 = performance.now(), ms = U.duracao(380) || 1;
            const voa = t => { if (!el.isConnected) return; const u = Math.min(1, (t - t0) / ms); porSolta(el, sx + (bx - sx) * u, sy + (by - 10 - sy) * u - Math.sin(Math.PI * u) * 70); el.style.opacity = String(1 - u * u); if (u < 1) requestAnimationFrame(voa); };
            requestAnimationFrame(voa);
          } else {
            el.style.transition = 'left .35s ease-in, top .35s ease-in, opacity .35s';
            porSolta(el, bx, by - 10); el.style.opacity = '0';
          }
          PC.som.bolha();
        });
        em(2150, () => {
          gastarSolta(i, el, parte);
          // levanta e vai para o lado (o lado da casa que tem espaço)
          const k = v.k || 1, andar = andarEm(v.x, v.y - 60), [xa, xb] = limitesX(andar);
          const lado = v.x + 180 * k < xb - 120 ? 1 : -1;
          levantar();
          rig.rosto(null);
          pip.x = U.limitar(v.x + lado * 180 * k, xa + 120, xb - 120); pip.y = pisoDe(andar); posPipoca();
          rig.pular(16); PC.som.pulo();
        });
        em(2500, () => {
          // descarga (a tampa está levantada: o toque na privada dá a descarga e a tampa fecha sozinha)
          const a = acaoDe(v.id);
          if (itens.indexOf(v) >= 0 && a && a.tocar) { v.e.aberta = true; try { a.tocar(contexto(v)); } catch (e) { console.error(e); } }
          rig.olhar(Math.sign(v.x - pip.x), .3, 1400);
        });
        em(3400, () => { if (NOVA) rig.pular(20); rig.momento('joia', NOVA ? 1700 : 1300); particulas('estrela', pip.x, pip.y - 230, NOVA ? 7 : 4, { dy: -90, espalha: 110 }); });
        em(4900, () => {
          // e agora, lavar as mãos: ela aponta para a pia (que brilha) se houver uma no banheiro
          const pia = itens.find(o => o.id === 'piaBanheiro' && comodoEm(o.x, o.y - 100) === comodoEm(v.x, v.y - 100));
          if (!pia) return;
          const d = Math.sign(pia.x - pip.x) || 1;
          rig.olhar(d, -.1, 1600);
          if (d > 0) rig.momento('aponta', 1500); else expressao({ olharX: -5, cabRot: -6, bSorriso: 1.3 }, 1500);
          particulas('estrela', pia.x, pia.y - 230 * (pia.k || 1), 5, { dy: -70, espalha: 90, seguidas: 200 });
          PC.som.figurinha();
        });
      }
      /** Onde está agora a boca da Pipoca, no mundo (o meio do contorno da boca, lido do desenho). */
      function bocaReal() { return pontoDaPipoca('[data-p="bocaT"]') || bocaPipoca(); }
      /** O meio de uma parte do desenho da Pipoca (seletor), no mundo; null se não achar. */
      function pontoDaPipoca(sel) {
        const m = pipEl.querySelector(sel);
        if (!m) return null;
        const r = pipEl.getBoundingClientRect(), h = m.getBoundingClientRect();
        if (!r.width || !h.width) return null;
        const deit = pipEl.classList.contains('deitada'), esc = (deit ? r.height : r.width) / 300;
        const L = parseFloat(pipEl.style.left), Tp = parseFloat(pipEl.style.top);
        const ox = deit ? L - 153.6 : L, oy = deit ? Tp + 177.6 : Tp;
        return { x: ox + (h.left + h.width / 2 - r.left) / esc, y: oy + (h.top + h.height / 2 - r.top) / esc };
      }
      /** Onde está agora a mão direita da Pipoca, no mundo (lida do desenho: a mão persegue a pose com mola). */
      function maoDaPipoca() {
        const m = pipEl.querySelector('[data-p="dM"]');
        if (!m) return bocaPipoca();
        const r = pipEl.getBoundingClientRect(), h = m.getBoundingClientRect();
        if (!r.width || !h.width) return bocaPipoca();
        // deitada, a Pipoca está girada -90° em volta dos pés: a caixa dela na tela é 324 × 300 e começa noutro canto
        const deit = pipEl.classList.contains('deitada'), esc = (deit ? r.height : r.width) / 300;
        const L = parseFloat(pipEl.style.left), Tp = parseFloat(pipEl.style.top);
        const ox = deit ? L - 153.6 : L, oy = deit ? Tp + 177.6 : Tp;
        return { x: ox + (h.left + h.width / 2 - r.left) / esc, y: oy + (h.top + h.height / 2 - r.top) / esc };
      }
      /** A Pipoca come (ou bebe) a parte: pega com a mão direita, leva até a boca e:
       *  comida: dá uma mordida (some um pedaço, com a marca dos dentes), abaixa a mão mastigando; três mordidas e acabou.
       *  bebida: inclina o copo ou a garrafa para a boca e dá goles ("glup glup"); no fim, a bebida some da mão.
       *  A comida acompanha a mão o tempo todo. */
      let idMordida = 0;
      function comer(i, el, parte) {
        const bebe = parte.tipo === 'bebida', g = el.firstChild, passo = 760, inicio = 380;
        g.style.transition = bebe ? 'opacity .25s' : 'transform .22s';
        g.style.transformBox = 'fill-box'; g.style.transformOrigin = bebe ? '50% 85%' : '50% 50%';
        let ang = 0, angAlvo = null;                                       // (bebida) quanto está inclinada e quanto deve ficar
        // as mordidas: uma máscara que vai tirando pedaços do lado da boca (o esquerdo), com a beirada em meia-luas
        let caixa = { x: -30, y: -30, width: 60, height: 60 }, cortes = null;
        try { const m = g.getBBox(); if (m.width && m.height) caixa = m; } catch (e) { /* sem medida */ }
        if (!bebe) {
          const id = 'pc-mordida-' + (++idMordida);
          const mk = document.createElementNS(NS, 'mask');
          mk.setAttribute('id', id); mk.setAttribute('maskUnits', 'userSpaceOnUse');
          mk.setAttribute('x', caixa.x - 20); mk.setAttribute('y', caixa.y - 20); mk.setAttribute('width', caixa.width + 40); mk.setAttribute('height', caixa.height + 40);
          mk.innerHTML = `<rect x="${caixa.x - 20}" y="${caixa.y - 20}" width="${caixa.width + 40}" height="${caixa.height + 40}" fill="#fff"/><g fill="#000"></g>`;
          el.insertBefore(mk, g);
          cortes = mk.lastChild;
          const dentro = document.createElementNS(NS, 'g');                 // (a máscara fica num grupo de dentro: o de fora continua livre para se mexer)
          while (g.firstChild) dentro.appendChild(g.firstChild);
          dentro.setAttribute('mask', `url(#${id})`);
          g.appendChild(dentro);
        }
        // cada mordida vem de um lado diferente (sorteados a cada comida): um círculo de beirada em meia-luas (os dentes),
        // com o centro na borda da comida. Duas mordidas deixam mais ou menos metade; a terceira acaba com o resto.
        const LADOS = [[.04, .06], [-.06, .5], [.04, .94], [.5, -.1], [.5, 1.1], [.96, .06], [.96, .94]];
        const lados = LADOS.map(v => [U.acaso(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
        const morder = k => {
          if (!cortes) return;
          let [fx, fy] = lados[k];
          if (k === 1 && Math.hypot(fx - lados[0][0], fy - lados[0][1]) < .5) [fx, fy] = lados[2];        // não em cima da primeira
          const cx = caixa.x + caixa.width * fx, cy = caixa.y + caixa.height * fy;
          const r = .34 * Math.min(caixa.width, caixa.height) + .1 * Math.max(caixa.width, caixa.height);
          let s = `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * .8).toFixed(1)}"/>`;
          for (let j = 0; j < 9; j++) { const a = j * Math.PI * 2 / 9; s += `<circle cx="${(cx + Math.cos(a) * r * .74).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .74).toFixed(1)}" r="${(r * .3).toFixed(1)}"/>`; }
          cortes.insertAdjacentHTML('beforeend', s);
        };
        // o braço: segurando na frente do corpo, e com a mão na boca (números da pose; o resto do corpo fica como está)
        const SEGURA = { dX: 216, dY: 236, dCurva: 20, dGira: 0, olharX: 3, olharY: 4, cabRot: 3 };
        const NA_BOCA = { dX: 164, dY: 208, dCurva: 34, dGira: 0, olharX: 1, olharY: 4, cabRot: 2 };
        const BEBENDO = { dX: 204, dY: 222, dCurva: 26, dGira: 0, olharX: 0, olharY: -2, cabRot: -5, palE: .75, palD: .75, bAbre: .5, bLarg: 9, bO: 1, bSorriso: .3 };
        const MASTIGA = { bAbre: .14, bLarg: 12, bO: 0, bSorriso: 1.25, feliz: .7, corar: .9 };
        const acompanha = () => {
          if (!vivo || !el.isConnected) return;
          const m = maoDaPipoca(), deit = pipEl.classList.contains('deitada');
          if (bebe && angAlvo != null) {
            ang += (angAlvo - ang) * .22;
            g.style.transform = `rotate(${ang.toFixed(1)}deg)`;
            if (!deit) {
              // bebendo: o bocal (o meio de cima do desenho, girado) fica exatamente na boca dela
              const r = ang * Math.PI / 180, vy = -caixa.height * .85 + 4;
              const tx = caixa.x + caixa.width / 2 - vy * Math.sin(r), ty = caixa.y + caixa.height * .85 + vy * Math.cos(r), b = bocaPipoca();
              po(b.x - tx * el.__k, b.y + 6 - ty * el.__k);
              requestAnimationFrame(acompanha);
              return;
            }
          }
          po(m.x + (deit ? -14 : (bebe ? 10 : 0)), m.y + (deit ? 0 : (bebe ? -22 : -10)));     // a comida fica na ponta da mão, do lado da boca
          requestAnimationFrame(acompanha);
        };
        // (anim=nova) a comida vai de onde foi solta até a mão num arco, em vez de aparecer lá
        const de = { x: parseFloat(el.style.left) + 110 * el.__k, y: parseFloat(el.style.top) + 30 * el.__k }, t0 = performance.now(), VOO = U.duracao(280) || 1;
        const po = (x, y) => {
          if (NOVA) {
            const u = Math.min(1, (performance.now() - t0) / VOO);
            if (u < 1) { const e = 1 - Math.pow(1 - u, 3); x = de.x + (x - de.x) * e; y = de.y + (y - de.y) * e - Math.sin(Math.PI * u) * 60; }
          }
          porSolta(el, x, y);
        };
        rig.rosto(SEGURA);
        requestAnimationFrame(acompanha);
        const em = (ms, fn) => timersAcao.push(setTimeout(() => { if (vivo) fn(); }, U.duracao(ms)));
        const acabou = () => {
          if (NOVA && !pip.em) { rig.rosto(null); rig.momento('comemora', 900); rig.pular(18); }
          else expressao({ feliz: 1, bAbre: .85, bLarg: 16, corar: 1 }, 1000);
          particulas('coracao', pip.x, pip.y - 250, NOVA ? 4 : 2, { dy: -80, espalha: 80 });
          gastarSolta(i, el, parte);
        };
        if (bebe) {
          // leva à boca, inclina cada vez mais e dá cinco goles; depois a bebida some da mão
          // (anim=nova: respira antes, a cabeça vai para trás junto com a garrafa e termina com um "ahh")
          const a0 = NOVA ? inicio + 220 : inicio;
          if (NOVA) em(inicio, () => rig.rosto(Object.assign({}, SEGURA, { cabY: -3, bAbre: .35, bLarg: 9, bO: .6, olharY: 2 })));
          em(a0, () => { rig.rosto(BEBENDO); angAlvo = -40; });
          [0, 1, 2, 3, 4].forEach(k => em(a0 + 320 + k * 300, () => {
            angAlvo = -48 - 8 * k;
            PC.som.gole();
            rig.rosto(Object.assign({}, BEBENDO, NOVA ? { cabY: k % 2 ? -2 : 1, cabRot: -6 - 2.5 * k } : { cabY: k % 2 ? 0 : 2.5, cabRot: -5 - k }));          // a cabeça acompanha cada gole
          }));
          const fim = a0 + 320 + 5 * 300;
          em(fim + 120, () => { g.style.opacity = '0'; rig.rosto(NOVA ? { bAbre: .9, bO: 0, bLarg: 15, bSorriso: 1.4, palE: .6, palD: .6, corpoY: 4, cabRot: 4 } : Object.assign({}, SEGURA, MASTIGA)); });
          em(fim + (NOVA ? 620 : 420), acabou);
          return;
        }
        // as mordidas (anim=nova: ritmo que varia, respira antes, a cabeça avança na mordida e mastiga de verdade)
        const tempos = [inicio];
        for (let k = 1; k < 3; k++) tempos.push(tempos[k - 1] + (NOVA ? 660 + Math.round(U.acaso() * 220) : passo));
        const MASTIGA2 = Object.assign({}, MASTIGA, { bAbre: .3, bLarg: 11, corar: 1 });
        const fimComer = tempos[2] + 520 + (NOVA ? 140 : 0);
        [0, 1, 2].forEach(k => {
          const t = tempos[k];
          if (NOVA) em(t - 150, () => rig.rosto(Object.assign({}, SEGURA, { bAbre: .4, bO: .7, bLarg: 10, cabY: -2 })));
          em(t, () => rig.rosto(Object.assign({}, NA_BOCA, { bAbre: 1.15, bLarg: 14, bO: .55 }, NOVA ? { cabX: 4, cabY: 3 } : {})));          // leva à boca, de boca aberta
          em(t + 300, () => {                                                                                // nhac
            if (k < 2) morder(k); else { g.style.transition = 'opacity .12s'; g.style.opacity = '0'; }
            rig.rosto(Object.assign({}, NA_BOCA, MASTIGA));
            PC.som.pegar();
            const b = bocaPipoca();
            particulas('faisca', b.x, b.y + 10, 3, { dy: 40, espalha: 50, cai: true, ms: 500 });
          });
          if (k < 2) em(t + 480, () => rig.rosto(Object.assign({}, SEGURA, MASTIGA)));                       // abaixa a mão, mastigando
          // (nenhum passo depois do fim: um rosto() atrasado deixava o braço parado no ar depois de comer)
          if (NOVA) for (let j = 1; j <= 4; j++) if (t + 300 + j * 110 < fimComer - 30) em(t + 300 + j * 110, () => rig.rosto(Object.assign({}, j <= 1 && k < 2 ? NA_BOCA : SEGURA, j % 2 ? MASTIGA2 : MASTIGA)));
        });
        em(fimComer, acabou);
      }
      function trazerParaFrente(i) {
        itens = itens.filter(o => o !== i).concat(i);
        if (C.ITENS[i.id].tipo !== 'tapete') camada.insertBefore(i.el, pipEl);
      }
      function autoPasseio() {
        cancelAnimationFrame(autoRaf);
        const passo = () => {
          if (!gesto || (gesto.tipo !== 'item' && gesto.tipo !== 'pipoca' && gesto.tipo !== 'plugue') || !vivo) return;
          const p = gesto.ultimo;
          let vx = 0, vy = 0;
          const esq = -M.x + BORDA_AUTO, dir = TELA.l + M.x - BORDA_AUTO, cima = -M.y + BORDA_AUTO + 20;
          if (p.x < esq) vx = -(esq - p.x) / 6; else if (p.x > dir) vx = (p.x - dir) / 6;
          if (p.y < cima && p.y > -M.y) vy = -(cima - p.y) / 7; else if (p.y > bauTopo() - 40 && p.y < bauTopo()) vy = (p.y - (bauTopo() - 40)) / 5;
          if (vx || vy) { moverCam(cam.x + vx / zoom, cam.y + vy / zoom); seguirDedo(); }
          autoRaf = requestAnimationFrame(passo);
        };
        autoRaf = requestAnimationFrame(passo);
      }
      function seguirDedo() {
        const g = gesto, w = telaParaMundo(g.ultimo);
        if (g.tipo === 'item') { const x0 = g.i.x, y0 = g.i.y; g.i.x = w.x - g.pegaX; g.i.y = w.y - g.pegaY; posicionar(g.i); moverJunto(g.i, g.i.x - x0, g.i.y - y0); }
        else if (g.tipo === 'plugue') { g.i.plugAqui = { x: w.x, y: w.y }; g.i.t = null; desenharFio(g.i); }
        else if (g.tipo === 'pipoca') { pip.x = w.x - g.pegaX; pip.y = w.y - g.pegaY; posPipoca(); sombraNoChao(); }
        else if (g.tipo === 'solta' && g.el) porSolta(g.el, w.x, w.y - 20);
      }
      function soltarItem(i, sobreBau, vel) {
        camada.classList.remove('leva-pipoca');
        if (sobreBau && C.BAU) {
          // guardar no baú
          PC.som.soltar();
          if (pip.em && pip.em.i === i) { levantar(); soltarPipoca(true); }
          i.el.remove();
          tirarFio(i);
          itens = itens.filter(o => o !== i);
          pedirLuz();
          // o que estava em cima cai
          emCima(i).forEach(o => { o.el.classList.remove('junto'); if (C.ITENS[o.id].gruda) soltarItem(o, true); else { o.sobre = null; pousar(o); } });
          if (C.ITENS[i.id].aba !== aba) aba = C.ITENS[i.id].aba;
          montarCartas();
          salvar();
          return;
        }
        if (brincarNaPipoca(i)) return;
        if (acolherEm(i)) return;
        if ((acaoDe(i.id) || {}).fisica) { i.el.classList.remove('pegado'); lancar(i, vel ? vel.vx : 0, vel ? vel.vy : 0); return; }
        if (darParaPipoca(i)) { PC.som.encaixar ? PC.som.encaixar() : PC.som.soltar(); salvar(); return; }
        i.el.classList.remove('pegado');
        pousar(i);
        if (pip.em && pip.em.i === i) reverSono();                       // a cama mudou de cômodo: vale a luz de lá
      }
      // ---- uma coisa guardada dentro de outra (a bola esperando no alto do escorregador): o item que acolhe tem
      // acao.acolhe(ctx, id, ponto) -> true quando aceita a coisa solta ali (ponto = o meio dela, no mundo). A coisa some
      // (e.dentro = id de quem acolheu) e quem acolheu desenha ela do jeito dele (atrás da grade); para soltar de novo,
      // ctx.devolverItem(id, x, y, vx, vy) (com velocidade, a bola sai voando com a física).
      function acolherEm(i) {
        const b = caixaDe(i), w = { x: i.x + b.x + b.l / 2, y: i.y + b.y + b.a / 2 };
        const host = itens.slice().reverse().find(o => {
          const a = o !== i && acaoDe(o.id);
          if (!a || !a.acolhe) return false;
          try { return !!a.acolhe(contexto(o), i.id, w); } catch (e) { console.error(o.id, e); return false; }
        });
        if (!host) return false;
        i.el.classList.remove('pegado');
        if (i.fis) { i.fis.vivo = false; i.fis = null; }
        i.e.dentro = host.id;
        esconderGuardado(i);
        PC.som.encaixar();
        salvar();
        return true;
      }
      function esconderGuardado(i) {
        if (!i.el) return;
        i.el.style.display = i.e && i.e.dentro ? 'none' : '';
        if (i.e && i.e.dentro && i.sombraEl) { i.sombraEl.remove(); i.sombraEl = null; }
      }
      /** Quem acolheu solta a coisa de volta no mundo (em (x, y), com velocidade opcional). */
      function devolverItem(host, id, x, y, vx, vy) {
        const i = itens.find(o => o.id === id && o.e && o.e.dentro === host.id);
        if (!i) return false;
        delete i.e.dentro;
        i.x = x; i.y = y;
        esconderGuardado(i);
        trazerParaFrente(i);
        posicionar(i);
        if ((acaoDe(i.id) || {}).fisica) lancar(i, vx || 0, vy || 0); else pousar(i);
        salvar();
        return true;
      }
      /** Acomoda i (e o que está em cima dele) e, se ficou no alto, cai até o tampo ou o chão (não aparece lá de repente). */
      function pousar(i) {
        const xAntes = i.x, yAntes = i.y;
        acomodar(i);
        moverJunto(i, i.x - xAntes, 0);
        if (C.ITENS[i.id].tipo === 'tapete') { camada.insertBefore(i.el, camada.firstChild); itens = C.ordenar(itens); }
        const chegou = () => {
          if (i.el && i.el.parentNode) redesenharItem(i);                  // (o desenho pode depender de onde pousou)
          posicionar(i); conferirFio(i);
          const junto = [];
          const todos = o => emCima(o).forEach(d => { junto.push(d); todos(d); });
          todos(i);
          junto.forEach(o => { o.el.classList.remove('junto'); conferirFio(o); });
          aplicarPortas();
          i.el.classList.remove('assenta'); void i.el.offsetWidth; i.el.classList.add('assenta');
          PC.som.encaixar();
          salvar();
        };
        const yFinal = i.y;
        if (yFinal - yAntes > 30) {
          i.y = yAntes; i.yAlvo = yFinal;
          i.queda = cair(yAntes, yFinal, y => { const dy = y - i.y; i.y = y; posicionar(i); moverJunto(i, 0, dy); }, () => { i.queda = null; chegou(); });
        } else { moverJunto(i, 0, yFinal - yAntes); chegou(); }
      }
      /**
       * Queda com gravidade (para a Pipoca e para os móveis soltos no ar): acelera devagar, com uma velocidade máxima
       * gostosa de acompanhar com os olhos, e chama fim() ao tocar o chão. Subir (soltou abaixo do chão) é rápido e suave.
       */
      const quedas = new Set();
      function cair(y0, y1, aCada, fim) {
        const q = { vivo: true };
        quedas.add(q);
        let y = y0, v = 0, ult = performance.now();
        const G = 2600, VMAX = 1500;
        const passo = t => {
          if (!vivo || !q.vivo) { quedas.delete(q); return; }
          const dt = Math.min(.05, (t - ult) / 1000) * (PC.config && PC.config.rapido ? 4 : 1); ult = t;
          if (y1 >= y) { v = Math.min(VMAX, v + G * dt); y = Math.min(y1, y + v * dt); }
          else y = Math.max(y1, y - Math.max(200, (y - y1) * 10) * dt);
          aCada(y);
          if (y === y1) { quedas.delete(q); fim(); } else requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
        return q;
      }
      // Fora do chão (segurada no alto ou caindo) a Pipoca não leva a sombra nos pés: fica uma sombra no chão embaixo
      // dela, que cresce e escurece conforme ela chega perto.
      let quedaPipoca = null, sombraChao = null;
      function sombraNoChao() {
        const andar = andarEm(pip.x, pip.y - 60), chao = pisoDe(andar), alto = chao - pip.y;
        if (alto <= 8) { tirarSombraChao(); return; }
        if (!sombraChao) { sombraChao = U.el('div', { class: 'pc-casa-sombra' }); camada.insertBefore(sombraChao, pipEl); pipEl.classList.add('no-ar'); }
        const k = U.limitar(1 - alto / 700, 0, 1);
        sombraChao.style.left = pip.x + 'px'; sombraChao.style.top = chao + 'px';
        sombraChao.style.transform = `scale(${(.4 + .6 * k).toFixed(3)})`; sombraChao.style.opacity = (.3 + .7 * k).toFixed(2);
      }
      function tirarSombraChao() { if (sombraChao) { sombraChao.remove(); sombraChao = null; } pipEl.classList.remove('no-ar'); }
      // ---- lugares da Pipoca nos móveis (acao.lugares: [{ x, y, pose, deitada, frente, aoEntrar, aoSair, tocar, dormeDeNoite }])
      // x, y: onde ficam os pés dela, nas coordenadas do desenho do móvel. pose: nome ou função(info) -> nome.
      // frente(estado, info): desenho que fica POR CIMA dela (a coberta da cama). Solta perto, ela se encaixa; o móvel
      // arrastado leva ela junto; arrastar a Pipoca tira ela dali. O estado do móvel ganha e.pip = número do lugar.
      var frenteEl = null, maoEl = null, vaivem = [];
      function lugaresDe(i) { const a = acaoDe(i.id); return (a && a.lugares) || []; }
      const lugarNoMundo = (i, l) => ({ x: i.x + l.x * i.k, y: i.y + l.y * i.k });
      /** Dá para dormir no móvel i? Só com a luz do teto do cômodo dele apagada (no quintal não há luz de teto). */
      const escuroParaDormir = i => { const nm = comodoEm(i.x, i.y - 100); return !nm || !acesas[nm]; };
      const infoLugar = () => ({ noite, dorme: !!pip.dorme, podeDormir: !!pip.em && escuroParaDormir(pip.em.i), ligados });
      /** Itens que ficam na frente da Pipoca no lugar onde ela está (lugar.atrasDe: ['cortina']). */
      function naFrenteDela(id) { const l = pip.em && lugaresDe(pip.em.i)[pip.em.k]; return !!(l && l.atrasDe && l.atrasDe.indexOf(id) >= 0); }
      function marcarNaFrente() { itens.forEach(o => { if (o.el) o.el.classList.toggle('na-frente', naFrenteDela(o.id)); }); }
      // ---- molhada: saiu do banho pingando; seca na toalha (ou sozinha, depois de um tempo)
      let timerPinga = 0, molhadaAte = 0;
      function molhar() {
        pip.molhada = true; molhadaAte = Date.now() + 45000;
        clearInterval(timerPinga);
        timerPinga = setInterval(() => {
          if (!vivo || !pip.molhada || Date.now() > molhadaAte) { pip.molhada = false; clearInterval(timerPinga); timerPinga = 0; return; }
          if (foto || (pip.em && lugaresDe(pip.em.i)[pip.em.k].molha)) return;       // dentro da água não pinga
          particulas('gota', pip.x + (U.acaso() - .5) * 120, pip.y - 60 - U.acaso() * 150, 1, { dy: 70, espalha: 10, cai: true, ms: 700 });
        }, 520);
      }
      function secar() {
        if (!pip.molhada) return false;
        pip.molhada = false; clearInterval(timerPinga); timerPinga = 0;
        if (pip.em) expressao({ feliz: 1, bAbre: .8, bLarg: 16 }, 1300);
        else if (NOVA) { rig.momento('comemora', 1100); rig.pular(26); }
        else { rig.momento('feliz', 1300); rig.pular(16); }
        particulas('estrela', pip.x, pip.y - 190, 6, { dy: -90, espalha: 150 });
        return true;
      }
      /** A hora ou a luz mudou (ou a cama mudou de cômodo): de noite com a luz apagada ela dorme; luz acesa acorda. */
      function reverSono() {
        if (!pip.em || !lugaresDe(pip.em.i)[pip.em.k].dormeDeNoite) return;
        const escuro = escuroParaDormir(pip.em.i);
        if (!escuro) dormirNoLugar(false); else if (noite) dormirNoLugar(true);
      }
      function lugarPerto() {
        let melhor = null, dm = 1e9;
        for (const i of itens) {
          lugaresDe(i).forEach((l, k) => {
            const w = lugarNoMundo(i, l), alc = l.alcance || [120, 280, 170];     // para os lados, pés acima, pés abaixo
            const dx = Math.abs(pip.x - (w.x + (l.pegaX || 0) * i.k)), dy = pip.y - w.y;
            if (dx > alc[0] * i.k || dy < -alc[1] || dy > alc[2]) return;
            if (dx < dm) { dm = dx; melhor = { i, k }; }
          });
        }
        return melhor;
      }
      function seguirLugar() {
        const { i, k } = pip.em, w = lugarNoMundo(i, lugaresDe(i)[k]);
        pip.x = w.x; pip.y = w.y; posPipoca();
        if (frenteEl) { const b = frenteEl.__caixa; frenteEl.style.left = (i.x + b.x) + 'px'; frenteEl.style.top = (i.y + b.y) + 'px'; }
        if (maoEl) { const b = maoEl.__caixa; maoEl.style.left = (pip.x + maoEl.__dx + b.x) + 'px'; maoEl.style.top = (pip.y + maoEl.__dy + b.y) + 'px'; }
      }
      /** A pose e o desenho da frente conforme a hora (dormindo ou acordada). */
      function atualizarLugar() {
        if (!pip.em) return;
        const { i, k } = pip.em, l = lugaresDe(i)[k], info = infoLugar();
        let pose = typeof l.pose === 'function' ? l.pose(info, i.e) : l.pose || 'normal';
        const naMao = pip.mao && pip.mao.def;
        if (naMao && naMao.pose && naMao.pose[pose]) pose = naMao.pose[pose];
        rig.pose(pose);
        pipEl.classList.toggle('no-ar', !l.noChao);            // (num lugar no chão, a sombra dos pés continua)
        marcarNaFrente();
        pipEl.classList.toggle('deitada', !!l.deitada);
        if (frenteEl) { frenteEl.remove(); frenteEl = null; }
        if (l.frente) {
          let arte = '';
          try { arte = l.frente(i.e, info) || ''; } catch (e) { console.error(i.id, e); }
          if (arte) {
            frenteEl = svgNoMundo(C.em(0, 0, i.k, arte), 'pc-casa-frente');
            camada.appendChild(frenteEl);
          }
        }
        // a coisa que ela segura (o livro aberto), por cima dela
        if (maoEl) { maoEl.remove(); maoEl = null; }
        if (naMao && naMao.escova && !l.deitada) segurarEscova(naMao);
        else if (naMao) {
          try {
            const d = l.deitada ? (naMao.deitada || [-150, -70]) : (naMao.sentada || [0, -112]);
            // (caixa fixa de 200 × 200 com o (0, 0) do desenho no meio de baixo: o desenho pode passar, o svg não corta)
            maoEl = U.svg(`<svg class="pc-casa-frente" viewBox="-100 -200 200 200" width="200" height="200" xmlns="${NS}">${naMao.desenho(pip.mao.e)}</svg>`);
            maoEl.__caixa = { x: -100, y: -200, l: 200, a: 200 };
            maoEl.__dx = d[0]; maoEl.__dy = d[1];
            camada.appendChild(maoEl);
          } catch (e) { console.error(e); }
        }
        seguirLugar();
        // vaivém (rede, balanço): a Pipoca e a frente balançam junto com o desenho do móvel (começam no mesmo quadro)
        vaivem.forEach(a => { try { a.cancel(); } catch (e) { /* já acabou */ } });
        vaivem = [];
        pipEl.style.transformOrigin = '';
        let mx = null;
        const ac = acaoDe(i.id), fonte = l.mexe || (ac && ac.vaivem);
        if (fonte) { try { mx = fonte(i.e, info); } catch (e) { console.error(i.id, e); } }
        if (mx && (mx.graus || mx.de) && pipEl.animate) {
          const piv = { x: i.x + mx.pivo[0] * i.k, y: i.y + mx.pivo[1] * i.k };
          const op = opVaivem(mx);
          // o compasso é o do desenho do móvel que já está balançando (se ele ainda vai começar, começam juntos)
          const ref = i.el && i.el.getAnimations ? i.el.getAnimations({ subtree: true }).find(a => a.effect && a.effect.getTiming().iterations === Infinity) : null;
          const zero = !!(ac && ac.vaivem);        // o item inteiro balança pelo motor: todos no instante zero do relógio
          const junto = a => { try { if (zero) a.startTime = 0; else if (ref && ref.startTime != null) a.startTime = ref.startTime; } catch (e) { /* segue no seu compasso */ } vaivem.push(a); };
          if (l.deitada && mx.tipo === 'escala') {
            // deitada ela gira em volta dos pés: a mesma escala em volta do pivô vira um deslocamento dos pés + a escala
            const q = s => `translate(${((s[0] - 1) * (pip.x - piv.x)).toFixed(1)}px, ${((s[1] - 1) * (pip.y - piv.y)).toFixed(1)}px) scale(${s[0]}, ${s[1]}) rotate(-90deg)`;
            junto(pipEl.animate([{ transform: q(mx.de) }, { transform: q(mx.ate) }], op));
          } else if (l.deitada) {
            // deitada ela já está girada: o balanço vira um vaivém para os lados (quanto mais longe do pivô, mais anda)
            const dist = Math.abs(pip.y - piv.y);
            const dx = Math.round(Math.tan(mx.graus * Math.PI / 180) * dist) * (mx.tipo === 'inclina' ? -1 : 1);
            junto(pipEl.animate([{ transform: `translateX(${dx}px) rotate(-90deg)` }, { transform: `translateX(${-dx}px) rotate(-90deg)` }], op));
          } else {
            pipEl.style.transformOrigin = `${piv.x - parseFloat(pipEl.style.left)}px ${piv.y - parseFloat(pipEl.style.top)}px`;
            junto(pipEl.animate(quadrosVaivem(mx), op));
          }
          [frenteEl, maoEl].forEach(el => {
            if (!el) return;
            el.style.transformOrigin = `${piv.x - parseFloat(el.style.left)}px ${piv.y - parseFloat(el.style.top)}px`;
            junto(el.animate(quadrosVaivem(mx), op));
          });
        }
      }
      // ---- brinquedos: a criança solta o brinquedo em cima da Pipoca e ela brinca com ele (acao.comPipoca):
      //   'chuta'   a bola: ela chuta, a bola sai quicando e para;
      //   'gira'    o pião: fica na frente dela girando e ela bate palmas;
      //   'empurra' o carrinho: ela empurra e ele sai andando;
      //   'abraca'  o ursinho: ela abraça apertado, com corações, e depois põe ao lado;
      //   'empina'  a pipa: só do lado de fora da casa; a pipa sobe presa na linha e depois volta para onde estava.
      /** Um desenho por cima da Pipoca por um tempo ((0, 0) = os pés dela). Devolve o elemento. */
      function porCimaDaPipoca(arte, ms) {
        const el = U.svg(`<svg class="pc-casa-solta" viewBox="-500 -900 1000 1000" width="1000" height="1000" xmlns="${NS}">${arte}</svg>`);
        el.style.left = (pip.x - 500) + 'px'; el.style.top = (pip.y - 900) + 'px';
        camada.appendChild(el);
        porCima.push(el);                                                  // (posPipoca leva junto: a Pipoca arrastada não larga o ursinho)
        timersAcao.push(setTimeout(() => { el.remove(); porCima = porCima.filter(o => o !== el); }, U.duracao(ms)));
        return el;
      }
      // ---- física da bola (acao.fisica: { raio }): jogada com o dedo (ou chutada), ela voa com gravidade e quica no
      // chão, no teto e nas paredes do andar onde está, e nos móveis de chão (a caixa de cada um). A cada batida perde
      // um pouco da força; rolando, o atrito vai freando aos poucos (tudo contínuo, sem parada seca) até ela parar.
      /** A coisa voando saiu da tela: a câmera vai atrás devagar (a bola jogada para o alto não some), menos com o dedo
       *  passeando pela casa. */
      function seguirComCamera(x, y) {
        if (gesto) return;
        const mx = 160 / zoom, l = TELA.l / zoom, a = (bauTopo() - M.y) / zoom;
        let nx = cam.x, ny = cam.y;
        if (x < cam.x + mx) nx = x - mx; else if (x > cam.x + l - mx) nx = x - l + mx;
        if (y < cam.y + mx) ny = y - mx; else if (y > cam.y + a - mx) ny = y - a + mx;
        if (nx !== cam.x || ny !== cam.y) { cancelAnimationFrame(glide); moverCam(cam.x + (nx - cam.x) * .12, cam.y + (ny - cam.y) * .12); }
      }
      function lancar(i, vx, vy) {
        if (i.fis) i.fis.vivo = false;
        if (i.queda) { i.queda.vivo = false; i.queda = null; }
        const R = acaoDe(i.id).fisica.raio * i.k, f = i.fis = { vivo: true };
        i.sobre = null;
        let cx = i.x, cy = i.y - R;                                        // o meio da bola
        let andar = andarEm(cx, cy);
        // jogada acima do teto do andar (por cima da casa): está lá fora, e vai cair no telhado
        if (andar !== 'fora' && cy < topoDe(andar) && (C.SOLIDOS || []).length) andar = 'fora';
        let xa, xb, piso, teto;
        // lá fora, o que o lugar diz que é sólido (o telhado e as paredes de fora: C.SOLIDOS) entra na conta: a bola cai
        // no telhado, quica e rola pela água até cair do beiral (e pode passar por cima da casa para o outro lado)
        const solidos = andar === 'fora' ? (C.SOLIDOS || []) : [];
        if (andar === 'fora') {
          piso = C.CHAO; teto = -1e9;
          [xa, xb] = solidos.length ? [C.X0 + 20, C.W - 20] : C.trechoFora(cx);
        } else {
          [xa, xb] = limitesX(andar); piso = pisoDe(andar);
          teto = topoDe(andar) + 24;
          (PAREDES[andar] || []).forEach(px => { if (cx < px) xb = Math.min(xb, px - 26); else xa = Math.max(xa, px + 26); });
        }
        // os móveis de chão deste andar (caixas, um pouco para dentro do desenho)
        const caixas = itens.filter(o => o !== i && o.el && C.ITENS[o.id].tipo === 'chao' && !C.ITENS[o.id].preso).map(o => {
          const b = caixaDe(o);
          return { x0: o.x + b.x + 10, y0: o.y + b.y + 10, x1: o.x + b.x + b.l - 10, y1: o.y + b.y + b.a };
        }).filter(q => q.y1 > teto && q.y0 < piso && q.x1 > xa && q.x0 < xb && q.x1 - q.x0 > 20);
        const vMax = 2600, E = .74, G = 2600;
        const v0 = Math.hypot(vx, vy);
        if (v0 > vMax) { vx *= vMax / v0; vy *= vMax / v0; }
        const b0 = caixaDe(i);
        i.el.style.transformOrigin = `${-b0.x}px ${-b0.y - R}px`;
        let ang = 0, apoiada = false, ult = performance.now(), t0 = ult, somEm = 0;
        const bate = forca => { if (forca > 240 && ult - somEm > 90) { somEm = ult; PC.som.clique(); } };
        // (anim=nova) achatar ao bater: sq (mola) ao longo da normal da batida (phi)
        let sq = 0, sqv = 0, phiB = 90;
        const amassa = (nx, ny, forca) => { if (!NOVA || forca < 160) return; const a = Math.min(.32, forca / 2600); if (a > sq) { sq = a; sqv = 0; phiB = Math.atan2(ny, nx) * 180 / Math.PI; } };
        let naSuperficie = false;                                       // parada no telhado (não desce para o chão no fim)
        const passo = dt => {
          naSuperficie = false;
          vy += G * dt;
          const ar = Math.exp(-.22 * dt); vx *= ar; vy *= ar;
          cx += vx * dt; cy += vy * dt;
          apoiada = false;
          if (cx - R < xa) { cx = xa + R; if (vx < 0) { bate(-vx); amassa(1, 0, -vx); vx = -vx * E; } }
          if (cx + R > xb) { cx = xb - R; if (vx > 0) { bate(vx); amassa(-1, 0, vx); vx = -vx * E; } }
          if (cy - R < teto) { cy = teto + R; if (vy < 0) { bate(-vy); amassa(0, 1, -vy); vy = -vy * E; } }
          for (const [x1, y1, x2, y2] of solidos) {
            const sx = x2 - x1, sy = y2 - y1, L2 = sx * sx + sy * sy;
            const u = U.limitar(((cx - x1) * sx + (cy - y1) * sy) / L2, 0, 1), px = x1 + sx * u, py = y1 + sy * u;
            const dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy);
            if (d >= R || d < .001) continue;
            const nx = dx / d, ny = dy / d;
            cx = px + nx * R; cy = py + ny * R;
            const vn = vx * nx + vy * ny;
            if (vn < 0) { bate(-vn); amassa(nx, ny, -vn); const k = -vn < 110 ? 1 : 1 + E; vx -= k * vn * nx; vy -= k * vn * ny; }
            if (ny < -.5) { apoiada = true; naSuperficie = true; }
          }
          for (const q of caixas) {
            const px = U.limitar(cx, q.x0, q.x1), py = U.limitar(cy, q.y0, q.y1);
            let dx = cx - px, dy = cy - py, nx, ny;
            if (!dx && !dy) {
              // o meio da bola entrou no móvel: sai pelo lado mais perto (por cima, pela esquerda ou pela direita)
              const cima = cy - q.y0, esq = cx - q.x0, dirt = q.x1 - cx;
              if (cima <= esq && cima <= dirt) { nx = 0; ny = -1; cy = q.y0 - R; }
              else if (esq < dirt) { nx = -1; ny = 0; cx = q.x0 - R; }
              else { nx = 1; ny = 0; cx = q.x1 + R; }
            } else {
              const d = Math.hypot(dx, dy);
              if (d >= R) continue;
              nx = dx / d; ny = dy / d; cx = px + nx * R; cy = py + ny * R;
            }
            const vn = vx * nx + vy * ny;
            if (vn < 0) {
              bate(-vn); amassa(nx, ny, -vn);
              const k = -vn < 110 && ny < -.7 ? 1 : 1 + E;               // batida fraquinha por cima: fica (não treme)
              vx -= k * vn * nx; vy -= k * vn * ny;
            }
            if (ny < -.7) apoiada = true;
          }
          if (cy + R >= piso) {
            cy = piso - R;
            if (vy > 0) { bate(vy); amassa(0, -1, vy); vy = vy < 110 ? 0 : -vy * E; vx *= .97; }
            apoiada = true;
          }
          if (apoiada && !naSuperficie) vx *= Math.exp(-(Math.abs(vx) < 160 ? 1.9 : 1.1) * dt);    // rolando, o atrito freia (mais no finzinho)
          if (naSuperficie) { const fr = Math.exp(-.6 * dt); vx *= fr; vy *= fr; }                  // no telhado inclinado ela rola (pouco atrito)
          ang += vx * dt / R;
        };
        const quadro = t => {
          if (!vivo || !f.vivo || itens.indexOf(i) < 0 || !i.el) { if (i.fis === f) i.fis = null; return; }
          let dt = Math.min(.034, (t - ult) / 1000) * (PC.config && PC.config.rapido ? 4 : 1); ult = t;
          const n = Math.max(1, Math.ceil(dt / .009));
          for (let k = 0; k < n; k++) passo(dt / n);
          const dx = cx - i.x, dy = cy + R - i.y;
          i.x = cx; i.y = cy + R; posicionar(i); moverJunto(i, dx, dy);
          let deforma = '';
          if (NOVA) {
            const fdt = Math.min(.034, dt);
            sqv += (-sq * 700 - sqv * 22) * fdt; sq += sqv * fdt;
            const vel = Math.hypot(vx, vy), estica = apoiada ? 0 : Math.min(.14, vel / 9000);
            if (Math.abs(sq) > .01) deforma = `rotate(${phiB.toFixed(1)}deg) scale(${(1 - sq).toFixed(3)}, ${(1 + sq * .8).toFixed(3)}) rotate(${(-phiB).toFixed(1)}deg) `;
            else if (estica > .02) { const pv = Math.atan2(vy, vx) * 180 / Math.PI; deforma = `rotate(${pv.toFixed(1)}deg) scale(${(1 + estica).toFixed(3)}, ${(1 - estica * .7).toFixed(3)}) rotate(${(-pv).toFixed(1)}deg) `; }
          }
          i.el.style.transform = `${deforma}rotate(${(ang * 180 / Math.PI).toFixed(1)}deg)`;
          seguirComCamera(cx, cy);
          if ((apoiada && Math.abs(vx) < 7 && Math.abs(vy) < 30) || t - t0 > 20000) {
            i.fis = null;
            if (naSuperficie) sombraDoItem(i); else pousar(i);          // (parada no telhado: fica lá em cima)
            salvar();
            return;
          }
          requestAnimationFrame(quadro);
        };
        requestAnimationFrame(quadro);
      }
      // o abraço (o ursinho da casa e os brinquedos da caixa da escola): os braços dela passam por cima do brinquedo
      const BRACOS_ABRACO = [-1, 1].map(s => `<path d="M${s * 30} -112 Q ${s * 62} -122 ${s * 6} -132" fill="none" stroke="#3A2A5A" stroke-width="29" stroke-linecap="round"/>` +
        `<path d="M${s * 30} -112 Q ${s * 62} -122 ${s * 6} -132" fill="none" stroke="#B8763E" stroke-width="17" stroke-linecap="round"/>` +
        `<ellipse cx="${s * 8}" cy="-133" rx="11" ry="9" fill="#F6C6A2" stroke="#3A2A5A" stroke-width="5"/>`).join('');
      const ABRACO = { eX: 128, eY: 262, eCurva: 30, dX: 172, dY: 262, dCurva: 30, palE: 1, palD: 1, fecCurva: 1, corar: 1, bSorriso: 1.4, cabRot: -6, coracoes: 1 };
      /** Um brinquedo tirado de um item (parte solta tipo 'brinquedo': os da caixa de brinquedos da escola) solto em cima
       *  da Pipoca: ela abraça apertado e depois o brinquedo volta para o lugar dele. */
      function abracarParte(i, el, parte) {
        const ms = 2400, c = centroPipoca(), d = pip.em && lugaresDe(pip.em.i)[pip.em.k].deitada;
        let arte = '';
        try { arte = parte.desenho(i.e); } catch (e) { console.error(i.id, e); }
        el.style.visibility = 'hidden';
        const k = parte.escala || 1;
        if (d) porCimaDaPipoca(C.em(-150, 30, .8 * k, arte, -90), ms);
        else {
          const g = porCimaDaPipoca(`<g class="pc-aperta">${C.em(0, -92, .8 * k, arte)}</g>` + BRACOS_ABRACO, ms).querySelector('.pc-aperta');
          pipEl.classList.add('abraca');
          timersAcao.push(setTimeout(() => pipEl.classList.remove('abraca'), U.duracao(ms)));
          g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 100%';
          if (g.animate) g.animate([{ transform: 'none' }, { transform: 'scale(1.06, .9)' }, { transform: 'none' }, { transform: 'scale(1.05, .92)' }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out', delay: 250 });
        }
        expressao(ABRACO, ms);
        PC.som.piu();
        particulas('coracao', c.x, c.y - 90, 5, { dy: -110, espalha: 90, seguidas: 300 });
        timersAcao.push(setTimeout(() => { if (vivo) { el.style.visibility = ''; devolverSolta(i, el); } }, U.duracao(ms)));
      }
      function brincarNaPipoca(i) {
        const a = acaoDe(i.id), modoB = a && a.comPipoca;
        if (!modoB || i.brincando || foto || pip.mao || pip.dorme) return false;
        const b = caixaDe(i), c = centroPipoca();
        if (Math.abs(i.x + b.x + b.l / 2 - c.x) > 170 || Math.abs(i.y + b.y + b.a / 2 - c.y) > 190) return false;
        const emPe = !pip.em;
        if (!emPe && modoB !== 'abraca') return false;                    // sentada ou deitada, só o abraço
        const fora = !comodoEm(pip.x, pip.y - 100);
        if (modoB === 'empina' && !fora) return false;                     // pipa é para o quintal
        const andar = andarEm(pip.x, pip.y - 60), piso = emPe ? pisoDe(andar) : pip.y, [xa, xb] = limitesX(andar);
        const dir = modoB === 'empina' ? 1 : i.x >= pip.x ? 1 : -1;
        const ir = (x, y) => { const dx = x - i.x, dy = y - i.y; i.x = x; i.y = y; posicionar(i); moverJunto(i, dx, dy); };
        const fim = () => { i.brincando = false; if (itens.indexOf(i) >= 0 && i.el) { i.el.style.visibility = ''; pousar(i); } salvar(); };
        const anima = (ms, quadro) => {
          const t0 = performance.now(), dur = Math.max(1, U.duracao(ms));
          const passo = t => {
            if (!vivo || itens.indexOf(i) < 0) { i.brincando = false; return; }
            const u = Math.min(1, (t - t0) / dur);
            quadro(u);
            if (u < 1) requestAnimationFrame(passo); else fim();
          };
          requestAnimationFrame(passo);
        };
        i.brincando = true; i.sobre = null;
        i.el.classList.remove('pegado');
        trazerJunto(i, false);
        if (modoB === 'chuta') {
          const x0 = U.limitar(pip.x + dir * 80, xa + 50, xb - 50);
          ir(x0, piso);
          const chutar = () => {
            expressao(dir > 0 ? { peDX: 44, peDY: -24, corpoX: -7, feliz: 1, bAbre: .8, bLarg: 16 } : { peEX: -44, peEY: -24, corpoX: 7, feliz: 1, bAbre: .8, bLarg: 16 }, 420);
            PC.som.pulo();
            i.brincando = false;
            lancar(i, dir * (820 + 260 * U.acaso()), -(620 + 240 * U.acaso()));      // sai voando e quica no que encontrar
            // (anim=nova) depois do chute a perna continua para a frente e o corpo inclina
            if (NOVA) timersAcao.push(setTimeout(() => { if (vivo) expressao(dir > 0 ? { peDX: 30, peDY: -14, corpoX: -10, troncoRot: -5, feliz: 1, bAbre: .7 } : { peEX: -30, peEY: -14, corpoX: 10, troncoRot: 5, feliz: 1, bAbre: .7 }, 380); }, U.duracao(260)));
          };
          if (NOVA) {
            // antecipação: a perna vai para trás e o corpo se prepara
            expressao(dir > 0 ? { peDX: -26, peDY: -14, corpoX: 7, troncoRot: 4, sobOp: 1, sobEy: 2, sobDy: 2, bSorriso: .9 } : { peEX: 26, peEY: -14, corpoX: -7, troncoRot: -4, sobOp: 1, sobEy: 2, sobDy: 2, bSorriso: .9 }, 260);
            timersAcao.push(setTimeout(() => { if (vivo && itens.indexOf(i) >= 0) chutar(); }, U.duracao(240)));
          } else chutar();
        } else if (modoB === 'empurra') {
          const x0 = U.limitar(pip.x + dir * 100, xa + 60, xb - 60);
          ir(x0, piso);
          if (dir > 0) rig.momento('aponta', 900); else expressao({ feliz: 1, bAbre: .8, bLarg: 16 }, 900);
          PC.som.soltar();
          if (NOVA) {
            // arranca com um tranquinho para trás, anda e para balançando no lugar
            anima(1400, u => {
              const tr = u < .1 ? -14 * Math.sin(Math.PI * u / .1) : 0, w = u < .1 ? 0 : (u - .1) / .9;
              ir(U.limitar(x0 + tr * dir + dir * 480 * (1 - Math.pow(1 - w, 3)), xa + 60, xb - 60), piso);
            });
            timersAcao.push(setTimeout(() => { if (vivo && i.el && i.el.animate) { i.el.style.transformOrigin = '50% 100%'; i.el.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${dir * 5}deg)` }, { transform: `rotate(${-dir * 3}deg)` }, { transform: `rotate(${dir * 1.5}deg)` }, { transform: 'rotate(0)' }], { duration: 600, easing: 'ease-out' }); } }, U.duracao(1400)));
          } else anima(1300, u => ir(U.limitar(x0 + dir * 480 * (1 - Math.pow(1 - u, 3)), xa + 60, xb - 60), piso));
        } else if (modoB === 'gira') {
          ir(U.limitar(pip.x + dir * 130, xa + 50, xb - 50), piso);
          i.brincando = false;
          pousar(i);
          brincarCom(i);                                                   // o pião gira (a animação dele)
          rig.momento('palmas', 1600);
          salvar();
        } else if (modoB === 'abraca') {
          const ms = 2600, arte = C.desenho(i.id);
          i.el.style.visibility = 'hidden';
          const d = pip.em && lugaresDe(pip.em.i)[pip.em.k].deitada;
          if (NOVA && !d) {
            // os braços dela passam POR CIMA do ursinho (o desenho dos braços vai por cima dele) e ele é apertado
            const el = porCimaDaPipoca(`<g class="pc-aperta">${C.em(0, -92, .8, arte)}</g>` + BRACOS_ABRACO, ms);
            pipEl.classList.add('abraca');
            timersAcao.push(setTimeout(() => pipEl.classList.remove('abraca'), U.duracao(ms)));
            const urso = el.querySelector('.pc-aperta');
            urso.style.transformBox = 'fill-box'; urso.style.transformOrigin = '50% 100%';
            if (urso.animate) urso.animate([{ transform: 'none' }, { transform: 'scale(1.06, .9)' }, { transform: 'none' }, { transform: 'scale(1.05, .92)' }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out', delay: 250 });
          } else porCimaDaPipoca(d ? C.em(-150, 30, .8, arte, -90) : C.em(0, -92, .8, arte), ms);
          expressao(ABRACO, ms);
          PC.som.piu();
          particulas('coracao', c.x, c.y - 90, 5, { dy: -110, espalha: 90, seguidas: 300 });
          timersAcao.push(setTimeout(() => {
            if (!vivo || itens.indexOf(i) < 0) return;
            ir(U.limitar(pip.x + dir * 120, xa + 50, xb - 50), pip.y - 40);
            fim();
          }, U.duracao(ms)));
        } else if (modoB === 'empina') {
          const ms = 5200, kx = 190, ky = -700, casa0 = { x: i.x0 != null ? i.x0 : i.x, y: i.y0 != null ? i.y0 : i.y };
          i.el.style.visibility = 'hidden';
          const el = porCimaDaPipoca(`<path d="M86 -150 Q 150 -330 ${kx} ${ky + 168}" fill="none" stroke="#3A2A5A" stroke-width="3" stroke-linecap="round"/>` +
            `<g>${C.em(kx, ky, .84, C.desenho(i.id))}</g>`, ms);
          const g = el.querySelector('g');
          g.style.transformBox = 'view-box'; g.style.transformOrigin = `${kx + 500}px ${ky + 168 + 900}px`;
          if (g.animate) g.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(8deg)' }], { duration: 1100, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
          expressao({ dX: 232, dY: 176, dCurva: 8, olharX: 3, olharY: -5, cabRot: 5, feliz: .5, bAbre: .7, bLarg: 15, corar: .9 }, ms);
          particulas('vento', pip.x - 120, pip.y - 420, 4, { dx: 260, dy: -30, espalha: 90, seguidas: 500 });
          PC.som.pegar();
          timersAcao.push(setTimeout(() => {
            if (!vivo || itens.indexOf(i) < 0) return;
            i.brincando = false;
            ir(casa0.x, casa0.y);                                          // a pipa volta para onde estava pendurada
            i.el.style.visibility = '';
            salvar();
          }, U.duracao(ms)));
        }
        return true;
      }
      /** A Pipoca (num lugar, de mãos vazias) pega uma coisa de segurar: def = { pose, sentada, deitada, desenho(e),
       *  aoPegar(ctx), tocar(ctx) }; e = o estado dessa coisa (a página do livro). */
      function pegarNaMao(def, e) {
        if (!pip.em || pip.mao || !def) return false;
        if (def.so && def.so.indexOf(pip.em.i.id) < 0) return false;          // coisa que só se usa em certo lugar (a escova, na pia)
        const m = pip.mao = { def, e: e || {} };
        const ctx = {
          estado: m.e, som(nome) { if (PC.som && PC.som[nome]) PC.som[nome](); },
          particulas(tipo, dx, dy, n, op) { particulas(tipo, pip.x + dx, pip.y + dy, n, op); },
          /** larga sozinha depois de ms (se ainda for a mesma coisa na mão) */
          largarEm(ms) { timersAcao.push(setTimeout(() => { if (vivo && pip.mao === m) { largarDaMao(); atualizarLugar(); } }, U.duracao(ms))); },
        };
        if (def.aoPegar) { try { def.aoPegar(ctx); } catch (err) { console.error(err); } }
        atualizarLugar();
        return true;
      }
      /** A escova de dente (naMao.escova = { cabo: cor, cerdas: svg com o (0,0) no meio das cerdas e o cabo saindo para
       *  +x, espuma: svg }): o cabo sai da mão da Pipoca e as cerdas ficam sempre na boca dela, escorregando só um
       *  tiquinho para os lados conforme a mão vai e vem (escovando). Tudo acompanha a cada quadro. */
      function segurarEscova(def) {
        const e = def.escova;
        maoEl = U.svg(`<svg class="pc-casa-frente" viewBox="-500 -900 1000 1000" width="1000" height="1000" xmlns="${NS}">` +
          `<path class="cabo1" fill="none" stroke="#3A2A5A" stroke-width="13" stroke-linecap="round"/><path class="cabo2" fill="none" stroke="${e.cabo}" stroke-width="7" stroke-linecap="round"/>` +
          `<g class="cerdas">${e.cerdas}</g><g class="espuma">${e.espuma}</g></svg>`);
        maoEl.__caixa = { x: -500, y: -900, l: 1000, a: 1000 }; maoEl.__dx = 0; maoEl.__dy = 0;
        camada.appendChild(maoEl);
        const el = maoEl, c1 = el.querySelector('.cabo1'), c2 = el.querySelector('.cabo2'), ce = el.querySelector('.cerdas'), es = el.querySelector('.espuma');
        let mx = null, my = null;
        const quadro = () => {
          if (!vivo || maoEl !== el || !el.isConnected) return;
          const h = maoDaPipoca(), b = bocaReal();
          if (mx == null) { mx = h.x; my = h.y; }
          mx += (h.x - mx) * .08; my += (h.y - my) * .08;                   // onde a mão "descansa" (a média)
          const bx = b.x + U.limitar((h.x - mx) * .55, -9, 9), by = b.y + 3 + U.limitar((h.y - my) * .35, -3, 3);
          const ox = pip.x, oy = pip.y, x1 = bx - ox, y1 = by - oy, x2 = h.x - ox, y2 = h.y - oy - 2;
          const ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
          const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
          c1.setAttribute('d', d); c2.setAttribute('d', d);
          ce.setAttribute('transform', `translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${ang.toFixed(1)})`);
          es.setAttribute('transform', `translate(${(b.x - ox).toFixed(1)} ${(b.y - oy + 4).toFixed(1)})`);
          el.style.left = (ox - 500) + 'px'; el.style.top = (oy - 900) + 'px';
          requestAnimationFrame(quadro);
        };
        requestAnimationFrame(quadro);
      }
      /** A criança soltou uma coisa em cima da Pipoca (num lugar): se a coisa é de segurar (acao.naMao), ela fica com
       *  uma (um livro da pilha) e a coisa volta para onde estava. */
      function darParaPipoca(i) {
        const a = acaoDe(i.id);
        if (!pip.em || pip.mao || !a || !a.naMao) return false;
        const l = lugaresDe(pip.em.i)[pip.em.k];
        const cx = l.deitada ? pip.x - 130 : pip.x, cy = l.deitada ? pip.y : pip.y - 130;
        const b = caixaDe(i);
        if (Math.abs(i.x + b.x + b.l / 2 - cx) > 170 || Math.abs(i.y + b.y + b.a / 2 - cy) > 170) return false;
        if (!pegarNaMao(a.naMao, i.e)) return false;
        i.el.classList.remove('pegado');
        if (i.x0 != null) { const dx = i.x0 - i.x, dy = i.y0 - i.y; i.x = i.x0; i.y = i.y0; i.sobre = i.sobre0 || null; posicionar(i); moverJunto(i, dx, dy); }
        trazerJunto(i, false);
        return true;
      }
      function largarDaMao() {
        if (!pip.mao) return;
        pip.mao = null;
        if (maoEl) { maoEl.remove(); maoEl = null; }
      }
      let timerCara = 0;
      function expressao(r, ms) {
        rig.rosto(r);
        clearTimeout(timerCara);
        timerCara = setTimeout(() => { if (vivo) rig.rosto(null); }, U.duracao(ms || 1000));
      }
      // sentada perto de uma TV ligada (no mesmo cômodo), ela assiste: olha para a tela e de vez em quando acha graça
      const relogioTV = setInterval(() => {
        if (!vivo || !pip.em || pip.mao || pip.dorme || foto) return;
        const l = lugaresDe(pip.em.i)[pip.em.k];
        if (l.deitada || l.mexe) return;
        const nm = comodoEm(pip.x, pip.y - 100);
        const tv = itens.find(o => o.id === 'tv' && o.e && o.e.ligado && ligadoNaTomada(o) && comodoEm(o.x, o.y - 100) === nm);
        if (!tv) return;
        // a cabeça e os olhos viram para a tela; às vezes ela ri, se espanta ou sorri
        const d = Math.sign(tv.x - pip.x) || 1, olha = { olharX: d * 5, olharY: 1.5, cabRot: d * 6, cabX: d * 3 };
        const cara = U.acaso() < .4 ? U.escolher([{ feliz: 1, bAbre: .9, bLarg: 16 }, { olhoEsc: 1.14, bO: 1, bAbre: .7, bLarg: 8, sobOp: 1, sobEy: -4, sobDy: -4 }, { bSorriso: 1.4, corar: 1 }]) : {};
        expressao(Object.assign(olha, cara), 3300);
      }, 3400);
      function ocupar(i, k, animar) {
        const l = lugaresDe(i)[k];
        if (quedaPipoca) { quedaPipoca.vivo = false; quedaPipoca = null; }
        tirarSombraChao();
        const de = { x: pip.x, y: pip.y };
        pip.em = { i, k };
        pip.dorme = !!(l.dormeDeNoite && noite && escuroParaDormir(i));
        i.e.pip = k;
        if (l.aoEntrar) { try { l.aoEntrar(contexto(i), infoLugar()); } catch (e) { console.error(i.id, e); } }
        redesenharItem(i);                                    // (já acerta a pose e a frente da Pipoca)
        if (animar && NOVA && Math.hypot(de.x - pip.x, de.y - pip.y) > 8) { ef.seg = false; ef.voo = { t0: performance.now(), ms: U.duracao(260) || 1, dx: de.x - pip.x, dy: de.y - pip.y }; efAcordar(); }
        if (animar) { PC.som.soltar(); mexer(i, 'assenta'); }
        salvar();
      }
      /** A Pipoca sai do lugar (fica onde está: quem chama decide se ela cai ou é levada pelo dedo). */
      function levantar() {
        if (!pip.em) return;
        const { i, k } = pip.em, l = lugaresDe(i)[k];
        largarDaMao();
        if (l && l.molha) molhar();
        pip.em = null; pip.dorme = false;
        marcarNaFrente();
        delete i.e.pip;
        pipEl.classList.remove('deitada', 'no-ar');
        vaivem.forEach(a => { try { a.cancel(); } catch (e) { /* já acabou */ } });
        vaivem = [];
        pipEl.style.transformOrigin = '';
        rig.rosto(null);
        if (frenteEl) { frenteEl.remove(); frenteEl = null; }
        rig.pose('normal');
        if (l && l.aoSair) { try { l.aoSair(contexto(i)); } catch (e) { console.error(i.id, e); } }
        if (i.el && i.el.parentNode) redesenharItem(i);
        salvar();
      }
      /** Dormir e acordar no lugar (a cama): troca a pose e o desenho da frente. */
      function dormirNoLugar(v) {
        if (!pip.em || !!pip.dorme === !!v) return;
        pip.dorme = !!v;
        atualizarLugar();
        if (!v) rig.momento('boceja', 1400);
        salvar();
      }
      function soltarPipoca(semLugar) {
        ef.seg = false;
        const lg = semLugar === true ? null : lugarPerto();
        if (lg) { ocupar(lg.i, lg.k, true); return; }
        const andar = andarEm(pip.x, pip.y - 60);
        const [xa, xb] = limitesX(andar);
        pip.x = U.limitar(pip.x, xa + 110, xb - 110);
        posPipoca();
        const chao = pisoDe(andar);
        const altura = chao - pip.y;
        const pousou = () => { quedaPipoca = null; tirarSombraChao(); rig.pose('normal'); rig.pular(14); PC.som.pulo(); efPousou(.35 + altura / 700); salvar(); };
        if (chao - pip.y > 30) {
          // caindo: braços para cima, feliz ("uiii"), e pousa com um pulinho
          rig.pose('feliz');
          quedaPipoca = cair(pip.y, chao, y => { pip.y = y; posPipoca(); sombraNoChao(); }, pousou);
        } else { tirarSombraChao(); pip.y = chao; posPipoca(); rig.pular(12); efPousou(.2); salvar(); }
      }
      /** A Pipoca da casa fala (a boca mexe enquanto a voz toca). */
      let falaSeq = 0;
      function pipocaDiz(texto) {
        const meu = ++falaSeq;
        rig.falar(true);
        return PC.voz.falar(texto).then(() => { if (vivo && meu === falaSeq) rig.falar(false); });
      }
      function tocarItem(i) {
        i.el.classList.remove('pula', 'assenta'); void i.el.offsetWidth; i.el.classList.add('pula');
        PC.som.clique();
        const nome = C.ITENS[i.id].nome;
        pipocaDiz(/^[A-Z]$/.test(nome) ? Maiuscula(PC.palavras.falaLetra(nome)) + '!' : Maiuscula(nome) + '!');
        rig.olhar(Math.sign(i.x - pip.x), -.2, 1500);
      }
      let primeiraFala = true;
      function tocarPipoca() {
        if (pip.cena) return;                                              // numa cena (pintando no cavalete), segue nela
        if (pip.em && pip.mao) {
          // com uma coisa na mão: a coisa decide (o livro vira a página; no fim, ela guarda)
          const def = pip.mao.def, ctxMao = { estado: pip.mao.e, som(nome) { if (PC.som && PC.som[nome]) PC.som[nome](); } };
          let segue = true;
          try { segue = def.tocar ? def.tocar(ctxMao) !== false : false; } catch (e) { console.error(e); }
          if (segue) atualizarLugar(); else { largarDaMao(); atualizarLugar(); }
          salvar();
          return;
        }
        if (pip.em) {
          const l = lugaresDe(pip.em.i)[pip.em.k];
          if (l.dormeDeNoite && (pip.dorme || escuroParaDormir(pip.em.i))) { dormirNoLugar(!pip.dorme); PC.som[pip.dorme ? 'soltar' : 'pulo'](); return; }
          // usando um móvel, tocar nela é brincar com o móvel (as frases ficam para quando ela está à toa)
          expressao({ feliz: 1, bAbre: .8, bLarg: 16 }, 1100);
          brincarCom(pip.em.i);
          return;
        }
        rig.pular(30);
        PC.som.pulo();
        pipocaDiz(primeiraFala ? C.falas.primeira : U.escolher(C.falas.toque));
        primeiraFala = false;
      }
      // pinça: com dois dedos na casa, afastar chega perto e juntar mostra mais (o meio dos dedos fica parado)
      const dedos = new Map();
      let pinca = null;
      const noPalco = ev => PC.palco.paraVirtual(ev.clientX, ev.clientY);
      const dedoDesce = ev => {
        if (ev.pointerType !== 'touch') return;
        dedos.set(ev.pointerId, noPalco(ev));
        if (dedos.size === 2) {
          // o segundo dedo: vira pinça (o que estava sendo arrastado é solto onde está)
          const g = gesto; gesto = null; cancelAnimationFrame(autoRaf); cancelAnimationFrame(inercia); cancelAnimationFrame(glide);
          if (g && g.tipo === 'item') soltarItem(g.i, false);
          else if (g && g.tipo === 'pipoca') soltarPipoca();
          else if (g && g.tipo === 'plugue') soltarPlugue(g.i, posPlugue(g.i));
          else if (g && g.tipo === 'solta' && g.el) devolverSolta(g.i, g.el);
          const [a, b] = [...dedos.values()];
          pinca = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: zoom };
        }
      };
      const dedoMove = ev => {
        if (!dedos.has(ev.pointerId)) return;
        dedos.set(ev.pointerId, noPalco(ev));
        if (!pinca || dedos.size < 2) return;
        const [a, b] = [...dedos.values()];
        const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        zoomEm(pinca.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinca.d0, meio);
        // o meio dos dedos também arrasta a casa
        if (pinca.meio) moverCam(cam.x - (meio.x - pinca.meio.x) / zoom, cam.y - (meio.y - pinca.meio.y) / zoom);
        pinca.meio = meio;
      };
      const dedoSobe = ev => {
        if (!dedos.delete(ev.pointerId)) return;
        if (pinca && dedos.size < 2) { pinca = null; gesto = null; mostrarZoom(); salvar(); }
      };
      janela.addEventListener('pointerdown', dedoDesce, true);
      window.addEventListener('pointermove', dedoMove, true);
      window.addEventListener('pointerup', dedoSobe, true);
      window.addEventListener('pointercancel', dedoSobe, true);
      desligar.push(() => {
        janela.removeEventListener('pointerdown', dedoDesce, true);
        window.removeEventListener('pointermove', dedoMove, true);
        window.removeEventListener('pointerup', dedoSobe, true);
        window.removeEventListener('pointercancel', dedoSobe, true);
      });
      desligar.push(PC.arrastar(janela, {
        aoPressionar: (p, ev) => {
          cancelAnimationFrame(inercia); cancelAnimationFrame(glide); acabarZoom();
          const a = alvoDe(ev);
          // no dia de aula, nada sai do lugar (o roteiro conta com as coisas onde estão): tudo é tocável, como os
          // móveis presos; a Pipoca não é pega (o dedo nela dá um pulinho e arrasta a câmera)
          const travado = !!(aula && aula.travado());
          const preso = a && a.item && (C.ITENS[a.item.id].preso || travado) ? a.item : travado && a && a.solta ? a.solta : null;
          if (travado && a && a.pipoca) { gesto = { tipo: 'cam', cx: cam.x, cy: cam.y, hist: [], pipAula: true, ultimo: p }; return; }
          gesto = preso ? { tipo: 'cam', cx: cam.x, cy: cam.y, hist: [], preso } : a && a.solta ? { tipo: 'solta', i: a.solta, parte: a.parte } : a && a.item ? { tipo: 'item', i: a.item } : a && a.pipoca ? { tipo: 'pipoca' } : a && a.plugue ? { tipo: 'plugue', i: a.plugue }
            : { tipo: 'cam', cx: cam.x, cy: cam.y, hist: [] };
          gesto.ultimo = p;
          // a caixa da mudança que a história espera ganha de quem está na frente dela (se for só um toque, sem arrastar)
          if (historia) gesto.historia = historia.pega(telaParaMundo(p));
        },
        aoComecar: p => {
          const g = gesto; if (!g) return;
          const w = telaParaMundo(g.ultimo);
          if (g.pipAula) { rig.pular(16); PC.som.pulo(); }
          if (g.tipo === 'item') {
            if (g.i.queda) { g.i.queda.vivo = false; g.i.queda = null; }     // pegou no meio da queda
            if (g.i.fis) { g.i.fis.vivo = false; g.i.fis = null; }           // ou no meio do voo (a bola)
            g.pegaX = w.x - g.i.x; g.pegaY = w.y - g.i.y;
            g.i.x0 = g.i.x; g.i.y0 = g.i.y; g.i.sobre0 = g.i.sobre;          // de onde saiu (a pilha de livros volta para lá)
            camada.classList.toggle('leva-pipoca', !!(pip.em && pip.em.i === g.i));
            g.i.sobre = null;                                                  // saiu de cima do móvel
            redesenharItem(g.i);                                               // (só troca o desenho se ele dependia do móvel)
            trazerParaFrente(g.i);
            trazerJunto(g.i, true);                                            // o que está em cima vai junto, na frente
            g.i.el.classList.add('pegado');
            PC.som.pegar();
            autoPasseio();
          } else if (g.tipo === 'solta') {
            pegarSolta(g);
            porSolta(g.el, w.x, w.y - 20);
            autoPasseio();
          } else if (g.tipo === 'pipoca') {
            if (quedaPipoca) { quedaPipoca.vivo = false; quedaPipoca = null; }
            if (pip.em) {
              // sai do móvel pelo meio do corpo (deitada, os pés ficam longe do dedo)
              levantar();
              pip.x = w.x; pip.y = w.y + 150; posPipoca();
            }
            g.pegaX = w.x - pip.x; g.pegaY = w.y - pip.y;
            efPegou();
            rig.momento('surpresa', 900);
            autoPasseio();
          } else if (g.tipo === 'plugue') {
            const eraLigado = g.i.t != null;
            g.i.plugEl.classList.add('pegado');
            PC.som.pegar();
            if (eraLigado) { g.i.t = null; redesenharItem(g.i); }
            autoPasseio();
          }
        },
        aoMover: p => {
          const g = gesto; if (!g) return;
          g.ultimo = p;
          if (g.tipo === 'cam') {
            moverCam(g.cx - p.dx / zoom, g.cy - p.dy / zoom);
            g.hist.push({ t: performance.now(), x: p.x, y: p.y });
            if (g.hist.length > 6) g.hist.shift();
          } else {
            seguirDedo();
            if (g.tipo === 'item') { (g.hist = g.hist || []).push({ t: performance.now(), x: p.x, y: p.y }); if (g.hist.length > 6) g.hist.shift(); }
          }
        },
        aoSoltar: p => {
          const g = gesto; gesto = null; cancelAnimationFrame(autoRaf);
          if (!g) return;
          if (g.tipo === 'cam') {
            const h = g.hist, a = h[0], z = h[h.length - 1];
            if (a && z && z.t - a.t > 10 && performance.now() - z.t < 80) soltarComInercia((z.x - a.x) / ((z.t - a.t) / 1000), (z.y - a.y) / ((z.t - a.t) / 1000));
            else salvar();
          } else if (g.tipo === 'item') {
            // a velocidade do dedo ao soltar (px do mundo por segundo): a bola sai jogada
            const h = g.hist || [], a = h[0], z = h[h.length - 1];
            const parado = !a || !z || z.t - a.t < 10 || performance.now() - z.t > 90;
            soltarItem(g.i, p.y > bauTopo(), parado ? null : { vx: (z.x - a.x) / ((z.t - a.t) / 1000) / zoom, vy: (z.y - a.y) / ((z.t - a.t) / 1000) / zoom });
          } else if (g.tipo === 'pipoca') soltarPipoca();
          else if (g.tipo === 'plugue') soltarPlugue(g.i, telaParaMundo(p));
          else if (g.tipo === 'solta') largarSolta(g);
        },
        aoCancelar: () => {
          const g = gesto; gesto = null; cancelAnimationFrame(autoRaf);
          if (g && g.tipo === 'item') soltarItem(g.i, false);
          if (g && g.tipo === 'pipoca') soltarPipoca();
          if (g && g.tipo === 'plugue') soltarPlugue(g.i, posPlugue(g.i));
          if (g && g.tipo === 'solta' && g.el) devolverSolta(g.i, g.el);
        },
        aoTocar: () => {
          const g = gesto; gesto = null;
          if (historia && g && g.historia && historia.tocar(g.historia)) return;
          // o dia de aula vê o toque antes (é o gesto que ele espera? então é dele)
          if (aula && g) {
            const quem = g.tipo === 'item' || g.tipo === 'solta' ? g.i : g.preso;
            const ponto = g.ultimo ? telaParaMundo(g.ultimo) : null;
            if (g.pipAula || g.tipo === 'pipoca') { if (aula.tocou({ pipoca: true, ponto })) return; }
            else if (quem) { if (aula.tocou({ item: quem.id, ponto })) return; }
            else if (g.tipo === 'cam' && g.ultimo && aula.tocou({ ponto: telaParaMundo(g.ultimo) })) return;
          }
          if (g && g.pipAula) { tocarPipoca(); return; }
          const parteT = g && g.tipo === 'solta' && acaoDe(g.i.id).solta[g.parte];
          if (parteT && parteT.tocar && modo !== 'falar') { try { parteT.tocar(contexto(g.i)); } catch (e) { console.error(g.i.id, e); } }
          else if (g && (g.tipo === 'item' || g.tipo === 'solta')) { if (modo === 'falar') tocarItem(g.i); else brincarCom(g.i); }
          else if (g && g.tipo === 'cam' && g.preso) { if (modo === 'falar') tocarItem(g.preso); else brincarCom(g.preso); }
          else if (g && g.tipo === 'cam' && g.ultimo) tocarFixo(telaParaMundo(g.ultimo));
          else if (g && g.tipo === 'pipoca') tocarPipoca();
          else if (g && g.tipo === 'plugue') { PC.som.clique(); if (g.i.t == null) piscarTomada(tomadaMaisPerto(pontaFio(g.i), 99999, true, g.i)); }
        },
      }));

      // ------------------------------------------------------------ tirar do baú: arrastar a cartinha para cima
      let gBau = null;    // { tipo: 'rolar' | 'tirar', id, r0, i }
      desligar.push(PC.arrastar(vao, {
        aoPressionar: (p, ev) => {
          const c = ev && ev.target && ev.target.closest ? ev.target.closest('.pc-casa-carta') : null;
          gBau = { id: c && c.__id, carta: c, r0: rolagem };
        },
        aoComecar: p => {
          const g = gBau; if (!g) return;
          if (g.id && -p.dy > Math.abs(p.dx) * .45) {
            // vira um item de verdade, no tamanho da casa, embaixo do dedo
            g.tipo = 'tirar';
            const b = caixa(g.id);
            const w = telaParaMundo(p);
            const i = { id: g.id, x: w.x - (b.x + b.l / 2), y: w.y - (b.y + b.a / 2), k: 1, rot: 0, e: {}, t: null };   // (com estado e tomada, como os itens que já estão na casa)
            itens.push(i);
            camada.insertBefore(elItem(i), pipEl);
            i.el.classList.add('pegado');
            g.carta.classList.add('saiu');
            gesto = { tipo: 'item', i, pegaX: w.x - i.x, pegaY: w.y - i.y, ultimo: p };
            PC.som.pegar();
            autoPasseio();
          } else g.tipo = 'rolar';
        },
        aoMover: p => {
          const g = gBau; if (!g) return;
          if (g.tipo === 'rolar') { rolagem = g.r0; rolar(-p.dx); }
          else if (g.tipo === 'tirar' && gesto) { gesto.ultimo = p; seguirDedo(); }
        },
        aoSoltar: p => {
          const g = gBau; gBau = null;
          if (g && g.tipo === 'tirar' && gesto) {
            const gi = gesto; gesto = null; cancelAnimationFrame(autoRaf);
            soltarItem(gi.i, p.y > bauTopo());
            montarCartas();
          }
        },
        aoCancelar: () => {
          const g = gBau; gBau = null;
          if (g && g.tipo === 'tirar' && gesto) { const gi = gesto; gesto = null; cancelAnimationFrame(autoRaf); soltarItem(gi.i, true); }
        },
        aoTocar: () => {
          const g = gBau; gBau = null;
          if (g && g.carta) {
            U.animar(g.carta, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 320 });
            pipocaDiz(Maiuscula(C.ITENS[g.id].nome) + '!');
          }
        },
      }));

      // ------------------------------------------------------------ começo
      // o que é de apoiar e ficou flutuando (casas guardadas antes das coisas se apoiarem) assenta no tampo ou no chão
      let assentou = false;
      itens.forEach(i => {
        if (C.ITENS[i.id].tipo !== 'apoia' || i.sobre) return;
        const x0 = i.x, y0 = i.y;
        acomodar(i);
        if (Math.abs(i.y - y0) > 1 || Math.abs(i.x - x0) > 1) assentou = true;
      });
      if (assentou) redesenharItens();      // (na ordem certa: quem está em cima de um móvel, na frente dele)
      montarCartas();
      cam.x = camIni.x; cam.y = camIni.y;
      margens();
      desligar.push(PC.palco.aoMudar(margens));
      if (PC.debug) PC.debug.casaPronta = false;
      // ------------------------------------------------------------ o carro da família (vivo: sai e chega de viagem)
      // Tocar no carro: a Pipoca entra, ele buzina e sai pela rua; a viagem segue no mapa da cidade (telas/passeio.js).
      // Chegando de viagem (params.chegando), ele vem pela rua, para na vaga e a Pipoca desce do lado do lugar.
      // O desenho é o mesmo nos dois lugares (CASA.carro, virado para a esquerda); C.CARRO = { x, y, saida: -1 | 1 }.
      var carro = null, viajando = false;
      const CARRO_FORA = 3200;                 // de quanto longe ele vem (e até onde vai) pela rua
      function montarCarro() {
        if (!C.CARRO) return;
        const K = window.CASA, B = { x: -380, y: -470, l: 760, a: 490 };
        const el = U.el('div', { class: 'pc-casa-carro', teste: 'carro' });
        el.style.cssText = `left:${C.CARRO.x + B.x}px;top:${C.CARRO.y + B.y}px;width:${B.l}px;height:${B.a}px`;
        // cada peça é uma camada própria (div com o seu svg): andar, balançar e girar as rodas só movem camadas prontas
        const R = 76;
        el.innerHTML = `<div class="vira"><div class="lataria" style="left:0;top:0"><svg viewBox="${B.x} ${B.y} ${B.l} ${B.a}" width="${B.l}" height="${B.a}" xmlns="${NS}">${K.carro(true)}</svg></div>` +
          K.RODAS.map(x => `<div class="roda" style="left:${x - R - B.x}px;top:${K.RODA_Y - R - B.y}px"><svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" width="${2 * R}" height="${2 * R}" xmlns="${NS}">${K.roda()}</svg></div>`).join('') + '</div>';
        carro = { el, dx: 0, raf: 0, motor: null };
        fixosEl.appendChild(el);
      }
      /** Vira o carro para o lado em que ele vai andar (o desenho olha para a esquerda). */
      function virarCarro(dir) { carro.el.classList.toggle('direita', dir > 0); }
      /** Leva o carro de dx = de até dx = para (px do mundo, a partir da vaga) em ms; 'sai' acelera, 'chega' freia. */
      function andarCarro(de, para, ms, jeito) {
        return new Promise(ok => {
          cancelAnimationFrame(carro.raf);
          const t0 = performance.now(), dur = U.duracao(ms);
          carro.el.classList.remove('para'); carro.el.classList.add('anda');
          if (!carro.motor && PC.som.loop) { carro.motor = PC.som.loop('motor'); carro.motor.volume(.9); }
          const passo = t => {
            if (!vivo) return ok();
            const u = dur > 0 ? Math.min(1, (t - t0) / dur) : 1;
            const e = jeito === 'sai' ? u * u * u : 1 - Math.pow(1 - u, 3);
            carro.dx = de + (para - de) * e;
            carro.el.style.transform = `translate3d(${carro.dx.toFixed(1)}px, 0, 0)`;
            if (carro.motor) carro.motor.volume(jeito === 'sai' ? 1 - u * .8 : .3 + .7 * (1 - u));
            if (u < 1) { carro.raf = requestAnimationFrame(passo); return; }
            carro.el.classList.remove('anda');
            if (carro.motor) { carro.motor.parar(); carro.motor = null; }
            ok();
          };
          carro.raf = requestAnimationFrame(passo);
        });
      }
      /** Uma capa transparente por cima de tudo: durante a saída e a chegada, os toques não fazem nada. */
      function capaDeViagem() { const el = U.el('div', { class: 'pc-casa-capa' }); raiz.appendChild(el); return el; }
      function tocarCarro(w) {
        if (!carro || viajando) return false;
        const c = C.CARRO;
        if (Math.abs(w.x - (c.x + carro.dx)) > 350 || w.y < c.y - 420 || w.y > c.y + 30) return false;
        if (modo === 'falar') { PC.som.clique(); pipocaDiz('Carro!'); return true; }
        viajar();
        return true;
      }
      /** A Pipoca entra no carro e ele sai pela rua; depois, o mapa da cidade. */
      async function viajar(para) {
        if (viajando || !carro || !vivo) return;
        viajando = true;
        const capa = capaDeViagem();
        PC.arrastar.cancelarTodos();
        levantar();
        const c = C.CARRO, porta = { x: c.x - c.saida * 60, y: C.pisoDe('fora') };
        const espera = ms => new Promise(ok => timersAcao.push(setTimeout(ok, U.duracao(ms))));
        // a câmera vai até o carro
        deslizar(c.x - TELA.l / 2 / zoom + c.saida * -120, c.y + 80 - (bauTopo() - M.y) / zoom, 500);
        // longe do carro (ou dentro de casa), ela aparece correndo do lado dele
        if (Math.abs(pip.x - c.x) > 1300 || andarEm(pip.x, pip.y - 60) !== 'fora') {
          pipEl.classList.add('no-carro');
          await espera(420);
          pip.x = c.x - c.saida * 520; pip.y = C.pisoDe('fora'); posPipoca();
          pipEl.classList.remove('no-carro');
        }
        rig.pose('feliz');
        pipocaDiz(U.escolher(['Vamos passear!', 'Oba, vamos de carro!']));
        // pulinho em arco até a porta
        const x0 = pip.x, y0 = pip.y, t0 = performance.now(), ms = U.duracao(650) || 1;
        PC.som.pulo();
        await new Promise(ok => {
          const passo = t => {
            if (!vivo) return ok();
            const u = Math.min(1, (t - t0) / ms);
            pip.x = x0 + (porta.x - x0) * u; pip.y = y0 + (porta.y - y0) * u - Math.sin(Math.PI * u) * 160; posPipoca();
            if (u < 1) requestAnimationFrame(passo); else ok();
          };
          requestAnimationFrame(passo);
        });
        pipEl.classList.add('entra-carro', 'no-carro');
        await espera(300);
        PC.som.portaCarro();
        await espera(350);
        carro.el.classList.add('buzina'); PC.som.buzina();
        await espera(650);
        carro.el.classList.remove('buzina');
        virarCarro(c.saida);
        // a Pipoca fica guardada do lado do carro (se ela voltar sem viajar, desce ali)
        pip.x = c.x - c.saida * 560; pip.y = C.pisoDe('fora'); salvar();
        await andarCarro(0, c.saida * CARRO_FORA, 1900, 'sai');
        if (!vivo) return;
        capa.remove();
        PC.telas.ir('passeio', { de: C.id, para: typeof para === 'string' ? para : undefined });
      }
      /** Chegando de viagem: o carro vem pela rua, freia na vaga e a Pipoca desce. */
      async function chegarDeCarro() {
        viajando = true;
        const capa = capaDeViagem(), c = C.CARRO;
        const espera = ms => new Promise(ok => timersAcao.push(setTimeout(ok, U.duracao(ms))));
        pipEl.classList.add('no-carro');
        virarCarro(-c.saida);
        carro.dx = c.saida * CARRO_FORA; carro.el.style.transform = `translate3d(${carro.dx}px, 0, 0)`;
        await espera(350);
        await andarCarro(c.saida * CARRO_FORA, 0, 2100, 'chega');
        if (!vivo) return;
        carro.el.style.transform = '';
        carro.el.classList.add('para');
        await espera(450);
        PC.som.portaCarro();
        await espera(250);
        pipEl.classList.remove('entra-carro'); pipEl.classList.add('sai-carro');
        pipEl.classList.remove('no-carro');
        rig.pose('acena'); rig.pular(26); PC.som.pulo();
        await espera(250);
        pipEl.classList.remove('sai-carro');
        capa.remove();
        viajando = false;
        salvar();
        if (aula && aula.chegou()) return;                     // (o dia de aula recebe a Pipoca do jeito dele)
        pipocaDiz(C.chegada).then(() => { if (vivo && !pip.em) rig.pose('normal'); });
      }
      montarCarro();
      if (CHEGANDO && carro) chegarDeCarro();

      /* O que o dia de aula (js/escola/aula.js) pode fazer na tela: a câmera, os itens, a Pipoca, a turma. */
      function apiDaAula() {
        const itemDe = id => itens.find(o => o.id === id) || null;
        return {
          C, raiz, fx: fxEl, camada, janela,
          vivo: () => vivo,
          /** ponto do mundo -> ponto da tela (px virtuais do palco), e o contrário */
          naTela: (x, y) => ({ x: (x - cam.x) * zoom, y: (y - cam.y) * zoom }),
          paraMundo: p => telaParaMundo(p),
          zoom: () => zoom,
          /** a câmera vai mostrar o ponto (x, y) do mundo no meio da tela */
          focar(x, y, ms = 800) { deslizar(x - TELA.l / 2 / zoom, y - (bauTopo() - M.y) / 2 / zoom, ms); },
          /** a câmera acompanha (x, y) sem animar (a fila andando) */
          seguir(x, y) { cancelAnimationFrame(glide); moverCam(x - TELA.l / 2 / zoom, y - (bauTopo() - M.y) / 2 / zoom); },
          item: itemDe,
          /** a caixa de um desenho qualquer (texto SVG): { x, y, l, a } */
          medirArte: arte => caixaArte(arte),
          /** de noite? (com v: vira noite ou dia, devagar) */
          noite(v) { if (v !== undefined && !!v !== noite) mudarNoite(!!v); return noite; },
          /** o baú: abre (na aba dada) e refaz as cartinhas */
          bau: { abrir(qual) { if (!C.BAU) return; if (qual) { aba = qual; rolagem = 0; } if (!bauAberto) { bauAberto = true; posBau(); moverCam(cam.x, cam.y); } montarCartas(); }, atualizar: () => montarCartas() },
          /** a caixa do item no mundo: { x0, y0, x1, y1 } */
          caixa(id) { const i = itemDe(id); if (!i) return null; const b = caixaDe(i); return { x0: i.x + b.x, y0: i.y + b.y, x1: i.x + b.x + b.l, y1: i.y + b.y + b.a }; },
          ctx(id) { const i = itemDe(id); return i ? contexto(i) : null; },
          brincar(id) { const i = itemDe(id); if (!i) return false; brincarCom(i); return true; },
          redesenhar(id) { const i = itemDe(id); if (i) redesenharItem(i); },
          /** as coisas voltam para o lugar de fábrica (o dia de aula conta com as cadeirinhas e os banquinhos no lugar) */
          voltarAoLugar(ids) {
            const ini = C.inicial();
            ids.forEach(id => {
              const i = itemDe(id), f = ini.find(o => o.id === id);
              if (!i || !f) return;
              if (i.fis) { i.fis.vivo = false; i.fis = null; }
              if (i.queda) { i.queda.vivo = false; i.queda = null; }
              delete i.e.dentro;
              i.x = f.x; i.y = f.y; i.sobre = null;
              acomodar(i);
            });
            redesenharItens();
            salvar();
          },
          /** a Pipoca */
          pipoca: {
            el: pipEl, rig,
            pos: () => ({ x: pip.x, y: pip.y }),
            /** o item onde ela está (a cama...), ou null */
            emId: () => (pip.em ? pip.em.i.id : null),
            /** dorme (ou acorda) no lugar onde está */
            dormir: v => dormirNoLugar(!!v),
            mover(x, y = pip.y) { pip.x = x; pip.y = y; posPipoca(); },
            diz: texto => pipocaDiz(texto),
            /** de pé e livre (sai do móvel, solta o que tem na mão) */
            livre() { if (pip.em) levantar(); if (pip.mao) largarDaMao(); },
            /** ocupa o lugar k do item id (a pia: ela fica na frente da torneira), como se tivesse sido solta ali */
            ocupar(id, k = 0) { const i = itemDe(id), l = i && lugaresDe(i)[k]; if (!l) return false; levantar(); const w = lugarNoMundo(i, l); pip.x = w.x; pip.y = w.y; posPipoca(); ocupar(i, k, true); return true; },
            /** sai do lugar e fica de pé no chão, onde está */
            levantar() { if (!pip.em) return; levantar(); pip.y = C.pisoDe(andarEm(pip.x, pip.y - 60)); posPipoca(); rig.pose('normal'); },
            emCena: () => !!pip.cena,
            /** come a parte `parte` (a comida da lancheira) do item id, como se a criança desse para ela */
            comer(id, parte = 'comida') {
              const i = itemDe(id), a = i && acaoDe(id), def = a && a.solta && a.solta[parte];
              if (!def || i.e.solta) return false;
              const g = { i, parte };
              pegarSolta(g);
              const c = centroPipoca(); porSolta(g.el, c.x, c.y - 60);
              comer(i, g.el, def);
              return true;
            },
          },
          visitas: () => visitas,
          /** uma cena com a Pipoca (como se a parte `parte` do item `id` fosse dada a ela): a parte sai de (x, y) */
          cena(id, parte, x, y) {
            const i = itemDe(id);
            if (!i || pip.cena || i.e.solta) return null;
            const g = { i, parte };
            pegarSolta(g);
            porSolta(g.el, x, y);
            return { cena: cenaPipoca(i, g.el), ctx: contexto(i), el: g.el };
          },
          salvar,
          /** a Pipoca entra no carro e vai embora (o mapa da cidade) */
          viajar,
          capa: () => capaDeViagem(),
          depois(ms, fn) { const t = setTimeout(() => { if (vivo) fn(); }, U.duracao(ms)); timersAcao.push(t); return t; },
        };
      }

      // ------------------------------------------------------------ visitas (personagens vivos que passam um tempo na casa)
      if (PC.visitas) {
        visitas = PC.visitas.criar({
          camada,
          itens: () => itens,
          pipoca: () => ({ x: pip.x, y: pip.y, em: pip.em ? pip.em.i : null }),
          andarEm, pisoDe,
          zona: C.zonaVisita,                // até onde um visitante anda (sem atravessar parede nem cair da escada)
          lugares: i => lugaresDe(i).map((l, k) => Object.assign({ k, pose: l.pose }, lugarNoMundo(i, l))),
          paraMundo: p => ({ x: cam.x + p.x / zoom, y: cam.y + p.y / zoom }),
          vista: () => ({ x0: cam.x - 300, x1: cam.x + TELA.l / zoom + 300, y0: cam.y - 300, y1: cam.y + TELA.a / zoom + 300 }),
          ocupado: (i, k) => !!(pip.em && pip.em.i === i && pip.em.k === k),
          aoTocar: (nome, p) => !!(aula && aula.tocou({ visita: nome, ponto: p ? telaParaMundo(p) : null })),
          podeArrastar: () => !(aula && aula.travado()),
        });
        // quem mora no lugar já está lá (a Capi na escola); na casa, por enquanto, a Capi vem sempre de visita (teste)
        (C.GENTE || []).forEach(g => visitas.chegar(g.quem, g.x, g.y));
        if (EH_CASA && PC.visitas.teste) visitas.chegar('capi', 1100, C.BAIXO.piso);
      }
      // ------------------------------------------------------------ o dia de aula (a escola tem; js/escola/aula.js)
      if (C.aula && PC.aula) aula = PC.aula.criar(apiDaAula(), { chegando: CHEGANDO, params: params || {} });
      if (EH_CASA && PC.historia) historia = PC.historia.naCasa(apiDaAula(), { chegando: CHEGANDO });
      pedacosPerto().then(() => { if (vivo) setTimeout(carregarRestante, U.duracao(400)); });
      const boasVindas = setTimeout(() => {
        if (!vivo) return;
        if (CHEGANDO) return;                 // (chegando de carro, quem fala é a chegada)
        if (aula && aula.conduz()) return;    // (no dia de aula, quem fala é a aula)
        if (historia && historia.falou()) return;   // (a história começou agora: quem fala é ela)
        pipocaDiz(guardado ? C.falas.voltou : C.falas.primeira)
          .then(() => { if (vivo && !pip.em) rig.pose('normal'); });   // (num móvel, a pose é a do lugar)
        primeiraFala = false;
      }, U.duracao(500));

      // ------------------------------------------------------------ testes (só no navegador)
      if (!PC.modoApp && PC.debug) {
        PC.debug.casa = {
          lugar: C.id,
          /** a história (js/historia.js): o estado e as caixas na casa; e a Pipoca posta num lugar (a cama: ocupar('cama')) */
          historia: () => (historia ? historia.estado() : null),
          ocupar: (id, k = 0) => apiDaAula().pipoca.ocupar(id, k),
          /** põe a Pipoca num ponto do mundo (para testar o que depende de ela estar perto de uma coisa) e diz onde um item está */
          pipocaEm: (x, y) => { pip.x = x; if (y != null) pip.y = y; posPipoca(); return [pip.x, pip.y]; },
          ondeEsta: id => { const i = itens.find(o => o.id === id); return i ? [i.x, i.y] : null; },
          /** esconde (ou mostra) os visitantes: para as tiras de quadros não terem a Capi na frente */
          esconderVisitas: (v = true) => { document.querySelectorAll('.pc-visita').forEach(el => { el.style.visibility = v ? 'hidden' : ''; }); return true; },
          /** centra a câmera no item (o chão dele um pouco abaixo do meio da tela), sem animar */
          focar: (id, z) => { const i = itens.find(o => o.id === id); if (!i) return false; if (z) zoomEm(z, meioDaTela()); const b = caixaDe(i); moverCam(i.x + (b.x + b.l / 2) * 1 - TELA.l / 2 / zoom, i.y + b.y + b.a / 2 - (bauTopo() - M.y) / 2 / zoom); return true; },
          /** a caixa do item na TELA (px do palco), com folga: [x, y, larg, alt] (para o recorte das tiras de quadros) */
          caixaNaTela: (id, folga = 120) => { const i = itens.find(o => o.id === id); if (!i || !i.el) return null; const r = i.el.getBoundingClientRect(); return [Math.max(0, r.left - folga), Math.max(0, r.top - folga), r.width + 2 * folga, r.height + 2 * folga].map(Math.round); },
          viajar: () => { viajar(); return true; },
          carro: () => (carro ? { dx: Math.round(carro.dx), viajando, anda: carro.el.classList.contains('anda') } : null),
          visitas: () => (visitas ? visitas.estado() : []),
          vontade: (nome, qual) => !!(visitas && visitas.vontade(nome, qual)),
          reagir: nome => !!(visitas && visitas.reagir(nome)),
          dormirVisitas: sim => (visitas ? visitas.dormirTodos(sim) : 0),
          estado: () => ({ cam: { x: Math.round(cam.x), y: Math.round(cam.y) }, aba, bau: bauAberto, modo, sons: Array.from(sonsVivos.values()).map(v => v.nome),
            itens: itens.map(i => ({ id: i.id, x: Math.round(i.x), y: Math.round(i.y), e: i.e, t: i.t, sobre: i.sobre ? i.sobre.id : null })), pipoca: { x: Math.round(pip.x), y: Math.round(pip.y), em: pip.em ? { id: pip.em.i.id, k: pip.em.k } : null, dorme: !!pip.dorme, molhada: !!pip.molhada, mao: !!pip.mao } }),
          fixo: id => { const t = tocaveis.find(o => o.id === id); if (!t) return false; const a = t.area(); return tocarFixo({ x: (a[0] + a[2]) / 2, y: (a[1] + a[3]) / 2 }); },
          /** o boneco da Pipoca (para os testes olharem a pose e as mãos) */
          rig: () => rig,
          /** leva a parte solta de um item (a toalha) até (x, y) do mundo e larga lá */
          solta: (id, nome, x, y) => { const i = itens.find(o => o.id === id); if (!i || i.e.solta || !i.el.querySelector(`[data-solta="${nome}"]`)) return false; const g = { tipo: 'solta', i, parte: nome, ultimo: { x: (x - cam.x) * zoom, y: (y - cam.y) * zoom } }; pegarSolta(g); porSolta(g.el, x, y); largarSolta(g); return true; },
          /** a Pipoca vai para (x, y) do mundo e é solta ali (senta ou deita se houver um lugar perto) */
          pipoca: (x, y) => { levantar(); pip.x = x; pip.y = y; posPipoca(); soltarPipoca(); return pip.em ? pip.em.i.id : null; },
          /** como o dedo soltando o item em (x, y): a Pipoca pega se for de segurar, senão o item pousa */
          largar: (id, x, y) => { const i = itens.find(o => o.id === id); if (!i) return false; i.x0 = i.x; i.y0 = i.y; i.sobre0 = i.sobre; i.sobre = null; i.x = x; i.y = y; posicionar(i); soltarItem(i, false); return !!pip.mao; },
          /** põe um item da casa (do catálogo) em (x, y) do mundo, já acomodado */
          /** joga um item com física (a bola) de (x, y) com a velocidade dada (px do mundo por segundo) */
          jogar: (id, x, y, vx, vy) => { const i = itens.find(o => o.id === id); if (!i) return false; i.x = x; i.y = y; posicionar(i); lancar(i, vx, vy); return true; },
          voando: id => { const i = itens.find(o => o.id === id); return !!(i && i.fis); },
          por: (id, x, y) => { const i = { id, x, y, k: 1, rot: 0, e: {}, t: null }; itens.push(i); camada.insertBefore(elItem(i), pipEl); acomodar(i); posicionar(i); if (acaoDe(id) && acaoDe(id).eletrico) desenharFio(i); montarCartas(); return true; },
          plugue: id => { const i = itens.find(o => o.id === id); return i && i.plugEl ? (() => { const b = posPlugue(i); return { x: Math.round((b.x - cam.x) * zoom), y: Math.round((b.y - cam.y) * zoom) }; })() : null; },
          tomada: k => ({ x: Math.round((C.TOMADAS[k].x - cam.x) * zoom), y: Math.round((C.TOMADAS[k].y - cam.y) * zoom) }),
          /** toca num item como no modo brincar (testes) */
          brincar: id => { const i = itens.find(o => o.id === id); if (!i) return false; brincarCom(i); return true; },
          /** liga o plugue do item na tomada k (testes) */
          ligar: (id, k) => { const i = itens.find(o => o.id === id); if (!i) return false; i.t = k; redesenharItem(i); desenharFio(i); return true; },
          /** pega o item e solta em (x, y), como o dedo faria (testes) */
          soltar: (id, x, y) => { const i = itens.find(o => o.id === id); if (!i) return false; if (i.queda) { i.queda.vivo = false; i.queda = null; } i.sobre = null; const x0 = i.x, y0 = i.y; i.x = x; i.y = y; posicionar(i); moverJunto(i, x - x0, y - y0); pousar(i); return true; },
          /** guarda o item no baú (testes) */
          guardar: id => { const i = itens.find(o => o.id === id); if (!i) return false; soltarItem(i, true); return true; },
          /** luz (testes): estado, noite(sim), janela(cômodo, k), interruptor(cômodo) */
          luz: () => ({ noite, noiteK, fechadas, acesas }),
          noite: v => { mudarNoite(!!v); return true; },
          janela: (nm, k) => { const j = luzDe(nm).janelas[k]; return tocarFixo({ x: j.x + j.w / 2, y: j.y + j.h / 2 }); },
          interruptor: nm => tocarFixo(luzDe(nm).interruptor),
          foto: () => !!foto,
          camera: (x, y) => moverCam(x, y),
          /** posição na TELA (px virtuais) de um ponto do mundo */
          naTela: (x, y) => ({ x: Math.round((x - cam.x) * zoom), y: Math.round((y - cam.y) * zoom) }),
          zoom: z => { if (z != null) { zoomEm(z, meioDaTela()); mostrarZoom(); } return zoom; },
          /** o dia de aula (testes): o estado e os atalhos dele (aula.js) */
          aula: () => (aula ? aula.teste : null),
        };
      }

      return {
        destruir() {
          if (!vivo) return;
          vivo = false;
          clearInterval(relogioTV); clearTimeout(timerCara); clearInterval(timerPinga);
          clearTimeout(boasVindas); clearTimeout(timerArrumar);
          cancelAnimationFrame(inercia); cancelAnimationFrame(glide); cancelAnimationFrame(autoRaf);
          if (timerSalvar) { clearTimeout(timerSalvar); timerSalvar = 0; PC.dados.extra(C.chave, paraGuardar()); }
          timersAcao.forEach(clearTimeout);
          pararSons();
          if (carro) { cancelAnimationFrame(carro.raf); if (carro.motor) carro.motor.parar(); }
          rig.destruir();
          foto = null;
          clearTimeout(timerPedacos);
          Object.keys(pedacos).forEach(soltarPedaco);
          desligar.forEach(f => { try { f(); } catch (e) { console.error(e); } });
          if (aula) { try { aula.destruir(); } catch (e) { console.error(e); } }
          if (historia) { try { historia.destruir(); } catch (e) { console.error(e); } }
          if (visitas) visitas.destruir();
          if (PC.debug && PC.debug.casa) delete PC.debug.casa;
        },
      };
    },
  });
})();
