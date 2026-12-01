/* Mundo da Pipoca — música de fundo (PROJETO.md 6.6): um arquivo só, em loop, bem baixinho.
   Toca num <audio> (não decodifica a música inteira na memória, o que pesaria em aparelho fraco).
   A música abaixa sozinha enquanto a Pipoca fala e dentro das brincadeiras, e para na tela de descanso.
   PC.musica.iniciar() precisa ser chamado num toque (o app chama no primeiro toque da tela); o app também
   avisa a tela atual (PC.musica.tela) e quando o jogo vai para o fundo (pausar/retomar).
   Nos testes rápidos (#rapido=1) a música não toca. */
(function () {
  'use strict';
  const PC = window.PC;
  const ARQUIVO = 'musica/baiaozinho.mp3';
  /* Medido em nov/2026: a música gravada tem −16 dB (RMS) e as falas da Pipoca, uns −24 dB. Com estes números a
     música fica uns 5 dB abaixo da voz quando ninguém fala e uns 13 dB abaixo enquanto a Pipoca fala. */
  const VOLUME = 0.22;            // volume normal (abertura, mapa, casa, álbum)
  const NA_ATIVIDADE = 0.5;       // fração do normal dentro das brincadeiras e nas telas dos pais
  const NA_FALA = 0.4;            // fração enquanto a Pipoca fala
  const BAIXINHO = { atividade: 1, pais: 1, portao: 1, assinatura: 1 };
  const SEM_MUSICA = { descanso: 1 };
  const PASSO = 100;              // ms entre os ajustes de volume
  const DESCE = 0.07, SOBE = 0.02; // quanto o volume anda por passo (abaixa depressa, volta devagar)

  let audio = null, relogio = null;
  let ligada = true, tocou = false, noFundo = false, falhou = false, tela = '';

  /** Volume que a música deveria ter agora (0 = calada). */
  function alvo() {
    if (!ligada || noFundo || falhou || SEM_MUSICA[tela]) return 0;
    let v = VOLUME;
    // os pais abaixaram a voz da Pipoca: a música abaixa junto, para nunca ficar por cima dela
    const aj = PC.dados && PC.dados.ajustes;
    if (aj && aj.vozVolume) v *= Math.min(1, Math.max(0.4, Number(aj.vozVolume) || 1));
    if (BAIXINHO[tela]) v *= NA_ATIVIDADE;
    if (PC.voz && PC.voz.falando()) v *= NA_FALA;
    return v;
  }

  function pararRelogio() { if (relogio) { clearInterval(relogio); relogio = null; } }

  function passo() {
    if (!audio) { pararRelogio(); return; }
    const a = alvo(), v = audio.volume;
    if (Math.abs(a - v) > 0.001) audio.volume = a > v ? Math.min(a, v + SOBE) : Math.max(a, v - DESCE);
    if (a === 0 && audio.volume <= 0.001) { audio.pause(); pararRelogio(); }   // calada: nada fica rodando
  }

  /** Começa (ou volta) a tocar, se for a hora; chamado quando algo muda. */
  function acordar() {
    if (!tocou || falhou || alvo() === 0) return;
    if (!audio) {
      audio = new Audio(ARQUIVO);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.addEventListener('error', () => { falhou = true; pararRelogio(); });
    }
    if (audio.paused) {
      const p = audio.play();
      if (p && p.catch) p.catch(() => { /* o aparelho não deixou agora; o próximo toque tenta de novo */ });
    }
    if (!relogio) relogio = setInterval(passo, PASSO);
  }

  PC.musica = {
    /** Chamado no primeiro toque (o som só pode começar depois de um toque). */
    iniciar() {
      if (PC.config && PC.config.rapido) return;
      if (tocou && audio && !audio.paused) return;
      tocou = true;
      acordar();
    },
    get ligada() { return ligada; },
    set ligada(v) { ligada = !!v; acordar(); },
    /** A tela atual (id de PC.telas): decide se a música toca normal, baixinho ou não toca. */
    tela(id) { tela = id || ''; acordar(); },
    /** Jogo no fundo: cala na hora. */
    pausar() { noFundo = true; pararRelogio(); if (audio) audio.pause(); },
    retomar() { noFundo = false; acordar(); },
    /** Só para testes: o que está acontecendo agora. */
    estado: () => ({ ligada, tela, tocando: !!audio && !audio.paused, volume: audio ? Math.round(audio.volume * 1000) / 1000 : 0, alvo: alvo(), falhou }),
  };
})();
