/* Mundo da Pipoca — o motor dos personagens vivos (bonecos articulados, tudo em SVG).
   Nasceu do boneco da Pipoca (js/pipoca.js) para servir a qualquer bicho: a professora Capi, a turma da escola, os
   moradores dos passeios. Cada bicho é uma ESPÉCIE que só descreve o desenho dele; o movimento é todo daqui.

   PC.boneco.especie(nome, def)        registra uma espécie (ver "A espécie" abaixo)
   PC.boneco.svg(nome, pose)           o bicho parado numa pose (texto SVG)
   PC.boneco.criar(nome, el, opcoes)   o bicho VIVO dentro de `el`; devolve o controle:
        pose(nome)            troca a pose (tudo vai até lá com molas)
        falar(true | false)   a boca mexe (acompanha a voz gravada, se houver) e a cabeça balança junto
        rosto({...} | null)   números do rosto por cima da pose (uma expressão enquanto fala)
        pular(altura)         pulinho com as pernas dobrando antes e depois
        momento(nome, ms)     uma pose por um tempo e volta para a de antes
        olhar(dx, dy, ms)     olha para uma direção (dx, dy de -1 a 1)
        andar(true | false)   o ciclo de passos da espécie (quem leva o boneco pelo mundo é a cena)
        dormir(true | false)  para de desenhar (fora da tela): não gasta nada até acordar
        poseAtual, el (o <svg>), destruir()
     opcoes: { pose: 'normal', vida: true }

   A espécie (def):
     viewBox            '0 0 L A' do desenho
     P0                 { nome: número } — todos os números que mexem (os nomes são livres; os de baixo têm sentido aqui)
     molas              { 'k1 k2 k3': [velocidade, amortecimento] } (quem não está aqui usa [12, .66])
     discretos          { chave: valorPadrão } — escolhas que não são números (o formato de cada mão: 'mao', 'aberta'…)
     poses              { nome: { p: {números}, d: {discretos}, ciclo(t, o, p), foto, vagueia, calma, entrada } }
                        ciclo escreve em `o` o que SOMAR aos números (movimento que se repete enquanto a pose dura);
                        foto = instante do ciclo no desenho parado; vagueia = os olhos passeiam; calma = quanto do
                        balanço de descanso a pose aceita (0 a 1); entrada: 'pulinho'
     andar(t, o, p)     o ciclo de um passo (escreve em `o`, como os ciclos das poses)
     quadro(p, t)       { 'parte.atributo': valor } — os números viram atributos do SVG
     molde(q, d, vivo, id)  o SVG (sem a etiqueta <svg>); com vivo, data-p="parte" em tudo o que mexe e as variantes
                        dos discretos marcadas com data-p="chave_valor" (o motor mostra uma e esconde as outras)
     vida(p, t, dt, mem)    (opcional) movimentos de descanso só desse bicho (orelhas, rabo…)
     arrasto(p, dt, mem)    (opcional) o que balança atrasado (orelhas, tufos, rabo)
     manias             (opcional) [[duração, (u, o) => …], …] — gestos que ele faz sozinho, parado na pose normal
     bocas, visemas     (opcional) formatos de boca da fala: [abertura, meia largura, redonda]
   Números com sentido para o motor (use os que o bicho tiver): resp (respiração), corpoX, troncoRot, cabRot, cabX,
   cabY (balanço de descanso e fala), palE/palD (piscar), olharX/olharY (olhar), bAbre/bLarg/bO/bSorriso (boca),
   pulo/corpoY/agacha/peEY/peDY/peEX/peDX (pulo), eX/eY/dX/dY (mãos soltas acompanham a respiração).

   Desempenho: parado, desenha a 20 quadros por segundo, em rodízio com os outros bonecos (VEZES); dormir(true) para de vez (a cena adormece quem está fora da
   tela); só os atributos que mudaram são escritos no SVG. */
(function () {
  'use strict';
  const PC = window.PC;
  const T = '#3A2A5A';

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
      if (t <= lista[i][0]) { const a = lista[i - 1], b = lista[i]; return a[1] + (b[1] - a[1]) * suave((t - a[0]) / (b[0] - a[0])); }
    }
    return lista[lista.length - 1][1];
  }
  const sorte = (a, b) => a + Math.random() * (b - a);      // (Math.random de propósito: não mexe no sorteio do jogo)

  // ======================================================================== peças de desenho comuns
  const linha = (x1, y1, x2, y2, cor, w) =>
    `<path d="M${n1(x1)} ${n1(y1)} L ${n1(x2)} ${n1(y2)}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
  const D = {
    /** Um membro (braço, perna, rabo): contorno grosso por baixo e a cor por cima, nos caminhos data-p k1 e k2. */
    membro(a, k, cor, w) {
      return `<path${a(k + '1', 'd')} fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path${a(k + '2', 'd')} fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    },
    /** Dedos em leque ([ângulo, comprimento, largura]), em volta de (0, 0): contornos e recheios. */
    dedos(lista, cor) {
      const pts = lista.map(([ang, comp, larg]) => { const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD); return [c * 3, s * 3, c * comp, s * comp, larg]; });
      return pts.map(p => linha(p[0], p[1], p[2], p[3], T, p[4] + 9.6)).join('') + pts.map(p => linha(p[0], p[1], p[2], p[3], cor, p[4])).join('');
    },
    /** As mãos de sempre, em volta de (0, 0), dedos para +x: mao, aberta, dedo, punho, joia. */
    mao(tipo, cor, escura) {
      const palma = r => `<circle r="${r}" fill="${cor}" stroke="${T}" stroke-width="5.4"/>`;
      const risq = d => `<path d="${d}" fill="none" stroke="${T}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`;
      if (tipo === 'aberta') return palma(12.2) + D.dedos([[-44, 20, 7], [-15, 22, 7], [15, 22, 7], [44, 20, 7], [-104, 16.5, 7.4]], cor) + `<circle r="12.1" fill="${cor}"/><ellipse cx="1" cy="1.5" rx="5.4" ry="4.2" fill="${escura}" opacity=".55"/>`;
      if (tipo === 'dedo') return palma(12.4) + D.dedos([[-4, 28, 7.6], [-80, 15.5, 7.4]], cor) + `<circle r="12.3" fill="${cor}"/>` + risq('M9 4.6 l 4 .8 M7 9.2 l 3.4 2');
      // o JOINHA: o punho fechado visto de lado (os quatro dedos dobrados, um em cima do outro, do lado da frente) e o
      // polegar curto e gordo para cima. (Antes era uma bolinha com um dedo fino e comprido: parecia um dedo apontando.)
      if (tipo === 'joia') return `<path d="M-3 -6 V -23" fill="none" stroke="${T}" stroke-width="21" stroke-linecap="round"/>` +
        `<rect x="-14" y="-12" width="30" height="26" rx="10" fill="${cor}" stroke="${T}" stroke-width="5.4"/>` +
        `<path d="M-3 -4 V -23" fill="none" stroke="${cor}" stroke-width="11.5" stroke-linecap="round"/>` +
        `<path d="M4 -4.5 H 13.5 M4 1.5 H 13.5 M4 7.5 H 12.5" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` +
        `<path d="M-8 -4 Q -3 -1 2 -4" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`;
      if (tipo === 'punho') return palma(13.2) + risq('M6 -7.4 q 5.2 1 7.2 4.2 M7.6 -1.6 q 4.6 1.2 5.8 4.4 M6.4 4.4 q 3.4 1.8 4 4.8');
      return `<ellipse cx="1" cy="0" rx="13.2" ry="12.4" fill="${cor}" stroke="${T}" stroke-width="5.4"/>` + risq('M8.6 -5.4 l 4.2 -.9 M10 0 h 4.4 M8.6 5.4 l 4.2 .9');
    },
  };
  /** Contas comuns que viram atributos (dentro do quadro de uma espécie). */
  const Q = {
    /** Braço do ombro até a mão, o cotovelo sempre para fora; a mão gira na direção do antebraço. L = 'e' | 'd'. */
    braco(q, L, ombro, hx, hy, curva, giro) {
      const dx = hx - ombro[0], dy = hy - ombro[1], comp = Math.hypot(dx, dy) || 1;
      let vx = -dy / comp, vy = dx / comp;
      if ((vx < 0) !== (L === 'e')) { vx = -vx; vy = -vy; }
      const cx = (ombro[0] + hx) / 2 + vx * curva, cy = (ombro[1] + hy) / 2 + vy * curva;
      const d = `M${n1(ombro[0])} ${n1(ombro[1])} Q ${n1(cx)} ${n1(cy)} ${n1(hx)} ${n1(hy)}`;
      q[L + 'B1.d'] = d; q[L + 'B2.d'] = d;
      const ang = Math.atan2(hy - cy, hx - cx) / RAD + (L === 'e' ? -giro : giro);
      q[L + 'M.transform'] = `translate(${n1(hx)} ${n1(hy)}) rotate(${n1(ang)})` + (L === 'e' ? ' scale(1 -1)' : '');
    },
    /** Perna do quadril ao pé; quando encurta, o joelho dobra para fora. L = 'E' | 'D'. chao = y do pé em descanso. */
    perna(q, L, quadril, px, py, chao, compDescanso) {
      const fora = L === 'E' ? -1 : 1;
      const tx = px - fora * 7, ty = py - 8;
      const comp = Math.hypot(tx - quadril[0], ty - quadril[1]);
      const dobra = lim((compDescanso - comp) * 1.25, 0, 22) + 2;
      const d = `M${n1(quadril[0])} ${n1(quadril[1])} Q ${n1((quadril[0] + tx) / 2 + fora * dobra)} ${n1((quadril[1] + ty) / 2)} ${n1(tx)} ${n1(ty)}`;
      q['pn' + L + '1.d'] = d; q['pn' + L + '2.d'] = d;
      q['pe' + L + '.transform'] = `translate(${n1(px)} ${n1(py)}) rotate(${n1(lim((chao - py) * fora * -.9, -24, 24))})`;
    },
    /** Olho (o mesmo jeito da Pipoca): olhar, pálpebra, olho feliz (arquinho), olho fechado em curva. */
    olho(q, L, cx, cy, p, pal) {
      const fz = lim(p.feliz || 0, 0, 1), lid = lim(pal, 0, 1), e = p.olhoEsc == null ? 1 : p.olhoEsc;
      const ox = lim(p.olharX, -6, 6), oy = lim(p.olharY, -5.5, 5.5);
      const pos = `translate(${n1(cx + ox)} ${n1(cy + oy)})`;
      q['ol' + L + '.transform'] = pos + ` scale(${n3(e)} ${n3(e * (1 - .7 * fz))})`;
      q['ol' + L + '.opacity'] = fz < .5 ? '1' : '0';
      q['br' + L + '.transform'] = `translate(${n1(-ox * .3)} ${n1(-oy * .3)})`;
      const h = lid * 34.5;
      q['pal' + L + '.height'] = n1(h);
      q['palL' + L + '.d'] = `M-16 ${n1(-17.5 + h)} Q 0 ${n1(-14.5 + h)} 16 ${n1(-17.5 + h)}`;
      q['palL' + L + '.opacity'] = lid > .03 && lid < .96 ? '1' : '0';
      q['olIn' + L + '.opacity'] = lid < .96 ? '1' : '0';
      const fc = lim(p.fecCurva == null ? -1 : p.fecCurva, -1, 1);
      q['fec' + L + '.transform'] = pos;
      q['fec' + L + '.d'] = `M-13 ${n1(2 * fc + 1.5)} Q 0 ${n1(-13.5 * fc + 1.5)} 13 ${n1(2 * fc + 1.5)}`;
      q['fec' + L + '.opacity'] = fz < .5 ? n2(lim((lid - .78) / .2, 0, 1)) : '0';
    },
    /** Boca (o mesmo jeito da Pipoca), com o meio em (cx, yBase): devolve onde fica o lábio de cima no meio. */
    boca(q, p, cx, yBase, k = 1) {
      const w = Math.max(4, p.bLarg) * k, s = p.bSorriso, a = lim(p.bAbre, 0, 1.3), o = lim(p.bO, 0, 1) * Math.min(1, a * 2.5);
      const yc = yBase - 3.5 * s * k + 1.5 * a * k, queda = 6 * s * k;
      const dU = queda * (1 - .8 * Math.min(1, a)) - 5 * o * k, dL = queda + 13 * a * k + 3 * o * k;
      const kk = w * (2 / 3) * (1 - .85 * o);
      const xl = n1(cx - w), xr = n1(cx + w), k1 = n1(cx - w + kk), k2 = n1(cx + w - kk), y = n1(yc);
      const cu = n1(yc + dU / .75), cl = n1(yc + dL / .75);
      const d = `M${xl} ${y} C ${k1} ${cu} ${k2} ${cu} ${xr} ${y} C ${k2} ${cl} ${k1} ${cl} ${xl} ${y} Z`;
      q['boca.d'] = d; q['bocaC.d'] = d; q['bocaT.d'] = d;
      const vao = dL - dU;
      q['lingua.cy'] = n1(yc + dL - Math.max(1.4, vao * .26));
      q['lingua.rx'] = n1(w * .62); q['lingua.ry'] = n1(Math.max(.1, vao * .42));
      q['lingua.opacity'] = n2(lim((vao - 3) / 3.5, 0, 1));
      q['linguaS.cy'] = n1(yc + dL - vao * .31); q['linguaS.rx'] = n1(w * .46); q['linguaS.ry'] = n1(Math.max(.1, vao * .23));
      return yc + dU * .75;
    },
  };

  // ======================================================================== espécies
  const especies = {};
  let uid = 0;
  const VEZES = 3;                                               // parado: 20 quadros por segundo por boneco, em rodízio
  function especie(nome, def) {
    def.nome = nome;
    def.CHAVES = Object.keys(def.P0);
    def.MOLAS = {};
    Object.keys(def.molas || {}).forEach(lista => lista.split(' ').forEach(k => { def.MOLAS[k] = def.molas[lista]; }));
    def.CHAVES.forEach(k => { if (!def.MOLAS[k]) def.MOLAS[k] = [12, .66]; });
    def.discretos = def.discretos || {};
    def.bocas = def.bocas || [[.22, 12, 0], [.5, 13.5, .15], [.85, 12.5, .4], [.45, 8, 1], [.3, 15, 0], [.65, 10, .7], [0, 12.5, 0]];
    def.visemas = def.visemas || { A: [0, 11.5, 0], B: [.22, 13, 0], C: [.55, 14, .1], D: [.92, 13, .2], E: [.6, 10, .75], F: [.32, 7.5, 1],
      G: [.16, 13.5, 0], H: [.42, 12.5, 0], X: [0, 12.5, 0] };
    especies[nome] = def;
    return def;
  }
  /* Uma pose, ou duas juntas ('sentada+acena': a de baixo e, por cima, os números, as escolhas e o ciclo da segunda — o
     amigo sentado na roda levanta a mão sem ficar de pé). A junção é guardada na espécie na primeira vez. */
  function poseDe(def, nome) {
    if (def.poses[nome]) return def.poses[nome];
    const [a, b] = String(nome).split('+');
    if (!b || !def.poses[a] || !def.poses[b]) return def.poses.normal;
    const A = def.poses[a], B = def.poses[b];
    def.poses[nome] = Object.assign({}, A, B, { p: Object.assign({}, A.p, B.p), d: Object.assign({}, A.d, B.d), ciclo: B.ciclo || A.ciclo });
    return def.poses[nome];
  }
  const temPose = (def, nome) => !!def.poses[nome] || (String(nome).split('+').length === 2 && String(nome).split('+').every(q => def.poses[q]));
  function discretosDe(def, pd) { const d = {}; Object.keys(def.discretos).forEach(k => { d[k] = (pd.d && pd.d[k]) || def.discretos[k]; }); return d; }
  const abre = def => `<svg viewBox="${def.viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  /** O atributo de uma parte viva: data-p="k" e os atributos pedidos com o valor do quadro q. */
  const atributos = (q, vivo) => (k, ...attrs) => (vivo ? ` data-p="${k}"` : '') + attrs.map(x => ` ${x}="${q[k + '.' + x]}"`).join('');

  /** O bicho parado numa pose. */
  function svg(nome, pose, fixos) {
    const def = especies[nome];
    if (!def) return '';
    const pd = poseDe(def, pose), p = Object.assign({}, def.P0, pd.p);
    if (pd.ciclo) { const o = {}; pd.ciclo(pd.foto || 0, o, p); for (const k in o) if (k in p) p[k] += o[k]; }
    return abre(def) + def.molde(def.quadro(p, 0), Object.assign(discretosDe(def, pd), fixos), false, 'pcb' + (++uid)) + '</svg>';
  }

  // ======================================================================== o bicho vivo
  function criar(nome, alvoEl, opcoes) {
    const def = especies[nome];
    if (!def) throw new Error('espécie desconhecida: ' + nome);
    const op = opcoes || {};
    const comVida = op.vida !== false;
    const id = 'pcb' + (++uid);
    const tem = k => k in def.P0;
    let nomePose = temPose(def, op.pose) ? op.pose : 'normal', pd = poseDe(def, nomePose);
    const est = Object.assign({}, def.P0, pd.p), vel = {}, alvo = Object.assign({}, def.P0, pd.p), alvoFala = {};
    def.CHAVES.forEach(k => { vel[k] = 0; });
    // escolhas que valem em toda pose (a mochila nas costas: vestir('mochila', 'sim')); as poses não mexem nelas
    const fixos = Object.assign({}, op.fixos);
    const disc = Object.assign(discretosDe(def, pd), fixos);
    alvoEl.innerHTML = abre(def) + def.molde(def.quadro(est, 0), disc, true, id) + '</svg>';
    const el = alvoEl.firstElementChild;
    const refs = {}, cache = {};
    el.querySelectorAll('[data-p]').forEach(e => { refs[e.dataset.p] = e; });

    let relogio = 0, ultimo = 0, raf = 0, tPose = 0, destruida = false, quadros = 0, visivel = true, fora = 0, dormindo = false;
    const vez = uid % VEZES;                                     // em qual quadro da roda este boneco desenha parado
    let rostoExtra = null; const alvoRosto = {};
    let falando = false, falaPeso = 0, bocaAtual = def.bocas[0], proxBoca = 0;
    let proxPisca = sorte(1, 3), piscaT = -1, piscaDupla = false;
    let proxOlhar = sorte(2.5, 5), fimOlhar = 0;
    const vag = { x: 0, y: 0, tx: 0, ty: 0 }, toque = { x: 0, y: 0, ate: 0 };
    let proxMania = sorte(7, 12);
    const mem = {};                                     // memória da espécie (vida e arrasto)
    const ciclos = [];
    let momentoTimer = 0, cicloAndar = null;

    function aplicar(q) {
      for (const k in q) {
        const v = q[k];
        if (cache[k] === v) continue;
        cache[k] = v;
        const i = k.lastIndexOf('.'), e = refs[k.slice(0, i)];
        if (e) e.setAttribute(k.slice(i + 1), v);
      }
    }
    // (uma escolha pode morar em mais de um lugar do desenho: a mochila atrás do corpo e as alças na frente — todos os
    // elementos com o mesmo data-p="chave_valor" aparecem e somem juntos)
    function trocarDiscreto(k, valor) {
      if (disc[k] === valor) return;
      el.querySelectorAll(`[data-p="${k}_${disc[k]}"]`).forEach(e => e.setAttribute('display', 'none'));
      el.querySelectorAll(`[data-p="${k}_${valor}"]`).forEach(e => e.setAttribute('display', 'inline'));
      disc[k] = valor;
    }
    function addCiclo(fn, dur, daPose) {
      const c = { fn, t0: relogio, peso: dur ? 1 : 0, alvo: 1, dur: dur || Infinity, daPose: !!daPose, o: {} };
      ciclos.push(c);
      return c;
    }
    function rodarCiclos(p, dt) {
      for (let i = ciclos.length - 1; i >= 0; i--) {
        const c = ciclos[i], tc = relogio - c.t0;
        if (c.alvo > c.peso) c.peso = Math.min(1, c.peso + dt / .24); else if (c.alvo < c.peso) c.peso = Math.max(0, c.peso - dt / .16);
        if ((c.alvo === 0 && c.peso <= 0) || tc >= c.dur) { ciclos.splice(i, 1); continue; }
        for (const k in c.o) c.o[k] = 0;
        c.fn(tc, c.o, p);
        for (const k in c.o) if (k in p) p[k] += c.o[k] * c.peso;
      }
    }

    // ---------------------------------------------------------------- movimentos de vida
    function vida(p, dt) {
      const t = relogio, calma = pd.calma == null ? 1 : pd.calma;
      const b = Math.sin(t * 1.9);                                 // respiração
      if (tem('resp')) p.resp += b;
      if (tem('eY') && p.eY > (def.maoSolta || 1e9)) p.eY -= .8 * b;
      if (tem('dY') && p.dY > (def.maoSolta || 1e9)) p.dY -= .8 * b;
      // troca o peso de uma perna para a outra, bem devagar
      const peso = Math.sin(t * .62);
      if (tem('corpoX')) p.corpoX += 2.2 * peso * calma;
      if (tem('troncoRot')) p.troncoRot += .9 * peso * calma;
      if (tem('cabRot')) p.cabRot += (1.3 * Math.sin(t * .83 + 1) - .6 * peso) * calma;
      // piscar (às vezes duas vezes seguidas)
      if (tem('palE')) {
        if (piscaT < 0 && t >= proxPisca) piscaT = t;
        if (piscaT >= 0) {
          const u = (t - piscaT) / .17;
          if (u >= 1) { piscaT = -1; piscaDupla = !piscaDupla && Math.random() < .22; proxPisca = t + (piscaDupla ? .1 : sorte(2.2, 5.6)); }
          else { const k = u < .4 ? u / .4 : 1 - (u - .4) / .6; p.palE = Math.max(p.palE, k); p.palD = Math.max(p.palD, k); }
        }
      }
      // os olhos passeiam (só nas poses calmas e sem fala) e acompanham o último toque
      if (pd.vagueia && !falando) {
        if (t >= proxOlhar) { vag.tx = sorte(-3.6, 3.6); vag.ty = sorte(-2, 1.4); fimOlhar = t + sorte(.7, 1.6); proxOlhar = fimOlhar + sorte(2.2, 5); }
        if (t >= fimOlhar) { vag.tx = 0; vag.ty = 0; }
      } else { vag.tx = 0; vag.ty = 0; }
      let tx = vag.tx, ty = vag.ty;
      if (t < toque.ate) { tx = toque.x * 4.4; ty = toque.y * 3.2; }
      const f = Math.min(1, dt * 13);
      vag.x += (tx - vag.x) * f; vag.y += (ty - vag.y) * f;
      if (tem('olharX')) { p.olharX += vag.x; p.olharY += vag.y; }
      if (tem('cabRot')) p.cabRot += vag.x * .5;
      if (tem('cabX')) p.cabX += vag.x * .3;
      // manias: gestos da espécie, só parado na pose normal
      if (def.manias && def.manias.length && nomePose === 'normal' && !falando && !cicloAndar && t >= proxMania) {
        proxMania = t + sorte(8, 15);
        const [dur, fn] = def.manias[Math.floor(Math.random() * def.manias.length)];
        addCiclo(fn, dur);
      }
      if (def.vida) def.vida(p, t, dt, mem);
    }
    function fala(p, dt) {
      falaPeso += lim((falando ? 1 : 0) - falaPeso, -dt / .2, dt / .15);
      if (falaPeso <= 0) return;
      const t = relogio, f = falaPeso;
      if (tem('cabY')) p.cabY -= 1.8 * Math.abs(Math.sin(t * 6.3)) * f;
      if (tem('cabRot')) p.cabRot += 1.8 * Math.sin(t * 3.7) * f;
      if (tem('sobEy')) { p.sobEy -= 1.4 * f; p.sobDy -= 1.4 * f; }
    }

    // ---------------------------------------------------------------- o laço
    function passo(agora) {
      raf = 0;
      if (destruida || dormindo) return;
      if (!el.isConnected) { if (++fora < 40) setTimeout(acordar, 150); return; }
      fora = 0;
      raf = requestAnimationFrame(passo);
      quadros++;
      if (quadros % 30 === 0) visivel = alvoEl.offsetWidth > 0;
      if (!visivel) { ultimo = agora; return; }
      const ativo = falando || falaPeso > 0 || relogio - tPose < 1.2 || ciclos.length > 0 || relogio < toque.ate + .4;
      // parado, desenha 1 quadro a cada VEZES, e cada boneco na sua vez (com a turma toda na tela, eles não redesenham
      // todos no mesmo quadro: no celular fraco, 4 bonecos redesenhando juntos derrubavam a tela para 30 qps)
      // os coadjuvantes (opcoes.coadjuvante: a turma, as visitas) desenham no máximo a 30 qps mesmo se mexendo, também
      // em rodízio; a passada no mundo é de quem leva o boneco (não depende disto)
      const q = Math.floor(agora / 16.67);
      if (!ativo && q % VEZES !== vez) return;
      if (ativo && op.coadjuvante && (q & 1) !== (vez & 1)) return;
      let dt = ultimo ? (agora - ultimo) / 1000 : 1 / 60;
      ultimo = agora;
      dt = lim(dt, .001, .05);
      if (PC.config && PC.config.rapido) dt *= 3;
      relogio += dt;
      let al = alvo;
      if (rostoExtra) al = Object.assign(alvoRosto, alvo, rostoExtra);
      if (falando && tem('bAbre')) {
        const v = PC.voz && PC.voz.bocaAgora && op.vozDaPipoca ? PC.voz.bocaAgora() : null;
        if (v) bocaAtual = def.visemas[v] || bocaAtual;
        else if (relogio >= proxBoca) {
          let b; do { b = def.bocas[Math.floor(Math.random() * def.bocas.length)]; } while (b === bocaAtual);
          bocaAtual = b; proxBoca = relogio + sorte(.085, .17);
        }
        al = Object.assign(alvoFala, al);
        al.bAbre = bocaAtual[0]; al.bLarg = bocaAtual[1]; al.bO = bocaAtual[2]; al.bSorriso = .6;
      }
      // molas
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (let j = 0; j < def.CHAVES.length; j++) {
        const k = def.CHAVES[j], m = def.MOLAS[k], w = m[0], z = m[1], a = al[k];
        let x = est[k], v = vel[k];
        for (let i = 0; i < n; i++) { v += (w * w * (a - x) - 2 * z * w * v) * h; x += v * h; }
        est[k] = x; vel[k] = v;
      }
      const p = Object.assign({}, est);
      rodarCiclos(p, dt);
      if (comVida) vida(p, dt);
      fala(p, dt);
      if (def.arrasto) def.arrasto(p, dt, mem);
      aplicar(def.quadro(p, relogio));
    }
    function acordar() { if (!raf && !destruida && !dormindo) { ultimo = 0; raf = requestAnimationFrame(passo); } }

    function pose(novo) {
      novo = temPose(def, novo) ? novo : 'normal';
      clearTimeout(momentoTimer);
      if (novo !== nomePose) {
        nomePose = novo; pd = poseDe(def, nomePose);
        Object.assign(alvo, def.P0, pd.p);
        const dn = Object.assign(discretosDe(def, pd), fixos);
        Object.keys(dn).forEach(k => trocarDiscreto(k, dn[k]));
        tPose = relogio;
        ciclos.forEach(c => { if (c.daPose) c.alvo = 0; });
        if (pd.ciclo) addCiclo(pd.ciclo, 0, true);
        if (pd.entrada === 'pulinho') pular(14);
      }
      acordar();
    }
    let pulandoAte = 0;
    function pular(altura) {
      if (relogio < pulandoAte) return;
      pulandoAte = relogio + .6;
      const h = altura || 30;
      addCiclo((t, o) => {
        const u = lim((t - .12) / .36, 0, 1), k = Math.sin(Math.PI * u);
        o.pulo = h * 4 * u * (1 - u);
        o.corpoY = chaves(t, [[0, 0], [.12, 10], [.17, 0], [.47, 0], [.53, 9], [.72, 0]]);
        o.agacha = chaves(t, [[0, 0], [.12, .03], [.2, -.07], [.32, -.03], [.46, -.06], [.52, .05], [.62, -.02], [.72, 0]]);
        o.peEY = -8 * k; o.peDY = -8 * k; o.peEX = -3 * k; o.peDX = 3 * k;
      }, .72);
      acordar();
    }
    if (pd.ciclo) addCiclo(pd.ciclo, 0, true);
    acordar();

    return {
      el,
      get poseAtual() { return nomePose; },
      get andando() { return !!cicloAndar; },
      pose,
      pular,
      falar(liga) { falando = !!liga; if (falando) proxBoca = 0; acordar(); },
      /** uma escolha que fica em todas as poses (vestir('mochila', 'sim')); valor null volta ao que a pose manda */
      vestir(chave, valor) {
        if (!(chave in def.discretos)) return;
        if (valor == null) delete fixos[chave]; else fixos[chave] = valor;
        trocarDiscreto(chave, valor == null ? discretosDe(def, pd)[chave] : valor);
        acordar();
      },
      momento(outra, ms) {
        const antes = nomePose;
        pose(outra);
        momentoTimer = setTimeout(() => { if (nomePose === outra) pose(antes); }, ms || 1500);
      },
      rosto(r) { rostoExtra = r ? Object.assign({}, r) : null; acordar(); },
      olhar(dx, dy, ms) { toque.x = lim(dx, -1, 1); toque.y = lim(dy, -1, 1); toque.ate = relogio + (ms || 1200) / 1000; acordar(); },
      andar(liga) {
        if (liga && !cicloAndar && def.andar) { cicloAndar = addCiclo(def.andar, 0, false); }
        else if (!liga && cicloAndar) { cicloAndar.alvo = 0; cicloAndar = null; }
        acordar();
      },
      dormir(v) { dormindo = !!v; if (dormindo && raf) { cancelAnimationFrame(raf); raf = 0; } else acordar(); },
      destruir() { destruida = true; clearTimeout(momentoTimer); if (raf) cancelAnimationFrame(raf); raf = 0; },
    };
  }

  PC.boneco = {
    especie, svg, criar,
    poses: nome => (especies[nome] ? Object.keys(especies[nome].poses) : []),
    especies: () => Object.keys(especies),
    /** Peças e contas para quem desenha uma espécie. */
    util: { T, RAD, lim, n1, n2, n3, suave, girar, chaves, linha, atributos, desenho: D, contas: Q },
  };
})();
