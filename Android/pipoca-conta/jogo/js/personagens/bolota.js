/* Mundo da Pipoca — o Bolota (tatu-bola, tímido), personagem vivo do motor de bonecos (js/boneco.js).
   Da idade da Pipoca (uns 0,96 da altura dela até o escudinho; as orelhas chegam a 1,0). O que faz ele parecer
   tatu-bola: a CONCHA amarelo-mostarda que cobre as costas e os lados (escudo dos ombros com escamas redondas, três
   cintas largas no meio, escudo do quadril), com a borda grossa de casca em volta da abertura da frente, por onde
   aparecem a barriga rosada, as patinhas com unhas e a cabeça pequena; o escudinho de casca no alto da cabeça, o
   focinho comprido e pontudo, as orelhas em pé e o rabo curto de casca. E ele SE ENROLA NUMA BOLA.
   Desenho num espaço 300 × 300 (viewBox), chão em y = 284. A concha é desenhada no "espaço da concha" (em pé) e
   levada até a bola por uma transformação; a abertura da frente é um furo na casca que encolhe quando ela fecha.
   Poses: normal (tímido: mãos juntinhas, cabeça baixa, olhando de lado), solta, feliz, acena, surpresa, palmas, pensa,
   sentada, come, bola (enrolado e parado); e o ciclo de andar (passinhos curtos, balançando).

   A bola: o número `enrola` (0 bicho, 1 bola) leva a concha até a bola e afunda a cabeça; passando de ENROLA (0,82),
   o corpo some atrás da casca já fechada e entram as peças da bola (o escudo do rabo encaixando por baixo do da
   cabeça, a frestinha e o olho que espia). É a "troca de desenho" do TURMA.md, feita por número e não por `discretos`
   porque o motor só troca discretos na troca de pose, e aqui ela acontece no meio da virada.

   O toque (a reação dele): PC.boneco.reacoes.bolota(boneco)  (o mesmo que a def.reacao). Devolve false quando
   ignora o toque (no meio da virada ou do desenrolar). Quadros-chave em `toque()`; um toque com ele já bola dá o
   quique de `quique()`. No fim volta à pose de antes do toque. Usa as poses internas _toque/_quica (com par 2, para
   um toque repetido trocar de pose e recomeçar o relógio): os quadros-chave estão no ciclo dessas poses.

   A mochila nas costas (o discreto `mochila`: 'nao' | 'sim'; vestir('mochila', 'sim') a deixa em todas as poses): a
   mesma mochila coral do cabideiro da sala (escola/sala.js, mochila() e BOLSO), mas presa no corpo. Ela fica atrás da
   concha (a concha é a parte mais larga das costas): de frente aparecem os dois cantos de cima, dos lados da cabeça,
   por cima dos ombros da casca. As alças descem por cima da casca, entram na abertura da frente pelo peito e somem
   embaixo da borda na cintura (os braços passam na frente delas). Tudo no espaço da concha: vai junto quando ele
   respira, encolhe os ombros e pula; enrolando, a mochila encolhe para trás da casca e some (na bola não tem mochila).
   No andar e no pulo ela vai um tiquinho atrasada (o arrasto). */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Qc = B.contas, Dd = B.desenho;
  const { T, lim, n1, n2, n3, girar, chaves, atributos, linha } = B;
  const acaso = () => PC.util.acaso();
  const C = {
    casca: '#E2B356', cinta: '#D6A443', escama: '#B98736', borda: '#F7DC92', dentro: '#4E3640',
    pele: '#F3CDB4', peleEsc: '#E2A88C', barriga: '#FBE6D6', focinho: '#FBE2D0', orelhaIn: '#F7B7A8', unha: '#F2E4CC',
    nariz: '#5A3A3A', iris: '#6E8CC8', pupila: '#22152F', bochecha: '#FF8C9E', risco: '#E2617A',
    boca: '#4A1F2A', lingua: '#FF8C8C',
  };
  // a mochila: as cores da do cabideiro (escola/sala.js) para o coral — a tampa é tom(coral, -.12), as alças
  // tom(coral, -.2), o bolso e o botão amarelos (copiadas: os arquivos da escola carregam depois deste)
  const MOCH = { corpo: '#FF7A6B', tampa: '#E06B5E', alca: '#CC6256', bolso: '#FFD23F', botao: '#FFD23F' };
  const CHAO = 284;
  const CASCO = { cy: 198, rx: 78, ry: 74 };           // a concha em pé (espaço da concha; x no meio = 150)
  const BOLA = { cy: 220, r: 64 };                      // a bola no chão
  const FURO = { cy: 222, rx: 52, ry: 76 };             // a abertura da frente, em pé (do pescoço até passar dos pés)
  const BOCA_BOLA = 232;                                // o meio da abertura da bola (o escudinho vai para lá)
  // a abertura da bola fechada (rx 30, ry 26 no desenho), no espaço da concha
  const FURO_BOLA = { cy: CASCO.cy + (BOCA_BOLA - BOLA.cy) * CASCO.ry / BOLA.r, rx: 30 * CASCO.rx / BOLA.r, ry: 26 * CASCO.ry / BOLA.r };
  const ENROLA = .82;                                   // daqui para cima é bola
  const ESC = [150, 83];                                // o meio do escudinho da cabeça
  const mix = (a, b, k) => a + (b - a) * k;
  const elipse = (cx, cy, rx, ry) =>
    `M${n1(cx - rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx + rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx - rx)} ${n1(cy)} Z`;
  const FORA = elipse(150, CASCO.cy, CASCO.rx, CASCO.ry);

  const P0 = {
    pulo: 0, agacha: 0, inclina: 0,
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0,
    cabX: 0, cabY: 3, cabRot: -3,
    olharX: -3, olharY: 3, palE: .12, palD: .12, feliz: 0, olhoEsc: .8, fecCurva: -1,
    sobOp: 1, sobEy: 0, sobDy: 0, sobEr: -14, sobDr: 14, corar: .7, vergonha: 0,
    bLarg: 7, bSorriso: .7, bAbre: 0, bO: 0,
    eX: 144, eY: 212, eCurva: 10, eGira: 0, dX: 156, dY: 212, dCurva: 10, dGira: 0,
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    orelhaE: 0, orelhaD: 0, rabo: 0, focX: -4, focY: 0, ombros: 0, dedos: 0,
    // a bola: enrola (0 bicho, 1 bola), encolhe (o susto), e o que a bola faz (quique, amassado, giro, a frestinha)
    enrola: 0, encolhe: 0, bolaY: 0, bolaAch: 0, bolaGiro: 0, espia: 0, espiaX: 0,
    // a mochila atrasada (só o arrasto mexe: giro em graus, até 3; descida, até 4)
    mochilaGiro: 0, mochilaY: 0,
  };

  // ---------------------------------------------------------------- o toque, em quadros-chave (ms desde o toque)
  /** O que somar à pose normal no toque: susto, vira bola, espia, desenrola devagar e fica com vergonha. */
  function toque(ms, o) {
    // 0–150: encolhe de susto (olhos fecham, cabeça afunda nos ombros, corpo amassa); fica encolhido até desenrolar
    const enc = chaves(ms, [[0, 0], [90, 1], [1300, 1], [1650, 0]]);
    o.encolhe = enc;
    o.agacha = chaves(ms, [[0, 0], [70, .09], [150, .05], [300, 0]]);
    o.orelhaE = -26 * enc; o.orelhaD = 26 * enc;
    o.eY = -12 * enc; o.dY = -12 * enc;
    // 150–330: vira bola (a troca de desenho acontece em ~280, com o corpo já pequeno e redondo); 1300–1700: desenrola
    o.enrola = chaves(ms, [[150, 0], [330, 1], [1300, 1], [1700, 0]]);
    o.bolaAch = chaves(ms, [[275, 0], [310, .1], [355, -.05], [420, 0], [1300, 0], [1340, -.04], [1380, .05], [1420, 0]]);
    o.bolaGiro = chaves(ms, [[270, 0], [310, 9], [370, -4], [430, 0]]);
    // 900: a frestinha abre e o olho espia para um lado e para o outro
    o.espia = chaves(ms, [[880, 0], [960, 1], [1220, 1], [1280, 0]]);
    o.espiaX = chaves(ms, [[960, -1], [1050, -1], [1120, 1], [1220, 1]]);
    // a cara de vergonha depois de desenrolar (bochechas mais coradas, olhando para baixo, de lado)
    const v = chaves(ms, [[1450, 0], [1650, 1], [2700, 1], [3300, 0]]);
    o.vergonha = v; o.corar = .3 * v; o.olharX = -2 * v; o.olharY = 1.5 * v; o.cabRot = -4 * v; o.focX = -3 * v;
    o.cabY = 3 * v + chaves(ms, [[1600, 0], [1700, -3], [1850, 0]]);
  }
  const FIM_TOQUE = 3300;
  /** Tocou de novo com ele bola: a bola dá um quique de 10 e continua bola um pouco mais (depois, o resto do toque). */
  function quique(ms, o) {
    toque(420 + Math.max(0, ms - 300), o);
    const s = lim((ms - 60) / 200, 0, 1);
    o.bolaY += 10 * 4 * s * (1 - s);                                        // parábola: sobe freando, cai acelerando
    o.bolaAch += chaves(ms, [[0, 0], [50, .08], [90, -.06], [140, 0], [250, 0], [275, .09], [330, -.03], [380, 0]]);
  }
  const QUIQUE_BOLA = 300 + 1300 - 420;                    // até quando ainda é bola, no relógio do quique
  // Os ciclos de pose entram no motor com uma rampa de .24 s (peso = t / .24): aqui ela é desfeita, para os
  // quadros-chave valerem desde o 0 ms. Na saída da pose a rampa fica (se a cena trocar de pose no meio, ele
  // desenrola rápido em vez de pular).
  const RAMPA = .24;
  function quadrosChave(fn) {
    return (t, o) => {
      const k = Math.min(1, t / RAMPA);
      if (k < .01) return;
      fn(t * 1000, o);
      if (k < 1) for (const c in o) o[c] /= k;
    };
  }

  // ---------------------------------------------------------------- poses (mãos no espaço do corpo; ombros em (106, 178) e (194, 178))
  const POSES = {
    normal: { p: {}, vagueia: true },
    solta: { p: { eX: 116, eY: 238, eCurva: 5, dX: 184, dY: 238, dCurva: 5 }, vagueia: true },
    feliz: {
      p: { eX: 92, eY: 112, eCurva: 12, dX: 208, dY: 112, dCurva: 12, feliz: 1, bAbre: .7, bLarg: 10, bSorriso: 1.1, corar: 1,
        olharX: 0, olharY: 0, cabY: 0, cabRot: 0, focX: 0, sobOp: 0 },
      d: { eMao: 'aberta', dMao: 'aberta' },
      ciclo(t, o) { o.eGira = 12 * Math.sin(t * 8); o.dGira = -12 * Math.sin(t * 8); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -3 * Math.abs(Math.sin(t * 4)); },
    },
    acena: {
      p: { dX: 204, dY: 118, dCurva: 12, dGira: 0, cabRot: 5, cabY: 1, olharX: 1.5, olharY: 1, focX: 2, bAbre: .3, bLarg: 8, bSorriso: 1, corar: .9, sobEr: -8, sobDr: 8 },
      d: { dMao: 'aberta' },
      ciclo(t, o) { const a = 14 * Math.sin(t * 9), v = girar(14, -32, 0, 0, a); o.dX = v[0] - 14; o.dY = v[1] + 32; o.dGira = a * .6; o.cabRot = 1.2 * Math.sin(t * 4.5); },
    },
    surpresa: {
      p: { eX: 129, eY: 168, eCurva: 14, dX: 171, dY: 168, dCurva: 14, olhoEsc: .96, palE: 0, palD: 0, sobEy: -6, sobDy: -6, sobEr: -3, sobDr: 3,
        bLarg: 5, bSorriso: 0, bAbre: .8, bO: 1, cabY: -3, cabRot: 0, olharX: 0, olharY: 0, focX: 0, corar: .9, orelhaE: 12, orelhaD: -12 },
      d: { eMao: 'aberta', dMao: 'aberta' }, entrada: 'pulinho',
    },
    palmas: {
      p: { eX: 140, eY: 194, eCurva: 14, dX: 160, dY: 194, dCurva: 14, feliz: 1, bAbre: .6, bLarg: 9, bSorriso: 1.1, corar: .9, olharX: 0, olharY: 0, focX: 0, cabRot: 0, sobOp: 0 },
      calma: .4,
      ciclo(t, o) { const g = 10 * (.5 + .5 * Math.cos(Math.PI * 2 * t / .36)); o.eX = -g; o.dX = g; o.eY = -g * .3; o.dY = -g * .3; o.corpoY = -2 * (1 - g / 10); o.cabRot = 3 * Math.sin(t * 3.1); },
    },
    pensa: {
      p: { dX: 166, dY: 170, dCurva: 22, dGira: 10, olharX: 3, olharY: -4.5, cabRot: 6, focX: 4, bLarg: 5, bSorriso: .25, sobDy: -4, sobDr: 6, sobEr: -8 },
      ciclo(t, o) { o.olharX = 1.2 * Math.sin(t * .9); o.cabRot = 1.4 * Math.sin(t * 1.1); o.dedos = .5 * Math.max(0, Math.sin(t * 5)); },
    },
    sentada: {
      p: { corpoY: 12, peEY: -10, peDY: -10, peEX: -8, peDX: 8, eX: 144, eY: 222, dX: 156, dY: 222 },
      vagueia: true, calma: .25,
    },
    come: {
      p: { eX: 138, eY: 178, eCurva: 18, dX: 158, dY: 178, dCurva: 18, olharX: -1, olharY: 3, palE: .35, palD: .35, focX: -1, cabRot: 0, bLarg: 6, bSorriso: .9, corar: .85, sobOp: 0 },
      calma: .3,
      ciclo(t, o) {
        const m = Math.max(0, Math.sin(t * 9));
        o.bAbre = .35 * m; o.bLarg = -1.5 * m; o.cabY = 1.5 * m; o.focY = 1.2 * m; o.eY = 1.5 * Math.sin(t * 9); o.dY = 1.5 * Math.sin(t * 9);
      },
    },
    bola: { p: { enrola: 1, encolhe: 1 }, calma: 0 },
    _toque: { p: {}, calma: .3, ciclo: quadrosChave(toque) },
    _toque2: { p: {}, calma: .3, ciclo: quadrosChave(toque) },
    _quica: { p: {}, calma: .3, ciclo: quadrosChave(quique) },
    _quica2: { p: {}, calma: .3, ciclo: quadrosChave(quique) },
  };

  /** Um passo: passinhos curtos e rápidos, o corpo balançando de um lado para o outro e as mãos juntas na frente. */
  function andar(t, o) {
    const f = Math.PI * 2 * t / .42, s = Math.sin(f), a = Math.abs(s);
    o.peEY = -9 * Math.max(0, s); o.peDY = -9 * Math.max(0, -s);
    o.peEX = 2 * s; o.peDX = 2 * s;
    o.inclina = 4.5 * s; o.corpoX = 3.5 * s; o.corpoY = 2 * (1 - a) - 1; o.troncoRot = 2 * s;
    o.cabRot = -2.5 * s; o.cabY = -1 * a;
    o.eY = -1.5 * a; o.dY = -1.5 * a;
    o.rabo = -7 * s;
  }

  // ---------------------------------------------------------------- desenho fixo
  // a casca (no espaço da concha): escamas redondas nos escudos de cima e de baixo, três cintas largas no meio
  const CINTAS = [172, 196, 220, 246];
  const curva = y => `M40 ${y} Q 150 ${y + 16} 260 ${y}`;            // as cintas dão a volta no corpo: arcos que descem no meio
  const naCurva = (x, y) => { const s = (x - 40) / 220; return y + 32 * s * (1 - s); };
  function escamas(y0, y1) {
    let d = '';
    for (let y = y0, i = 0; y <= y1; y += 10, i++) {
      // só as que caem dentro da concha (a textura desce até 10 quando ela rola): menos coisa para desenhar
      const larg = Math.max(...[y, y + 10].map(yy => CASCO.rx * Math.sqrt(Math.max(0, 1 - ((yy - CASCO.cy) / CASCO.ry) ** 2)))) + 4;
      for (let x = 66 + (i % 2) * 6; x <= 234; x += 12) if (Math.abs(x - 150) <= larg) d += `M${x - 3.4} ${y} a 3.4 3.1 0 1 0 6.8 0 a 3.4 3.1 0 1 0 -6.8 0 `;
    }
    return `<path d="${d}" fill="${C.escama}" opacity=".5"/>`;
  }
  function textura() {
    let s = escamas(102, 166) + escamas(254, 282);
    // as cintas: faixas com a fileira de plaquinhas, a sombra de baixo (uma passa por cima da outra) e o risco forte
    for (let i = 0; i < 3; i++) {
      const y0 = CINTAS[i], y1 = CINTAS[i + 1];
      if (i !== 1) s += `<path d="${curva(y0)} L 260 ${y1} Q 150 ${y1 + 16} 40 ${y1} Z" fill="${C.cinta}"/>`;
      let tic = '';
      for (let x = 58; x <= 242; x += 10) { const ya = naCurva(x, y0) + 5, yb = naCurva(x, y1) - 6; tic += `M${x} ${n1(ya)} L ${x} ${n1(yb)} `; }
      s += `<path d="${tic}" stroke="${C.escama}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
    }
    s += CINTAS.map(y => `<path d="${curva(y - 3.5)}" fill="none" stroke="${C.escama}" stroke-width="3"/>` +
      `<path d="${curva(y + 3)}" fill="none" stroke="${C.borda}" stroke-width="2.4" opacity=".8"/>`).join('');
    s += `<path d="${CINTAS.map(curva).join(' ')}" fill="none" stroke="${T}" stroke-width="3.6"/>`;
    // o brilho da casca dura (forma chapada, sem gradiente)
    s += `<ellipse cx="104" cy="152" rx="20" ry="8" transform="rotate(-42 104 152)" fill="#fff" opacity=".35"/>` +
      `<ellipse cx="94" cy="174" rx="5" ry="3" transform="rotate(-60 94 174)" fill="#fff" opacity=".35"/>`;
    return s;
  }
  const TEXTURA = textura();
  // o escudinho da cabeça (no espaço da cabeça; o meio é ESC)
  const ESCUDO = 'M119 90 C 117 72 131 62 150 62 C 169 62 183 72 181 90 C 172 96 160 100 150 104 C 140 100 128 96 119 90 Z';
  const ESCUDO_ESC = (() => {
    let d = '';
    [[71, [139, 150, 161]], [81, [133, 144.5, 155.5, 167]], [91, [141, 150, 159]]].forEach(([y, xs]) =>
      xs.forEach(x => { d += `M${x - 3.6} ${y} a 3.6 3.3 0 1 0 7.2 0 a 3.6 3.3 0 1 0 -7.2 0 `; }));
    return d;
  })();
  const RABO = 'M190 246 C 210 246 230 258 243 279 C 236 283 227 281 219 275 C 209 267 199 263 188 263 Z';
  const RABO_ANEIS = 'M204 248 Q 199 256 202 265 M218 254 Q 212 262 216 271 M230 263 Q 225 270 229 278';

  // a mochila (no espaço da concha): o desenho da do cabideiro, 1,2 vez maior (o Bolota é largo; os contornos ficam
  // da grossura dos dele), com o meio do fundo em (150, 260): a boca dela fica em y = 102, por trás da cabeça, e os
  // cantos de cima aparecem por cima dos ombros da casca. A alça de mão é mais baixa que a do cabideiro: fica
  // escondida atrás do escudinho da cabeça (não brota do cocuruto).
  const MOCHILA = (() => {
    const tr = (d, cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const alca = 'M-22 -126 Q -24 -140 0 -140 Q 24 -140 22 -126';
    return `<g transform="translate(150 260) scale(1.2)">` + tr(alca, T, 11.6) + tr(alca, MOCH.alca, 5.8) +
      `<rect x="-56" y="-132" width="112" height="132" rx="34" fill="${MOCH.corpo}" stroke="${T}" stroke-width="5"/>` +
      `<ellipse cx="-30" cy="-104" rx="10" ry="22" fill="#fff" opacity=".3" transform="rotate(10 -30 -104)"/>` +
      `<path d="M-56 -96 Q -56 -134 0 -134 Q 56 -134 56 -96 Q 56 -72 0 -72 Q -56 -72 -56 -96 Z" fill="${MOCH.tampa}" stroke="${T}" stroke-width="4.2" stroke-linejoin="round"/>` +
      `<rect x="-36" y="-60" width="72" height="48" rx="16" fill="${MOCH.bolso}" stroke="${T}" stroke-width="4.2"/>` + tr('M-26 -44 H 26', T, 2.9) +
      `<circle cx="0" cy="-78" r="7" fill="${MOCH.botao}" stroke="${T}" stroke-width="2.9"/></g>`;
  })();
  // as alças (no espaço da concha): saem da boca da mochila por cima do ombro, descem pelo peito e, na cintura, fazem a
  // curva para fora e entram embaixo da borda da casca. A da direita é o espelho da da esquerda.
  const ALCA = 'M101 136 C 103 154 113 168 116 184 C 118 198 118 208 114 216 Q 109 227 96 232';
  const ALCAS = (() => {
    const tr = (cor, w) => `<path d="${ALCA}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const uma = tr(T, 22) + tr(MOCH.alca, 12);
    return uma + `<g transform="translate(300 0) scale(-1 1)">${uma}</g>`;
  })();
  const ALCA_CORTE = 192;                               // a cópia de cima das alças vai até aqui (dentro da abertura)

  /** As patinhas, em volta de (0, 0), dedos para +x: mao (fechadinha, as unhas aparecendo) e aberta. */
  function maoSvg(tipo, L, a) {
    const unha = (x1, y1, x2, y2) => linha(x1, y1, x2, y2, T, 5.6) + linha(x1, y1, x2, y2, C.unha, 2.4);
    if (tipo === 'aberta') {
      const us = [-48, -16, 16, 48].map(g => { const r = g * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return unha(6 * c, 6 * s, 17 * c, 17 * s); }).join('');
      return us + `<ellipse rx="10.2" ry="9.6" fill="${C.peleEsc}" stroke="${T}" stroke-width="4.6"/>`;
    }
    return `<g${a('un' + L, 'transform')}>` + unha(6, -4.4, 12, -5.4) + unha(7, 0, 13.4, 0) + unha(6, 4.4, 12, 5.4) + `</g>` +
      `<ellipse rx="9.6" ry="8.8" fill="${C.peleEsc}" stroke="${T}" stroke-width="4.6"/>`;
  }
  const MAOS = ['mao', 'aberta'];

  // ---------------------------------------------------------------- números → atributos
  function quadro(p, t) {
    const q = {};
    const u = lim(p.enrola, 0, 1), c = lim(u / ENROLA, 0, 1), bola = u >= ENROLA, enc = lim((u - ENROLA) / (1 - ENROLA), 0, 1);
    const e = lim(p.encolhe, 0, 1), sobe = lim(p.ombros + .8 * e, 0, 1.4), solto = 1 - c;
    q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 150 ${CHAO}) translate(150 ${CHAO}) ` +
      `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-150 -${CHAO})`;
    // a bola respira bem de leve (1 a 1,03), quica, amassa no chão e gira um pouquinho ao fechar
    const r = bola ? 1 + .015 * (1 + p.resp) * enc : 1;
    q['forma.transform'] = `translate(0 ${n1(-p.bolaY)}) translate(150 ${CHAO}) scale(${n3(r * (1 + p.bolaAch * .5))} ${n3(r * (1 - p.bolaAch))}) ` +
      `translate(-150 -${CHAO}) rotate(${n2(p.bolaGiro)} 150 ${BOLA.cy})`;
    // a sombra fica no chão: encolhe e clareia quando ele sobe
    const alt = lim((p.pulo + p.bolaY) / 120, 0, .75);
    q['sombra.rx'] = n1(mix(76, 60, c) * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);

    const bx = p.corpoX, by = p.corpoY, tr = p.troncoRot, rp = p.resp * solto;
    const corpo = `translate(${n1(bx)} ${n1(by)}) rotate(${n2(tr)} 150 270) translate(150 272) scale(${n3(1 - .006 * rp)} ${n3(1 + .012 * rp)}) translate(-150 -272)`;
    q['corpoA.transform'] = corpo; q['corpoB.transform'] = corpo;
    const vivo = bola ? 'none' : 'inline';
    q['rabo.display'] = vivo; q['pernas.display'] = vivo; q['vivoB.display'] = q['vivoC.display'] = vivo; q['bolaX.display'] = bola ? 'inline' : 'none';
    q['rabo.transform'] = `rotate(${n2(p.rabo - 55 * c)} 192 254) translate(192 254) scale(${n3(1 - .6 * c)}) translate(-192 -254)`;   // recolhe para trás da casca

    // a concha: em pé → bola (encolhe, desce e arredonda); os ombros sobem no susto; o furo da frente fecha
    const sx = mix(1, BOLA.r / CASCO.rx, c), sy = mix(1, BOLA.r / CASCO.ry, c), ocy = mix(CASCO.cy, BOLA.cy, c) - 6 * sobe * solto;
    const casco = `translate(150 ${n1(ocy)}) scale(${n3(sx)} ${n3(sy)}) translate(-150 -${CASCO.cy})`;
    q['cascoA.transform'] = casco; q['cascoI.transform'] = casco; q['cascoB.transform'] = casco;
    q['texB.transform'] = `translate(0 ${n1(10 * c)})`;     // as cintas rolam para a frente
    // a mochila e as alças vão com a concha; enrolando, a mochila encolhe para trás da casca e as duas somem antes de
    // virar bola. A mochila vai um tiquinho atrasada no andar e no pulo (gira em volta da boca dela, entre as alças).
    // (a mochila encolhe para o meio da concha, sem esmaecer: com c = .4 ela já está toda atrás da casca, e nunca sobra
    // por baixo nem por cima dela; as alças, por cima da casca, esmaecem depressa)
    const mo = n2(1 - lim((c - .05) / .25, 0, 1)), km = n3(1 - .6 * c);
    q['mochilaA.transform'] = `${casco} translate(150 ${CASCO.cy}) scale(${km}) translate(-150 -${CASCO.cy}) ` +
      `translate(0 ${n1(lim(p.mochilaY, -4, 4))}) rotate(${n2(lim(p.mochilaGiro, -3, 3))} 150 124)`;
    q['mochilaA.display'] = vivo;
    q['alcasA.transform'] = q['alcasB.transform'] = casco; q['alcasA.opacity'] = q['alcasB.opacity'] = mo;
    const furo = elipse(150, mix(FURO.cy, FURO_BOLA.cy, c), mix(FURO.rx, FURO_BOLA.rx, c), mix(FURO.ry, FURO_BOLA.ry, c));
    q['frente.d'] = q['frenteC.d'] = FORA + ' ' + furo;
    q['borda.d'] = q['bordaT.d'] = furo; q['escuro.d'] = furo;
    q['escuro.opacity'] = n2(lim((c - .85) / .15, 0, 1));              // por dentro da casca que fecha é escuro
    // os braços saem de baixo da casca: são recortados pelo que NÃO é casca (fora dela ou dentro do furo)
    q['naoA.transform'] = q['naoB.transform'] = q['furoH.transform'] = casco; q['naoB.d'] = q['furoH.d'] = furo;
    // a bola: o escudo do rabo sobe e encaixa; com a frestinha aberta, o olho espia de um lado para o outro
    // (a frestinha: o escudinho sobe e o do rabo desce um pouco; o olho fica entre os dois)
    const es = lim(p.espia, 0, 1);
    q['escRabo.transform'] = `translate(0 ${n1(30 * (1 - enc) + 4 * es)})`;
    q['espiaOlho.transform'] = `translate(${n1(150 + 10 * lim(p.espiaX, -1, 1))} 237)`; q['espiaOlho.opacity'] = n2(lim(es * 3, 0, 1));

    // pernas: os pés recolhem para dentro da casca quando enrola
    const noCorpo = (x, y) => { const g = girar(x, y, 150, 270, tr); return [g[0] + bx, g[1] + by]; };
    Qc.perna(q, 'E', noCorpo(137, 254), 130 + 8 * c + p.peEX, 276 - 18 * c + p.peEY, 276, 12);
    Qc.perna(q, 'D', noCorpo(163, 254), 170 - 8 * c + p.peDX, 276 - 18 * c + p.peDY, 276, 12);
    q['barriga.transform'] = `translate(150 270) scale(${n3(1 - .2 * c)} ${n3(1 - .35 * c)}) translate(-150 -270)`;

    // braços: saem de baixo da borda da casca; no susto as mãos sobem para o peito, e enrolando entram
    // (os ombros vão junto com a concha, para não ficarem para fora da bola)
    const cb = lim(c * 1.6, 0, 1), oy = ocy + (178 + 6 * sobe * solto - 5 * sobe - CASCO.cy) * sy;
    Qc.braco(q, 'e', [150 - 44 * sx, oy], mix(p.eX, 144, cb), mix(p.eY, 198, cb), p.eCurva, p.eGira);
    Qc.braco(q, 'd', [150 + 44 * sx, oy], mix(p.dX, 156, cb), mix(p.dY, 198, cb), p.dCurva, p.dGira);
    q['une.transform'] = `rotate(${n1(16 * p.dedos)})`; q['und.transform'] = `rotate(${n1(-16 * p.dedos)})`;

    // a cabeça: gira no pescoço; no susto afunda nos ombros; enrolando mergulha na abertura e o escudinho a tampa
    // (a cabeça encolhe indo para o meio da abertura; o escudinho escorrega por cima dela e fica tampando)
    const cab = `translate(${n1(p.cabX * solto)} ${n1((p.cabY + 9 * sobe) * solto)}) rotate(${n2((p.cabRot + tr * .4) * solto)} 150 152)`;
    q['cabCurva.transform'] = `translate(150 ${n1(mix(118, BOCA_BOLA, c))}) scale(${n3(1 - .6 * c)}) translate(-150 -118)`;
    q['cab.transform'] = cab; q['escCab.transform'] = cab;
    const ky = mix(1, 1.1, c) * (1 - .22 * enc);
    q['escCurva.transform'] = `translate(150 ${n1(mix(ESC[1], BOCA_BOLA - 2, c) - 6 * enc - 8 * lim(p.espia, 0, 1))}) ` +
      `scale(${n3(mix(1, .875, c))} ${n3(ky)}) translate(-${ESC[0]} -${ESC[1]})`;
    // (as orelhas deitam e somem sob o escudinho)
    const ko = n3(1 - .8 * c);
    q['orelhaE.transform'] = `rotate(${n2(p.orelhaE + 50 * c)} 120 90) translate(120 90) scale(${ko}) translate(-120 -90)`;
    q['orelhaD.transform'] = `rotate(${n2(p.orelhaD - 50 * c)} 180 90) translate(180 90) scale(${ko}) translate(-180 -90)`;
    const pal = v => Math.max(v, e);
    const pp = e > 0 ? Object.assign({}, p, { fecCurva: mix(p.fecCurva, .25, e) }) : p;
    Qc.olho(q, 'E', 130, 116, pp, pal(p.palE)); Qc.olho(q, 'D', 170, 116, pp, pal(p.palD));
    q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
    q['sobs.opacity'] = n2(lim(p.sobOp, 0, 1) * (1 - e));
    q['sobE.transform'] = `translate(130 ${n1(98 + p.sobEy)}) rotate(${n2(p.sobEr)})`;
    q['sobD.transform'] = `translate(170 ${n1(98 + p.sobDy)}) rotate(${n2(p.sobDr)})`;
    const vg = lim(p.vergonha, 0, 1);
    q['cora.opacity'] = n2(lim(p.corar + .3 * vg, 0, 1)); q['riscos.opacity'] = n2(vg);
    // o focinho comprido aponta para onde ele olha (dá o jeito de três-quartos)
    // (enrolando, a cabeça abaixa para a frente e o focinho encurta: aponta para quem olha)
    const fx = mix(150 + p.focX + .9 * lim(p.olharX, -6, 6), 150, c), fy = mix(160 + p.focY + .5 * lim(p.olharY, -5.5, 5.5), 134, c);
    const lados = `M134 128 C 136 144 ${n1(fx - 6)} ${n1(fy - 3)} ${n1(fx)} ${n1(fy + 3)} C ${n1(fx + 6)} ${n1(fy - 3)} 164 144 166 128`;
    q['focinho.d'] = lados + ' Q 150 119 134 128 Z'; q['focinhoL.d'] = lados;
    q['nariz.transform'] = `translate(${n1(fx)} ${n1(fy - 4)})`;
    Qc.boca(q, p, fx, fy + 5, .55);
    return q;
  }

  // ---------------------------------------------------------------- o SVG
  function molde(q, d, vivo, id) {
    const a = atributos(q, vivo);
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const cont5 = `stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const bracoSvg = L => Dd.membro(a, L + 'B', C.peleEsc, 14) + `<g${a(L + 'M', 'transform')}>` +
      MAOS.map(tp => `<g${vivo ? ` data-p="${L}Mao_${tp}"` : ''} display="${tp === d[L + 'Mao'] ? 'inline' : 'none'}">${maoSvg(tp, L, a)}</g>`).join('') + `</g>`;
    const pe = L => `<g${a('pe' + L, 'transform')}><ellipse rx="15.5" ry="8.6" fill="${C.peleEsc}" ${cont5}/>` +
      [-8, 0, 8].map(x => `<ellipse cx="${x}" cy="5" rx="2.5" ry="3.3" fill="${C.unha}" stroke="${T}" stroke-width="1.8"/>`).join('') + `</g>`;
    const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const olho = L => `<g${a('ol' + L, 'transform', 'opacity')}><g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
      `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.pele}"/>` +
      `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g></g>` +
      `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="5.6" stroke-linecap="round"/>`;
    const orelha = (L, x, rot) => `<g${a('orelha' + L, 'transform')}><ellipse cx="${x}" cy="70" rx="10.5" ry="18" transform="rotate(${rot} ${x} 70)" fill="${C.pele}" ${cont5}/>` +
      `<ellipse cx="${x}" cy="72" rx="5" ry="11" transform="rotate(${rot} ${x} 72)" fill="${C.orelhaIn}"/></g>`;
    const escudo = `<path d="${ESCUDO}" fill="${C.casca}" ${cont5}/><path d="${ESCUDO_ESC}" fill="${C.escama}" opacity=".55"/>` +
      `<ellipse cx="134" cy="72" rx="7" ry="3" transform="rotate(-25 134 72)" fill="#fff" opacity=".4"/>`;
    // a mochila mora em três lugares (atrás da concha, as alças embaixo da borda e as alças por cima da casca): no vivo,
    // os três com data-p="mochila_sim" (o motor mostra e esconde juntos); parado, só entram com ela vestida
    const veste = s => vivo ? `<g data-p="mochila_sim" display="${d.mochila === 'sim' ? 'inline' : 'none'}">${s}</g>` : (d.mochila === 'sim' ? s : '');
    return `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath><clipPath id="${id}b"><path${a('bocaC', 'd')}/></clipPath>` +
      `<clipPath id="${id}e"><path d="${FORA}"/></clipPath><clipPath id="${id}f"><path${a('frenteC', 'd')} clip-rule="evenodd"/></clipPath>` +
      `<clipPath id="${id}n"><path${a('naoA', 'transform')} d="M-400 -400 H 700 V 700 H -400 Z ${FORA}" clip-rule="evenodd"/><path${a('naoB', 'transform', 'd')}/></clipPath>` +
      `<clipPath id="${id}h"><path${a('furoH', 'transform', 'd')}/></clipPath>` +
      `<clipPath id="${id}m"><rect width="300" height="${ALCA_CORTE}"/></clipPath>` +
      `<g id="${id}t">${TEXTURA}</g></defs>` +
      `<ellipse${a('sombra', 'rx', 'opacity')} cx="150" cy="${CHAO}" ry="9" fill="rgba(58,42,90,.18)"/>` +
      `<g${a('tudo', 'transform')}><g${a('forma', 'transform')}>` +
      // atrás: o rabo de casca e a concha (o contorno por baixo do recheio, para ficar da mesma grossura que o da frente;
      // sem textura: a de trás quase nunca aparece, a barriga e a casca da frente cobrem)
      `<g${a('corpoA', 'transform')}>` +
      veste(`<g${a('mochilaA', 'transform', 'display')}>${MOCHILA}</g>`) +
      `<g${a('rabo', 'transform', 'display')}><path d="${RABO}" fill="${C.casca}" ${cont5}/><path d="${RABO_ANEIS}" fill="none" stroke="${C.escama}" stroke-width="3" stroke-linecap="round"/></g>` +
      `<g${a('cascoA', 'transform')}><path d="${FORA}" fill="${C.casca}" stroke="${T}" stroke-width="12" paint-order="stroke"/></g></g>` +
      // pernas curtas com unhas
      `<g${a('pernas', 'display')}>` + Dd.membro(a, 'pnE', C.peleEsc, 15) + Dd.membro(a, 'pnD', C.peleEsc, 15) + pe('E') + pe('D') + `</g>` +
      `<g${a('corpoB', 'transform')}>` +
      `<g${a('vivoB', 'display')}>` +
      // a barriga mole, rosada (só aparece na frente)
      `<g${a('barriga', 'transform')}><ellipse cx="150" cy="204" rx="54" ry="64" fill="${C.pele}" ${cont}/>` +
      `<ellipse cx="150" cy="216" rx="31" ry="36" fill="${C.barriga}"/>` +
      `<path d="M138 196 q 12 4 24 0 M136 220 q 14 4 28 0 M140 242 q 10 3 20 0" fill="none" stroke="${C.peleEsc}" stroke-width="2.6" stroke-linecap="round" opacity=".7"/></g>` +
      // as alças no peito (a ponta de baixo entra embaixo da borda da casca, que vem depois)
      veste(`<g${a('alcasA', 'transform', 'opacity')}>${ALCAS}</g>`) +
      `</g>` +
      // por dentro da casca, escuro (aparece quando ela fecha)
      `<g${a('cascoI', 'transform')}><path${a('escuro', 'd', 'opacity')} fill="${C.dentro}"/></g>` +
      // as peças da bola: o olho na frestinha e o escudo do rabo que encaixa por baixo do da cabeça
      `<g${a('bolaX', 'display')} clip-path="url(#${id}h)">` +
      `<g${a('espiaOlho', 'transform', 'opacity')}><ellipse rx="8.6" ry="8.4" fill="${T}"/><ellipse cy="1.6" rx="6.4" ry="6.4" fill="${C.iris}"/>` +
      `<ellipse cy="1" rx="4.2" ry="4.4" fill="${C.pupila}"/><circle cx="2.8" cy="-2.6" r="2.6" fill="#fff"/></g>` +
      // (o de cima do escudo do rabo tem o mesmo recorte em V da ponta do escudinho: os dois se encaixam)
      `<g${a('escRabo', 'transform')}><path d="M116 274 L 118 232 C 128 236 140 240 150 244 C 160 240 172 236 182 232 L 184 274 Z" fill="${C.casca}" ${cont5}/>` +
      `<path d="M126 247 Q 150 257 174 247 M128 256 Q 150 265 172 256" fill="none" stroke="${C.escama}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M136 250.5 a 2.6 2.4 0 1 0 5.2 0 a 2.6 2.4 0 1 0 -5.2 0 M158.8 250.5 a 2.6 2.4 0 1 0 5.2 0 a 2.6 2.4 0 1 0 -5.2 0" fill="${C.escama}" opacity=".55"/></g>` +
      `</g>` +
      // a concha da frente: a casca com o furo da abertura, as cintas e a borda grossa (a espessura da concha)
      // (tudo recortado pela concha: o furo passa dela em cima e embaixo)
      `<g${a('cascoB', 'transform')}><g clip-path="url(#${id}e)"><path${a('frente', 'd')} fill="${C.casca}" fill-rule="evenodd"/>` +
      `<g clip-path="url(#${id}f)"><use href="#${id}t"${a('texB', 'transform')}/></g>` +
      `<path${a('bordaT', 'd')} fill="none" stroke="${T}" stroke-width="13"/><path${a('borda', 'd')} fill="none" stroke="${C.borda}" stroke-width="6"/></g></g>` +
      `<g${a('vivoC', 'display')}>` +
      // as alças de novo, por cima da casca (só a parte de cima: do ombro até dentro da abertura), embaixo da cabeça
      veste(`<g${a('alcasB', 'transform', 'opacity')}><g clip-path="url(#${id}m)">${ALCAS}</g></g>`) +
      // a cabeça pequena, por cima da casca (a casca cobre os ombros e passa por trás do pescoço)
      `<g${a('cabCurva', 'transform')}><g${a('cab', 'transform')}>` +
      orelha('E', 110, -24) + orelha('D', 190, 24) +
      `<ellipse cx="150" cy="118" rx="42" ry="38" fill="${C.pele}" ${cont}/>` +
      `<ellipse cx="122" cy="104" rx="7" ry="3.4" transform="rotate(-40 122 104)" fill="#fff" opacity=".3"/>` +
      `<g${a('cora', 'opacity')} fill="${C.bochecha}"><ellipse cx="117" cy="135" rx="9" ry="5.5" opacity=".75"/><ellipse cx="183" cy="135" rx="9" ry="5.5" opacity=".75"/></g>` +
      `<path${a('riscos', 'opacity')} d="M110 136 l 3 -5 M116 137 l 3 -5 M122 136 l 3 -5 M176 136 l 3 -5 M182 137 l 3 -5 M188 136 l 3 -5" fill="none" stroke="${C.risco}" stroke-width="2.2" stroke-linecap="round"/>` +
      olho('E') + olho('D') +
      `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="5.6" stroke-linecap="round"><path d="M120 120 Q 130 106 140 120"/><path d="M160 120 Q 170 106 180 120"/></g>` +
      `<g${a('sobs', 'opacity')} fill="none" stroke="${T}" stroke-width="4.4" stroke-linecap="round">` +
      `<path${a('sobE', 'transform')} d="M-10 1 Q 0 -4 10 1"/><path${a('sobD', 'transform')} d="M-10 1 Q 0 -4 10 1"/></g>` +
      // o focinho comprido e pontudo, com o narizinho na ponta e a boca logo embaixo
      `<path${a('focinho', 'd')} fill="${C.focinho}"/>` +
      `<path d="M141 138 q 9 3 18 0 M143 145 q 7 2.4 14 0" fill="none" stroke="${C.peleEsc}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>` +
      `<path${a('focinhoL', 'd')} fill="none" stroke="${T}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g${a('nariz', 'transform')}><ellipse rx="6.4" ry="4.6" fill="${C.nariz}" stroke="${T}" stroke-width="2.4"/><ellipse cx="-2" cy="-1.5" rx="2.2" ry="1.1" fill="#fff" opacity=".55"/></g>` +
      `<path${a('boca', 'd')} fill="${C.boca}"/>` +
      `<g clip-path="url(#${id}b)"><ellipse${a('lingua', 'cy', 'rx', 'ry', 'opacity')} cx="150" fill="${C.lingua}"/></g>` +
      `<path${a('bocaT', 'd')} fill="none" stroke="${T}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>` +
      `</g></g>` +
      // as mãozinhas juntas na frente da barriga (saem de baixo da borda da casca)
      `<g clip-path="url(#${id}n)">` + bracoSvg('e') + bracoSvg('d') + `</g>` +
      `</g>` +
      // o escudinho da cabeça (segue a cabeça; com ele bola, tampa a abertura e levanta para o olho espiar)
      `<g${a('escCurva', 'transform')}><g${a('escCab', 'transform')}>${escudo}</g></g>` +
      `</g></g></g>`;
  }

  /** As orelhas tremem de vez em quando; com ele bola há um tempo, às vezes um olhinho espia pela frestinha. */
  function vida(p, t, dt, mem) {
    if (mem.proxOrelha == null) mem.proxOrelha = t + 3 + acaso() * 4;
    if (mem.orelhaT == null && t >= mem.proxOrelha) { mem.orelhaT = t; mem.orelhaLado = acaso() < .5 ? 'E' : 'D'; }
    if (mem.orelhaT != null) {
      const u = (t - mem.orelhaT) / .45;
      if (u >= 1) { mem.orelhaT = null; mem.proxOrelha = t + 4 + acaso() * 6; }
      else p['orelha' + mem.orelhaLado] += 10 * Math.sin(u * Math.PI * 3) * (1 - u) * (mem.orelhaLado === 'E' ? -1 : 1);
    }
    if (p.enrola < .97) { mem.bolaDesde = null; mem.espiaT = null; return; }
    if (mem.bolaDesde == null) { mem.bolaDesde = t; mem.proxEspia = t + 2.5 + acaso() * 2; }
    if (mem.espiaT == null && t >= mem.proxEspia) mem.espiaT = t;
    if (mem.espiaT != null) {
      const u = t - mem.espiaT;
      if (u >= 1.6) { mem.espiaT = null; mem.proxEspia = t + 3 + acaso() * 4; return; }
      p.espia += chaves(u, [[0, 0], [.18, 1], [1.35, 1], [1.6, 0]]);
      p.espiaX += chaves(u, [[.18, -1], [.5, -1], [.7, 1], [1.2, 1]]);
    }
  }
  /** As orelhas e o rabo vão atrasados com a cabeça e o corpo. */
  function arrasto(p, dt, mem) {
    const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY - p.cabY, lado = p.corpoX + p.inclina * 2;
    if (mem.cab == null) { mem.cab = giro; mem.alt = altura; mem.lado = lado; mem.vCab = 0; mem.vAlt = 0; mem.vLado = 0; }
    const vc = (giro - mem.cab) / dt, va = (altura - mem.alt) / dt, vl = (lado - mem.lado) / dt;
    mem.cab = giro; mem.alt = altura; mem.lado = lado;
    const f = Math.min(1, dt * 9);
    mem.vCab += (lim(vc, -160, 160) - mem.vCab) * f; mem.vAlt += (lim(va, -260, 260) - mem.vAlt) * f; mem.vLado += (lim(vl, -200, 200) - mem.vLado) * f;
    p.orelhaE += -mem.vCab * .08 - mem.vAlt * .05; p.orelhaD += -mem.vCab * .08 + mem.vAlt * .05;
    p.rabo += -mem.vLado * .12;
    // a mochila: balança um tiquinho para o lado contrário do passo e fica para baixo quando ele sobe
    p.mochilaGiro += -mem.vLado * .015; p.mochilaY += -mem.vAlt * .02;
  }

  // ---------------------------------------------------------------- o toque
  const estados = new WeakMap();
  /** A reação ao toque (ver o topo). boneco = o controle de PC.boneco.criar('bolota', ...). */
  function reacao(boneco) {
    const som = PC.som || {}, agora = performance.now(), vel = PC.config && PC.config.rapido ? 3 : 1;
    let e = estados.get(boneco);
    if (!e) { e = { timers: [], bola: [0, 0], ocupadoAte: 0, par: 0, volta: 'normal', nome: '' }; estados.set(boneco, e); }
    const emBola = agora >= e.bola[0] && agora < e.bola[1];
    if (!emBola && agora < e.ocupadoAte) return false;                    // virando bola ou desenrolando
    e.timers.forEach(clearTimeout); e.timers = [];
    const depois = (ms, fn) => e.timers.push(setTimeout(fn, ms / vel));
    const tocar = nome => () => { if (som[nome]) som[nome](); };
    if (boneco.poseAtual.charAt(0) !== '_') e.volta = boneco.poseAtual;
    e.par = 1 - e.par;
    let fim;
    if (emBola) {
      e.nome = e.par ? '_quica' : '_quica2';
      e.bola = [agora, agora + QUIQUE_BOLA / vel]; e.ocupadoAte = agora + (QUIQUE_BOLA + 400) / vel;
      depois(260, tocar('tambor'));
      depois(1600 - 420 + 300, tocar('bolota'));
      fim = FIM_TOQUE - 420 + 300;
    } else {
      e.nome = e.par ? '_toque' : '_toque2';
      e.bola = [agora + 330 / vel, agora + 1300 / vel]; e.ocupadoAte = agora + 1700 / vel;
      depois(150, tocar('enrolar'));
      depois(1600, tocar('bolota'));
      fim = FIM_TOQUE;
    }
    boneco.pose(e.nome);
    depois(fim + 50, () => { if (boneco.poseAtual === e.nome) boneco.pose(e.volta); });
    return true;
  }

  const def = PC.boneco.especie('bolota', {
    viewBox: '0 0 300 300',
    P0,
    molas: {
      'eX eY eCurva eGira dX dY dCurva dGira': [15, .62],
      'cabX cabY cabRot troncoRot inclina corpoX corpoY': [13, .66],
      'pulo agacha': [17, .7],
      'olharX olharY palE palD feliz olhoEsc fecCurva sobOp sobEy sobDy sobEr sobDr corar vergonha': [22, .9],
      'bLarg bSorriso bAbre bO': [58, .85],
      'peEX peEY peDX peDY': [16, .7],
      'orelhaE orelhaD rabo focX focY ombros dedos resp': [11, .55],
      'enrola': [7, 1], 'encolhe': [18, 1],                       // sem passar do ponto: a troca de desenho não pisca
      'bolaY bolaAch bolaGiro espia espiaX': [14, .8],
    },
    discretos: { eMao: 'mao', dMao: 'mao', mochila: 'nao' },
    maoSolta: 230,
    bocas: [[.2, 9, 0], [.45, 10, .15], [.7, 9.5, .4], [.4, 7, 1], [.25, 11, 0], [.55, 8, .7], [0, 9.5, 0]],
    visemas: { A: [0, 9, 0], B: [.2, 10, 0], C: [.5, 11, .1], D: [.8, 10.5, .2], E: [.55, 8, .75], F: [.3, 6, 1], G: [.14, 10.5, 0], H: [.4, 10, 0], X: [0, 10, 0] },
    poses: POSES,
    andar,
    quadro,
    molde,
    vida,
    arrasto,
    manias: [
      // olha para os lados, tímido (e volta a olhar para baixo)
      [2.4, (u, o) => { const k = Math.sin(Math.PI * u / 2.4), s = Math.sin(u * 2.7); o.olharX = 5 * s * k; o.olharY = -2.5 * k; o.cabRot = 5 * s * k; o.cabY = -1.5 * k; }],
      // mexe os dedinhos (as unhas), olhando para eles
      [1.8, (u, o) => { const k = Math.sin(Math.PI * u / 1.8); o.dedos = k * Math.sin(u * 22); o.eY = -4 * k; o.dY = -4 * k; o.olharY = 1.5 * k; o.olharX = 2.5 * k; o.cabY = 1.5 * k; }],
      // encolhe os ombros e solta
      [1.3, (u, o) => { const k = chaves(u, [[0, 0], [.25, 1], [.75, 1], [1.05, 0]]); o.ombros = k; o.bSorriso = -.3 * k; o.olharY = 1 * k; }],
      [2.4, (u, o) => { const k = Math.sin(Math.PI * u / 2.4), s = Math.sin(u * 2.7 + 3.1); o.olharX = 5 * s * k; o.cabRot = 5 * s * k; }],
      [1.8, (u, o) => { const k = Math.sin(Math.PI * u / 1.8); o.dedos = k * Math.sin(u * 18 + 1); o.eY = -3 * k; o.dY = -3 * k; o.olharY = 1.5 * k; }],
      [1.3, (u, o) => { const k = chaves(u, [[0, 0], [.2, 1], [.6, 1], [.9, 0]]); o.ombros = k; }],
      // espirra e se enrola por um instante (a mais rara: uma em sete)
      [2.6, (u, o) => {
        const ms = u * 1000;
        const ar = chaves(ms, [[0, 0], [420, 1], [520, 0]]), at = chaves(ms, [[470, 0], [540, 1], [680, 0]]);
        o.focY = -7 * ar + 5 * at; o.cabY = -3 * ar + 7 * at; o.palE = .5 * ar + at; o.palD = .5 * ar + at;
        o.bAbre = .35 * ar + .5 * at; o.bO = .6 * ar; o.olharY = -2 * ar; o.agacha = .06 * at;
        o.encolhe = chaves(ms, [[540, 0], [620, 1], [1800, 1], [2100, 0]]);
        o.enrola = chaves(ms, [[580, 0], [820, 1], [1500, 1], [1950, 0]]);
        const v = chaves(ms, [[1900, 0], [2100, .8], [2400, .8], [2600, 0]]);
        o.vergonha = v; o.olharX = -2 * v;
      }],
    ],
    reacao,
  });
  PC.boneco.reacoes = PC.boneco.reacoes || {};
  PC.boneco.reacoes.bolota = def.reacao;
})();
