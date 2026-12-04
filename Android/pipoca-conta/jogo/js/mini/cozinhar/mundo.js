/* Mundo da Pipoca — minijogo de COZINHAR: o MUNDO (COZINHAR.md, seções 4, 5 e 14): a física das panelas e da comida,
   vista de cima, e o calor. Não desenha nem toca nada: a tela (tela.js) lê o estado e ouve os acontecimentos (aoEvento).
   A cozinha tem TRÊS TELAS (as posições estão em PC.cozinhar.TELAS, arte-telas.js) e o mundo é um só: o fogo continua
   enquanto a criança está no preparo. Cada pedaço sabe em que tela está (p.tela: 'preparo' | 'fogao'; o prato, que é do
   fogão, aparece também na mesa).

   PC.cozinhar.mundo.criar(aoEvento) -> m
     m.pecas         a comida: { ing, forma ('inteiro' | 'pedaco' | 'mexido' | 'bolo'), tela, x, y, vx, vy, a (giro), z (altura),
                     giro (a cambalhota no ar), lado (o de cima: 0 | 1), ck: [estado do lado 0, do lado 1] (0 cru … 4 queimado,
                     contínuo), em, pega, sal, pimenta, fatias }
                     em = onde está: no PREPARO 'tabua' | 'bandeja' | 'bancada'; no FOGÃO a panela (o objeto) | 'prato' |
                     'tabuinha' | 'forno' | 'bancada'; null = no ar
     m.panelas       [frigideira, panela] (no fogão): { id, x, y, tx, ty, R (fundo), Rext, boca (-1 = fora do fogo), temp (0 a 1),
                     oleo (0 a 1), agua (0 a 1), tampa, pega, alto, inclina }
     m.fogo          [nível da boca 0, nível da boca 1]: 0 apagado, 1 baixo, 2 alto
     m.tabua         (preparo) a tábua grande: { x, y, tx, ty, pega }; parada por cima da bandeja, despeja as fatias nela
     m.grupos()      o que está na BANDEJA, junto por tipo: [{ chave, ing, forma, pecas }] = as vagas da gaveta de tábua do fogão
     m.pegarGrupo(k, x, y) -> m.tabuinha   (fogão) a tabuinha com esse grupo: { x, y, tx, ty, pega }; parada por cima de uma
                     panela ou do forno, despeja; solta fora, volta para a gaveta (o que sobrou volta para a bandeja)
     m.forno         { aceso, temp }; o que está lá dentro (em 'forno') assa por igual; m.tirarDoForno() manda para o prato
     m.liqui         o liquidificador: { ings, batendo (segundos que faltam) }; m.baterLiqui() -> m.copo = { cor, ings }
     m.tigela        a tigela: { ings }; m.baterTigela() faz a massa (precisa de ovo), que vai para a bandeja
     m.prato         o prato de servir: { x, y, R }
     m.passo(dt)     anda dt segundos
     m.novaPeca(ing, forma, x, y, extra), m.tirar(peca), m.cortar(peca), m.quebrarOvo(peca, panela), m.despejar(peca, panela)
     m.mexer(x, y, raio, vx, vy)   a colher passou por ali: empurra a comida (e mexe o ovo ainda mole)
     m.virar(x, y, raio)           a espátula passou por baixo: vira o que está ali
     m.chiado(), m.passandoDoPonto()   quanto está fritando (0 a 1); tem coisa tostando ou queimando no fogo?
   Acontecimentos (aoEvento(tipo, dados)): 'ponto', 'queimou', 'estourou', 'pulo', 'pouso', 'lixo', 'guardou', 'serviu',
   'encaixou' (a panela numa boca), 'cortou', 'ovo', 'despejou', 'mexido', 'derreteu', 'naBandeja', 'voltou' (a tabuinha),
   'noForno', 'saiuDoForno', 'noLiqui', 'batendo', 'suco', 'naTigela', 'massa', 'semOvo'.
   Medidas em px da tela (1600 × 900) e segundos. Sem sorteio escondido: m.sorteio() é repetível nos testes. */
(function () {
  'use strict';
  const PC = window.PC, COZ = PC.cozinhar, K = COZ.TELAS, LP = K.preparo, LF = K.fogao;
  /** os lugares do fogão e do preparo que o mundo usa */
  const L = { bocas: LF.bocas, prato: LF.prato, tabua: LP.tabua, gaveta: LP.gaveta };
  const hip = Math.hypot, lim = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------------------------------------------------------- números do jogo (COZINHAR.md, seção 5)
  /** segundos em cada estado, no fogo alto: cru, selando, no ponto, tostado (depois, queimado) */
  const DUR = [3, 5, 8, 10];
  const TEMP_DO_FOGO = [0, .55, 1];
  /** o atrito de cada classe com o fundo da panela (px/s²): quanto maior, mais a comida vai junto com a panela */
  const ATRITO = { leve: 430, pesado: 700, ovo: 520, grao: 330, derrete: 620, massa: 680 };
  /** quanto quica na parede da panela */
  const QUIQUE = { leve: .3, pesado: .15, ovo: .1, grao: .55, derrete: .1, massa: .1 };
  /* O TRANCO que faz a comida pular: a frigideira vai para um lado e volta de repente (o gesto de quem vira a panqueca).
     Mede-se pela velocidade dela: há TRANCO_JANELA segundos ia para um lado e agora volta, as duas vezes a mais de
     TRANCO_VEL. (Só a aceleração não serve: começar a andar depressa, ou parar de repente ao chegar no prato, também
     acelera muito, e a comida não pode voar toda vez que a criança leva a frigideira com pressa.) */
  const TRANCO_VEL = 460, TRANCO_JANELA = .2;
  const GRAVIDADE = 1500;
  const AREA = { x0: 30, y0: 128, x1: 1570, y1: 722 };          // onde as coisas podem pousar (bancada e fogão)
  /** o tampo da tábua onde a comida fica, em volta do meio dela: a tábua INTEIRA. (Antes o lado direito ficava de fora, para a faca
   *  descansar ali; a faca saiu de cima da tábua, mas a fatia que caía nesse lado continuava contando como "na bancada":
   *  parecia estar na tábua, mas não ia junto com ela e ficava para trás.) */
  const KT = LP.tabua.k || 1, TAMPO = { x0: -132 * KT, y0: -104 * KT, x1: 132 * KT, y1: 104 * KT };
  /** a bandeja do preparo (o que está nela aparece na gaveta de tábua do fogão) e a janela do forno */
  const BANDEJA = { x0: LP.bandeja.x - LP.bandeja.l / 2 + 30, y0: LP.bandeja.y - LP.bandeja.a / 2 + 30, x1: LP.bandeja.x + LP.bandeja.l / 2 - 30, y1: LP.bandeja.y + LP.bandeja.a / 2 - 30 };
  const FORNO = { x0: LF.forno.x - 132, y0: LF.forno.y - 200, x1: LF.forno.x + 132, y1: LF.forno.y };
  const KL = LP.liquidificador.k || 1;      // o tamanho do liquidificador
  const VAGAS = 8;                          // quantas vagas tem a gaveta de tábua
  /** a cor que cada ingrediente dá ao suco do liquidificador */
  const COR_DE = { tomate: [240, 80, 60], cebola: [239, 230, 216], cenoura: [255, 138, 43], batata: [242, 222, 158], banana: [255, 228, 138], pao: [227, 183, 124],
    queijo: [255, 217, 74], milho: [255, 210, 63], bife: [181, 85, 63], ovo: [255, 226, 122], panqueca: [255, 233, 168], manteiga: [255, 226, 122] };
  /** a que distância do meio do prato (ou da panela) uma panela (ou a tábua) começa a despejar, e depois de quanto tempo parada */
  const PERTO_DE_SERVIR = 150, ESPERA_DE_SERVIR = .3;
  /** só despeja quem está quase parado (px/s): passar por cima da panela a caminho de outra não derrama nada */
  const PARADO = 150;
  /** em quantas fatias cada ingrediente inteiro se corta */
  const FATIAS = { tomate: 4, cebola: 4, cenoura: 6, batata: 5, banana: 6, pao: 5, queijo: 4, bife: 4 };      // (o bife corta-se em tiras)
  const PALITOS = 8;                        // em quantos palitos o cortador transforma uma batata inteira
  /** quantos lados cozinham separados (virar mostra o outro): os fininhos e os que derretem cozinham inteiros */
  const UM_LADO = { ovo: 1, milho: 1, manteiga: 1, queijo: 1 };
  const VELOCIDADE = { queijo: 1.2, milho: 1 };
  const DERRETE_EM = 3.2;                   // segundos para o cubinho de manteiga derreter no fogo alto

  function criar(aoEvento) {
    const avisa = aoEvento || (() => {});
    let semente = 12345, proxId = 1;
    const PRATO = { x: L.prato.x, y: L.prato.y, R: 74 };
    const tabua = { x: L.tabua.x, y: L.tabua.y, vx: 0, vy: 0, tx: L.tabua.x, ty: L.tabua.y, pega: false, alto: 0, sobre: 0, inclina: 0, proxServe: 0 };
    const m = { t: 0, fogo: [0, 0], pecas: [], panelas: [], tabua, prato: PRATO, area: AREA, DUR,
      tabuinha: null, forno: { aceso: false, temp: 0 }, liqui: { ings: [], formas: [], estados: [], batendo: 0 }, tigela: { ings: [], formas: [], estados: [] }, copo: null };
    m.sorteio = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };

    const nova = (id, boca, R, Rext) => ({ id, x: L.bocas[boca].x, y: L.bocas[boca].y, vx: 0, vy: 0, tx: L.bocas[boca].x, ty: L.bocas[boca].y, ax: 0, ay: 0,
      R, Rext, boca, casa: boca, temp: 0, oleo: 0, agua: 0, tampa: false, pega: false, alto: 0, inclina: 0, sobrePrato: 0, proxServe: 0, hist: [], tranco: 0, proxTranco: 0 });
    const frig = nova('frig', 0, COZ.FRIG_FUNDO, 150), panela = nova('panela', 1, COZ.PANELA_FUNDO, 135);
    m.panelas.push(frig, panela);
    m.frig = frig; m.panela = panela;

    // ---------------------------------------------------------------- a comida
    const defDe = ing => COZ.ING[ing];
    /** o raio de um pedaço agora (a pipoca estourada e o que derreteu ficam maiores; o inteiro é maior que a fatia) */
    function raioDe(p) {
      const d = defDe(p.ing), e = p.ck[0];
      if (p.forma === 'inteiro') return d.raioInteiro || 44;
      if (p.ing === 'milho') return e >= 2 ? 24 : 13;
      if (p.ing === 'manteiga') return 24 * (p.escala || 1);
      if (p.forma === 'mexido') return 52;
      if (p.forma === 'tira') return 30;
      if (p.forma === 'palito') return 24;
      return d.raio * (p.ing === 'bife' ? p.escala || 1 : 1);      // (o bife de que já se tiraram tiras é menor)
    }
    function novaPeca(ing, forma, x, y, extra) {
      const d = defDe(ing);
      if (!d) return null;
      const p = Object.assign({ id: proxId++, ing, forma, x, y, vx: 0, vy: 0, a: (m.sorteio() - .5) * .8, w: 0, z: 0, vz: 0, giro: 0, lado: 0, ck: [0, 0],
        classe: d.classe, em: 'bancada', tela: 'preparo', pega: false, tx: x, ty: y, sal: 0, pimenta: 0, fatias: FATIAS[ing] || 0, fator: .8 + m.sorteio() * .45,
        lados: UM_LADO[ing] ? 1 : 2, vel: VELOCIDADE[ing] || 1, marcou: [false, false], treme: 0 }, extra || {});
      p.r = raioDe(p);
      m.pecas.push(p);
      return p;
    }
    function tirar(p) { const k = m.pecas.indexOf(p); if (k >= 0) m.pecas.splice(k, 1); }
    /** o estado inteiro (0 a 4) do lado s */
    const estado = (p, s) => Math.min(4, Math.floor(p.ck[s]));
    const grudada = (p, pan) => pan.id === 'frig' && ((p.ck[1 - p.lado] >= 4 && p.lados === 2) || (p.lados === 1 && p.ck[0] >= 4) ||
      ((p.classe === 'pesado' || (p.classe === 'massa' && p.ck[0] < 1)) && pan.oleo < .2 && pan.temp > .3) || (p.classe === 'massa' && p.ck[1 - p.lado] < .9) ||
      (p.ing === 'ovo' && p.forma === 'pedaco' && p.ck[0] < 1));

    const dentro = (R, x, y, folga = 0) => x > R.x0 - folga && x < R.x1 + folga && y > R.y0 - folga && y < R.y1 + folga;
    /** onde um ponto cai, na tela dada. No fogão: a panela (se couber e sem tampa), o prato, a lixeira, o forno, a gaveta
     *  de tábua ('devolve': volta para a bandeja) ou a bancada. No preparo: a lixeira, a geladeira, o liquidificador, a
     *  tigela, a bandeja, a tábua ou a bancada. */
    function ondeCai(x, y, r, tela) {
      if (tela === 'fogao') {
        for (const pan of m.panelas) { if (hip(x - pan.x, y - pan.y) < pan.R - Math.min(r * .4, 14)) return pan.tampa ? 'tampa' : pan; }
        if (hip(x - PRATO.x, y - PRATO.y) < PRATO.R + 14) return 'prato';
        if (hip(x - LF.lixeira.x, y - LF.lixeira.y) < 94) return 'lixo';
        if (dentro(FORNO, x, y)) return 'forno';
        if (y > LF.gaveta.y + 20 && x > LF.gaveta.x) return 'devolve';
        return 'bancada';
      }
      if (hip(x - LP.lixeira.x, y - LP.lixeira.y) < 94) return 'lixo';
      if (y > LP.gaveta.y + 20 && x > LP.gaveta.x) return 'geladeira';
      if (hip(x - LP.liquidificador.x, y - (LP.liquidificador.y - 165 * KL)) < 104 * KL) return 'liqui';
      if (hip(x - LP.tigela.x, y - LP.tigela.y) < 84) return 'tigela';
      if (dentro(BANDEJA, x, y, 44)) return 'bandeja';
      if (x > tabua.x + TAMPO.x0 - 16 && x < tabua.x + TAMPO.x1 + 16 && y > tabua.y + TAMPO.y0 - 16 && y < tabua.y + TAMPO.y1 + 16) return 'tabua';
      return 'bancada';
    }

    // ---------------------------------------------------------------- as panelas
    function passoPanela(pan, dt) {
      // solta: perto de uma boca livre, encaixa nela; longe, fica onde foi deixada (dentro da área)
      const noPrato = hip(pan.tx - PRATO.x, pan.ty - PRATO.y) < PERTO_DE_SERVIR;
      /* Levada para o canto da LIXEIRA com alguma coisa dentro (comida, água ou óleo), a panela encosta ao lado dela,
         inclina e ESVAZIA: a comida pula para o lixo, um pedaço de cada vez, e a água e o óleo escorrem. */
      const LX = LF.lixeira, cheia = m.pecas.some(q => q.em === pan) || pan.agua > .04 || pan.oleo > .04;
      const zonaLixo = hip(pan.tx - LX.x, pan.ty - LX.y) < 270;
      if (!pan.pega && ((noPrato && !m.pecas.some(q => q.em === pan)) || (zonaLixo && !cheia))) {       // solta em cima do prato e já vazia: volta para a boca dela
        const livre = m.panelas.some(o => o !== pan && o.boca === pan.casa) ? 1 - pan.casa : pan.casa;
        pan.tx = L.bocas[livre].x; pan.ty = L.bocas[livre].y;
      }
      if (!pan.pega) {
        let boca = -1;
        L.bocas.forEach((b, k) => { if (hip(pan.tx - b.x, pan.ty - b.y) < 80 && !m.panelas.some(o => o !== pan && o.boca === k)) boca = k; });
        if (boca >= 0) { pan.tx = L.bocas[boca].x; pan.ty = L.bocas[boca].y; }
        const encaixada = boca >= 0 && hip(pan.x - pan.tx, pan.y - pan.ty) < 10;
        if (encaixada && pan.boca !== boca) avisa('encaixou', { pan, boca });
        pan.boca = encaixada ? boca : -1;
      } else pan.boca = -1;
      pan.tx = lim(pan.tx, AREA.x0 + pan.Rext * .6, AREA.x1 - pan.Rext * .6); pan.ty = lim(pan.ty, AREA.y0 + pan.Rext * .7, AREA.y1 - pan.Rext * .6);
      // segue o alvo com peso (mola): atrasa um pouco e passa de leve do ponto
      const noLixo = zonaLixo && cheia && hip(pan.tx - LX.x, pan.ty - LX.y) < 270, gx = noLixo ? LX.x + 158 : pan.tx, gy = noLixo ? LX.y - 150 : pan.ty;
      pan.ax = (gx - pan.x) * 200 - pan.vx * 24; pan.ay = (gy - pan.y) * 200 - pan.vy * 24;
      pan.vx += pan.ax * dt; pan.vy += pan.ay * dt; pan.x += pan.vx * dt; pan.y += pan.vy * dt;
      pan.alto += ((pan.boca >= 0 ? 0 : pan.pega ? 1 : .35) - pan.alto) * Math.min(1, dt * 10);
      // o calor: esquenta em cima da boca acesa (depressa no fogo alto), esfria fora dela
      const alvo = pan.boca >= 0 ? TEMP_DO_FOGO[m.fogo[pan.boca]] : 0;
      const tau = alvo > pan.temp ? (alvo > .9 ? 1.2 : 2.4) : 4.5;
      pan.temp += (alvo - pan.temp) * (1 - Math.exp(-dt / tau));
      // o tranco (ver TRANCO_VEL): compara a velocidade de agora com a de TRANCO_JANELA atrás
      pan.hist.push([m.t, pan.vx, pan.vy]);
      while (pan.hist.length > 2 && m.t - pan.hist[1][0] > TRANCO_JANELA) pan.hist.shift();
      const [, ox, oy] = pan.hist[0], vAgora = hip(pan.vx, pan.vy), vAntes = hip(ox, oy);
      pan.tranco = 0;
      if (m.t > pan.proxTranco && vAgora > TRANCO_VEL && vAntes > TRANCO_VEL && pan.vx * ox + pan.vy * oy < -.3 * vAgora * vAntes) { pan.tranco = Math.min(1, (vAgora + vAntes) / 2400); pan.proxTranco = m.t + .45; }
      // servir: em cima do prato (na mão ou solta lá), inclina e a comida escorrega para ele, um pedaço de cada vez
      pan.sobrePrato = hip(pan.x - PRATO.x, pan.y - PRATO.y) < PERTO_DE_SERVIR && hip(pan.vx, pan.vy) < PARADO ? pan.sobrePrato + dt : 0;
      pan.sobreLixo = noLixo && hip(pan.x - gx, pan.y - gy) < 26 && hip(pan.vx, pan.vy) < PARADO ? (pan.sobreLixo || 0) + dt : 0;
      pan.inclina += ((pan.sobrePrato > ESPERA_DE_SERVIR * .6 || pan.sobreLixo > ESPERA_DE_SERVIR * .6 ? 1 : 0) - pan.inclina) * Math.min(1, dt * 8);
      if (pan.sobreLixo > ESPERA_DE_SERVIR) {
        if (pan.agua > 0 || pan.oleo > 0) { pan.agua -= dt * 1.1; pan.oleo -= dt * 1.1; if (pan.agua < .06) pan.agua = 0; if (pan.oleo < .06) pan.oleo = 0; avisa('escorre', { pan }); }
        const p = m.t > pan.proxServe && m.pecas.find(q => q.em === pan && q.z <= 0 && !q.pega);
        if (p) {
          pan.proxServe = m.t + .13;
          const T = 2 * 300 / GRAVIDADE;
          p.vz = 300; p.z = .01; p.vx = (LX.x - p.x) / T; p.vy = (LX.y - 8 - p.y) / T; p.w = (m.sorteio() - .5) * 6; p.semVirar = true; p.em = null; p.paraOnde = 'lixo';
          avisa('serviu', { p });
        }
      }
      if (pan.sobrePrato > ESPERA_DE_SERVIR && m.t > pan.proxServe) {
        const p = m.pecas.find(q => q.em === pan && q.z <= 0 && !q.pega);
        if (p) {
          pan.proxServe = m.t + .13;
          const T = 2 * 300 / GRAVIDADE, ax = PRATO.x + (m.sorteio() - .5) * 60, ay = PRATO.y + (m.sorteio() - .5) * 60;
          p.vz = 300; p.z = .01; p.vx = (ax - p.x) / T; p.vy = (ay - p.y) / T; p.w = (m.sorteio() - .5) * 6; p.semVirar = true; p.em = null; p.paraPrato = true;
          avisa('serviu', { p });
        }
      }
    }

    // ---------------------------------------------------------------- o calor na comida
    function avanca(p, s, q) {
      const e = p.ck[s];
      if (e >= 4) return;
      const antes = Math.floor(e);
      p.ck[s] = Math.min(4, e + q / DUR[Math.min(3, antes)]);
      const depois = Math.floor(p.ck[s]);
      if (depois === antes) return;
      if (depois === 2 && !p.marcou[s]) { p.marcou[s] = true; avisa(p.ing === 'milho' ? 'estourou' : 'ponto', { p, lado: s }); }
      if (depois === 4) avisa('queimou', { p, lado: s });
    }
    function cozinhar(p, pan, dt) {
      if (p.forma === 'inteiro' && p.fatias) return;                 // (o inteiro de cortar não cozinha: é para a tábua)
      if (pan.temp < .08) return;
      // a manteiga não doura nem queima: o cubinho derrete, vira a gordura da panela (como o óleo) e some
      if (p.ing === 'manteiga') {
        p.ck[0] = p.ck[1] = Math.min(1, p.ck[0] + pan.temp * dt / DERRETE_EM);
        pan.oleo = Math.max(pan.oleo, p.ck[0] * .9);
        p.escala = 1 - p.ck[0] * .7; p.r = raioDe(p);
        if (p.ck[0] >= 1) { tirar(p); avisa('derreteu', { p, pan }); }
        return;
      }
      const q = Math.pow(pan.temp, 1.3) * p.vel * p.fator * dt;
      if (pan.agua > .2) {                                            // na água: cozinha por igual e nunca passa do ponto
        if (pan.temp > .8 && p.ck[0] < 2.6) { avanca(p, 0, q); p.ck[1] = p.ck[0]; }
        return;
      }
      if (p.lados === 1) { avanca(p, 0, q); p.ck[1] = p.ck[0]; }
      else { avanca(p, 1 - p.lado, q); avanca(p, p.lado, q * .28); }  // o lado encostado cozinha; o de cima, bem devagar
      if (p.ing === 'milho' && p.ck[0] > 1.2 && p.ck[0] < 2) p.treme = 1;      // o grão treme antes de estourar (só enquanto esquenta: passoPeca zera)
      p.r = raioDe(p);
    }

    // ---------------------------------------------------------------- um pedaço
    function pousar(p) {
      p.z = 0; p.vz = 0;
      if (!p.semVirar && Math.cos(p.giro) < 0) p.lado = 1 - p.lado;
      p.giro = 0; p.semVirar = false;
      // (despejado: o destino já está combinado — a panela está por cima do prato, ou a tábua por cima da panela)
      let onde = p.paraPrato ? 'prato' : p.paraPanela || p.paraOnde || ondeCai(p.x, p.y, p.r, p.tela);
      p.paraPrato = false; p.paraPanela = null; p.paraOnde = null;
      if (onde === 'devolve') { paraBandeja(p); avisa('naBandeja', { p }); return; }               // (largado na gaveta de tábua)
      if (onde === 'liqui') { if (porNoLiqui(p)) return; p.vz = 300; p.z = .01; p.vx = -560; p.vy = 260; p.semVirar = true; p.em = null; p.paraOnde = 'bancada'; avisa('naoCoube', { p }); return; }   // (não coube: pula para o lado)
      if (onde === 'tigela') { if (porNaTigela(p)) return; onde = 'bancada'; }
      if (onde === 'forno') { if (porNoForno(p)) return; onde = 'bancada'; p.vz = 220; p.z = .01; p.vx = -260; p.vy = 120; p.semVirar = true; p.em = null; return; }
      if (onde === 'lixo') { tirar(p); avisa('lixo', { p }); return; }
      if (onde === 'geladeira') { tirar(p); avisa('guardou', { p }); return; }
      if (onde === 'tampa') {                                        // bateu na tampa: escorrega para o lado
        const pan = m.panelas.find(o => o.tampa && hip(p.x - o.x, p.y - o.y) < o.R);
        const d = hip(p.x - pan.x, p.y - pan.y) || 1;
        p.vz = 200; p.z = .01; p.vx = (p.x - pan.x) / d * 320; p.vy = (p.y - pan.y) / d * 320; p.semVirar = true; p.em = null;
        return;
      }
      if (typeof onde === 'object' && p.forma === 'inteiro' && !p.fatias) {                      // (o ovo quebra lá dentro; a tigelinha de milho ou de massa despeja)
        p.x = onde.x + lim(p.x - onde.x, -40, 40); p.y = onde.y + lim(p.y - onde.y, -40, 40);
        if (p.ing === 'ovo') quebrarOvo(p, onde); else despejar(p, onde);
        return;
      }
      p.em = onde;
      if (typeof onde === 'object') { p.vx = onde.vx + (p.vx - onde.vx) * .3; p.vy = onde.vy + (p.vy - onde.vy) * .3; }
      else { p.vx *= .25; p.vy *= .25; }
      avisa('pouso', { p, onde });
      // caiu numa boca acesa sem panela: dá um pulinho para fora do fogo
      if (onde === 'bancada' && p.tela === 'fogao') L.bocas.forEach((b, k) => { if (m.fogo[k] && hip(p.x - b.x, p.y - b.y) < 70 && !m.panelas.some(o => o.boca === k)) { p.vz = 260; p.z = .01; p.vx = 300; p.vy = 240; p.semVirar = true; p.em = null; } });
    }

    function passoPeca(p, dt) {
      p.treme = 0;
      if (p.pega) {                                                   // na ponta do dedo: vai atrás dele, levantada
        const ax = (p.tx - p.x) * 320 - p.vx * 30, ay = (p.ty - p.y) * 320 - p.vy * 30;
        p.vx += ax * dt; p.vy += ay * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        p.z += (26 - p.z) * Math.min(1, dt * 14); p.w *= .9; p.a += p.w * dt + lim(p.vx * .0004, -.05, .05);
        return;
      }
      if (p.z > 0 || p.vz > 0 || p.em === null) {                     // no ar
        p.vz -= GRAVIDADE * dt; p.z += p.vz * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
        if (!p.semVirar) p.giro += 7.5 * dt;
        if (p.volta) { const ax = p.volta.pan.x + p.volta.dx, ay = p.volta.pan.y + p.volta.dy; if (hip(ax - p.x, ay - p.y) < 200) { const k = Math.min(1, dt * 7); p.x += (ax - p.x) * k; p.y += (ay - p.y) * k; } }
        p.x = lim(p.x, 10, 1590); p.y = lim(p.y, 110, 890);
        if (p.z <= 0) { p.volta = null; pousar(p); }
        return;
      }
      if (p.em === 'forno') { assar(p, dt); return; }
      if (p.em === 'tabuinha') return;                                // (vai com a tabuinha)
      const pan = typeof p.em === 'object' ? p.em : null;
      if (pan) {
        // dentro da panela: o que importa é a velocidade em relação a ela (inércia) e o atrito com o fundo
        let ux = p.vx - pan.vx, uy = p.vy - pan.vy;
        const presa = grudada(p, pan);
        let mu = ATRITO[p.classe] * (presa ? 4.5 : pan.oleo > .2 ? .62 : 1) * (pan.agua > .2 ? .5 : 1) * dt;
        if (pan.inclina > .5) { const para = pan.sobreLixo > 0 ? LF.lixeira : PRATO; ux += (para.x - pan.x) * 2 * dt; uy += (para.y - pan.y) * 2 * dt; }
        const sp = hip(ux, uy);
        if (sp <= mu) { ux = 0; uy = 0; } else { ux -= ux / sp * mu; uy -= uy / sp * mu; }
        p.x += (pan.vx + ux) * dt; p.y += (pan.vy + uy) * dt;
        p.w = p.w * .92 + (ux - uy) * .0035; p.a += p.w * dt;
        const dx = p.x - pan.x, dy = p.y - pan.y, d = hip(dx, dy) || 1, borda = pan.R - Math.min(p.r, pan.R * .8) * .82;
        if (d > borda) {
          const nx = dx / d, ny = dy / d; p.x = pan.x + nx * borda; p.y = pan.y + ny * borda;
          const un = ux * nx + uy * ny;
          if (un > 0) { ux -= (1 + QUIQUE[p.classe]) * un * nx; uy -= (1 + QUIQUE[p.classe]) * un * ny; p.w += (ux * ny - uy * nx) * .01; }
        }
        p.vx = pan.vx + ux; p.vy = pan.vy + uy;
        // um tranco forte: a comida solta pula e vira no ar (só na frigideira, sem tampa)
        if (pan.id === 'frig' && !pan.tampa && pan.tranco > (presa ? .8 : 0) && !(presa && p.ck[1 - p.lado] >= 4)) {
          p.vz = 300 + pan.tranco * 110 + m.sorteio() * 60; p.z = .01; p.w = (m.sorteio() - .5) * 10; p.em = null;
          // (no ar, o pedaço é levado de volta para cima da frigideira enquanto ela estiver por perto: virar a panqueca dá certo)
          p.volta = { pan, dx: (p.x - pan.x) * .7, dy: (p.y - pan.y) * .7 }; p.vx = pan.vx * .3; p.vy = pan.vy * .3;
          avisa('pulo', { p });
        }
        cozinhar(p, pan, dt);
        return;
      }
      // parada na tábua, no prato ou na bancada: o atrito segura logo
      const sp = hip(p.vx, p.vy), mu = 2600 * dt;
      if (sp <= mu) { p.vx = 0; p.vy = 0; } else { p.vx -= p.vx / sp * mu; p.vy -= p.vy / sp * mu; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.w *= .85; p.a += p.w * dt;
      if (p.em === 'prato') { const d = hip(p.x - PRATO.x, p.y - PRATO.y) || 1, b = PRATO.R - 6; if (d > b) { p.x = PRATO.x + (p.x - PRATO.x) / d * b; p.y = PRATO.y + (p.y - PRATO.y) / d * b; } }
      else if (p.em === 'bandeja') { p.x = lim(p.x, BANDEJA.x0, BANDEJA.x1); p.y = lim(p.y, BANDEJA.y0, BANDEJA.y1); }
      else { p.x = lim(p.x, AREA.x0, AREA.x1); p.y = lim(p.y, AREA.y0, AREA.y1); if (p.x < 262 && p.y > 600) p.x = 262; }   // (o canto da Pipoca)
    }

    /** os pedaços que estão no mesmo lugar não se atravessam */
    function separar() {
      const P = m.pecas;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j];
        if (a.em !== b.em || a.tela !== b.tela || a.em === null || a.em === 'forno' || a.em === 'tabuinha' || a.z > 0 || b.z > 0 || a.pega || b.pega) continue;
        const dx = b.x - a.x, dy = b.y - a.y, soma = (a.r + b.r) * (a.em === 'prato' || a.em === 'bandeja' ? .55 : .86), d2 = dx * dx + dy * dy;
        if (d2 >= soma * soma) continue;
        const d = Math.sqrt(d2) || 1, o = soma - d, nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, s = ma + mb;
        a.x -= nx * o * mb / s; a.y -= ny * o * mb / s; b.x += nx * o * ma / s; b.y += ny * o * ma / s;
        const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny;
        if (va > vb) { const me = (va * ma + vb * mb) / s; a.vx += (me - va) * nx; a.vy += (me - va) * ny; b.vx += (me - vb) * nx; b.vy += (me - vb) * ny; }
      }
    }
    /** as duas panelas não ficam uma em cima da outra: a que está na mão empurra a outra (ou é empurrada, se a outra está na boca) */
    function separarPanelas() {
      const dx = panela.tx - frig.tx, dy = panela.ty - frig.ty, d = hip(dx, dy) || 1, soma = frig.Rext + panela.Rext + 6;
      if (d >= soma) return;
      const quem = frig.pega ? frig : panela.pega ? panela : null;
      if (!quem) return;
      const s = quem === frig ? -1 : 1;
      quem.tx += s * dx / d * (soma - d); quem.ty += s * dy / d * (soma - d);
    }

    // ---------------------------------------------------------------- o que a criança faz com a comida
    /** corta uma fatia do inteiro (na tábua): a fatia cai ao lado; a última leva o inteiro embora */
    /** dá para cortar com a faca? o legume inteiro (em fatias) e o BIFE (em tiras: cru ou já cozido, como estiver) */
    const cortavel = p => p.fatias > 0 && (p.forma === 'inteiro' || (p.ing === 'bife' && p.forma === 'pedaco'));
    function cortar(p) {
      if (!cortavel(p)) return null;
      p.fatias--;
      const total = FATIAS[p.ing], k = total - p.fatias, ang = -0.6 + k * 1.05, bife = p.ing === 'bife';
      // (a tira do bife sai como o bife está: se ele já foi assado, a tira sai assada)
      const f = novaPeca(p.ing, bife ? 'tira' : 'pedaco', p.x + Math.cos(ang) * 6, p.y + Math.sin(ang) * 6, Object.assign({ em: null, tela: p.tela, z: 12, vz: 160, vx: Math.cos(ang) * 150, vy: Math.sin(ang) * 110 + 30, semVirar: true },
        bife ? { fatias: 0, ck: p.ck.slice(), marcou: p.marcou.slice(), sal: p.sal, pimenta: p.pimenta } : null));
      p.escala = .55 + .45 * (p.fatias / total); p.r = raioDe(p) * (bife ? 1 : p.escala);
      if (!p.fatias) tirar(p);
      avisa('cortou', { p, fatia: f });
      return f;
    }
    /** O CORTADOR DE PALITOS apertado em cima de uma batata inteira (na tábua): ela vira palitos de uma vez, espalhados
     *  em volta (os da batata frita). Só a batata; devolve os palitos, ou null. */
    function cortarEmPalitos(p) {
      if (p.ing !== 'batata' || p.forma !== 'inteiro' || !p.fatias) return null;
      const n = Math.max(3, Math.round(PALITOS * p.fatias / FATIAS.batata)), feitos = [];
      tirar(p);
      for (let k = 0; k < n; k++) {
        const a = k * 6.283 / n + m.sorteio() * .5, v = 90 + m.sorteio() * 110;
        feitos.push(novaPeca('batata', 'palito', p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, { em: null, tela: p.tela, fatias: 0, z: 10, vz: 150 + m.sorteio() * 90, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: m.sorteio() * 3.14, semVirar: true }));
      }
      avisa('palitos', { p, pecas: feitos });
      return feitos;
    }
    /** o ovo inteiro quebra em cima de uma panela: a clara e a gema caem lá dentro */
    function quebrarOvo(p, pan) {
      tirar(p);
      const o = novaPeca('ovo', 'pedaco', pan.x + lim(p.x - pan.x, -40, 40), pan.y + lim(p.y - pan.y, -40, 40), { em: pan, tela: 'fogao', vx: pan.vx, vy: pan.vy });
      avisa('ovo', { p: o, pan, x: p.x, y: p.y });
      return o;
    }
    /** a tigelinha despeja na panela: os grãos de milho (uma chuva deles) ou a massa (um disco de panqueca) */
    function despejar(p, pan) {
      tirar(p);
      const feitos = [];
      if (p.ing === 'milho') for (let k = 0; k < 14; k++) { const a = m.sorteio() * 6.283, d = m.sorteio() * pan.R * .6; feitos.push(novaPeca('milho', 'pedaco', pan.x + Math.cos(a) * d, pan.y + Math.sin(a) * d, { em: null, tela: 'fogao', z: 30 + k * 4, vz: 0, vx: pan.vx, vy: pan.vy, semVirar: true })); }
      else feitos.push(novaPeca(p.ing, 'pedaco', pan.x + lim(p.x - pan.x, -30, 30), pan.y + lim(p.y - pan.y, -30, 30), { em: pan, tela: 'fogao', vx: pan.vx, vy: pan.vy }));
      avisa('despejou', { ing: p.ing, pan, pecas: feitos });
      return feitos;
    }
    /** a colher passou: empurra o que está no caminho; o ovo ainda mole vira ovo mexido */
    function mexer(x, y, raio, vx, vy) {
      let tocou = 0;
      for (const p of m.pecas) {
        if (p.pega || p.z > 0 || p.em === null || p.tela !== 'fogao' || p.em === 'forno' || p.em === 'tabuinha' || (typeof p.em === 'object' && p.em.tampa)) continue;   // (panela tampada: a colher não alcança)   // (a colher é do fogão)
        const dx = p.x - x, dy = p.y - y, d = hip(dx, dy), soma = raio + p.r * .8;
        if (d >= soma) continue;
        tocou++;
        const nx = dx / (d || 1), ny = dy / (d || 1), f = (soma - d) / soma;
        p.vx += (vx * .55 + nx * 240) * f; p.vy += (vy * .55 + ny * 240) * f; p.w += (vx * ny - vy * nx) * .004;
        if (p.ing === 'ovo' && p.forma === 'pedaco' && p.ck[0] < 1.7 && hip(vx, vy) > 120) {
          p.batidas = (p.batidas || 0) + 1;
          if (p.batidas > 7) { p.forma = 'mexido'; p.classe = 'leve'; p.r = raioDe(p); avisa('mexido', { p }); }
        }
      }
      return tocou;
    }
    /** a espátula passou por baixo: o pedaço dá um pulinho e vira */
    function virar(x, y, raio) {
      let virou = 0;
      for (const p of m.pecas) {
        if (p.pega || p.z > 0 || typeof p.em !== 'object' || p.em === null || p.em.tampa) continue;                 // (panela tampada: a espátula não alcança)
        if (hip(p.x - x, p.y - y) > raio + p.r * .5 || (p.viradaEm && m.t - p.viradaEm < .7)) continue;
        if (p.classe === 'massa' && p.ck[1 - p.lado] < .9) continue;        // (massa ainda líquida não vira)
        p.viradaEm = m.t; p.vz = 300; p.z = .01; p.giro = 0; p.vx = p.em.vx; p.vy = p.em.vy; p.w = 0; p.em = null; virou++;
        avisa('pulo', { p, espatula: true });
      }
      return virou;
    }
    /** quanto está fritando agora (0 a 1): para o chiado */
    function chiado() {
      let s = 0;
      for (const p of m.pecas) { const pan = typeof p.em === 'object' ? p.em : null; if (pan && pan.agua < .2 && p.z <= 0 && pan.temp > .15 && p.ck[0] < 3.8 && !(p.forma === 'inteiro' && p.fatias)) s += pan.temp * (p.classe === 'grao' ? .12 : .38); }
      return Math.min(1, s);
    }

    /** leva junto o que está em cima de um lugar que andou (a tábua, o prato) */
    function levar(onde, dx, dy) { if (dx || dy) for (const p of m.pecas) if (p.em === onde && !p.pega) { p.x += dx; p.y += dy; } }
    /** A tábua grande do preparo: na mão, segue o dedo com peso e leva a comida junto; parada por cima da BANDEJA, inclina
     *  e as fatias escorregam para ela, uma de cada vez; solta, volta para o lugar dela. */
    function passoTabua(dt) {
      const fatia = q => q.em === 'tabua' && !q.pega && !(q.forma === 'inteiro' && q.fatias);     // (o legume inteiro fica: é para cortar)
      const algo = q => q.em === 'tabua' && !q.pega;                                             // (para a lixeira vai tudo)
      /* Levada para perto da bandeja (ou para cima dela) com fatias, a tábua NÃO fica por cima: encosta a beirada direita
         na beirada esquerda da bandeja (POUSO), inclina, e as fatias ESCORREGAM pela madeira até a beirada e caem na
         bandeja com um pulinho — tudo à vista.
         Levada para o canto de baixo, à esquerda (a LIXEIRA), ela encosta o canto na lixeira e TUDO escorrega para lá. */
      const POUSO = { x: LP.bandeja.x - LP.bandeja.l / 2 - 155 * KT + 34, y: lim(LP.bandeja.y, AREA.y0 + 150, AREA.y1 - 150) };
      const POUSO_L = { x: LP.lixeira.x + 196, y: Math.min(AREA.y1 - 150, LP.lixeira.y - 186) };
      // (levada para o lado do LIQUIDIFICADOR, encosta a beirada na boca do copo e o que couber escorrega e pula lá para dentro)
      const POUSO_Q = { x: LP.liquidificador.x - 70 * KL - 155 * KT, y: AREA.y0 + 150 };
      /* (A tábua levada para a DIREITA despeja: da linha DIVISA para baixo, na bandeja; dela para cima, no liquidificador.
         Antes o liquidificador só valia bem lá no alto: segurando a tábua ao lado dele, mais embaixo, nada caía e era
         preciso chacoalhar até acertar a faixa.) */
      const DIVISA = (LP.bandeja.y + LP.liquidificador.y - 130 * KL) / 2;
      const naZona = tabua.tx > POUSO.x - 90 && tabua.ty > DIVISA && m.pecas.some(fatia);
      const noLixo = !naZona && tabua.tx < POUSO_L.x + 36 && tabua.ty > POUSO_L.y - 36 && m.pecas.some(algo);
      const noLiqui = !naZona && tabua.tx > POUSO_Q.x - 90 && tabua.ty <= DIVISA && m.pecas.some(q => algo(q) && cabeNoLiqui(q));
      tabua.zona = noLiqui ? 'liqui' : null;                                                   // (a tela abre a tampa do copo já na chegada)
      if (!tabua.pega && !naZona && !noLixo && !noLiqui) { tabua.tx = L.tabua.x; tabua.ty = L.tabua.y; }
      tabua.tx = lim(tabua.tx, AREA.x0 + 200, AREA.x1 - 160); tabua.ty = lim(tabua.ty, AREA.y0 + 150, AREA.y1 - 150);
      const pouso = naZona ? POUSO : noLiqui ? POUSO_Q : noLixo ? POUSO_L : null, gx = pouso ? pouso.x : tabua.tx, gy = pouso ? pouso.y : tabua.ty;
      const ax = (gx - tabua.x) * 200 - tabua.vx * 26, ay = (gy - tabua.y) * 200 - tabua.vy * 26, x0 = tabua.x, y0 = tabua.y;
      tabua.vx += ax * dt; tabua.vy += ay * dt; tabua.x += tabua.vx * dt; tabua.y += tabua.vy * dt;
      levar('tabua', tabua.x - x0, tabua.y - y0);
      tabua.alto += ((tabua.pega && !pouso ? 1 : 0) - tabua.alto) * Math.min(1, dt * 10);
      const chegou = !!pouso && hip(tabua.x - pouso.x, tabua.y - pouso.y) < 24 && hip(tabua.vx, tabua.vy) < PARADO;
      tabua.sobre = chegou ? tabua.sobre + dt : 0;
      tabua.para = chegou ? (noLixo ? 'lixo' : noLiqui ? 'liqui' : 'bandeja') : null;                                 // (a tela inclina a tábua para esse lado)
      tabua.inclina += ((tabua.sobre > ESPERA_DE_SERVIR * .6 ? 1 : 0) - tabua.inclina) * Math.min(1, dt * 8);
      // o que já está escorregando: vai até a beirada da tábua e de lá pula (para um lugar na bandeja, ou para a lixeira)
      for (const p of m.pecas) {
        if (!p.desliza || p.em !== 'tabua') continue;
        if (!chegou || p.pega || p.desliza !== tabua.para) { p.desliza = false; continue; }
        p.w = 2.5;
        if (p.desliza === 'lixo') {
          p.x -= 420 * dt; p.y += 420 * dt;
          if (p.x > tabua.x + TAMPO.x0 + 16 && p.y < tabua.y + TAMPO.y1 - 16) continue;
          const T = 2 * 230 / GRAVIDADE;
          p.desliza = false; p.vz = 230; p.z = .01; p.vx = (LP.lixeira.x - p.x) / T; p.vy = (LP.lixeira.y - 8 - p.y) / T; p.semVirar = true; p.em = null; p.paraOnde = 'lixo';
        } else {
          p.x += 560 * dt;
          if (p.x < tabua.x + TAMPO.x1 + 30) continue;
          if (p.desliza === 'liqui') {                                 // (um pulo alto, até a boca do copo)
            const T = 2 * 380 / GRAVIDADE;
            p.desliza = false; p.vz = 380; p.z = .01; p.vx = (LP.liquidificador.x - p.x) / T; p.vy = (LP.liquidificador.y - 236 * KL - p.y) / T; p.w = (m.sorteio() - .5) * 6; p.semVirar = true; p.em = null; p.paraOnde = 'liqui';
            avisa('serviu', { p, liqui: true });
            continue;
          }
          const T = 2 * 190 / GRAVIDADE, alvo = lugarNaBandeja();
          p.desliza = false; p.vz = 190; p.z = .01; p.vx = (alvo.x - p.x) / T; p.vy = (alvo.y - p.y) / T; p.w = (m.sorteio() - .5) * 6; p.semVirar = true; p.em = null; p.paraOnde = 'bandeja';
        }
        avisa('serviu', { p });
      }
      if (!chegou || tabua.sobre < ESPERA_DE_SERVIR || m.t < tabua.proxServe) return;
      // a próxima a escorregar: a que está mais perto da beirada de saída
      let prox = null;
      const perto = q => (noLixo ? q.y - q.x : q.x);
      for (const q of m.pecas) if ((noLixo ? algo(q) : noLiqui ? algo(q) && cabeNoLiqui(q) : fatia(q)) && q.z <= 0 && !q.desliza && (!prox || perto(q) > perto(prox))) prox = q;
      if (!prox) return;
      tabua.proxServe = m.t + .16;
      prox.desliza = tabua.para;
    }

    // ---------------------------------------------------------------- a bandeja (preparo) e a tabuinha (fogão)
    const lugarNaBandeja = () => ({ x: BANDEJA.x0 + 20 + m.sorteio() * (BANDEJA.x1 - BANDEJA.x0 - 40), y: BANDEJA.y0 + 16 + m.sorteio() * (BANDEJA.y1 - BANDEJA.y0 - 32) });
    /** põe um pedaço na bandeja do preparo (de onde ele veio, se já esteve lá) */
    function paraBandeja(p) {
      const q = p.bx != null ? { x: p.bx, y: p.by } : lugarNaBandeja();
      Object.assign(p, { tela: 'preparo', em: 'bandeja', x: q.x, y: q.y, vx: 0, vy: 0, z: 0, vz: 0, pega: false });
    }
    /** O que está na bandeja, junto por tipo (na ordem em que chegou): as vagas da gaveta de tábua do fogão. */
    function grupos() {
      const g = [];
      m.pecas.forEach(p => {
        if (p.em !== 'bandeja') return;
        const chave = p.ing + ':' + p.forma + (p.forma === 'inteiro' && p.fatias ? '' : ':' + Math.min(4, Math.floor(Math.max(p.ck[0], p.ck[1]))));
        let q = g.find(o => o.chave === chave);
        if (!q) g.push(q = { chave, ing: p.ing, forma: p.forma, pecas: [] });
        q.pecas.push(p);
      });
      return g.slice(0, VAGAS);
    }
    /** puxa o grupo k da gaveta: ele vem em cima de uma tabuinha, na ponta do dedo */
    function pegarGrupo(k, x, y) {
      const g = grupos()[k];
      if (!g || m.tabuinha) return null;
      const t = m.tabuinha = { x, y, vx: 0, vy: 0, tx: x, ty: y, casa: x, rot: 0, voltando: false, pega: true, alto: 1, sobre: 0, inclina: 0, proxServe: 0, vazia: 0 };
      g.pecas.forEach((p, i) => {
        const a = i * 2.4, d = g.pecas.length > 1 ? 24 + (i > 3 ? 14 : 0) : 0;
        Object.assign(p, { bx: p.x, by: p.y, tela: 'fogao', em: 'tabuinha', dx: -10 + Math.cos(a) * d, dy: Math.sin(a) * d * .75, vx: 0, vy: 0, z: 0 });
        p.x = x + p.dx; p.y = y + p.dy;
      });
      return t;
    }
    /** o que a tabuinha despeja: na panela, tudo menos o legume inteiro (que é para cortar); no forno, pedaços e a massa */
    const despejavel = (p, alvo) => alvo === 'lixo' || !(p.forma === 'inteiro' && p.fatias) && (alvo !== 'forno' || p.forma !== 'inteiro' || p.ing === 'panqueca');
    function passoTabuinha(dt) {
      const t = m.tabuinha;
      if (!t) return;
      const minhas = m.pecas.filter(p => p.em === 'tabuinha');
      const alvoEm = (x, y) => m.panelas.find(o => !o.tampa && hip(x - 10 - o.x, y - o.y) < PERTO_DE_SERVIR) || (dentro(FORNO, x - 10, y, 40) ? 'forno' : hip(x - LF.lixeira.x, y - LF.lixeira.y) < 180 ? 'lixo' : null);
      /* Levada para cima de uma panela (ou do forno) com o que despejar, a tabuinha NÃO fica por cima: encosta a ponta na
         beirada de baixo, à direita (no forno, embaixo da porta), vira essa ponta para dentro e a comida pula de lá para
         a panela — tudo à vista. (Antes ela parava em cima da panela e escondia a comida que caía.) */
      const pousoDe = a => (a === 'lixo' ? { x: LF.lixeira.x + 132, y: LF.lixeira.y - 112, rot: -.74 } : a === 'forno' ? { x: LF.forno.x - 20, y: LF.forno.y + 46, rot: 1.75 } : { x: a.x + a.Rext * .92, y: a.y + a.Rext * .66, rot: .62 });
      const naMao = alvoEm(t.tx, t.ty), alvo = naMao && minhas.some(p => despejavel(p, naMao)) ? naMao : null;
      /* Solta longe de uma panela (ou sem nada para despejar ali), ou já vazia: ela DESLIZA de volta para a vaga dela na
         gaveta (não some no lugar), levando o que sobrou, que lá volta para a bandeja. */
      if (!t.pega && !alvo) t.voltando = true;
      if (t.voltando) {
        const gy = LF.gaveta.y + 96;
        t.vx += ((t.casa - t.x) * 260 - t.vx * 30) * dt; t.vy += ((gy - t.y) * 260 - t.vy * 30) * dt; t.x += t.vx * dt; t.y += t.vy * dt;
        t.rot += (0 - t.rot) * Math.min(1, dt * 12); t.inclina += (0 - t.inclina) * Math.min(1, dt * 10);
        const c0 = Math.cos(t.rot), s0 = Math.sin(t.rot);
        minhas.forEach(p => { p.x = t.x + p.dx * c0 - p.dy * s0; p.y = t.y + p.dx * s0 + p.dy * c0; });
        if (hip(t.x - t.casa, t.y - gy) < 30) { minhas.forEach(paraBandeja); m.tabuinha = null; avisa('voltou', { vazia: !minhas.length }); }
        return;
      }
      t.tx = lim(t.tx, AREA.x0 + 90, AREA.x1 - 90); t.ty = lim(t.ty, AREA.y0 + 60, 860);
      const pouso = alvo ? pousoDe(alvo) : null, gx = pouso ? pouso.x : t.tx, gy = pouso ? pouso.y : t.ty;
      const ax = (gx - t.x) * 220 - t.vx * 27, ay = (gy - t.y) * 220 - t.vy * 27;
      t.vx += ax * dt; t.vy += ay * dt; t.x += t.vx * dt; t.y += t.vy * dt;
      t.rot = (t.rot || 0) + ((pouso ? pouso.rot : 0) - (t.rot || 0)) * Math.min(1, dt * 9);
      const cs = Math.cos(t.rot), sn = Math.sin(t.rot);
      minhas.forEach(p => { p.x = t.x + p.dx * cs - p.dy * sn; p.y = t.y + p.dx * sn + p.dy * cs; });
      const chegou = !!pouso && hip(t.x - gx, t.y - gy) < 24 && hip(t.vx, t.vy) < PARADO;
      t.sobre = chegou ? t.sobre + dt : 0;
      t.inclina += ((t.sobre > ESPERA_DE_SERVIR * .6 ? 1 : 0) - t.inclina) * Math.min(1, dt * 8);
      if (!chegou || t.sobre < ESPERA_DE_SERVIR || m.t < t.proxServe) return;
      const p = minhas.find(q => despejavel(q, alvo));
      if (!p) return;
      t.proxServe = m.t + .16;
      const pulo = (vz, x, y) => { const T = 2 * vz / GRAVIDADE; p.vz = vz; p.z = .01; p.vx = (x - p.x) / T; p.vy = (y - p.y) / T; p.w = (m.sorteio() - .5) * 6; p.semVirar = true; p.em = null; };
      if (alvo === 'lixo') { pulo(240, LF.lixeira.x, LF.lixeira.y - 8); p.paraOnde = 'lixo'; }               // (na lixeira vai tudo, até o legume inteiro)
      else if (alvo === 'forno') { pulo(250, LF.forno.x, LF.forno.y - 80); p.paraOnde = 'forno'; }
      else { const a = m.sorteio() * 6.283, d = p.forma === 'inteiro' ? 0 : m.sorteio() * alvo.R * .5;      // (o ovo e as tigelinhas pulam inteiros e só lá dentro quebram ou despejam)
        pulo(270, alvo.x + Math.cos(a) * d, alvo.y + Math.sin(a) * d); p.paraPanela = alvo; }
      avisa('serviu', { p, pan: alvo });
      if (!m.pecas.some(q => q.em === 'tabuinha')) { t.voltando = true; t.pega = false; }   // despejou tudo: a tabuinha volta sozinha para a gaveta
    }

    // ---------------------------------------------------------------- o forno
    /** entra no forno (que acende sozinho): os pedaços e a massa (que lá dentro vira bolo); o resto não entra */
    function porNoForno(p) {
      if ((p.forma === 'inteiro' && p.ing !== 'panqueca') || p.ing === 'milho') return false;
      if (p.ing === 'panqueca' && p.forma !== 'bolo') { p.forma = 'bolo'; p.lados = 1; p.ck = [Math.min(p.ck[0], 1), Math.min(p.ck[0], 1)]; p.r = 60; }
      Object.assign(p, { em: 'forno', tela: 'fogao', x: LF.forno.x, y: LF.forno.y - 70, vx: 0, vy: 0, z: 0, vz: 0 });
      m.forno.aceso = true;
      avisa('noForno', { p });
      return true;
    }
    /** assa por igual, dos dois lados, mais devagar que a frigideira (e a manteiga só derrete) */
    function assar(p, dt) {
      if (m.forno.temp < .2) return;
      if (p.ing === 'manteiga') { tirar(p); return; }
      const q = m.forno.temp * .62 * p.fator * dt;
      avanca(p, 0, q);
      if (p.lados === 2) avanca(p, 1, q); else p.ck[1] = p.ck[0];
    }
    /** abre o forno: o que está lá dentro vai para o prato, um de cada vez; vazio, ele apaga */
    function tirarDoForno() {
      const la = m.pecas.filter(p => p.em === 'forno');
      la.forEach((p, k) => { const T = 2 * 340 / GRAVIDADE, a = m.sorteio() * 6.283, d = m.sorteio() * 30;
        Object.assign(p, { em: null, z: .01 + k * 6, vz: 340, vx: (PRATO.x + Math.cos(a) * d - p.x) / T, vy: (PRATO.y + Math.sin(a) * d - p.y) / T, semVirar: true, paraPrato: true }); });
      m.forno.aceso = false;
      avisa('saiuDoForno', { n: la.length });
      return la.length;
    }

    // ---------------------------------------------------------------- o liquidificador e a tigela (preparo)
    /* O copo do liquidificador enche por ESPAÇO, não por quantidade: cada coisa ocupa a área do desenho dela (px², já no
       tamanho em que entra no copo, 10% menor), e cabe enquanto a soma não passar da área de dentro do copo com uma folga
       (lá dentro as coisas se encostam e se sobrepõem um pouco). Quem decide de verdade é a pilha: a tela diz que não
       cabe quando ela já chegou na boca do copo (m.cabeNoCopo). Assim o copo enche até em cima, com poucas coisas grandes
       ou com muitas pequenas. */
    const COPO_AREA = (76 + 100) / 2 * 162 * KL * KL * 1.25;
    function ocupa(ing, forma) {
      const d = defDe(ing) || {}, r = .9 * (forma === 'inteiro' ? (ing === 'ovo' ? 30 : d.raioInteiro || 44) : ing === 'milho' ? 13 : d.raio || 32);
      if (forma === 'inteiro' && ing === 'milho') return 5200;        // (a tigelinha: 14 grãos)
      if (forma === 'inteiro' && ing === 'panqueca') return 6000;     // (a massa: um caldo no fundo)
      return Math.PI * r * r;
    }
    /** entra no copo do liquidificador (enquanto couber; batendo, não entra) */
    /** como o pedaço está agora (0 cru … 4 queimado): o lado mais cozido manda */
    const estadoDe = p => (p.forma === 'inteiro' ? 0 : Math.min(4, Math.floor(Math.max(p.ck[0], p.ck[1]))));
    function cabeNoLiqui(p) {
      const cheio = m.liqui.ings.reduce((s, ing, k) => s + ocupa(ing, m.liqui.formas[k]), 0);
      return !(m.liqui.batendo > 0 || cheio + ocupa(p.ing, p.forma) > COPO_AREA || (m.cabeNoCopo && !m.cabeNoCopo(p)));
    }
    function porNoLiqui(p) {
      if (!cabeNoLiqui(p)) return false;
      m.liqui.ings.push(p.ing); m.liqui.formas.push(p.forma); m.liqui.estados.push(estadoDe(p)); tirar(p);
      avisa('noLiqui', { p });
      return true;
    }
    /* A COR DO SUCO. Cada ingrediente tem a sua cor (COR_DE) e pesa pelo ESPAÇO que ocupa no copo (um tomate inteiro manda
       mais do que uma rodelinha de banana). A mistura é feita como TINTA, não como luz: em cada canal (vermelho, verde,
       azul) vale a média GEOMÉTRICA das cores (multiplicar em vez de somar: o que um ingrediente não reflete, a mistura
       também reflete pouco — vermelho com verde escurece para marrom, em vez de virar um bege claro), temperada com um
       quarto da média simples para o suco não ficar escuro demais. formas = a forma de cada um (sem ela, pesam igual). */
    const mistura = (ings, formas) => {
      if (!ings.length) return 'rgb(255,220,150)';
      const pesos = ings.map((i, k) => (formas ? ocupa(i, formas[k] || 'pedaco') : 1)), total = pesos.reduce((s, v) => s + v, 0);
      const cor = [0, 1, 2].map(k => {
        let geo = 0, simples = 0;
        ings.forEach((i, j) => { const v = Math.max(8, (COR_DE[i] || [255, 220, 150])[k]) / 255, w = pesos[j] / total; geo += w * Math.log(v); simples += w * v; });
        return Math.round(255 * (.75 * Math.exp(geo) + .25 * simples));
      });
      return 'rgb(' + cor.join(',') + ')';
    };
    m.corDe = mistura;
    /** liga o liquidificador: bate por 2,2 s e o suco vai para o copo */
    function baterLiqui() {
      if (!m.liqui.ings.length || m.liqui.batendo > 0) return false;
      m.liqui.batendo = 2.2;
      avisa('batendo', {});
      return true;
    }
    /** entra na tigela de misturar (até 6 coisas) */
    function porNaTigela(p) {
      if (m.tigela.ings.length >= 6) return false;                  // (entra qualquer coisa, até bife e milho: a cozinha é livre)
      m.tigela.ings.push(p.ing); m.tigela.formas.push(p.forma); m.tigela.estados.push(estadoDe(p)); tirar(p);
      avisa('naTigela', { p });
      return true;
    }
    /** mistura o que está na tigela: com ovo, vira massa (uma tigelinha de massa, que vai para a bandeja) */
    function baterTigela() {
      if (!m.tigela.ings.length) return false;
      if (m.tigela.ings.indexOf('ovo') < 0) { avisa('semOvo', {}); return false; }
      const q = lugarNaBandeja(), massa = novaPeca('panqueca', 'inteiro', q.x, q.y, { em: 'bandeja', tela: 'preparo', a: 0, feitaDe: m.tigela.ings.slice() });
      m.tigela.ings = []; m.tigela.formas = []; m.tigela.estados = [];
      avisa('massa', { p: massa });
      return true;
    }
    /** tem coisa tostando ou queimando no fogão ou no forno? (a seta do fogão avisa com uma fumacinha) */
    function passandoDoPonto() {
      return m.pecas.some(p => { const pan = typeof p.em === 'object' ? p.em : null;
        return (pan && pan.temp > .3 && pan.agua < .2 && Math.max(p.ck[0], p.ck[1]) >= 3) || (p.em === 'forno' && m.forno.temp > .3 && p.ck[0] >= 3); });
    }

    /** o prato vai para outro lugar com a comida em cima (a tela leva o prato até a Pipoca e traz de volta) */
    function moverPrato(x, y) { levar('prato', x - PRATO.x, y - PRATO.y); PRATO.x = x; PRATO.y = y; }

    function passo(dt) {
      m.t += dt;
      separarPanelas();
      passoTabua(dt); passoTabuinha(dt);
      m.forno.temp += ((m.forno.aceso ? 1 : 0) - m.forno.temp) * (1 - Math.exp(-dt / 2));
      if (m.liqui.batendo > 0) { m.liqui.batendo -= dt; if (m.liqui.batendo <= 0) { m.liqui.batendo = 0; m.copo = { cor: mistura(m.liqui.ings, m.liqui.formas), ings: m.liqui.ings.slice() }; m.liqui.ings = []; m.liqui.formas = []; m.liqui.estados = []; avisa('suco', { copo: m.copo }); } }
      m.panelas.forEach(pan => passoPanela(pan, dt));
      for (let k = m.pecas.length - 1; k >= 0; k--) passoPeca(m.pecas[k], dt);
      separar();
    }

    return Object.assign(m, { passo, novaPeca, tirar, cortar, cortavel, cortarEmPalitos, quebrarOvo, despejar, mexer, virar, chiado, ondeCai, estado, raioDe, grudada, moverPrato, FATIAS, TAMPO, BANDEJA, FORNO,
      grupos, pegarGrupo, paraBandeja, porNoForno, tirarDoForno, porNoLiqui, baterLiqui, porNaTigela, baterTigela, passandoDoPonto });
  }

  COZ.mundo = { criar, DUR, FATIAS };
})();
