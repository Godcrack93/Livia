/* Mundo da Pipoca — os PAIS DA PIPOCA, personagens vivos do motor de bonecos (js/boneco.js): a MAMÃE CANJICA e o PAPAI
   PAÇOCA. Saguis como a filha (CAPITULO-1.md, "A introdução e os pais"): a mesma cabeça da Pipoca — tufos brancos de
   pipoca estourada nas orelhas, gorrinho de pelo escuro com topetinho, mancha branca na testa, máscara clara em volta dos
   olhos e do focinho — num corpo de adulto (cabeça menor em relação ao corpo, tronco e pernas compridos) e o rabo
   comprido de anéis. Regra do mundo: os ADULTOS USAM ROUPA (como a Capi) e as crianças, não.
     Canjica: o pelo um tom mais claro e dourado que o da Pipoca, os cílios compridos, uma flor de ipê presa no tufo da
              direita e o VESTIDO DE BOLINHAS cor-de-rosa, com a fita na cintura.
     Paçoca:  o pelo um tom mais escuro, um pouco maior, as sobrancelhas grossas sempre à mostra e o MACACÃO
              JEANS (as alças com botões amarelos, o peitilho com bolso e as pernas da calça).
   Uns 1,4× a altura da Pipoca, no mesmo tamanho de tela por unidade (viewBox 300 × 420, chão em y = 402; a Pipoca é
   250 × 270 e a Capi, 300 × 390).
   A cabeça é desenhada no espaço da cabeça da Pipoca (o queixo em (150, 196)) e encolhida (CAB_K) em volta do queixo.
   Poses: normal, solta, acena, fala, aponta, feliz, palmas, pensa, surpresa, joia, carinho, abraca, carrega (os braços
   para cima, segurando uma caixa), sentada; e o ciclo de andar. */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Dd = B.desenho, Qc = B.contas;
  const { T, lim, n1, n2, n3, girar, atributos } = B;
  const CHAO = 402;
  const MAOS = ['mao', 'aberta', 'dedo', 'punho', 'joia'];
  const CAB_K = .84;                                     // a cabeça do adulto, em relação à da Pipoca
  const DESCE = 10;                                      // quanto a cabeça desce para assentar nos ombros

  // ======================================================================== o que muda de um para o outro
  const PAIS = {
    canjica: {
      C: { pelo: '#C78A4E', escuro: '#74482B', creme: '#FFE9CC', branco: '#FFFAF0', tufoSombra: '#E6D6BE', manteiga: '#FFE9A6',
        pele: '#F6C6A2', peleEscura: '#E3A27C', bochecha: '#FF9CAB', boca: '#4A1F2A', lingua: '#FF8C8C', iris: '#B46F26', pupila: '#22152F' },
      TRONCO: 'M150 186 C 180 186 196 222 198 268 C 200 312 182 332 150 332 C 118 332 100 312 102 268 C 104 222 120 186 150 186 Z',
      ombros: [116, 184], quadris: [136, 164], pes: [128, 172], larguraBraco: 17, larguraPerna: 21,
    },
    pacoca: {
      C: { pelo: '#A86A39', escuro: '#56362A', creme: '#FFE2BE', branco: '#FFFAF0', tufoSombra: '#E6D6BE', manteiga: '#FFE9A6',
        pele: '#F0BC96', peleEscura: '#D99A72', bochecha: '#FF9CAB', boca: '#4A1F2A', lingua: '#FF8C8C', iris: '#9C5E22', pupila: '#22152F',
        jeans: '#4D8FE0', jeansEsc: '#2F6CC0', jeansLuz: '#8EC0F5', botao: '#FFC93C' },
      TRONCO: 'M150 184 C 184 184 204 222 206 270 C 208 316 188 336 150 336 C 112 336 92 316 94 270 C 96 222 116 184 150 184 Z',
      ombros: [113, 187], quadris: [134, 166], pes: [125, 175], larguraBraco: 18, larguraPerna: 23,
    },
  };

  const P0 = {
    pulo: 0, agacha: 0, inclina: 0,
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0,
    cabX: 0, cabY: 0, cabRot: 0,
    olharX: 0, olharY: 0, palE: .12, palD: .12, feliz: 0, olhoEsc: .92, fecCurva: -1,
    sobOp: 0, sobEy: 0, sobDy: 0, sobEr: 0, sobDr: 0, corar: .5,
    bLarg: 12.5, bSorriso: 1, bAbre: 0, bO: 0,
    eX: 98, eY: 300, eCurva: 12, eGira: 0, dX: 202, dY: 300, dCurva: 12, dGira: 0,
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    raboAng: 0, raboCurl: 0, raboOnda: 0, raboFase: 0, tufoE: 0, tufoD: 0, topete: 0,
    notas: 0, coracoes: 0,
  };

  // ======================================================================== poses (ombros em ~ (110, 212) e (190, 212))
  const POSES = {
    normal: { p: { eX: 104, eY: 298, eCurva: 14, dX: 196, dY: 298, dCurva: 14 }, vagueia: true },
    solta: { p: {}, vagueia: true },
    fala: {
      p: { dX: 240, dY: 232, dCurva: 16, cabRot: 2, bSorriso: 1.1, corpoX: 1 }, d: { dMao: 'aberta' },
      ciclo(t, o) { o.dX = 4 * Math.sin(t * 3.1); o.dY = 6 * Math.sin(t * 4.3 + 1); o.dGira = 9 * Math.sin(t * 3.1 + .6); },
    },
    aponta: {
      p: { dX: 262, dY: 214, dCurva: 8, olharX: 4, cabRot: 3.5, cabX: 2, corpoX: 3, troncoRot: 2.5, bSorriso: 1.15 }, d: { dMao: 'dedo' },
      ciclo(t, o) { const k = Math.max(0, Math.sin(t * 5.2)); o.dX = 5 * k; o.dY = -1 * k; },
    },
    acena: {
      p: { dX: 236, dY: 150, dCurva: 15, cabRot: 4, bAbre: .5, bLarg: 13.5, corpoX: -2 }, d: { dMao: 'aberta' },
      ciclo(t, o) { const a = 18 * Math.sin(t * 9), v = girar(22, -44, 0, 0, a); o.dX = v[0] - 22; o.dY = v[1] + 44; o.dGira = a * .6; o.cabRot = 1.4 * Math.sin(t * 4.5); o.raboOnda = 6; o.raboFase = t * 4; },
    },
    feliz: {
      p: { eX: 56, eY: 178, eCurva: 14, dX: 244, dY: 178, dCurva: 14, feliz: 1, bAbre: .8, bLarg: 14, corar: .9 }, d: { eMao: 'aberta', dMao: 'aberta' },
      ciclo(t, o) { o.eGira = 11 * Math.sin(t * 8); o.dGira = -11 * Math.sin(t * 8); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -2 * Math.abs(Math.sin(t * 4)); o.raboOnda = 10; o.raboFase = t * 6; },
    },
    palmas: {
      p: { eX: 138, eY: 250, eCurva: 24, dX: 162, dY: 250, dCurva: 24, feliz: 1, bAbre: .7, bLarg: 13.5, corar: .85 },
      calma: .4,
      ciclo(t, o) { const g = 12 * (.5 + .5 * Math.cos(Math.PI * 2 * t / .36)); o.eX = -g; o.dX = g; o.eY = -g * .3; o.dY = -g * .3; o.corpoY = -2.5 * (1 - g / 12); o.cabRot = 3 * Math.sin(t * 3.1); },
    },
    pensa: {
      p: { dX: 168, dY: 206, dCurva: 34, olharX: -3.2, olharY: -4.2, cabRot: -5, bLarg: 8, bSorriso: .55, sobOp: 1, sobEy: 1, sobEr: 5, sobDy: -4.5, sobDr: 8,
        eX: 104, eY: 298, eCurva: 14, corpoX: -2, peDX: -6 },
      d: { dMao: 'punho' },
      ciclo(t, o) { o.olharX = 1.4 * Math.sin(t * .9); o.cabRot = 1.6 * Math.sin(t * 1.1); },
    },
    surpresa: {
      p: { eX: 112, eY: 192, eCurva: 26, dX: 188, dY: 192, dCurva: 26, olhoEsc: 1.04, palE: 0, palD: 0, sobOp: 1, sobEy: -5, sobDy: -5,
        bLarg: 7, bSorriso: 0, bAbre: .8, bO: 1, cabY: -2, corar: .7, tufoE: -8, tufoD: 8, topete: 6 },
      d: { eMao: 'aberta', dMao: 'aberta' }, entrada: 'pulinho',
    },
    joia: {
      // (a mão ACIMA do ombro: o antebraço sobe e o polegar fica para cima; mais baixa, o cotovelo virava e o joinha deitava)
      p: { dX: 240, dY: 198, dCurva: 10, dGira: 33, palD: 1, fecCurva: 1, cabRot: 5, bAbre: .5, bLarg: 13, bSorriso: 1.1, corar: .8, corpoX: 2 },
      d: { dMao: 'joia' },
      ciclo(t, o) { o.dY = -5 * Math.abs(Math.sin(t * 4)); },
    },
    carinho: {
      p: { eX: 140, eY: 268, eCurva: 30, dX: 160, dY: 264, dCurva: 30, palE: 1, palD: 1, fecCurva: 1, corar: 1, bLarg: 11, bSorriso: 1.35, cabRot: -5, coracoes: 1 },
      ciclo(t, o) { const s = Math.sin(t * 2.2); o.corpoX = 4 * s; o.troncoRot = 3 * s; o.cabRot = 2.5 * Math.sin(t * 2.2 + .8); },
    },
    /** os braços abertos, chamando para um abraço */
    abraca: {
      p: { eX: 48, eY: 250, eCurva: 18, dX: 252, dY: 250, dCurva: 18, feliz: 1, bAbre: .6, bLarg: 14, corar: .9, cabRot: -3 }, d: { eMao: 'aberta', dMao: 'aberta' },
      ciclo(t, o) { const s = Math.sin(t * 3); o.eY = 6 * s; o.dY = 6 * s; o.corpoX = 2 * s; },
    },
    /** o abraço de verdade, abaixado, com quem está do lado DIREITO (abracaD) ou do ESQUERDO (abracaE): os joelhos dobram,
     *  o corpo inclina para a pessoa, um braço dá a volta por trás dela e o outro vem pela frente; os olhos fecham */
    abracaD: {
      p: { corpoY: 34, inclina: 7, corpoX: 6, dX: 268, dY: 316, dCurva: -8, eX: 196, eY: 318, eCurva: 30, feliz: 1, cabRot: 11, cabX: 6, corar: 1, bSorriso: 1.3, bLarg: 12 }, d: { eMao: 'aberta', dMao: 'aberta' },
      calma: .2, ciclo(t, o) { const s = Math.sin(t * 2.4); o.inclina = 2.2 * s; o.cabRot = 1.5 * s; },
    },
    abracaE: {
      p: { corpoY: 34, inclina: -7, corpoX: -6, eX: 32, eY: 316, eCurva: -8, dX: 104, dY: 318, dCurva: 30, feliz: 1, cabRot: -11, cabX: -6, corar: 1, bSorriso: 1.3, bLarg: 12 }, d: { eMao: 'aberta', dMao: 'aberta' },
      calma: .2, ciclo(t, o) { const s = Math.sin(t * 2.4); o.inclina = 2.2 * s; o.cabRot = 1.5 * s; },
    },
    /** os dois braços para cima, segurando alguma coisa por cima da cabeça (a caixa alta demais do Papai) */
    carrega: {
      p: { eX: 108, eY: 112, eCurva: 10, dX: 192, dY: 112, dCurva: 10, cabRot: 0, olharY: -2, bSorriso: .8, bLarg: 10, corpoY: 2, agacha: .02 }, d: { eMao: 'aberta', dMao: 'aberta' },
      calma: .3,
      ciclo(t, o) { const s = Math.sin(t * 2.4); o.troncoRot = 2.5 * s; o.corpoX = 3 * s; o.eY = 3 * s; o.dY = -3 * s; },
    },
    sentada: {
      p: { corpoY: 18, peEY: -26, peDY: -26, peEX: -16, peDX: 16, eX: 132, eY: 304, eCurva: 22, dX: 168, dY: 304, dCurva: 22, bSorriso: 1.1 },
      vagueia: true, calma: .25,
    },
  };

  /** Um passo de adulto (mais largo e mais calmo que o da Pipoca): os pés sobem um de cada vez e o corpo balança. */
  function andar(t, o) {
    const f = Math.PI * 2 * t / .8, s = Math.sin(f), a = Math.abs(s);
    o.peEY = -14 * Math.max(0, s); o.peDY = -14 * Math.max(0, -s);
    o.peEX = 4 * s; o.peDX = 4 * s;
    o.corpoY = 3 * (1 - a) - 1.5; o.troncoRot = 2 * s; o.corpoX = 2 * s;
    o.cabRot = -1.4 * s; o.cabY = -1.2 * a;
    o.eY = -8 * s; o.dY = 8 * s; o.eX = 3 * s; o.dX = 3 * s;
    o.raboOnda = 8; o.raboFase = f;
  }

  // ======================================================================== desenho
  const CABECA = 'M150 68 C 196 68 222 98 222 132 C 222 170 192 196 150 196 C 108 196 78 170 78 132 C 78 98 104 68 150 68 Z';
  const GORRO = 'M86 101 C 97 81.7 119 68 150 68 C 181 68 203 81.7 214 101 C 211 100 209 101.5 206 103 C 196 109 186 98 176 104 C 166 109 158 104 150 98 C 142 104 134 109 124 104 C 114 98 104 109 94 103 C 91 101.5 89 100 86 101 Z';
  const TOPETE = 'M137 73 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 165 73 Z';
  const TUFO_E = [[74, 108, 21], [51, 126, 22], [57, 156, 21], [86, 138, 26], [40, 143, 13]];
  const TUFO_D = TUFO_E.map(([x, y, r]) => [300 - x, y, r]);
  // o rabo da Pipoca, comprido de adulto: a base atrás do quadril (138, 316) e 1,2× maior
  const RABO = [[134, 298], [76, 308], [32, 272], [42, 220], [48, 188], [30, 168], [14, 180], [0, 191], [9, 212], [27, 205]]
    .map(([x, y]) => [138 + (x - 134) * 1.2, 316 + (y - 298) * 1.2]);
  const NOTAS = [[44, 96, '#9B7BFF'], [258, 80, '#FF8FC2']];
  const CORACOES = [[52, 120, 1.15], [250, 108, 1], [268, 186, .8]];
  const CORACAO = 'M0 8 C -15 -2 -8 -14 0 -6 C 8 -14 15 -2 0 8 Z';
  function rabo(ang, curl, onda, fase) {
    const [bx, by] = RABO[0];
    let pts = RABO.map(([x, y], i) => { const w = Math.pow(i / 9, 1.2); return girar(x, y, bx, by, ang * w + onda * w * Math.sin(fase - i * .6)); });
    const c = pts[3];
    pts = pts.map((p, i) => (i < 4 ? p : girar(p[0], p[1], c[0], c[1], curl * (i - 3) / 6)));
    const s = pts.map(p => n1(p[0]) + ' ' + n1(p[1]));
    return `M${s[0]} C ${s[1]} ${s[2]} ${s[3]} C ${s[4]} ${s[5]} ${s[6]} C ${s[7]} ${s[8]} ${s[9]}`;
  }

  function especie(nome) {
    const K = PAIS[nome], C = K.C, ehPai = nome === 'pacoca';
    const pinta = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${C.manteiga}"/>`;
    const tufo = circulos => circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.branco}" stroke="${T}" stroke-width="6"/>`).join('') +
      circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n1(r - 2.8)}" fill="${C.branco}"/>`).join('');

    function quadro(p, t) {
      const q = {};
      q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 150 ${CHAO}) translate(150 ${CHAO}) ` +
        `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-150 -${CHAO})`;
      const alt = lim(p.pulo / 120, 0, .75);
      q['sombra.rx'] = n1((ehPai ? 96 : 92) * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
      const bx = p.corpoX, by = p.corpoY, tr = p.troncoRot, r = p.resp;
      const noCorpo = (x, y) => { const g = girar(x, y, 150, 322, tr); return [g[0] + bx, g[1] + by]; };
      const rb = rabo(p.raboAng, p.raboCurl, p.raboOnda, p.raboFase);
      q['rabo1.d'] = rb; q['rabo2.d'] = rb; q['rabo3.d'] = rb; q['raboG.transform'] = `translate(${n1(bx)} ${n1(by)})`;
      Qc.perna(q, 'E', noCorpo(K.quadris[0], 318), K.pes[0] + p.peEX, 392 + p.peEY, 392, 66);
      Qc.perna(q, 'D', noCorpo(K.quadris[1], 318), K.pes[1] + p.peDX, 392 + p.peDY, 392, 66);
      q['corpo.transform'] = `translate(${n1(bx)} ${n1(by)}) rotate(${n2(tr)} 150 322) translate(150 336) scale(${n3(1 - .006 * r)} ${n3(1 + .012 * r)}) translate(-150 -336)`;
      const pesc = noCorpo(150, 186 - 1.5 * r);
      q['cab.transform'] = `translate(${n1(pesc[0] - 150 + p.cabX)} ${n1(pesc[1] - 196 + DESCE + p.cabY)}) rotate(${n2(p.cabRot + tr * .4)} 150 196) ` +
        `translate(150 196) scale(${CAB_K}) translate(-150 -196)`;
      Qc.braco(q, 'e', noCorpo(K.ombros[0], 214 - 1.2 * r), p.eX + bx, p.eY + by, p.eCurva, p.eGira);
      Qc.braco(q, 'd', noCorpo(K.ombros[1], 214 - 1.2 * r), p.dX + bx, p.dY + by, p.dCurva, p.dGira);
      q['tufoE.transform'] = `rotate(${n2(p.tufoE)} 94 138)`;
      q['tufoD.transform'] = `rotate(${n2(p.tufoD)} 206 138)`;
      q['topete.transform'] = `rotate(${n2(p.topete)} 150 72)`;
      Qc.olho(q, 'E', 125, 141, p, p.palE); Qc.olho(q, 'D', 175, 141, p, p.palD);
      q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
      // o Papai tem as sobrancelhas grossas sempre à mostra; nas expressões elas mexem mais
      q['sobs.opacity'] = n2(ehPai ? Math.max(.95, lim(p.sobOp, 0, 1)) : lim(p.sobOp, 0, 1));
      q['sobE.transform'] = `translate(125 ${n1(116 + p.sobEy)}) rotate(${n2(p.sobEr)})`;
      q['sobD.transform'] = `translate(175 ${n1(116 + p.sobDy)}) rotate(${n2(p.sobDr)})`;
      q['cora.opacity'] = n2(lim(p.corar, 0, 1));
      const labio = Qc.boca(q, p, 150, 172, 1);
      q['filtro.d'] = `M150 166 L 150 ${n1(Math.max(166.5, labio - 1))}`;
      const no = lim(p.notas, 0, 1), co = lim(p.coracoes, 0, 1);
      q['notas.opacity'] = n2(no); q['coracoes.opacity'] = n2(co);
      NOTAS.forEach(([x, y], i) => { const k = no > .01 ? Math.sin(t * 5 + i * 2.4) : (i ? -.5 : .5); q['nota' + i + '.transform'] = `translate(${x} ${n1(y - 6 * k)}) rotate(${n1(12 * k)}) scale(1.3)`; });
      CORACOES.forEach(([x, y, e], i) => {
        const u = (t * .42 + .25 + i * .31) % 1;
        q['cor' + i + '.transform'] = `translate(${n1(x + 6 * Math.sin(u * 6 + i))} ${n1(y - 40 * u)}) scale(${n2(e * (.55 + .5 * u))})`;
        q['cor' + i + '.opacity'] = n2(Math.sin(Math.PI * u));
      });
      return q;
    }

    /* AS ROUPAS (no grupo do tronco: vão junto quando ele respira e balança) */
    function roupa() {
      if (!ehPai) {
        // o VESTIDO DE BOLINHAS: alcinhas, o corpinho justo, a fita na cintura e a saia rodada, que cobre o alto das pernas
        // (o corpinho é um pouco mais largo que o tronco em toda a altura: nenhum pedaço de pelo aparece do lado)
        const SAIA = 'M100 240 C 126 250 174 250 200 240 C 214 276 220 318 222 358 C 192 372 108 372 78 358 C 80 318 86 276 100 240 Z';
        const CORPINHO = 'M110 204 C 126 196 174 196 190 204 L 204 250 C 172 260 128 260 96 250 Z';
        let s = `<path d="M126 206 L 122 190 M174 206 L 178 190" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M126 206 L 122 190 M174 206 L 178 190" stroke="#FF8FC2" stroke-width="5" stroke-linecap="round"/>`;
        s += `<path d="${SAIA}" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
        s += `<path d="M100 300 C 95 326 92 344 90 360" fill="none" stroke="#FFB3D6" stroke-width="6" stroke-linecap="round" opacity=".8"/><path d="M200 300 C 205 326 208 344 210 360" fill="none" stroke="#E86AA6" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
        s += `<path d="${CORPINHO}" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
        s += [[124, 224], [150, 220], [176, 224], [138, 238], [164, 238], [106, 300], [128, 278], [152, 296], [176, 278], [196, 302], [116, 338], [140, 322], [164, 340], [188, 330], [96, 346], [206, 346], [150, 358]]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff"/>`).join('');
        s += `<path d="M100 248 C 128 258 172 258 200 248" fill="none" stroke="${T}" stroke-width="11" stroke-linecap="round"/><path d="M100 248 C 128 258 172 258 200 248" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"/>`;
        s += `<path d="M178 252 l 12 -10 l 4 14 Z M178 252 l 14 8 l -10 8 Z" fill="#FFC93C" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="178" cy="252" r="5" fill="#FFC93C" stroke="${T}" stroke-width="3.5"/>`;
        return s;
      }
      // o MACACÃO JEANS: a parte de baixo (cobre a barriga e o quadril), o peitilho com bolso, as alças e os botões
      const BAIXO = 'M93 260 C 126 270 174 270 207 260 C 210 316 190 338 150 338 C 110 338 90 316 93 260 Z';
      const PEITO = 'M120 222 H 180 L 184 268 C 164 272 136 272 116 268 Z';
      let s = `<path d="${BAIXO}" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<path d="M96 284 C 126 292 174 292 204 284" fill="none" stroke="${C.jeansLuz}" stroke-width="3" stroke-dasharray="6 7" opacity=".9"/>`;
      s += `<path d="M150 276 V 336" stroke="${C.jeansEsc}" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="${PEITO}" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<path d="M125 228 H 175 L 178 262" fill="none" stroke="${C.jeansLuz}" stroke-width="3" stroke-dasharray="6 7"/>`;
      s += `<rect x="134" y="236" width="32" height="24" rx="5" fill="${C.jeansEsc}" stroke="${T}" stroke-width="3.5"/><path d="M138 242 H 162" stroke="${C.jeansLuz}" stroke-width="2.5" stroke-dasharray="4 5"/>`;
      s += `<path d="M125 226 L 118 196 M175 226 L 182 196" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M125 226 L 118 196 M175 226 L 182 196" stroke="${C.jeans}" stroke-width="9" stroke-linecap="round"/>`;
      s += [[125, 228], [175, 228]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.botao}" stroke="${T}" stroke-width="3.5"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".8"/>`).join('');
      return s;
    }

    function molde(q, d, vivo, id) {
      const a = atributos(q, vivo);
      const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
      const mostra = k => vivo || parseFloat(q[k + '.opacity']) > .02;
      const bracoSvg = L => Dd.membro(a, L + 'B', C.pelo, K.larguraBraco) + `<g${a(L + 'M', 'transform')}>` +
        MAOS.filter(tp => vivo || tp === d[L + 'Mao']).map(tp =>
          `<g${vivo ? ` data-p="${L}Mao_${tp}" display="${tp === d[L + 'Mao'] ? 'inline' : 'none'}"` : ''}>${Dd.mao(tp, C.pele, C.peleEscura)}</g>`).join('') + `</g>`;
      const pe = L => `<g${a('pe' + L, 'transform')}><ellipse cx="${L === 'E' ? -2 : 2}" rx="${ehPai ? 25 : 23}" ry="12" fill="${C.pele}" ${cont}/>` +
        `<path d="${L === 'E' ? 'M-14 -1 v 5.4 M-5 1 v 5.4' : 'M14 -1 v 5.4 M5 1 v 5.4'}" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/></g>`;
      // (a Mamãe tem cílios compridos: três; o Papai, os dois de sempre)
      const cilios = esp => `<path d="${esp ? (ehPai ? 'M11 -10.4 l 4.8 -4 M6.6 -14.4 l 3 -5.2' : 'M11 -10.4 l 6.4 -4.4 M7 -14.2 l 4.2 -6.4 M1.4 -15.8 l 1 -6.6') : (ehPai ? 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2' : 'M-11 -10.4 l -6.4 -4.4 M-7 -14.2 l -4.2 -6.4 M-1.4 -15.8 l -1 -6.6')}" fill="none" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>`;
      const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
        `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
      const olhoSvg = (L, esp) =>
        (!mostra('ol' + L) ? '' : `<g${a('ol' + L, 'transform', 'opacity')}>` + cilios(esp) +
          (vivo
            ? `<g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
              `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.creme}"/>` +
              `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g>`
            : (q['olIn' + L + '.opacity'] === '1' ? globo(L) + `<rect x="-16" y="-17.5" width="32" height="${q['pal' + L + '.height']}" fill="${C.creme}"/>` : '')) + `</g>`) +
        (mostra('fec' + L) ? `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="6.2" stroke-linecap="round"/>` : '');
      // a flor de ipê da Mamãe, presa no tufo da direita
      const flor = `<g transform="translate(238 104) rotate(14)">` + [0, 72, 144, 216, 288].map(g => `<ellipse cx="0" cy="-11" rx="8" ry="11" transform="rotate(${g})" fill="#FFC93C" stroke="${T}" stroke-width="3.5"/>`).join('') +
        `<circle r="6.5" fill="#FF8A3C" stroke="${T}" stroke-width="3"/></g>`;
      return (vivo ? `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath><clipPath id="${id}b"><path${a('bocaC', 'd')}/></clipPath></defs>` : '') +
        `<ellipse${a('sombra', 'rx', 'opacity')} cx="150" cy="${CHAO}" ry="11" fill="rgba(58,42,90,.18)"/>` +
        `<g${a('tudo', 'transform')}>` +
        // rabo de anéis
        `<g${a('raboG', 'transform')}>` + Dd.membro(a, 'rabo', C.pelo, 19) +
        `<path${a('rabo3', 'd')} fill="none" stroke="${C.escuro}" stroke-width="19" stroke-dasharray="11 20" stroke-dashoffset="-24"/></g>` +
        // pernas (as do Papai, de calça jeans) e pés
        Dd.membro(a, 'pnE', ehPai ? C.jeans : C.pelo, K.larguraPerna) + Dd.membro(a, 'pnD', ehPai ? C.jeans : C.pelo, K.larguraPerna) + pe('E') + pe('D') +
        // tronco, barriga e a roupa
        `<g${a('corpo', 'transform')}>` +
        `<path d="${K.TRONCO}" fill="${C.pelo}" ${cont}/>` +
        `<ellipse cx="150" cy="274" rx="${ehPai ? 34 : 30}" ry="${ehPai ? 48 : 44}" fill="${C.creme}"/>` +
        roupa() + `</g>` +
        // cabeça (a da Pipoca, em tamanho de adulto)
        `<g${a('cab', 'transform')}>` +
        `<g${a('tufoE', 'transform')}>${tufo(TUFO_E)}${pinta(58, 118)}${pinta(70, 152)}` +
        `<path d="M52 136 q 7 -9 16 -5 M50 160 q 8 -6 15 -1" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/></g>` +
        `<g${a('tufoD', 'transform')}>${tufo(TUFO_D)}${pinta(242, 118)}${pinta(230, 152)}` +
        `<path d="M248 136 q -7 -9 -16 -5 M250 160 q -8 -6 -15 -1" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/>` + (ehPai ? '' : flor) + `</g>` +
        `<path d="${CABECA}" fill="${C.pelo}"/>` +
        `<path d="${GORRO}" fill="${C.escuro}"/>` +
        `<ellipse cx="119" cy="86" rx="17" ry="6.5" fill="#fff" opacity=".16" transform="rotate(-24 119 86)"/>` +
        `<path d="${CABECA}" fill="none" ${cont}/>` +
        `<path d="M150 82 C 161 91 163 107 150 118 C 137 107 139 91 150 82 Z" fill="${C.branco}"/>` +
        `<g${a('topete', 'transform')}><path d="${TOPETE}" fill="${C.escuro}"/>` +
        `<path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/></g>` +
        `<circle cx="124" cy="141" r="28" fill="${C.creme}"/><circle cx="176" cy="141" r="28" fill="${C.creme}"/><ellipse cx="150" cy="166" rx="33" ry="22" fill="${C.creme}"/>` +
        `<g${a('cora', 'opacity')} fill="${C.bochecha}"><ellipse cx="101" cy="163" rx="9.5" ry="6"/><ellipse cx="199" cy="163" rx="9.5" ry="6"/></g>` +
        olhoSvg('E', false) + olhoSvg('D', true) +
        (mostra('arcos') ? `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"><path d="M112 146 Q 125 128 138 146"/><path d="M162 146 Q 175 128 188 146"/></g>` : '') +
        // sobrancelhas: as do Papai, grossas e escuras; as da Mamãe, finas (só nas expressões)
        (mostra('sobs') ? `<g${a('sobs', 'opacity')} fill="none" stroke="${ehPai ? C.escuro : T}" stroke-width="${ehPai ? 8 : 5}" stroke-linecap="round">` +
          `<path${a('sobE', 'transform')} d="M-13 2 Q 0 -6 13 .6"/><path${a('sobD', 'transform')} d="M13 2 Q 0 -6 -13 .6"/></g>` : '') +
        `<path${a('filtro', 'd')} fill="none" stroke="${T}" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M143.5 158 Q 150 153.5 156.5 158 Q 155 165 150 166.5 Q 145 165 143.5 158 Z" fill="${C.escuro}"/>` +
        `<path${a('boca', 'd')} fill="${C.boca}"/>` +
        (vivo ? `<g clip-path="url(#${id}b)"><ellipse${a('lingua', 'cy', 'rx', 'ry', 'opacity')} cx="150" fill="${C.lingua}"/></g>`
          : (mostra('lingua') ? `<ellipse${a('linguaS', 'cy', 'rx', 'ry')} cx="150" fill="${C.lingua}"/>` : '')) +
        `<path${a('bocaT', 'd')} fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
        `</g>` +
        // braços (por cima do tronco e da roupa)
        bracoSvg('e') + bracoSvg('d') +
        (mostra('notas') ? `<g${a('notas', 'opacity')}>` + NOTAS.map((nt, i) =>
          `<g${a('nota' + i, 'transform')}><path d="M4 5 V -13 L 14 -16 V -9.5 L 4 -6.5" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
          `<ellipse cx="-.5" cy="6" rx="6" ry="4.6" transform="rotate(-20 -.5 6)" fill="${nt[2]}" stroke="${T}" stroke-width="3"/></g>`).join('') + `</g>` : '') +
        (mostra('coracoes') ? `<g${a('coracoes', 'opacity')} fill="#FF7A9A" stroke="${T}" stroke-width="3" stroke-linejoin="round">` +
          CORACOES.map((c, i) => `<path${a('cor' + i, 'transform', 'opacity')} d="${CORACAO}"/>`).join('') + `</g>` : '') +
        `</g>`;
    }

    /** o rabo balança devagar e um tufo treme de vez em quando */
    function vida(p, t, dt, mem) {
      p.raboAng += 3 * Math.sin(t * .7); p.raboOnda += 3; p.raboFase += t * 1.4;
      if (mem.prox == null) mem.prox = t + 2 + Math.random() * 4;
      if (mem.tT == null && t >= mem.prox) { mem.tT = t; mem.lado = Math.random() < .5 ? 'E' : 'D'; }
      if (mem.tT != null) {
        const u = (t - mem.tT) / .45;
        if (u >= 1) { mem.tT = null; mem.prox = t + 3 + Math.random() * 5; }
        else p['tufo' + mem.lado] += 7 * Math.sin(u * Math.PI * 3) * (1 - u) * (mem.lado === 'E' ? -1 : 1);
      }
    }
    /** os tufos e o topete vão um pouquinho atrasados com a cabeça (no pulo e quando ela gira) */
    function arrasto(p, dt, mem) {
      const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY - p.cabY;
      if (mem.cab == null) { mem.cab = giro; mem.alt = altura; mem.vCab = 0; mem.vAlt = 0; }
      const vc = (giro - mem.cab) / dt, va = (altura - mem.alt) / dt;
      mem.cab = giro; mem.alt = altura;
      const f = Math.min(1, dt * 9);
      mem.vCab += (lim(vc, -160, 160) - mem.vCab) * f; mem.vAlt += (lim(va, -260, 260) - mem.vAlt) * f;
      p.tufoE += -mem.vCab * .06 - mem.vAlt * .04; p.tufoD += -mem.vCab * .06 + mem.vAlt * .04;
      p.topete += -mem.vCab * .08;
    }

    PC.boneco.especie(nome, {
      viewBox: '0 0 300 420',
      P0: Object.assign({}, P0, ehPai ? { bLarg: 13.5 } : {}),
      molas: {
        'eX eY eCurva eGira dX dY dCurva dGira': [14, .62],
        'cabX cabY cabRot troncoRot inclina corpoX corpoY': [11, .68],
        'pulo agacha': [17, .7],
        'olharX olharY palE palD feliz olhoEsc fecCurva sobOp sobEy sobDy sobEr sobDr corar': [22, .9],
        'bLarg bSorriso bAbre bO': [58, .85],
        'peEX peEY peDX peDY': [16, .7],
        'tufoE tufoD topete raboAng raboCurl raboOnda resp': [10, .5],
        'notas coracoes': [9, 1],
      },
      discretos: { eMao: 'mao', dMao: 'mao' },
      maoSolta: 280,
      bocas: [[.2, 11, 0], [.45, 12, .15], [.75, 11.5, .4], [.4, 8, 1], [.28, 13, 0], [.6, 9.5, .7], [0, 11.5, 0]],
      visemas: { A: [0, 10.5, 0], B: [.2, 11.5, 0], C: [.5, 12.5, .1], D: [.85, 12, .2], E: [.55, 9.5, .75], F: [.3, 7, 1], G: [.14, 12, 0], H: [.4, 11.5, 0], X: [0, 11.5, 0] },
      poses: POSES,
      andar, quadro, molde, vida, arrasto,
      manias: ehPai ? [
        // coça a cabeça (o Papai atrapalhado)
        [1.8, (u, o) => { const k = Math.sin(Math.PI * u / 1.8); o.dX = (184 - 196) * k; o.dY = (96 - 298) * k; o.dCurva = 20 * k; o.dGira = 6 * Math.sin(u * 22) * k; o.cabRot = -4 * k; o.sobOp = .4 * k; }],
        // balança o corpo, cantarolando
        [2, (u, o) => { const k = Math.sin(Math.PI * u / 2), s = Math.sin(u * 7); o.corpoX = 4 * s * k; o.troncoRot = 2.5 * s * k; o.notas = k > .2 ? 1 : 0; }],
      ] : [
        // ajeita a flor no tufo
        [1.6, (u, o) => { const k = Math.sin(Math.PI * u / 1.6); o.dX = (232 - 196) * k; o.dY = (118 - 298) * k; o.dCurva = 10 * k; o.cabRot = 4 * k; o.tufoD = 4 * Math.sin(u * 14) * k; }],
        // olha em volta, sorrindo
        [2.2, (u, o) => { const k = Math.sin(Math.PI * u / 2.2), s = Math.sin(u * 2.8); o.olharX = 4 * s * k; o.cabRot = 5 * s * k; }],
      ],
    });
  }
  // ======================================================================== as outras vistas: de COSTAS e de PERFIL
  /* Desenhos PARADOS, para aprovar o visual antes de animar (a introdução usa: entrar no carro, carregar caixas).
     Mesmo espaço e medidas do de frente (viewBox 300 × 420, chão em y = 402).
       PC.pais.costas(nome) -> svg     de costas: a nuca escura do gorrinho, os tufos, as costas da roupa (o laço da fita
                                       da Mamãe; as alças cruzadas e os bolsos de trás do Papai) e o rabo saindo para a direita
       PC.pais.perfil(nome) -> svg     de perfil, olhando para a DIREITA (espelhar para a esquerda): o focinho na frente, um
                                       olho só, o tufo de perto na orelha e o de longe atrás, a roupa de lado, o rabo para trás */
  const NUCA = 'M60 50 H 240 V 174 C 232 171 226 179 216 177 C 204 174 196 183 184 180 C 172 177 162 184 150 181 ' +
    'C 138 184 128 177 116 180 C 104 183 96 174 84 177 C 74 179 68 171 60 174 Z';
  const GORRO_P = 'M40 30 H 260 V 100 C 250 103 242 94 232 100 C 222 106 214 96 204 102 C 194 108 186 98 176 104 ' +
    'C 166 110 156 104 148 114 C 140 124 138 136 130 146 C 122 156 120 166 110 174 C 100 182 92 178 82 188 L 40 200 Z';
  const TUFO_PERTO = TUFO_E.map(([x, y, r]) => [x + 56, y + 6, r]);
  const TUFO_LONGE = TUFO_E.map(([x, y, r]) => [x + 34, y - 36, r]);
  let vistaId = 0;
  function pecas(nome) {
    const K = PAIS[nome], C = K.C, ehPai = nome === 'pacoca';
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const tufo = cs => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.branco}" stroke="${T}" stroke-width="6"/>`).join('') +
      cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n1(r - 2.8)}" fill="${C.branco}"/>`).join('');
    const membro = (d, cor, w) => `<path d="${d}" fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
    const rb = rabo(0, 0, 0, 0);
    const raboSvg = membro(rb, C.pelo, 19) + `<path d="${rb}" fill="none" stroke="${C.escuro}" stroke-width="19" stroke-dasharray="11 20" stroke-dashoffset="-24"/>`;
    const flor = (x, y) => `<g transform="translate(${x} ${y}) rotate(14)">` + [0, 72, 144, 216, 288].map(g => `<ellipse cx="0" cy="-11" rx="8" ry="11" transform="rotate(${g})" fill="#FFC93C" stroke="${T}" stroke-width="3.5"/>`).join('') +
      `<circle r="6.5" fill="#FF8A3C" stroke="${T}" stroke-width="3"/></g>`;
    const cabeca = dentro => `<g data-p="cabArte" transform="translate(150 196) scale(${CAB_K}) translate(-150 -196)">${dentro}</g>`;
    const bolinhas = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff"/>`).join('');
    const abre = `<svg viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
    const sombra = `<ellipse cx="150" cy="${CHAO}" rx="${ehPai ? 96 : 92}" ry="11" fill="rgba(58,42,90,.18)"/>`;
    const corPerna = ehPai ? C.jeans : C.pelo;
    return { K, C, ehPai, cont, tufo, membro, raboSvg, flor, cabeca, bolinhas, abre, sombra, corPerna };
  }

  function costas(nome) {
    const { K, C, ehPai, cont, tufo, membro, raboSvg, flor, cabeca, bolinhas, abre, sombra, corPerna } = pecas(nome);
    const id = 'pv' + (++vistaId);
    const calcanhar = x => `<ellipse cx="${x}" cy="389" rx="17" ry="11.5" fill="${C.pele}" ${cont}/><path d="M${x - 7} 386 q 7 -4 14 0" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".35"/>`;
    const raboD = `<g transform="translate(300 0) scale(-1 1)">${raboSvg}</g>`;       // (o da frente, espelhado: virou de costas)
    let roupa;
    if (!ehPai) {
      // as costas do vestido: as alcinhas, o corpinho, a saia e o LAÇO grande da fita, no meio das costas
      roupa = `<path d="M126 206 L 122 190 M174 206 L 178 190" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M126 206 L 122 190 M174 206 L 178 190" stroke="#FF8FC2" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M100 240 C 126 250 174 250 200 240 C 214 276 220 318 222 358 C 192 372 108 372 78 358 C 80 318 86 276 100 240 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M100 300 C 95 326 92 344 90 360" fill="none" stroke="#E86AA6" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M200 300 C 205 326 208 344 210 360" fill="none" stroke="#FFB3D6" stroke-width="6" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M110 204 C 126 196 174 196 190 204 L 204 250 C 172 260 128 260 96 250 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M150 200 V 250" stroke="#E86AA6" stroke-width="3.5" stroke-dasharray="2 8" stroke-linecap="round"/>` +           // o fecho das costas
        bolinhas([[124, 224], [176, 224], [134, 240], [166, 240], [106, 300], [128, 284], [172, 284], [194, 302], [116, 338], [140, 326], [162, 340], [186, 330], [96, 346], [204, 346], [150, 358]]) +
        `<path d="M100 248 C 128 258 172 258 200 248" fill="none" stroke="${T}" stroke-width="11" stroke-linecap="round"/><path d="M100 248 C 128 258 172 258 200 248" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M150 256 l -26 -16 l -2 30 Z M150 256 l 26 -16 l 2 30 Z" fill="#FFC93C" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M146 258 l -10 30 l 12 -6 Z M154 258 l 10 30 l -12 -6 Z" fill="#F2B21C" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="150" cy="256" r="7" fill="#FFC93C" stroke="${T}" stroke-width="4"/>`;
    } else {
      // as costas do macacão: a parte de baixo com os dois bolsos de trás e as alças CRUZADAS nas costas
      roupa = `<path d="M93 260 C 126 270 174 270 207 260 C 210 316 190 338 150 338 C 110 338 90 316 93 260 Z" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M96 284 C 126 292 174 292 204 284" fill="none" stroke="${C.jeansLuz}" stroke-width="3" stroke-dasharray="6 7" opacity=".9"/><path d="M150 276 V 336" stroke="${C.jeansEsc}" stroke-width="4" stroke-linecap="round"/>` +
        [112, 162].map(x => `<path d="M${x} 296 h 26 v 16 l -13 8 l -13 -8 Z" fill="${C.jeansEsc}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>`).join('') +
        `<path d="M118 196 L 172 264 M182 196 L 128 264" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M118 196 L 172 264 M182 196 L 128 264" stroke="${C.jeans}" stroke-width="9" stroke-linecap="round"/>` +
        [[128, 262], [172, 262]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.botao}" stroke="${T}" stroke-width="3.5"/>`).join('');
    }
    const braco = (ox, hx) => membro(`M${ox} 214 Q ${ox + (hx < 150 ? -12 : 12)} 258 ${hx} 298`, C.pelo, K.larguraBraco) +
      `<g transform="translate(${hx} 298) rotate(90)">${Dd.mao('mao', C.pele, C.peleEscura)}</g>`;
    return pecas(nome).abre + `<defs><clipPath id="${id}"><path d="${CABECA}"/></clipPath></defs>` + sombra +
      `<g data-p="tudo">` +
      (ehPai ? '' : raboD) +                                           // (o rabo da Mamãe sai de baixo do vestido)
      `<g data-p="pernaE">` + membro(`M${K.quadris[0]} 318 L ${K.pes[0] + 4} 382`, corPerna, K.larguraPerna) + calcanhar(K.pes[0] + 2) + `</g>` +
      `<g data-p="pernaD">` + membro(`M${K.quadris[1]} 318 L ${K.pes[1] - 4} 382`, corPerna, K.larguraPerna) + calcanhar(K.pes[1] - 2) + `</g>` +
      `<path d="${K.TRONCO}" fill="${C.pelo}" ${cont}/>` + roupa +
      (ehPai ? raboD : '') +                                           // (o do Papai sai por cima do macacão)
      cabeca(tufo(TUFO_E) + tufo(TUFO_D) + `<circle cx="58" cy="118" r="4.2" fill="${C.manteiga}"/><circle cx="242" cy="118" r="4.2" fill="${C.manteiga}"/>` +
        (ehPai ? '' : flor(62, 104)) +
        `<path d="${CABECA}" fill="${C.pelo}"/><path d="${NUCA}" fill="${C.escuro}" clip-path="url(#${id})"/>` +
        `<ellipse cx="181" cy="92" rx="22" ry="8" fill="#fff" opacity=".16" transform="rotate(24 181 92)"/><path d="${CABECA}" fill="none" ${cont}/>` +
        `<path d="${TOPETE}" fill="${C.escuro}"/><path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/>`) +
      braco(K.ombros[0], 104) + braco(K.ombros[1], 196) + '</g></svg>';
  }

  function perfil(nome) {
    const { K, C, ehPai, cont, tufo, membro, raboSvg, flor, cabeca, bolinhas, abre, sombra, corPerna } = pecas(nome);
    const id = 'pv' + (++vistaId);
    const pe = x => `<ellipse cx="${x + 10}" cy="390" rx="${ehPai ? 25 : 23}" ry="12" fill="${C.pele}" ${cont}/><path d="M${x + 24} 384 v 5.4 M${x + 16} 386 v 5.4" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>`;
    const largo = ehPai ? 4 : 0;
    const TRONCO_P = `M150 186 C ${176 + largo} 186 ${190 + largo} 222 ${192 + largo} 268 C ${194 + largo} 312 178 334 150 334 C 124 334 ${110 - largo} 312 ${112 - largo} 268 C ${114 - largo} 222 126 186 150 186 Z`;
    let roupa;
    if (!ehPai) {
      // o vestido de lado: a alcinha no ombro, o corpinho, a saia e o laço da fita atrás
      roupa = `<path d="M150 204 V 190" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M150 204 V 190" stroke="#FF8FC2" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M106 240 C 130 250 172 250 196 240 C 208 276 214 318 216 358 C 190 372 116 372 86 358 C 88 318 94 276 106 240 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M104 300 C 99 326 97 344 96 360" fill="none" stroke="#E86AA6" stroke-width="6" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M116 206 C 130 198 172 198 186 206 L 198 250 C 172 260 130 260 104 250 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        bolinhas([[130, 224], [172, 224], [150, 238], [112, 300], [136, 282], [170, 284], [194, 304], [122, 338], [148, 324], [176, 340], [200, 334], [104, 346], [150, 358]]) +
        `<path d="M106 248 C 130 258 172 258 198 248" fill="none" stroke="${T}" stroke-width="11" stroke-linecap="round"/><path d="M106 248 C 130 258 172 258 198 248" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M106 250 l -22 -12 l 2 26 Z" fill="#FFC93C" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M104 254 l -14 26 l 14 -6 Z" fill="#F2B21C" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="106" cy="250" r="6" fill="#FFC93C" stroke="${T}" stroke-width="4"/>`;
    } else {
      // o macacão de lado: a parte de baixo com o bolso do lado, o peitilho na frente e a alça por cima do ombro
      roupa = `<path d="M108 260 C 132 270 176 270 200 260 C 202 316 186 338 150 338 C 118 338 106 316 108 260 Z" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M112 284 C 134 292 176 292 198 284" fill="none" stroke="${C.jeansLuz}" stroke-width="3" stroke-dasharray="6 7" opacity=".9"/>` +
        `<path d="M136 292 q 14 8 28 0 v 14 q -14 8 -28 0 Z" fill="${C.jeansEsc}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M162 222 H 192 L 198 266 C 186 270 172 270 160 268 Z" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M172 226 C 164 198 140 194 132 206 C 122 222 118 244 118 264" fill="none" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M172 226 C 164 198 140 194 132 206 C 122 222 118 244 118 264" fill="none" stroke="${C.jeans}" stroke-width="9" stroke-linecap="round"/>` +
        `<circle cx="174" cy="228" r="7" fill="${C.botao}" stroke="${T}" stroke-width="3.5"/>`;
    }
    const FOCINHO = '<ellipse cx="206" cy="165" rx="27" ry="21"/>';
    const cilios = ehPai ? 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2' : 'M-11 -10.4 l -6.4 -4.4 M-7 -14.2 l -4.2 -6.4 M-1.4 -15.8 l -1 -6.6';
    const olho = `<g transform="translate(190 141) scale(.92)"><path d="${cilios}" fill="none" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cx="2" cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cx="3" cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<circle cx="6.5" cy="-5.9" r="5" fill="#fff"/><circle cx="-2.5" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const cab = `<g transform="translate(4 0)">` +
      `<path d="${CABECA}" fill="${C.pelo}" ${cont}/><g fill="${C.creme}" ${cont}>${FOCINHO}</g><path d="${CABECA}" fill="${C.pelo}"/>` +
      `<path d="${GORRO_P}" fill="${C.escuro}" clip-path="url(#${id})"/>` +
      `<ellipse cx="150" cy="82" rx="20" ry="6.5" fill="#fff" opacity=".16" transform="rotate(-10 150 82)"/>` +
      `<g fill="${C.creme}">${FOCINHO}<circle cx="186" cy="141" r="27"/></g>` +
      `<path d="${TOPETE}" fill="${C.escuro}"/><path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/>` +
      `<ellipse cx="196" cy="172" rx="9.5" ry="6" fill="${C.bochecha}" opacity=".7"/>` + olho +
      (ehPai ? `<path d="M178 117 Q 191 108 204 115" fill="none" stroke="${C.escuro}" stroke-width="8" stroke-linecap="round"/>` : '') +
      `<path d="M223 150 Q 231 148 234 155 Q 232 162 225 161 Q 220 156 223 150 Z" fill="${C.escuro}"/>` +
      `<path d="M206 173 Q 218 183 229 170" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/></g>` +
      tufo(TUFO_PERTO) + `<circle cx="114" cy="124" r="4.2" fill="${C.manteiga}"/><circle cx="126" cy="158" r="4.2" fill="${C.manteiga}"/>` +
      `<path d="M108 142 q 7 -9 16 -5" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/>` + (ehPai ? '' : flor(112, 110));
    return abre + `<defs><clipPath id="${id}"><path d="${CABECA}"/></clipPath></defs>` + sombra +
      `<g data-p="tudo">` + raboSvg +                                  // (o rabo sai de trás)
      // o braço e a perna de longe, atrás do corpo (cada membro num grupo que gira na junta: o ombro e o quadril)
      `<g data-p="bracoL">` + membro('M150 214 Q 136 256 140 294', C.pelo, K.larguraBraco) + `<g transform="translate(140 294) rotate(95)">${Dd.mao('mao', C.pele, C.peleEscura)}</g></g>` +
      `<g data-p="pernaL">` + membro('M144 318 L 138 382', corPerna, K.larguraPerna) + pe(132) + `</g>` +
      (ehPai ? '' : `<g data-p="pernaP">` + membro('M154 318 L 156 382', corPerna, K.larguraPerna) + pe(150) + `</g>`) +     // (a perna de perto da Mamãe fica por baixo da saia)
      `<path d="${TRONCO_P}" fill="${C.pelo}" ${cont}/>` + roupa +
      (ehPai ? `<g data-p="pernaP">` + membro('M154 318 L 156 382', corPerna, K.larguraPerna) + pe(150) + `</g>` : '') +
      `<g data-p="cab">` + cabeca(tufo(TUFO_LONGE) + cab) + `</g>` +
      // o braço de perto, por cima
      `<g data-p="bracoP">` + membro('M150 214 Q 140 258 160 298', C.pelo, K.larguraBraco) + `<g transform="translate(160 298) rotate(80)">${Dd.mao('mao', C.pele, C.peleEscura)}</g></g>` +
      '</g></svg>';
  }

  /* As vistas de lado e de costas VIVAS (para as cenas: a introdução, o carro). São os mesmos desenhos, com os membros
     girando nas juntas — mais simples que o boneco de frente (sem molas nem rosto que fala), e leve.
       PC.pais.vivo(nome, vista, el) -> { andar(sim), carregar(sim), virar(dir), el, destruir() }
         vista: 'perfil' (olha para a direita; virar(-1) espelha) | 'costas'
         andar: o passo (as pernas e os braços balançam, o corpo sobe e desce)
         carregar: os dois braços para cima, segurando alguma coisa por cima da cabeça (só no perfil) */
  function vivo(nome, vista, el) {
    el.innerHTML = vista === 'costas' ? costas(nome) : perfil(nome);
    const svg = el.firstElementChild, R = {};
    svg.style.overflow = 'visible';
    svg.querySelectorAll('[data-p]').forEach(e => { R[e.dataset.p] = e; });
    let anda = false, carga = false, viva = true, fase = 0, forca = 0, cargaK = 0, antes = 0, raf = 0;
    const gira = (k, a, x, y) => { if (R[k]) R[k].setAttribute('transform', `rotate(${n1(a)} ${x} ${y})`); };
    function quadro(agora) {
      if (!viva) return;
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora;
      forca += ((anda ? 1 : 0) - forca) * Math.min(1, dt * 8);
      cargaK += ((carga ? 1 : 0) - cargaK) * Math.min(1, dt * 7);
      if (anda) fase += dt * Math.PI * 2 / .8;
      const s = Math.sin(fase) * forca, respira = Math.sin(agora / 620) * 1.2;
      if (vista === 'costas') {
        R.tudo.setAttribute('transform', `translate(${n1(2 * s)} ${n1(-3 * Math.abs(s) + respira * .5)}) rotate(${n1(1.6 * s)} 150 ${CHAO})`);
        if (R.pernaE) R.pernaE.setAttribute('transform', `translate(0 ${n1(-12 * Math.max(0, s))})`);
        if (R.pernaD) R.pernaD.setAttribute('transform', `translate(0 ${n1(-12 * Math.max(0, -s))})`);
        return;
      }
      R.tudo.setAttribute('transform', `translate(0 ${n1(-4 * Math.abs(s) + respira * .5)})`);
      gira('pernaP', 22 * s, 152, 318); gira('pernaL', -22 * s, 146, 318);
      gira('bracoP', -18 * s * (1 - cargaK) - 168 * cargaK, 150, 214); gira('bracoL', 18 * s * (1 - cargaK) - 150 * cargaK, 150, 214);
      gira('cab', 1.5 * s + 3 * cargaK, 150, 196);
    }
    raf = requestAnimationFrame(quadro);
    return {
      el,
      andar(v) { anda = !!v; },
      carregar(v) { carga = !!v; },
      virar(dir) { svg.style.transform = dir < 0 ? 'scaleX(-1)' : ''; },
      destruir() { viva = false; cancelAnimationFrame(raf); },
    };
  }
  PC.pais = { costas, perfil, vivo };

  // ======================================================================== as peles para o motor de andar (personagens/andar.js)
  /* A Mamãe e o Papai de lado, andando de verdade (joelhos, cotovelos, pé plantado): só o desenho e as medidas; o
     movimento é do motor. A saia da Mamãe é um grupo à parte (abre para trás a cada passo). */
  function pele(nome) {
    const K = PAIS[nome], C = K.C, ehPai = nome === 'pacoca', A = PC.andante;
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const largo = ehPai ? 4 : 0;
    const TRONCO_P = `M150 186 C ${176 + largo} 186 ${190 + largo} 222 ${192 + largo} 268 C ${194 + largo} 312 178 334 150 334 C 124 334 ${110 - largo} 312 ${112 - largo} 268 C ${114 - largo} 222 126 186 150 186 Z`;
    const bolinhas = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff"/>`).join('');
    const flor = `<g transform="translate(112 110) rotate(14)">` + [0, 72, 144, 216, 288].map(g => `<ellipse cx="0" cy="-11" rx="8" ry="11" transform="rotate(${g})" fill="#FFC93C" stroke="${T}" stroke-width="3.5"/>`).join('') +
      `<circle r="6.5" fill="#FF8A3C" stroke="${T}" stroke-width="3"/></g>`;
    let corpo = `<path d="${TRONCO_P}" fill="${C.pelo}" ${cont}/>`, saia = '', porCima = '';
    if (!ehPai) {
      corpo += `<path d="M150 204 V 190" stroke="${T}" stroke-width="10" stroke-linecap="round"/><path d="M150 204 V 190" stroke="#FF8FC2" stroke-width="5" stroke-linecap="round"/>`;
      saia = `<path d="M106 240 C 130 250 172 250 196 240 C 208 276 214 318 216 358 C 190 372 116 372 86 358 C 88 318 94 276 106 240 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M104 300 C 99 326 97 344 96 360" fill="none" stroke="#E86AA6" stroke-width="6" stroke-linecap="round" opacity=".7"/>` +
        bolinhas([[112, 300], [136, 282], [170, 284], [194, 304], [122, 338], [148, 324], [176, 340], [200, 334], [104, 346], [150, 358]]);
      porCima = `<path d="M116 206 C 130 198 172 198 186 206 L 198 250 C 172 260 130 260 104 250 Z" fill="#FF8FC2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` + bolinhas([[130, 224], [172, 224], [150, 238]]) +
        `<path d="M106 248 C 130 258 172 258 198 248" fill="none" stroke="${T}" stroke-width="11" stroke-linecap="round"/><path d="M106 248 C 130 258 172 258 198 248" fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"/>` +
        `<path d="M106 250 l -22 -12 l 2 26 Z" fill="#FFC93C" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M104 254 l -14 26 l 14 -6 Z" fill="#F2B21C" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="106" cy="250" r="6" fill="#FFC93C" stroke="${T}" stroke-width="4"/>`;
    } else {
      corpo += `<path d="M108 260 C 132 270 176 270 200 260 C 202 316 186 338 150 338 C 118 338 106 316 108 260 Z" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M112 284 C 134 292 176 292 198 284" fill="none" stroke="${C.jeansLuz}" stroke-width="3" stroke-dasharray="6 7" opacity=".9"/>` +
        `<path d="M136 292 q 14 8 28 0 v 14 q -14 8 -28 0 Z" fill="${C.jeansEsc}" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>` +
        `<path d="M162 222 H 192 L 198 266 C 186 270 172 270 160 268 Z" fill="${C.jeans}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M172 226 C 164 198 140 194 132 206 C 122 222 118 244 118 264" fill="none" stroke="${T}" stroke-width="15" stroke-linecap="round"/><path d="M172 226 C 164 198 140 194 132 206 C 122 222 118 244 118 264" fill="none" stroke="${C.jeans}" stroke-width="9" stroke-linecap="round"/>` +
        `<circle cx="174" cy="228" r="7" fill="${C.botao}" stroke="${T}" stroke-width="3.5"/>`;
    }
    return {
      viewBox: '0 0 300 420', chao: CHAO, sombra: ehPai ? 96 : 92, escala: 1,
      medidas: { larg: 300 / 420, alt: 1, pe: CHAO / 420 },
      quadril: [150, 312], tornozelo: 384, perna: [38, 38], larguraPerna: K.larguraPerna, corPerna: ehPai ? C.jeans : C.pelo, pernaPorBaixo: !ehPai,
      ombro: [150, 214], braco: [44, 42], larguraBraco: K.larguraBraco, corBraco: C.pelo, pescoco: [150, 196], cintura: 246,
      passada: ehPai ? 66 : 60, ciclo: ehPai ? .62 : .56, balanco: 6, levanta: 16,
      pe: `<ellipse cx="10" cy="8" rx="${ehPai ? 25 : 23}" ry="12" fill="${C.pele}" ${cont}/><path d="M24 2 v 5.4 M16 4 v 5.4" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>`,
      mao: Dd.mao('mao', C.pele, C.peleEscura),
      corpo, saia, porCima,
      cabeca: `<g transform="translate(150 196) scale(${CAB_K}) translate(-150 -196)">${A.cabecaDeLado(C, { cilios: ehPai ? 2 : 3, sobrancelha: ehPai ? C.escuro : null, flor: ehPai ? '' : flor })}</g>`,
      rabo: { d: A.raboDe(138, 316, 1.2), cor: C.pelo, aneis: C.escuro, w: 19, traco: '11 20' },
    };
  }
  if (PC.andante) { PC.andante.registrar('canjica', () => pele('canjica')); PC.andante.registrar('pacoca', () => pele('pacoca')); }
  /** o giro (a virada de verdade, personagens/andar.js): o de frente é o boneco vivo, o de lado é o que anda, o de costas é o desenho */
  if (PC.andante) ['canjica', 'pacoca'].forEach(nome => PC.andante.registrarGiro(nome, () => {
    const C = PAIS[nome].C, ehPai = nome === 'pacoca';
    const flor = `<g transform="translate(238 104) rotate(14)">` + [0, 72, 144, 216, 288].map(g => `<ellipse cx="0" cy="-11" rx="8" ry="11" transform="rotate(${g})" fill="#FFC93C" stroke="${T}" stroke-width="3.5"/>`).join('') + `<circle r="6.5" fill="#FF8A3C" stroke="${T}" stroke-width="3"/></g>`;
    return {
      C, rosto: { cilios: ehPai ? 2 : 3, sobrancelha: ehPai ? C.escuro : null, flor: ehPai ? '' : flor },
      viewBox: '0 0 300 420', cabT: `translate(150 196) scale(${CAB_K}) translate(-150 -196)`, pe: CHAO / 420, meioX: .5, pulo: 12, larg: 300 / 420,
      frente: el => PC.boneco.criar(nome, el, { pose: 'solta' }),
      costas: el => { el.innerHTML = costas(nome); el.firstChild.style.cssText = 'display:block;width:100%;height:100%'; return null; },
      lado: el => PC.andante.criar(nome, el),
    };
  }));

  especie('canjica');
  especie('pacoca');
})();
