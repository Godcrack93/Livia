/* Casa da Pipoca — visitas: personagens vivos (motor de bonecos, js/boneco.js) que passam um tempo na casa.
   O primeiro é a professora Capi. A casa (js/telas/casa.js) cria o gerente com o que ele precisa saber dela:

   PC.visitas.criar(casa) -> { chegar(especie, x, y), reanexar(), tocou(el), destruir(), estado() }
     casa = {
       camada              onde os bonecos moram (a mesma camada dos itens e da Pipoca)
       itens()             os itens da casa ({ x, y, k, id, e })
       pipoca()            { x, y, em }  (em = o item onde ela está sentada, ou null)
       andarEm(x, y)       'cima' | 'baixo' | 'fora';  pisoDe(andar) = y do chão
       zona(x, andar)      [xa, xb]: até onde dá para andar sem atravessar parede (nem pisar no buraco da escada)
       lugares(i)          [{ k, pose, x, y }] lugares para sentar do item i, no mundo
       paraMundo(p)        ponto do palco (px virtuais) -> ponto do mundo
       vista()             { x0, x1, y0, y1 } o pedaço do mundo que aparece na tela (com folga)
       ocupado(i, k)       a Pipoca está nesse lugar?
     }
   O "cérebro" é uma lista de vontades simples: ficar parada (com as manias da espécie), passear até um ponto do
   cômodo, ir conversar com a Pipoca, sentar num móvel livre, fazer um gesto (cantar, pensar). Tocar faz ela reagir;
   arrastar leva ela para outro lugar (cai no chão de onde for solta e continua a vida dali).
   Desempenho: fora da tela, o boneco dorme (para de desenhar) e só a posição anda. */
(function () {
  'use strict';
  const PC = window.PC, U = PC.util;
  const sorte = (a, b) => a + Math.random() * (b - a);      // (Math.random de propósito: não mexe no sorteio do jogo)

  /* Cada espécie: o tamanho no mundo (a mesma escala da Pipoca: 1,2 px por unidade do desenho), onde ficam os pés no
     elemento, a velocidade, a distância para conversar, os gestos de quando está à toa, as poses da conversa, o
     "jeito" (as chances de cada vontade: conversar, sentar, passear, fazer um gesto, investigar uma coisa; o resto é
     ficar parado), a voz (o som próprio, quando conversa: os amigos da escola não falam palavras) e as reações ao
     toque (uma pose sorteada) — ou, se a espécie tiver, a reação própria dela (PC.boneco.reacoes[nome]: o Bolota se
     enrola, o Kiko olha pela lupa, a Tuca canta). */
  const ESPECIES = {
    capi: { l: 360, a: 468, pes: [180, 446], vel: 105, perto: 230, gestos: ['canta', 'pensa', 'feliz', 'palmas'], conversa: ['acena', 'carinho', 'fala', 'feliz'],
      jeito: { conversa: .3, sentar: .2, passear: .22, gesto: .14 }, reacoes: ['acena', 'feliz', 'joia', 'surpresa'] },
    // Bolota (tatu-bola, tímido): anda pouco e devagar, gosta de sentar quietinho; quase não puxa conversa
    bolota: { l: 360, a: 360, pes: [180, 341], vel: 80, perto: 260, gestos: ['pensa', 'palmas'], conversa: ['acena', 'feliz'],
      jeito: { conversa: .12, sentar: .38, passear: .18, gesto: .1 }, voz: 'bolota', reacoes: ['surpresa', 'feliz'] },
    // Kiko (quati, curioso): anda muito, vai até as coisas e fica farejando e olhando com a lupa
    kiko: { l: 353, a: 420, pes: [177, 397], vel: 135, perto: 230, gestos: ['fareja', 'lupa', 'fareja', 'pensa'], conversa: ['acena', 'fala', 'feliz'],
      jeito: { conversa: .18, sentar: .1, passear: .2, gesto: .1, investiga: .3 }, voz: 'kiko', reacoes: ['surpresa', 'feliz'] },
    // Tuca (tucana, cantora): conversa com todo mundo e canta; anda saltitando
    tuca: { l: 396, a: 336, pes: [180, 314], vel: 115, perto: 240, gestos: ['canta', 'danca', 'canta'], conversa: ['fala', 'acena', 'canta'],
      jeito: { conversa: .34, sentar: .14, passear: .18, gesto: .24 }, voz: 'tuca', reacoes: ['feliz', 'surpresa'] },
  };

  const CSS = `
    .pc-visita { position: absolute; left: 0; top: 0; z-index: 3; cursor: pointer; will-change: transform; touch-action: none; }
    /* No dia de aula (a camada ganha .em-aula), o toque num amigo vale só em cima do DESENHO dele, não no retângulo
       inteiro em volta (que cobria o cavalete, a lousa, a pia): o vazio em volta deixa o dedo passar para o que está atrás. */
    .em-aula .pc-visita, .em-aula .pc-casa-pipoca { pointer-events: none; }
    .em-aula .pc-visita svg *, .em-aula .pc-casa-pipoca svg * { pointer-events: visiblePainted; }
    .em-aula .pc-visita [data-p="sombra"], .em-aula .pc-casa-pipoca [data-p="sombra"] { pointer-events: none; }
    .pc-visita > div { width: 100%; height: 100%; transform-origin: 50% 95%; }
    .pc-visita > div.vira { transform: scaleX(-1); }
    .pc-visita svg { width: 100%; height: 100%; display: block; overflow: visible; }
    .pc-visita.no-ar [data-p="sombra"] { opacity: 0; }       /* fora do chão, fica a sombra do chão (sombraNoChao) */
  `;

  function criar(casa) {
    U.estilo('visitas', CSS);
    const lista = [];
    let vivo = true, raf = 0, ultimo = 0;
    const timerVista = setInterval(() => lista.forEach(acordarSeVisivel), 500);

    function chegar(nome, x, y) {
      const E = ESPECIES[nome];
      if (!E || !PC.boneco) return null;
      const el = U.el('div', { class: 'pc-visita', teste: 'visita-' + nome, role: 'img', 'aria-label': nome, style: { width: E.l + 'px', height: E.a + 'px' } });
      const dentro = U.el('div');
      el.appendChild(dentro);
      casa.camada.appendChild(el);
      const v = { nome, E, el, dentro, x, y, andar: casa.andarEm(x, y - 20), alvo: null, faz: 'chega', ate: 0, lugar: null, dormindo: false, arrastando: false };
      v.y = casa.pisoDe(v.andar);
      v.rig = PC.boneco.criar(nome, dentro, { pose: 'acena', coadjuvante: true });
      posicionar(v);
      lista.push(v);
      v.ate = agora() + 2.2;
      PC.arrastar(el, {
        aoTocar: p => { if (casa.aoTocar && casa.aoTocar(v.nome, p)) return; if (!v.roteiro) reagir(v, p); },
        // (no dia de aula ninguém é arrastado: o dedo que escorregou um pouco vale como toque, para a criança pequena)
        aoComecar: p => { if (v.roteiro || (casa.podeArrastar && !casa.podeArrastar())) { if (!(casa.aoTocar && casa.aoTocar(v.nome, p))) v.rig.pular(14); return; } pegar(v, p); },
        aoMover: p => moverComDedo(v, p),
        aoSoltar: p => soltar(v, p),
        aoCancelar: p => soltar(v, p),
      });
      acordar();
      return v;
    }
    const agora = () => performance.now() / 1000;
    // (a posição é um transform: andando, o boneco só desliza na placa de vídeo, sem refazer o layout da cena)
    function posicionar(v) {
      v.el.style.transform = `translate3d(${(v.x - v.E.pes[0]).toFixed(1)}px, ${(v.y - v.E.pes[1]).toFixed(1)}px, 0)`;
    }
    function virar(v, dir) { v.dentro.classList.toggle('vira', dir < 0); }
    function acordarSeVisivel(v) {
      if (v.forcado) return;
      const w = casa.vista(), dentro = v.x > w.x0 && v.x < w.x1 && v.y > w.y0 && v.y < w.y1 + 500;
      if (dentro === !v.dormindo) return;
      v.dormindo = !dentro;
      v.rig.dormir(v.dormindo);
    }

    // ------------------------------------------------------------ o cérebro
    function decidir(v) {
      if (v.lugar) { levantar(v); v.faz = 'parada'; v.ate = agora() + sorte(1.5, 3); return; }
      const pip = casa.pipoca(), mesma = casa.andarEm(pip.x, pip.y - 20) === v.andar && mesmaZona(v, pip.x);
      const J = v.E.jeito, r = Math.random();
      const ate = k => ['conversa', 'sentar', 'passear', 'gesto', 'investiga'].slice(0, k + 1).reduce((t, q) => t + (J[q] || 0), 0);
      if (r < ate(0) && mesma && Math.abs(pip.x - v.x) > v.E.perto) {     // ir conversar com a Pipoca
        const lado = v.x < pip.x ? -1 : 1;
        const x = pip.x + lado * v.E.perto;
        if (lista.some(o => o !== v && Math.abs((o.alvo != null ? o.alvo : o.x) - x) < ESPACO)) passear(v);   // já tem alguém ali
        else irPara(v, x, 'conversa');
      } else if (r < ate(1)) {                                              // sentar num móvel livre
        const l = lugarLivre(v);
        if (l) { v.lugarAlvo = l; irPara(v, l.x, 'sentar'); } else passear(v);
      } else if (r < ate(2)) passear(v);
      else if (r < ate(3)) { v.faz = 'gesto'; v.rig.pose(escolher(v.E.gestos)); v.ate = agora() + sorte(2.5, 4); olharPipoca(v); }
      else if (r < ate(4)) {                                                // ir até uma coisa e investigar (o Kiko)
        const z = casa.zona(v.x, v.andar);
        const coisas = casa.itens().filter(i => i.x > z[0] + 140 && i.x < z[1] - 140 && Math.abs(i.x - v.x) > 150 && casa.andarEm(i.x, i.y - 20) === v.andar);
        const boas = coisas.filter(i => livreAli(v, i.x + (v.x < i.x ? -110 : 110)));
        if (boas.length) { v.coisa = escolher(boas); irPara(v, v.coisa.x + (v.x < v.coisa.x ? -110 : 110), 'investiga'); } else passear(v);
      }
      else { v.faz = 'parada'; v.rig.pose('normal'); v.ate = agora() + sorte(3, 6); olharPipoca(v); }
    }
    const escolher = l => l[Math.floor(Math.random() * l.length)];
    function mesmaZona(v, x) { const z = casa.zona(v.x, v.andar); return x >= z[0] && x <= z[1]; }
    /** Onde os outros estão (ou vão estar): a Pipoca e os outros bonecos (o alvo de quem está andando). */
    function ocupados(v) {
      const pip = casa.pipoca();
      return [pip.x].concat(lista.filter(o => o !== v).map(o => (o.alvo != null ? o.alvo : o.x)));
    }
    const ESPACO = 190;                                   // ninguém para encostado em ninguém (um na frente do outro)
    const livreAli = (v, x) => ocupados(v).every(o => Math.abs(o - x) > ESPACO);
    function passear(v) {
      const z = casa.zona(v.x, v.andar);
      let x = v.x;
      for (let k = 0; k < 8; k++) {                       // sorteia um ponto longe dos outros (se não achar, fica onde está)
        let c = sorte(z[0], z[1]);
        if (Math.abs(c - v.x) < 200) c = U.limitar(v.x + (c < v.x ? -1 : 1) * sorte(250, 600), z[0], z[1]);
        if (livreAli(v, c)) { x = c; break; }
      }
      if (x === v.x) { v.faz = 'parada'; v.rig.pose('normal'); v.ate = agora() + sorte(2, 4); return; }
      irPara(v, x, 'passeio');
    }
    function irPara(v, x, motivo) {
      levantar(v);                                        // (sentado num móvel: levanta antes de sair andando)
      const z = casa.zona(v.x, v.andar);
      v.alvo = U.limitar(x, z[0], z[1]);
      v.motivo = motivo;
      v.faz = 'anda';
      v.rig.pose('solta');                                // braços soltos: eles balançam com o passo
      v.rig.andar(true);
      virar(v, v.alvo - v.x);
    }
    function chegou(v) {
      v.rig.andar(false);
      v.alvo = null;
      if (v.motivo === 'roteiro') {                       // o roteiro do dia de aula mandou ir até ali: espera a próxima ordem
        v.faz = 'roteiro';
        v.andar = casa.andarEm(v.x, v.y - 20);            // (o roteiro atravessa portas: lá fora, a zona é a de fora)
        v.rig.pose(v.poseChegada || 'normal');
        const ok = v.chegada; v.chegada = null;
        if (ok) ok();
        return;
      }
      if (v.motivo === 'conversa') {
        const pip = casa.pipoca();
        virar(v, pip.x - v.x);
        v.faz = 'gesto';
        v.rig.pose(escolher(v.E.conversa));
        v.rig.olhar(Math.sign(pip.x - v.x), .1, 2500);
        // os amigos "falam" com o som deles (a boca mexe junto)
        if (v.E.voz && PC.som[v.E.voz]) { PC.som[v.E.voz](Math.floor(Math.random() * 5)); v.rig.falar(true); setTimeout(() => { if (vivo) v.rig.falar(false); }, 600); }
        v.ate = agora() + sorte(2.5, 4);
      } else if (v.motivo === 'investiga' && v.coisa) {
        // de frente para a coisa: fareja e depois olha com a lupa
        virar(v, v.coisa.x - v.x);
        v.faz = 'gesto';
        v.rig.pose('fareja');
        if (v.E.voz && PC.som[v.E.voz]) PC.som[v.E.voz]();
        const meu = v.coisa;
        v.ate = agora() + sorte(3.2, 4.5);
        setTimeout(() => { if (vivo && v.faz === 'gesto' && v.investigando === meu) v.rig.pose('lupa'); }, 1300);
        v.investigando = meu;
      } else if (v.motivo === 'sentar' && v.lugarAlvo && !casa.ocupado(v.lugarAlvo.i, v.lugarAlvo.k) && !lista.some(o => o !== v && o.lugar && o.lugar.i === v.lugarAlvo.i && o.lugar.k === v.lugarAlvo.k)) {
        sentar(v, v.lugarAlvo);
      } else {
        v.faz = 'parada'; v.rig.pose('normal'); v.ate = agora() + sorte(2.5, 5); olharPipoca(v);
      }
      v.lugarAlvo = null;
    }
    function lugarLivre(v) {
      const z = casa.zona(v.x, v.andar), livres = [];
      casa.itens().forEach(i => casa.lugares(i).forEach(l => {
        if (l.pose !== 'sentada' || casa.ocupado(i, l.k)) return;
        if (casa.andarEm(l.x, l.y - 20) !== v.andar || l.x < z[0] || l.x > z[1]) return;
        if (!livreAli(v, l.x)) return;                                    // (o lugar ao lado de alguém sentado, não)
        livres.push({ i, k: l.k, x: l.x, y: l.y });
      }));
      return livres.length ? escolher(livres) : null;
    }
    function sentar(v, l) {
      v.lugar = l;
      v.x = l.x; v.y = l.y; posicionar(v);
      v.rig.pose('sentada');
      v.faz = 'sentada';
      v.ate = agora() + sorte(7, 14);
      PC.som.soltar();
    }
    function levantar(v) {
      if (!v.lugar) return;
      v.lugar = null;
      v.y = casa.pisoDe(v.andar); posicionar(v);
      v.rig.pose('normal');
    }
    function olharPipoca(v) { const pip = casa.pipoca(); v.rig.olhar(Math.sign(pip.x - v.x), -.1, 1800); }

    // ------------------------------------------------------------ toque e arraste
    function reagir(v, p) {
      if (v.arrastando) return;
      // a reação própria da espécie (ela cuida do tempo dela; o cérebro espera acabar antes de decidir outra coisa)
      const propria = PC.boneco.reacoes && PC.boneco.reacoes[v.nome];
      if (propria && !v.lugar) {
        v.rig.andar(false); v.alvo = null; v.investigando = null;
        let lado = 1;
        if (p && PC.palco.paraVirtual) { const r = v.el.getBoundingClientRect(), m = PC.palco.paraVirtual(r.left + r.width / 2, r.top); lado = p.x < m.x ? -1 : 1; }
        if (propria(v.rig, lado) !== false) { v.faz = 'gesto'; v.ate = agora() + 2.6; }
        return;
      }
      const r = escolher(v.E.reacoes);
      v.rig.andar(false); v.alvo = null;
      if (v.lugar) v.rig.momento(r === 'surpresa' ? 'feliz' : r, 1600);
      else { v.rig.pose(r); v.faz = 'gesto'; v.ate = agora() + 1.8; }
      if (r === 'surpresa') v.rig.pular(18);
      PC.som.pulo();
    }
    function pegar(v, p) {
      v.arrastando = true;
      levantar(v);
      v.rig.andar(false); v.alvo = null;
      v.rig.pose('surpresa');
      v.el.style.zIndex = 30;
      moverComDedo(v, p);
      PC.som.pegar();
    }
    function moverComDedo(v, p) {
      if (!v.arrastando) return;
      const m = casa.paraMundo(p);
      v.x = m.x; v.y = m.y + v.E.a * .45;                 // segura pela barriga
      posicionar(v);
      sombraNoChao(v, casa.pisoDe(casa.andarEm(v.x, v.y - 20)));
    }
    /** Fora do chão (levada pelo dedo, caindo), a sombra do desenho some e fica uma no chão, menor quanto mais alto. */
    function sombraNoChao(v, chao) {
      const alto = chao == null ? 0 : chao - v.y;
      if (alto <= 6) { if (v.sombra) { v.sombra.remove(); v.sombra = null; } v.el.classList.remove('no-ar'); return; }
      if (v.sombra && !v.sombra.isConnected) v.sombra = null;
      if (!v.sombra) { v.sombra = U.el('div', { class: 'pc-casa-sombra' }); v.el.parentNode.insertBefore(v.sombra, v.el); }
      v.el.classList.add('no-ar');
      const k = U.limitar(1 - alto / 700, 0, 1);
      v.sombra.style.left = v.x + 'px'; v.sombra.style.top = chao + 'px';
      v.sombra.style.transform = `scale(${(.9 * (.4 + .6 * k)).toFixed(3)}, ${(.4 + .6 * k).toFixed(3)})`;
      v.sombra.style.opacity = (.3 + .7 * k).toFixed(2);
    }
    function soltar(v, p) {
      if (!v.arrastando) return;
      v.arrastando = false;
      v.el.style.zIndex = '';
      const m = casa.paraMundo(p);
      v.andar = casa.andarEm(m.x, m.y + 60);
      const z = casa.zona(m.x, v.andar);
      v.x = U.limitar(m.x, z[0], z[1]);
      // cai até o chão com gravidade (não aparece lá de repente), com a sombra esperando embaixo
      const chao = casa.pisoDe(v.andar);
      v.faz = 'cai'; v.ate = agora() + 99;
      v.rig.pose('surpresa');
      let vel = 0, ult = performance.now();
      const cai = t => {
        if (!vivo) return;
        const dt = Math.min(.05, (t - ult) / 1000); ult = t;
        vel = Math.min(1500, vel + 2600 * dt);
        v.y = Math.min(chao, v.y + vel * dt);
        posicionar(v); sombraNoChao(v, chao);
        if (v.y < chao && !v.arrastando) { requestAnimationFrame(cai); return; }
        if (v.arrastando) return;
        v.rig.pose('feliz'); v.rig.pular(12);
        v.faz = 'gesto'; v.ate = agora() + 1.6;
        PC.som.soltar();
      };
      if (v.y >= chao) { v.y = chao; posicionar(v); sombraNoChao(v, chao); cai(ult); } else requestAnimationFrame(cai);
    }

    // ------------------------------------------------------------ o laço (anda quem está andando; decide quem terminou)
    function passo(t) {
      raf = 0;
      if (!vivo) return;
      const dt = ultimo ? Math.min(.05, (t - ultimo) / 1000) : 1 / 60;
      ultimo = t;
      const s = agora();
      lista.forEach(v => {
        if (v.arrastando) return;
        if (v.faz === 'anda' && v.alvo != null) {
          const d = v.alvo - v.x, passoX = (v.vel || v.E.vel) * dt * (PC.config && PC.config.rapido ? 3 : 1);
          if (Math.abs(d) <= passoX) { v.x = v.alvo; posicionar(v); chegou(v); }
          else { v.x += Math.sign(d) * passoX; posicionar(v); }
        } else if (!v.roteiro && s >= v.ate) decidir(v);
      });
      raf = requestAnimationFrame(passo);
    }
    function acordar() { if (!raf && vivo) { ultimo = 0; raf = requestAnimationFrame(passo); } }

    /* ------------------------------------------------------------ o roteiro (o dia de aula manda; o cérebro descansa)
       ordem(nome) devolve o controle de um boneco enquanto o roteiro manda nele:
         ir(x, { vel, pose })  anda até x (com o ciclo de passos) — Promise quando chega; pose = a de quando chegar
         por(x)                aparece em x, parado (ao voltar para um momento salvo)
         sentar(y)             senta no chão ou num banco (os pés na altura y do mundo; o desenho da pose 'sentada')
         levantar()            fica de pé no chão
         pose(p) / momento(p, ms) / olhar(dx, dy, ms) / virar(dir) / pular(h)
         som(n)                o som próprio (os amigos não falam palavras), com a boca mexendo
         reagir()              a reação própria ao toque (o Bolota se enrola…)
         mostrar(sim)          aparece / some (os amigos ainda dentro da escola quando a Pipoca chega)
         el, pos(), rig
       solto(nome) devolve o boneco ao cérebro dele (o recreio livre, o fim do dia). */
    function ordem(nome) {
      const v = lista.find(o => o.nome === nome);
      if (!v) return null;
      if (!v.roteiro) {
        v.roteiro = true;
        if (v.arrastando) soltar(v, null);
        v.alvo = null; v.rig.andar(false); v.investigando = null; v.coisa = null;
        if (v.faz !== 'sentada') { v.faz = 'roteiro'; v.rig.pose('normal'); }
      }
      const c = {
        el: v.el, rig: v.rig,
        pos: () => ({ x: v.x, y: v.y }),
        ir(x, op = {}) {
          return new Promise(ok => {
            if (v.chegada) v.chegada();
            if (v.lugar || v.noChao != null) c.levantar();
            v.vel = op.vel || null; v.poseChegada = op.pose || 'normal';
            if (Math.abs(x - v.x) < 4) { v.faz = 'roteiro'; v.rig.pose(v.poseChegada); ok(); return; }
            v.chegada = ok;
            v.alvo = x; v.motivo = 'roteiro'; v.faz = 'anda';
            v.rig.pose('solta'); v.rig.andar(true); virar(v, x - v.x);
            acordar();
          });
        },
        por(x) { if (v.chegada) { const f = v.chegada; v.chegada = null; f(); } v.alvo = null; v.rig.andar(false); v.lugar = null; v.noChao = null; v.x = x; v.andar = casa.andarEm(x, casa.pisoDe(v.andar) - 20); v.y = casa.pisoDe(v.andar); v.faz = 'roteiro'; v.rig.pose('normal'); posicionar(v); },
        sentar(y) { v.alvo = null; v.rig.andar(false); v.noChao = y; v.y = y; posicionar(v); v.rig.pose('sentada'); v.faz = 'roteiro'; PC.som.soltar(); },
        levantar() { if (v.lugar) levantar(v); v.noChao = null; v.y = casa.pisoDe(v.andar); posicionar(v); v.rig.pose('normal'); },
        pose(p) { v.rig.pose(p); },
        momento(p, ms) { v.rig.momento(p, ms); },
        olhar(dx, dy, ms) { v.rig.olhar(dx, dy, ms); },
        virar(dir) { virar(v, dir); },
        pular(h) { v.rig.pular(h); },
        som(n) {
          if (v.E.voz && PC.som[v.E.voz]) PC.som[v.E.voz](n == null ? Math.floor(Math.random() * 5) : n);
          v.rig.falar(true); setTimeout(() => { if (vivo) v.rig.falar(false); }, 600);
        },
        reagir() { const pr = PC.boneco.reacoes && PC.boneco.reacoes[v.nome]; if (pr) pr(v.rig, 1); },
        /** uma roupa ou coisa que fica em todas as poses (a mochila nas costas: vestir('mochila', 'sim' | null)) */
        vestir(chave, valor) { if (v.rig.vestir) v.rig.vestir(chave, valor); },
        mostrar(sim) { v.el.style.visibility = sim ? '' : 'hidden'; if (v.sombra) v.sombra.style.visibility = sim ? '' : 'hidden'; },
        sentado: () => v.noChao != null || !!v.lugar,
        /** a altura em que está sentado pelo roteiro (sentar(y)), ou null: para o roteiro devolver cada um ao lugar */
        chao: () => v.noChao,
      };
      return c;
    }
    function solto(nome) {
      const v = lista.find(o => o.nome === nome);
      if (!v || !v.roteiro) return;
      v.roteiro = false; v.vel = null;
      if (v.chegada) { const f = v.chegada; v.chegada = null; f(); }
      if (v.noChao != null) { v.noChao = null; v.y = casa.pisoDe(v.andar); posicionar(v); }
      v.el.style.visibility = '';
      v.faz = 'parada'; v.rig.pose('normal'); v.ate = agora() + sorte(.5, 2);
      acordar();
    }

    return {
      chegar, ordem, solto,
      /** A casa redesenhou a camada dos itens: os bonecos voltam para ela (por cima dos móveis). */
      reanexar() { lista.forEach(v => casa.camada.appendChild(v.el)); },
      destruir() {
        vivo = false;
        cancelAnimationFrame(raf); clearInterval(timerVista);
        lista.forEach(v => { v.rig.destruir(); v.el.remove(); });
        lista.length = 0;
      },
      /** Testes: onde está cada um e o que está fazendo. */
      estado: () => lista.map(v => ({ nome: v.nome, x: Math.round(v.x), y: Math.round(v.y), andar: v.andar, faz: v.faz, pose: v.rig.poseAtual, sentada: !!v.lugar, dormindo: v.dormindo })),
      /** Testes: força uma vontade ('passeio', 'conversa', 'sentar', 'gesto'). */
      vontade(nome, qual) {
        const v = lista.find(o => o.nome === nome);
        if (!v) return false;
        if (qual === 'sentar') { const l = lugarLivre(v); if (!l) return false; v.lugarAlvo = l; irPara(v, l.x, 'sentar'); return true; }
        if (qual === 'conversa') { const pip = casa.pipoca(); irPara(v, pip.x + (v.x < pip.x ? -1 : 1) * v.E.perto, 'conversa'); return true; }
        if (qual === 'passeio') { passear(v); return true; }
        v.ate = 0; return true;
      },
      reagir(nome) { const v = lista.find(o => o.nome === nome); if (v) reagir(v); return !!v; },
      /** Testes de desempenho: adormece (ou acorda) todos os bonecos. */
      dormirTodos(sim) { lista.forEach(v => { v.forcado = !!sim; v.dormindo = !!sim; v.rig.dormir(!!sim); }); return lista.length; },
    };
  }

  // teste: por enquanto a Capi vem de visita sempre que a casa abre (quando a escola existir, ela chega pela campainha)
  PC.visitas = { criar, especies: () => Object.keys(ESPECIES), teste: true };
})();
