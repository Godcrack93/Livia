/* Mundo da Pipoca — o MOTOR DE ANDAR DE LADO (INTRO-ANIMACOES.md, etapa 1). Um boneco de perfil que anda de verdade:
     - pernas com JOELHO e braços com COTOVELO (dois ossos cada);
     - o pé de apoio fica PLANTADO: o tamanho do passo vem da velocidade (o chão não escorrega debaixo do pé);
     - o pé ROLA: encosta o calcanhar, assenta a planta e sai pela ponta;
     - o corpo sobe e desce duas vezes por ciclo (mais baixo no contato, mais alto na passagem) e inclina para a frente
       ao andar, mais ao arrancar e para trás ao frear (com mola: assenta com um balancinho ao parar);
     - os braços vão ao contrário das pernas, com a mão um pouco atrasada; a cabeça fica mais firme que o corpo;
     - o que é mole chega depois: o rabo ondula da base à ponta, a saia abre para trás;
     - o rosto de lado pisca e muda a boca (sorri, abre);
     - CARREGANDO peso: passos curtos, joelhos dobrados, tronco para trás e os braços dobrados segurando por baixo.
   Cada personagem é uma PELE (só o desenho e as medidas): PC.andante.registrar(nome, () => pele). As peles da Mamãe e
   do Papai estão em personagens/pais.js; a da Pipoca, aqui embaixo.

   PC.andante.criar(nome, el, op) -> controle
       velocidade(v)        a velocidade que ele quer ter (0 = parar; 1 = o passo normal dele); acelera e freia sozinho
       aoAndar = fn(dx)     quanto ele andou neste quadro, em unidades do desenho (quem move o boneco pela cena é a cena)
       parado()             já parou de vez?
       virar(dir)           1 = olha para a direita, -1 = para a esquerda (espelha)
       carregar(sim)        o jeito de quem carrega peso; maos() -> [x, y] no desenho, onde a carga se apoia
       boca(nome)           'sorri' | 'abre'        olhar(dy)   -1 para cima … 1 para baixo
       posar(fase, forca)   (testes) desenha um instante do ciclo, parado
       medidas              { larg, alt, pe }: a largura por altura do desenho e a fração da altura onde fica o chão
       passo                a velocidade do passo normal, em unidades do desenho por segundo
       el, destruir()
   PC.andante.virada(caixa, trocar, ms)   a troca de vista sem corte: o que está em `caixa` estreita de lado, trocar()
                                           põe o desenho novo, e ele abre (Promise) */
(function () {
  'use strict';
  const PC = window.PC, B = PC.boneco.util, Dd = B.desenho;
  const { T, lim, n1, n2, girar } = B;
  const RAD = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
  const suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
  const peles = {};
  let uid = 0;

  // ======================================================================== peças de desenho comuns às peles
  const CABECA = 'M150 68 C 196 68 222 98 222 132 C 222 170 192 196 150 196 C 108 196 78 170 78 132 C 78 98 104 68 150 68 Z';
  const GORRO_P = 'M40 30 H 260 V 100 C 250 103 242 94 232 100 C 222 106 214 96 204 102 C 194 108 186 98 176 104 ' +
    'C 166 110 156 104 148 114 C 140 124 138 136 130 146 C 122 156 120 166 110 174 C 100 182 92 178 82 188 L 40 200 Z';
  const TOPETE = 'M137 73 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 165 73 Z';
  const TUFO = [[74, 108, 21], [51, 126, 22], [57, 156, 21], [86, 138, 26], [40, 143, 13]];
  const RABO0 = [[134, 298], [76, 308], [32, 272], [42, 220], [48, 188], [30, 168], [14, 180], [0, 191], [9, 212], [27, 205]];
  /** o rabo de anéis (o da Pipoca), com a base em (bx, by) e k vezes maior: (ang, curl, onda, fase) -> d */
  function raboDe(bx, by, k = 1) {
    const P = RABO0.map(([x, y]) => [bx + (x - 134) * k, by + (y - 298) * k]);
    return (ang, curl, onda, fase) => {
      let pts = P.map(([x, y], i) => { const w = Math.pow(i / 9, 1.2); return girar(x, y, bx, by, ang * w + onda * w * Math.sin(fase - i * .6)); });
      const c = pts[3];
      pts = pts.map((p, i) => (i < 4 ? p : girar(p[0], p[1], c[0], c[1], curl * (i - 3) / 6)));
      const s = pts.map(p => n1(p[0]) + ' ' + n1(p[1]));
      return `M${s[0]} C ${s[1]} ${s[2]} ${s[3]} C ${s[4]} ${s[5]} ${s[6]} C ${s[7]} ${s[8]} ${s[9]}`;
    };
  }
  /** A cabeça de sagui DE LADO (olhando para a direita), no espaço da cabeça da Pipoca (o queixo em (150, 196)).
   *  C = as cores; o = { cilios: 2 | 3, sobrancelha: cor | null, flor: svg | '' }. O olho e a boca têm data-p. */
  function cabecaDeLado(C, o = {}) {
    const id = 'pa' + (++uid), cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const tufo = cs => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.branco}" stroke="${T}" stroke-width="6"/>`).join('') +
      cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n1(r - 2.8)}" fill="${C.branco}"/>`).join('');
    const FOCINHO = '<ellipse cx="206" cy="165" rx="27" ry="21"/>';
    const cilios = o.cilios === 3 ? 'M-11 -10.4 l -6.4 -4.4 M-7 -14.2 l -4.2 -6.4 M-1.4 -15.8 l -1 -6.6' : 'M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2';
    return `<defs><clipPath id="${id}"><path d="${CABECA}"/></clipPath></defs>` +
      `<g data-p="tufoL">${tufo(TUFO.map(([x, y, r]) => [x + 34, y - 36, r]))}</g>` +
      `<g transform="translate(4 0)">` +
      `<path d="${CABECA}" fill="${C.pelo}" ${cont}/><g fill="${C.creme}" ${cont}>${FOCINHO}</g><path d="${CABECA}" fill="${C.pelo}"/>` +
      `<path d="${GORRO_P}" fill="${C.escuro}" clip-path="url(#${id})"/>` +
      `<ellipse cx="150" cy="82" rx="20" ry="6.5" fill="#fff" opacity=".16" transform="rotate(-10 150 82)"/>` +
      `<g fill="${C.creme}">${FOCINHO}<circle cx="186" cy="141" r="27"/></g>` +
      `<g data-p="topete"><path d="${TOPETE}" fill="${C.escuro}"/><path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/></g>` +
      `<ellipse cx="196" cy="172" rx="9.5" ry="6" fill="${C.bochecha}" opacity=".7"/>` +
      `<g data-p="olho" transform="translate(190 141) scale(.92)"><path d="${cilios}" fill="none" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse data-p="iris" cx="2" cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse data-p="pupila" cx="3" cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<circle cx="6.5" cy="-5.9" r="5" fill="#fff"/><circle cx="-2.5" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>` +
      `<path data-p="fecha" d="M177 143 Q 190 154 203 143" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round" opacity="0"/>` +
      (o.sobrancelha ? `<path d="M178 117 Q 191 108 204 115" fill="none" stroke="${o.sobrancelha}" stroke-width="8" stroke-linecap="round"/>` : '') +
      `<path d="M223 150 Q 231 148 234 155 Q 232 162 225 161 Q 220 156 223 150 Z" fill="${C.escuro}"/>` +
      `<path data-p="boca" d="M206 173 Q 218 183 229 170" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `<g data-p="tufoP">${tufo(TUFO.map(([x, y, r]) => [x + 56, y + 6, r]))}<circle cx="114" cy="124" r="4.2" fill="${C.manteiga}"/><circle cx="126" cy="158" r="4.2" fill="${C.manteiga}"/>` +
      `<path d="M108 142 q 7 -9 16 -5" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/>${o.flor || ''}</g>`;
  }
  const BOCAS = {
    sorri: ['M206 173 Q 218 183 229 170', 'none'],
    abre: ['M205 171 Q 218 194 230 168 Q 218 177 205 171 Z', '#4A1F2A'],
  };

  // ======================================================================== o boneco que anda
  function criar(nome, el, op = {}) {
    const P = typeof nome === 'string' ? peles[nome]() : nome;
    const [hx, hy] = P.quadril, [ox, oy] = P.ombro, [L1, L2] = P.perna, [A1, A2] = P.braco;
    const TORN = P.tornozelo;                             // o y do tornozelo com o pé no chão
    const membro = (k, cor, w) => `<path data-p="${k}1" fill="none" stroke="${T}" stroke-width="${w + 12}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path data-p="${k}2" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const pernaSvg = L => membro('pn' + L, P.corPerna, P.larguraPerna) + `<g data-p="pe${L}">${P.pe}</g>`;
    const bracoSvg = L => membro('br' + L, P.corBraco, P.larguraBraco) + `<g data-p="mao${L}">${P.mao}</g>`;
    el.innerHTML = `<svg viewBox="${P.viewBox}" xmlns="${NS}" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible">` +
      `<ellipse data-p="sombra" cx="${hx}" cy="${P.chao}" rx="${P.sombra}" ry="10" fill="rgba(58,42,90,.18)"/>` +
      `<g data-p="espelho">` +
      membro('rabo', P.rabo.cor, P.rabo.w) + `<path data-p="rabo3" fill="none" stroke="${P.rabo.aneis}" stroke-width="${P.rabo.w}" stroke-dasharray="${P.rabo.traco}" stroke-dashoffset="-22"/>` +
      bracoSvg('L') + pernaSvg('L') +
      (P.pernaPorBaixo ? pernaSvg('P') : '') +
      `<g data-p="tronco">${P.corpo}${P.saia ? `<g data-p="saia">${P.saia}</g>` : ''}${P.porCima || ''}</g>` +
      (P.pernaPorBaixo ? '' : pernaSvg('P')) +
      `<g data-p="cab">${P.cabeca}</g>` +
      bracoSvg('P') +
      `</g></svg>`;
    const R = {};
    el.querySelectorAll('[data-p]').forEach(e => { R[e.dataset.p] = e; });
    const cache = {};
    const poe = (k, a, v) => { const c = k + a; if (cache[c] !== v && R[k]) { cache[c] = v; R[k].setAttribute(a, v); } };

    const st = { v: 0, alvo: 0, fase: 0, lean: 0, vLean: 0, carga: 0, querCarga: false, dir: 1, t: 0, pisca: 2 + Math.random() * 3, olharY: 0, boca: 'sorri', arr: 0, vArr: 0 };
    const ciclo = P.ciclo, passoMax = P.passada, VEL = 2 * passoMax / ciclo;       // a velocidade do passo normal
    let vivo = true, raf = 0, antes = 0, dxFrame = 0;
    const api = { el, aoAndar: null, medidas: P.medidas, passo: VEL };

    /** os dois ossos do quadril (ou ombro) até o alvo, com o joelho para a frente: devolve o joelho */
    function dobra(ax, ay, bx, by, l1, l2, frente) {
      let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .001;
      const max = l1 + l2 - .5;
      if (d > max) { bx = ax + dx / d * max; by = ay + dy / d * max; dx = bx - ax; dy = by - ay; d = max; }
      const a = Math.acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), base = Math.atan2(dy, dx);
      const k1 = [ax + Math.cos(base - a) * l1, ay + Math.sin(base - a) * l1], k2 = [ax + Math.cos(base + a) * l1, ay + Math.sin(base + a) * l1];
      const k = (k1[0] > k2[0]) === frente ? k1 : k2;
      return [k, [bx, by]];
    }
    /** desenha um instante: fase (0 a 1 = um ciclo de dois passos), f (0 parado … 1 o passo normal), dt (para as molas) */
    function desenhar(fase, f, acel, dt) {
      const g = st.carga, passada = passoMax * f * (1 - .45 * g);
      // o corpo: mais baixo no contato (as pernas abertas), mais alto na passagem; carregando, anda mais agachado
      const desce = P.balanco * f * (.5 + .5 * Math.cos(4 * Math.PI * fase)) + 5 * g * P.escala + Math.sin(st.t * 1.9) * .8 * (1 - f);
      const qy = hy + desce;
      // a inclinação do tronco (com mola: passa do ponto e volta ao parar)
      const querLean = 3.5 * f + 7 * acel - 8 * g;
      st.vLean += ((querLean - st.lean) * 120 - st.vLean * 13) * dt; st.lean += st.vLean * dt;
      const lean = st.lean;
      // as pernas: P = a de perto (fase 0), L = a de longe (meio ciclo depois)
      ['P', 'L'].forEach((L, i) => {
        const u = (fase + i * .5) % 1;
        let fx, fy = 0, rot = 0;
        if (u < .5) {                                                    // apoio: o pé plantado, o corpo passa por cima
          const p = u / .5;
          fx = passada * (.5 - p);
          if (p < .16) rot = -20 * (1 - p / .16) * f;                    // encostou o calcanhar
          else if (p > .72) { const s = (p - .72) / .28; rot = 30 * s * f; fy = -7 * s * f * P.escala; }   // sai pela ponta
        } else {                                                         // balanço: a perna passa dobrada para a frente
          const s = (u - .5) / .5, e = suave(s);
          fx = passada * (-.5 + e);
          fy = -(P.levanta * Math.sin(Math.PI * s) + 7 * P.escala * (1 - s)) * f;
          rot = (30 - 50 * e) * f;
        }
        const [joelho, pe] = dobra(hx + (i ? -2 : 2), qy, hx + fx + (i ? -4 : 4), TORN + fy, L1, L2, true);
        const d = `M${n1(hx + (i ? -2 : 2))} ${n1(qy)} L ${n1(joelho[0])} ${n1(joelho[1])} L ${n1(pe[0])} ${n1(pe[1])}`;
        poe('pn' + L + '1', 'd', d); poe('pn' + L + '2', 'd', d);
        poe('pe' + L, 'transform', `translate(${n1(pe[0])} ${n1(pe[1])}) rotate(${n1(rot)})`);
      });
      // o tronco gira no quadril; a cabeça endireita metade disso e sobe e desce menos que o corpo
      poe('tronco', 'transform', `translate(0 ${n1(desce)}) rotate(${n2(lean)} ${hx} ${hy})`);
      const pesc = girar(P.pescoco[0], P.pescoco[1], hx, hy, lean);
      poe('cab', 'transform', `translate(${n1(pesc[0] - P.pescoco[0])} ${n1(pesc[1] - P.pescoco[1] + desce * .55)}) rotate(${n2(lean * .4 + 1.5 * f * Math.sin(4 * Math.PI * fase + 1))} ${P.pescoco[0]} ${P.pescoco[1]})`);
      // os braços: ao contrário das pernas; o cotovelo dobra mais quando a mão vai para a frente
      const omb = girar(ox, oy, hx, hy, lean); omb[1] += desce;
      ['P', 'L'].forEach((L, i) => {
        const bal = -Math.cos(2 * Math.PI * (fase + i * .5) - .25) * f;       // (a mão um pouco atrasada)
        let a1 = 24 * bal + 4, a2 = a1 + 12 + 20 * Math.max(0, bal) + 8 * f;
        a1 += (34 + i * 6 - a1) * g; a2 += (112 + i * 4 - a2) * g;            // carregando: os braços dobrados, por baixo da carga
        const s1 = (a1 - lean) * RAD, s2 = (a2 - lean) * RAD;
        const cot = [omb[0] + Math.sin(s1) * A1 - (i ? 3 : 0), omb[1] + Math.cos(s1) * A1], mao = [cot[0] + Math.sin(s2) * A2, cot[1] + Math.cos(s2) * A2];
        const d = `M${n1(omb[0] - (i ? 3 : 0))} ${n1(omb[1])} L ${n1(cot[0])} ${n1(cot[1])} L ${n1(mao[0])} ${n1(mao[1])}`;
        poe('br' + L + '1', 'd', d); poe('br' + L + '2', 'd', d);
        poe('mao' + L, 'transform', `translate(${n1(mao[0])} ${n1(mao[1])}) rotate(${n1(90 - (a2 - lean))})`);
        if (!i) api._mao = mao;
      });
      // o que é mole chega depois: o rabo e a saia
      st.vArr += ((-lean * 1.6 - 6 * f - st.arr) * 60 - st.vArr * 9) * dt; st.arr += st.vArr * dt;
      const rb = P.rabo.d(st.arr, -st.arr * .5, 3 + 6 * f, 4 * Math.PI * fase + st.t * 1.3 * (1 - f));
      poe('rabo1', 'd', rb); poe('rabo2', 'd', rb); poe('rabo3', 'd', rb);
      poe('rabo1', 'transform', `translate(0 ${n1(desce)})`); poe('rabo2', 'transform', `translate(0 ${n1(desce)})`); poe('rabo3', 'transform', `translate(0 ${n1(desce)})`);
      if (R.saia) poe('saia', 'transform', `translate(${hx} ${P.cintura}) skewX(${n2(-st.arr * .5 + 3 * f * Math.sin(4 * Math.PI * fase))}) translate(${-hx} ${-P.cintura})`);
      poe('tufoP', 'transform', `rotate(${n2(st.vLean * .12)} 150 140)`); poe('tufoL', 'transform', `rotate(${n2(st.vLean * .16)} 150 110)`);
      poe('sombra', 'opacity', '1');
    }
    function rosto(dt) {
      st.pisca -= dt;
      const fechado = st.pisca < .12;
      if (st.pisca < 0) st.pisca = 2.2 + Math.random() * 3.5;
      poe('olho', 'opacity', fechado ? '0' : '1'); poe('fecha', 'opacity', fechado ? '1' : '0');
      poe('pupila', 'cy', n1(1.6 + st.olharY * 4)); poe('iris', 'cy', n1(3 + st.olharY * 3));
      const b = BOCAS[st.boca] || BOCAS.sorri;
      poe('boca', 'd', b[0]); poe('boca', 'fill', b[1]);
    }
    function quadro(agora) {
      if (!vivo) return;
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora;
      st.t += dt;
      // acelera e freia: ninguém sai nem para de uma vez
      const alvo = st.alvo * VEL * (1 - .4 * st.carga), a = VEL * 2.6, dv = lim(alvo - st.v, -a * dt, a * dt);
      st.v += dv;
      st.carga += ((st.querCarga ? 1 : 0) - st.carga) * Math.min(1, dt * 6);
      const f = lim(st.v / VEL, 0, 1.2);
      if (f > .03) st.fase = (st.fase + dt / ciclo) % 1;
      else st.fase += (Math.round(st.fase * 2) / 2 - st.fase) * Math.min(1, dt * 6);      // parado: os pés se juntam
      dxFrame = st.v * dt;
      if (dxFrame && api.aoAndar) api.aoAndar(dxFrame * st.dir);
      desenhar(st.fase, f, dv / (a * dt || 1) * (Math.abs(alvo - st.v) > 1 ? 1 : 0), dt);
      rosto(dt);
    }
    Object.assign(api, {
      velocidade(v) { st.alvo = Math.max(0, v); },
      parado: () => st.v < 2 && st.alvo === 0,
      virar(dir) { st.dir = dir < 0 ? -1 : 1; poe('espelho', 'transform', st.dir < 0 ? `translate(${2 * hx} 0) scale(-1 1)` : ''); },
      direcao: () => st.dir,
      carregar(v) { st.querCarga = !!v; },
      maos: () => api._mao || [ox + 40, oy + 40],
      boca(n) { st.boca = n; }, olhar(dy) { st.olharY = lim(dy, -1, 1); },
      posar(fase, f = 1, carga = 0) { cancelAnimationFrame(raf); vivo = false; st.carga = carga; st.lean = 3.5 * f - 8 * carga; st.vLean = 0; st.arr = -st.lean * 1.6 - 6 * f; st.vArr = 0; desenhar(fase, f, 0, 0); rosto(0); },
      destruir() { vivo = false; cancelAnimationFrame(raf); },
    });
    desenhar(0, 0, 0, 0); rosto(0);
    raf = requestAnimationFrame(quadro);
    return api;
  }

  /** A troca de vista sem corte (frente ↔ perfil ↔ costas): estreita de lado, troca e abre. */
  function virada(caixa, trocar, ms = 240) {
    const meio = ms / 2;
    return new Promise(ok => {
      const a = caixa.animate([{ scale: '1 1' }, { scale: '.5 1' }], { duration: meio, easing: 'ease-in', fill: 'forwards' });      // (a propriedade scale, e não transform: quem chama já usa o transform para pôr o boneco no lugar)
      a.onfinish = () => {
        try { trocar(); } catch (e) { console.error(e); }
        a.cancel();
        const b = caixa.animate([{ scale: '.62 1' }, { scale: '1.04 1', offset: .75 }, { scale: '1 1' }], { duration: meio * 1.2, easing: 'ease-out' });
        b.onfinish = () => ok();
      };
    });
  }

  // ======================================================================== a VIRADA de verdade (frente ↔ perfil ↔ costas)
  /* A CABEÇA GIRA de verdade: ela é quase uma bola, então o rosto é tratado como desenhado numa bola. O ângulo (graus)
     diz para onde ela olha: 0 = para a frente, 90 = para a direita, 180 = de costas, -90 = para a esquerda. Os olhos, a
     máscara clara, o focinho, o nariz, a boca, as bochechas e a mancha da testa DESLIZAM pela bola; o olho de longe
     estreita até sumir atrás da curva; o cabelo escuro da nuca vai tomando a cabeça; o tufo de perto vem para a frente
     e o de longe se esconde atrás. Nada troca de desenho: é contínuo.
       cabecaGira(C, o) -> { svg, por(raiz, angulo, olhar) }     o = { cilios, sobrancelha, flor }
     O CORPO vai em estágios: três desenhos (frente, lado, costas) que estreitam e se fundem um no outro, no meio de um
     PASSINHO no lugar (que esconde a troca). E a virada acontece EM ORDEM: os olhos, a cabeça, o corpo com o passinho;
     a cabeça passa um pouco do ponto e volta.
       PC.andante.giro(nome, el) -> { angulo(a), cabeca(a), virar(para, ms) -> Promise, olha(), destruir() } */
  const NARIZ = 'M-6.5 0 Q 0 -4.5 6.5 0 Q 5 7 0 8.5 Q -5 7 -6.5 0 Z';
  const GORRO = 'M86 101 C 97 81.7 119 68 150 68 C 181 68 203 81.7 214 101 C 211 100 209 101.5 206 103 C 196 109 186 98 176 104 C 166 109 158 104 150 98 C 142 104 134 109 124 104 C 114 98 104 109 94 103 C 91 101.5 89 100 86 101 Z';
  const TUFO_D = TUFO.map(([x, y, r]) => [300 - x, y, r]);
  function cabecaGira(C, o = {}) {
    const id = 'pg' + (++uid), cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const tufo = cs => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.branco}" stroke="${T}" stroke-width="6"/>`).join('') +
      cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n1(r - 2.8)}" fill="${C.branco}"/>`).join('');
    const tufoE = tufo(TUFO) + `<circle cx="58" cy="118" r="4.2" fill="${C.manteiga}"/><circle cx="70" cy="152" r="4.2" fill="${C.manteiga}"/><path d="M52 136 q 7 -9 16 -5" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/>`;
    const tufoD = tufo(TUFO_D) + `<circle cx="242" cy="118" r="4.2" fill="${C.manteiga}"/><circle cx="230" cy="152" r="4.2" fill="${C.manteiga}"/><path d="M248 136 q -7 -9 -16 -5" fill="none" stroke="${C.tufoSombra}" stroke-width="3.8" stroke-linecap="round"/>` + (o.flor || '');
    const olho = L => `<g data-g="olho${L}"><path data-g="cil${L}" fill="none" stroke="${T}" stroke-width="3.4" stroke-linecap="round"/>` +
      `<ellipse rx="13.6" ry="15.6" fill="${T}"/><ellipse data-g="iris${L}" cy="3" rx="10.4" ry="11.6" fill="${C.iris}"/><ellipse data-g="pup${L}" cy="1.6" rx="6.9" ry="8.3" fill="${C.pupila}"/>` +
      `<circle cx="4.7" cy="-5.9" r="5" fill="#fff"/><circle cx="-4.9" cy="6.9" r="2.4" fill="#fff" opacity=".85"/></g>`;
    const svg = `<defs><clipPath id="${id}"><path d="${CABECA}"/></clipPath><clipPath id="${id}n"><rect x="60" y="50" width="180" height="128"/></clipPath></defs>` +
      `<g data-g="tufoEt">${tufoE}</g><g data-g="tufoDt">${tufoD}</g>` +
      // a cabeça e o focinho viram uma forma só (o contorno só por fora)
      `<path d="${CABECA}" fill="${C.pelo}" ${cont}/><ellipse data-g="focC" cy="165" ry="21" fill="${C.creme}" ${cont}/><path d="${CABECA}" fill="${C.pelo}"/>` +
      `<g clip-path="url(#${id})"><path data-g="gorro" d="${GORRO}" fill="${C.escuro}"/><g clip-path="url(#${id}n)"><path data-g="nuca" fill="${C.escuro}"/></g>` +
      `<ellipse data-g="luz" cy="86" rx="17" ry="6.5" fill="#fff" opacity=".16"/></g>` +
      `<g fill="${C.creme}"><ellipse data-g="mascE" cy="141" ry="28"/><ellipse data-g="mascD" cy="141" ry="28"/><ellipse data-g="foc" cy="165" ry="21"/></g>` +
      `<path data-g="testa" d="M0 82 C 11 91 13 107 0 118 C -13 107 -11 91 0 82 Z" fill="${C.branco}"/>` +
      `<g data-g="topete"><path d="${TOPETE}" fill="${C.escuro}"/><path d="M137 71 C 133 58 138 50 146 48 C 143 57 146 61 150 62 C 150 51 156 45 164 46 C 159 54 161 62 164.5 71" fill="none" ${cont}/></g>` +
      `<g fill="${C.bochecha}" opacity=".8"><ellipse data-g="coraE" cy="163" ry="6"/><ellipse data-g="coraD" cy="163" ry="6"/></g>` +
      olho('E') + olho('D') +
      (o.sobrancelha ? `<g fill="none" stroke="${o.sobrancelha}" stroke-width="8" stroke-linecap="round"><path data-g="sobE" d="M-13 2 Q 0 -6 13 .6"/><path data-g="sobD" d="M13 2 Q 0 -6 -13 .6"/></g>` : '') +
      `<path data-g="nariz" d="${NARIZ}" fill="${C.escuro}"/>` +
      `<path data-g="boca" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>` +
      `<g data-g="tufoEf">${tufoE}</g><g data-g="tufoDf">${tufoD}</g>`;
    const CIL = o.cilios === 3 ? ['M-11 -10.4 l -6.4 -4.4 M-7 -14.2 l -4.2 -6.4 M-1.4 -15.8 l -1 -6.6', 'M11 -10.4 l 6.4 -4.4 M7 -14.2 l 4.2 -6.4 M1.4 -15.8 l 1 -6.6'] : ['M-11 -10.4 l -4.8 -4 M-6.6 -14.4 l -3 -5.2', 'M11 -10.4 l 4.8 -4 M6.6 -14.4 l 3 -5.2'];
    /** põe a cabeça no ângulo `ang` (graus); olhar (-1 a 1) = para que lado os olhos espiam */
    function por(raiz, ang, olhar = 0) {
      const G = raiz.__g || (raiz.__g = (() => { const m = {}; raiz.querySelectorAll('[data-g]').forEach(e => { m[e.dataset.g] = e; }); return m; })());
      const set = (k, a, v) => { const e = G[k]; if (e && e['_' + a] !== v) { e['_' + a] = v; e.setAttribute(a, v); } };
      const f = ang * RAD, sn = Math.sin(f), cs = Math.cos(f), cx = 150;
      const vista = lim(1 + 2.2 * cs, 0, 1);                           // o quanto o rosto ainda aparece (some depois do perfil)
      // o focinho, o nariz e a boca vão para a ponta
      const fx = cx + 60 * sn, frx = 33 - 6 * Math.abs(sn);
      set('focC', 'cx', n1(fx)); set('focC', 'rx', n1(frx)); set('focC', 'opacity', n2(vista));
      set('foc', 'cx', n1(fx)); set('foc', 'rx', n1(frx)); set('foc', 'opacity', n2(vista));
      set('nariz', 'transform', `translate(${n1(cx + 82 * sn)} ${n1(158 - 5 * Math.abs(sn))}) scale(${n2(1 - .2 * Math.abs(sn))} 1)`); set('nariz', 'opacity', n2(vista));
      const mx = cx + 70 * sn, mw = 13.5 * (.45 + .55 * Math.abs(cs));
      set('boca', 'd', `M${n1(mx - mw)} 170.5 Q ${n1(mx)} ${n1(179 + 3 * Math.abs(sn))} ${n1(mx + mw)} 170.5`); set('boca', 'opacity', n2(vista));
      // os dois lados do rosto: cada olho com a mancha clara, a bochecha e a sobrancelha
      [['E', -1], ['D', 1]].forEach(([L, s], i) => {
        const a = s * 31 * RAD + f, x = cx + 50 * Math.sin(a), k = lim(.5 + Math.cos(a), 0, 1);
        set('masc' + L, 'cx', n1(x)); set('masc' + L, 'rx', n1(28 * k)); set('masc' + L, 'opacity', k > .03 ? '1' : '0');
        set('olho' + L, 'transform', `translate(${n1(x + 1.5 * sn)} 141) scale(${n2(k * .96)} .96)`); set('olho' + L, 'opacity', k > .08 ? '1' : '0');
        set('cil' + L, 'd', CIL[i]);
        set('pup' + L, 'cx', n1(lim(olhar * 4 + sn * 2.5, -5, 5))); set('iris' + L, 'cx', n1(lim(olhar * 3 + sn * 1.6, -4, 4)));
        set('sob' + L, 'transform', `translate(${n1(x)} 116) scale(${n2(k)} 1)`); set('sob' + L, 'opacity', k > .1 ? '1' : '0');
        const b = s * 52 * RAD + f, kb = lim(.35 + Math.cos(b), 0, 1);
        set('cora' + L, 'cx', n1(cx + 64 * Math.sin(b))); set('cora' + L, 'rx', n1(9.5 * kb));
        // os tufos das orelhas: ficam um pouco para trás; o de longe se esconde atrás da cabeça e aparece por cima
        const t = s * 110 * RAD + f, tx = 88 * Math.sin(t), frente = Math.cos(t) > 0, sobe = -34 * Math.max(0, -Math.cos(t)) * sn * sn;
        const tr = `translate(${n1(tx - s * 88)} ${n1(sobe)})`;
        set('tufo' + L + 't', 'transform', tr); set('tufo' + L + 'f', 'transform', tr);
        set('tufo' + L + 't', 'display', frente ? 'none' : 'inline'); set('tufo' + L + 'f', 'display', frente ? 'inline' : 'none');
      });
      set('testa', 'transform', `translate(${n1(cx + 50 * sn)} 0) scale(${n2(Math.max(0, cs))} 1)`);
      set('topete', 'transform', `translate(${n1(7 * sn)} 0)`); set('gorro', 'transform', `translate(${n1(8 * sn)} 0)`);
      set('luz', 'cx', n1(119 + 30 * sn)); set('luz', 'transform', `rotate(${n1(-24 + 14 * sn)} ${n1(119 + 30 * sn)} 86)`);
      // o cabelo escuro da nuca: a parte da cabeça que já é "de trás" (do meridiano das orelhas para lá)
      const R = 74, rm = R * Math.abs(cs), lado = sn >= 0 ? 0 : 1;      // (olhando para a direita, a nuca aparece pela esquerda)
      const nuca = Math.abs(ang) < 1 ? '' : `M150 58 A ${R} ${R} 0 0 ${lado} 150 206 A ${n1(Math.max(.5, rm))} ${R} 0 0 ${cs > 0 ? 1 - lado : lado} 150 58 Z`;
      set('nuca', 'd', nuca);
    }
    return { svg, por };
  }

  const giros = {};
  const suave2 = u => { u = lim(u, 0, 1); return u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); };
  const passaVolta = u => { u = lim(u, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // passa um pouco do ponto e volta
  const norma = a => { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; };
  function giro(nome, el) {
    const G = giros[nome]();
    el.style.position = el.style.position || 'relative';
    const caixa = document.createElement('div');
    caixa.style.cssText = 'position:absolute;inset:0;transform-origin:50% ' + (G.pe * 100) + '%';
    el.appendChild(caixa);
    const camada = (estilo) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + (estilo || 'inset:0'); caixa.appendChild(d); return d; };
    const eFrente = camada(), eLado = camada(G.ladoCss), eCostas = camada();
    // (os três corpos são VIVOS: o de frente é o boneco de sempre, com as poses e a fala; o de lado é o que anda)
    const frente = G.frente(eFrente), fim = [frente, G.costas(eCostas)];
    const lado = G.lado(eLado);
    const cabecas = [];
    [eFrente, eLado, eCostas].forEach(e => { e.querySelectorAll('[data-p="cab"], [data-p="cabArte"]').forEach(c => cabecas.push(c)); e.querySelectorAll('svg').forEach(s => { s.style.overflow = 'visible'; }); e.style.transformOrigin = '50% 100%'; });
    let puroAntes = null;
    eFrente.style.transformOrigin = eCostas.style.transformOrigin = (G.meioX * 100) + '% 100%';
    const cab = cabecaGira(G.C, G.rosto);
    const eCab = camada();
    eCab.innerHTML = `<svg viewBox="${G.viewBox}" xmlns="${NS}" style="display:block;width:100%;height:100%;overflow:visible"><g transform="${G.cabT}">${cab.svg}</g></svg>`;
    const st = { corpo: 0, cab: 0, olhar: 0 };
    let raf = 0, vivo = true;
    function por() {
      const a = Math.abs(st.corpo), aperta = d => 1 - .4 * Math.pow(Math.min(1, d / 52), 1.5), some = (x, de) => suave((x - de) / 9);
      // (o desenho que chega aparece POR CIMA do que sai, que continua inteiro até o fim: nunca ficam os dois meio
      // transparentes, deixando ver o fundo através do corpo)
      const oF = a < 51 ? 1 : 0, oL = a < 51 ? some(a, 42) : a < 141 ? 1 : 0, oC = some(a, 132);
      eFrente.style.opacity = oF; eFrente.style.transform = `scaleX(${aperta(a)})`; eFrente.style.display = oF > .01 ? '' : 'none';
      eCostas.style.opacity = oC; eCostas.style.transform = `scaleX(${aperta(180 - a)})`; eCostas.style.display = oC > .01 ? '' : 'none';
      eLado.style.opacity = oL; eLado.style.transform = `scaleX(${aperta(Math.abs(a - 90))})`; eLado.style.display = oL > .01 ? '' : 'none';
      lado.virar(st.corpo < 0 ? -1 : 1);
      // parado numa vista inteira (frente, lado ou costas), vale a cabeça do próprio desenho (a de frente tem as
      // expressões e fala; a de lado balança com o passo); no meio da virada, a cabeça que gira
      const puro = Math.abs(st.cab - st.corpo) < .5 && [0, 90, 180].some(v => Math.abs(a - v) < .5);
      if (puro !== puroAntes) { puroAntes = puro; cabecas.forEach(c => { c.style.display = puro ? '' : 'none'; }); eCab.style.display = puro ? 'none' : ''; }
      if (!puro) cab.por(eCab, st.cab, st.olhar);
    }
    por();
    const api = {
      el, andante: lado, frente,
      /** uma voltinha inteira no lugar (360°), com um pulinho só */
      voltinha(ms = 760) {
        cancelAnimationFrame(raf);
        const t0 = performance.now();
        return new Promise(ok => {
          const passo = agora => {
            if (!vivo) return ok();
            const u = lim((agora - t0) / ms, 0, 1), giroU = suave2(u);
            st.corpo = norma(360 * giroU); st.cab = norma(360 * giroU + 28 * Math.sin(Math.PI * u));
            const agacha = u < .12 ? Math.sin(Math.PI * u / .12) * .06 : u > .9 ? Math.sin(Math.PI * (u - .9) / .1) * .07 : 0;
            caixa.style.transform = `translateY(${n1(-G.pulo * 2.2 * Math.sin(Math.PI * lim((u - .1) / .8, 0, 1)))}px) scale(${n2(1 + agacha * .6)}, ${n2(1 - agacha)})`;
            por();
            if (u < 1) raf = requestAnimationFrame(passo); else { st.corpo = st.cab = 0; caixa.style.transform = ''; por(); ok(); }
          };
          raf = requestAnimationFrame(passo);
        });
      },
      /** o corpo e a cabeça no mesmo ângulo, já */
      angulo(a) { st.corpo = st.cab = norma(a); por(); },
      /** só a cabeça (olhar para o lado sem virar o corpo: até uns 70° para cada lado) */
      cabeca(a) { st.cab = norma(st.corpo + lim(norma(a - st.corpo), -70, 70)); por(); },
      olha: () => st.corpo,
      /** A virada em ordem: os olhos espiam, a cabeça gira (passa do ponto e volta), o corpo vai atrás com um passinho. */
      virar(para, ms = 620) {
        cancelAnimationFrame(raf);
        const de = st.corpo, deCab = st.cab, d = norma(para - de), dCab = norma(para - deCab), t0 = performance.now(), s = Math.sign(d) || 1;
        return new Promise(ok => {
          const passo = agora => {
            if (!vivo) return ok();
            const u = lim((agora - t0) / ms, 0, 1);
            st.olhar = s * (u < .25 ? u / .25 : 1 - suave((u - .25) / .6));
            st.cab = deCab + dCab * passaVolta(lim((u - .06) / .62, 0, 1));
            st.corpo = de + d * suave2((u - .22) / .7);
            st.cab = st.corpo + lim(st.cab - st.corpo, -75, 75);
            // o passinho: agacha um nada, sobe, cai e assenta
            const up = lim((u - .2) / .62, 0, 1), alto = Math.sin(Math.PI * up), agacha = u < .2 ? Math.sin(Math.PI * u / .2) * .05 : up > .86 ? Math.sin(Math.PI * (up - .86) / .14) * .06 : 0;
            caixa.style.transform = `translateY(${n1(-G.pulo * alto)}px) scale(${n2(1 + agacha * .6)}, ${n2(1 - agacha)})`;
            por();
            if (u < 1) raf = requestAnimationFrame(passo); else { st.corpo = st.cab = norma(para); st.olhar = 0; caixa.style.transform = ''; por(); ok(); }
          };
          raf = requestAnimationFrame(passo);
        });
      },
      destruir() { vivo = false; cancelAnimationFrame(raf); fim.concat([lado]).forEach(b => { try { if (b && b.destruir) b.destruir(); } catch (e) { /* ok */ } }); },
    };
    return api;
  }
  /** o giro da Pipoca: a de frente e a de costas são as de js/pipoca.js; a de lado é a que anda */
  giros.pipoca = () => ({
    C: PC.pipoca.cores, rosto: { cilios: 2 }, viewBox: '0 0 250 270', cabT: 'translate(12 -18.3) scale(.82) translate(0 14)', pe: 263 / 270, meioX: 135 / 250, pulo: 9,
    larg: 250 / 270,
    ladoCss: 'left:5.4%;top:-6.78%;width:98.4%;height:109.33%',
    frente: el => PC.pipoca.criar(el, { pose: 'normal' }),
    costas: el => { const b = PC.pipoca.costas(el); el.lastElementChild.style.cssText += ';width:100%;height:100%'; const pin = el.querySelector('[data-p="pincel"]'); if (pin) pin.style.display = 'none'; return b; },
    lado: el => criar('pipoca', el),
  });

  // ======================================================================== a pele da Pipoca (no espaço 300 × 360, chão em y = 343)
  peles.pipoca = () => {
    const C = PC.pipoca.cores, cont = `stroke="${T}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const CORPO = 'M150 206 C 180 206 198 236 198 270 C 198 302 180 318 150 318 C 120 318 102 302 102 270 C 102 236 120 206 150 206 Z';
    const id = 'pb' + (++uid);
    return {
      viewBox: '0 0 300 360', chao: 343, sombra: 86, escala: .6,
      medidas: { larg: 300 * .82 / 270, alt: 360 * .82 / 270, pe: 343 / 360 },     // (no mesmo tamanho da Pipoca de frente: PC.pipoca usa 250 × 270 com a escala .82)
      quadril: [150, 298], tornozelo: 327, perna: [18, 17], larguraPerna: 21, corPerna: C.pelo,
      ombro: [150, 229], braco: [30, 28], larguraBraco: 17, corBraco: C.pelo, pescoco: [150, 210],
      passada: 34, ciclo: .42, balanco: 3.2, levanta: 10,
      pe: `<ellipse cx="10" cy="8" rx="23" ry="11.5" fill="${C.pele}" ${cont}/><path d="M23 2 v 5.4 M15 4 v 5.4" fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>`,
      mao: Dd.mao('mao', C.pele, C.peleEscura),
      corpo: `<defs><clipPath id="${id}"><path d="${CORPO}"/></clipPath></defs><path d="${CORPO}" fill="${C.pelo}" ${cont}/>` +
        `<path d="M160 246 q 4 -5 9 -1 q 4 -5 9 1 q 5 -2 8 4 C 197 258 202 272 202 284 C 202 304 188 316 168 316 C 160 306 157 290 157 272 C 157 260 157 252 160 246 Z" fill="${C.creme}" clip-path="url(#${id})"/>` +
        `<path d="${CORPO}" fill="none" ${cont}/><ellipse cx="128" cy="262" rx="8" ry="16" fill="#fff" opacity=".16"/>`,
      cabeca: `<g transform="translate(0 14)">${cabecaDeLado(C, { cilios: 2 })}</g>`,
      rabo: { d: raboDe(134, 298, 1), cor: C.pelo, aneis: C.escuro, w: 17, traco: '10 18' },
    };
  };

  PC.andante = { criar, registrar(nome, fn) { peles[nome] = fn; }, nomes: () => Object.keys(peles), cabecaDeLado, raboDe, virada,
    giro, cabecaGira, registrarGiro(nome, fn) { giros[nome] = fn; } };
})();
