/* Mundo da Pipoca — o Kiko (quati criança, curioso), personagem vivo do motor de bonecos (js/boneco.js).
   Colega de turma da Pipoca, do tamanho dela (uns 0,96 da altura), sempre com a lupa na mão esquerda (da tela).
   O que faz ele parecer quati (e não tamanduá, porco ou elefante): o focinho é um CONE que sai do meio da cara, entre
   as manchinhas claras de baixo dos olhos, e afina até o narizinho escuro, com a pontinha levantada (o nariz é mais
   largo que a ponta e tem uma dobrinha logo acima); a máscara escura em volta dos olhos com as manchas claras em cima
   e embaixo; as orelhinhas redondas de borda clara; e o rabo comprido, EM PÉ, de anéis marcados, atrás dele.
   Desenho num espaço 320 × 380 (chão em y = 360; a cabeça gira em volta do pescoço (160, 240)), encolhido por
   ESCALA = 0,92 para o viewBox 294,4 × 349,6: a mesma unidade da Capi e do viewBox da Pipoca (mesmo tamanho de tela
   por unidade), com o chão em y = 331,2.
   Poses: normal (a lupa ao lado da cabeça), solta, feliz, acena, surpresa, palmas, pensa, sentada, come, fala,
   fareja (a ponta do focinho gira em volta da base, olhos fechadinhos) e lupa (a lente no olho e o olho GRANDE
   através dela); e o ciclo de andar (passinhos rápidos, rabo balançando, focinho farejando à frente).
   Duas poses internas, toqueE e toqueD, são a reação ao toque (os quadros-chave estão no ciclo delas); quem usa chama
   PC.boneco.reacoes.kiko(controle, lado) — lado -1 = tocaram à esquerda da tela, 1 = à direita. Devolve false se ele
   ainda está no meio da reação (o toque não vale). Dura 2250 ms e volta para a pose de antes.
   O olho na lente: a lente mostra a cabeça desenhada de novo, ampliada 1,6× em volta do centro da lente e recortada
   pelo círculo; aparece só quando a lente está em cima do olho (some pela distância), então nada "flutua" na lente. */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Dd = B.desenho, Qc = B.contas;
  const { T, RAD, lim, n1, n2, n3, suave, girar, chaves, atributos } = B;
  const C = {
    pelo: '#B8643A', mascara: '#8E4529', creme: '#FBE7C8', perna: '#8C4628',
    mao: '#4C2A20', maoEsc: '#2F1A16', anelClaro: '#EDBE85', anelEsc: '#5A2C1C', nariz: '#2E1B24',
    iris: '#E0A23A', pupila: '#22152F', bochecha: '#FF9CAB', boca: '#4A1F2A', lingua: '#FF8C8C',
    vidro: '#CFF1FF', aro: '#E0574F',
  };
  const CHAO = 360;
  const ESCALA = .92;                               // do espaço do desenho para a unidade da Capi (o viewBox da Pipoca)
  const PESC = [160, 240];                          // a cabeça gira em volta daqui
  const OLHO_E = [134, 186], OLHO_D = [186, 186];
  const LUPA = 56, LENTE = 25, AMPLIA = 1.6;       // do punho ao centro da lente; raio; aumento
  const RABO = [44, 30, 18, 9, 3, -3, -12, -26, -44], SEG = 31;   // ângulo de cada gomo (0 = em pé) e comprimento
  const MAOS = ['mao', 'aberta', 'punho'];
  /* A mochila da escola, nas costas (o discreto mochila: 'sim'): as mesmas cores da mochila azul dele pendurada no gancho
     (mochila(cor, bolso) em js/escola/sala.js, com cor = COR.azul e o bolso de BOLSO): o corpo, a tampa mais escura
     (tom(cor, -.12)), as alças (tom(cor, -.2)) e o verde do bolso (aqui nos bolsinhos dos lados: o bolso da frente e o
     botão amarelo ficam na parte de trás, que de frente não se vê). Os valores estão copiados aqui porque os arquivos
     da escola carregam depois. */
  const MOCHILA = { corpo: '#4D9DE0', tampa: '#448AC5', alca: '#3E7EB3', bolso: '#7CD36B' };
  const MOCHILA_EIXO = [160, 240];                  // ela balança (atrasada) em volta do alto das costas
  // as alças: do alto do ombro, peito abaixo, e por baixo do braço até o canto de baixo da mochila (que aparece do lado)
  const ALCA_E = [[133, 238], [126, 266], [120, 296], [101, 318]], ALCA_D = ALCA_E.map(([x, y]) => [320 - x, y]);

  const P0 = {
    pulo: 0, agacha: 0, inclina: 0,
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0,
    cabX: 0, cabY: 0, cabRot: 0,
    vira: 0, focX: 0, focY: 0, cheiro: 0,
    olharX: 0, olharY: 0, palE: 0, palD: 0, feliz: 0, olhoEsc: .95, fecCurva: -1,
    sobEy: 0, sobDy: 0, sobEr: 0, sobDr: 0, corar: .6,
    bLarg: 10, bSorriso: 1, bAbre: 0, bO: 0,
    eX: 100, eY: 306, eCurva: 14, lupaAng: -6, lupaOlho: 0,
    dX: 216, dY: 314, dCurva: 12, dGira: 0,
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    orelhaE: 0, orelhaD: 0, raboBal: 0,
  };

  /** Pulinho de altura h entre os segundos t0 e t1 (pernas encolhem no ar). */
  function pulinho(t, o, t0, t1, h) {
    const u = lim((t - t0) / (t1 - t0), 0, 1), k = Math.sin(Math.PI * u);
    o.pulo = h * 4 * u * (1 - u);
    o.peEY = -5 * k; o.peDY = -5 * k;
    o.agacha = chaves(t, [[t0 - .08, 0], [t0 - .02, .04], [t0 + .06, -.03], [t1 - .02, 0], [t1 + .04, .04], [t1 + .14, 0]]);
  }

  /** A reação ao toque em quadros-chave (t em segundos desde o toque; lado = para onde ele vira o focinho).
      0–200 vira o focinho e fareja (a ponta mexe 3 vezes); 200–500 levanta a lupa até o olho; 500–1300 olha pela
      lente (pisca aos 900, sobrancelhas no alto); 1300–1600 abaixa a lupa, "achei!" e pulinho de 10; até 2250 a
      alegria assenta e tudo volta a zero (o motor então devolve a pose de antes sem pulo). */
  function cicloToque(lado) {
    return (t, o) => {
      // o motor acende o ciclo de uma pose em 0,24 s; aqui ele já vale inteiro desde o primeiro quadro
      const cheio = 1 / lim(t / .24, .25, 1);
      const fung = t > .02 && t < .26 ? Math.sin(Math.PI * 2 * (t - .02) / .08) : 0;
      o.vira = chaves(t, [[0, 0], [.14, .8 * lado], [.24, .8 * lado], [.48, .12 * lado], [1.3, .12 * lado], [1.5, 0]]);
      o.focX = 5 * fung + chaves(t, [[0, 0], [.12, 4 * lado], [.26, 4 * lado], [.4, 0]]);
      o.focY = -2.5 * Math.abs(fung);
      o.cheiro = chaves(t, [[0, 0], [.05, 1], [.26, 1], [.4, 0]]);
      o.cabRot = chaves(t, [[0, 0], [.14, 4 * lado], [.3, 4 * lado], [.5, -2], [1.3, -2], [1.5, 0]]);
      const sono = chaves(t, [[0, 0], [.05, .55], [.24, .55], [.32, 0]]) + chaves(t, [[.84, 0], [.9, 1], [.98, 0]]);
      o.palE = sono; o.palD = sono;
      o.lupaOlho = chaves(t, [[.2, 0], [.5, 1], [1.3, 1], [1.55, 0]]);
      o.lupaAng = 74 * o.lupaOlho;
      o.eCurva = 8 * o.lupaOlho;
      o.sobEy = chaves(t, [[.45, 0], [.6, -7], [1.3, -7], [1.45, 0]]);
      o.sobDy = chaves(t, [[.45, 0], [.6, -5], [1.3, -5], [1.45, 0]]);
      o.olharX = chaves(t, [[0, 0], [.14, 3 * lado], [.3, 0], [.6, 2.5 * lado], [1.02, 2.5 * lado], [1.12, -2.5 * lado], [1.3, 0]]);
      const alegria = chaves(t, [[1.3, 0], [1.42, 1], [1.9, 1], [2.2, 0]]);
      o.feliz = alegria; o.bAbre = .8 * alegria; o.bLarg = 3 * alegria; o.corar = .35 * alegria;
      o.raboBal = 12 * Math.sin((t - 1.3) * 14) * chaves(t, [[1.3, 0], [1.4, 1], [1.9, 1], [2.1, 0]]);
      if (t > 1.2 && t < 1.8) pulinho(t, o, 1.36, 1.62, 10);
      for (const k in o) o[k] *= cheio;
    };
  }

  // ---------------------------------------------------------------- poses (mãos no espaço do desenho; ombros em ~ (124, 262) e (196, 262))
  const POSES = {
    normal: { p: { eX: 86, eY: 276, eCurva: 16, lupaAng: -16 }, vagueia: true },
    solta: { p: {}, vagueia: true },
    feliz: {
      p: { eX: 78, eY: 204, eCurva: 14, lupaAng: -16, dX: 244, dY: 204, dCurva: 14, feliz: 1, bAbre: .8, bLarg: 12.5, corar: .95 }, d: { dMao: 'aberta' },
      ciclo(t, o) { o.dGira = -11 * Math.sin(t * 8); o.lupaAng = 6 * Math.sin(t * 8); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -2.5 * Math.abs(Math.sin(t * 4)); o.raboBal = 8 * Math.sin(t * 8); },
    },
    acena: {
      p: { dX: 240, dY: 198, dCurva: 15, cabRot: 3, bAbre: .5, bLarg: 12, corpoX: -2, vira: .12 }, d: { dMao: 'aberta' },
      ciclo(t, o) { const a = 18 * Math.sin(t * 9), v = girar(20, -40, 0, 0, a); o.dX = v[0] - 20; o.dY = v[1] + 40; o.dGira = a * .6; o.cabRot = 1.4 * Math.sin(t * 4.5); o.raboBal = 5 * Math.sin(t * 4.5); },
    },
    surpresa: {
      p: { eX: 92, eY: 240, eCurva: 22, lupaAng: -28, dX: 230, dY: 232, dCurva: 22, olhoEsc: 1.06, palE: 0, palD: 0, sobEy: -7, sobDy: -7,
        bLarg: 6.5, bSorriso: 0, bAbre: .8, bO: 1, cabY: -3, corar: .75, orelhaE: 12, orelhaD: -12, raboBal: -5 },
      d: { dMao: 'aberta' }, entrada: 'pulinho',
    },
    palmas: {
      p: { eX: 140, eY: 290, eCurva: 20, lupaAng: -40, dX: 176, dY: 288, dCurva: 20, feliz: 1, bAbre: .7, bLarg: 12, corar: .9 }, d: { dMao: 'aberta' },
      calma: .4,
      ciclo(t, o) { const g = 13 * (.5 + .5 * Math.cos(Math.PI * 2 * t / .36)); o.dX = g; o.dY = -g * .3; o.corpoY = -2.5 * (1 - g / 13); o.cabRot = 3 * Math.sin(t * 3.1); o.raboBal = 6 * Math.sin(t * 3.1); },
    },
    pensa: {
      p: { dX: 180, dY: 276, dCurva: 30, olharX: -3.4, olharY: -4.4, cabRot: -5, vira: -.25, bLarg: 7, bSorriso: .5, sobDy: -6, sobDr: 8, sobEy: 2,
        corpoX: -2, peDX: -5, raboBal: -6 },
      d: { dMao: 'punho' },
      ciclo(t, o) { o.olharX = 1.4 * Math.sin(t * .9); o.cabRot = 1.6 * Math.sin(t * 1.1); o.raboBal = 4 * Math.sin(t * 1.3); },
    },
    sentada: {
      p: { corpoY: 14, peEY: -20, peDY: -20, peEX: -14, peDX: 14, eX: 124, eY: 306, eCurva: 16, lupaAng: -22, dX: 196, dY: 310, dCurva: 16, bSorriso: 1.1 },
      vagueia: true, calma: .25,
    },
    come: {
      p: { dX: 190, dY: 284, dCurva: 26, palE: .4, palD: .4, bLarg: 7, corar: .95, cabY: 2 }, d: { dMao: 'punho' },   // a mão ao lado do queixo: a boca mastigando aparece
      calma: .5,
      ciclo(t, o) { const m = Math.abs(Math.sin(t * 8)); o.bAbre = .32 * m; o.bLarg = 1.5 * m; o.cabY = 1.2 * m; o.dY = -2 * m; o.focY = -1.2 * m; },
    },
    fala: {
      p: { dX: 236, dY: 268, dCurva: 16, bSorriso: .7, cabRot: 2, vira: .1 }, d: { dMao: 'aberta' },
      ciclo(t, o) {
        o.dX = 4 * Math.sin(t * 3.1); o.dY = 6 * Math.sin(t * 4.3 + 1); o.dGira = 9 * Math.sin(t * 3.1 + .6);
        o.bAbre = .55 * Math.max(0, Math.sin(t * 10)) * (Math.sin(t * 1.7) > -.6 ? 1 : 0);   // sílabas curtas, com pausas
      },
    },
    fareja: {
      p: { palE: 1, palD: 1, fecCurva: -.5, cheiro: 1, cabY: -4, cabRot: 0, vira: .1, bLarg: 7, bSorriso: .8, raboBal: 4 },
      calma: .3,
      ciclo(t, o) { const w = Math.PI * 2 * 2.4 * t; o.focX = 6 * Math.cos(w); o.focY = 3 * Math.sin(w); o.cabRot = 1.2 * Math.sin(w * .25); },
    },
    lupa: {
      p: { lupaOlho: 1, lupaAng: 58, eX: 82, eY: 216, eCurva: 22, palD: .5, sobEy: -7, sobDy: 3, sobDr: -6, bLarg: 6, bSorriso: .3, bAbre: .2, bO: .7, cabRot: -2 },
      vagueia: true, calma: .5,
    },
    toqueE: { p: { eX: 86, eY: 276, eCurva: 16, lupaAng: -16 }, ciclo: cicloToque(-1), calma: .3 },
    toqueD: { p: { eX: 86, eY: 276, eCurva: 16, lupaAng: -16 }, ciclo: cicloToque(1), calma: .3 },
  };

  /** Um passo (passinhos rápidos): os pés sobem um de cada vez, o rabo balança em pé atrás e o focinho fareja à frente
      (vira para +x, o lado para onde a cena leva quem anda sem espelhar). */
  function andar(t, o) {
    const f = Math.PI * 2 * t / .5, s = Math.sin(f), a = Math.abs(s);
    o.peEY = -12 * Math.max(0, s); o.peDY = -12 * Math.max(0, -s);
    o.peEX = 3 * s; o.peDX = 3 * s;
    o.corpoY = 3 * (1 - a) - 1.5; o.troncoRot = 2.6 * s; o.corpoX = 2 * s;
    o.cabRot = -1.4 * s; o.cabY = -1.2 * a;
    o.eY = -4 * s; o.dY = 7 * s; o.dX = 3 * s;
    o.raboBal = 9 * s;
    o.vira = .45; o.focX = 3 * Math.sin(t * 23); o.focY = -1.4 * Math.abs(Math.sin(t * 23));
    o.orelhaE = 3 * s; o.orelhaD = 3 * s;
  }

  // ---------------------------------------------------------------- desenho fixo
  const TRONCO = 'M160 234 C 194 234 211 262 211 294 C 211 326 192 342 160 342 C 128 342 109 326 109 294 C 109 262 126 234 160 234 Z';
  const BARRIGA = 'M160 264 C 178 264 187 282 187 302 C 187 323 176 335 160 335 C 144 335 133 323 133 302 C 133 282 142 264 160 264 Z';
  const NARIZ = 'M-11.5 -1.5 C -12 -8 -6 -9.5 0 -9.5 C 6 -9.5 12 -8 11.5 -1.5 C 11 4.5 5.5 7 0 7 C -5.5 7 -11 4.5 -11.5 -1.5 Z';

  function maoSvg(tipo) {
    const cor = C.mao, esc = C.maoEsc;
    const risq = d => `<path d="${d}" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`;
    // dedos compridos de quem mexe em tudo
    if (tipo === 'aberta') return `<circle r="11" fill="${cor}" stroke="${T}" stroke-width="5.4"/>` +
      Dd.dedos([[-50, 22, 5.6], [-17, 25, 5.6], [17, 25, 5.6], [50, 22, 5.6], [-112, 16, 6]], cor) + `<circle r="10.9" fill="${cor}"/><ellipse cx="1" cy="1.5" rx="5" ry="4" fill="${esc}" opacity=".5"/>`;
    if (tipo === 'punho') return `<circle r="12.6" fill="${cor}" stroke="${T}" stroke-width="5.4"/>` + risq('M6 -7.2 q 5 1 7 4 M7.4 -1.4 q 4.6 1.2 5.6 4.2 M6.2 4.4 q 3.4 1.8 4 4.6');
    return `<circle r="11" fill="${cor}" stroke="${T}" stroke-width="5.4"/>` + Dd.dedos([[-26, 19, 5.6], [2, 21, 5.6], [30, 18, 5.6]], cor) + `<circle r="10.9" fill="${cor}"/>`;
  }

  /** O rabo em pé: uma corrente de gomos; a base acompanha o corpo, o meio e a ponta vêm atrasados (arrasto). */
  function rabo(q, p, base) {
    const b = p.raboB == null ? p.raboBal : p.raboB, m = p.raboM == null ? b : p.raboM, pt = p.raboT == null ? m : p.raboT;
    let x = base[0], y = base[1];
    const pts = [[x, y]];
    for (let i = 0; i < RABO.length; i++) {
      const s = i / (RABO.length - 1);
      const giro = b + (m - b) * Math.min(1, s * 2) + (pt - m) * Math.max(0, s * 2 - 1);
      const ang = (RABO[i] + giro) * RAD;
      x += Math.sin(ang) * SEG; y -= Math.cos(ang) * SEG;
      pts.push([x, y]);
    }
    let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      d += ` Q ${n1(pts[i][0])} ${n1(pts[i][1])} ${n1((pts[i][0] + pts[i + 1][0]) / 2)} ${n1((pts[i][1] + pts[i + 1][1]) / 2)}`;
    }
    const u = pts[pts.length - 1], v = pts[pts.length - 2];
    d += ` L ${n1(u[0])} ${n1(u[1])}`;
    q['rabo1.d'] = d; q['rabo2.d'] = d; q['rabo3.d'] = d;
    q['raboPonta.d'] = `M${n1(v[0] + (u[0] - v[0]) * .45)} ${n1(v[1] + (u[1] - v[1]) * .45)} L ${n1(u[0])} ${n1(u[1])}`;
  }

  function quadro(p, t) {
    const q = {};
    q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 160 ${CHAO}) translate(160 ${CHAO}) ` +
      `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-160 -${CHAO})`;
    const alt = lim(p.pulo / 120, 0, .75);
    q['sombra.rx'] = n1(70 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
    const bx = p.corpoX, by = p.corpoY, tr = p.troncoRot, r = p.resp;
    const noCorpo = (x, y) => { const g = girar(x, y, 160, 334, tr); return [g[0] + bx, g[1] + by]; };
    rabo(q, p, noCorpo(186, 318));
    Qc.perna(q, 'E', noCorpo(146, 326), 141 + p.peEX, 351 + p.peEY, 351, 18);
    Qc.perna(q, 'D', noCorpo(174, 326), 179 + p.peDX, 351 + p.peDY, 351, 18);
    q['corpo.transform'] = `translate(${n1(bx)} ${n1(by)}) rotate(${n2(tr)} 160 334) translate(160 340) scale(${n3(1 - .006 * r)} ${n3(1 + .012 * r)}) translate(-160 -340)`;
    // a mochila vai com o tronco (atrás dele) e, andando ou pulando, balança um tiquinho atrasada (arrasto: mochilaRot,
    // mochilaY); as alças vão com o tronco e a ponta de baixo delas acompanha a mochila
    const mr = p.mochilaRot || 0, my = p.mochilaY || 0;
    q['mochilaAtras.transform'] = q['corpo.transform'] + ` translate(0 ${n1(my)}) rotate(${n2(mr)} ${MOCHILA_EIXO[0]} ${MOCHILA_EIXO[1]})`;
    q['alcas.transform'] = q['corpo.transform'];
    const alca = (k, pts) => {
      const fim = girar(pts[3][0], pts[3][1], MOCHILA_EIXO[0], MOCHILA_EIXO[1], mr);
      const d = `M${pts[0][0]} ${pts[0][1]} C ${pts[1][0]} ${pts[1][1]} ${pts[2][0]} ${pts[2][1]} ${n1(fim[0])} ${n1(fim[1] + my)}`;
      q[k + '1.d'] = d; q[k + '2.d'] = d;
    };
    alca('alcaE', ALCA_E); alca('alcaD', ALCA_D);
    // cabeça
    const pesc = noCorpo(PESC[0], PESC[1] - 1.5 * r), cx = pesc[0] - PESC[0] + p.cabX, cy = pesc[1] - PESC[1] + p.cabY, rot = p.cabRot + tr * .4;
    const cabT = `translate(${n1(cx)} ${n1(cy)}) rotate(${n2(rot)} ${PESC[0]} ${PESC[1]})`;
    q['cab.transform'] = cabT;
    const v = lim(p.vira, -1, 1);
    q['orelhaE.transform'] = `translate(${n1(2 * v)} 0) rotate(${n2(p.orelhaE)} 120 152)`;
    q['orelhaD.transform'] = `translate(${n1(2 * v)} 0) rotate(${n2(p.orelhaD)} 200 152)`;
    const rosto = `translate(${n1(10 * v)} 0)`;
    q['rosto.transform'] = rosto; q['rosto2.transform'] = rosto; q['rostoG.transform'] = rosto;
    Qc.olho(q, 'E', OLHO_E[0], OLHO_E[1], p, p.palE); Qc.olho(q, 'D', OLHO_D[0], OLHO_D[1], p, p.palD);
    Qc.olho(q, 'G', OLHO_E[0], OLHO_E[1], p, p.palE);
    q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
    q['sobE.transform'] = `translate(${OLHO_E[0] - 1} ${n1(160 + p.sobEy)}) rotate(${n2(p.sobEr)})`;
    q['sobD.transform'] = `translate(${OLHO_D[0] + 1} ${n1(160 + p.sobDy)}) rotate(${n2(p.sobDr)})`;
    q['sobG.transform'] = q['sobE.transform'];
    q['cora.opacity'] = n2(lim(p.corar, 0, 1));
    // a cara afina até o focinho: o contorno de baixo da cabeça É o cone do focinho (das bochechas até o narizinho),
    // então ele lê como quati, e não como tromba grudada numa cara redonda. A ponta anda mais que a base quando ele
    // vira a cara (está mais perto de quem olha) e é ela que gira no farejar; o queixo desce quando a boca abre.
    const fbx = 160 + 12 * v, fby = 203, ftx = 160 + 34 * v + p.focX, fty = 246 + p.focY;
    const qy = fty + 30 + 9 * lim(p.bAbre, 0, 1.3);
    const cab = `M226 186 C 226 216 ${n1(ftx + 40)} ${n1(fty - 12)} ${n1(ftx + 13)} ${n1(fty + 7)} C ${n1(ftx + 10)} ${n1(qy)} ${n1(ftx - 10)} ${n1(qy)} ` +
      `${n1(ftx - 13)} ${n1(fty + 7)} C ${n1(ftx - 40)} ${n1(fty - 12)} 94 216 94 186 C 92 150 116 124 160 124 C 204 124 228 150 226 186 Z`;
    q['cabeca.d'] = q['cabecaL.d'] = q['cabecaG.d'] = q['cabecaC.d'] = cab;
    // os lados do focinho e o queixo são claros (recortados pela cabeça); o meio do focinho é da cor da testa
    // o lado que se afasta (para onde a ponta vai) encolhe: a bochecha clara de lá some atrás do focinho
    const kE = lim(1 + 2.2 * v, 0, 1), kD = lim(1 - 2.2 * v, 0, 1), mc = 160 + 10 * v;
    q['bigode.d'] = `M${n1(mc - 44 * kE)} 218 C ${n1(mc - 28 * kE)} 206 ${n1(mc + 28 * kD)} 206 ${n1(mc + 44 * kD)} 218 ` +
      `C ${n1(mc + 42 * kD)} 234 ${n1(ftx + 24 * kD)} ${n1(fty - 6)} ${n1(ftx + 16)} ${n1(qy + 10)} ` +
      `L ${n1(ftx - 16)} ${n1(qy + 10)} C ${n1(ftx - 24 * kE)} ${n1(fty - 6)} ${n1(mc - 42 * kE)} 234 ${n1(mc - 44 * kE)} 218 Z`;
    q['ponte.d'] = `M${n1(fbx - 16)} 192 C ${n1(fbx - 15)} 214 ${n1(ftx - 11)} ${n1(fty - 20)} ${n1(ftx - 8)} ${n1(fty - 4)} ` +
      `L ${n1(ftx + 8)} ${n1(fty - 4)} C ${n1(ftx + 11)} ${n1(fty - 20)} ${n1(fbx + 15)} 214 ${n1(fbx + 16)} 192 Z`;
    const perto = (a, b) => n1(a + (b - a) * .62);
    q['focinhoLE.d'] = `M${perto(fbx - 15.5, ftx - 10)} ${perto(fby, fty - 12)} Q ${n1(ftx - 11)} ${n1(fty - 14)} ${n1(ftx - 8.5)} ${n1(fty - 3)}`;
    q['focinhoLD.d'] = `M${perto(fbx + 15.5, ftx + 10)} ${perto(fby, fty - 12)} Q ${n1(ftx + 11)} ${n1(fty - 14)} ${n1(ftx + 8.5)} ${n1(fty - 3)}`;
    // o traço do lado que se afasta encosta no contorno da cabeça: some, para não dobrar a linha
    q['focinhoLE.opacity'] = n2(lim(1 + 2.5 * v, 0, 1)); q['focinhoLD.opacity'] = n2(lim(1 - 2.5 * v, 0, 1));
    q['dobra.d'] = `M${n1(ftx - 6)} ${n1(fty - 11)} Q ${n1(ftx)} ${n1(fty - 14)} ${n1(ftx + 6)} ${n1(fty - 11)}`;
    const incl = Math.atan2(ftx - fbx, fty - fby) / RAD;
    q['nariz.transform'] = `translate(${n1(ftx)} ${n1(fty - 1)}) rotate(${n1(-incl * .6)})`;
    const k = lim(p.cheiro, 0, 1), sopro = Math.sin(t * 18);
    q['cheiro.opacity'] = n2(k);
    q['cheiro.transform'] = `translate(${n1(ftx)} ${n1(fty - 2)}) scale(${n2(.9 + .12 * sopro)})`;
    const mx = ftx - 2 * v;
    Qc.boca(q, p, mx, fty + 16, .72);
    q['lingua.cx'] = n1(mx);
    // braço direito (livre)
    Qc.braco(q, 'd', noCorpo(196, 262 - 1.2 * r), p.dX + bx, p.dY + by, p.dCurva, p.dGira);
    // braço esquerdo com a lupa: com lupaOlho = 1 a mão vai aonde a lente fica em cima do olho esquerdo
    const ol = girar(OLHO_E[0] + 10 * v, OLHO_E[1], PESC[0], PESC[1], rot);
    ol[0] += cx; ol[1] += cy;
    const a = p.lupaAng * RAD, ux = Math.sin(a), uy = -Math.cos(a), kl = lim(p.lupaOlho, 0, 1);
    let hx = p.eX + bx, hy = p.eY + by;
    if (kl > 0) { hx += (ol[0] - ux * LUPA - hx) * kl; hy += (ol[1] - uy * LUPA - hy) * kl; }
    Qc.braco(q, 'e', noCorpo(124, 262 - 1.2 * r), hx, hy, p.eCurva, 0);
    const lx = hx + ux * LUPA, ly = hy + uy * LUPA;
    q['cabo.d'] = q['cabo2.d'] = `M${n1(hx - ux * 13)} ${n1(hy - uy * 13)} L ${n1(lx - ux * LENTE)} ${n1(ly - uy * LENTE)}`;
    q['punhoE.transform'] = `translate(${n1(hx)} ${n1(hy)}) rotate(${n1(p.lupaAng + 180)})`;
    q['lupa.transform'] = `translate(${n1(lx)} ${n1(ly)})`;
    const longe = Math.hypot(lx - ol[0], ly - ol[1]);
    q['lente.opacity'] = n2(suave(1 - longe / 26));
    q['lenteDentro.transform'] = `scale(${AMPLIA}) translate(${n1(-lx)} ${n1(-ly)}) ` + cabT;
    return q;
  }

  function molde(q, d, vivo, id) {
    const a = atributos(q, vivo);
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const mostra = k => vivo || parseFloat(q[k + '.opacity']) > .02;
    const linha = (dd, cor, w, extra = '') => `<path d="${dd}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
    // as peças da mochila: vivo, sempre no desenho (o motor mostra e esconde tudo o que tem data-p="mochila_sim");
    // parado, só com a mochila
    const veste = s => (vivo ? `<g data-p="mochila_sim" display="${d.mochila === 'sim' ? 'inline' : 'none'}">${s}</g>` : d.mochila === 'sim' ? s : '');
    const maoD = `<g${a('dM', 'transform')}>` + MAOS.filter(tp => vivo || tp === d.dMao).map(tp =>
      `<g${vivo ? ` data-p="dMao_${tp}" display="${tp === d.dMao ? 'inline' : 'none'}"` : ''}>${maoSvg(tp)}</g>`).join('') + `</g>`;
    const pe = L => `<g${a('pe' + L, 'transform')}><ellipse cx="${L === 'E' ? -2 : 2}" rx="18" ry="9" fill="${C.mao}" ${cont}/>` +
      linha(L === 'E' ? 'M-14 -1 v 5 M-6 1 v 5 M2 1 v 5' : 'M14 -1 v 5 M6 1 v 5 M-2 1 v 5', T, 2.4, ' opacity=".5"') + `</g>`;
    // o olho (o mesmo da Pipoca e da Capi), com a pálpebra na cor da máscara
    const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const olhoSvg = L => (!mostra('ol' + L) ? '' : `<g${a('ol' + L, 'transform', 'opacity')}>` +
      `<g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
      `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.mascara}"/>` +
      `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g></g>`) +
      (mostra('fec' + L) ? `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="6.2" stroke-linecap="round"/>` : '');
    // máscara: escura em volta do olho, mancha clara em cima (a sobrancelha, que sobe) e embaixo
    const mascara = ([x, y], lado) => `<ellipse cx="${x}" cy="${y + 1}" rx="21" ry="21.5" fill="${C.mascara}"/>` +
      `<ellipse cx="${x - lado * 7}" cy="${y + 26}" rx="14" ry="6.5" transform="rotate(${lado * -22} ${x - lado * 7} ${y + 26})" fill="${C.creme}"/>`;
    const sobrancelha = (L, lado) => `<g${a('sob' + L, 'transform')}><ellipse rx="13.5" ry="5.6" transform="rotate(${lado * 8})" fill="${C.creme}"/>` +
      linha(lado < 0 ? 'M-11 -2.5 Q -1 -8.5 10 -4' : 'M11 -2.5 Q 1 -8.5 -10 -4', T, 3.6) + `</g>`;
    const orelha = (L, x, lado) => `<g${a('orelha' + L, 'transform')}><circle cx="${x}" cy="142" r="16" fill="${C.creme}" ${cont}/>` +
      `<circle cx="${x + lado * 1.5}" cy="143.5" r="9.5" fill="${C.mascara}"/></g>`;
    return `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath><clipPath id="${id}b"><path${a('bocaC', 'd')}/></clipPath>` +
      `<clipPath id="${id}c"><path${a('cabecaC', 'd')}/></clipPath><clipPath id="${id}l"><circle r="${LENTE - 1}"/></clipPath></defs>` +
      `<g transform="scale(${ESCALA})">` +
      `<ellipse${a('sombra', 'rx', 'opacity')} cx="160" cy="${CHAO}" ry="9" fill="rgba(58,42,90,.18)"/>` +
      `<g${a('tudo', 'transform')}>` +
      // o rabo em pé, atrás de tudo: contorno, anéis claros, anéis escuros (tracejado) e a pontinha escura
      `<path${a('rabo1', 'd')} fill="none" stroke="${T}" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path${a('rabo2', 'd')} fill="none" stroke="${C.anelClaro}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path${a('rabo3', 'd')} fill="none" stroke="${C.anelEsc}" stroke-width="25" stroke-dasharray="17 17" stroke-dashoffset="-6" stroke-linejoin="round"/>` +
      `<path${a('raboPonta', 'd')} fill="none" stroke="${C.anelEsc}" stroke-width="25" stroke-linecap="round"/>` +
      // a mochila nas costas: entre o rabo e o corpo; de frente aparecem o alto dela dos dois lados do pescoço e os lados
      // (com os bolsinhos verdes) para fora do corpo
      veste(`<g${a('mochilaAtras', 'transform')}>` +
        linha('M140 234 Q 138 204 160 204 Q 182 204 180 234', T, 14) + linha('M140 234 Q 138 204 160 204 Q 182 204 180 234', MOCHILA.alca, 7) +
        `<rect x="92" y="226" width="136" height="108" rx="34" fill="${MOCHILA.corpo}" ${cont}/>` +
        `<path d="M92 262 Q 92 224 160 224 Q 228 224 228 262 Q 228 288 160 288 Q 92 288 92 262 Z" fill="${MOCHILA.tampa}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
        `<ellipse cx="102" cy="250" rx="4" ry="10" fill="#fff" opacity=".3" transform="rotate(20 102 250)"/>` +
        [[84, 1], [236, -1]].map(([x, lado]) => `<rect x="${lado > 0 ? x : x - 26}" y="292" width="26" height="38" rx="10" fill="${MOCHILA.bolso}" stroke="${T}" stroke-width="5"/>` +
          linha(`M${x + lado * 5} 302 H ${x + lado * 21}`, T, 3.5)).join('') +
        `</g>`) +
      // pernas e pés escuros
      Dd.membro(a, 'pnE', C.perna, 19) + Dd.membro(a, 'pnD', C.perna, 19) + pe('E') + pe('D') +
      // tronco com a barriga clara
      `<g${a('corpo', 'transform')}><path d="${TRONCO}" fill="${C.pelo}" ${cont}/>` +
      `<path d="${BARRIGA}" fill="${C.creme}"/><ellipse cx="124" cy="270" rx="14" ry="6" fill="#fff" opacity=".14" transform="rotate(-40 124 270)"/></g>` +
      // as alças da mochila: por cima do peito, por baixo da cabeça, dos braços e da lupa
      veste(`<g${a('alcas', 'transform')}>` + Dd.membro(a, 'alcaE', MOCHILA.alca, 12) + Dd.membro(a, 'alcaD', MOCHILA.alca, 12) + `</g>`) +
      // cabeça
      `<g${a('cab', 'transform')}>` +
      orelha('E', 116, 1) + orelha('D', 204, -1) +
      `<path${a('cabeca', 'd')} fill="${C.pelo}"/>` +
      `<g clip-path="url(#${id}c)"><path${a('bigode', 'd')} fill="${C.creme}"/></g>` +
      `<path d="M122 140 C 134 130 148 127 160 127 C 146 133 134 141 128 152 Z" fill="#fff" opacity=".14"/>` +
      `<g${a('rosto', 'transform')}>` + mascara(OLHO_E, 1) + mascara(OLHO_D, -1) + `</g>` +
      // o cone do focinho, os traços dos lados perto da ponta e o contorno da cabeça (que afina junto)
      `<path${a('ponte', 'd')} fill="${C.pelo}"/>` +
      `<path${a('focinhoLE', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` +
      `<path${a('focinhoLD', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` +
      `<path${a('cabecaL', 'd')} fill="none" ${cont}/>` +
      `<g${a('rosto2', 'transform')}>` +
      `<g${a('cora', 'opacity')} fill="${C.bochecha}"><ellipse cx="108" cy="222" rx="9" ry="5.5" opacity=".75"/><ellipse cx="212" cy="222" rx="9" ry="5.5" opacity=".75"/></g>` +
      olhoSvg('E') + olhoSvg('D') + sobrancelha('E', -1) + sobrancelha('D', 1) +
      (mostra('arcos') ? `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="6.4" stroke-linecap="round">` +
        `<path d="M${OLHO_E[0] - 12} ${OLHO_E[1] + 4} Q ${OLHO_E[0]} ${OLHO_E[1] - 12} ${OLHO_E[0] + 12} ${OLHO_E[1] + 4}"/>` +
        `<path d="M${OLHO_D[0] - 12} ${OLHO_D[1] + 4} Q ${OLHO_D[0]} ${OLHO_D[1] - 12} ${OLHO_D[0] + 12} ${OLHO_D[1] + 4}"/></g>` : '') +
      `</g>` +
      `<path${a('dobra', 'd')} fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` +
      // o narizinho escuro na ponta (mais largo que a ponta: a pontinha levantada)
      `<g${a('nariz', 'transform')}><path d="${NARIZ}" fill="${C.nariz}" stroke="${T}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<ellipse cx="-3.5" cy="-5" rx="4.5" ry="1.8" fill="#fff" opacity=".4"/></g>` +
      (mostra('cheiro') ? `<g${a('cheiro', 'opacity', 'transform')} fill="none" stroke="${T}" stroke-width="2.8" stroke-linecap="round" opacity=".7">` +
        `<path d="M-19 -9 Q -25 -2 -19 5 M-27 -12 Q -35 -2 -27 8"/><path d="M19 -9 Q 25 -2 19 5 M27 -12 Q 35 -2 27 8"/></g>` : '') +
      `<path${a('boca', 'd')} fill="${C.boca}"/>` +
      `<g clip-path="url(#${id}b)"><ellipse${a('lingua', 'cx', 'cy', 'rx', 'ry', 'opacity')} fill="${C.lingua}"/></g>` +
      `<path${a('bocaT', 'd')} fill="none" stroke="${T}" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>` +
      `</g>` +
      // braço direito
      Dd.membro(a, 'dB', C.pelo, 17) + maoD +
      // braço esquerdo com a lupa: cabo, lente (com o olho ampliado dentro) e o punho por cima do cabo
      Dd.membro(a, 'eB', C.pelo, 17) +
      `<path${a('cabo', 'd')} fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/>` +
      `<path${a('cabo2', 'd')} fill="none" stroke="${C.aro}" stroke-width="6" stroke-linecap="round"/>` +
      `<g${a('lupa', 'transform')}>` +
        `<circle r="${LENTE}" fill="${C.vidro}" opacity=".35"/>` +
        (mostra('lente') ? `<g${a('lente', 'opacity')} clip-path="url(#${id}l)"><g${a('lenteDentro', 'transform')}>` +
          `<path${a('cabecaG', 'd')} fill="${C.pelo}"/>` +
          `<g${a('rostoG', 'transform')}>` + mascara(OLHO_E, 1) + olhoSvg('G') + sobrancelha('G', -1) + `</g></g>` +
          `<circle r="${LENTE}" fill="${C.vidro}" opacity=".18"/></g>` : '') +
        `<ellipse cx="-9" cy="-10" rx="8" ry="3.6" transform="rotate(-40 -9 -10)" fill="#fff" opacity=".75"/>` +
        `<circle r="${LENTE}" fill="none" stroke="${T}" stroke-width="7.5"/><circle r="${LENTE}" fill="none" stroke="${C.aro}" stroke-width="3.4"/></g>` +
      `<g${a('punhoE', 'transform')}>${maoSvg('punho')}</g>` +
      `</g></g>`;
  }

  /** As orelhinhas tremem de vez em quando, o rabo nunca fica parado de todo e o focinho dá umas fungadinhas. */
  function vida(p, t, dt, mem) {
    const acaso = PC.util.acaso;
    p.raboBal += 3 * Math.sin(t * 1.1);
    if (mem.proxFunga == null) { mem.proxFunga = t + 2 + 3 * acaso(); mem.proxOrelha = t + 3 + 4 * acaso(); }
    if (mem.fungaT == null && t >= mem.proxFunga) mem.fungaT = t;
    if (mem.fungaT != null) {
      const u = (t - mem.fungaT) / .36;
      if (u >= 1) { mem.fungaT = null; mem.proxFunga = t + 3 + 4 * acaso(); }
      else { const w = Math.sin(u * Math.PI * 4) * (1 - u); p.focX += 3 * w; p.focY -= 1.5 * Math.abs(w); }
    }
    if (mem.orelhaT == null && t >= mem.proxOrelha) { mem.orelhaT = t; mem.orelhaLado = acaso() < .5 ? 'E' : 'D'; }
    if (mem.orelhaT != null) {
      const u = (t - mem.orelhaT) / .5;
      if (u >= 1) { mem.orelhaT = null; mem.proxOrelha = t + 4 + 6 * acaso(); }
      else p['orelha' + mem.orelhaLado] += 12 * Math.sin(u * Math.PI * 3) * (1 - u) * (mem.orelhaLado === 'E' ? -1 : 1);
    }
  }

  /** O rabo balança atrasado: a base vai com o corpo, o meio persegue a base e a ponta persegue o meio (mola mais mole,
      atrasa mais); no pulo a ponta fica para trás. As orelhinhas vão atrasadas com a cabeça (como na Capi). */
  function arrasto(p, dt, mem) {
    const base = p.raboBal + p.corpoX * 1.4 + p.troncoRot * 2;
    const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY - p.cabY;
    if (mem.m == null) { mem.m = base; mem.vm = 0; mem.t = base; mem.vt = 0; mem.cab = giro; mem.alt = altura; mem.vCab = 0; mem.vAlt = 0; }
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      mem.vm += ((base - mem.m) * 110 - mem.vm * 10) * h; mem.m += mem.vm * h;
      mem.vt += ((mem.m - mem.t) * 55 - mem.vt * 6.5) * h; mem.t += mem.vt * h;
    }
    const vc = (giro - mem.cab) / dt, va = (altura - mem.alt) / dt;
    mem.cab = giro; mem.alt = altura;
    const f = Math.min(1, dt * 9);
    mem.vCab += (lim(vc, -160, 160) - mem.vCab) * f; mem.vAlt += (lim(va, -260, 260) - mem.vAlt) * f;
    p.raboB = base; p.raboM = mem.m; p.raboT = mem.t - lim(mem.vAlt * .05, -12, 12);
    p.orelhaE += -mem.vCab * .07 - mem.vAlt * .05; p.orelhaD += -mem.vCab * .07 + mem.vAlt * .05;
    // a mochila persegue o tronco com uma mola firme: no andar gira um pouquinho atrasada; no pulo afunda quando ele
    // sobe e sobe quando ele cai (no máximo 3° e 3); parado, a diferença é zero
    const bal = p.troncoRot - p.corpoX * .6;
    if (mem.mb == null) { mem.mb = bal; mem.vmb = 0; }
    for (let i = 0; i < 2; i++) { mem.vmb += ((bal - mem.mb) * 320 - mem.vmb * 26) * h; mem.mb += mem.vmb * h; }
    p.mochilaRot = lim((mem.mb - bal) * 1.2, -3, 3);
    p.mochilaY = lim(mem.vAlt * .012, -3, 3);
  }

  PC.boneco.especie('kiko', {
    viewBox: '0 0 294.4 349.6',                      // 320 × 380 × ESCALA
    P0,
    molas: {
      'eX eY eCurva dX dY dCurva dGira': [15, .62],
      'lupaAng lupaOlho': [13, .8],
      'cabX cabY cabRot troncoRot inclina corpoX corpoY': [13, .62],            // criança: um pouco mais ligeiro que a Capi
      'vira focX focY': [16, .72],
      'pulo agacha': [17, .7],
      'olharX olharY palE palD feliz olhoEsc fecCurva sobEy sobDy sobEr sobDr corar cheiro': [22, .9],
      'bLarg bSorriso bAbre bO': [58, .85],
      'peEX peEY peDX peDY': [16, .7],
      'orelhaE orelhaD resp': [10, .5],
      'raboBal': [8, .55],
    },
    discretos: { dMao: 'mao', mochila: 'nao' },
    maoSolta: 296,
    bocas: [[.2, 8.5, 0], [.45, 9.5, .15], [.75, 9, .4], [.4, 6, 1], [.28, 10, 0], [.6, 7.5, .7], [0, 9, 0]],
    poses: POSES,
    andar,
    quadro,
    molde,
    vida,
    arrasto,
    manias: [
      // fareja o ar: cabeça para cima, olhos fechadinhos, a ponta do focinho gira
      [1.8, (u, o) => { const k = Math.sin(Math.PI * u / 1.8), w = u * 15; o.cabY = -4 * k; o.focX = 6 * Math.cos(w) * k; o.focY = 3 * Math.sin(w) * k; o.palE = .9 * k; o.palD = .9 * k; o.cheiro = k; o.vira = .2 * Math.sin(u * 2.4) * k; }],
      // olha pela lupa para o chão: a lente desce para a frente e ele olha para baixo
      [2.4, (u, o) => { const k = suave(u / .45) * suave((2.4 - u) / .45); o.eX = 28 * k; o.eY = 56 * k; o.lupaAng = 42 * k; o.olharY = 5 * k; o.olharX = 2 * Math.sin(u * 3) * k; o.cabY = 3 * k; o.cabRot = -4 * k; o.sobEy = -5 * k; o.bO = .6 * k; o.bAbre = .15 * k; }],
      // o rabo balança de um lado para o outro
      [2.2, (u, o) => { const k = Math.sin(Math.PI * u / 2.2); o.raboBal = 16 * Math.sin(u * 6) * k; o.cabRot = 1.5 * Math.sin(u * 6 - .8) * k; }],
      // coça a orelha direita: a mão sobe, a cabeça inclina para ela, coça rapidinho e o olho daquele lado aperta
      [1.9, (u, o) => {
        const k = suave(u / .4) * suave((1.9 - u) / .4), c = u > .4 && u < 1.5 ? Math.sin(u * 34) : 0;
        o.dX = 4 * k; o.dY = -150 * k + 4 * c * k; o.dCurva = 16 * k; o.cabRot = 9 * k; o.palD = .75 * k; o.orelhaD = 6 * c * k; o.bSorriso = .2 * k;
      }],
    ],
  });

  /** A reação ao toque (ver o topo do arquivo). */
  PC.boneco.reacoes = PC.boneco.reacoes || {};
  PC.boneco.reacoes.kiko = (controle, lado) => {
    if (/^toque/.test(controle.poseAtual)) return false;
    if (PC.som && PC.som.kiko) PC.som.kiko();
    controle.momento(lado < 0 ? 'toqueE' : 'toqueD', 2250);
    return true;
  };
})();
