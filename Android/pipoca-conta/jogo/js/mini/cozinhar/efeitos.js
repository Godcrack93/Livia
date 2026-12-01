/* Mundo da Pipoca — minijogo de COZINHAR: os EFEITOS (COZINHAR.md, seção 6): vapor, fumaça, gotinhas de óleo, brilho do
   "no ponto", grãozinhos de tempero, respingos e bolhas. Tudo são bolinhas numa tela de pintura (canvas): as nuvens são
   um desenho só (uma mancha macia, feita uma vez), ampliado e apagado aos poucos — nada de filtro de desfoque.
   PC.cozinhar.efeitos.criar(max) -> fx
     fx.vapor(x, y, tom)      tom 0 = branco (cozinhando) … 1 = cinza (tostando)
     fx.fumaca(x, y)          a fumaça escura do que queimou (grossa, sobe e se espalha)
     fx.gota(x, y)            gotinha de óleo que pula
     fx.brilho(x, y)          a estrelinha do "no ponto"
     fx.grao(x, y, cor, aoCair)   um grãozinho de tempero caindo
     fx.respingo(x, y, cor, n)    pingos que saltam (água, ovo, suco)
     fx.bolha(x, y, r)        bolha da água fervendo (cresce e estoura)
     fx.soprar(x, y, vx, vy)  o dedo abanando: empurra a fumaça e o vapor que estão por perto
     fx.passo(dt), fx.desenhar(ctx), fx.quantas()
   Com muita coisa na tela, as nuvens novas simplesmente não nascem (o limite é `max`): a física nunca é cortada. */
(function () {
  'use strict';
  const PC = window.PC, COZ = PC.cozinhar;

  /** a mancha macia de uma nuvem (64 × 64), na cor dada */
  function mancha(r, g, b) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${g},${b},.9)`); gr.addColorStop(.55, `rgba(${r},${g},${b},.45)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return c;
  }

  function criar(max = 130) {
    const nuvens = [], miudos = [];
    /* O que pesa é a ÁREA pintada (uma nuvem grande custa como muitas pequenas): por isso cada tipo tem um teto por
       segundo (a conta enche com o tempo e cada nuvem nova gasta 1), não importa quantos pedaços estejam soltando. */
    const conta = { vapor: 0, fumaca: 0, gota: 0 }, POR_SEGUNDO = { vapor: 14, fumaca: 8, gota: 36 }, TETO = { vapor: 3, fumaca: 3, gota: 6 };
    const pode = tipo => { if (conta[tipo] < 1) return false; conta[tipo]--; return true; };
    const BRANCA = mancha(255, 255, 255), CINZA = mancha(176, 170, 186), ESCURA = mancha(96, 88, 104);     // (cinza-arroxeado: aparece em cima da frigideira escura e do fogão branco)
    let limite = max;
    const rnd = (a, b) => a + Math.random() * (b - a);

    const fx = {
      /** menos nuvens quando o aparelho não dá conta (a tela chama) */
      limitar(n) { limite = Math.max(30, Math.min(max, n)); POR_SEGUNDO.vapor = 9; POR_SEGUNDO.fumaca = 7; POR_SEGUNDO.gota = 20; },
      vapor(x, y, tom = 0) {
        if (nuvens.length >= limite || !pode('vapor')) return;
        nuvens.push({ img: tom > .5 ? CINZA : BRANCA, x: x + rnd(-10, 10), y: y + rnd(-8, 8), vx: rnd(-12, 12), vy: rnd(-46, -26), t: 0, vida: rnd(.8, 1.3), r: rnd(12, 18), cresce: rnd(18, 30), op: tom > .5 ? .5 : .42 });
      },
      fumaca(x, y) {
        if (nuvens.length >= limite || !pode('fumaca')) return;
        nuvens.push({ img: ESCURA, x: x + rnd(-14, 14), y: y + rnd(-10, 10), vx: rnd(-22, 22), vy: rnd(-90, -60), t: 0, vida: rnd(2.3, 3), r: rnd(34, 44), cresce: rnd(18, 24), op: .95, grossa: true });
      },
      gota(x, y) { if (miudos.length < 90 && pode('gota')) miudos.push({ tipo: 'gota', x, y, vx: rnd(-60, 60), vy: rnd(-60, 60), z: 0, vz: rnd(120, 230), t: 0, vida: .5, r: rnd(1.6, 3) }); },
      brilho(x, y) { for (let k = 0; k < 5; k++) miudos.push({ tipo: 'brilho', x: x + rnd(-26, 26), y: y + rnd(-22, 22), vx: 0, vy: rnd(-30, -10), z: 0, vz: 0, t: -k * .07, vida: .7, r: rnd(7, 13) }); },
      grao(x, y, cor, aoCair) { if (miudos.length < 120) miudos.push({ tipo: 'grao', x: x + rnd(-8, 8), y: y + rnd(-4, 4), vx: rnd(-14, 14), vy: rnd(-6, 12), z: 46, vz: rnd(-30, 20), t: 0, vida: 2, r: rnd(1.8, 2.6), cor, aoCair }); },
      respingo(x, y, cor, n = 6) { for (let k = 0; k < n && miudos.length < 120; k++) miudos.push({ tipo: 'pingo', x, y, vx: rnd(-150, 150), vy: rnd(-150, 150), z: 2, vz: rnd(140, 260), t: 0, vida: .6, r: rnd(2.5, 5), cor }); },
      bolha(x, y, r) { if (miudos.length < 120) miudos.push({ tipo: 'bolha', x, y, vx: 0, vy: 0, z: 0, vz: 0, t: 0, vida: rnd(.35, .6), r }); },
      soprar(x, y, vx, vy) {
        const f = Math.min(1, Math.hypot(vx, vy) / 900);
        if (f < .1) return;
        for (const n of nuvens) { const d = Math.hypot(n.x - x, n.y - y); if (d < 170) { const k = (1 - d / 170) * f; n.vx += vx * .5 * k; n.vy += vy * .5 * k; if (n.grossa) n.vida -= .25 * k; } }
      },
      passo(dt) {
        for (const k in conta) conta[k] = Math.min(TETO[k], conta[k] + POR_SEGUNDO[k] * dt);
        for (let k = nuvens.length - 1; k >= 0; k--) {
          const n = nuvens[k];
          n.t += dt; n.x += n.vx * dt + Math.sin(n.t * 3 + n.y * .05) * 8 * dt; n.y += n.vy * dt; n.r += n.cresce * dt; n.vx *= 1 - dt * 1.4; n.vy += ((n.grossa ? -64 : -34) - n.vy) * dt * 1.2;
          if (n.t >= n.vida) nuvens.splice(k, 1);
        }
        for (let k = miudos.length - 1; k >= 0; k--) {
          const p = miudos[k];
          p.t += dt;
          if (p.t < 0) continue;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.tipo === 'gota' || p.tipo === 'pingo' || p.tipo === 'grao') {
            p.vz -= 900 * dt; p.z += p.vz * dt;
            if (p.z <= 0) { if (p.aoCair) p.aoCair(p.x, p.y); miudos.splice(k, 1); continue; }
          }
          if (p.t >= p.vida) miudos.splice(k, 1);
        }
      },
      /** as coisas miúdas ficam rente à comida; as nuvens, por cima de tudo (duas chamadas) */
      desenharMiudos(ctx) {
        for (const p of miudos) {
          if (p.t < 0) continue;
          const u = p.t / p.vida;
          if (p.tipo === 'gota') { ctx.globalAlpha = .9; ctx.fillStyle = '#FFE48A'; ctx.beginPath(); ctx.arc(p.x, p.y - p.z * .5, p.r, 0, 6.3); ctx.fill(); }
          else if (p.tipo === 'pingo' || p.tipo === 'grao') { ctx.globalAlpha = p.tipo === 'grao' ? 1 : .9; ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(p.x, p.y - p.z * .5, p.r, 0, 6.3); ctx.fill(); }
          else if (p.tipo === 'bolha') { ctx.globalAlpha = .8 * (1 - u * u); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.5 + u * .7), 0, 6.3); ctx.stroke(); }
          else if (p.tipo === 'brilho') {
            const s = p.r * Math.sin(Math.PI * u);
            ctx.globalAlpha = 1; ctx.fillStyle = '#FFF6B8';
            ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.quadraticCurveTo(p.x + s * .2, p.y - s * .2, p.x + s, p.y); ctx.quadraticCurveTo(p.x + s * .2, p.y + s * .2, p.x, p.y + s);
            ctx.quadraticCurveTo(p.x - s * .2, p.y + s * .2, p.x - s, p.y); ctx.quadraticCurveTo(p.x - s * .2, p.y - s * .2, p.x, p.y - s); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      },
      desenharNuvens(ctx) {
        for (const n of nuvens) {
          const u = n.t / n.vida;
          ctx.globalAlpha = n.op * Math.sin(Math.PI * Math.min(1, u * 1.15 + .08));
          ctx.drawImage(n.img, n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        }
        ctx.globalAlpha = 1;
      },
      /** some com tudo de uma vez (a criança passou para outra tela da cozinha) */
      limpar() { nuvens.length = 0; miudos.length = 0; },
      quantas: () => nuvens.length + miudos.length,
      fumacas: () => nuvens.filter(n => n.grossa).length,
    };
    return fx;
  }

  COZ.efeitos = { criar };
})();
