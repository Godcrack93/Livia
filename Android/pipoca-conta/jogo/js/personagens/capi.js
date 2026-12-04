/* Mundo da Pipoca — a professora Capi (capivara adulta), personagem vivo do motor de bonecos (js/boneco.js).
   Calma e carinhosa, de óculos redondos de aro rosa e avental lilás com dois gizes no bolso. Uns 1,4× a altura da
   Pipoca (no mesmo tamanho de tela por unidade). O que faz ela parecer capivara (e não urso ou castor): cabeça alta e
   quadrada, focinho largo e reto com o narigão escuro lá em cima, olhos bem no alto da cabeça, orelhinhas pequenas,
   sem rabo, pés escuros.
   Desenho num espaço 300 × 390 (viewBox), chão em y = 372; a cabeça gira em volta do pescoço (150, 196).
   Poses: normal (mãos juntas na frente), solta, fala, aponta, escreve (no quadro, com o giz), acena, feliz, palmas,
   pensa, surpresa, joia, carinho, canta, sentada; e o ciclo de andar. */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Dd = B.desenho, Qc = B.contas;
  const { T, lim, n1, n2, n3, girar, atributos } = B;
  const C = {
    pelo: '#A8643B', escuro: '#7A4126', focinho: '#93542F', nariz: '#4A2820', narina: '#24141A', pata: '#8A4E2E', pataEsc: '#6B3A20',
    avental: '#B9A4F0', aventalEsc: '#9C84E0', aro: '#F07FA8', iris: '#6E4024', pupila: '#22152F', bochecha: '#FF9CAB',
    boca: '#4A1F2A', lingua: '#FF8C8C',
  };
  const CHAO = 372;
  const MAOS = ['mao', 'aberta', 'dedo', 'punho', 'joia', 'giz'];

  const P0 = {
    pulo: 0, agacha: 0, inclina: 0,
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0,
    cabX: 0, cabY: 0, cabRot: 0,
    olharX: 0, olharY: 0, palE: .18, palD: .18, feliz: 0, olhoEsc: .84, fecCurva: -1,
    sobOp: 0, sobEy: 0, sobDy: 0, sobEr: 0, sobDr: 0, corar: .55,
    bLarg: 11, bSorriso: 1, bAbre: 0, bO: 0,
    eX: 98, eY: 302, eCurva: 12, eGira: 0, dX: 202, dY: 302, dCurva: 12, dGira: 0,
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    orelhaE: 0, orelhaD: 0, oculosY: 0,
    notas: 0, coracoes: 0,
  };

  // ---------------------------------------------------------------- poses (mãos no espaço do desenho; ombros em ~ (106, 224) e (194, 224))
  const POSES = {
    normal: { p: { eX: 142, eY: 296, eCurva: 22, dX: 158, dY: 296, dCurva: 22 }, vagueia: true },
    solta: { p: {}, vagueia: true },
    fala: {
      p: { dX: 244, dY: 246, dCurva: 16, cabRot: 2, bSorriso: 1.1, corpoX: 1, eX: 142, eY: 296, eCurva: 22 }, d: { dMao: 'aberta' },
      ciclo(t, o) { o.dX = 4 * Math.sin(t * 3.1); o.dY = 6 * Math.sin(t * 4.3 + 1); o.dGira = 9 * Math.sin(t * 3.1 + .6); },
    },
    aponta: {
      p: { dX: 266, dY: 228, dCurva: 8, olharX: 4, cabRot: 3.5, cabX: 2, corpoX: 3, troncoRot: 2.5, bSorriso: 1.15, eX: 142, eY: 296, eCurva: 22 }, d: { dMao: 'dedo' },
      ciclo(t, o) { const k = Math.max(0, Math.sin(t * 5.2)); o.dX = 5 * k; o.dY = -1 * k; },
    },
    escreve: {
      p: { dX: 240, dY: 150, dCurva: 14, cabRot: 5, cabX: 3, olharX: 4.5, olharY: -3.5, troncoRot: 3, corpoX: 3, eX: 140, eY: 296, eCurva: 22, bSorriso: 1.1 }, d: { dMao: 'giz' },
      calma: .3,
      ciclo(t, o) { o.dX = 9 * Math.sin(t * 8.6); o.dY = 5 * Math.sin(t * 13 + .4); o.dGira = 6 * Math.sin(t * 8.6); },
    },
    acena: {
      p: { dX: 238, dY: 170, dCurva: 15, cabRot: 4, bAbre: .5, bLarg: 13, corpoX: -2, eX: 142, eY: 296, eCurva: 22 }, d: { dMao: 'aberta' },
      ciclo(t, o) { const a = 18 * Math.sin(t * 9), v = girar(22, -44, 0, 0, a); o.dX = v[0] - 22; o.dY = v[1] + 44; o.dGira = a * .6; o.cabRot = 1.4 * Math.sin(t * 4.5); },
    },
    feliz: {
      p: { eX: 58, eY: 196, eCurva: 14, dX: 242, dY: 196, dCurva: 14, feliz: 1, bAbre: .8, bLarg: 13.5, corar: .9 }, d: { eMao: 'aberta', dMao: 'aberta' },
      ciclo(t, o) { o.eGira = 11 * Math.sin(t * 8); o.dGira = -11 * Math.sin(t * 8); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -2 * Math.abs(Math.sin(t * 4)); },
    },
    palmas: {
      p: { eX: 138, eY: 262, eCurva: 24, dX: 162, dY: 262, dCurva: 24, feliz: 1, bAbre: .7, bLarg: 13, corar: .85 },
      calma: .4,
      ciclo(t, o) { const g = 12 * (.5 + .5 * Math.cos(Math.PI * 2 * t / .36)); o.eX = -g; o.dX = g; o.eY = -g * .3; o.dY = -g * .3; o.corpoY = -2.5 * (1 - g / 12); o.cabRot = 3 * Math.sin(t * 3.1); },
    },
    pensa: {
      p: { dX: 168, dY: 212, dCurva: 34, olharX: -3.2, olharY: -4.2, cabRot: -5, bLarg: 8, bSorriso: .55, sobOp: 1, sobEy: 1, sobEr: 5, sobDy: -4.5, sobDr: 8,
        eX: 140, eY: 296, eCurva: 22, corpoX: -2, peDX: -6 },
      d: { dMao: 'punho' },
      ciclo(t, o) { o.olharX = 1.4 * Math.sin(t * .9); o.cabRot = 1.6 * Math.sin(t * 1.1); },
    },
    surpresa: {
      p: { eX: 112, eY: 206, eCurva: 26, dX: 188, dY: 206, dCurva: 26, olhoEsc: .98, palE: 0, palD: 0, sobOp: 1, sobEy: -5, sobDy: -5,
        bLarg: 7, bSorriso: 0, bAbre: .8, bO: 1, cabY: -2, corar: .7, orelhaE: 10, orelhaD: -10, oculosY: -3 },
      d: { eMao: 'aberta', dMao: 'aberta' }, entrada: 'pulinho',
    },
    joia: {
      p: { dX: 244, dY: 210, dCurva: 10, dGira: 33, palD: 1, fecCurva: 1, cabRot: 5, bAbre: .5, bLarg: 13, bSorriso: 1.1, corar: .8, corpoX: 2, eX: 142, eY: 296, eCurva: 22 },
      d: { dMao: 'joia' },
      ciclo(t, o) { o.dY = -5 * Math.abs(Math.sin(t * 4)); },
    },
    carinho: {
      p: { eX: 140, eY: 282, eCurva: 30, dX: 160, dY: 278, dCurva: 30, palE: 1, palD: 1, fecCurva: 1, corar: 1, bLarg: 11, bSorriso: 1.35, cabRot: -5, coracoes: 1 },
      ciclo(t, o) { const s = Math.sin(t * 2.2); o.corpoX = 4 * s; o.troncoRot = 3 * s; o.cabRot = 2.5 * Math.sin(t * 2.2 + .8); },
    },
    canta: {
      p: { eX: 120, eY: 268, eCurva: 26, dX: 180, dY: 268, dCurva: 26, feliz: .0, bAbre: .55, bLarg: 11, bO: .5, palE: .55, palD: .55, notas: 1, corar: .8 },
      calma: .2,
      ciclo(t, o) { const s = Math.sin(t * 3.4); o.corpoX = 5 * s; o.troncoRot = 3 * s; o.cabRot = -4 * s; o.bAbre = .25 * Math.abs(Math.sin(t * 6.8)); },
    },
    sentada: {
      p: { corpoY: 14, peEY: -22, peDY: -22, peEX: -15, peDX: 15, eX: 138, eY: 300, eCurva: 22, dX: 162, dY: 300, dCurva: 22, bSorriso: 1.1 },
      vagueia: true, calma: .25,
    },
  };

  /** Um passo (andando de frente/de lado na cena): os pés sobem um de cada vez, o corpo balança e os braços vão junto. */
  function andar(t, o) {
    const f = Math.PI * 2 * t / .74, s = Math.sin(f), a = Math.abs(s);
    o.peEY = -13 * Math.max(0, s); o.peDY = -13 * Math.max(0, -s);
    o.peEX = 3 * s; o.peDX = 3 * s;
    o.corpoY = 3 * (1 - a) - 1.5; o.troncoRot = 2.2 * s; o.corpoX = 2 * s;
    o.cabRot = -1.6 * s; o.cabY = -1.2 * a;
    o.eY = -7 * s; o.dY = 7 * s; o.eX = 3 * s; o.dX = 3 * s;
    o.orelhaE = 4 * s; o.orelhaD = 4 * s;
  }

  // ---------------------------------------------------------------- desenho fixo
  const CABECA = 'M150 46 C 182 46 199 62 201 90 L 213 162 C 216 194 192 208 150 208 C 108 208 84 194 87 162 L 99 90 C 101 62 118 46 150 46 Z';
  const FOCINHO = 'M95 150 C 98 132 202 132 205 150 L 210 172 C 212 198 189 208 150 208 C 111 208 88 198 90 172 Z';
  const NARIZ = 'M118 151 C 118 138 182 138 182 151 C 182 163 166 170 150 170 C 134 170 118 163 118 151 Z';
  const TRONCO = 'M150 192 C 196 192 226 230 228 276 C 230 318 202 338 150 338 C 98 338 70 318 72 276 C 74 230 104 192 150 192 Z';
  const AVENTAL = 'M118 206 L 182 206 L 186 246 C 208 254 218 278 216 300 C 214 322 192 332 150 332 C 108 332 86 322 84 300 C 82 278 92 254 114 246 Z';
  const NOTAS = [[46, 96, '#9B7BFF'], [256, 80, '#FF8FC2']];
  const CORACOES = [[52, 120, 1.15], [250, 108, 1], [268, 186, .8]];
  const CORACAO = 'M0 8 C -15 -2 -8 -14 0 -6 C 8 -14 15 -2 0 8 Z';

  function maoSvg(tipo) {
    if (tipo === 'giz') {
      return Dd.mao('punho', C.pata, C.pataEsc) +
        `<rect x="-4" y="-30" width="8" height="24" rx="3" transform="rotate(-25)" fill="#fff" stroke="${T}" stroke-width="3"/>`;
    }
    return Dd.mao(tipo, C.pata, C.pataEsc);
  }

  function quadro(p, t) {
    const q = {};
    q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 150 ${CHAO}) translate(150 ${CHAO}) ` +
      `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-150 -${CHAO})`;
    const alt = lim(p.pulo / 120, 0, .75);
    q['sombra.rx'] = n1(96 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
    const bx = p.corpoX, by = p.corpoY, tr = p.troncoRot, r = p.resp;
    const noCorpo = (x, y) => { const g = girar(x, y, 150, 330, tr); return [g[0] + bx, g[1] + by]; };
    Qc.perna(q, 'E', noCorpo(128, 326), 122 + p.peEX, 362 + p.peEY, 362, 28);
    Qc.perna(q, 'D', noCorpo(172, 326), 178 + p.peDX, 362 + p.peDY, 362, 28);
    q['corpo.transform'] = `translate(${n1(bx)} ${n1(by)}) rotate(${n2(tr)} 150 330) translate(150 336) scale(${n3(1 - .006 * r)} ${n3(1 + .012 * r)}) translate(-150 -336)`;
    const pesc = noCorpo(150, 196 - 1.5 * r);
    q['cab.transform'] = `translate(${n1(pesc[0] - 150 + p.cabX)} ${n1(pesc[1] - 196 + p.cabY)}) rotate(${n2(p.cabRot + tr * .4)} 150 196)`;
    Qc.braco(q, 'e', noCorpo(106, 226 - 1.2 * r), p.eX + bx, p.eY + by, p.eCurva, p.eGira);
    Qc.braco(q, 'd', noCorpo(194, 226 - 1.2 * r), p.dX + bx, p.dY + by, p.dCurva, p.dGira);
    q['orelhaE.transform'] = `rotate(${n2(p.orelhaE)} 112 68)`;
    q['orelhaD.transform'] = `rotate(${n2(p.orelhaD)} 188 68)`;
    Qc.olho(q, 'E', 126, 108, p, p.palE); Qc.olho(q, 'D', 174, 108, p, p.palD);
    q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
    q['sobs.opacity'] = n2(lim(p.sobOp, 0, 1));
    q['sobE.transform'] = `translate(126 ${n1(84 + p.sobEy)}) rotate(${n2(p.sobEr)})`;
    q['sobD.transform'] = `translate(174 ${n1(84 + p.sobDy)}) rotate(${n2(p.sobDr)})`;
    q['oculos.transform'] = `translate(0 ${n1(p.oculosY)})`;
    q['cora.opacity'] = n2(lim(p.corar, 0, 1));
    const labio = Qc.boca(q, p, 150, 190, .8);
    q['filtro.d'] = `M150 170 L 150 ${n1(Math.max(170.5, labio - 1))}`;
    // enfeites
    const no = lim(p.notas, 0, 1), co = lim(p.coracoes, 0, 1);
    q['notas.opacity'] = n2(no); q['coracoes.opacity'] = n2(co);
    NOTAS.forEach(([x, y], i) => {
      const k = no > .01 ? Math.sin(t * 5 + i * 2.4) : (i ? -.5 : .5);
      q['nota' + i + '.transform'] = `translate(${x} ${n1(y - 6 * k)}) rotate(${n1(12 * k)}) scale(1.3)`;
    });
    CORACOES.forEach(([x, y, e], i) => {
      const u = (t * .42 + .25 + i * .31) % 1;
      q['cor' + i + '.transform'] = `translate(${n1(x + 6 * Math.sin(u * 6 + i))} ${n1(y - 40 * u)}) scale(${n2(e * (.55 + .5 * u))})`;
      q['cor' + i + '.opacity'] = n2(Math.sin(Math.PI * u));
    });
    return q;
  }

  function molde(q, d, vivo, id) {
    const a = atributos(q, vivo);
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const mostra = k => vivo || parseFloat(q[k + '.opacity']) > .02;
    const bracoSvg = L => Dd.membro(a, L + 'B', C.pelo, 20) + `<g${a(L + 'M', 'transform')}>` +
      MAOS.filter(tp => vivo || tp === d[L + 'Mao']).map(tp =>
        `<g${vivo ? ` data-p="${L}Mao_${tp}" display="${tp === d[L + 'Mao'] ? 'inline' : 'none'}"` : ''}>${maoSvg(tp)}</g>`).join('') + `</g>`;
    const pe = L => `<g${a('pe' + L, 'transform')}><ellipse cx="${L === 'E' ? -2 : 2}" rx="25" ry="11.5" fill="${C.pataEsc}" ${cont}/>` +
      `<path d="${L === 'E' ? 'M-15 -1 v 5.4 M-5 1 v 5.4' : 'M15 -1 v 5.4 M5 1 v 5.4'}" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/></g>`;
    const cilios = esp => `<path d="${esp ? 'M11 -10.4 l 4.8 -4 M6.6 -14.4 l 3 -5.2' : 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2'}" fill="none" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/>`;
    const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const olhoSvg = (L, esp) =>
      (!mostra('ol' + L) ? '' : `<g${a('ol' + L, 'transform', 'opacity')}>` + cilios(esp) +
        (vivo
          ? `<g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
            `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.pelo}"/>` +
            `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g>`
          : (q['olIn' + L + '.opacity'] === '1' ? globo(L) +
            `<rect x="-16" y="-17.5" width="32" height="${q['pal' + L + '.height']}" fill="${C.pelo}"/>` +
            (q['palL' + L + '.opacity'] === '1' ? `<path d="${q['palL' + L + '.d']}" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` : '') : '')) + `</g>`) +
      (mostra('fec' + L) ? `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="6.2" stroke-linecap="round"/>` : '');
    const orelha = (L, x, rot) => `<g${a('orelha' + L, 'transform')}><ellipse cx="${x}" cy="58" rx="12" ry="14" transform="rotate(${rot} ${x} 58)" fill="${C.pelo}" ${cont}/>` +
      `<ellipse cx="${x}" cy="59" rx="5" ry="6.5" transform="rotate(${rot} ${x} 59)" fill="${C.escuro}"/></g>`;
    return (vivo ? `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath><clipPath id="${id}b"><path${a('bocaC', 'd')}/></clipPath></defs>` : '') +
      `<ellipse${a('sombra', 'rx', 'opacity')} cx="150" cy="${CHAO}" ry="10" fill="rgba(58,42,90,.18)"/>` +
      `<g${a('tudo', 'transform')}>` +
      // pernas e pés
      Dd.membro(a, 'pnE', C.pelo, 26) + Dd.membro(a, 'pnD', C.pelo, 26) + pe('E') + pe('D') +
      // tronco com o avental (alças, laço da cintura e o bolso com dois gizes)
      `<g${a('corpo', 'transform')}>` +
      `<path d="${TRONCO}" fill="${C.pelo}" ${cont}/>` +
      `<ellipse cx="108" cy="232" rx="16" ry="7" fill="#fff" opacity=".14" transform="rotate(-40 108 232)"/>` +
      `<path d="M122 206 C 118 196 124 190 132 188 M178 206 C 182 196 176 190 168 188" fill="none" stroke="${C.aventalEsc}" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="${AVENTAL}" fill="${C.avental}" stroke="${T}" stroke-width="4.5" stroke-linejoin="round"/>` +
      `<path d="M86 282 Q 150 294 214 282" fill="none" stroke="${C.aventalEsc}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="160" y="262" width="7" height="24" rx="2.5" transform="rotate(-10 163 274)" fill="#fff" stroke="${T}" stroke-width="3"/>` +
      `<rect x="172" y="264" width="7" height="22" rx="2.5" transform="rotate(12 175 275)" fill="#FFB3CF" stroke="${T}" stroke-width="3"/>` +
      `<path d="M154 278 L 194 276 L 192 306 Q 174 312 156 306 Z" fill="${C.aventalEsc}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M158 284 L 190 282" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` +
      `</g>` +
      // cabeça
      `<g${a('cab', 'transform')}>` +
      orelha('E', 106, -24) + orelha('D', 194, 24) +
      `<path d="${CABECA}" fill="${C.pelo}"/>` +
      `<path d="M112 58 C 126 50 138 48 150 48 C 136 54 124 62 116 74 Z" fill="#fff" opacity=".14"/>` +
      `<path d="${FOCINHO}" fill="${C.focinho}"/>` +
      `<path d="${CABECA}" fill="none" ${cont}/>` +
      `<g${a('cora', 'opacity')} fill="${C.bochecha}"><ellipse cx="106" cy="152" rx="9" ry="5.5" opacity=".75"/><ellipse cx="194" cy="152" rx="9" ry="5.5" opacity=".75"/></g>` +
      olhoSvg('E', false) + olhoSvg('D', true) +
      (mostra('arcos') ? `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="6.4" stroke-linecap="round"><path d="M114 112 Q 126 96 138 112"/><path d="M162 112 Q 174 96 186 112"/></g>` : '') +
      (mostra('sobs') ? `<g${a('sobs', 'opacity')} fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round">` +
        `<path${a('sobE', 'transform')} d="M-12 2 Q 0 -6 12 .6"/><path${a('sobD', 'transform')} d="M12 2 Q 0 -6 -12 .6"/></g>` : '') +
      // óculos redondos de aro rosa (sobem um pouco na surpresa)
      `<g${a('oculos', 'transform')}>` +
      `<circle cx="126" cy="108" r="20" fill="#fff" fill-opacity=".14"/><circle cx="174" cy="108" r="20" fill="#fff" fill-opacity=".14"/>` +
      `<path d="M146 106 Q 150 101 154 106 M106 107 L 93 102 M194 107 L 207 102" fill="none" stroke="${T}" stroke-width="4.4" stroke-linecap="round"/>` +
      `<circle cx="126" cy="108" r="20" fill="none" stroke="${T}" stroke-width="7.4"/><circle cx="126" cy="108" r="20" fill="none" stroke="${C.aro}" stroke-width="3.2"/>` +
      `<circle cx="174" cy="108" r="20" fill="none" stroke="${T}" stroke-width="7.4"/><circle cx="174" cy="108" r="20" fill="none" stroke="${C.aro}" stroke-width="3.2"/>` +
      `<ellipse cx="119" cy="99" rx="6" ry="2.6" transform="rotate(-30 119 99)" fill="#fff" opacity=".7"/><ellipse cx="167" cy="99" rx="6" ry="2.6" transform="rotate(-30 167 99)" fill="#fff" opacity=".7"/>` +
      `</g>` +
      // o narigão de capivara, as narinas e o risquinho até a boca
      `<path d="${NARIZ}" fill="${C.nariz}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
      `<ellipse cx="136" cy="153" rx="6.4" ry="3.4" transform="rotate(-12 136 153)" fill="${C.narina}"/><ellipse cx="164" cy="153" rx="6.4" ry="3.4" transform="rotate(12 164 153)" fill="${C.narina}"/>` +
      `<ellipse cx="144" cy="145" rx="8" ry="2.6" fill="#fff" opacity=".22"/>` +
      `<path${a('filtro', 'd')} fill="none" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` +
      // boca e língua recortada (sem dentinhos à mostra: eles puxavam a cara para castor)
      `<path${a('boca', 'd')} fill="${C.boca}"/>` +
      (vivo ? `<g clip-path="url(#${id}b)"><ellipse${a('lingua', 'cy', 'rx', 'ry', 'opacity')} cx="150" fill="${C.lingua}"/></g>`
        : (mostra('lingua') ? `<ellipse${a('linguaS', 'cy', 'rx', 'ry')} cx="150" fill="${C.lingua}"/>` : '')) +
      `<path${a('bocaT', 'd')} fill="none" stroke="${T}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `</g>` +
      // braços (por cima do tronco)
      bracoSvg('e') + bracoSvg('d') +
      // enfeites
      (mostra('notas') ? `<g${a('notas', 'opacity')}>` + NOTAS.map((nt, i) =>
        `<g${a('nota' + i, 'transform')}><path d="M4 5 V -13 L 14 -16 V -9.5 L 4 -6.5" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="-.5" cy="6" rx="6" ry="4.6" transform="rotate(-20 -.5 6)" fill="${nt[2]}" stroke="${T}" stroke-width="3"/></g>`).join('') + `</g>` : '') +
      (mostra('coracoes') ? `<g${a('coracoes', 'opacity')} fill="#FF7A9A" stroke="${T}" stroke-width="3" stroke-linejoin="round">` +
        CORACOES.map((c, i) => `<path${a('cor' + i, 'transform', 'opacity')} d="${CORACAO}"/>`).join('') + `</g>` : '') +
      `</g>`;
  }

  /** As orelhinhas tremem de vez em quando; os óculos e as orelhas vão um pouquinho atrasados com a cabeça. */
  function vida(p, t, dt, mem) {
    if (mem.proxOrelha == null) mem.proxOrelha = t + 3 + Math.random() * 4;
    if (mem.orelhaT == null && t >= mem.proxOrelha) { mem.orelhaT = t; mem.orelhaLado = Math.random() < .5 ? 'E' : 'D'; }
    if (mem.orelhaT != null) {
      const u = (t - mem.orelhaT) / .5;
      if (u >= 1) { mem.orelhaT = null; mem.proxOrelha = t + 4 + Math.random() * 6; }
      else p['orelha' + mem.orelhaLado] += 12 * Math.sin(u * Math.PI * 3) * (1 - u) * (mem.orelhaLado === 'E' ? -1 : 1);
    }
  }
  function arrasto(p, dt, mem) {
    const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY - p.cabY;
    if (mem.cab == null) { mem.cab = giro; mem.alt = altura; mem.vCab = 0; mem.vAlt = 0; }
    const vc = (giro - mem.cab) / dt, va = (altura - mem.alt) / dt;
    mem.cab = giro; mem.alt = altura;
    const f = Math.min(1, dt * 9);
    mem.vCab += (lim(vc, -160, 160) - mem.vCab) * f; mem.vAlt += (lim(va, -260, 260) - mem.vAlt) * f;
    p.orelhaE += -mem.vCab * .07 - mem.vAlt * .05; p.orelhaD += -mem.vCab * .07 + mem.vAlt * .05;
    p.oculosY += lim(mem.vAlt * .012, -2.5, 2.5);
  }

  PC.boneco.especie('capi', {
    viewBox: '0 0 300 390',
    P0,
    molas: {
      'eX eY eCurva eGira dX dY dCurva dGira': [14, .62],
      'cabX cabY cabRot troncoRot inclina corpoX corpoY': [11, .68],                  // um pouco mais calma que a Pipoca
      'pulo agacha': [17, .7],
      'olharX olharY palE palD feliz olhoEsc fecCurva sobOp sobEy sobDy sobEr sobDr corar': [22, .9],
      'bLarg bSorriso bAbre bO': [58, .85],
      'peEX peEY peDX peDY': [16, .7],
      'orelhaE orelhaD oculosY resp': [10, .5],
      'notas coracoes': [9, 1],
    },
    discretos: { eMao: 'mao', dMao: 'mao' },
    maoSolta: 280,
    bocas: [[.2, 10, 0], [.45, 11, .15], [.75, 10.5, .4], [.4, 7, 1], [.28, 12, 0], [.6, 8.5, .7], [0, 10.5, 0]],
    visemas: { A: [0, 9.5, 0], B: [.2, 10.5, 0], C: [.5, 11.5, .1], D: [.85, 11, .2], E: [.55, 8.5, .75], F: [.3, 6.5, 1],
      G: [.14, 11, 0], H: [.4, 10.5, 0], X: [0, 10.5, 0] },
    poses: POSES,
    andar,
    quadro,
    molde,
    vida,
    arrasto,
    manias: [
      // ajeita os óculos com a mão direita
      [1.6, (u, o) => { const k = Math.sin(Math.PI * u / 1.6); o.dX = (178 - 158) * k; o.dY = (116 - 296) * k; o.dCurva = -8 * k; o.oculosY = -3 * Math.max(0, Math.sin(Math.PI * (u - .5) / .6)); o.cabRot = -2 * k; }],
      // balança nas pontinhas dos pés
      [1.4, (u, o) => { const k = Math.sin(Math.PI * u / .7); o.pulo = 3 * Math.max(0, k); o.peEY = -2 * Math.max(0, k); o.peDY = -2 * Math.max(0, k); }],
      // olha em volta, para a turma
      [2.2, (u, o) => { const k = Math.sin(Math.PI * u / 2.2), s = Math.sin(u * 2.8); o.olharX = 4 * s * k; o.cabRot = 6 * s * k; o.sobOp = .6 * k; }],
    ],
  });
})();
