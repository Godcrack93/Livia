/* Mundo da Pipoca — a Pipoca: desenho e animação, tudo em código (SVG, viewBox 0 0 250 270).
   Versão 2 (novembro de 2026): a Pipoca é uma SAGUI, de pé, com dois tufos brancos nas orelhas que parecem pipoca
   estourada (daí o nome), gorrinho de pelo escuro, mancha branca na testa e rabo comprido de anéis.
   A versão anterior (macaquinha marrom sentada) está em guardado/pipoca-macaca-v1/.

   PC.pipoca.svg(pose)          -> texto SVG parado (figurinhas, telas simples). É o mesmo que PC.arte.pipoca(pose).
   PC.pipoca.criar(el, opcoes)  -> põe a Pipoca VIVA dentro de `el` e devolve o controle:
        pose(nome)              troca a pose (braços, cabeça e rosto vão até lá com molas: nada "pula" de lugar)
        falar(true | false)     a boca mexe com vários formatos e a cabeça acompanha
        rosto({...} | null)     muda só números do rosto por cima da pose (expressão enquanto fala)
        pular(altura)           pulinho: dobra as pernas, estica, encolhe os pés no ar e amortece na volta
        momento(nome, ms)       faz uma pose por um tempo e volta para a de antes
        olhar(dx, dy, ms)       olha numa direção por um tempo (dx, dy entre -1 e 1)
        saltitar(altura, ms, n) n pulinhos seguidos, um a cada ms (andar pulando)
        maos({ e, d } | null)   formatos de mão fixos por cima das poses (maos({ d: 'pincel' }): segura o pincel em toda pose)
        mochila(cor | null, { canudo })   a mochila da escola NAS COSTAS em toda pose (null tira): as alças no peito, por baixo
                                dos braços, e a mochila atrás do corpo, aparecendo dos lados e no ombro; canudo: true = a
                                pintura enrolada (com fita rosa) saindo de cima dela (a volta para casa)
        poseAtual, el (o <svg>), semSombra (o <g> com tudo menos a sombra: para virar sem virar a sombra), destruir()
     opcoes: { pose: 'normal', vida: true } (vida: false = sem os movimentos de descanso)
   PC.pipoca.costas(el)         -> acrescenta em `el` a Pipoca DE COSTAS, viva (mesmo espaço, tamanho e cores), segurando o
                                   pincel com a mão da esquerda da tela (a cena do cavalete, em escola/sala.js):
        mao(x, y, ang)          a mão em (x, y) do desenho e a ponta do pincel na direção ang (graus; -90 = para cima)
        pincelEm(x, y, dica)    a PONTA do pincel em (x, y): escolhe o ângulo (perto da dica), a mão e o corpo (ponta dos pés,
                                abaixar, inclinar e, se nem assim alcança, andar de lado); devolve quanto faltou de braço
        pontaDoPincel()         [x, y] da ponta agora     corpo({ pulo, inclina, ponta, abaixa })     tinta(cor | null)
        mostrar(sim), el, semSombra, destruir()
   PC.pipoca.perfil(el)         -> acrescenta em `el` a Pipoca DE PERFIL, viva, olhando para a DIREITA (mesmo espaço, tamanho e
                                   cores; um olho só, o focinho na frente, o tufo de longe atrás da cabeça e o de perto na
                                   orelha). É do escorregador (a descida de lado, em escola/patio.js) e do meio das viradas:
        pose(nome, ja)          pe, sentada, uiii (sentada, para trás, braços para cima, boca aberta), uiiiTras (o uiii da
                                parte íngreme da rampa), salta (pernas encolhidas) ou pincel (em pé, o pincel do cavalete na
                                mão de perto); com molas, ou ja = direto ({ pmX: ... }: começando desses números)
        corpo({ pulo, inclina, agacha })     virar(dir)  (1 = direita, -1 = esquerda: espelha; a sombra não muda)
        mostrar(sim), el, semSombra, poseAtual, destruir()
     Sentada, de frente ou de perfil, o bumbum fica no mesmo lugar (a base do corpo em y = 330): a troca não pula.
   PC.pipoca.virada(de, para, naTroca) -> a VIRADA de um desenho para outro, passando pelo perfil (frente ↔ perfil ↔
                                   costas): o de agora encolhe de lado até 0.55 (0–110), troca e o novo abre de 0.7 a 1
                                   (110–220), em volta do meio dos pés e sem a sombra. Promessa (220 ms).
   PC.pipoca.pincel(tinta)     -> o desenho do pincel da escola (a ponta em (0, 0)); a mão 'pincel' segura este mesmo.
   PC.pipoca.poses()            -> nomes das poses.

   Como funciona: a Pipoca é um boneco articulado. Cada pose é só uma lista de números (onde fica cada mão e cada pé,
   quanto a cabeça inclina, quanto a boca abre...). `quadro(p)` transforma esses números nos atributos do SVG; o
   desenho parado e o vivo usam a mesma função. No vivo, cada número persegue o valor da pose com uma mola (os
   movimentos passam um pouquinho do ponto e voltam, como um bicho de verdade) e, por cima, entram os movimentos de
   vida: respirar, trocar o peso de perna, piscar, ondular o rabo, tremer um tufo, olhar em volta. Os tufos e o
   topete balançam atrasados em relação à cabeça.

   O desenho é feito num espaço de 300 × 360 (chão em y = 343) e encaixado no viewBox 250 × 270 por ESCALA.
   Pontos úteis já no viewBox (para quem desenha por cima): cabeça (135, 101) · peito (135, 190) · mãos soltas
   (96, 215) e (174, 215) · chão y ≈ 263. A sombra do chão é o primeiro <ellipse> com fill="rgba(...)". */
(function () {
  'use strict';
  const PC = window.PC;
  const T = '#3A2A5A';                                   // contorno (o mesmo do resto do jogo)
  const C = {
    pelo: '#B8763E', escuro: '#6B4329', creme: '#FFE6C4', branco: '#FFFAF0', tufoSombra: '#E6D6BE', manteiga: '#FFE9A6',
    pele: '#F6C6A2', peleEscura: '#E3A27C', bochecha: '#FF9CAB', boca: '#4A1F2A', lingua: '#FF8C8C', iris: '#B46F26', pupila: '#22152F',
  };
  const ESCALA = 'translate(12 -18.3) scale(.82)';
  const DESCE = 14;                                      // quanto a cabeça desce para assentar no tronco
  let uid = 0;

  // ======================================================================== contas pequenas
  const RAD = Math.PI / 180;
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const n1 = v => String(Math.round(v * 10) / 10);
  const n2 = v => String(Math.round(v * 100) / 100);
  const n3 = v => String(Math.round(v * 1000) / 1000);
  const suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  function girar(x, y, cx, cy, graus) {
    const r = graus * RAD, c = Math.cos(r), s = Math.sin(r), dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }
  /** Valor no tempo t de uma lista de quadros-chave [[tempo, valor], ...], com entrada e saída suaves. */
  function chaves(t, lista) {
    if (t <= lista[0][0]) return lista[0][1];
    for (let i = 1; i < lista.length; i++) {
      if (t <= lista[i][0]) {
        const a = lista[i - 1], b = lista[i];
        return a[1] + (b[1] - a[1]) * suave((t - a[0]) / (b[0] - a[0]));
      }
    }
    return lista[lista.length - 1][1];
  }

  // ======================================================================== os números de uma pose
  const P0 = {
    // corpo inteiro: pulo (para cima), agacha (amassa > 0, estica < 0), inclina (graus, em volta do chão)
    pulo: 0, agacha: 0, inclina: 0,
    // tronco: desliza para o lado e para baixo (as pernas dobram), gira em volta do quadril; resp = respiração
    corpoX: 0, corpoY: 0, troncoRot: 0, resp: 0,
    // cabeça
    cabX: 0, cabY: 0, cabRot: 0,
    // olhos: para onde olha, pálpebras (0 aberta, 1 fechada), olhos felizes "^ ^", tamanho, forma do olho fechado
    olharX: 0, olharY: 0, palE: 0, palD: 0, feliz: 0, olhoEsc: 1, fecCurva: -1,
    // sobrancelhas (aparecem só nas expressões) e bochechas coradas
    sobOp: 0, sobEy: 0, sobDy: 0, sobEr: 0, sobDr: 0, corar: 0.6,
    // boca: meia largura, sorriso (cantos para cima), abertura, redonda ("ó")
    bLarg: 13.5, bSorriso: 1, bAbre: 0, bO: 0,
    // braços: onde está cada mão, quanto o cotovelo dobra para fora, giro extra da mão
    eX: 103, eY: 284, eCurva: 14, eGira: 0, dX: 197, dY: 284, dCurva: 14, dGira: 0,
    // pés: quanto cada um sai do lugar
    peEX: 0, peEY: 0, peDX: 0, peDY: 0,
    // rabo (graus; onda = balanço que corre da base até a ponta), tufos e topete (graus)
    raboAng: 0, raboCurl: 0, raboOnda: 0, raboFase: 0, tufoE: 0, tufoD: 0, topete: 0,
    // a mochila nas costas balança atrasada nos pulos (graus)
    mochilaRot: 0,
    // enfeites em volta (0 some, 1 aparece)
    bolhas: 0, brilhos: 0, notas: 0, coracoes: 0,
  };
  const CHAVES = Object.keys(P0);
  const MAOS = ['mao', 'aberta', 'dedo', 'punho', 'joia', 'pincel'];

  /* Poses. p: números diferentes do descanso. eMao/dMao: formato da mão (mao, aberta, dedo, punho, joia, pincel).
     ciclo(t, o): movimento que se repete enquanto a pose dura (escreve em `o` o que SOMAR aos números).
     foto: instante do ciclo usado no desenho parado. vagueia: os olhos passeiam sozinhos. calma: quanto do balanço
     de descanso a pose aceita (0 a 1). */
  const POSES = {
    normal: { p: {}, vagueia: true },
    fala: {
      p: { dX: 240, dY: 208, dCurva: 16, cabRot: 2, bSorriso: 1.1, corpoX: 1 }, dMao: 'aberta',
      ciclo(t, o) { o.dX = 4 * Math.sin(t * 3.1); o.dY = 6 * Math.sin(t * 4.3 + 1); o.dGira = 9 * Math.sin(t * 3.1 + .6); },
    },
    feliz: {
      p: { eX: 60, eY: 192, eCurva: 14, dX: 240, dY: 192, dCurva: 14, feliz: 1, bAbre: .9, bLarg: 16, corar: .9, tufoE: 7, tufoD: -7, raboCurl: -16 },
      eMao: 'aberta', dMao: 'aberta',
      ciclo(t, o) { o.eGira = 11 * Math.sin(t * 8); o.dGira = -11 * Math.sin(t * 8); o.cabRot = 2.4 * Math.sin(t * 4); o.corpoY = -2 * Math.abs(Math.sin(t * 4)); },
    },
    aponta: {
      p: { dX: 256, dY: 218, dCurva: 8, olharX: 4, cabRot: 3.5, cabX: 2, corpoX: 3, troncoRot: 2.5, bSorriso: 1.15 }, dMao: 'dedo',
      ciclo(t, o) { const k = Math.max(0, Math.sin(t * 5.2)); o.dX = 5 * k; o.dY = -1 * k; },
    },
    pensa: {
      p: { dX: 173, dY: 214, dCurva: 32, olharX: -3.2, olharY: -4.2, cabRot: -5, bLarg: 9, bSorriso: .55,
        sobOp: 1, sobEy: 1, sobEr: 5, sobDy: -4.5, sobDr: 8, bolhas: 1, peDX: -6, corpoX: -2 },
      dMao: 'punho',
      ciclo(t, o) { o.olharX = 1.4 * Math.sin(t * .9); o.cabRot = 1.6 * Math.sin(t * 1.1); o.raboCurl = 12 * Math.sin(t * 2.3); },
    },
    danca: {
      p: { eX: 62, eY: 214, eCurva: 15, dX: 238, dY: 214, dCurva: 15, feliz: 1, bAbre: .85, bLarg: 16, corar: .85, notas: 1 },
      eMao: 'aberta', dMao: 'aberta', foto: .31, calma: 0,
      ciclo(t, o) {
        const f = Math.PI * t / .62, s = Math.sin(f), c2 = s * s;
        o.corpoX = 9 * s; o.troncoRot = 5 * s; o.corpoY = 5 * (1 - c2) - 2; o.pulo = 5 * c2;
        o.eY = -40 * s; o.dY = 40 * s; o.eX = 4 * s; o.dX = 4 * s;
        o.eGira = 14 * Math.sin(f * 2); o.dGira = -14 * Math.sin(f * 2);
        o.cabRot = -7 * s;
        o.peEY = -15 * Math.max(0, s); o.peEX = -5 * Math.max(0, s);        // o pé do lado de fora sobe
        o.peDY = -15 * Math.max(0, -s); o.peDX = 5 * Math.max(0, -s);
        o.raboAng = 14 * s;
      },
    },
    acena: {
      p: { dX: 238, dY: 194, dCurva: 15, cabRot: 4, bAbre: .55, bLarg: 15, corpoX: -2, tufoD: -4 }, dMao: 'aberta',
      ciclo(t, o) {
        const a = 18 * Math.sin(t * 10.5), v = girar(22, -44, 0, 0, a);     // o antebraço balança em volta do cotovelo
        o.dX = v[0] - 22; o.dY = v[1] + 44; o.dGira = a * .6; o.cabRot = 1.6 * Math.sin(t * 5.25);
      },
    },
    comemora: {
      p: { eX: 66, eY: 188, eCurva: 12, dX: 234, dY: 188, dCurva: 12, feliz: 1, bAbre: 1, bLarg: 17, corar: .95, brilhos: 1, raboCurl: -24 },
      eMao: 'punho', dMao: 'punho', foto: .23, calma: 0,
      ciclo(t, o) {
        const u = (t % .5) / .5, ar = lim((u - .14) / .72, 0, 1);
        o.pulo = 20 * 4 * ar * (1 - ar);
        o.corpoY = chaves(u, [[0, 7], [.14, 0], [.86, 0], [1, 7]]);
        o.agacha = chaves(u, [[0, .04], [.16, -.05], [.5, -.02], [.84, -.05], [1, .04]]);
        const k = Math.sin(Math.PI * ar);
        o.peEY = -9 * k; o.peDY = -9 * k; o.peEX = -4 * k; o.peDX = 4 * k;
        o.eX = 4 * Math.sin(t * 16); o.dX = -4 * Math.sin(t * 16); o.eY = -7 * k; o.dY = -7 * k;
      },
    },
    palmas: {
      p: { eX: 137, eY: 246, eCurva: 24, dX: 163, dY: 246, dCurva: 24, feliz: 1, bAbre: .75, bLarg: 15.5, corar: .85 },
      calma: .4,
      ciclo(t, o) {
        const g = 11 * (.5 + .5 * Math.cos(Math.PI * 2 * t / .34));          // 0 = bateu, 11 = mãos afastadas
        o.eX = -g; o.dX = g; o.eY = -g * .3; o.dY = -g * .3; o.corpoY = -2.5 * (1 - g / 11); o.cabRot = 3 * Math.sin(t * 3.1);
      },
    },
    surpresa: {
      p: { eX: 106, eY: 198, eCurva: 26, dX: 194, dY: 198, dCurva: 26, olhoEsc: 1.16, sobOp: 1, sobEy: -5, sobDy: -5,
        bLarg: 7.5, bSorriso: 0, bAbre: .8, bO: 1, cabY: -2, corar: .75, tufoE: 9, tufoD: -9 },
      entrada: 'pulinho',
    },
    ops: {
      p: { eX: 106, eY: 197, eCurva: 26, cabRot: -7, olharX: 3.6, olharY: -1, sobOp: 1, sobEy: -3, sobDy: -3, sobEr: -12, sobDr: 12,
        bLarg: 8, bSorriso: .1, bAbre: .34, bO: .9, troncoRot: -2, tufoE: -6, tufoD: 6 },
      ciclo(t, o) { o.cabRot = 1.6 * Math.sin(t * 2.2); },
    },
    ouve: {
      p: { dX: 238, dY: 189, dCurva: 20, dGira: -30, cabRot: 8, cabX: 3, olharX: 4, sobOp: 1, sobEy: -3, sobDy: -5, bLarg: 11, bSorriso: .9,
        tufoD: -12, troncoRot: 3, corpoX: 2 },
      dMao: 'aberta',
      ciclo(t, o) { o.tufoD = 6 * Math.max(0, Math.sin(t * 2.4)) * Math.sin(t * 19); o.dGira = 5 * Math.sin(t * 3); },
    },
    torce: {
      p: { eX: 126, eY: 242, eCurva: 24, dX: 174, dY: 242, dCurva: 24, sobOp: 1, sobEr: 12, sobDr: -12, sobEy: 1, sobDy: 1,
        bAbre: .55, bLarg: 15.5, bSorriso: 1.1 },
      eMao: 'punho', dMao: 'punho', calma: .3,
      ciclo(t, o) { const s = Math.sin(t * 11); o.eY = 6 * s; o.dY = -6 * s; o.corpoY = 3 * Math.abs(s); o.cabRot = 2 * s; },
    },
    joia: {
      p: { dX: 240, dY: 214, dCurva: 10, dGira: 33, palD: 1, fecCurva: 1, cabRot: 5, bAbre: .6, bLarg: 15.5, bSorriso: 1.1, corar: .8, corpoX: 2 },
      dMao: 'joia',
      ciclo(t, o) { o.dY = -5 * Math.abs(Math.sin(t * 4)); },
    },
    carinho: {
      p: { eX: 140, eY: 249, eCurva: 26, dX: 160, dY: 246, dCurva: 26, palE: 1, palD: 1, fecCurva: 1, corar: 1, bLarg: 13, bSorriso: 1.35,
        cabRot: -5, coracoes: 1, tufoE: -5, tufoD: 5 },
      ciclo(t, o) { const s = Math.sin(t * 2.2); o.corpoX = 4 * s; o.troncoRot = 3 * s; o.cabRot = 2.5 * Math.sin(t * 2.2 + .8); },
    },
    sono: {
      p: { palE: 1, palD: 1, cabRot: 10, cabY: 5, corpoY: 3, troncoRot: 2, bLarg: 7.5, bSorriso: .2, bAbre: .1, bO: .7,
        tufoE: -12, tufoD: 12, corar: .7, raboCurl: 14, eCurva: 8, dCurva: 8 },
      calma: 0,
      ciclo(t, o) { const b = Math.sin(t * 1.5); o.cabY = 2.2 * b; o.cabRot = 1.4 * b; o.resp = .9 * b; o.bAbre = .08 * (1 + b); o.corpoX = 1.5 * Math.sin(t * .75); },
    },
    boceja: {
      p: { palE: 1, palD: 1, sobOp: 1, sobEy: -4, sobDy: -4, sobEr: -8, sobDr: 8, bLarg: 9.5, bSorriso: 0, bAbre: 1.2, bO: 1,
        cabRot: -8, cabY: -3, dX: 242, dY: 170, dCurva: 16, eX: 52, eY: 232, eCurva: 10, agacha: -.03, tufoE: 6, tufoD: -6 },
      dMao: 'punho', eMao: 'punho', calma: 0,
    },
    // sentada num móvel (a casa põe a Pipoca no assento): pés para a frente, joelhos para fora, mãos no colo
    sentada: {
      p: { corpoY: 12, peEY: -24, peDY: -24, peEX: -15, peDX: 15, eX: 118, eY: 296, eCurva: 20, dX: 182, dY: 296, dCurva: 20, raboAng: 8, bSorriso: 1.15 },
      vagueia: true, calma: .25,
      ciclo(t, o) { const s = Math.sin(t * 2.6); o.peEY = 3 * s; o.peDY = -3 * s; o.cabRot = 1.5 * Math.sin(t * 1.1); },   // balança os pezinhos
    },
    // sentada lendo: as mãos seguram o livro na frente do peito e os olhos passeiam pelas linhas
    le: {
      p: { corpoY: 12, peEY: -24, peDY: -24, peEX: -15, peDX: 15, eX: 112, eY: 262, eCurva: 22, dX: 188, dY: 262, dCurva: 22, olharY: 4, cabRot: 0, cabY: 3,
        bLarg: 11, bSorriso: 1.1, raboAng: 8 },
      calma: .2,
      ciclo(t, o) { o.olharX = 3 * Math.sin(t * 1.3); o.cabRot = 1.5 * Math.sin(t * .65); },
    },
    // sentada no balanço: as mãos seguram as cordas e as pernas vão e vêm com o balanço
    balanca: {
      p: { corpoY: 12, peEY: -24, peDY: -24, peEX: -12, peDX: 12, eX: 94, eY: 212, eCurva: 16, dX: 206, dY: 212, dCurva: 16, feliz: .0, bAbre: .5, bLarg: 15, bSorriso: 1.2,
        raboAng: 6 },
      eMao: 'punho', dMao: 'punho', calma: 0,
      ciclo(t, o) { const s = Math.sin(t * 2.6); o.peEY = 5 * s; o.peDY = 5 * s; o.cabRot = 2 * s; },
    },
    // no banho (sentada na banheira): as mãos esfregam a cabeça, uma de cada vez, de olhos fechados de gosto
    banho: {
      p: { corpoY: 12, peEY: -24, peDY: -24, peEX: -15, peDX: 15, eX: 104, eY: 96, eCurva: 30, dX: 196, dY: 96, dCurva: 30, feliz: 1, bAbre: .7, bLarg: 15.5, corar: .95,
        tufoE: 6, tufoD: -6 },
      eMao: 'aberta', dMao: 'aberta', calma: 0,
      ciclo(t, o) { const s = Math.sin(t * 9); o.eY = 9 * s; o.dY = -9 * s; o.eX = 5 * s; o.dX = 5 * s; o.cabRot = 2.5 * Math.sin(t * 4.5); },
    },
    // lavando as mãos na pia (em pé, ao lado dela): as duas mãos vão até a água e se esfregam
    // (lavar as mãos, versão inclinada para a pia, de 13/11/2026: guardada, a usuária preferiu a de antes)
    lavaInclinada: {
      p: { eX: 206, eY: 238, eCurva: -14, dX: 240, dY: 232, dCurva: 6, cabRot: 9, cabX: 4, olharX: 4, olharY: 5, troncoRot: 13, corpoX: 13, inclina: 4,
        bSorriso: 1.3, bAbre: .25, corar: .8 },
      eMao: 'aberta', dMao: 'aberta', calma: .2,
      ciclo(t, o) {
        const a = t * 9;
        o.eX = 7 * Math.cos(a); o.eY = 5 * Math.sin(a); o.dX = -7 * Math.cos(a); o.dY = -5 * Math.sin(a);
        o.eGira = 12 * Math.sin(a); o.dGira = -12 * Math.sin(a); o.cabRot = 1.2 * Math.sin(a * .5);
      },
    },
    // lavando as mãos: as duas mãos vão até a água, na pia, e se esfregam
    lava: {
      p: { eX: 246, eY: 212, eCurva: 10, dX: 272, dY: 206, dCurva: 6, cabRot: 7, cabX: 3, olharX: 4.5, olharY: 3, troncoRot: 6, corpoX: 6, inclina: 5, bSorriso: 1.25, bAbre: .3 },
      eMao: 'aberta', dMao: 'aberta', calma: .2,
      ciclo(t, o) { const s = Math.sin(t * 10); o.eY = 5 * s; o.dY = -5 * s; o.eX = 3 * s; o.dX = -3 * s; },
    },
    // escovando os dentes: a mão direita vai e vem na frente da boca aberta
    escova: {
      p: { dX: 204, dY: 200, dCurva: 28, bAbre: .55, bLarg: 15.5, bSorriso: .9, cabRot: 3, sobOp: 0, olharX: -1, olharY: 1 },
      dMao: 'punho', calma: .2,
      ciclo(t, o) { const s = Math.sin(t * 14); o.dX = 11 * s; o.dY = 3 * Math.sin(t * 7); o.cabRot = 1.5 * Math.sin(t * 3); },
    },
    // deitada (a casa gira a Pipoca inteira): braços soltos ao lado, pés juntos, olhando para cima
    deitada: {
      p: { eX: 122, eY: 290, eCurva: 4, dX: 178, dY: 290, dCurva: 4, cabRot: 14, olharY: -1.5, bSorriso: 1.2, raboCurl: 10 },
      vagueia: true, calma: 0,
      ciclo(t, o) { const b = Math.sin(t * 1.6); o.resp = .8 * b; o.cabRot = 1.2 * Math.sin(t * .8); },
    },
    // deitada e dormindo
    dorme: {
      p: { palE: 1, palD: 1, cabRot: 14, bLarg: 7.5, bSorriso: .3, bAbre: .1, bO: .7, eX: 122, eY: 290, eCurva: 4, dX: 178, dY: 290, dCurva: 4,
        tufoE: -8, tufoD: 8, corar: .75, raboCurl: 14 },
      calma: 0,
      ciclo(t, o) { const b = Math.sin(t * 1.5); o.resp = 1.1 * b; o.bAbre = .08 * (1 + b); o.cabRot = 1 * b; },
    },
  };

  // ======================================================================== peças do desenho
  const linha = (x1, y1, x2, y2, cor, w) =>
    `<path d="M${n1(x1)} ${n1(y1)} L ${n1(x2)} ${n1(y2)}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
  /** Dedos em leque: [ângulo, comprimento, largura]. Devolve os contornos e os recheios separados. */
  function dedos(lista) {
    const pts = lista.map(([ang, comp, larg]) => { const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD); return [c * 3, s * 3, c * comp, s * comp, larg]; });
    return {
      fora: pts.map(p => linha(p[0], p[1], p[2], p[3], T, p[4] + 9.6)).join(''),
      dentro: pts.map(p => linha(p[0], p[1], p[2], p[3], C.pele, p[4])).join(''),
    };
  }
  const risquinhos = d => `<path d="${d}" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`;
  /** O pincel da escola (o mesmo desenho que escola/sala.js usa no armário e no cavalete): a ponta em (0, 0) e o cabo
      subindo para a direita até (24, -86). tinta = cor na ponta (null = limpo). */
  const CERDAS = 'M-3 -20 Q -6 -6 0 2 Q 9 -6 9 -17 Z';
  const traco = (d, cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cerdas = cor => `<path d="${CERDAS}" fill="${cor}" stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  function pincelSvg(tinta) {
    return traco('M5 -24 L 24 -86', T, 9) + traco('M5 -24 L 24 -86', '#FF7A6B', 4.5) + traco('M3 -18 L 6 -30', T, 11) + traco('M3 -18 L 6 -30', '#C9CEDA', 6) +
      cerdas('#F3E3C3') + (tinta ? cerdas(tinta) : '');
  }
  // o punho segura o pincel perto do fim do cabo (assim a ponta alcança os traços altos da tela)
  const PEGA = [17.3, -61.9];
  const PINCEL_ANG = Math.atan2(-PEGA[1], -PEGA[0]) / RAD;          // direção da pega para a ponta, no desenho do pincel
  const PINCEL_COMP = Math.hypot(PEGA[0], PEGA[1]);                 // da pega até a ponta
  /** O pincel com a pega em (0, 0) e a ponta na direção ang (graus; 0 = +x). `extra` vai junto (a tinta da ponta). */
  const pincelNaPega = (ang, extra = '') =>
    `<g transform="rotate(${n1(ang - PINCEL_ANG)}) translate(${-PEGA[0]} ${-PEGA[1]})">${pincelSvg()}${extra}</g>`;
  /* A mochila da escola nas costas (a mesma de escola/sala.js, que fica pendurada nos ganchos): corpo, tampa mais escura,
     alça de cima mais escura ainda, bolso de cor contrastante e o botão amarelo. Cores copiadas do tom() da casa
     (tampa = tom(cor, -.12), alças = tom(cor, -.2)) e do BOLSO da sala, para não depender dos arquivos da escola. */
  const MOCHILA_CORES = {                                           // cor: [tampa, alças, bolso]
    '#B48CFF': ['#9E7BE0', '#9070CC', '#FFD23F'], '#FF7A6B': ['#E06B5E', '#CC6256', '#FFD23F'],
    '#4D9DE0': ['#448AC5', '#3E7EB3', '#7CD36B'], '#7CD36B': ['#6DBA5E', '#63A956', '#FF8FC2'],
    '#FF9F43': ['#E08C3B', '#CC7F36', '#BFE3FF'], '#FF8FC2': ['#E07EAB', '#CC729B', '#E3D6FF'],
  };
  /** cor mais escura (f < 0), a mesma conta do tom() da casa: só para uma cor que não é de nenhuma mochila da turma */
  function escurecer(hex, f) {
    const v = parseInt(hex.slice(1), 16);
    return '#' + [v >> 16, (v >> 8) & 255, v & 255].map(x => Math.round(x * (1 + f)).toString(16).padStart(2, '0')).join('');
  }
  // a mochila atrás do corpo, do ombro ao quadril e mais larga que as costas, inclinada um pouco para a direita da tela (o
  // canto de cima, com a alça de mão, aparece no ombro, entre a cabeça e o braço; o rabo fica do outro lado). A cabeça grande
  // cobre o meio de cima, por isso a alça de mão fica mais para o lado (alcaX).
  const MOCHILA ={ x0: 74, x1: 226, y0: 188, y1: 312, r: 42, alcaX: 184, alcaW: 34, alcaH: 22 };
  const MOCHILA_LUGAR = 'rotate(9 150 300)';
  const MOCHILA_CANUDO = 39;                                        // inclinação do canudo dentro da mochila (graus)
  /** a pintura enrolada indo para casa: um canudo de papel (112 de comprimento, de pé em (0, 0)) com a florzinha vermelha
      aparecendo na ponta e a fita rosa amarrada */
  function canudoSvg() {
    const petala = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#FF5A4E"/>`;
    return `<g transform="translate(0 12)"><rect x="-10" y="-124" width="20" height="112" rx="5" fill="#FFFFFF" stroke="${T}" stroke-width="5"/>` +
      `<path d="M-4 -110 V -14" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round" opacity=".18"/>` +
      `<ellipse cy="-124" rx="10" ry="5" fill="#F3ECE0" stroke="${T}" stroke-width="4"/>` +
      `<path d="M-4 -124 a 4 2.4 0 1 1 4 1.6" fill="none" stroke="${T}" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>` +
      // a florzinha da pintura, aparecendo pela borda do papel
      petala(2, -106) + petala(-3, -101) + petala(7, -101) + petala(-1, -95) + petala(5, -95) + `<circle cx="2" cy="-100" r="2.6" fill="#FFD23F"/>` +
      // a fita rosa amarrada com laço
      `<rect x="-11" y="-66" width="22" height="8" fill="#FF8FC2" stroke="${T}" stroke-width="3.5"/>` +
      `<path d="M0 -62 C -14 -76 -22 -60 0 -62 Z M0 -62 C 14 -76 22 -60 0 -62 Z" fill="#FF8FC2" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M-1 -61 l -6 14 M1 -61 l 7 13" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>` +
      `<path d="M-1 -61 l -6 14 M1 -61 l 7 13" fill="none" stroke="#FF8FC2" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cy="-62" r="3.6" fill="#FF8FC2" stroke="${T}" stroke-width="3"/></g>`;
  }
  /* O avental de cozinheira (minijogo de cozinhar), no espaço do desenho (300 × 360), por cima da barriga: as alças nos
     ombros, o peitilho coral, o bolso e uma pipoquinha bordada. Vai no mesmo lugar das alças da mochila (a Pipoca
     não usa os dois ao mesmo tempo). */
  const AVENTAL = traco('M127 226 L 119 208 M173 226 L 181 208', T, 11) + traco('M127 226 L 119 208 M173 226 L 181 208', '#FF7A6B', 5.5) +
    `<path d="M123 224 Q 150 216 177 224 L 187 304 Q 150 316 113 304 Z" fill="#FF7A6B" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M128 228 Q 138 225 142 225 L 136 304 Q 124 303 118 301 Z" fill="#fff" opacity=".25"/>` +
    `<path d="M131 268 H 169 V 286 Q 150 300 131 286 Z" fill="#FFF4E6" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M141 251 Q 136 243 143 239 Q 145 232 152 235 Q 159 232 161 240 Q 166 247 159 253 Q 154 258 148 255 Q 142 257 141 251 Z" fill="#FFF8E8" stroke="${T}" stroke-width="3.5" stroke-linejoin="round"/>`;
  // as alças no peito: do alto do ombro (debaixo do queixo) descem pela frente e somem por baixo do braço na cintura
  const ALCAS = 'M134 206 C 133 230 128 252 118 270 M166 206 C 167 230 172 252 182 270';
  /** tras: a mochila, que fica atrás do rabo e do corpo (larga como as costas: aparece dos dois lados, e o canto de cima, com
      a alça de mão, sai no ombro, entre a cabeça e o braço). frente: as duas alças no peito. No espaço do desenho (300 × 360). */
  function mochilaSvg(cor, canudo) {
    const [tampa, alca, bolso] = MOCHILA_CORES[String(cor).toUpperCase()] || [escurecer(cor, -.12), escurecer(cor, -.2), '#FFD23F'];
    const { x0, x1, y0, y1, r, alcaX, alcaW, alcaH } = MOCHILA, xm = (x0 + x1) / 2;
    const ALCA = `M${alcaX} ${y0 + 6} Q ${alcaX + alcaW / 2} ${y0 - alcaH} ${alcaX + alcaW} ${y0 + 8}`;
    const tras = `<g transform="${MOCHILA_LUGAR}">` + traco(ALCA, T, 14) + traco(ALCA, alca, 7) +
      `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="${r}" fill="${cor}" stroke="${T}" stroke-width="6"/>` +
      `<ellipse cx="${x1 - 16}" cy="${y0 + 74}" rx="7" ry="22" fill="#fff" opacity=".3" transform="rotate(-6 ${x1 - 16} ${y0 + 74})"/>` +
      // o canudo sai de dentro, por baixo da tampa, e passa por baixo do tufo, para o lado
      (canudo ? `<g transform="translate(${x1 - 26} ${y0 + 36}) rotate(${MOCHILA_CANUDO})">${canudoSvg()}</g>` : '') +
      `<path d="M${x0} ${y0 + 44} Q ${x0} ${y0 - 2} ${xm} ${y0 - 2} Q ${x1} ${y0 - 2} ${x1} ${y0 + 44} Q ${x1} ${y0 + 68} ${xm} ${y0 + 68} Q ${x0} ${y0 + 68} ${x0} ${y0 + 44} Z" fill="${tampa}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` +
      `<rect x="${xm - 36}" y="${y1 - 60}" width="72" height="48" rx="16" fill="${bolso}" stroke="${T}" stroke-width="5"/>` +
      traco(`M${xm - 26} ${y1 - 44} H ${xm + 26}`, T, 3.5) + `<circle cx="${xm}" cy="${y0 + 56}" r="7" fill="#FFD23F" stroke="${T}" stroke-width="3.5"/></g>`;
    return { tras, frente: traco(ALCAS, T, 19) + traco(ALCAS, alca, 10) };
  }
  /** A mão, desenhada em volta de (0, 0), com os dedos apontando para +x. */
  function maoSvg(tipo) {
    const palma = r => `<circle r="${r}" fill="${C.pele}" stroke="${T}" stroke-width="5.4"/>`;
    // o punho fechado segurando o pincel: a ponta vai para a frente do braço, um pouco para cima (o pincel por baixo do punho)
    if (tipo === 'pincel') return pincelNaPega(-30) + maoSvg('punho');
    if (tipo === 'aberta') {
      const d = dedos([[-44, 20, 7], [-15, 22, 7], [15, 22, 7], [44, 20, 7], [-104, 16.5, 7.4]]);
      return palma(12.2) + d.fora + d.dentro + `<circle r="12.1" fill="${C.pele}"/><ellipse cx="1" cy="1.5" rx="5.4" ry="4.2" fill="${C.peleEscura}" opacity=".55"/>`;
    }
    if (tipo === 'dedo') {
      const d = dedos([[-4, 28, 7.6], [-80, 15.5, 7.4]]);
      return palma(12.4) + d.fora + d.dentro + `<circle r="12.3" fill="${C.pele}"/>` + risquinhos('M9 4.6 l 4 .8 M7 9.2 l 3.4 2');
    }
    if (tipo === 'joia') {
      // o punho de lado (os quatro dedos dobrados na frente) e o polegar curto e gordo para cima (igual ao de js/boneco.js)
      return `<path d="M-3 -6 V -23" fill="none" stroke="${T}" stroke-width="21" stroke-linecap="round"/>` +
        `<rect x="-14" y="-12" width="30" height="26" rx="10" fill="${C.pele}" stroke="${T}" stroke-width="5.4"/>` +
        `<path d="M-3 -4 V -23" fill="none" stroke="${C.pele}" stroke-width="11.5" stroke-linecap="round"/>` +
        `<path d="M4 -4.5 H 13.5 M4 1.5 H 13.5 M4 7.5 H 12.5" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` +
        `<path d="M-8 -4 Q -3 -1 2 -4" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`;
    }
    if (tipo === 'punho') {
      return palma(13.2) + risquinhos('M6 -7.4 q 5.2 1 7.2 4.2 M7.6 -1.6 q 4.6 1.2 5.8 4.4 M6.4 4.4 q 3.4 1.8 4 4.8') +
        `<path d="M-6.4 7.5 Q 0 1.8 7.5 5.3" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`;
    }
    // 'mao': mãozinha solta, fechada de leve
    return `<ellipse cx="1" cy="0" rx="13.2" ry="12.4" fill="${C.pele}" stroke="${T}" stroke-width="5.4"/>` + risquinhos('M8.6 -5.4 l 4.2 -.9 M10 0 h 4.4 M8.6 5.4 l 4.2 .9');
  }
  /** Vários círculos que viram uma forma só (contorno só por fora): os tufos de pipoca. */
  function tufo(circulos) {
    return circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.branco}" stroke="${T}" stroke-width="6"/>`).join('') +
      circulos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n1(r - 2.8)}" fill="${C.branco}"/>`).join('');
  }
  const TUFO_E = [[74, 108, 21], [51, 126, 22], [57, 156, 21], [86, 138, 26], [40, 143, 13]];
  const TUFO_D = TUFO_E.map(([x, y, r]) => [300 - x, y, r]);
  // rabo comprido de anéis (pontos de uma curva; os de longe balançam mais)
  const RABO = [[134, 298], [76, 308], [32, 272], [42, 220], [48, 188], [30, 168], [14, 180], [0, 191], [9, 212], [27, 205]];
  function rabo(ang, curl, onda, fase) {
    let pts = RABO.map(([x, y], i) => {
      const w = Math.pow(i / 9, 1.2);
      return girar(x, y, 134, 298, ang * w + onda * w * Math.sin(fase - i * .6));
    });
    const c = pts[3];
    pts = pts.map((p, i) => (i < 4 ? p : girar(p[0], p[1], c[0], c[1], curl * (i - 3) / 6)));
    const s = pts.map(p => n1(p[0]) + ' ' + n1(p[1]));
    return `M${s[0]} C ${s[1]} ${s[2]} ${s[3]} C ${s[4]} ${s[5]} ${s[6]} C ${s[7]} ${s[8]} ${s[9]}`;
  }
  const CABECA = 'M150 68 C 196 68 222 98 222 132 C 222 170 192 196 150 196 C 108 196 78 170 78 132 C 78 98 104 68 150 68 Z';
  const ESTRELA = 'M0 -12 Q 2.4 -2.4 12 0 Q 2.4 2.4 0 12 Q -2.4 2.4 -12 0 Q -2.4 -2.4 0 -12 Z';
  const CORACAO = 'M0 8 C -15 -2 -8 -14 0 -6 C 8 -14 15 -2 0 8 Z';
  const BRILHOS = [[34, 56, 1.15], [268, 48, 1], [290, 196, .85], [8, 138, .8]];
  const NOTAS = [[28, 74, '#9B7BFF'], [274, 62, '#FF8FC2']];
  const CORACOES = [[40, 96, 1.15], [262, 86, 1], [282, 168, .8]];

  // ======================================================================== dos números para os atributos do SVG
  function braco(q, L, ombro, hx, hy, curva, giro) {
    const dx = hx - ombro[0], dy = hy - ombro[1], comp = Math.hypot(dx, dy) || 1;
    let vx = -dy / comp, vy = dx / comp;
    if ((vx < 0) !== (L === 'e')) { vx = -vx; vy = -vy; }          // o cotovelo sempre para fora do corpo
    const cx = (ombro[0] + hx) / 2 + vx * curva, cy = (ombro[1] + hy) / 2 + vy * curva;
    const d = `M${n1(ombro[0])} ${n1(ombro[1])} Q ${n1(cx)} ${n1(cy)} ${n1(hx)} ${n1(hy)}`;
    q[L + 'B1.d'] = d; q[L + 'B2.d'] = d;
    const ang = Math.atan2(hy - cy, hx - cx) / RAD + (L === 'e' ? -giro : giro);
    q[L + 'M.transform'] = `translate(${n1(hx)} ${n1(hy)}) rotate(${n1(ang)})` + (L === 'e' ? ' scale(1 -1)' : '');
  }
  /** Perna do quadril ao tornozelo; quando encurta, o joelho dobra para fora. */
  function perna(q, L, quadril, px, py) {
    const fora = L === 'E' ? -1 : 1;
    const tx = px - fora * 7, ty = py - 8;                          // tornozelo, um pouco para dentro do pé
    const comp = Math.hypot(tx - quadril[0], ty - quadril[1]);
    const dobra = lim((29 - comp) * 1.25, 0, 22) + 2;
    const d = `M${n1(quadril[0])} ${n1(quadril[1])} Q ${n1((quadril[0] + tx) / 2 + fora * dobra)} ${n1((quadril[1] + ty) / 2)} ${n1(tx)} ${n1(ty)}`;
    q['pn' + L + '1.d'] = d; q['pn' + L + '2.d'] = d;
    q['pe' + L + '.transform'] = `translate(${n1(px)} ${n1(py)}) rotate(${n1(lim((335 - py) * fora * -.9, -24, 24))})`;
  }
  function olho(q, L, cx, p, pal) {
    const fz = lim(p.feliz, 0, 1), lid = lim(pal, 0, 1), e = p.olhoEsc;
    const ox = lim(p.olharX, -6, 6), oy = lim(p.olharY, -5.5, 5.5);
    const pos = `translate(${n1(cx + ox)} ${n1(141 + oy)})`;
    q['ol' + L + '.transform'] = pos + ` scale(${n3(e)} ${n3(e * (1 - .7 * fz))})`;
    // olho aberto OU os arquinhos felizes, nunca os dois (meio a meio aparecia uma sombra do olho por baixo do arquinho)
    q['ol' + L + '.opacity'] = fz < .5 ? '1' : '0';
    q['br' + L + '.transform'] = `translate(${n1(-ox * .3)} ${n1(-oy * .3)})`;
    const h = lid * 34.5;
    q['pal' + L + '.height'] = n1(h);
    q['palL' + L + '.d'] = `M-16 ${n1(-17.5 + h)} Q 0 ${n1(-14.5 + h)} 16 ${n1(-17.5 + h)}`;
    q['palL' + L + '.opacity'] = lid > .03 && lid < .96 ? '1' : '0';
    q['olIn' + L + '.opacity'] = lid < .96 ? '1' : '0';             // fechado de vez: só o risquinho (sem sobra do olho)
    const fc = lim(p.fecCurva, -1, 1);
    q['fec' + L + '.transform'] = pos;
    q['fec' + L + '.d'] = `M-13 ${n1(2 * fc + 1.5)} Q 0 ${n1(-13.5 * fc + 1.5)} 13 ${n1(2 * fc + 1.5)}`;
    q['fec' + L + '.opacity'] = fz < .5 ? n2(lim((lid - .78) / .2, 0, 1)) : '0';
  }
  function boca(q, p) {
    const w = Math.max(4, p.bLarg), s = p.bSorriso, a = lim(p.bAbre, 0, 1.3), o = lim(p.bO, 0, 1) * Math.min(1, a * 2.5);
    const yc = 172 - 3.5 * s + 1.5 * a;                            // altura dos cantos
    const queda = 6 * s;                                           // quanto o meio desce num sorriso fechado
    const dU = queda * (1 - .8 * Math.min(1, a)) - 5 * o, dL = queda + 13 * a + 3 * o;
    const k = w * (2 / 3) * (1 - .85 * o);
    const xl = n1(150 - w), xr = n1(150 + w), k1 = n1(150 - w + k), k2 = n1(150 + w - k), y = n1(yc);
    const cu = n1(yc + dU / .75), cl = n1(yc + dL / .75);
    const d = `M${xl} ${y} C ${k1} ${cu} ${k2} ${cu} ${xr} ${y} C ${k2} ${cl} ${k1} ${cl} ${xl} ${y} Z`;
    q['boca.d'] = d; q['bocaC.d'] = d; q['bocaT.d'] = d;
    q['filtro.d'] = `M150 166 L 150 ${n1(Math.max(166.5, yc + dU - 1))}`;
    const vao = dL - dU;
    q['lingua.cy'] = n1(yc + dL - Math.max(1.4, vao * .26));
    q['lingua.rx'] = n1(w * .62); q['lingua.ry'] = n1(Math.max(.1, vao * .42));
    q['lingua.opacity'] = n2(lim((vao - 3) / 3.5, 0, 1));
    // no desenho parado não há recorte (figurinhas não aceitam id): uma língua menor, que cabe inteira na boca
    q['linguaS.cy'] = n1(yc + dL - vao * .31); q['linguaS.rx'] = n1(w * .46); q['linguaS.ry'] = n1(Math.max(.1, vao * .23));
  }
  function enfeites(q, p, t) {
    const bo = lim(p.bolhas, 0, 1), br = lim(p.brilhos, 0, 1), no = lim(p.notas, 0, 1), co = lim(p.coracoes, 0, 1);
    q['bolhas.opacity'] = n2(bo); q['brilhos.opacity'] = n2(br); q['notas.opacity'] = n2(no); q['coracoes.opacity'] = n2(co);
    q['bolhas.transform'] = `translate(0 ${n1(bo > .01 ? 3 * Math.sin(t * 2.2) : 0)})`;
    BRILHOS.forEach(([x, y, e], i) => {
      const s = br > .01 ? e * (.55 + .45 * Math.abs(Math.sin(t * 4.2 + i * 1.7))) : e;
      q['bri' + i + '.transform'] = `translate(${x} ${y}) rotate(${n1(br > .01 ? 20 * Math.sin(t * 3 + i) : 0)}) scale(${n2(s)})`;
    });
    NOTAS.forEach(([x, y], i) => {
      const k = no > .01 ? Math.sin(t * 5 + i * 2.4) : (i ? -.5 : .5);
      q['nota' + i + '.transform'] = `translate(${x} ${n1(y - 6 * k)}) rotate(${n1(12 * k)}) scale(1.2)`;
    });
    CORACOES.forEach(([x, y, e], i) => {
      const u = (t * .42 + .25 + i * .31) % 1;
      q['cor' + i + '.transform'] = `translate(${n1(x + 6 * Math.sin(u * 6 + i))} ${n1(y - 40 * u)}) scale(${n2(e * (.55 + .5 * u))})`;
      q['cor' + i + '.opacity'] = n2(Math.sin(Math.PI * u));
    });
  }
  /** Todos os atributos do desenho para os números `p` no instante `t`. */
  function quadro(p, t) {
    const q = {};
    q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 150 343) translate(150 343) ` +
      `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-150 -343)`;
    const alt = lim(p.pulo / 120, 0, .75);
    q['sombra.rx'] = n1(92 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
    const bx = p.corpoX, by = p.corpoY, tr = p.troncoRot, r = p.resp;
    const noCorpo = (x, y) => { const g = girar(x, y, 150, 302, tr); return [g[0] + bx, g[1] + by]; };
    const desloca = `translate(${n1(bx)} ${n1(by)})`;
    const rb = rabo(p.raboAng, p.raboCurl, p.raboOnda, p.raboFase);
    q['rabo1.d'] = rb; q['rabo2.d'] = rb; q['rabo3.d'] = rb; q['raboG.transform'] = desloca;
    // a mochila vai com o tronco (sem a respiração) e balança em volta das alças, nos ombros
    q['mochila.transform'] = `${desloca} rotate(${n2(tr)} 150 302) rotate(${n2(lim(p.mochilaRot, -3, 3))} 150 222)`;
    perna(q, 'E', noCorpo(132, 300), 119 + p.peEX, 335 + p.peEY);
    perna(q, 'D', noCorpo(168, 300), 181 + p.peDX, 335 + p.peDY);
    q['corpo.transform'] = `${desloca} rotate(${n2(tr)} 150 302) translate(150 318) scale(${n3(1 - .006 * r)} ${n3(1 + .013 * r)}) translate(-150 -318)`;
    const pesc = noCorpo(150, 198 - 1.5 * r);
    // a cabeça é desenhada com o queixo em y = 196 e o tronco começa em y = 206: ela desce DESCE para ASSENTAR nos
    // ombros (o queixo cobre o alto do tronco). Sem isso a cabeça parece flutuar acima do corpo.
    q['cab.transform'] = `translate(${n1(pesc[0] - 150 + p.cabX)} ${n1(pesc[1] - 198 + DESCE + p.cabY)}) rotate(${n2(p.cabRot + tr * .4)} 150 194)`;
    braco(q, 'e', noCorpo(119, 229 - 1.2 * r), p.eX + bx, p.eY + by, p.eCurva, p.eGira);
    braco(q, 'd', noCorpo(181, 229 - 1.2 * r), p.dX + bx, p.dY + by, p.dCurva, p.dGira);
    q['tufoE.transform'] = `rotate(${n2(p.tufoE)} 94 138)`;
    q['tufoD.transform'] = `rotate(${n2(p.tufoD)} 206 138)`;
    q['topete.transform'] = `rotate(${n2(p.topete)} 150 72)`;
    olho(q, 'E', 125, p, p.palE); olho(q, 'D', 175, p, p.palD);
    q['arcos.opacity'] = p.feliz >= .5 ? '1' : '0';
    q['sobs.opacity'] = n2(lim(p.sobOp, 0, 1));
    q['sobE.transform'] = `translate(125 ${n1(118.5 + p.sobEy)}) rotate(${n2(p.sobEr)})`;
    q['sobD.transform'] = `translate(175 ${n1(118.5 + p.sobDy)}) rotate(${n2(p.sobDr)})`;
    q['cora.opacity'] = n2(lim(p.corar, 0, 1));
    boca(q, p);
    enfeites(q, p, t);
    return q;
  }

  /** O SVG inteiro (sem a etiqueta <svg>). vivo: com data-p em tudo o que mexe e as cinco mãos de cada braço. */
  function molde(q, d, vivo, id) {
    const a = (k, ...attrs) => (vivo ? ` data-p="${k}"` : '') + attrs.map(x => ` ${x}="${q[k + '.' + x]}"`).join('');
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const membro = (k, cor, w) =>
      `<path${a(k + '1', 'd')} fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path${a(k + '2', 'd')} fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const bracoSvg = L =>
      membro(L + 'B', C.pelo, 17) + `<g${a(L + 'M', 'transform')}>` +
      MAOS.filter(tp => vivo || tp === d[L + 'Mao']).map(tp =>
        `<g${vivo ? ` data-p="${L}M_${tp}" display="${tp === d[L + 'Mao'] ? 'inline' : 'none'}"` : ''}>${maoSvg(tp)}</g>`).join('') + `</g>`;
    const pe = L =>
      `<g${a('pe' + L, 'transform')}><ellipse cx="${L === 'E' ? -1 : 1}" rx="23" ry="11.5" fill="${C.pele}" ${cont}/>` +
      `<path d="${L === 'E' ? 'M-13 -1 v 5.4 M-4 1 v 5.4' : 'M13 -1 v 5.4 M4 1 v 5.4'}" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/></g>`;
    // O desenho parado não leva nada invisível nem recortes com id: quem monta figurinha engrossa TODOS os traços
    // para fazer a borda do adesivo (o que estivesse escondido apareceria) e não aceita id repetido.
    const mostra = k => vivo || parseFloat(q[k + '.opacity']) > .02;
    const cilios = espelha => `<path d="${espelha ? 'M11 -10.4 l 4.8 -4 M6.6 -14.4 l 3 -5.2' : 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2'}" fill="none" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/>`;
    const globo = L => `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<g${a('br' + L, 'transform')}><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const olhoSvg = (L, espelha) =>
      (!mostra('ol' + L) ? '' : `<g${a('ol' + L, 'transform', 'opacity')}>` + cilios(espelha) +
        (vivo
          ? `<g${a('olIn' + L, 'opacity')} clip-path="url(#${id}o)">` + globo(L) +
            `<rect${a('pal' + L, 'height')} x="-16" y="-17.5" width="32" fill="${C.creme}"/>` +
            `<path${a('palL' + L, 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g>`
          : (q['olIn' + L + '.opacity'] === '1' ? globo(L) : '')) + `</g>`) +
      (mostra('fec' + L) ? `<path${a('fec' + L, 'transform', 'd', 'opacity')} fill="none" stroke="${T}" stroke-width="6.2" stroke-linecap="round"/>` : '');
    const pintas = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${C.manteiga}"/>`;
    return (vivo ? `<defs><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath><clipPath id="${id}b"><path${a('bocaC', 'd')}/></clipPath></defs>` : '') +
      `<g transform="${ESCALA}">` +
      `<ellipse${a('sombra', 'rx', 'opacity')} cx="150" cy="343" ry="9.5" fill="rgba(58,42,90,.18)"/>` +
      // semSombra: tudo menos a sombra, sem transform próprio (uma cena vira a Pipoca nele e a sombra fica no chão)
      `<g${vivo ? ' data-p="semSombra"' : ''}>` +
      `<g${a('tudo', 'transform')}>` +
      // a mochila nas costas (só no vivo; mochila() põe o desenho aqui): atrás do rabo e do corpo
      (vivo ? `<g${a('mochila', 'transform')} display="none"></g>` : '') +
      // rabo de anéis
      `<g${a('raboG', 'transform')}>` + membro('rabo', C.pelo, 17) +
      `<path${a('rabo3', 'd')} fill="none" stroke="${C.escuro}" stroke-width="17" stroke-dasharray="10 18" stroke-dashoffset="-22"/></g>` +
      // pernas e pés
      membro('pnE', C.pelo, 21) + membro('pnD', C.pelo, 21) + pe('E') + pe('D') +
      // tronco em forma de pera, barriga clara com pelinhos em cima
      `<g${a('corpo', 'transform')}>` +
      `<path d="M150 206 C 180 206 198 236 198 270 C 198 302 180 318 150 318 C 120 318 102 302 102 270 C 102 236 120 206 150 206 Z" fill="${C.pelo}" ${cont}/>` +
      `<path d="M122 264 C 122 251 128 245 134 242 q 5 5.4 9 -1 q 4 6.4 8 0 q 4 6.4 8 0 q 5 5.4 8 2 C 174 247 178 253 178 264 C 178 293 168 310 150 310 C 132 310 122 293 122 264 Z" fill="${C.creme}"/>` +
      `<ellipse cx="141" cy="276" rx="10" ry="17" fill="#fff" opacity=".35"/>` +
      // as alças da mochila, no peito (por cima da barriga, por baixo da cabeça e dos braços)
      (vivo ? `<g data-p="alcas" display="none"></g>` : '') + `</g>` +
      // cabeça
      `<g${a('cab', 'transform')}>` +
      `<g${a('tufoE', 'transform')}>${tufo(TUFO_E)}${pintas(58, 118)}${pintas(70, 152)}` +
      `<path d="M52 136 q 7 -9 16 -5 M50 160 q 8 -6 15 -1" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/></g>` +
      `<g${a('tufoD', 'transform')}>${tufo(TUFO_D)}${pintas(242, 118)}${pintas(230, 152)}` +
      `<path d="M248 136 q -7 -9 -16 -5 M250 160 q -8 -6 -15 -1" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/></g>` +
      `<path d="${CABECA}" fill="${C.pelo}"/>` +
      // gorrinho de pelo escuro (acompanha o alto da cabeça, com a barra ondulada) e o brilho dele
      `<path d="M86 101 C 97 81.7 119 68 150 68 C 181 68 203 81.7 214 101 C 211 100 209 101.5 206 103 C 196 109 186 98 176 104 C 166 109 158 104 150 98 C 142 104 134 109 124 104 C 114 98 104 109 94 103 C 91 101.5 89 100 86 101 Z" fill="${C.escuro}"/>` +
      `<ellipse cx="119" cy="86" rx="17" ry="6.5" fill="#fff" opacity=".16" transform="rotate(-24 119 86)"/>` +
      `<path d="${CABECA}" fill="none" ${cont}/>` +
      // mancha branca na testa
      `<path d="M150 82 C 161 91 163 107 150 118 C 137 107 139 91 150 82 Z" fill="${C.branco}"/>` +
      // topetinho de duas pontas
      `<g${a('topete', 'transform')}><path d="M137 73 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 165 73 Z" fill="${C.escuro}"/>` +
      `<path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/></g>` +
      // máscara clara: dois "óculos" e o focinho
      `<circle cx="124" cy="141" r="28" fill="${C.creme}"/><circle cx="176" cy="141" r="28" fill="${C.creme}"/><ellipse cx="150" cy="166" rx="33" ry="22" fill="${C.creme}"/>` +
      `<g${a('cora', 'opacity')} fill="${C.bochecha}"><ellipse cx="101" cy="163" rx="9.5" ry="6"/><ellipse cx="199" cy="163" rx="9.5" ry="6"/></g>` +
      olhoSvg('E', false) + olhoSvg('D', true) +
      (mostra('arcos') ? `<g${a('arcos', 'opacity')} fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"><path d="M112 146 Q 125 128 138 146"/><path d="M162 146 Q 175 128 188 146"/></g>` : '') +
      (mostra('sobs') ? `<g${a('sobs', 'opacity')} fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round">` +
      `<path${a('sobE', 'transform')} d="M-12 2 Q 0 -6 12 .6"/><path${a('sobD', 'transform')} d="M12 2 Q 0 -6 -12 .6"/></g>` : '') +
      // narizinho e o risquinho até a boca
      `<path${a('filtro', 'd')} fill="none" stroke="${T}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M143.5 158 Q 150 153.5 156.5 158 Q 155 165 150 166.5 Q 145 165 143.5 158 Z" fill="${C.escuro}"/>` +
      // boca: recheio, língua recortada pela boca, contorno por cima
      `<path${a('boca', 'd')} fill="${C.boca}"/>` +
      (vivo ? `<g clip-path="url(#${id}b)"><ellipse${a('lingua', 'cy', 'rx', 'ry', 'opacity')} cx="150" fill="${C.lingua}"/></g>`
        : (mostra('lingua') ? `<ellipse${a('linguaS', 'cy', 'rx', 'ry')} cx="150" fill="${C.lingua}"/>` : '')) +
      `<path${a('bocaT', 'd')} fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>` +
      `</g>` +
      // braços (por cima da cabeça: as mãos levantadas passam na frente dos tufos)
      bracoSvg('e') + bracoSvg('d') +
      // enfeites
      (mostra('bolhas') ? `<g${a('bolhas', 'opacity', 'transform')} fill="#fff" stroke="${T}" stroke-width="4.2"><circle cx="54" cy="78" r="7"/><circle cx="34" cy="50" r="11"/></g>` : '') +
      (mostra('brilhos') ? `<g${a('brilhos', 'opacity')} fill="#FFD23F" stroke="${T}" stroke-width="3.4" stroke-linejoin="round">` +
      BRILHOS.map((b, i) => `<path${a('bri' + i, 'transform')} d="${ESTRELA}"/>`).join('') + `</g>` : '') +
      (mostra('notas') ? `<g${a('notas', 'opacity')}>` + NOTAS.map((n, i) =>
        `<g${a('nota' + i, 'transform')}><path d="M4 5 V -13 L 14 -16 V -9.5 L 4 -6.5" fill="${T}" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>` +
        `<ellipse cx="-.5" cy="6" rx="6" ry="4.6" transform="rotate(-20 -.5 6)" fill="${n[2]}" stroke="${T}" stroke-width="3"/></g>`).join('') + `</g>` : '') +
      (mostra('coracoes') ? `<g${a('coracoes', 'opacity')} fill="#FF7A9A" stroke="${T}" stroke-width="3" stroke-linejoin="round">` +
      CORACOES.map((c, i) => `<path${a('cor' + i, 'transform', 'opacity')} d="${CORACAO}"/>`).join('') + `</g>` : '') +
      `</g></g></g>`;
  }

  const defDe = nome => POSES[nome] || POSES.normal;
  const discretos = def => ({ eMao: def.eMao || 'mao', dMao: def.dMao || 'mao' });
  const ABRE = '<svg viewBox="0 0 250 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';

  /** A Pipoca parada numa pose. Texto SVG, viewBox 0 0 250 270. */
  function svg(pose) {
    const def = defDe(pose), p = Object.assign({}, P0, def.p);
    if (def.ciclo) {
      const o = {};
      def.ciclo(def.foto || 0, o, p);
      for (const k in o) p[k] += o[k];
    }
    return ABRE + molde(quadro(p, 0), discretos(def), false, 'pcp' + (++uid)) + '</svg>';
  }

  // ======================================================================== a Pipoca viva
  // molas: [velocidade, amortecimento]. Menos amortecimento = passa mais do ponto antes de assentar.
  const MOLAS = {};
  const grupo = (lista, w, z) => lista.split(' ').forEach(k => { MOLAS[k] = [w, z]; });
  grupo('eX eY eCurva eGira dX dY dCurva dGira', 15, .6);
  grupo('cabX cabY cabRot troncoRot inclina corpoX corpoY', 12, .66);
  grupo('pulo agacha', 18, .7);
  grupo('olharX olharY palE palD feliz olhoEsc fecCurva sobOp sobEy sobDy sobEr sobDr corar', 24, .9);
  grupo('bLarg bSorriso bAbre bO', 60, .85);   // rápida: a boca acompanha as sílabas da fala
  grupo('peEX peEY peDX peDY', 16, .7);
  grupo('raboAng raboCurl raboOnda raboFase tufoE tufoD topete resp mochilaRot', 10, .55);
  grupo('bolhas brilhos notas coracoes', 9, 1);
  // formatos de boca da fala: [abertura, meia largura, redonda]
  const BOCAS = [[.22, 12, 0], [.5, 13.5, .15], [.85, 12.5, .4], [.45, 8, 1], [.3, 15, 0], [.65, 10, .7], [0, 12.5, 0]];
  // as formas do Rhubarb (fala gravada com vozes/bocas.js): A fechada (m b p), B quase fechada, C aberta (e),
  // D bem aberta (a), E redonda (o), F biquinho (u), G dentinho no lábio (f v), H língua (l), X descanso
  const VISEMAS = { A: [0, 11.5, 0], B: [.22, 13, 0], C: [.55, 14, .1], D: [.92, 13, .2], E: [.6, 10, .75], F: [.32, 7.5, 1],
    G: [.16, 13.5, 0], H: [.42, 12.5, 0], X: [0, 12.5, 0] };
  const sorte = (a, b) => a + Math.random() * (b - a);      // (Math.random de propósito: não mexe no sorteio do jogo)

  function criar(alvoEl, opcoes) {
    const op = opcoes || {};
    const comVida = op.vida !== false;
    const id = 'pcp' + (++uid);
    let nome = POSES[op.pose] ? op.pose : 'normal', def = POSES[nome];
    const est = Object.assign({}, P0, def.p), vel = {}, alvo = Object.assign({}, P0, def.p), alvoFala = {};
    CHAVES.forEach(k => { vel[k] = 0; });
    const disc = discretos(def);
    alvoEl.innerHTML = ABRE + molde(quadro(est, 0), disc, true, id) + '</svg>';
    const el = alvoEl.firstElementChild;
    const refs = {}, cache = {};
    el.querySelectorAll('[data-p]').forEach(e => { refs[e.dataset.p] = e; });

    let relogio = 0, ultimo = 0, raf = 0, tPose = 0, destruida = false, quadros = 0, visivel = true, fora = 0;
    let rostoExtra = null; const alvoRosto = {};
    let falando = false, falaPeso = 0, bocaAtual = BOCAS[0], proxBoca = 0;
    let proxPisca = sorte(1, 3), piscaT = -1, piscaDupla = false;
    let proxTufo = sorte(3, 7), tufoT = -1, tufoLado = 'E';
    let proxOlhar = sorte(2.5, 5), fimOlhar = 0;
    const vag = { x: 0, y: 0, tx: 0, ty: 0 }, toque = { x: 0, y: 0, ate: 0 };
    let proxMania = sorte(7, 12);
    const arr = { cab: 0, alt: 0, vCab: 0, vAlt: 0 };
    const ciclos = [];
    let momentoTimer = 0;

    function aplicar(q) {
      for (const k in q) {
        const v = q[k];
        if (cache[k] === v) continue;
        cache[k] = v;
        const i = k.lastIndexOf('.'), e = refs[k.slice(0, i)];
        if (e) e.setAttribute(k.slice(i + 1), v);
      }
    }
    function trocarMao(L, tipo) {
      if (disc[L + 'Mao'] === tipo) return;
      const a = refs[L + 'M_' + disc[L + 'Mao']], b = refs[L + 'M_' + tipo];
      if (a) a.setAttribute('display', 'none');
      if (b) b.setAttribute('display', 'inline');
      disc[L + 'Mao'] = tipo;
    }
    // uma coisa segurada (o pincel) fica na mão em qualquer pose: os formatos fixos valem por cima dos da pose
    let maosFixas = {};
    function poeMaos() { const dn = Object.assign(discretos(def), maosFixas); trocarMao('e', dn.eMao); trocarMao('d', dn.dMao); }
    function addCiclo(fn, dur, daPose) {
      ciclos.push({ fn, t0: relogio, peso: dur ? 1 : 0, alvo: 1, dur: dur || Infinity, daPose: !!daPose, o: {} });
    }
    function rodarCiclos(p, dt) {
      for (let i = ciclos.length - 1; i >= 0; i--) {
        const c = ciclos[i], tc = relogio - c.t0;
        if (c.alvo > c.peso) c.peso = Math.min(1, c.peso + dt / .24); else if (c.alvo < c.peso) c.peso = Math.max(0, c.peso - dt / .16);
        if ((c.alvo === 0 && c.peso <= 0) || tc >= c.dur) { ciclos.splice(i, 1); continue; }
        for (const k in c.o) c.o[k] = 0;
        c.fn(tc, c.o, p);
        for (const k in c.o) p[k] += c.o[k] * c.peso;
      }
    }

    // ---------------------------------------------------------------- movimentos de vida
    function vida(p, dt) {
      const t = relogio, calma = def.calma == null ? 1 : def.calma;
      const b = Math.sin(t * 1.9);                                 // respiração
      p.resp += b;
      if (p.eY > 262) p.eY -= .8 * b;                              // as mãos soltas acompanham
      if (p.dY > 262) p.dY -= .8 * b;
      // troca o peso de uma perna para a outra, bem devagar
      const peso = Math.sin(t * .62);
      p.corpoX += 2.2 * peso * calma; p.troncoRot += .9 * peso * calma; p.cabRot += (1.3 * Math.sin(t * .83 + 1) - .6 * peso) * calma;
      // o rabo ondula da base até a ponta
      p.raboOnda += 5; p.raboFase += t * 2.3;
      p.raboAng += 4 * Math.sin(t * 1.1); p.raboCurl += 9 * Math.sin(t * 1.05 + .7);
      p.tufoE += 1.3 * b; p.tufoD -= 1.3 * b;
      // piscar (às vezes duas vezes seguidas)
      if (piscaT < 0 && t >= proxPisca) piscaT = t;
      if (piscaT >= 0) {
        const u = (t - piscaT) / .17;
        if (u >= 1) {
          piscaT = -1;
          piscaDupla = !piscaDupla && Math.random() < .22;
          proxPisca = t + (piscaDupla ? .1 : sorte(2.2, 5.6));
        } else {
          const k = u < .4 ? u / .4 : 1 - (u - .4) / .6;
          p.palE = Math.max(p.palE, k); p.palD = Math.max(p.palD, k);
        }
      }
      // um tufo dá uma tremidinha
      if (tufoT < 0 && t >= proxTufo) { tufoT = t; tufoLado = Math.random() < .5 ? 'E' : 'D'; }
      if (tufoT >= 0) {
        const u = (t - tufoT) / .55;
        if (u >= 1) { tufoT = -1; proxTufo = t + sorte(4, 9); }
        else p['tufo' + tufoLado] += 9 * Math.sin(u * Math.PI * 3) * (1 - u);
      }
      // os olhos passeiam (só nas poses calmas e sem fala) e acompanham o último toque da criança
      if (def.vagueia && !falando) {
        if (t >= proxOlhar) { vag.tx = sorte(-3.6, 3.6); vag.ty = sorte(-2, 1.4); fimOlhar = t + sorte(.7, 1.6); proxOlhar = fimOlhar + sorte(2.2, 5); }
        if (t >= fimOlhar) { vag.tx = 0; vag.ty = 0; }
      } else { vag.tx = 0; vag.ty = 0; }
      let tx = vag.tx, ty = vag.ty;
      if (t < toque.ate) { tx = toque.x * 4.4; ty = toque.y * 3.2; }
      const f = Math.min(1, dt * 13);
      vag.x += (tx - vag.x) * f; vag.y += (ty - vag.y) * f;
      p.olharX += vag.x; p.olharY += vag.y;
      p.cabRot += vag.x * .5; p.cabX += vag.x * .3;                  // a cabeça vai um pouquinho junto com o olhar
      // de vez em quando, uma mania (só parada na pose normal)
      if (nome === 'normal' && !falando && t >= proxMania) {
        proxMania = t + sorte(8, 15);
        const qual = Math.floor(Math.random() * 3);
        if (qual === 0) addCiclo((u, o) => { const k = 1 - u / 1.2; o.raboAng = 18 * Math.sin(u * 11) * k; o.raboCurl = -16 * Math.sin(u * 5.7) * k; }, 1.2);
        else if (qual === 1) {
          const lado = Math.random() < .5 ? -1 : 1;
          addCiclo((u, o) => { const k = Math.sin(Math.PI * u / 1.7); o.cabRot = 8 * lado * k; o.olharX = 3 * lado * k; o.olharY = -2 * k; o.sobOp = k; o.sobEy = -3 * k; o.sobDy = -3 * k; o['tufo' + (lado < 0 ? 'E' : 'D')] = 6 * lado * k; }, 1.7);
        } else addCiclo((u, o) => { const k = Math.sin(Math.PI * u / .5); o.corpoY = -4 * k; o.peEY = -3 * k; o.eY = -4 * k; o.dY = -4 * k; }, .5);
      }
    }
    function fala(p, dt) {
      falaPeso += lim((falando ? 1 : 0) - falaPeso, -dt / .2, dt / .15);
      if (falaPeso <= 0) return;
      const t = relogio, f = falaPeso;
      p.cabY -= 1.8 * Math.abs(Math.sin(t * 6.3)) * f;
      p.cabRot += 1.8 * Math.sin(t * 3.7) * f;
      p.sobEy -= 1.4 * f; p.sobDy -= 1.4 * f;
      p.raboCurl += 5 * Math.sin(t * 6.3) * f;
    }
    /** Os tufos, o topete e o rabo vão atrasados em relação à cabeça e ao sobe e desce do corpo. */
    function arrasto(p, dt) {
      const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY - p.cabY;
      const vc = (giro - arr.cab) / dt, va = (altura - arr.alt) / dt;
      arr.cab = giro; arr.alt = altura;
      const f = Math.min(1, dt * 9);
      arr.vCab += (lim(vc, -160, 160) - arr.vCab) * f; arr.vAlt += (lim(va, -260, 260) - arr.vAlt) * f;
      p.tufoE += -arr.vCab * .09 - arr.vAlt * .07; p.tufoD += -arr.vCab * .09 + arr.vAlt * .07;
      p.topete += -arr.vCab * .2 - arr.vAlt * .05;
      p.raboCurl += arr.vAlt * .09; p.raboAng += -arr.vCab * .04;
      p.mochilaRot += lim(arr.vAlt * .012, -3, 3);
    }

    // ---------------------------------------------------------------- o laço
    function passo(agora) {
      raf = 0;
      if (destruida) return;
      if (!el.isConnected) {                                       // fora da tela: espera um pouco (pode estar sendo
        if (++fora < 40) setTimeout(acordar, 150);                 // montada); depois para (pose() ou falar() acordam)
        return;
      }
      fora = 0;
      raf = requestAnimationFrame(passo);
      quadros++;
      if (quadros % 30 === 0) visivel = alvoEl.offsetWidth > 0;
      if (!visivel) { ultimo = agora; return; }
      const ativo = falando || falaPeso > 0 || relogio - tPose < 1.2 || ciclos.length > 0 || relogio < toque.ate + .4;
      if (!ativo && (quadros & 1)) return;                         // parada, desenha a 30 quadros por segundo
      let dt = ultimo ? (agora - ultimo) / 1000 : 1 / 60;
      ultimo = agora;
      dt = lim(dt, .001, .05);
      if (PC.config && PC.config.rapido) dt *= 3;
      relogio += dt;
      // a fala troca o formato da boca várias vezes por segundo
      let al = alvo;
      if (rostoExtra) al = Object.assign(alvoRosto, alvo, rostoExtra);
      if (falando) {
        const v = PC.voz && PC.voz.bocaAgora ? PC.voz.bocaAgora() : null;
        if (v) bocaAtual = VISEMAS[v] || bocaAtual;
        else if (relogio >= proxBoca) {
          let b; do { b = BOCAS[Math.floor(Math.random() * BOCAS.length)]; } while (b === bocaAtual);
          bocaAtual = b; proxBoca = relogio + sorte(.085, .17);
        }
        al = Object.assign(alvoFala, al);
        al.bAbre = bocaAtual[0]; al.bLarg = bocaAtual[1]; al.bO = bocaAtual[2]; al.bSorriso = .6;
      }
      // molas
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (let j = 0; j < CHAVES.length; j++) {
        const k = CHAVES[j], m = MOLAS[k], w = m[0], z = m[1], a = al[k];
        let x = est[k], v = vel[k];
        for (let i = 0; i < n; i++) { v += (w * w * (a - x) - 2 * z * w * v) * h; x += v * h; }
        est[k] = x; vel[k] = v;
      }
      const p = Object.assign({}, est);
      rodarCiclos(p, dt);
      if (comVida) vida(p, dt);
      fala(p, dt);
      arrasto(p, dt);
      aplicar(quadro(p, relogio));
    }
    function acordar() { if (!raf && !destruida) { ultimo = 0; raf = requestAnimationFrame(passo); } }

    function pose(novo) {
      novo = POSES[novo] ? novo : 'normal';
      clearTimeout(momentoTimer);
      if (novo !== nome) {
        nome = novo; def = POSES[nome];
        Object.assign(alvo, P0, def.p);
        tPose = relogio;
        poeMaos();
        ciclos.forEach(c => { if (c.daPose) c.alvo = 0; });
        if (def.ciclo) addCiclo(def.ciclo, 0, true);
        if (def.entrada === 'pulinho') pular(14);
      }
      acordar();
    }
    let pulandoAte = 0;
    function pular(altura) {
      if (relogio < pulandoAte) return;                            // já está no ar: um pulo de cada vez
      pulandoAte = relogio + .6;
      const h = altura || 30;
      addCiclo((t, o) => {
        const u = lim((t - .12) / .36, 0, 1), k = Math.sin(Math.PI * u);
        o.pulo = h * 4 * u * (1 - u);
        o.corpoY = chaves(t, [[0, 0], [.12, 10], [.17, 0], [.47, 0], [.53, 9], [.72, 0]]);       // dobra as pernas antes e depois
        o.agacha = chaves(t, [[0, 0], [.12, .03], [.2, -.07], [.32, -.03], [.46, -.06], [.52, .05], [.62, -.02], [.72, 0]]);
        o.peEY = -8 * k; o.peDY = -8 * k; o.peEX = -3 * k; o.peDX = 3 * k;                        // encolhe os pés no ar
        if (est.eY > 262) { o.eY = -12 * k; o.eX = -6 * k; }
        if (est.dY > 262) { o.dY = -12 * k; o.dX = 6 * k; }
        o.raboCurl = -18 * k;
      }, .72);
      acordar();
    }
    /** `vezes` pulinhos seguidos de `altura`, um a cada `ms` (andar pulando: o pular() de cima é um pulo só, mais lento) */
    function saltitar(altura, ms, vezes) {
      const per = ms / 1000;
      addCiclo((t, o) => {
        const u = (t % per) / per, ar = lim((u - .14) / .72, 0, 1), k = Math.sin(Math.PI * ar);
        o.pulo = altura * 4 * ar * (1 - ar);
        o.corpoY = chaves(u, [[0, 0], [.1, 6], [.16, 0], [.84, 0], [.92, 5], [1, 0]]);   // dobra as pernas na saída e na chegada
        o.peEY = -7 * k; o.peDY = -7 * k; o.raboCurl = -14 * k;
      }, per * vezes);
      acordar();
    }
    if (def.ciclo) addCiclo(def.ciclo, 0, true);
    acordar();

    return {
      el,
      /** o <g> com tudo menos a sombra (sem transform próprio): para a cena virar a Pipoca sem virar a sombra do chão */
      semSombra: el.querySelector('[data-p="semSombra"]'),
      get poseAtual() { return nome; },
      pose,
      pular,
      saltitar,
      /** formatos de mão fixos por cima das poses: maos({ d: 'pincel', e: 'dedo' }); maos(null) volta aos da pose */
      maos(m) { maosFixas = {}; if (m && m.e) maosFixas.eMao = m.e; if (m && m.d) maosFixas.dMao = m.d; poeMaos(); },
      /** a mochila nas costas em toda pose: mochila('#B48CFF'), mochila(cor, { canudo: true }) (a pintura enrolada saindo
          de cima) ou mochila(null) (sem). Desenhada uma vez aqui; as poses só a levam junto com o tronco. */
      mochila(cor, o) {
        const tras = refs.mochila, frente = refs.alcas;
        if (!cor) { tras.setAttribute('display', 'none'); frente.setAttribute('display', 'none'); return; }
        const m = mochilaSvg(cor, !!(o && o.canudo));
        tras.innerHTML = m.tras; frente.innerHTML = m.frente;
        tras.setAttribute('display', 'inline'); frente.setAttribute('display', 'inline');
      },
      /** o avental de cozinheira por cima da barriga: avental(true) põe, avental(false) tira */
      avental(liga) {
        const frente = refs.alcas;
        if (liga) frente.innerHTML = AVENTAL;
        frente.setAttribute('display', liga ? 'inline' : 'none');
      },
      falar(liga) { falando = !!liga; if (falando) proxBoca = 0; acordar(); },
      /** Faz a pose `outra` por `ms` e volta para a que estava. */
      momento(outra, ms) {
        const antes = nome;
        pose(outra);
        momentoTimer = setTimeout(() => { if (nome === outra) pose(antes); }, ms || 1500);
      },
      /** Olha para uma direção (dx, dy de -1 a 1) por `ms`. */
      /** muda só o rosto (olhos, sobrancelhas, bochechas, sorriso, inclinação da cabeça) por cima da pose: rosto({...}) ou rosto(null) */
      rosto(r) { rostoExtra = r ? Object.assign({}, r) : null; acordar(); },
      olhar(dx, dy, ms) { toque.x = lim(dx, -1, 1); toque.y = lim(dy, -1, 1); toque.ate = relogio + (ms || 1200) / 1000; acordar(); },
      destruir() { destruida = true; clearTimeout(momentoTimer); if (raf) cancelAnimationFrame(raf); raf = 0; },
    };
  }

  // ======================================================================== a Pipoca DE COSTAS (pintando no cavalete)
  /* O mesmo boneco visto por trás, no mesmo espaço (300 × 360, chão em y = 343), com as mesmas medidas, cores e contorno:
     gorrinho escuro cobrindo a nuca toda (com a barra ondulada embaixo) e o topete em cima, os dois tufos, o corpo de pera
     todo marrom, os calcanhares e o rabo saindo do pé das costas. O braço da ESQUERDA da tela segura o pincel (a cena pinta
     do lado direito do cavalete, então a tela fica à esquerda dela); o outro fica solto e balança de leve.
     Como o da frente, é montado uma vez: cada quadro só troca atributos. Não tem molas: a cena manda na mão quadro a quadro
     (a ponta do pincel tem de cair exatamente no traço); a vida (respirar, o rabo, os tufos atrasados) vem por cima. */
  const OMBRO_E = [119, 229], OMBRO_D = [181, 229];
  const BRACO_MIN = 34, BRACO_MAX = 98;                             // o braço nem encolhe nem estica além disso (esticado
                                                                    // para cima, no alto da tela, chega a uns 98)
  const PASSO_MAX = 70;                                             // quanto ela anda de lado para alcançar a ponta da tela
  const NUCA = 'M60 50 H 240 V 174 C 232 171 226 179 216 177 C 204 174 196 183 184 180 C 172 177 162 184 150 181 ' +
    'C 138 184 128 177 116 180 C 104 183 96 174 84 177 C 74 179 68 171 60 174 Z';
  function costas(alvoEl) {
    const id = 'pcc' + (++uid);
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const dp = k => ` data-p="${k}"`;
    const membro = (k, cor, w) => `<path${dp(k + '1')} fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round"/>` +
      `<path${dp(k + '2')} fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
    const calcanhar = L => `<g${dp('pe' + L)}><ellipse cx="${L === 'E' ? 2 : -2}" cy="-3" rx="16" ry="11" fill="${C.pele}" ${cont}/>` +
      `<path d="M-7 -6 q 7 -4 14 0" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".35"/></g>`;
    const tufos = `<g${dp('tufoE')}>${tufo(TUFO_E)}<circle cx="58" cy="118" r="4.2" fill="${C.manteiga}"/></g>` +
      `<g${dp('tufoD')}>${tufo(TUFO_D)}<circle cx="242" cy="118" r="4.2" fill="${C.manteiga}"/></g>`;
    const TOPETE = 'M137 73 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 165 73';
    alvoEl.insertAdjacentHTML('beforeend',
      `<svg viewBox="0 0 250 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:0">` +
      `<defs><clipPath id="${id}n"><path d="${CABECA}"/></clipPath></defs>` +
      `<g transform="${ESCALA}"><g${dp('passo')}>` +                // (passo: ela anda de lado, com a sombra)
      `<ellipse${dp('sombra')} cx="150" cy="343" rx="92" ry="9.5" fill="rgba(58,42,90,.18)"/>` +
      `<g${dp('semSombra')}><g${dp('tudo')}>` +
      membro('pnE', C.pelo, 21) + membro('pnD', C.pelo, 21) + calcanhar('E') + calcanhar('D') +
      `<g${dp('corpo')}><path d="M150 206 C 180 206 198 236 198 270 C 198 302 180 318 150 318 C 120 318 102 302 102 270 C 102 236 120 206 150 206 Z" fill="${C.pelo}" ${cont}/>` +
      `<ellipse cx="168" cy="262" rx="9" ry="18" fill="#fff" opacity=".16"/></g>` +
      // o rabo sai do pé das costas e sobe enrolado do lado direito (o do desenho da frente, espelhado: ela virou)
      `<g transform="translate(300 0) scale(-1 1)"><g${dp('raboG')}>` + membro('rabo', C.pelo, 17) +
      `<path${dp('rabo3')} fill="none" stroke="${C.escuro}" stroke-width="17" stroke-dasharray="10 18" stroke-dashoffset="-22"/></g></g>` +
      `<g${dp('cab')}>` + tufos +
      `<path d="${CABECA}" fill="${C.pelo}"/>` +
      `<path d="${NUCA}" fill="${C.escuro}" clip-path="url(#${id}n)"/>` +
      `<ellipse cx="181" cy="92" rx="22" ry="8" fill="#fff" opacity=".16" transform="rotate(24 181 92)"/>` +
      `<path d="${CABECA}" fill="none" ${cont}/>` +
      `<g${dp('topete')}><path d="${TOPETE} Z" fill="${C.escuro}"/><path d="${TOPETE}" fill="none" ${cont}/></g>` +
      `</g></g>` +
      // braços por cima: o solto (direita da tela) e o do pincel (o punho por cima do cabo)
      membro('dB', C.pelo, 17) + `<g${dp('dM')}>${maoSvg('mao')}</g>` +
      `<g${dp('pincel')}><g transform="translate(${-PEGA[0]} ${-PEGA[1]})">${pincelSvg()}` +
      `<path${dp('tinta')} d="${CERDAS}" fill="${C.pelo}" opacity="0" stroke="${T}" stroke-width="3" stroke-linejoin="round"/></g></g>` +
      membro('eB', C.pelo, 17) + `<g${dp('eM')}>${maoSvg('punho')}</g>` +
      `</g></g></g></svg>`);
    const el = alvoEl.lastElementChild, refs = {}, cache = {};
    el.querySelectorAll('[data-p]').forEach(e => { refs[e.dataset.p] = e; });
    const st = { pulo: 0, inclina: 0, ponta: 0, abaixa: 0, bx: 0, passo: 0, hx: 88, hy: 206, ang: -100 };
    const pe = { fase: 0, ultimo: 0 };                               // os pés que levantam enquanto ela anda de lado
    const arr = { cab: 0, vCab: 0 };
    let relogio = 0, ultimo = 0, raf = 0, destruida = false, visivel = true;

    function aplicar(q) {
      for (const k in q) {
        const v = q[k];
        if (cache[k] === v) continue;
        cache[k] = v;
        const i = k.lastIndexOf('.'), e = refs[k.slice(0, i)];
        if (e) e.setAttribute(k.slice(i + 1), v);
      }
    }
    // Os pés ficam no chão: o tronco (com a cabeça, o rabo e os ombros) inclina em volta do quadril, desliza para o lado
    // do pincel (bx), sobe na ponta dos pés e desce ao abaixar; as pernas ligam o quadril aos pés. Só o pulo leva tudo.
    function noCorpo(x, y) {
      const g = girar(x, y, 150, 302, st.inclina);
      return [g[0] + st.bx, g[1] - 14 * st.ponta + 9 * st.abaixa];
    }
    function quadro(t, dt) {
      const q = {}, r = Math.sin(t * 1.9), inc = st.inclina, c0 = noCorpo(150, 302), dx = c0[0] - 150, dy = c0[1] - 302;
      q['tudo.transform'] = `translate(0 ${n1(-st.pulo)})`;
      const alt = lim(st.pulo / 120, 0, .75);
      q['sombra.rx'] = n1(92 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
      // andando de lado (passo), um pé de cada vez sai do chão; na ponta dos pés, os calcanhares sobem
      q['passo.transform'] = `translate(${n1(st.passo)} 0)`;
      const andou = Math.abs(st.passo - pe.ultimo); pe.ultimo = st.passo;
      pe.fase += andou * .16;
      const ergue = andou > .05 ? 1 : 0, sE = 8 * ergue * Math.max(0, Math.sin(pe.fase)), sD = 8 * ergue * Math.max(0, -Math.sin(pe.fase));
      perna(q, 'E', noCorpo(132, 300), 119, 335 - 10 * st.ponta - sE);
      perna(q, 'D', noCorpo(168, 300), 181, 335 - 10 * st.ponta - sD);
      q['corpo.transform'] = `translate(${n1(dx)} ${n1(dy)}) rotate(${n2(inc)} 150 302) translate(150 318) scale(${n3(1 - .006 * r)} ${n3(1 + .013 * r)}) translate(-150 -318)`;
      const rb = rabo(4 * Math.sin(t * 1.1), 9 * Math.sin(t * 1.05 + .7), 5, t * 2.3);
      q['rabo1.d'] = rb; q['rabo2.d'] = rb; q['rabo3.d'] = rb;
      q['raboG.transform'] = `translate(${n1(-dx)} ${n1(dy)}) rotate(${n2(-inc)} 150 302)`;                // (o rabo está espelhado)
      // a cabeça inclina seguindo a ponta do pincel
      const ponta = pontaDoPincel(), cab = lim((ponta[0] - st.passo - 150) * .07, -9, 9) + 1.2 * Math.sin(t * .83 + 1) + inc * .6;
      const pesc = noCorpo(150, 198 - 1.5 * r);
      q['cab.transform'] = `translate(${n1(pesc[0] - 150)} ${n1(pesc[1] - 198 + DESCE)}) rotate(${n2(cab)} 150 194)`;
      // os tufos e o topete vão atrasados em relação à cabeça (como no desenho da frente)
      const vc = (cab - arr.cab) / dt; arr.cab = cab;
      arr.vCab += (lim(vc, -160, 160) - arr.vCab) * Math.min(1, dt * 9);
      q['tufoE.transform'] = `rotate(${n2(1.3 * r - arr.vCab * .09)} 94 138)`;
      q['tufoD.transform'] = `rotate(${n2(-1.3 * r - arr.vCab * .09)} 206 138)`;
      q['topete.transform'] = `rotate(${n2(-arr.vCab * .2)} 150 72)`;
      // os braços (fora do grupo que pula): os ombros vão com o tronco; a mão do pincel vai aonde a cena manda, a outra
      // balança solta
      const sobe = (p) => [p[0], p[1] - st.pulo];
      const oE = sobe(noCorpo(OMBRO_E[0], OMBRO_E[1] - 1.2 * r)), oD = sobe(noCorpo(OMBRO_D[0], OMBRO_D[1] - 1.2 * r));
      const solta = sobe(noCorpo(201 + 3 * Math.sin(t * 1.3), 282 - .8 * r + 2 * Math.sin(t * 1.3 + 1)));
      braco(q, 'd', oD, solta[0], solta[1], 14, 0);
      braco(q, 'e', oE, st.hx, st.hy, 16, 0);
      q['pincel.transform'] = `translate(${n1(st.hx)} ${n1(st.hy)}) rotate(${n1(st.ang - PINCEL_ANG)})`;
      return q;
    }
    function pontaDoPincel() { const a = st.ang * RAD; return [st.passo + st.hx + PINCEL_COMP * Math.cos(a), st.hy + PINCEL_COMP * Math.sin(a)]; }
    function passo(agora) {
      raf = 0;
      if (destruida || !el.isConnected) return;
      raf = requestAnimationFrame(passo);
      if (!visivel) { ultimo = agora; return; }
      let dt = ultimo ? (agora - ultimo) / 1000 : 1 / 60;
      ultimo = agora;
      dt = lim(dt, .001, .05);
      if (PC.config && PC.config.rapido) dt *= 3;
      relogio += dt;
      aplicar(quadro(relogio, dt));
    }
    function acordar() { if (!raf && !destruida) { ultimo = 0; raf = requestAnimationFrame(passo); } }
    aplicar(quadro(0, 1 / 60));
    acordar();

    /** Leva a PONTA do pincel até (x, y). O pincel aponta para `dica` (graus; -90 = para cima) se o braço alcança;
        senão gira o mínimo para o braço não esticar nem encolher demais. O corpo ajuda: na ponta dos pés para os traços
        altos, abaixa para a bandeja, inclina e desliza para o lado do cavalete. */
    function pincelEm(x, y, dica) {
      // o corpo: na ponta dos pés para o alto, abaixa para a bandeja, inclina e desliza para o lado do cavalete
      st.ponta = lim((150 - y) / 50, 0, 1);
      st.abaixa = lim((y - 196) / 24, 0, 1);
      const longe = lim((70 - x) / 70, 0, 1);
      st.inclina = -14 * longe; st.bx = -18 * longe;
      const o = noCorpo(OMBRO_E[0], OMBRO_E[1]); o[1] -= st.pulo;
      // o ângulo mais perto da dica com o braço entre BRACO_MIN e BRACO_MAX (devolve quanto faltou), com ela andada p
      const melhor = p => {
        const tx = x - p;
        const fora = a => { const r = a * RAD, d = Math.hypot(tx - PINCEL_COMP * Math.cos(r) - o[0], y - PINCEL_COMP * Math.sin(r) - o[1]); return d > BRACO_MAX ? d - BRACO_MAX : d < BRACO_MIN ? BRACO_MIN - d : 0; };
        let ang = dica, pior = fora(dica);
        for (let d = 1; d <= 70 && pior > 0; d++) {
          for (const a of [dica - d, dica + d]) { const f = fora(a); if (f < pior) { pior = f; ang = a; } }
        }
        return { ang, pior };
      };
      // a ponta da tela longe demais: ela anda de lado só o bastante (o menor passo, achado ao meio: é a conta de cada
      // quadro, e no celular fraco uma busca passo a passo pesa)
      let p = 0, m = melhor(0);
      if (m.pior > 0) {
        let perto = 0, longe = -PASSO_MAX, ml = melhor(longe);
        if (ml.pior > 0) { p = longe; m = ml; } else {
          for (let i = 0; i < 6; i++) { const meio = (perto + longe) / 2, mm = melhor(meio); if (mm.pior > 0) perto = meio; else { longe = meio; ml = mm; } }
          p = longe; m = ml;
        }
      }
      st.passo = p;
      const r = m.ang * RAD;
      st.ang = m.ang; st.hx = x - p - PINCEL_COMP * Math.cos(r); st.hy = y - PINCEL_COMP * Math.sin(r);
      return m.pior;
    }
    return {
      el,
      semSombra: refs.semSombra,
      /** a mão do pincel em (x, y) do desenho, com a ponta do pincel na direção ang (graus; -90 = para cima) */
      mao(x, y, ang) { st.passo = 0; st.hx = x; st.hy = y; if (ang != null) st.ang = ang; },
      pincelEm,
      pontaDoPincel,
      /** pulo (para cima, tudo), inclina (graus: o tronco em volta do quadril), ponta (0 a 1: na ponta dos pés), abaixa (0 a 1) */
      corpo(c) { ['pulo', 'inclina', 'ponta', 'abaixa'].forEach(k => { if (c && c[k] != null) st[k] = c[k]; }); },
      /** a ponta do pincel fica da cor (molhou) ou a tinta some de leve (null: pintou tudo) */
      tinta(cor) {
        const t = refs.tinta;
        t.getAnimations().forEach(a => a.cancel());
        if (cor) { t.setAttribute('fill', cor); t.setAttribute('opacity', '1'); return; }
        t.setAttribute('opacity', '0');
        if (t.animate) t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
      },
      /** aparece (true) ou some (false); escondida, não gasta quadros */
      mostrar(v) { visivel = !!v; el.style.visibility = v ? '' : 'hidden'; if (v) { ultimo = 0; aplicar(quadro(relogio, 1 / 60)); } },
      destruir() { destruida = true; if (raf) cancelAnimationFrame(raf); raf = 0; el.remove(); },
    };
  }

  // ======================================================================== a Pipoca DE PERFIL (escorregador e viradas)
  /* O mesmo boneco visto de lado, olhando para a DIREITA, no mesmo espaço (300 × 360, chão em y = 343), com as mesmas
     medidas, cores e contorno: a cabeça redonda (do mesmo tamanho da de frente) com o focinho claro saindo na frente e o
     narizinho na ponta; um olho só, o de perto (o mesmo olho da frente, com cílios e brilho); a boca de lado; o gorrinho
     escuro cobrindo o alto e a nuca, com o topete; o tufo de longe aparecendo atrás da cabeça e o de perto cobrindo a
     orelha. O corpo é a mesma pera, com a barriga clara só na metade da frente; o braço e a perna de longe ficam atrás do
     corpo, os de perto na frente. O rabo de anéis sai de trás.
     Como o de frente: as poses são listas de números que o boneco persegue com molas (montado uma vez, cada quadro só
     troca atributos), com a vida por cima (respira, pisca, o rabo ondula, os tufos e o topete vão atrasados). */
  const PERFIL_P0 = {
    pulo: 0, agacha: 0, inclina: 0,                     // o corpo inteiro (como no de frente)
    corpoY: 0, troncoRot: 0, resp: 0, cabRot: 0, cabY: 0, // o tronco desce (sentada) e inclina em volta do quadril
    olharX: 0, olharY: 0, pal: 0, feliz: 0, bAbre: 0, corar: .6,
    // as mãos de perto (p) e de longe (l): onde ficam (presas ao tronco: vão junto quando ele inclina) e quanto o
    // cotovelo dobra (positivo = para trás)
    pmX: 163, pmY: 285, pmCurva: 12, pmGira: 0, lmX: 139, lmY: 283, lmCurva: 12,
    // os tornozelos de perto e de longe, e o giro dos pés (negativo = a ponta sobe)
    ppX: 160, ppY: 327, lpX: 143, lpY: 326, peRot: 0,
    raboAng: 0, raboCurl: 0, raboOnda: 0, raboFase: 0, tufoP: 0, tufoL: 0, topete: 0,
  };
  const PERFIL_CHAVES = Object.keys(PERFIL_P0);
  /* Poses de perfil. mao / maoL: formato da mão de perto e da de longe. A sentada tem o bumbum no mesmo lugar da sentada
     de frente (a base do corpo em y = 330), para a virada não pular. */
  const PERFIL_POSES = {
    pe: {},
    sentada: { p: { corpoY: 12, ppX: 192, ppY: 308, lpX: 181, lpY: 306, peRot: -72, pmX: 180, pmY: 299, pmCurva: 8, lmX: 166, lmY: 297, lmCurva: 8, raboAng: 8 } },
    // sentada, inclinada para trás, os braços para cima e a boca aberta (escorregando)
    // (os braços sobem por trás do tufo, longe do olho e do focinho)
    uiii: { p: { corpoY: 12, troncoRot: -16, ppX: 196, ppY: 306, lpX: 185, lpY: 304, peRot: -66, pmX: 168, pmY: 96, pmCurva: -10, lmX: 138, lmY: 92, lmCurva: -10,
      feliz: 1, bAbre: 1, corar: 1, raboAng: 10 }, mao: 'aberta', maoL: 'aberta' },
    // o "uiii" na parte íngreme da rampa: bem mais para trás (o desenho todo vai inclinado com a rampa; o tronco volta
    // para perto do em pé, como quem escorrega de verdade)
    uiiiTras: { p: { corpoY: 12, troncoRot: -34, cabRot: -8, ppX: 198, ppY: 304, lpX: 187, lpY: 302, peRot: -60, pmX: 150, pmY: 100, pmCurva: -10, lmX: 120, lmY: 98, lmCurva: -10,
      feliz: 1, bAbre: 1.1, corar: 1, raboAng: 14 }, mao: 'aberta', maoL: 'aberta' },
    // no ar: as pernas encolhidas e os braços abertos para equilibrar
    salta: { p: { corpoY: -2, ppX: 178, ppY: 313, lpX: 165, lpY: 315, peRot: -26, pmX: 200, pmY: 214, pmCurva: 10, lmX: 106, lmY: 210, lmCurva: -10,
      feliz: 1, bAbre: .75, corar: .9 }, mao: 'aberta', maoL: 'aberta' },
    // em pé segurando o pincel do cavalete na frente do peito, com a ponta para cima (a virada da cena de pintar)
    // (a mão gira para a ponta ficar para cima e um pouco para a frente, como o pincel de costas)
    pincel: { p: { pmX: 186, pmY: 206, pmCurva: 14, pmGira: 26, olharY: -1.5 }, mao: 'pincel' },
  };
  const PERFIL_MAOS = ['mao', 'aberta', 'pincel'];
  const CAB_P = 'translate(4 0)';                          // a cabeça de lado fica 4 para a frente (o focinho pesa)
  const TUFO_PERTO = TUFO_E.map(([x, y, r]) => [x + 56, y + 6, r]);   // cobre a orelha, no meio de trás da cabeça
  const TUFO_LONGE = TUFO_E.map(([x, y, r]) => [x + 34, y - 36, r]);  // atrás da cabeça: só a ponta de cima aparece
  // o gorrinho: o alto da cabeça e a nuca, com a barra ondulada da testa até a nuca (recortado pela cabeça)
  const GORRO_P = 'M40 30 H 260 V 100 C 250 103 242 94 232 100 C 222 106 214 96 204 102 C 194 108 186 98 176 104 ' +
    'C 166 110 156 104 148 114 C 140 124 138 136 130 146 C 122 156 120 166 110 174 C 100 182 92 178 82 188 L 40 200 Z';

  function perfil(alvoEl) {
    const id = 'pcl' + (++uid);
    const cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const dp = k => ` data-p="${k}"`;
    const membro = (k, cor, w) => `<path${dp(k + '1')} fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round"/>` +
      `<path${dp(k + '2')} fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
    const pe = L => `<g${dp('pe' + L)}><ellipse cx="10" cy="8" rx="23" ry="11.5" fill="${C.pele}" ${cont}/>` +
      `<path d="M23 2 v 5.4 M15 4 v 5.4" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/></g>`;
    const mao = (L, tipos) => `<g${dp(L + 'M')}>` + tipos.map(tp => `<g${dp(L + 'M_' + tp)} display="${tp === 'mao' ? 'inline' : 'none'}">${maoSvg(tp)}</g>`).join('') + `</g>`;
    const CORPO = 'M150 206 C 180 206 198 236 198 270 C 198 302 180 318 150 318 C 120 318 102 302 102 270 C 102 236 120 206 150 206 Z';
    const TOPETE = 'M137 73 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 165 73';
    const FOCINHO = '<ellipse cx="206" cy="165" rx="27" ry="21"/>';
    const olhoP = `<g${dp('olho')}><path d="M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2" fill="none" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<g${dp('olIn')} clip-path="url(#${id}o)"><ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/>` +
      `<ellipse${dp('pupila')} cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/><circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/>` +
      `<rect${dp('pal')} x="-16" y="-17.5" width="32" height="0" fill="${C.creme}"/><path${dp('palL')} fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/></g></g>` +
      `<path${dp('fec')} d="M-13 3.5 Q 0 -12 13 3.5" transform="translate(190 141)" fill="none" stroke="${T}" stroke-width="6.2" stroke-linecap="round" opacity="0"/>` +
      `<path${dp('arco')} d="M177 146 Q 190 128 203 146" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" opacity="0"/>`;
    alvoEl.insertAdjacentHTML('beforeend',
      `<svg viewBox="0 0 250 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;left:0;top:0">` +
      `<defs><clipPath id="${id}c"><path d="${CABECA}" transform="${CAB_P}"/></clipPath><clipPath id="${id}o"><ellipse rx="13.6" ry="15.6"/></clipPath>` +
      `<clipPath id="${id}b"><path d="${CORPO}"/></clipPath></defs>` +
      `<g transform="${ESCALA}">` +
      `<ellipse${dp('sombra')} cx="150" cy="343" rx="92" ry="9.5" fill="rgba(58,42,90,.18)"/>` +
      `<g${dp('semSombra')}><g${dp('espelho')}><g${dp('tudo')}>` +
      // o rabo sai de trás (a base fica escondida atrás do corpo)
      `<g${dp('raboG')}>` + membro('rabo', C.pelo, 17) +
      `<path${dp('rabo3')} fill="none" stroke="${C.escuro}" stroke-width="17" stroke-dasharray="10 18" stroke-dashoffset="-22"/></g>` +
      // o braço e a perna de longe, atrás do corpo
      membro('lB', C.pelo, 17) + mao('l', ['mao', 'aberta']) +
      membro('lpn', C.pelo, 21) + pe('L') +
      // o corpo de pera, com a barriga clara só na metade da frente
      `<g${dp('corpo')}><path d="${CORPO}" fill="${C.pelo}" ${cont}/>` +
      `<path d="M160 246 q 4 -5 9 -1 q 4 -5 9 1 q 5 -2 8 4 C 197 258 202 272 202 284 C 202 304 188 316 168 316 C 160 306 157 290 157 272 C 157 260 157 252 160 246 Z" fill="${C.creme}" clip-path="url(#${id}b)"/>` +
      `<path d="${CORPO}" fill="none" ${cont}/><ellipse cx="128" cy="262" rx="8" ry="16" fill="#fff" opacity=".16"/></g>` +
      // a perna de perto, na frente do corpo
      membro('ppn', C.pelo, 21) + pe('P') +
      // a cabeça
      `<g${dp('cab')}>` +
      `<g${dp('tufoL')}>${tufo(TUFO_LONGE)}</g>` +
      `<g transform="${CAB_P}">` +
      // a cabeça e o focinho viram uma forma só (o contorno só por fora)
      `<path d="${CABECA}" fill="${C.pelo}" ${cont}/><g fill="${C.creme}" ${cont}>${FOCINHO}</g><path d="${CABECA}" fill="${C.pelo}"/>` +
      `<path d="${GORRO_P}" fill="${C.escuro}" clip-path="url(#${id}c)"/>` +
      `<ellipse cx="150" cy="82" rx="20" ry="6.5" fill="#fff" opacity=".16" transform="rotate(-10 150 82)"/>` +
      `<g fill="${C.creme}">${FOCINHO}<circle cx="186" cy="141" r="27"/></g>` +
      `<g${dp('topete')}><path d="${TOPETE} Z" fill="${C.escuro}"/><path d="${TOPETE}" fill="none" ${cont}/></g>` +
      `<ellipse${dp('cora')} cx="196" cy="172" rx="9.5" ry="6" fill="${C.bochecha}"/>` +
      `</g>` +
      // o olho, o nariz e a boca (no lugar da cabeça já deslocada)
      `<g transform="${CAB_P}">${olhoP}` +
      `<path d="M223 150 Q 231 148 234 155 Q 232 162 225 161 Q 220 156 223 150 Z" fill="${C.escuro}"/>` +
      `<path${dp('boca')} fill="${C.boca}"/><ellipse${dp('lingua')} cx="219" fill="${C.lingua}"/>` +
      `<path${dp('bocaT')} fill="none" stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>` +
      // o tufo de perto cobre a orelha
      `<g${dp('tufoP')}>${tufo(TUFO_PERTO)}<circle cx="114" cy="124" r="4.2" fill="${C.manteiga}"/><circle cx="126" cy="158" r="4.2" fill="${C.manteiga}"/>` +
      `<path d="M108 142 q 7 -9 16 -5" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/></g>` +
      `</g>` +
      // o braço de perto, por cima de tudo (as mãos levantadas passam na frente da cabeça)
      membro('pB', C.pelo, 17) + mao('p', PERFIL_MAOS) +
      `</g></g></g></g></svg>`);
    const el = alvoEl.lastElementChild, refs = {}, cache = {};
    el.querySelectorAll('[data-p]').forEach(e => { refs[e.dataset.p] = e; });
    const acaso = () => PC.util.acaso();
    let nome = 'pe', def = PERFIL_POSES.pe;
    const est = Object.assign({}, PERFIL_P0), vel = {}, alvo = Object.assign({}, PERFIL_P0);
    PERFIL_CHAVES.forEach(k => { vel[k] = 0; });
    const extra = { pulo: 0, inclina: 0, agacha: 0 };                // o que a cena manda por corpo()
    const maos = { p: 'mao', l: 'mao' };
    const arr = { cab: 0, alt: 0, vCab: 0, vAlt: 0 };
    let relogio = 0, ultimo = 0, raf = 0, destruida = false, visivel = true, dir = 1;
    let proxPisca = 1 + 2 * acaso(), piscaT = -1;

    function aplicar(q) {
      for (const k in q) {
        const v = q[k];
        if (cache[k] === v) continue;
        cache[k] = v;
        const i = k.lastIndexOf('.'), e = refs[k.slice(0, i)];
        if (e) e.setAttribute(k.slice(i + 1), v);
      }
    }
    function trocarMao(L, tipo) {
      if (maos[L] === tipo) return;
      refs[L + 'M_' + maos[L]].setAttribute('display', 'none');
      refs[L + 'M_' + tipo].setAttribute('display', 'inline');
      maos[L] = tipo;
    }
    /** o braço do ombro à mão; o cotovelo dobra para o lado de `curva` e a mão aponta na direção do antebraço */
    function bracoP(q, L, o, h, curva, giro) {
      const dx = h[0] - o[0], dy = h[1] - o[1], comp = Math.hypot(dx, dy) || 1;
      const cx = (o[0] + h[0]) / 2 - dy / comp * curva, cy = (o[1] + h[1]) / 2 + dx / comp * curva;
      const d = `M${n1(o[0])} ${n1(o[1])} Q ${n1(cx)} ${n1(cy)} ${n1(h[0])} ${n1(h[1])}`;
      q[L + 'B1.d'] = d; q[L + 'B2.d'] = d;
      q[L + 'M.transform'] = `translate(${n1(h[0])} ${n1(h[1])}) rotate(${n1(Math.atan2(h[1] - cy, h[0] - cx) / RAD + giro)})`;
    }
    /** a perna do quadril ao tornozelo; quando encurta, o joelho dobra para a frente (ou para cima, sentada) */
    function pernaP(q, L, quadril, tx, ty, rot) {
      const dx = tx - quadril[0], dy = ty - quadril[1], comp = Math.hypot(dx, dy) || 1;
      const dobra = lim((29 - comp) * 1.25, 0, 22) + 2;
      const d = `M${n1(quadril[0])} ${n1(quadril[1])} Q ${n1((quadril[0] + tx) / 2 + dy / comp * dobra)} ${n1((quadril[1] + ty) / 2 - dx / comp * dobra)} ${n1(tx)} ${n1(ty)}`;
      q[L + 'pn1.d'] = d; q[L + 'pn2.d'] = d;
      q['pe' + (L === 'p' ? 'P' : 'L') + '.transform'] = `translate(${n1(tx)} ${n1(ty)}) rotate(${n1(rot)})`;
    }
    function quadro(p, t) {
      const q = {};
      q['tudo.transform'] = `translate(0 ${n1(-p.pulo)}) rotate(${n2(p.inclina)} 150 343) translate(150 343) ` +
        `scale(${n3(1 + p.agacha * .55)} ${n3(1 - p.agacha)}) translate(-150 -343)`;
      const alt = lim(p.pulo / 120, 0, .75);
      q['sombra.rx'] = n1(92 * (1 - alt * .55)); q['sombra.opacity'] = n2(1 - alt * .8);
      const tr = p.troncoRot, r = p.resp;
      const noCorpo = (x, y) => { const g = girar(x, y, 150, 302, tr); return [g[0], g[1] + p.corpoY]; };
      q['corpo.transform'] = `translate(0 ${n1(p.corpoY)}) rotate(${n2(tr)} 150 302) translate(150 318) scale(${n3(1 - .006 * r)} ${n3(1 + .013 * r)}) translate(-150 -318)`;
      q['raboG.transform'] = `translate(-12 ${n1(p.corpoY)})`;
      const rb = rabo(p.raboAng, p.raboCurl, p.raboOnda, p.raboFase);
      q['rabo1.d'] = rb; q['rabo2.d'] = rb; q['rabo3.d'] = rb;
      pernaP(q, 'l', noCorpo(144, 300), p.lpX, p.lpY, p.peRot);
      pernaP(q, 'p', noCorpo(156, 300), p.ppX, p.ppY, p.peRot);
      const pesc = noCorpo(150, 198 - 1.5 * r);
      q['cab.transform'] = `translate(${n1(pesc[0] - 150)} ${n1(pesc[1] - 198 + DESCE + p.cabY)}) rotate(${n2(p.cabRot + tr * .4)} 150 194)`;
      q['tufoP.transform'] = `rotate(${n2(p.tufoP)} 150 138)`;
      q['tufoL.transform'] = `rotate(${n2(p.tufoL)} 136 112)`;
      q['topete.transform'] = `rotate(${n2(p.topete)} 150 72)`;
      // as mãos vão com o tronco (inclinada para trás, os braços levantados vão junto)
      bracoP(q, 'l', noCorpo(144, 232 - 1.2 * r), noCorpo(p.lmX, p.lmY), p.lmCurva, 0);
      bracoP(q, 'p', noCorpo(156, 232 - 1.2 * r), noCorpo(p.pmX, p.pmY), p.pmCurva, p.pmGira);
      // o olho (aberto ou os arquinhos felizes, nunca os dois) e as pálpebras
      const fz = lim(p.feliz, 0, 1), lid = lim(p.pal, 0, 1);
      q['olho.transform'] = `translate(${n1(190 + lim(p.olharX, -3, 3) * .3)} ${n1(141 + lim(p.olharY, -5, 5) * .3)}) scale(1 ${n3(1 - .7 * fz)})`;
      q['olho.opacity'] = fz < .5 ? '1' : '0';
      q['arco.opacity'] = fz < .5 ? '0' : '1';
      q['pupila.transform'] = `translate(${n1(2.5 + lim(p.olharX, -3, 3))} ${n1(lim(p.olharY, -4, 4))})`;
      const h = lid * 34.5;
      q['pal.height'] = n1(h);
      q['palL.d'] = `M-16 ${n1(-17.5 + h)} Q 0 ${n1(-14.5 + h)} 16 ${n1(-17.5 + h)}`;
      q['palL.opacity'] = lid > .03 && lid < .96 ? '1' : '0';
      q['olIn.opacity'] = lid < .96 ? '1' : '0';
      q['fec.opacity'] = fz < .5 ? n2(lim((lid - .78) / .2, 0, 1)) : '0';
      // a boca de lado: do canto (205, 171) até a frente do focinho; aberta, o lábio de baixo desce
      const a = lim(p.bAbre, 0, 1.2);
      const bd = `M230 167 Q 218 ${n1(174 - 2 * a)} 204 170 Q 214 ${n1(176 + 26 * a)} 229 ${n1(167 + 9 * a)} Z`;
      q['boca.d'] = bd; q['bocaT.d'] = bd;
      q['lingua.cy'] = n1(172 + 14 * a); q['lingua.rx'] = n1(4 + 5 * a); q['lingua.ry'] = n1(Math.max(.1, 6 * a - 1.5));
      q['lingua.opacity'] = n2(lim((a - .25) / .3, 0, 1));
      q['cora.opacity'] = n2(lim(p.corar, 0, 1));
      return q;
    }

    // molas: o corpo e as mãos com a mesma mola do de frente; o rosto mais rápido
    const molaDe = k => (/^(pal|feliz|bAbre|corar|olhar)/.test(k) ? [24, .9] : /^(rabo|tufo|topete|resp)/.test(k) ? [10, .55] : /^(pulo|agacha)$/.test(k) ? [18, .7] : [15, .62]);
    const MOLA = {};
    PERFIL_CHAVES.forEach(k => { MOLA[k] = molaDe(k); });
    function vida(p, dt) {
      const t = relogio, b = Math.sin(t * 1.9);
      p.resp += b;
      p.raboOnda += 5; p.raboFase += t * 2.3;
      p.raboAng += 4 * Math.sin(t * 1.1); p.raboCurl += 9 * Math.sin(t * 1.05 + .7);
      p.tufoP += 1.3 * b; p.tufoL -= 1.3 * b;
      p.cabRot += 1.2 * Math.sin(t * .83 + 1);
      if (piscaT < 0 && t >= proxPisca) piscaT = t;
      if (piscaT >= 0) {
        const u = (t - piscaT) / .17;
        if (u >= 1) { piscaT = -1; proxPisca = t + 2.2 + 3.4 * acaso(); }
        else p.pal = Math.max(p.pal, u < .4 ? u / .4 : 1 - (u - .4) / .6);
      }
      // os tufos, o topete e o rabo atrasados em relação à cabeça e ao sobe e desce do corpo
      const giro = p.cabRot + p.inclina + p.troncoRot * .4, altura = p.pulo - p.corpoY;
      const vc = (giro - arr.cab) / dt, va = (altura - arr.alt) / dt;
      arr.cab = giro; arr.alt = altura;
      const f = Math.min(1, dt * 9);
      arr.vCab += (lim(vc, -160, 160) - arr.vCab) * f; arr.vAlt += (lim(va, -260, 260) - arr.vAlt) * f;
      p.tufoP += -arr.vCab * .09 - arr.vAlt * .07; p.tufoL += -arr.vCab * .09 + arr.vAlt * .07;
      p.topete += -arr.vCab * .2 - arr.vAlt * .05;
      p.raboCurl += arr.vAlt * .09; p.raboAng += -arr.vCab * .04;
    }
    function passo(agora) {
      raf = 0;
      if (destruida || !visivel || !el.isConnected) return;
      raf = requestAnimationFrame(passo);
      let dt = ultimo ? (agora - ultimo) / 1000 : 1 / 60;
      ultimo = agora;
      dt = lim(dt, .001, .05);
      if (PC.config && PC.config.rapido) dt *= 3;
      relogio += dt;
      const nn = Math.max(1, Math.ceil(dt * 120)), hh = dt / nn;
      for (let j = 0; j < PERFIL_CHAVES.length; j++) {
        const k = PERFIL_CHAVES[j], [w, z] = MOLA[k], a = alvo[k] + (extra[k] || 0);
        let x = est[k], v = vel[k];
        for (let i = 0; i < nn; i++) { v += (w * w * (a - x) - 2 * z * w * v) * hh; x += v * hh; }
        est[k] = x; vel[k] = v;
      }
      desenhar(dt);
    }
    function desenhar(dt) { const p = Object.assign({}, est); vida(p, dt); aplicar(quadro(p, relogio)); }
    function acordar() { if (!raf && !destruida && visivel) { ultimo = 0; raf = requestAnimationFrame(passo); } }
    function pose(novo, ja) {
      nome = PERFIL_POSES[novo] ? novo : 'pe'; def = PERFIL_POSES[nome];
      Object.assign(alvo, PERFIL_P0, def.p);
      trocarMao('p', def.mao || 'mao'); trocarMao('l', def.maoL || 'mao');
      // ja: aparece direto na pose (uma virada: o desenho novo já entra no lugar); um objeto diz de onde alguns números
      // começam (a mão do pincel entra de onde estava no outro desenho e vai com a mola até a pose)
      if (ja) PERFIL_CHAVES.forEach(k => { est[k] = (typeof ja === 'object' && ja[k] != null ? ja[k] : alvo[k]) + (extra[k] || 0); vel[k] = 0; });
      acordar();
    }
    pose('pe', true);
    aplicar(quadro(est, 0));

    return {
      el,
      semSombra: refs.semSombra,
      get poseAtual() { return nome; },
      /** pe, sentada, uiii, uiiiTras, salta ou pincel; ja = sem mola (entra direto na pose; { pmX: ... } = começando desses números) */
      pose,
      /** pulo (para cima, tudo), inclina (graus, em volta do meio dos pés), agacha (amassa > 0): somam à pose, com mola */
      corpo(c) { ['pulo', 'inclina', 'agacha'].forEach(k => { if (c && c[k] != null) extra[k] = c[k]; }); acordar(); },
      /** 1 = olha para a direita, -1 = para a esquerda (o desenho espelha em volta do meio dos pés; a sombra não muda) */
      virar(d) { dir = d < 0 ? -1 : 1; refs.espelho.setAttribute('transform', dir < 0 ? 'translate(300 0) scale(-1 1)' : ''); },
      get dir() { return dir; },
      /** aparece (true) ou some (false); escondida, não gasta quadros */
      // (aparecendo, já desenha a pose de agora neste quadro: escondida, os atributos ficaram parados)
      mostrar(v) { visivel = !!v; el.style.visibility = v ? '' : 'hidden'; if (v) { desenhar(1 / 60); acordar(); } },
      destruir() { destruida = true; if (raf) cancelAnimationFrame(raf); raf = 0; el.remove(); },
    };
  }

  /** A VIRADA de um desenho para outro (frente ↔ perfil ↔ costas), em volta do meio dos pés e sem a sombra:
      0–110 o de agora encolhe de lado até 0.55 (ease-in); aos 110 troca, e o novo entra já em 0.7 e volta a 1 (ease-out)
      até os 220. de / para: o boneco de frente (o de criar(): escondido com visibility no <svg>) ou um com mostrar()
      (perfil, costas). naTroca(): roda no quadro da troca (quem vira acerta o desenho novo ali: a mão do pincel).
      Devolve uma promessa que resolve aos 220. (Frente → costas são duas: frente → perfil → costas.) */
  function virada(de, para, naTroca) {
    const U = PC.util;
    const escala = s => `translate(150px, 343px) scaleX(${s}) translate(-150px, -343px)`;
    const mostrar = (b, v) => { if (b.mostrar) b.mostrar(v); else b.el.style.visibility = v ? '' : 'hidden'; };
    return new Promise(ok => {
      const a = de.semSombra.animate([{ transform: escala(1) }, { transform: escala(.55) }], { duration: U.duracao(110), easing: 'ease-in', fill: 'forwards' });
      a.onfinish = () => {
        if (naTroca) naTroca();
        mostrar(para, true);
        const b = para.semSombra.animate([{ transform: escala(.7) }, { transform: escala(1) }], { duration: U.duracao(110), easing: 'ease-out' });
        mostrar(de, false);
        a.cancel();
        b.onfinish = () => ok();
        b.oncancel = () => ok();
      };
      a.oncancel = () => ok();
    });
  }

  PC.pipoca = { svg, criar, costas, perfil, virada, pincel: pincelSvg, poses: () => Object.keys(POSES), cores: C };
  if (PC.arte) { PC.arte.pipoca = svg; PC.arte.poses = () => Object.keys(POSES); }
})();
