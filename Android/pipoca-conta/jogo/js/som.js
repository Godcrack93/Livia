/* Mundo da Pipoca — efeitos sonoros sintetizados com Web Audio (nenhum arquivo de som). Também os sons das coisas da
   casa (descarga, liquidificador…) e os loops dos aparelhos ligados (PC.som.loop: vento, agua, fogo, aquario, tv, motor).
   PC.som.iniciar() precisa ser chamado num toque (o app chama no primeiro toque da tela). */
(function () {
  'use strict';
  const PC = window.PC;
  let ctx = null, saida = null, ruido = null, ligado = true;
  const ultimo = {};

  function iniciar() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    saida = ctx.createGain(); saida.gain.value = ligado ? 0.7 : 0;
    saida.connect(comp); comp.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume().catch(() => {});
  }

  function pode(nome, intervalo) {
    if (!ctx || !ligado || ctx.state !== 'running') return false;
    const t = ctx.currentTime;
    if (ultimo[nome] && t - ultimo[nome] < intervalo) return false;
    ultimo[nome] = t;
    return true;
  }
  const T = () => ctx.currentTime + 0.005;

  function tom(tipo, f0, f1, dur, vol, t, ataque) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (ataque || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(saida);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function chiado(dur, vol, t, tipo, f0, f1, q) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = tipo || 'lowpass';
    f.frequency.setValueAtTime(f0 || 2000, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = q || 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(saida);
    s.start(t, Math.random() * 0.5, dur + 0.05);
  }
  // escala pentatônica maior a partir de dó 5: cada número soa uma nota mais alta
  const PENTA = [0, 2, 4, 7, 9];
  function notaContagem(n) {
    const i = Math.max(0, n - 1), oit = Math.floor(i / 5), grau = PENTA[i % 5] + 12 * oit;
    return 523.25 * Math.pow(2, Math.min(grau, 36) / 12);
  }
  const nota = semitons => 523.25 * Math.pow(2, semitons / 12);

  const S = {
    clique() { if (!pode('clique', 0.04)) return; tom('sine', 880, 1320, 0.06, 0.18, T()); },
    pegar() { if (!pode('pegar', 0.05)) return; tom('sine', 520, 820, 0.09, 0.2, T()); },
    encaixar() {
      if (!pode('encaixar', 0.04)) return; const t = T();
      chiado(0.04, 0.25, t, 'bandpass', 2600, 0, 1.4); tom('triangle', 330, 190, 0.08, 0.32, t);
    },
    soltar() { if (!pode('soltar', 0.05)) return; tom('sine', 420, 250, 0.11, 0.22, T()); },
    separar() { if (!pode('separar', 0.06)) return; const t = T(); tom('sine', 950, 380, 0.13, 0.28, t); chiado(0.06, 0.15, t, 'highpass', 2500); },
    contar(n) { if (!pode('contar', 0.03)) return; const t = T(), f = notaContagem(n || 1); tom('triangle', f, f, 0.2, 0.26, t); tom('sine', f * 2, f * 2, 0.12, 0.06, t); },
    acerto() {
      if (!pode('acerto', 0.2)) return; const t = T();
      [0, 4, 7, 12].forEach((s, i) => tom('triangle', nota(s), nota(s), 0.22, 0.22, t + i * 0.085));
      [19, 24].forEach((s, i) => tom('sine', nota(s), nota(s), 0.18, 0.06, t + 0.3 + i * 0.06));
    },
    quase() { if (!pode('quase', 0.3)) return; const t = T(); tom('sine', nota(-5), nota(-5), 0.18, 0.16, t); tom('sine', nota(-8), nota(-8), 0.26, 0.14, t + 0.16); },
    moeda() { if (!pode('moeda', 0.05)) return; const t = T(); tom('square', 988, 988, 0.07, 0.09, t); tom('square', 1319, 1319, 0.3, 0.08, t + 0.07); },
    pulo() {
      if (!pode('pulo', 0.1)) return; const t = T();
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(720, t + 0.18);
      lfo.frequency.value = 18; lg.gain.value = 40; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(saida); o.start(t); o.stop(t + 0.32); lfo.start(t); lfo.stop(t + 0.32);
    },
    piu() { if (!pode('piu', 0.08)) return; const t = T(); tom('sine', 2100, 2700, 0.06, 0.12, t); tom('sine', 2700, 1900, 0.08, 0.1, t + 0.06); },
    figurinha() {
      if (!pode('figurinha', 0.3)) return; const t = T();
      [0, 4, 7, 11, 12, 16].forEach((s, i) => tom('triangle', nota(s), nota(s), 0.3, 0.16, t + i * 0.07));
      chiado(0.5, 0.06, t + 0.2, 'highpass', 5000);
    },
    festa() {
      if (!pode('festa', 0.5)) return; const t = T();
      const mel = [0, 4, 7, 12, 7, 12, 16, 19];
      mel.forEach((s, i) => tom('triangle', nota(s), nota(s), 0.24, 0.18, t + i * 0.11));
      [0, 4, 7].forEach(s => tom('sine', nota(s - 12), nota(s - 12), 0.9, 0.08, t + 0.88));
      for (let i = 0; i < 8; i++) chiado(0.05, 0.08, t + 0.1 + i * 0.12, 'highpass', 4000 + Math.random() * 3000);
    },
    pagina() { if (!pode('pagina', 0.1)) return; chiado(0.22, 0.18, T(), 'bandpass', 600, 2400, 1.2); },
    bolha() { if (!pode('bolha', 0.05)) return; tom('sine', 300, 900, 0.1, 0.2, T()); },
    /** papel rasgando nos picotes: dois chiadinhos agudos bem curtos */
    rasgar() {
      if (!pode('rasgar', 0.15)) return; const t = T();
      chiado(0.07, 0.22, t, 'highpass', 2600, 0, 0.7); chiado(0.09, 0.18, t + 0.06, 'bandpass', 3800, 1800, 1.1);
    },
    /** "glup": um gole (grave que desce e sobe rapidinho, com um estalinho molhado) */
    gole() {
      if (!pode('gole', 0.12)) return; const t = T();
      tom('sine', 210, 120, 0.09, 0.3, t); tom('sine', 130, 260, 0.08, 0.26, t + 0.085);
      chiado(0.03, 0.06, t + 0.08, 'bandpass', 900, 0, 2);
    },

    // ---- coisas da casa (Casa da Pipoca: js/casa/*): sons de uma vez só
    /** descarga: a água desce num "fshhhh" que cresce e some, e um glu-glu no fim */
    descarga() {
      if (!pode('descarga', 1.2)) return; const t = T();
      ruidoEnv(t, 1.8, 'bandpass', [[0, 500], [0.5, 1300], [1.8, 320]], 0.9, [[0, 0.0001], [0.12, 0.34], [0.9, 0.28], [1.8, 0.0001]]);
      ruidoEnv(t, 1.6, 'lowpass', [[0, 300], [1.6, 160]], 0.7, [[0, 0.0001], [0.2, 0.22], [1.6, 0.0001]]);
      [1.05, 1.25, 1.42, 1.56].forEach((d, i) => tom('sine', 170 + i * 25, 320, 0.07, 0.16, t + d));
    },
    /** liquidificador: o motor sobe, bate um pouquinho e desce (o desenho bate por 1,8 s) */
    liquidificador() {
      if (!pode('liquidificador', 1)) return; const t = T(), dur = 1.8;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(60, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.25);
      o.frequency.setValueAtTime(150, t + dur - 0.35); o.frequency.exponentialRampToValueAtTime(55, t + dur);
      f.type = 'lowpass'; f.frequency.value = 1100;
      env(g.gain, t, [[0, 0.0001], [0.2, 0.14], [dur - 0.35, 0.14], [dur, 0.0001]]);
      o.connect(f); f.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.05);
      ruidoEnv(t, dur, 'bandpass', [[0, 1200], [0.25, 2600], [dur, 900]], 1, [[0, 0.0001], [0.25, 0.1], [dur - 0.3, 0.1], [dur, 0.0001]]);
    },
    /** despertador: "trrrrim" de sininho batendo depressa */
    despertador() {
      if (!pode('despertador', 0.3)) return; const t = T();
      for (let i = 0; i < 12; i++) { tom('triangle', 2093, 2093, 0.035, 0.14, t + i * 0.04); tom('sine', 3136, 3136, 0.03, 0.05, t + i * 0.04 + 0.02); }
    },
    /** porta ou tampa abrindo: um rangidinho curto */
    rangido() {
      if (!pode('rangido', 0.25)) return; const t = T();
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(280, t); o.frequency.exponentialRampToValueAtTime(430, t + 0.32);
      lfo.frequency.value = 32; lg.gain.value = 22; lfo.connect(lg); lg.connect(o.frequency);
      f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 4;
      env(g.gain, t, [[0, 0.0001], [0.04, 0.13], [0.3, 0.1], [0.36, 0.0001]]);
      o.connect(f); f.connect(g); g.connect(saida); o.start(t); o.stop(t + 0.4); lfo.start(t); lfo.stop(t + 0.4);
    },
    /** gaveta: desliza e para com um "toc" */
    gaveta() {
      if (!pode('gaveta', 0.2)) return; const t = T();
      ruidoEnv(t, 0.22, 'bandpass', [[0, 700], [0.22, 1100]], 1.5, [[0, 0.0001], [0.03, 0.16], [0.2, 0.08], [0.22, 0.0001]]);
      tom('triangle', 220, 140, 0.07, 0.24, t + 0.21);
    },
    /** fogão acendendo: "tic-tic" e a chama: "fuuu" */
    acender() {
      if (!pode('acender', 0.4)) return; const t = T();
      chiado(0.02, 0.3, t, 'highpass', 3000); chiado(0.02, 0.3, t + 0.12, 'highpass', 3000);
      ruidoEnv(t + 0.18, 0.6, 'lowpass', [[0, 300], [0.6, 900]], 0.8, [[0, 0.0001], [0.15, 0.22], [0.6, 0.0001]]);
    },
    /** pipoca estourando: estalinhos espalhados por um segundo */
    estalos() {
      if (!pode('estalos', 0.6)) return; const t = T();
      for (let i = 0; i < 7; i++) {
        const d = t + 0.05 + Math.random() * 1.1;
        chiado(0.03, 0.26, d, 'bandpass', 1400 + Math.random() * 900, 0, 1.6); tom('sine', 700, 220, 0.04, 0.12, d);
      }
    },
    /** filtro de barro: glu-glu da água caindo no copo */
    gluglu() {
      if (!pode('gluglu', 0.5)) return; const t = T();
      [0, 0.13, 0.27, 0.38].forEach((d, i) => tom('sine', 380 + i * 60, 600 + i * 80, 0.07, 0.16, t + d));
      ruidoEnv(t, 0.5, 'bandpass', [[0, 1800], [0.5, 2400]], 1, [[0, 0.0001], [0.05, 0.05], [0.5, 0.0001]]);
    },
    /** splash na água (piscininha, banheira) */
    // ---- minijogo de cozinhar
    /** a comida chegou no ponto: um "plim" suave */
    plim() { if (!pode('plim', 0.15)) return; const t = T(); tom('sine', 1320, 1760, 0.12, 0.13, t); tom('sine', 1760, 2100, 0.16, 0.08, t + 0.08); },
    /** a faca na tábua: "tchac" */
    corte() { if (!pode('corte', 0.06)) return; const t = T(); chiado(0.03, 0.3, t, 'bandpass', 1800, 0, 1.2); tom('triangle', 260, 140, 0.05, 0.16, t); },
    /** o ovo quebrando: "crec" */
    ovoQuebra() { if (!pode('ovoQuebra', 0.2)) return; const t = T(); chiado(0.02, 0.3, t, 'highpass', 3200); chiado(0.03, 0.26, t + 0.07, 'bandpass', 2400, 0, 1.4); tom('sine', 500, 180, 0.09, 0.12, t + 0.1); },
    /** uma pipoca estourando: "poc" */
    estouro() { if (!pode('estouro', 0.035)) return; const t = T(); chiado(0.03, 0.28, t, 'bandpass', 1400 + Math.random() * 900, 0, 1.6); tom('sine', 700, 220, 0.04, 0.12, t); },
    /** líquido ou comida crua na chapa quente: "tsss" */
    tss() { if (!pode('tss', 0.25)) return; const t = T(); ruidoEnv(t, 0.6, 'highpass', [[0, 5200], [0.6, 3200]], 0.8, [[0, 0.0001], [0.02, 0.3], [0.6, 0.0001]]); },
    /** o saleiro chacoalhando: "tic" */
    tempero() { if (!pode('tempero', 0.07)) return; chiado(0.025, 0.14, T(), 'highpass', 6000); },
    /** a comida caindo de volta na frigideira: "flop" */
    flop() { if (!pode('flop', 0.08)) return; const t = T(); tom('sine', 220, 90, 0.09, 0.2, t); chiado(0.04, 0.12, t, 'lowpass', 900); },
    splash() {
      if (!pode('splash', 0.3)) return; const t = T();
      ruidoEnv(t, 0.5, 'bandpass', [[0, 2400], [0.5, 700]], 0.9, [[0, 0.0001], [0.01, 0.34], [0.5, 0.0001]]);
      [0.12, 0.2, 0.3].forEach((d, i) => tom('sine', 400 + i * 120, 1000, 0.06, 0.1, t + d));
    },
    /** regador: a água caindo em chuvinha */
    /** buzina do carro da família: "fon-fon!" (duas notas juntas, quadradas e abafadas) */
    buzina() {
      if (!pode('buzina', 0.8)) return; const t = T();
      [0, 0.24].forEach(dt => { tom('square', 392, 392, 0.17, 0.07, t + dt, 0.012); tom('square', 494, 494, 0.17, 0.06, t + dt, 0.012); tom('sine', 196, 196, 0.17, 0.08, t + dt); });
    },
    /** o sino da escola: "blém-blém" (parciais de sino que soam juntos e somem devagar) */
    sino() {
      if (!pode('sino', 0.5)) return; const t = T();
      [0, 0.32].forEach(dt => { [[880, .16], [1320, .07], [2090, .05], [2780, .03]].forEach(([f, v]) => tom('sine', f, f * .995, 1.2, v, t + dt, 0.004)); });
    },
    /** giz na lousa: um risco áspero curtinho */
    giz() { if (!pode('giz', 0.12)) return; const t = T(); chiado(0.18, 0.16, t, 'bandpass', 3200, 2600, 3); chiado(0.1, 0.08, t + 0.2, 'bandpass', 3600, 0, 3); },
    /** chocalho: chiadinhos ritmados */
    chocalho() { if (!pode('chocalho', 0.15)) return; const t = T(); [0, .09, .18].forEach(dt => chiado(0.06, 0.18, t + dt, 'highpass', 5200, 0, 1)); },
    /** tambor: um "tum" grave com o couro batendo */
    tambor() { if (!pode('tambor', 0.08)) return; const t = T(); tom('sine', 150, 70, 0.32, 0.4, t); chiado(0.04, 0.12, t, 'lowpass', 900, 0, 1); },
    /** xilofone: a nota n (1, 2, 3... da escala alegre do jogo), batida de madeira */
    xilofone(n) { if (!pode('xilofone', 0.05)) return; const t = T(), f = notaContagem(n || 1) * 2; tom('sine', f, f, 0.5, 0.22, t, 0.003); tom('sine', f * 4, f * 4, 0.05, 0.05, t, 0.002); },
    /** jato de água curtinho (bebedouro, filtro): um chiado aguado que nasce, fica e some (dur em s) */
    jato(dur) { if (!pode('jato', 0.3)) return; const t = T(), d = dur || 0.9; ruidoEnv(t, d, 'bandpass', [[0, 1800], [d, 2600]], 0.9, [[0, 0.0001], [0.08, 0.13], [d * .8, 0.1], [d, 0.0001]]); },
    /** escorregar: um "fiiiu" que desce */
    escorregar() { if (!pode('escorregar', 0.5)) return; const t = T(); tom('sine', 900, 380, 0.9, 0.12, t, 0.05); ruidoEnv(t, 0.9, 'bandpass', [[0, 3000], [0.9, 900]], 1.2, [[0, 0.0001], [0.1, 0.06], [0.8, 0.05], [0.9, 0.0001]]); },
    /** tique do relógio (n par: "tique"; ímpar: "taque") */
    tique(n) { if (!pode('tique', 0.06)) return; const t = T(), f = (n || 0) % 2 ? 1500 : 1900; tom('square', f, f, 0.025, 0.05, t, 0.002); chiado(0.02, 0.06, t, 'highpass', 4000); },
    /** pincelada: um "chuuf" macio */
    pincel() { if (!pode('pincel', 0.12)) return; const t = T(); ruidoEnv(t, 0.45, 'bandpass', [[0, 900], [0.45, 1600]], 0.8, [[0, 0.0001], [0.08, 0.12], [0.35, 0.08], [0.45, 0.0001]]); },
    /** apagador na lousa: esfregadas abafadas (vai e volta, 3 vezes) */
    apagador() { if (!pode('apagador', 0.5)) return; const t = T(); [0, .28, .56].forEach(dt => chiado(0.22, 0.12, t + dt, 'lowpass', 1400, 700, 0.7)); },
    /** o fecho da lancheira abrindo: "clec" */
    fecho() { if (!pode('fecho', 0.1)) return; const t = T(); tom('square', 1400, 900, 0.03, 0.08, t, 0.002); tom('triangle', 500, 300, 0.06, 0.12, t + 0.02); },
    // ---- a voz de cada amigo da escola (eles não falam palavras: cada um tem um som próprio)
    /** Bolota (tatu-bola, tímido): um "hmm?" baixinho e curto, que sobe no fim */
    bolota() { if (!pode('bolota', 0.4)) return; const t = T(); tom('triangle', 260, 250, 0.16, 0.12, t, 0.03); tom('triangle', 250, 330, 0.18, 0.1, t + 0.16, 0.02); },
    /** Bolota se enrolando: um "fwup" de couro dobrando */
    enrolar() { if (!pode('enrolar', 0.3)) return; const t = T(); tom('sine', 300, 120, 0.22, 0.2, t); chiado(0.12, 0.08, t, 'lowpass', 900, 400, 0.8); },
    /** Kiko (quati, curioso): fungadinhas rápidas ("snif snif") */
    kiko() { if (!pode('kiko', 0.4)) return; const t = T(); [0, 0.11, 0.2].forEach(dt => chiado(0.06, 0.14, t + dt, 'bandpass', 3200, 2200, 2.5)); tom('sine', 900, 1300, 0.08, 0.06, t + 0.3); },
    /** Tuca (tucana, cantora): um trinado de três notas, cada vez numa altura (n) */
    tuca(n) { if (!pode('tuca', 0.25)) return; const t = T(), b = nota(((n || 0) % 5) * 2 + 7); [0, 0.09, 0.18].forEach((dt, k) => tom('sine', b * (k === 1 ? 1.26 : 1), b * (k === 1 ? 1.26 : 1.12), 0.09, 0.11, t + dt, 0.006)); },
    /** a porta do carro fechando: um "tum" grave e um clique */
    portaCarro() {
      if (!pode('portaCarro', 0.3)) return; const t = T();
      tom('sine', 140, 70, 0.16, 0.34, t); chiado(0.05, 0.12, t, 'bandpass', 1800, 0, 1.2);
    },
    regar() {
      if (!pode('regar', 0.6)) return; const t = T();
      ruidoEnv(t, 1, 'highpass', [[0, 2600], [1, 3400]], 0.7, [[0, 0.0001], [0.12, 0.12], [0.8, 0.1], [1, 0.0001]]);
    },
  };

  /** Envelope num AudioParam: pontos [segundos depois de t, valor] (rampas exponenciais; nada de zero). */
  function env(param, t, pontos) {
    param.setValueAtTime(pontos[0][1], t + pontos[0][0]);
    for (let i = 1; i < pontos.length; i++) param.exponentialRampToValueAtTime(Math.max(0.0001, pontos[i][1]), t + pontos[i][0]);
  }
  /** Ruído filtrado com a frequência do filtro e o volume seguindo pontos [segundos, valor]. */
  function ruidoEnv(t, dur, tipo, freqs, q, vols) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = tipo; f.Q.value = q || 0.8;
    env(f.frequency, t, freqs); env(g.gain, t, vols);
    s.connect(f); f.connect(g); g.connect(saida);
    s.start(t, Math.random() * 0.4, dur + 0.05);
  }

  // ---- sons contínuos (aparelhos ligados na Casa da Pipoca): PC.som.loop(nome) -> { volume(0..1), parar() }
  // Todos baixinhos; quem chama ajusta o volume (a casa abaixa com a distância da câmera e quando a Pipoca fala).
  // Se o áudio ainda não começou (antes do primeiro toque), o loop nasce mudo e começa no próximo volume().
  const LOOPS = {
    /** ventilador: um "vuuu" de ar, com um balanço lento */
    vento: g => ruidoContinuo(g, 'lowpass', 650, 0.6, 0.16, 0.35, 0.25),
    /** torneira, chuveiro e banheira enchendo: água correndo */
    agua: g => ruidoContinuo(g, 'bandpass', 2300, 0.7, 0.11, 7, 0.15),
    /** a chama do fogão: um sopro grave */
    fogo: g => ruidoContinuo(g, 'lowpass', 380, 0.7, 0.12, 0.8, 0.2),
    /** comida fritando (minijogo de cozinhar): um chiado agudo que estala; quem chama sobe o volume com a quantidade */
    chiado: g => ruidoContinuo(g, 'highpass', 4300, 0.6, 0.2, 14, 0.4),
    /** água fervendo: bolhas graves, uma atrás da outra */
    fervura: g => periodico(g, () => [0.05 + Math.random() * 0.11, () => { tom2(g, 'sine', 170 + Math.random() * 150, 420 + Math.random() * 260, 0.07, 0.3, T()); }]),
    /** o liquidificador batendo (minijogo de cozinhar): um ronco de motor que treme depressa */
    liquidificador: g => ruidoContinuo(g, 'bandpass', 700, 1.2, 0.3, 32, 0.5),
    /** aquário ligado: bolhinhas de vez em quando */
    aquario: g => periodico(g, () => [0.35 + Math.random() * 0.6, () => { const t = T(); tom2(g, 'sine', 500 + Math.random() * 300, 1200, 0.08, 0.12, t); }]),
    /** motor do carro andando: um ronco grave e macio */
    motor: g => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), gg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = 62; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = .7;
      gg.gain.value = 0.09; lfo.frequency.value = 9; lg.gain.value = 0.03; lfo.connect(lg); lg.connect(gg.gain);
      o.connect(f); f.connect(gg); gg.connect(g);
      const t = ctx.currentTime; o.start(t); lfo.start(t);
      const ar = ruidoContinuo(g, 'lowpass', 500, 0.6, 0.05, 0.5, 0.2);
      return () => { try { o.stop(); lfo.stop(); } catch (e) { /* ok */ } gg.disconnect(); ar(); };
    },
    /** TV ligada: uma musiquinha de desenho, baixinha, em volta */
    tv: g => {
      const mel = [0, 4, 7, 4, 9, 7, 4, 2, 0, 2, 4, 7, 12, 7, 4, 0];
      let i = 0;
      return periodico(g, () => [0.24, () => { const s = mel[i++ % mel.length], t = T(); tom2(g, 'triangle', nota(s), nota(s), 0.2, 0.09, t); if (i % 4 === 1) tom2(g, 'sine', nota(s - 12), nota(s - 12), 0.4, 0.05, t); }]);
    },
  };
  function tom2(destino, tipo, f0, f1, dur, vol, t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g.gain, t, [[0, 0.0001], [0.01, vol], [dur, 0.0001]]);
    o.connect(g); g.connect(destino); o.start(t); o.stop(t + dur + 0.03);
  }
  /** Ruído em loop, filtrado, com um balanço lento no volume (lfoHz, lfoProf). Devolve o que parar. */
  function ruidoContinuo(destino, tipo, freq, q, vol, lfoHz, lfoProf) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = ruido; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    g.gain.value = vol; lfo.frequency.value = lfoHz; lg.gain.value = vol * lfoProf; lfo.connect(lg); lg.connect(g.gain);
    s.connect(f); f.connect(g); g.connect(destino);
    const t = ctx.currentTime; s.start(t, Math.random()); lfo.start(t);
    return () => { try { s.stop(); lfo.stop(); } catch (e) { /* ok */ } s.disconnect(); g.disconnect(); };
  }
  /** Um som que se repete: proximo() -> [segundos até o próximo, toca()]. Só toca com o áudio rodando. */
  function periodico(destino, proximo) {
    let vivo = true, timer = 0;
    const passo = () => {
      if (!vivo) return;
      const [espera, toca] = proximo();
      if (ctx && ctx.state === 'running') { try { toca(); } catch (e) { /* ok */ } }
      timer = setTimeout(passo, espera * 1000);
    };
    passo();
    return () => { vivo = false; clearTimeout(timer); };
  }
  function loop(nome) {
    let g = null, parar = null, vol = 0, morto = false;
    const montar = () => {
      if (g || morto || !ctx || !LOOPS[nome]) return;
      g = ctx.createGain(); g.gain.value = 0; g.connect(saida);
      parar = LOOPS[nome](g);
    };
    montar();
    return {
      volume(v) {
        vol = Math.max(0, Math.min(1, v));
        montar();
        if (g) g.gain.setTargetAtTime(vol, ctx.currentTime, 0.12);
      },
      parar() {
        morto = true;
        if (parar) parar();
        if (g) { g.disconnect(); g = null; }
      },
    };
  }

  PC.som = Object.assign({
    iniciar,
    get ligado() { return ligado; },
    set ligado(v) { ligado = !!v; if (saida) saida.gain.value = ligado ? 0.7 : 0; },
    pausar() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    retomar() { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); },
    loop,
  }, S);
})();
