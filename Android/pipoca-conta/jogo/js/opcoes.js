/* Mundo da Pipoca — menu de opções (a engrenagem), em todas as telas da criança.
   PC.opcoes.botao({ aoAbrir, aoFechar, pais }) -> o botão redondo da engrenagem; quem monta a tela decide onde ele fica.
   PC.opcoes.abrir({ aoAbrir, aoFechar, pais })  abre o cartão por cima da tela atual.
   PC.opcoes.aberto() / PC.opcoes.fechar()        para o voltar do Android e o Esc (ver PC.telas.voltar, em ui.js).
   O cartão tem: Música (liga/desliga), Voz da Pipoca (liga/desliga) e o cadeado da Área dos pais.
   - Música e voz são os mesmos ajustes da área dos pais (PC.dados.ajustes.musica / .voz) e ficam salvos no aparelho.
   - Desligar a voz pede o portão dos adultos: é a voz que explica as brincadeiras para quem ainda não lê, e a
     criança não deve desligar sem querer. Ligar de novo não pede nada.
   - O cadeado fecha o menu e abre o portão; com o portão certo, vai para a área dos pais. pais(): a tela pode trocar
     esse caminho pelo dela (a abertura e o mapa param falas e animações antes; a atividade continua pausada); com
     pais() o menu fecha sem chamar o aoFechar, e a volta (portão cancelado) fica com a tela.
   aoAbrir/aoFechar: a tela pausa e retoma o que estiver acontecendo (a atividade segura a rodada, como no "Quer
   parar?"). data-teste: opcoes, opcoes-fechar, opcoes-musica, opcoes-voz, opcoes-pais. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util;

  U.estilo('opcoes', `
    .pc-opcoes { position: absolute; left: 0; top: 0; width: 1600px; height: 900px; z-index: 65; touch-action: none; }
    .pc-opcoes-veu { position: absolute; left: -1200px; top: -700px; width: 4000px; height: 2300px; background: rgba(38, 27, 62, .62); }
    .pc-opcoes-painel { position: absolute; left: 400px; top: 110px; width: 800px; height: 680px; border-radius: 48px; background: var(--papel);
      border: 6px solid var(--tinta); box-shadow: 0 14px 0 var(--tinta); }
    .pc-opcoes-titulo { position: absolute; left: 0; right: 0; top: 40px; display: flex; justify-content: center; align-items: center; gap: 18px;
      margin: 0; font: 700 58px/1 var(--fonte); color: var(--tinta); }
    .pc-opcoes-titulo svg { width: 70px; height: 70px; }
    .pc-opcoes-fechar { position: absolute; left: 14px; top: 10px; width: 140px; height: 140px; padding: 0; border: 0; background: none;
      display: grid; place-items: center; cursor: pointer; touch-action: manipulation; }
    .pc-opcoes-fechar > span { width: 88px; height: 88px; border-radius: 50%; display: grid; place-items: center; background: #fff;
      border: 5px solid var(--tinta); box-shadow: 0 6px 0 var(--tinta); transition: transform .08s, box-shadow .08s; }
    .pc-opcoes-fechar svg { width: 50px; height: 50px; display: block; }
    .pc-opcoes-fechar.apertado > span { transform: translateY(4px); box-shadow: 0 2px 0 var(--tinta); }
    .pc-opcoes-linhas { position: absolute; left: 60px; right: 60px; top: 150px; display: flex; flex-direction: column; gap: 22px; }
    .pc-opcoes-linha { display: flex; align-items: center; gap: 26px; width: 100%; height: 140px; padding: 0 30px; border-radius: 34px; cursor: pointer;
      background: #fff; border: 5px solid var(--tinta); box-shadow: 0 7px 0 var(--tinta); font: 700 46px/1 var(--fonte); color: var(--tinta);
      text-align: left; touch-action: manipulation; transition: transform .08s, box-shadow .08s; }
    .pc-opcoes-linha.apertado { transform: translateY(5px); box-shadow: 0 2px 0 var(--tinta); }
    .pc-opcoes-linha > svg { width: 84px; height: 84px; flex: none; transition: opacity .2s; }
    .pc-opcoes-linha > span:not(.pc-opcoes-chave) { flex: 1; }   /* a chave não estica: a bolinha anda de ponta a ponta */
    .pc-opcoes-linha.desligada > svg { opacity: .35; }
    .pc-opcoes-chave { position: relative; width: 132px; height: 72px; flex: none; border-radius: 36px; background: #CFC9DD; border: 5px solid var(--tinta);
      transition: background-color .2s; }
    .pc-opcoes-chave::after { content: ''; position: absolute; left: 6px; top: 6px; width: 50px; height: 50px; border-radius: 50%; background: #fff;
      border: 4px solid var(--tinta); box-sizing: border-box; transition: transform .2s; }
    .pc-opcoes-linha.ligada .pc-opcoes-chave { background: #5CC84A; }
    .pc-opcoes-linha.ligada .pc-opcoes-chave::after { transform: translateX(60px); }
    .pc-opcoes-linha.pais { background: #F1EDF8; }
    .hud .hud-dir .pc-hud-opcoes { margin-right: 24px; }
    .hud .hud-esq .pc-hud-opcoes-esq { margin-left: 24px; }
  `);

  let aberto = null;           // { el, fechar }

  /** Uma linha liga/desliga: o ícone, o nome (para o adulto) e a chave; a linha inteira é o alvo do toque. */
  function linhaChave(icone, rotulo, teste, ligada, aoTocar) {
    const l = U.el('button', { type: 'button', class: 'pc-opcoes-linha', role: 'switch', teste, 'aria-label': rotulo });
    l.insertAdjacentHTML('afterbegin', PC.arte.icone(icone));
    l.append(U.el('span', { text: rotulo }), U.el('span', { class: 'pc-opcoes-chave', 'aria-hidden': 'true' }));
    const mostrar = v => {
      l.classList.toggle('ligada', v);
      l.classList.toggle('desligada', !v);
      l.setAttribute('aria-checked', v ? 'true' : 'false');
    };
    mostrar(ligada);
    PC.aoTocar(l, () => aoTocar(mostrar));
    return l;
  }

  /** Vai para a área dos pais pelo portão (o caminho padrão, quando a tela não dá o dela). */
  function irParaPais() {
    let pedido;
    try { pedido = Promise.resolve(PC.portao.pedir()); } catch (e) { console.error(e); pedido = Promise.resolve(false); }
    pedido.then(ok => { if (ok) PC.telas.ir('pais'); }, e => console.error(e));
  }

  // a tela trocou com o menu aberto: ele saiu junto com a tela
  const estaAberto = () => { if (aberto && !aberto.el.isConnected) aberto = null; return !!aberto; };

  function abrir({ aoAbrir = null, aoFechar = null, pais = null } = {}) {
    if (estaAberto()) return;
    const raiz = PC.telas.raizAtual() || PC.palco.el;
    const aj = PC.dados.ajustes;
    PC.ui.pipoca.calar();
    PC.arrastar.cancelarTodos();

    const musica = linhaChave('som', 'Música', 'opcoes-musica', aj.musica !== false, mostrar => {
      aj.musica = aj.musica === false;
      PC.dados.salvarAjustes();
      mostrar(aj.musica);
    });
    const voz = linhaChave('voz', 'Voz da Pipoca', 'opcoes-voz', aj.voz !== false, mostrar => {
      if (aj.voz === false) { aj.voz = true; PC.dados.salvarAjustes(); mostrar(true); return; }
      // desligar a voz é coisa de adulto: o portão vem por cima do menu
      let pedido;
      try { pedido = Promise.resolve(PC.portao.pedir()); } catch (e) { console.error(e); pedido = Promise.resolve(false); }
      pedido.then(ok => {
        if (!ok || !aberto) return;
        aj.voz = false;
        PC.dados.salvarAjustes();
        mostrar(false);
      }, e => console.error(e));
    });
    const bPais = U.el('button', { type: 'button', class: 'pc-opcoes-linha pais', teste: 'opcoes-pais', 'aria-label': 'Área dos pais (para adultos)' });
    bPais.insertAdjacentHTML('afterbegin', PC.arte.icone('cadeado'));
    bPais.append(U.el('span', { text: 'Área dos pais' }));
    // com pais() da tela, quem cuida da volta (portão cancelado) é ela: o menu fecha sem o aoFechar
    PC.aoTocar(bPais, () => { fechar(!!pais); (pais || irParaPais)(); });

    const bFechar = U.el('button', { type: 'button', class: 'pc-opcoes-fechar', teste: 'opcoes-fechar', 'aria-label': 'Fechar' },
      U.el('span', { html: PC.arte.icone('x') }));
    PC.aoTocar(bFechar, () => fechar());
    const veu = U.el('div', { class: 'pc-opcoes-veu' });
    PC.aoTocar(veu, () => fechar(), { som: false });

    const titulo = U.el('h2', { class: 'pc-opcoes-titulo' }, U.el('span', { html: PC.arte.icone('engrenagem') }), U.el('span', { text: 'Opções' }));
    const painel = U.el('div', { class: 'pc-opcoes-painel', role: 'dialog', 'aria-label': 'Opções' },
      titulo, bFechar, U.el('div', { class: 'pc-opcoes-linhas' }, musica, voz, bPais));
    const el = U.el('div', { class: 'pc-opcoes' }, veu, painel);
    raiz.appendChild(el);
    U.animar(painel, [{ transform: 'scale(.85)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.3, 1.4, .5, 1)' });

    function fechar(semAoFechar = false) {
      if (!aberto || aberto.el !== el) return;
      aberto = null;
      el.remove();
      if (aoFechar && !semAoFechar) { try { aoFechar(); } catch (e) { console.error(e); } }
    }
    aberto = { el, fechar };
    if (aoAbrir) { try { aoAbrir(); } catch (e) { console.error(e); } }
  }

  PC.opcoes = {
    /** O botão da engrenagem (redondo, como os outros do topo). */
    botao(opcoes = {}) {
      const b = PC.ui.botaoIcone('engrenagem', 'Opções', () => abrir(opcoes));
      b.dataset.teste = 'opcoes';
      return b;
    },
    abrir,
    aberto: estaAberto,
    fechar() { if (estaAberto()) aberto.fechar(false); },
  };
})();
