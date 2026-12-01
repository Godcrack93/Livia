/* Mundo da Pipoca — a Tuca (tucana-toco), da turma da escola: personagem vivo do motor de bonecos (js/boneco.js).
   Falante e cantora. Do tamanho da Pipoca (o alto da cabeça a ~0,96 dela; o laço passa um pouco). O que faz ela ser
   tucano: o BICÃO laranja e amarelo com a pontinha preta (é a boca dela: a parte de baixo gira em volta da base, a de
   cima é presa na cabeça), o corpo preto redondo com o peito branco-creme, a pele laranja e o anel azul em volta dos
   olhos, as penas vermelhas embaixo do rabo, as ASAS no lugar dos braços e os pés de passarinho (dois dedos para a
   frente, dois para trás). O laço rosa no alto da cabeça e o rabo balançam atrasados.
   Desenho com a origem no chão, no meio dos pés (como nos esboços de teste/escola-turma.html), encaixado no viewBox
   330 × 280 com o chão em y = 262. A cabeça está de três-quartos, virada para a direita (o bico aponta para a direita).
   Poses: normal (asas fechadas do lado do corpo), solta, fala, feliz, acena (com a ponta das penas), surpresa, palmas,
   pensa, sentada, come, canta (as notas saem do bico), danca; o ciclo de andar (saltitando, pés juntos); e trinado,
   que é a reação ao toque (não use direto).

   A MOCHILA NAS COSTAS (o discreto `mochila`: 'nao' | 'sim'; vestir('mochila', 'sim') a deixa em todas as poses): a
   mesma mochila verde do cabideiro da sala (escola/sala.js, mochila() e BOLSO), mas presa no corpo. Ela fica atrás do
   corpo (vai com ele: respira, pula, senta), um pouco mais alta que as costas, e os cantos de cima aparecem entre a
   cabeça e o alto das asas; as alças saem de baixo da cabeça, descem pelos lados da gravata e entram embaixo das asas,
   por cima do corpo (as asas abrem por cima delas). No pulo, ela vai um tiquinho atrasada (mochilaGiro, mochilaY).

   A REAÇÃO AO TOQUE:  PC.boneco.reacoes.tuca(rig)  (o mesmo que def.reacao) — rig é o controle de PC.boneco.criar.
     Faz o trinado em quadros-chave (antecipação, 3 aberturas do bico com som e nota, reverência) e volta à pose de
     antes. Devolve false (e não faz nada) se ela já está no meio de um trinado. */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Qc = B.contas;
  const { T, lim, n1, n2, n3, girar, chaves, atributos } = B;
  const acaso = () => PC.util.acaso();
  const C = {
    pena: '#2B2440', asa: '#3D3460', asaLinha: '#6A5C98', peito: '#FFF4D6', peitoAm: '#FFD86B', vermelho: '#F2444E',
    bico: '#FF8A1C', bicoAm: '#FFD23F', pele: '#FF9A2E', anel: '#4DA3FF', iris: '#7B5BD6', pupila: '#22152F',
    perna: '#6D88B8', laco: '#FF6FA8', lacoClaro: '#FF9CC4', bochecha: '#FF9CAB', boca: '#4A1F2A', lingua: '#FF8C8C',
  };
  // a mochila: as cores da do cabideiro (escola/sala.js) para o verde — a tampa é tom(verde, -.12), as alças
  // tom(verde, -.2), o bolso rosa e o botão amarelo (copiadas: os arquivos da escola carregam depois deste)
  const MOCH = { corpo: '#7CD36B', tampa: '#6DBA5E', alca: '#63A956', bolso: '#FF8FC2', botao: '#FFD23F' };
  const ORIGEM = 'translate(150 262)';
  const NOTA_CORES = ['#9B7BFF', '#FF8FC2', '#5EC8F2'];
  const NOTA_VIDA = 1.15;                                // segundos de uma nota, do bico até sumir
  const DOBRADICA = [13, -136];                          // onde o bico de baixo gira (o canto do bico)
  const BICO_ANG = 24;                                   // graus de abertura com bAbre = 1
  const PESCOCO = -120;                                  // a cabeça gira em volta de (0, PESCOCO)

  const P0 = {
    pulo: 0, agacha: 0, inclina: 0,
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0, estufa: 0,
    cabX: 0, cabY: 0, cabRot: 0,
    olharX: 0, olharY: 0, palE: .12, palD: .12, feliz: 0, olhoEsc: .82, fecCurva: -1, corar: .6,
    bAbre: 0,
    eAng: 4, ePonta: 0, eAbre: 0, dAng: 4, dPonta: 0, dAbre: 0,
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    laco: 0, rabo: 0,
    mochilaGiro: 0, mochilaY: 0,                         // a mochila atrasada (só o arrasto mexe: até 3 graus e 3 para baixo)
    notas: 0, cantaSom: 0,
  };

  // ---------------------------------------------------------------- poses
  // eAng/dAng: quanto a asa abre para fora (0 = fechada do lado do corpo; ~180 = para cima); negativo vai para a frente
  // do peito (palmas). ePonta/dPonta: a ponta das penas dobra (o "pulso"); eAbre/dAbre: as penas da ponta se abrem em leque.
  const POSES = {
    normal: { p: {}, vagueia: true },
    solta: { p: { eAng: 14, dAng: 14, ePonta: 6, dPonta: 6 }, vagueia: true },
    fala: {
      p: { dAng: 74, dPonta: -14, dAbre: .5, cabRot: 2, corar: .75 },
      ciclo(t, o) {
        o.dAng = 8 * Math.sin(t * 3.2); o.dPonta = 12 * Math.sin(t * 3.2 + .7);
        o.bAbre = .55 * Math.max(0, Math.sin(t * 10.5)) * (.6 + .4 * Math.sin(t * 2.3));
      },
      foto: .15,
    },
    // acena com a asa de trás da cabeça (a da esquerda): a da direita levantada ficaria escondida atrás do bico
    acena: {
      p: { eAng: 150, eAbre: .9, bAbre: .4, cabRot: 3, corar: .8 },
      ciclo(t, o) { o.ePonta = 30 * Math.sin(t * 9); o.eAng = 6 * Math.sin(t * 9 - .8); o.cabRot = 1.6 * Math.sin(t * 4.5); },
    },
    feliz: {      // a asa da direita abre mais baixa, para não passar na frente do bico
      p: { eAng: 140, dAng: 92, eAbre: 1, dAbre: 1, feliz: 1, bAbre: .75, corar: 1 },
      ciclo(t, o) { o.ePonta = 14 * Math.sin(t * 9); o.dPonta = 14 * Math.sin(t * 9); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -2 * Math.abs(Math.sin(t * 4)); },
    },
    surpresa: {
      p: { eAng: 66, dAng: 66, eAbre: 1.3, dAbre: 1.3, ePonta: -10, dPonta: -10, olhoEsc: .96, palE: 0, palD: 0, bAbre: .95, cabY: -4, corar: .75, estufa: .03 },
      entrada: 'pulinho',
    },
    palmas: {
      p: { eAng: -36, dAng: -36, ePonta: -18, dPonta: -18, feliz: 1, bAbre: .6, corar: .9 },
      calma: .4,
      ciclo(t, o) {
        const g = .5 + .5 * Math.cos(Math.PI * 2 * t / .36);          // 0 = as pontas das asas se encostam
        o.eAng = 26 * g; o.dAng = 26 * g; o.corpoY = -2.5 * (1 - g); o.cabRot = 3 * Math.sin(t * 3.1);
      },
      foto: .18,
    },
    pensa: {
      p: { eAng: 158, ePonta: -62, eAbre: .3, olharX: 3, olharY: -4.5, cabRot: -7, palE: .3, palD: .3, corpoX: -2 },
      ciclo(t, o) { o.ePonta = 6 * Math.sin(t * 5); o.olharX = 1.2 * Math.sin(t * .9); o.cabRot = 1.6 * Math.sin(t * 1.1); },
    },
    sentada: {
      p: { corpoY: 9, peEY: -9, peDY: -9, peEX: -5, peDX: 5, eAng: 2, dAng: 2 },
      vagueia: true, calma: .25,
    },
    come: {
      p: { feliz: 1, corar: .9, cabRot: 4 },
      calma: .3,
      ciclo(t, o) { o.bAbre = .32 * Math.max(0, Math.sin(t * 12)); o.cabY = 1.5 * Math.max(0, Math.sin(t * 12)); },
      foto: .12,
    },
    canta: {
      p: { eAng: 32, dAng: 32, eAbre: .5, dAbre: .5, palE: 1, palD: 1, fecCurva: 1, notas: 1, corar: .9, cabRot: -4, estufa: .02 },
      calma: .2,
      ciclo(t, o) {
        // uma nota a cada .56 s: o bico fica aberto 70% do tempo e fecha (a nota nasce em cada abertura)
        const f = (t % .56) / .56, s = Math.sin(Math.PI * 2 * t / 1.12);
        o.bAbre = 1.05 * Math.sin(Math.PI * Math.min(1, f / .7));
        o.cabRot = -5 * s; o.corpoX = 3 * s; o.troncoRot = 2 * s;
        o.eAng = 7 * Math.sin(Math.PI * 2 * t / .56); o.dAng = o.eAng;
      },
      foto: .2,
    },
    danca: {
      p: { eAng: 54, dAng: 54, eAbre: .6, dAbre: .6, feliz: 1, bAbre: .5, corar: .9 },
      calma: 0,
      ciclo(t, o) {
        const s = Math.sin(Math.PI * 2 * t / .8), bate = Math.sin(Math.PI * 2 * t / .2);
        o.inclina = 7 * s; o.corpoX = 5 * s; o.cabRot = -6 * s;
        o.eAng = 22 * bate; o.dAng = 22 * bate; o.ePonta = -10 * bate; o.dPonta = -10 * bate;
        o.agacha = .03 * Math.abs(Math.cos(Math.PI * 2 * t / .8));      // dobra os joelhos a cada troca de lado
        o.peEY = -6 * Math.max(0, -s); o.peDY = -6 * Math.max(0, s);    // levanta o pé do lado que fica leve
      },
      foto: .1,
    },
    trinado: { p: {}, ciclo: trinado, calma: .15 },
  };

  /** O motor acende o ciclo de uma pose em 0,24 s (o peso vai de 0 a 1 com o tempo do ciclo). Os quadros-chave do
      toque têm de valer desde o 0, então eles saem divididos por esse peso. */
  const inteiro = t => 1 / lim(t / .24, .04, 1);

  /** O toque, em quadros-chave (segundos): 0–.12 antecipação (estufa o peito, a cabeça vai para trás); .12–1 o trinado
      com 3 aberturas do bico (.12, .40, .68: cada uma toca tuca(n) e solta uma nota, ver notas()); 1–1.3 fecha o bico e
      faz uma reverência rapidinha. Termina tudo em 0: a volta para a pose de antes não pula. */
  function trinado(t, o) {
    const k = inteiro(t);
    o.estufa = k * chaves(t, [[0, 0], [.12, .06], [.9, .05], [1.02, 0]]);
    o.bAbre = k * chaves(t, [[.12, 0], [.17, 1.05], [.3, .85], [.36, 0], [.4, 0], [.45, 1.1], [.58, .9], [.64, 0], [.68, 0], [.73, 1.2], [.9, 1], [.98, 0]]);
    o.cabRot = k * chaves(t, [[0, 0], [.12, -12], [.2, -6], [.4, -5], [.48, -10], [.68, -7], [.76, -13], [.98, -3], [1.12, 12], [1.3, 0]]);
    o.cabY = k * chaves(t, [[0, 0], [.12, -3], [.3, 0], [1.12, 4], [1.3, 0]]);
    // as asas abrem a cada abertura; na reverência, a da esquerda vai ao peito e a da direita abre
    const canto = [[0, 0], [.12, -8], [.2, 30], [.32, 24], [.47, 36], [.6, 30], [.75, 46], [.94, 40], [1.02, 8]];
    o.eAng = k * chaves(t, canto.concat([[1.12, -30], [1.3, 0]]));
    o.dAng = k * chaves(t, canto.concat([[1.12, 34], [1.3, 0]]));
    o.eAbre = o.dAbre = k * chaves(t, [[.12, 0], [.2, .8], [.94, .8], [1.1, 0]]);
    o.ePonta = o.dPonta = k * chaves(t, [[1.0, 0], [1.12, -16], [1.3, 0]]);
    o.palE = o.palD = k * chaves(t, [[.12, 0], [.19, .9], [.94, .9], [1.02, 0]]);
    o.fecCurva = 2 * k;                                   // olho fechado em arquinho feliz (só aparece enquanto fechado)
    o.corar = k * chaves(t, [[0, 0], [.2, .4], [1.1, .4], [1.3, 0]]);
    o.inclina = k * chaves(t, [[1.0, 0], [1.12, 6], [1.3, 0]]);
    o.corpoY = k * chaves(t, [[1.0, 0], [1.12, 4], [1.3, 0]]);
    o.notas = t < 1 ? k : 0; o.cantaSom = o.notas;
  }

  /** Andar de passarinho: pulinhos com os dois pés juntos, um a cada 300 ms (o corpo sobe 14), asas um pouco abertas. */
  function andar(t, o) {
    const u = (t % .3) / .3, ar = lim((u - .14) / .72, 0, 1);       // 14% empurrando, 72% no ar, 14% pousando
    const noChao = Math.max(0, 1 - Math.min(u, 1 - u) / .14);        // 1 no instante do pouso / do impulso
    o.pulo = 14 * 4 * ar * (1 - ar);
    o.agacha = .06 * noChao - .03 * Math.sin(Math.PI * ar);
    o.corpoY = 3 * noChao;
    o.peEY = -3 * Math.sin(Math.PI * ar); o.peDY = o.peEY;
    o.peEX = 4; o.peDX = -4;                                         // pés juntos
    o.eAng = 18 + 8 * Math.sin(Math.PI * 2 * u); o.dAng = o.eAng;
    o.ePonta = -6 * Math.sin(Math.PI * ar); o.dPonta = o.ePonta;
    o.cabY = 2 * noChao; o.inclina = 3;
  }

  // ---------------------------------------------------------------- geometria (o desenho e as notas usam as mesmas contas)
  /** Ponto do tronco (espaço do desenho) depois da respiração, do estufar, do giro e do deslocamento do corpo. */
  function noCorpo(p, x, y) {
    const e = 1 + p.estufa, sx = e * (1 - .006 * p.resp), sy = e * (1 + .012 * p.resp);
    const g = girar(x * sx, -24 + (y + 24) * sy, 0, -30, p.troncoRot);
    return [g[0] + p.corpoX, g[1] + p.corpoY];
  }
  /** Onde a cabeça está: deslocamento do pescoço e giro. */
  function cabecaDe(p) {
    const pesc = noCorpo(p, 0, PESCOCO);
    return { dx: pesc[0] + p.cabX, dy: pesc[1] - PESCOCO + p.cabY, rot: p.cabRot + p.troncoRot * .4 };
  }
  /** Ponto da cabeça levado para fora do grupo 'tudo' (onde vivem a sombra e as notas). */
  function cabecaNoMundo(p, c, x, y) {
    const h = girar(x, y, 0, PESCOCO, c.rot), ag = p.agacha;
    const g = girar((h[0] + c.dx) * (1 + ag * .55), (h[1] + c.dy) * (1 - ag), 0, 0, p.inclina);
    return [g[0], g[1] - p.pulo];
  }
  /** O meio do bico aberto (de onde a nota nasce), já no mundo. */
  function bocaDoBico(p) {
    const a = [104, -138.5], b = girar(a[0], a[1], DOBRADICA[0], DOBRADICA[1], lim(p.bAbre, 0, 1.3) * BICO_ANG);
    return cabecaNoMundo(p, cabecaDe(p), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2);
  }

  // ---------------------------------------------------------------- quadro: números -> atributos
  const FEATHER = [[-7, 20], [1, 4], [9, -12]];          // penas da ponta da asa: [x na junta, ângulo] (asa da direita)

  function asa(q, L, p, ombro, tr) {
    const ang = p[L + 'Ang'], dir = L === 'e' ? 1 : -1;  // a da esquerda é o espelho da da direita
    q['asa' + L + '.transform'] = `translate(${n1(ombro[0])} ${n1(ombro[1])}) rotate(${n2(ang * dir + tr)})` + (L === 'e' ? ' scale(-1 1)' : '');
    q['ponta' + L + '.transform'] = `translate(2 33) rotate(${n2(-p[L + 'Ponta'])})`;
    const abre = 1 + 1.3 * lim(p[L + 'Abre'], 0, 1.4);
    FEATHER.forEach(([x, a], i) => { q['pena' + L + i + '.transform'] = `translate(${x} 0) rotate(${n2(a * abre)})`; });
  }
  function perna(q, L, quadril, pe) {
    const dx = pe[0] - quadril[0], dy = pe[1] - quadril[1], comp = Math.hypot(dx, dy);
    const dobra = lim((26 - comp) * .9, 0, 9) * (L === 'E' ? -1 : 1);   // encolhida, a perna curva para fora
    const d = `M${n1(quadril[0])} ${n1(quadril[1])} Q ${n1((quadril[0] + pe[0]) / 2 + dobra)} ${n1((quadril[1] + pe[1]) / 2)} ${n1(pe[0])} ${n1(pe[1])}`;
    q['pn' + L + '1.d'] = d; q['pn' + L + '2.d'] = d;
    q['pe' + L + '.transform'] = `translate(${n1(pe[0])} ${n1(pe[1])})`;
  }

  function quadro(p, t) {
    const q = {}, ag = p.agacha;
    q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)}) scale(${n3(1 + ag * .55)} ${n3(1 - ag)})`;
    const alt = lim(p.pulo / 90, 0, .75);                 // a sombra fica no chão: só encolhe e clareia
    q['sombra.rx'] = n1(58 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
    const tr = p.troncoRot, e = 1 + p.estufa;
    q['rabo.transform'] = `translate(${n1(p.corpoX)} ${n1(p.corpoY)}) rotate(${n2(p.rabo + tr)} -6 -42)`;
    perna(q, 'E', noCorpo(p, -14, -30), [-14 + p.peEX, -6 + p.peEY]);
    perna(q, 'D', noCorpo(p, 14, -30), [14 + p.peDX, -6 + p.peDY]);
    q['corpo.transform'] = `translate(${n1(p.corpoX)} ${n1(p.corpoY)}) rotate(${n2(tr)} 0 -30) translate(0 -24) ` +
      `scale(${n3(e * (1 - .006 * p.resp))} ${n3(e * (1 + .012 * p.resp))}) translate(0 24)`;
    // a mochila e as alças vão com o corpo; a mochila, um tiquinho atrasada, gira em volta do alto das costas
    q['alcas.transform'] = q['corpo.transform'];
    q['mochilaAtras.transform'] = q['corpo.transform'] +
      ` translate(0 ${n1(lim(p.mochilaY, -3, 3))}) rotate(${n2(lim(p.mochilaGiro, -3, 3))} 0 -120)`;
    const c = cabecaDe(p);
    q['cab.transform'] = `translate(${n1(c.dx)} ${n1(c.dy)}) rotate(${n2(c.rot)} 0 ${PESCOCO})`;
    asa(q, 'e', p, noCorpo(p, -33, -98 - 1.2 * p.resp), tr);
    asa(q, 'd', p, noCorpo(p, 33, -98 - 1.2 * p.resp), tr);
    // olhos: o de trás (perto do bico) é menor, de três-quartos
    Qc.olho(q, 'E', -22, -174, p, p.palE);
    const esc = p.olhoEsc; p.olhoEsc = esc * .85;
    Qc.olho(q, 'D', 22, -181, p, p.palD);
    p.olhoEsc = esc;
    q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
    q['cora.opacity'] = n2(lim(p.corar, 0, 1));
    // o bico: o de baixo gira na dobradiça; o vão escuro entre os dois acompanha
    const ang = lim(p.bAbre, 0, 1.3) * BICO_ANG, gira = `rotate(${n2(ang)} ${DOBRADICA[0]} ${DOBRADICA[1]})`;
    q['bicoInf.transform'] = gira; q['lingua.transform'] = gira;
    const pc = girar(70, -140, DOBRADICA[0], DOBRADICA[1], ang), pp = girar(123, -138.5, DOBRADICA[0], DOBRADICA[1], ang);
    q['boca.d'] = `M14 -136 Q 70 -140 124 -138 L ${n1(pp[0])} ${n1(pp[1])} Q ${n1(pc[0])} ${n1(pc[1])} 14 -136 Z`;
    q['laco.transform'] = `translate(-6 -216) rotate(${n2(-12 + p.laco)})`;
    notasQuadro(q, p);
    return q;
  }

  /** As notas vivem fora do corpo (sobem sozinhas depois de nascer). No vivo, notas() (no arrasto) diz onde e quando
      cada uma nasceu; no desenho parado da pose canta, duas notas no caminho, a primeira ainda perto do bico. */
  function notasQuadro(q, p) {
    let lista;
    if (p.nota0u != null) lista = [0, 1, 2].map(i => [p['nota' + i + 'u'], p['nota' + i + 'x'], p['nota' + i + 'y']]);
    else {
      const b = p.notas > .5 ? bocaDoBico(p) : [0, 0];
      lista = p.notas > .5 ? [[.22, b[0], b[1]], [.6, b[0], b[1]], [1, 0, 0]] : [[1, 0, 0], [1, 0, 0], [1, 0, 0]];
    }
    lista.forEach(([u, x, y], i) => {
      if (u >= 1) { q['nota' + i + '.opacity'] = '0'; q['nota' + i + '.transform'] = 'scale(0)'; return; }
      // sai do vão do bico para a frente, sobe balançando e some
      const sai = lim(u / .3, 0, 1), esc = .45 + 1.05 * sai, bal = Math.sin(u * 9 + i);
      const dx = 30 * (1 - (1 - sai) * (1 - sai)) + 16 * u + 7 * bal * u, dy = -8 * sai - 92 * lim((u - .12) / .88, 0, 1);
      q['nota' + i + '.transform'] = `translate(${n1(x + dx)} ${n1(y + dy)}) rotate(${n1(14 * bal * sai)}) scale(${n3(esc)})`;
      q['nota' + i + '.opacity'] = n2(u < .6 ? 1 : 1 - (u - .6) / .4);
    });
  }

  // ---------------------------------------------------------------- desenho fixo (origem no chão, no meio dos pés)
  const CORPO = 'M0 -124 C 30 -124 44 -96 44 -66 C 44 -38 26 -24 0 -24 C -26 -24 -44 -38 -44 -66 C -44 -96 -30 -124 0 -124 Z';
  const PEITO = 'M-27 -114 C -22 -124 22 -124 27 -114 C 31 -94 22 -76 0 -72 C -22 -76 -31 -94 -27 -114 Z';
  const CABECA = 'M-2 -220 C 34 -220 54 -196 54 -166 C 54 -136 32 -116 -2 -116 C -36 -116 -56 -136 -56 -166 C -56 -196 -36 -220 -2 -220 Z';
  const GARGANTA = 'M-46 -148 C -34 -126 -14 -118 6 -118 C 18 -120 26 -126 30 -134 C 10 -138 -14 -142 -46 -148 Z';
  const BICO_SUP = 'M14 -160 C 42 -192 104 -194 131 -160 C 137 -151 133 -139 124 -138 Q 70 -140 14 -136 Z';
  const BICO_INF = 'M14 -136 Q 70 -140 123 -138.5 C 119 -129 105 -122 88 -121 Q 48 -118 18 -119 C 12 -123 12 -131 14 -136 Z';
  const RABO = 'M-8 -54 C -30 -52 -56 -38 -72 -18 C -68 -6 -54 -4 -46 -10 C -34 -22 -18 -30 2 -32 Z';
  const ASA = 'M-13 -4 C -17 12 -14 26 -8 38 L 15 38 C 21 24 20 8 12 -8 C 5 -16 -9 -14 -13 -4 Z';
  const PENA = 'M-6.5 0 C -7 9 -4 16 0 19 C 4 16 7 9 6.5 0 Z';
  // a mochila (espaço do corpo): o desenho da do cabideiro com a boca em y = -164, por trás da cabeça, e o fundo em -56;
  // um pouco mais larga que o corpo, para os cantos de cima aparecerem entre a cabeça e as asas e os de baixo, redondos,
  // dos lados da barriga
  const MOCHILA = (() => {
    const tr = (d, cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const alca = 'M-22 -158 Q -24 -190 0 -190 Q 24 -190 22 -158';                     // a alça de mão, no alto
    return tr(alca, T, 13) + tr(alca, MOCH.alca, 6.5) +
      `<rect x="-57" y="-164" width="114" height="108" rx="32" fill="${MOCH.corpo}" stroke="${T}" stroke-width="5"/>` +
      `<ellipse cx="-34" cy="-136" rx="9" ry="18" fill="#fff" opacity=".3" transform="rotate(10 -34 -136)"/>` +
      `<path d="M-57 -128 Q -57 -166 0 -166 Q 57 -166 57 -128 Q 57 -108 0 -108 Q -57 -108 -57 -128 Z" fill="${MOCH.tampa}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<rect x="-34" y="-100" width="68" height="38" rx="14" fill="${MOCH.bolso}" stroke="${T}" stroke-width="5"/>` + tr('M-24 -86 H 24', T, 3.5) +
      `<circle cx="0" cy="-114" r="7" fill="${MOCH.botao}" stroke="${T}" stroke-width="3.5"/>`;
  })();
  // as alças (espaço do corpo): saem de baixo da cabeça, descem pelo lado da gravata e, na barriga, fazem a curva para
  // fora e entram embaixo da asa até a beirada do corpo (o corpo as recorta: ver o clipPath "m"). A da esquerda é o
  // espelho da da direita.
  const ALCA = 'M23 -130 C 18 -112 14 -102 16 -92 C 18 -82 30 -78 54 -74';
  const ALCAS = (() => {
    const tr = (cor, w) => `<path d="${ALCA}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const uma = tr(T, 17) + tr(MOCH.alca, 12);
    return uma + `<g transform="scale(-1 1)">${uma}</g>`;
  })();
  const NOTA = cor => `<path d="M4 5 V -13 L 14 -16 V -9.5 L 4 -6.5" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
    `<ellipse cx="-.5" cy="6" rx="6" ry="4.6" transform="rotate(-20 -.5 6)" fill="${cor}" stroke="${T}" stroke-width="3"/>`;

  function molde(q, d, vivo, id) {
    const a = atributos(q, vivo);
    const cont = `stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const mostra = k => vivo || parseFloat(q[k + '.opacity']) > .02;
    const traco = (dd, cor, w, op) => `<path d="${dd}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ''}/>`;
    // pernas finas de passarinho e o pé: dois dedos para trás (atrás da perna) e dois para a frente
    const perna = L => `<path${a('pn' + L + '1', 'd')} fill="none" stroke="${T}" stroke-width="15" stroke-linecap="round"/>` +
      `<path${a('pn' + L + '2', 'd')} fill="none" stroke="${C.perna}" stroke-width="6" stroke-linecap="round"/>`;
    const DEDOS_TRAS = 'M0 0 L -9 1 M0 0 L -6 -3.5', DEDOS_FRENTE = 'M0 0 L 9 4 M0 0 L 4 7';
    const pe = L => `<g${a('pe' + L, 'transform')}>` + traco(DEDOS_TRAS, T, 9) + traco(DEDOS_TRAS, '#5770A0', 4.4) +
      traco(DEDOS_FRENTE, T, 9.5) + traco(DEDOS_FRENTE, C.perna, 5) + `</g>`;
    const asaSvg = L => `<g${a('asa' + L, 'transform')}>` +
      `<g${a('ponta' + L, 'transform')}>` + FEATHER.map((f, i) => `<path${a('pena' + L + i, 'transform')} d="${PENA}" fill="${C.asa}" ${cont}/>`).join('') + `</g>` +
      `<path d="${ASA}" fill="${C.asa}" ${cont}/>` +
      traco('M-5 6 Q -2 18 -1 30 M6 4 Q 10 16 9 30', C.asaLinha, 2.6) + `</g>`;
    const cilios = esp => `<path d="${esp ? 'M11 -10.4 l 4.8 -4 M6.6 -14.4 l 3 -5.2' : 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2'}" fill="none" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/>`;
    const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    // (a pálpebra é da cor do anel azul: é a pele em volta do olho que fecha)
    const olhoSvg = (L, esp) =>
      (!mostra('ol' + L) ? '' : `<g${a('ol' + L, 'transform', 'opacity')}>` + cilios(esp) +
        (vivo
          ? `<g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
            `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.anel}"/>` +
            `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g>`
          : (q['olIn' + L + '.opacity'] === '1' ? `<g clip-path="url(#${id}o)">` + globo(L) +
            `<rect x="-16" y="-17.5" width="32" height="${q['pal' + L + '.height']}" fill="${C.anel}"/>` +
            (q['palL' + L + '.opacity'] === '1' ? `<path d="${q['palL' + L + '.d']}" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>` : '') + `</g>` : '')) + `</g>`) +
      (mostra('fec' + L) ? `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="5.6" stroke-linecap="round"/>` : '');
    const anel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${C.pele}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.anel}"/>`;
    // a mochila mora em dois lugares (atrás do corpo e as alças por cima dele): no vivo, os dois com
    // data-p="mochila_sim" (o motor mostra e esconde juntos); parado, só entram com ela vestida
    const comMochila = vivo || d.mochila === 'sim';
    const veste = s => vivo ? `<g data-p="mochila_sim" display="${d.mochila === 'sim' ? 'inline' : 'none'}">${s}</g>` : (d.mochila === 'sim' ? s : '');
    const notas = (vivo ? [0, 1, 2] : [0, 1, 2].filter(i => mostra('nota' + i))).map(i =>
      `<g${a('nota' + i, 'transform', 'opacity')}>${NOTA(NOTA_CORES[i])}</g>`).join('');

    return `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath>` +
      `<clipPath id="${id}bs"><path d="${BICO_SUP}"/></clipPath><clipPath id="${id}bi"><path d="${BICO_INF}"/></clipPath>` +
      (comMochila ? `<clipPath id="${id}m"><path d="${CORPO}"/></clipPath>` : '') + `</defs>` +
      `<g transform="${ORIGEM}">` +
      `<ellipse${a('sombra', 'rx', 'opacity')} cy="0" ry="8" fill="rgba(58,42,90,.18)"/>` +
      `<g${a('tudo', 'transform')}>` +
      // o rabo (atrás de tudo), com as penas vermelhas por baixo
      `<g${a('rabo', 'transform')}><path d="${RABO}" fill="${C.pena}" ${cont}/>` + traco('M-14 -44 Q -40 -34 -58 -14 M-12 -36 Q -30 -28 -46 -12', '#4A4170', 3) + `</g>` +
      // a mochila nas costas (atrás das pernas e do corpo, na frente do rabo)
      veste(`<g${a('mochilaAtras', 'transform')}>${MOCHILA}</g>`) +
      perna('E') + perna('D') + pe('E') + pe('D') +
      // o corpo redondo, o peito creme (a gravata) e o vermelho embaixo
      `<g${a('corpo', 'transform')}><path d="${CORPO}" fill="${C.pena}" ${cont}/>` +
      `<ellipse cx="-28" cy="-98" rx="12" ry="5" transform="rotate(-50 -28 -98)" fill="#fff" opacity=".12"/>` +
      `<path d="${PEITO}" fill="${C.peito}"/>` +
      `<path d="M-23 -80 C -12 -72 12 -72 23 -80 C 18 -73 10 -70 0 -70 C -10 -70 -18 -73 -23 -80 Z" fill="${C.peitoAm}"/>` +
      `<ellipse cx="0" cy="-34" rx="17" ry="7.5" fill="${C.vermelho}"/>` + `</g>` +
      // as alças por cima do corpo, cortadas na beirada dele (o contorno do corpo passa de novo por cima das pontas)
      veste(`<g${a('alcas', 'transform')}><g clip-path="url(#${id}m)">${ALCAS}</g><path d="${CORPO}" fill="none" ${cont}/></g>`) +
      // a cabeça
      `<g${a('cab', 'transform')}>` +
      `<path d="${CABECA}" fill="${C.pena}"/>` +
      `<ellipse cx="-30" cy="-200" rx="14" ry="5" transform="rotate(-30 -30 -200)" fill="#fff" opacity=".16"/>` +
      `<path d="${GARGANTA}" fill="${C.peito}"/>` +
      `<path d="${CABECA}" fill="none" ${cont}/>` +
      anel(-22, -174, 16) + anel(22, -181, 13) +
      olhoSvg('E', false) + olhoSvg('D', true) +
      (mostra('arcos') ? `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="5.6" stroke-linecap="round"><path d="M-33 -170 Q -22 -185 -11 -170"/><path d="M13 -177 Q 22 -189 31 -177"/></g>` : '') +
      `<ellipse${a('cora', 'opacity')} cx="-36" cy="-146" rx="8.5" ry="5" fill="${C.bochecha}"/>` +
      // o bico: vão escuro, língua e bico de baixo (giram na dobradiça) e o de cima, preso
      `<path${a('boca', 'd')} fill="${C.boca}"/>` +
      `<g${a('lingua', 'transform')}>` + traco('M26 -142.5 Q 56 -145 84 -144', C.lingua, 5) + `</g>` +
      `<g${a('bicoInf', 'transform')}><path d="${BICO_INF}" fill="${C.bico}"/>` +
      `<g clip-path="url(#${id}bi)"><ellipse cx="124" cy="-132" rx="12" ry="10" fill="${T}"/><rect x="8" y="-142" width="8" height="26" fill="${T}"/></g>` +
      `<path d="${BICO_INF}" fill="none" ${cont}/></g>` +
      `<path d="${BICO_SUP}" fill="${C.bico}"/>` +
      `<g clip-path="url(#${id}bs)"><path d="M12 -164 C 40 -194 104 -194 131 -160 L 131 -150 C 100 -180 46 -178 14 -150 Z" fill="${C.bicoAm}"/>` +
      `<ellipse cx="134" cy="-152" rx="13" ry="17" fill="${T}"/><rect x="6" y="-170" width="10" height="40" fill="${T}"/></g>` +
      `<ellipse cx="62" cy="-176" rx="20" ry="4" transform="rotate(-8 62 -176)" fill="#fff" opacity=".45"/>` +
      `<path d="${BICO_SUP}" fill="none" ${cont}/>` +
      // o laço rosa no alto da cabeça
      `<g${a('laco', 'transform')}>` +
      `<path d="M0 0 C -11 -16 -31 -13 -29 2 C -27 15 -11 11 0 0 Z" fill="${C.laco}" ${cont}/>` +
      `<path d="M0 0 C 11 -16 31 -13 29 2 C 27 15 11 11 0 0 Z" fill="${C.laco}" ${cont}/>` +
      traco('M-8 -3 Q -18 -6 -22 0 M8 -3 Q 18 -6 22 0', '#E0508A', 2.6) +
      `<circle r="6.5" fill="${C.lacoClaro}" ${cont}/></g>` +
      `</g>` +
      // as asas (por cima do corpo: são as mãos dela)
      asaSvg('e') + asaSvg('d') +
      `</g>` +
      notas + `</g>`;
  }

  // ---------------------------------------------------------------- vida, arrasto e notas
  /** O rabo dá uma sacudidinha de vez em quando (como passarinho). */
  function vida(p, t, dt, mem) {
    if (mem.proxRabo == null) mem.proxRabo = t + 3 + 4 * acaso();
    if (mem.raboT == null && t >= mem.proxRabo) mem.raboT = t;
    if (mem.raboT != null) {
      const u = (t - mem.raboT) / .45;
      if (u >= 1) { mem.raboT = null; mem.proxRabo = t + 4 + 6 * acaso(); }
      else p.rabo += 10 * Math.sin(u * Math.PI * 4) * (1 - u);
    }
  }

  /** Uma mola que persegue um alvo (para o que balança atrasado). */
  function mola(mem, k, alvo, dt, w, z) {
    const s = mem[k] || (mem[k] = { x: 0, v: 0 });
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (let i = 0; i < n; i++) { s.v += (w * w * (alvo - s.x) - 2 * z * w * s.v) * h; s.x += s.v * h; }
    return s.x;
  }
  /** O laço vai atrasado com a cabeça e o rabo com o corpo (os dois balançam e assentam). Por último, as notas. */
  function arrasto(p, dt, mem) {
    const giro = p.cabRot + p.inclina + p.troncoRot * .4, alt = p.pulo - p.corpoY - p.cabY, lado = p.corpoX + p.cabX;
    if (mem.cab == null) { mem.cab = giro; mem.alt = alt; mem.lado = lado; mem.vCab = 0; mem.vAlt = 0; mem.vLado = 0; }
    const f = Math.min(1, dt * 12);
    mem.vCab += (lim((giro - mem.cab) / dt, -200, 200) - mem.vCab) * f;
    mem.vAlt += (lim((alt - mem.alt) / dt, -300, 300) - mem.vAlt) * f;
    mem.vLado += (lim((lado - mem.lado) / dt, -200, 200) - mem.vLado) * f;
    mem.cab = giro; mem.alt = alt; mem.lado = lado;
    p.laco += mola(mem, 'mLaco', lim(-mem.vCab * .12 + mem.vAlt * .05 - mem.vLado * .08, -26, 26), dt, 13, .32);
    p.rabo += mola(mem, 'mRabo', lim(-mem.vAlt * .07 - mem.vLado * .1 - (p.inclina + p.troncoRot) * .4, -22, 22), dt, 12, .35);
    // a mochila fica um tiquinho para baixo quando ela sobe (e assenta no pouso) e vai para o lado contrário do passo
    p.mochilaY += mola(mem, 'mMochY', lim(mem.vAlt * .012, -3, 3), dt, 14, .45);
    p.mochilaGiro += mola(mem, 'mMochG', lim(mem.vLado * .03, -3, 3), dt, 12, .45);
    notas(p, dt, mem);
  }

  /** Cada vez que o bico ABRE cantando (bAbre passa de .5 subindo com notas ligado), nasce uma nota no meio do bico
      aberto; no trinado (cantaSom) ela vem com o tuca(n), n subindo a cada abertura. Três notas se revezam. */
  function notas(p, dt, mem) {
    if (!mem.nt) { mem.nt = [0, 1, 2].map(() => ({ u: 1, x: 0, y: 0 })); mem.prox = 0; mem.bAnt = 0; mem.n = 0; }
    if (p.bAbre >= .5 && mem.bAnt < .5 && p.notas > .5) {
      const nt = mem.nt[mem.prox], b = bocaDoBico(p);
      mem.prox = (mem.prox + 1) % 3;
      nt.u = 0; nt.x = b[0]; nt.y = b[1];
      if (p.cantaSom > .5 && PC.som && PC.som.tuca) PC.som.tuca(mem.n++);
    }
    mem.bAnt = p.bAbre;
    mem.nt.forEach((nt, i) => {
      if (nt.u < 1) nt.u = Math.min(1, nt.u + dt / NOTA_VIDA);
      p['nota' + i + 'u'] = nt.u; p['nota' + i + 'x'] = nt.x; p['nota' + i + 'y'] = nt.y;
    });
  }

  // ---------------------------------------------------------------- a espécie
  const def = PC.boneco.especie('tuca', {
    viewBox: '0 0 330 280',
    P0,
    discretos: { mochila: 'nao' },
    molas: {
      'eAng dAng ePonta dPonta eAbre dAbre': [14, .6],
      'cabX cabY cabRot troncoRot inclina corpoX corpoY estufa': [13, .62],    // passarinho: mais ligeira que a Capi
      'pulo agacha': [17, .7],
      'olharX olharY palE palD feliz olhoEsc fecCurva corar': [22, .9],
      'bAbre': [60, .85],
      'peEX peEY peDX peDY': [16, .7],
      'laco rabo resp': [10, .5],
      'notas cantaSom': [40, 1],
    },
    bocas: [[.35, 0, 0], [.75, 0, 0], [1, 0, 0], [.5, 0, 0], [.2, 0, 0], [0, 0, 0]],
    visemas: { A: [0, 0, 0], B: [.3, 0, 0], C: [.6, 0, 0], D: [.95, 0, 0], E: [.6, 0, 0], F: [.35, 0, 0], G: [.2, 0, 0], H: [.5, 0, 0], X: [0, 0, 0] },
    poses: POSES,
    andar,
    quadro,
    molde,
    vida,
    arrasto,
    manias: [
      // ajeita o laço com a ponta da asa (a cabeça inclina para a asa alcançar)
      [1.9, (u, o) => {
        const k = chaves(u, [[0, 0], [.45, 1], [1.4, 1], [1.9, 0]]), mexe = chaves(u, [[.45, 0], [.6, 1], [1.25, 1], [1.4, 0]]);
        o.eAng = 176 * k; o.ePonta = -58 * k; o.eAbre = .3 * k; o.cabRot = -9 * k; o.olharY = -4 * k; o.olharX = -2 * k;
        o.laco = 9 * Math.sin(u * 22) * mexe; o.ePonta += 10 * Math.sin(u * 22) * mexe;
      }],
      // cantarola: o bico abre um pouquinho, sem nota, os olhos meio fechados
      [2.2, (u, o) => {
        const k = Math.sin(Math.PI * u / 2.2);
        o.bAbre = .22 * Math.max(0, Math.sin(u * 9)) * k; o.cabRot = 4 * Math.sin(u * 4.5) * k; o.palE = .45 * k; o.palD = .45 * k;
      }],
      // pula de um pé para o outro
      [1.6, (u, o) => {
        const k = Math.sin(Math.PI * u / 1.6), s = Math.sin(Math.PI * 2 * u / .4);
        o.peEY = -9 * Math.max(0, s) * k; o.peDY = -9 * Math.max(0, -s) * k; o.corpoX = 4 * s * k; o.troncoRot = 3 * s * k;
      }],
      // olha para cima
      [2.0, (u, o) => { const k = chaves(u, [[0, 0], [.4, 1], [1.5, 1], [2, 0]]); o.cabRot = -12 * k; o.olharY = -5 * k; o.olharX = 2 * k; }],
    ],
  });

  /** A reação ao toque: o trinado (ver trinado()), e volta à pose de antes. */
  def.reacao = rig => {
    if (rig.poseAtual === 'trinado') return false;
    rig.momento('trinado', 1300);
    return true;
  };
  PC.boneco.reacoes = PC.boneco.reacoes || {};
  PC.boneco.reacoes.tuca = def.reacao;
})();
