/* Mundo da Pipoca — minijogo de COZINHAR: as RECEITAS e a REAÇÃO de quem prova (COZINHAR.md, seção 7).
   Formato C: a cozinha é livre; qualquer prato é aceito. O prato servido é olhado de dois jeitos:
     PC.cozinhar.receitas.reacao(pecas)      como a Pipoca reage: 'vazio' | 'pimenta' | 'queimado' | 'cru' | 'sal' | 'maluca' | 'delicia'
     PC.cozinhar.receitas.reconhecer(pecas)  qual receita do caderno é (ou null): só vale a que foi bem feita
   pecas = os pedaços que estão no prato (os de mundo.js: ing, forma, ck, sal, pimenta).
     PC.cozinhar.receitas.sucoBom(ings)      o suco do copo (os ingredientes que foram batidos) ficou bom?
     (cada receita tem `passos`: o passo a passo em IMAGENS que a plaquinha mostra. Cada passo = [[o que se pega], onde
      se põe]; os nomes são ingredientes ('ovo', 'pao:fatia') ou as figurinhas de tela.js (ICONES): 'frigideira', 'cortar'...)
     PC.cozinhar.receitas.LISTA              as receitas do caderno, na ordem em que são pedidas: { id, nome, tem, como, prato() }
     PC.cozinhar.receitas.TEXTO              o que a plaquinha diz em cada reação (para os pais lerem)
     PC.cozinhar.receitas.feitas(), marcar(id), proximoPedido()   o caderno, guardado no aparelho */
(function () {
  'use strict';
  const PC = window.PC, COZ = PC.cozinhar;
  const CHAVE = 'cozinharReceitas';

  /** o estado de um pedaço para quem come: o lado mais cozido manda (queimou de um lado, está queimado) */
  const cozido = p => Math.max(p.ck[0], p.ck[1]);
  /** quem não pode ir cru para o prato (o resto come-se cru: tomate, banana, queijo, pão, cenoura, manteiga) */
  const PRECISA_COZINHAR = { bife: 1, ovo: 1, panqueca: 1, batata: 1, milho: 1, cebola: 1 };

  function reacao(pecas) {
    if (!pecas.length) return 'vazio';
    const pimenta = pecas.reduce((s, p) => s + p.pimenta, 0), sal = pecas.reduce((s, p) => s + p.sal, 0);
    if (pimenta >= 6) return 'pimenta';
    const queimados = pecas.filter(p => cozido(p) >= 3.6).length;
    if (queimados * 2 >= pecas.length) return 'queimado';
    if (pecas.some(p => PRECISA_COZINHAR[p.ing] && cozido(p) < 1.6) || pecas.some(p => p.forma === 'inteiro' && p.ing !== 'banana' && p.ing !== 'tomate')) return 'cru';
    if (sal >= 9) return 'sal';
    const tem = id => pecas.some(p => p.ing === id);
    if (tem('banana') && (tem('bife') || tem('cebola') || tem('ovo') || tem('tomate')) || (tem('milho') && tem('bife'))) return 'maluca';
    return 'delicia';
  }

  /* As receitas do caderno. tem(c) recebe a contagem do que está no prato: c.bife, c.ovoFrito, c.ovoMexido, c.total...
     A ordem é a dos pedidos: das mais fáceis para as que juntam mais coisas. */
  const I = id => COZ.ING[id];
  const em = (x, y, s, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${s}</g>`;
  const LISTA = [
    { id: 'ovoFrito', passos: [[['oleo'], 'frigideira'], [['ovo'], 'frigideira']], nome: 'ovo frito', tem: c => c.ovoFrito && c.tipos === 1,
      como: 'Acenda o fogo, ponha um pouco de óleo ou manteiga na frigideira e solte um ovo em cima dela. Quando a clara ficar branca, leve para o prato.',
      prato: () => em(0, 0, I('ovo').pedaco(2), .78) },
    { id: 'ovoMexido', passos: [[['ovo'], 'frigideira'], [['colher'], 'frigideira']], nome: 'ovo mexido', tem: c => c.ovoMexido && c.tipos === 1,
      como: 'Solte um ovo na frigideira quente e mexa com a colher de pau enquanto ele ainda está mole.',
      prato: () => em(0, 0, I('ovo').mexido(2), .9) },
    // (o suco não vai no prato: vai no copo. Quem olha é sucoBom(), não tem())
    { id: 'suco', passos: [[['banana', 'cenoura'], 'liquidificador'], [['liquidificador'], 'copo']], nome: 'suco', tem: () => false,
      como: 'No preparo, corte uma banana, uma cenoura ou um tomate e ponha os pedaços no liquidificador. Toque nele para bater: o suco vai para o copo da mesa. Na mesa, toque a sineta.',
      prato: () => em(-8, 6, COZ.arte.copo('#FFB84A'), 1.25) },
    { id: 'paoNaChapa', passos: [[['pao'], 'cortar'], [['manteiga'], 'frigideira'], [['pao:fatia'], 'frigideira']], nome: 'pão na chapa', tem: c => c.pao && c.tipos === 1,
      como: 'Corte o pão na tábua (toque nele ou passe a faca), ponha manteiga na frigideira quente e doure as fatias dos dois lados.',
      prato: () => em(-28, -8, I('pao').pedaco(2), .9, -15) + em(30, 12, I('pao').pedaco(2), .9, 20) },
    { id: 'pipoca', passos: [[['oleo', 'milho'], 'panela'], [['tampa'], 'panela']], nome: 'pipoca', tem: c => c.milho && c.tipos === 1,
      como: 'Ponha óleo e despeje o milho na panela, tampe e acenda o fogo. Quando parar de estourar, sirva.',
      prato: () => [[-30, -18], [8, -30], [34, 0], [-10, 8], [-38, 20], [16, 30]].map(([x, y]) => em(x, y, I('milho').pedaco(2), 1.1)).join('') },
    { id: 'bifeAcebolado', passos: [[['cebola'], 'cortar'], [['oleo', 'bife:fatia', 'cebola:fatia'], 'frigideira'], [['espatula'], 'frigideira']], nome: 'bife acebolado', tem: c => c.bife && c.cebola && c.tipos === 2,
      como: 'Corte a cebola na tábua. Frite o bife com óleo, virando com a espátula, e doure a cebola junto.',
      prato: () => em(-6, 0, I('bife').pedaco(2), .78, -10) + em(30, -24, I('cebola').pedaco(2), .7) + em(-34, 26, I('cebola').pedaco(2), .7) },
    { id: 'batataFrita', passos: [[['batata'], 'palitos'], [['oleo', 'batata:palito'], 'frigideira'], [['espatula'], 'frigideira']], nome: 'batata frita', tem: c => c.palito && c.palito === c.batata && c.tipos === 1,
      como: 'Ponha a batata inteira na tábua e aperte o cortador de palitos em cima dela. Frite os palitos com óleo, mexendo, até dourarem.',
      prato: () => [[-22, -26, 12], [16, -22, -24], [-4, -4, 64], [24, 6, 96], [-28, 14, -12], [6, 28, 30]].map(([x, y, g]) => em(x, y, I('batata').palito(2), .78, g)).join('') },
    { id: 'batataDourada', passos: [[['batata'], 'cortar'], [['oleo', 'batata:fatia'], 'frigideira'], [['espatula'], 'frigideira']], nome: 'batata dourada', tem: c => c.batata && !c.palito && c.tipos === 1,
      como: 'Corte a batata em rodelas e frite com óleo, virando, até ficar dourada.',
      prato: () => [[-28, -20], [26, -22], [0, 14], [-34, 30], [34, 30]].map(([x, y], k) => em(x, y, I('batata').pedaco(2), .75, k * 40)).join('') },
    { id: 'queijoQuente', passos: [[['pao', 'queijo'], 'cortar'], [['pao:fatia', 'queijo:fatia'], 'frigideira']], nome: 'queijo quente', tem: c => c.pao && c.queijo && c.tipos === 2,
      como: 'Corte o pão e o queijo. Doure o pão na frigideira e derreta o queijo junto. Leve os dois para o prato.',
      prato: () => em(0, 6, I('pao').pedaco(2), 1.1) + em(4, -4, I('queijo').pedaco(2), .62) },
    { id: 'legumes', passos: [[['tomate', 'cenoura'], 'cortar'], [['oleo', 'tomate:fatia', 'cenoura:fatia'], 'frigideira']], nome: 'legumes salteados', tem: c => !c.bife && !c.ovo && !c.pao && ['tomate', 'cenoura', 'batata', 'cebola'].filter(k => c[k]).length >= 2 && c.tipos <= 4 && !c.banana && !c.milho && !c.queijo && !c.panqueca,
      como: 'Corte dois ou mais legumes (tomate, cenoura, batata, cebola) e doure tudo junto na frigideira.',
      prato: () => em(-30, -18, I('tomate').pedaco(2), .7) + em(28, -22, I('cenoura').pedaco(2), .9) + em(-4, 22, I('batata').pedaco(2), .7) + em(36, 22, I('cebola').pedaco(2), .6) },
    { id: 'omelete', passos: [[['queijo', 'tomate'], 'cortar'], [['ovo'], 'frigideira'], [['colher'], 'frigideira'], [['queijo:fatia', 'tomate:fatia'], 'frigideira']], nome: 'omelete de queijo e tomate', tem: c => c.ovo && c.queijo && c.tomate && c.tipos === 3,
      como: 'Faça ovo mexido e junte na frigideira o queijo e o tomate cortados.',
      prato: () => em(-8, 0, I('ovo').mexido(2), .9) + em(34, -22, I('tomate').pedaco(2), .55) + em(30, 26, I('queijo').pedaco(2), .45) },
    { id: 'panquecaDeBanana', passos: [[['banana'], 'cortar'], [['manteiga', 'massa'], 'frigideira'], [['espatula'], 'frigideira'], [['banana:fatia'], 'frigideira']], nome: 'panqueca de banana', tem: c => c.panqueca && !c.bolo && c.banana && c.tipos === 2,
      como: 'Despeje a massa na frigideira quente com manteiga. Quando firmar, vire com um tranco na frigideira ou com a espátula. Doure a banana em rodelas.',
      prato: () => em(0, 0, I('panqueca').pedaco(2), .78) + em(-18, -12, I('banana').pedaco(2), .8) + em(20, 4, I('banana').pedaco(2), .8) + em(-6, 24, I('banana').pedaco(2), .8) },
    { id: 'bolo', passos: [[['ovo', 'banana'], 'tigela'], [['massa'], 'forno']], nome: 'bolo', tem: c => c.bolo && c.tipos === 1,
      como: 'No preparo, ponha um ovo e uma banana na tigela e toque nela para fazer a massa. No fogão, puxe a massa da gaveta de baixo e leve até o forno. Quando o bolo dourar, toque no forno.',
      prato: () => em(0, 0, I('panqueca').bolo(2), 1.05) },
  ];
  /** o suco é bom quando só tem fruta ou legume de suco; com outra coisa junto, é uma mistura maluca */
  const DE_SUCO = { banana: 1, cenoura: 1, tomate: 1 };
  const sucoBom = ings => ings.length > 0 && ings.every(i => DE_SUCO[i]);

  /** conta o que tem no prato (a manteiga e o que derreteu nela não contam como ingrediente do prato) */
  function contar(pecas) {
    const c = { total: 0, tipos: 0 };
    pecas.forEach(p => {
      if (p.ing === 'manteiga') return;
      if (!c[p.ing]) { c[p.ing] = 0; c.tipos++; }
      c[p.ing]++; c.total++;
      if (p.forma === 'bolo') c.bolo = (c.bolo || 0) + 1;
      if (p.forma === 'palito') c.palito = (c.palito || 0) + 1;
      if (p.ing === 'ovo') { const k = p.forma === 'mexido' ? 'ovoMexido' : 'ovoFrito'; c[k] = (c[k] || 0) + 1; }
    });
    return c;
  }
  function reconhecer(pecas) {
    const r = reacao(pecas);
    if (r !== 'delicia' && r !== 'sal') return null;
    const c = contar(pecas);
    return LISTA.find(q => q.tem(c)) || null;
  }

  const TEXTO = {
    vazio: 'O prato está vazio! Ponha a comida nele e toque a sineta.',
    pimenta: 'Uuuh, quanta pimenta! A Pipoca soltou fogo!',
    queimado: 'Croc! Queimou. A Pipoca provou assim mesmo.',
    cru: 'Ih, ainda está cru! Deixe mais um pouco no fogo.',
    sal: 'Ficou salgado! Mas a Pipoca comeu tudo.',
    maluca: 'Que mistura maluca! A Pipoca achou graça.',
    delicia: 'Hmmm, que delícia!',
    suco: 'Glup, glup! Que suco gostoso!',
    sucoMaluco: 'Que suco maluco! A Pipoca fez careta e riu.',
  };

  const feitas = () => Object.assign({}, PC.dados.extra(CHAVE) || {});
  /** guarda a receita no caderno; devolve true se era nova */
  function marcar(id) { const f = feitas(); if (f[id]) return false; f[id] = true; PC.dados.extra(CHAVE, f); return true; }
  /** o pedido de agora: a primeira receita que ainda não está no caderno (todas feitas: nenhuma) */
  const proximoPedido = () => { const f = feitas(); return LISTA.find(q => !f[q.id]) || null; };

  COZ.receitas = { LISTA, TEXTO, reacao, reconhecer, sucoBom, contar, feitas, marcar, proximoPedido, obter: id => LISTA.find(q => q.id === id) || null };
})();
