# Minijogo de cozinhar — proposta detalhada (para aprovar)

Estado: **primeira versão construída em 30/11/2026** (aprovado pela dona, com o caderno de receitas, os 12 ingredientes e a Pipoca de avental). Abre pelo **botão de brincar** que aparece em cima do fogão da casa quando a Pipoca chega perto, ou direto por `#tela=cozinhar`. O que ficou pronto e o que falta está na seção 12, no fim.

## Em uma frase

A criança mergulha no fogão da Pipoca, visto de cima, e cozinha de verdade com os dedos: a comida escorrega, pula e vira na frigideira como comida, doura com o calor, queima e solta fumaça se ficar demais, e no fim a Pipoca prova e reage.

---

## 1. A cena

Tudo numa tela só (1600 × 900), vista de cima, sem rolar.

| Zona | O que tem |
|---|---|
| **Meio-esquerda: o fogão** | tampo branco esmaltado com **2 bocas** grandes (grelha de ferro preta). Embaixo de cada boca, o **botão do fogo** (apagado, baixo, alto). A **frigideira** começa numa boca e a **panela** na outra |
| **Direita: a bancada** | a **tábua de cortar** de madeira, com a faca ao lado; o **prato de servir** |
| **Em cima: o varão** | os utensílios pendurados (**colher de pau**, **espátula**, **tampa**) e a prateleirinha com **sal**, **pimenta**, o vidro de **óleo** e a **manteiga** |
| **Embaixo: a gaveta** | os ingredientes em fila (igual ao baú da casa): arrasta para cima para usar |
| **Canto de baixo, à esquerda** | a **Pipoca** espiando por cima da bancada, de avental: ela cheira, torce, tosse com a fumaça e pede para provar |
| **Canto de cima, à esquerda** | o botão de voltar para a casa |
| **Alto, no meio** | a plaquinha com o pedido da história (quando houver) |
| **Canto de baixo, à direita** | a **sineta de "pronto"** (serve o prato) e a **lixeirinha** (para recomeçar) |

**Tamanhos para dedos pequenos:** tudo o que se pega tem pelo menos 120 px. A frigideira tem uns 300 px.

## 2. O visual (como vai ficar bonito)

- **Mesmo traço do jogo**, mais rico: contorno roxo-escuro, formas arredondadas, mas com 2 ou 3 tons por material, brilhos e sombras macias.
- **Materiais reconhecíveis:**
  - frigideira preta antiaderente, com brilho em meia-lua e cabo de madeira;
  - panela de inox com duas alças e reflexo;
  - tampa de vidro com vapor embaçando por dentro;
  - tábua com veios de madeira e marquinhas de faca;
  - pano de prato xadrez no canto.
- **Luz de cima, à esquerda:** toda coisa tem sombra para baixo e para a direita. Quando a frigideira é levantada, a sombra se afasta e cresce (dá a altura).
- **O fogo:** chamas azuis com pontinhas laranja, em coroa, tremendo. No fogo alto, elas aparecem em volta da frigideira e o fundo dela ganha um brilho quente.
- **Cada ingrediente tem 5 desenhos de verdade**, não só "escurecer":

| Estado | Bife | Ovo | Pão | Batata em rodelas |
|---|---|---|---|---|
| cru | vermelho, com a gordura branca | clara transparente, gema brilhante | macio, claro | amarelo-claro, úmido |
| selando | rosado, bordas acinzentadas | clara ficando branca nas bordas | começa a secar | bordas translúcidas |
| **no ponto** | dourado-marrom com brilho de suco | clara branca, borda rendada dourada | dourado com manteiga brilhando | dourada, crocante |
| tostado | marrom-escuro, bordas quase pretas | borda marrom, gema opaca | marrom, com manchas escuras | marrom com bolhas |
| queimado | preto, rachado, opaco | preto com furos | carvão | preta e encolhida |

  A passagem de um estado para o outro é suave (um desenho aparece por cima do outro aos poucos).

## 3. O que se pode fazer (os gestos)

| Gesto | O que acontece |
|---|---|
| **Arrastar um ingrediente** da gaveta | ele vem na ponta do dedo, balançando; solto perto da frigideira, da panela ou da tábua, cai lá dentro |
| **Cortar** (passar a faca, ou o dedo, por cima do que está na tábua) | cada passada faz um corte onde passou; as fatias se separam com um pulinho. Tomate solta gotinhas; a cebola faz a Pipoca chorar de mentirinha |
| **Quebrar o ovo** (bater na beirada da frigideira ou da panela) | 1ª batida: racha; 2ª: abre, e a clara e a gema escorrem tremendo |
| **Ligar o fogo** (tocar no botão) | apagado → baixo → alto → apagado; a chama acende com um "fuuu" |
| **Pôr óleo ou manteiga** | o óleo escorre num fio e se espalha; a manteiga derrete devagar, deixando uma poça brilhante |
| **Segurar e mexer a frigideira** | ver a seção 4 (a física) |
| **Mexer com a colher de pau** | a colher empurra a comida de verdade; em líquido, faz um redemoinho que leva o que boia |
| **Virar com a espátula** | passar por baixo de um pedaço e levantar: ele vira e mostra o outro lado. Apertar em cima: amassa (o hambúrguer chia mais) |
| **Temperar** (chacoalhar o saleiro em cima) | os grãozinhos caem por onde o saleiro passa e ficam à vista na comida |
| **Tampar** | a tampa embaça; com pipoca, ela pula; com água fervendo, treme e tilinta |
| **Servir** (levar a frigideira até o prato e inclinar, ou arrastar a comida) | a comida escorrega para o prato |
| **Pronto** (tocar a sineta) | a Pipoca prova (seção 7) |

**Dois dedos ao mesmo tempo funcionam:** dá para segurar a frigideira com um e mexer com a colher com o outro. Com um dedo só também dá para fazer tudo.

## 4. A física (a comida se comporta como comida)

Um motorzinho de física próprio, feito para esta cena (sem biblioteca), vista de cima.

**A frigideira na mão**
- Ela **segue o dedo com peso**: atrasa um pouquinho e passa do ponto de leve quando para.
- Tirada do fogo, ela "sobe": cresce 4%, a sombra se afasta e o chiado diminui. Solta perto de uma boca, encaixa nela.
- **A comida tem inércia.** Se a frigideira anda devagar, a comida vai junto. Se anda depressa, a comida **escorrega para o lado contrário**, bate na borda, gira e volta.
- **Sacudir** para lá e para cá faz os pedaços rolarem, girarem e se misturarem.
- **Um tranco forte** (puxar e parar) faz a comida **pular**: ela sobe (cresce, a sombra se solta), **vira no ar** e cai de novo. Se a frigideira não estiver embaixo, cai no fogão ou na bancada.
- **Nada se perde:** o que cai fora dá um pulinho de volta para a bancada depois de 2 segundos, e pode ser pego de novo.
- **Inclinar para servir:** sobre o prato, a comida escorrega para fora pela borda de baixo.

**Cada comida do seu jeito**

| Comida | Como se comporta |
|---|---|
| **Fatias e rodelas** | leves: escorregam fácil, giram, batem umas nas outras, amontoam quando são muitas |
| **Bife, hambúrguer** | pesados: precisam de um movimento mais forte; sem óleo, **grudam**; queimados, grudam de vez |
| **Ovo cru** | gelatina: a clara estica e treme, a gema vai atrasada atrás dela. Mexido com a colher enquanto mole, vira ovo mexido (grumos). Parado, firma e vira ovo frito, que passa a escorregar inteiro |
| **Pipoca** | o grão é pesadinho; estourada fica leve e quica muito. Sem tampa, pula para fora por toda a cozinha |
| **Manteiga** | o cubo escorrega depressa e vai sumindo, deixando um rastro brilhante |
| **Líquidos** (água, massa de panqueca) | balançam para o lado contrário do movimento; rápido demais, **derramam** pela borda, e o que cai na boca acesa chia e vira vapor |
| **Massa de panqueca** | escorre e se espalha em disco; cozinhando, firma. Aí dá para jogar para cima e ela vira inteira |

**Limites, para rodar bem em aparelho fraco:** até 24 pedaços por panela e 40 na cena.

## 5. O calor (o que o fogo faz)

- A frigideira **esquenta aos poucos** em cima da boca acesa e **esfria** fora dela. Fogo alto esquenta em 2 s; baixo, em 4 s.
- **Cada pedaço cozinha do lado que está encostado.** Virar mostra o outro lado, e é aí que aparece a surpresa (dourado ou preto).
- **Tempos pensados para criança** (fogo alto; no baixo leva o dobro):

| Tempo no fogo | Estado |
|---|---|
| 0 a 3 s | cru (só chia) |
| 3 a 8 s | selando |
| **8 a 16 s** | **no ponto** (uma janela larga, fácil de acertar) |
| 16 a 26 s | tostado (o vapor escurece: é o aviso) |
| mais de 26 s | queimado, com fumaça |

- **Com óleo ou manteiga**, doura mais bonito e não gruda. **Na água**, cozinha sem queimar; se a água secar, queima.
- **Queimar não é perder.** A comida queimada pode ser servida (a Pipoca faz careta e ri) ou ir para a lixeirinha. A frigideira fica com uma crosta, que sai com uma passada de esponja.

## 6. Efeitos: cada ação tem a sua resposta

| O que acontece | O que se vê | O que se ouve |
|---|---|---|
| Fogo aceso | coroa de chamas azuis tremendo; brilho quente no fundo da frigideira | "fuuu" e chama baixinha |
| Manteiga ou óleo esquentando | bolhinhas miúdas, brilho ondulando | chiadinho fino |
| Comida crua encosta na frigideira quente | vapor branco fino, **gotinhas de óleo pulando** em volta do pedaço | **chiado forte**, que cresce com a quantidade de comida |
| Dourando | a cor muda aos poucos; ondinhas de cheiro vão até o nariz da Pipoca | chiado médio |
| **No ponto** | brilho de suco, uma estrelinha discreta; a Pipoca lambe os beiços | um "plim" suave |
| Tostando | o vapor fica cinza-claro; as bordas escurecem | o chiado fica seco, com estalos |
| **Queimando** | **fumaça escura e grossa** sobe e se espalha (dá para abanar com o dedo); a comida fica preta e racha; a Pipoca tosse e abana com a luva | estalos secos, tosse da Pipoca |
| Tirar a frigideira do fogo | o vapor diminui em 1 s | o chiado some aos poucos |
| Água esquentando → fervendo | bolhinhas no fundo → bolhas grandes estourando, vapor farto | borbulhar crescente |
| Pipoca estourando | os grãos tremem e estouram um a um, pulando; a tampa levanta | "poc, poc, poc-poc-poc" |
| Sacudir a frigideira | os pedaços rolam; riscos de movimento curtos | raspado de metal na grelha |
| Comida pulando e caindo | sombra se solta, vira no ar, cai com respingo de óleo | "flop" e chiado de novo |
| Cortar | o corte abre; a fatia cai; gotinhas | "tchac" na tábua |
| Quebrar o ovo | a rachadura, depois a casca abre em duas | "crec" |
| Temperar | grãozinhos caindo e ficando na comida | "tic-tic-tic" |
| Derramar líquido na chama | nuvem de vapor branco | "tsssss" |

**Os sons** são feitos no próprio jogo, como os outros (sem arquivos e sem gerar áudio de voz). O chiado é um som contínuo cujo volume acompanha quanta comida está fritando.

## 7. Servir e a reação

1. A criança põe a comida no prato e toca a **sineta**.
2. A cena fecha no prato e a **Pipoca prova** (por enquanto ela; quando os pais existirem, quem estiver em casa prova também).
3. A reação depende do que está no prato:

| O prato | A reação |
|---|---|
| no ponto | olhos brilhando, "hmmm!", dancinha |
| cru | careta engraçada, língua para fora |
| queimado | morde, faz "croc", solta uma fumacinha pela boca e ri |
| muita pimenta | fica vermelha, sai foguinho, corre para beber água |
| muito sal | boca franzida, treme |
| mistura maluca (banana com cebola) | cara de dúvida, prova de novo, gargalhada |
| prato vazio | olha para o prato, olha para a criança, levanta os ombros |

4. Volta para a casa: o prato aparece em cima da mesa da cozinha.

**O pedido (formato C):** quando a história pede ("o Papai quer ovo mexido"), a plaquinha mostra o pedido com o desenho do prato e o "Como fazer" para os pais. **Qualquer prato é aceito.** Se for o pedido, a festa é maior e a missão é cumprida. Se não for, a reação é a do prato, e o pedido continua lá, sem bronca.

**Caderno de receitas** (sugestão): cada prato reconhecido ganha uma página com o desenho dele. Isso dá vontade de descobrir os outros.

- **Pratos da primeira versão:**
  - ovo frito;
  - ovo mexido;
  - omelete com queijo e tomate;
  - pão na chapa;
  - queijo quente;
  - bife acebolado;
  - batata dourada;
  - legumes salteados;
  - pipoca;
  - panqueca de banana.

## 8. O que entra na primeira versão

- **Ingredientes (12):** ovo, pão, queijo, tomate, cebola, banana, cenoura, batata, bife, milho de pipoca, manteiga e massa de panqueca. Mais a jarra de água.
- **Utensílios:** frigideira, panela com tampa, faca e tábua, colher de pau, espátula, sal, pimenta e óleo.
- **Fica para a segunda leva** (antes de a história precisar): o **liquidificador** (suco, na quinta) e o **forno com a tigela** (bolo de cenoura, no sábado).

## 9. Como será construído (por dentro)

- **Desenho:** o cenário parado (bancada, fogão, tábua) vira uma imagem só. A comida, o vapor, a fumaça e as gotinhas são desenhados numa **tela de pintura** (canvas), que aguenta muitas coisas se mexendo. As ferramentas na mão têm camada própria.
- **Fumaça e vapor:** nuvenzinhas já prontas, que crescem e somem, sem filtros de desfoque (que pesam). No máximo 120 de cada vez.
- **Meta de desempenho:** 30 quadros por segundo ou mais no aparelho fraco simulado (`--fraco`) com a frigideira cheia e fumaça. Se o aparelho não der conta, o jogo diminui sozinho as nuvenzinhas, nunca a física.
- **Toque:** o minijogo cuida dos próprios dedos, para aceitar dois ao mesmo tempo.
- **Arquivos novos:** `js/mini/` (o motor de minijogos e o botão de brincar) e `js/mini/cozinhar/` (cena, física, calor, efeitos e receitas).

## 10. Etapas, com duas paradas para você ver

1. **Folha de arte** (parada 1): a cena inteira parada e a tabela dos ingredientes nos 5 estados, numa página de teste. Você aprova o visual antes de eu ligar tudo.
2. **A física na mão:** frigideira, panela e comida, com a inércia, o pulo e o virar.
3. **O calor e os efeitos:** dourar, queimar, fumaça, chiado, fervura e pipoca.
4. **Os utensílios:** faca, ovo, colher, espátula, temperos e tampa.
5. **Servir e a reação da Pipoca**; o pedido na plaquinha; o caderno de receitas.
6. **O botão de brincar** no fogão da casa (parada 2): você joga no navegador e no celular.

Em cada etapa: tiras de quadros das animações para conferir, e a medida no aparelho fraco.

## 11. Para decidir

1. O **caderno de receitas** entra já na primeira versão?
2. Os **12 ingredientes** estão bons, ou falta algum que a Lívia adora?
3. A Pipoca usa **avental e luvinha** na cena da cozinha. Pode ser?

## 12. O que a primeira versão tem (30/11/2026)

**Arquivos** (`jogo/js/mini/cozinhar/`): `arte.js` (a cena), `ingredientes*.js` (12 ingredientes × 5 estados), `mundo.js` (física e calor, sem desenho), `efeitos.js` (vapor, fumaça, gotas), `receitas.js` (reação e caderno) e `tela.js` (a tela `cozinhar`: pinta, recebe os dedos, toca os sons). O botão de brincar fica em `telas/casa.js` (`olharMinis`, com `PC.minis`).

**Pronto:**
- a cena, com a geladeira embaixo (a pedido da dona, no lugar do baú de madeira), e a Pipoca viva de avental;
- pegar da geladeira; cortar na tábua (tocando ou com a faca); quebrar o ovo; despejar o milho e a massa; manteiga da manteigueira;
- fogo apagado, baixo e alto nas duas bocas; as panelas esquentam e esfriam;
- a física: peso da frigideira, inércia da comida, batidas na borda e entre os pedaços, pulo e virada com o tranco (ir e voltar de repente), o que cai fora fica na bancada, cada classe de comida com o seu atrito;
- cozinhar por lado (um aro mostra a cor do lado de baixo), água que ferve sem queimar, pipoca que estoura e pula para fora sem a tampa;
- efeitos: chamas, brilho quente, vapor, fumaça que o dedo abana, gotas de óleo, estrelinha do "no ponto", bolhas, tampa embaçando e tremendo;
- utensílios: colher (empurra e faz o ovo mexido), espátula (vira), faca, sal e pimenta (os grãos ficam na comida), óleo, jarra de água, tampa;
- servir levando a frigideira até o prato (ou arrastando a comida), a sineta, a Pipoca comendo e reagindo de 7 jeitos, a plaquinha com o pedido e o "Como fazer", e o caderno com 10 receitas.

**Ajustes pedidos pela dona depois de jogar (01/12/2026), feitos:**
- a pipoca só treme enquanto o grão esquenta na panela (antes continuava tremendo fora dela);
- a manteiga **derrete e vira a gordura da panela**, como o óleo, e o cubinho some: não doura nem queima mais;
- a sineta leva o **prato inteiro** até a Pipoca; ela come, reage, e o prato volta vazio;
- a **tábua se carrega**: pega-se por onde não tem comida, e parada (ou solta) por cima de uma panela ela despeja as fatias lá dentro e volta para o lugar. O legume inteiro fica na tábua;
- servir com a frigideira ou a panela ficou mais fácil: basta chegar a 150 px do prato e parar 0,3 s (ou soltar ali). Passar por cima a caminho de outro lugar não derrama nada.

**Medidas no aparelho fraco simulado (`--fraco`):** vazio 50 a 58 quadros por segundo; uso comum (4 coisas fritando com óleo, sacudindo, com fumaça) 38 a 46; o caso extremo (11 pedaços na frigideira e 6 na panela fervendo, tudo aceso) 25 a 27.

**Falta ou ficou diferente do plano:**
- não foi testado num celular de verdade, nem com dois dedos ao mesmo tempo, e os sons não foram ouvidos (o teste é sem áudio);
- o liquidificador e o forno (segunda leva);
- tocar no fogão de longe ainda não leva a Pipoca até ele (o botão só aparece com ela perto);
- líquido derramando, queijo esticando, amassar com a espátula, a cebola fazendo chorar e a crosta na frigideira não foram feitos;
- a luvinha da Pipoca não aparece; as reações usam as poses que ela já tem, com efeitos em volta (sem animação própria de "fogo pela boca");
- o pedido diz "A Pipoca quer…" (os pais ainda não existem) e segue a ordem do caderno, não a história;
- a plaquinha da cozinha é uma cópia simplificada da plaquinha de missão da escola: unificar as duas quando o motor da história puser a plaquinha na casa.

## 13. Toque: quem ganha quando há coisas juntas (01/12/2026)

A dona notou que a faca roubava o toque de tudo o que estava perto. Agora a ordem é: a tampa da panela; a comida bem debaixo do dedo; um utensílio em que o dedo encostou (a faca por último); a comida ali por perto; um utensílio ali por perto. A forma de pegar de cada utensílio é justa, do tamanho do desenho (`pegarAlgo` em `tela.js`).

## 14. A cozinha em três telas (aprovada e funcionando desde 01/12/2026)

A dona aprovou separar a cozinha, com estas escolhas:
- **Três telas:** preparo (geladeira, tábua grande, faca, liquidificador, tigela, temperos, bandeja), fogão (bandeja que chegou, duas bocas, frigideira, panela, forno de bancada, tampa, colher, espátula, prato) e mesa (a mesa posta vista de cima, o prato grande, a sineta e a Pipoca do outro lado).
- **Navegação livre:** uma seta amarela em cada beirada (com a figurinha do lugar para onde vai) e três bolinhas no alto, entre o botão de voltar e a plaquinha.
- **A bandeja leva a comida** do preparo para o fogão; o prato cheio vai do fogão para a mesa.
- **O fogo continua** enquanto a criança está em outra tela; a seta do fogão solta uma fumacinha quando algo passa do ponto.

**Ajuste da dona na tela do fogão (01/12/2026):** o que veio do preparo não chega mais numa bandeja à esquerda, e sim numa **gaveta de tábua** embaixo da tela (madeira de tábua de cortar, com puxador de corda; do mesmo jeito da gaveta da geladeira e do baú). Cada vaga tem um item em cima da sua tabuinha. Puxar um item traz a **tabuinha** com ele, que se despeja em qualquer boca do fogão ou no forno. O lugar da bandeja antiga ficou para o prato e os utensílios.

**Feito:** as peças novas e as três telas paradas em `js/mini/cozinhar/arte-telas.js` (`COZ.TELAS` = onde cada coisa fica), vistas em `jogo/teste/cozinhar-telas.html`. Fotos em `ferramentas/saida/cozinhar/tela-*.png`.
**Visual aprovado pela dona ("Aprovado, siga") e as três telas funcionando (01/12/2026).** A tela única saiu; `tela.js` foi reescrito e `mundo.js` ganhou os três lugares. Como ficou:

- **Preparo.** A geladeira dá os ingredientes (o bife já sai em pedaço; o resto, inteiro). Na tábua grande, a faca ou um toque cortam. O que se quer levar ao fogão vai para a **bandeja**: arrastando pedaço por pedaço, ou levando a tábua inteira até ela (parada por cima, a tábua inclina e despeja as fatias; o legume inteiro fica). Ovo, milho e massa vão inteiros para a bandeja.
- **Liquidificador.** Soltar coisas no copo (até 6; bife não entra) e tocar nele: treme, faz barulho de motor, o suco gira por 2,2 s e vai para o **copo**, que aparece ao lado e também na mesa. O suco é bom só com banana, cenoura e tomate; com outra coisa, é "suco maluco".
- **Tigela.** Soltar coisas nela e tocar: com ovo, vira **massa** (vai para a bandeja); sem ovo, aparece um "+ ovo" piscando por cima e a Pipoca pensa.
- **Fogão.** A **gaveta de tábua** mostra o que está na bandeja, junto por tipo (até 8 vagas). Puxar uma vaga traz a tabuinha com o grupo: parada por cima de uma panela ou do forno, despeja (o ovo quebra, o milho e a massa são despejados); solta longe, volta, e o que sobrou continua na bandeja. Comida largada em cima da gaveta também volta para a bandeja. Óleo, jarra de água e manteigueira ficam embaixo do fogão.
- **Forno.** Aceita pedaços e a massa (que lá vira **bolo**); acende sozinho, assa dos dois lados (mais devagar que a frigideira) e o que assa aparece pela janela. Um toque no forno manda tudo para o prato e apaga. Passou do ponto, sai fumaça por cima.
- **Mesa.** O prato do fogão aparece grande (a comida ganha figurinhas maiores, feitas na hora, para não borrar). A sineta serve: os pedaços voam um a um até a boca da Pipoca, ela toma o suco pelo canudo, e reage como antes.
- **Navegação.** Setas nas beiradas e bolinhas no alto, sempre livres (só travam enquanto a Pipoca come). Trocar de tela larga o que estava na mão. O mundo não para: de outra tela ouve-se o fogão mais baixo, e a seta que leva a ele ganha fumaça e pulsa quando algo passa do ponto.
- **Receitas novas:** suco e bolo (12 no caderno, em 6 colunas). O texto de ajuda da plaquinha ganhou uma linha fixa sobre a bandeja, a gaveta e a mesa.

**Por dentro.** Cada pedaço sabe a tela em que está (`p.tela`). Três imagens de fundo trocadas na hora, mais uma camada da toalha na frente da Pipoca viva (na mesa ela fica atrás da toalha). Os utensílios e a tábua grande viram figurinhas já no tamanho e no giro em que descansam, para serem copiadas ponto a ponto. As vagas da gaveta são pintadas uma vez e guardadas até o grupo mudar. Os efeitos só nascem na tela que está à vista e somem ao trocar.

**Testes.** `node ferramentas/saida/cozinhar/mundo-teste.cjs` (o mundo, sem navegador: 27 conferências). `ferramentas/saida/cozinhar/tres-telas.json` faz o caminho inteiro com toques de verdade (batata dourada, suco e bolo; fotos em `ferramentas/saida/cozinhar/tres/`). `fps-tres.json` mede com `--fraco`: preparo 53 a 59 quadros por segundo, fogão cheio 39, fogão com tudo queimando 29, mesa 53 a 60. Depuração: `PC.debug.cozinhar()` tem `tela()`, `ir(tela)`, `por(ing, forma, onde)`, `avancar(seg)`, `resumo()`.

**Ficou de fora:** tirar coisas de dentro do liquidificador ou da tigela (só batendo); mexer na comida do prato quando se está na mesa; segurar o óleo ou a jarra não foi testado com toque automático (o testador não segura parado); não foi testado no celular de verdade.

## 15. Ajustes da dona depois de jogar as três telas (01/12/2026)

- **A comida dentro do liquidificador e da tigela parece com ela mesma.** Antes era uma bola da cor do ingrediente (a cenoura virava uma bola laranja). Agora é a figurinha de verdade, encolhida: a fatia, o legume inteiro, o ovo já quebrado (`miniatura` em `tela.js`; o mundo guarda também a forma do que entrou, em `liqui.formas` e `tigela.formas`). Batendo, os pedaços ainda aparecem rodando no começo e somem conforme o suco toma a cor.
- **O despejo fica à vista.** Antes a tábua parava em cima da bandeja (e a tabuinha em cima da panela) e escondia a comida que caía: ela sumia e reaparecia embaixo. Agora a tábua grande encosta a beirada direita na beirada esquerda da bandeja, inclina, e as fatias escorregam pela madeira, uma de cada vez (a mais perto da beirada primeiro), e caem na bandeja com um pulinho. A tabuinha encosta a ponta na beirada da panela (no forno, embaixo da porta), vira essa ponta para dentro e a comida pula de lá. O ovo e as tigelinhas de milho e de massa pulam inteiros e só lá dentro quebram ou despejam. Vazia ou solta longe, a tabuinha desliza de volta para a vaga dela na gaveta (não some no lugar). Vale para onde o DEDO está: perto da bandeja ou por cima da panela, a tábua vai sozinha para o lugar de despejar.
- **Seletor de potência no lugar dos botões de girar.** Eram dois botões juntos, no meio, que giravam a cada toque (apagado, baixo, alto, apagado...): não dava para saber qual era de qual boca nem em que potência estava. Agora cada boca tem embaixo dela uma pílula com três teclas: apagado (chama cinza riscada), fogo baixo (chama pequena) e fogo alto (chama grande). Toca-se direto na que se quer, e a escolhida fica acesa e maior (`A.seletorFogo` em `arte.js`, `COZ.TELAS.fogao.seletores`).

Testes: os mesmos da seção 14 (o roteiro `tres-telas.json` foi atualizado para os seletores e ganhou fotos do despejo).

## 16. Mais ajustes da dona (01/12/2026)

- **Panela tampada:** a colher e a espátula não mexem nem viram a comida (`mexer` e `virar` em `mundo.js`).
- **Receitas em imagens.** O "?" da plaquinha não abre mais um texto: abre o passo a passo em figurinhas, cada passo numa fileira "isto + isto ➜ ali" (ex.: bolo = ovo + banana ➜ tigela; massa ➜ forno). O último passo é sempre o prato pronto ➜ sineta. Os passos ficam em `passos` de cada receita (`receitas.js`); as figurinhas são os desenhos do próprio jogo (`ICONES` e `passosDe` em `tela.js`). O texto antigo (`como`) ficou só como dica ao passar o mouse.
- **Forno.** Abre quando a comida vai entrar ou sair (a tabuinha chegando, um pedaço na mão por cima dele, um toque para tirar) e fecha sozinho. Lá dentro a comida fica deitada numa assadeira sobre a grade (vista de frente, achatada), e aparece pela janela ou pela boca aberta (`fornoDentro`, `fornoPorta` em `arte-telas.js`; `passoForno` em `tela.js`).
- **Faca.** Não inclina mais na mão: anda em pé, como descansa. Quando o meio da lâmina chega perto de um legume inteiro na tábua, ela encaixa nele sozinha (uma linha tracejada marca o corte) e corta em compasso: a lâmina balança de um lado para o outro e, a cada balanço, sai uma fatia. Afastou o dedo, desencaixa (`passoFaca` em `tela.js`). O toque no legume continua cortando.

## 17. O forno com desenhos de lado e a lixeira nova (01/12/2026)

- **A comida dentro do forno tem desenho proprio, visto de lado** (a dona nao quis o desenho de cima achatado). Estao em `js/mini/cozinhar/ingredientes-forno.js`: `COZ.ING[id].deLado = { forma: e => svg }`, com os 5 estados. A rodela e um disquinho com a face de cima e a beirada; o bife, uma posta grossa com a capa de gordura e as marcas da grelha; o ovo frito, a clara baixinha com a gema em morro; o mexido, um montinho; o queijo derrete e escorre; o bolo e a forma de aluminio com a massa que cresce. (0,0) = o apoio na assadeira. A folha com todos: foto `ferramentas/saida/cozinhar/forno/x1-folha-de-lado.png`.
- **Lixeira:** agora e um cesto de lixo verde, visto um pouco de cima, com a seta branca de "joga aqui" e o lixo aparecendo; ficou maior (1,3 no preparo, 1,15 no fogao) e a area de soltar cresceu junto.

## 18. O preparo rearrumado e o copo do liquidificador com fisica (01/12/2026, para a dona testar)

- **Arrumacao:** o sal e a pimenta ficam acima da tabua; a tigela, a direita da faca; o liquidificador, 1,3 vez maior, no canto de cima a direita (onde estavam os temperos), com o copo de suco ao lado; a bandeja desceu um pouco (`COZ.TELAS.preparo`).
- **Dentro do copo** a comida aparece no tamanho dela (nao encolhe mais; so o que nao passaria pela boca) e cai com fisica propria: bate no fundo e nas paredes de vidro e empilha (`jarra`, `passoJarra` em `tela.js`; e so para ver, quem manda no que entrou e o mundo). Batendo, tudo rodopia e some no suco.
- **Cabe pelo tamanho:** tres legumes inteiros, ou seis fatias (inteiro 1, ovo 0,6, fatia 0,5; limite 3). O que nao cabe pula para o lado e a Pipoca pensa (acontecimento `naoCoube`).

## 19. Lixeira no canto, Pipoca so na mesa, e o copo do liquidificador revisto (01/12/2026)

- **A Pipoca saiu do preparo e do fogao:** so aparece na mesa. No canto dela (embaixo, a esquerda, nas duas telas) ficou a **lixeira**, grande (1,5).
- **Esvaziar na lixeira:** tudo o que despeja pode ser levado ate ela. A tabua do preparo encosta o canto e tudo escorrega para o lixo (ate o legume inteiro); a frigideira e a panela encostam, inclinam, a comida pula para o lixo e a agua e o oleo escorrem; a tabuinha do fogao vira a ponta e joga fora o que leva. Vazias, voltam sozinhas para o lugar (`passoTabua`, `passoPanela`, `passoTabuinha` em `mundo.js`).
- **Preparo rearrumado de novo:** a tabua e a faca foram para a esquerda (onde estava a lixeira), a tigela ao lado da faca, e o liquidificador cresceu para 1,5.
- **Como cada coisa entra no copo do liquidificador** (`porNaJarra` em `tela.js`): fatias e legumes inteiros entram como sao, 10% menores; a tigelinha de MILHO nao entra, caem os graos um a um; o OVO inteiro quebra e cai a clara com a gema; a tigelinha de MASSA despeja e vira um caldo no fundo. Cabem 4 inteiros ou 8 fatias (ovo, milho e massa contam 0,6). Bife continua nao entrando.

## 20. A tampa do liquidificador abre; a tabua despeja nele; a tabua inteira conta (01/12/2026)

- **Tampa:** abre (levanta pela dobradica, do lado da alca) quando um pedaco na mao chega perto da boca do copo, quando a tabua esta despejando nele e um instante depois de cada coisa cair; batendo, fica fechada (`liquidificadorTampa` em `arte-telas.js`; `tampa` em `passoJarra`, `tela.js`).
- **A tabua despeja no liquidificador:** levada para o lado dele (em cima, a direita), encosta a beirada na boca do copo e o que couber escorrega e pula la para dentro, inclusive o legume inteiro; o que nao cabe fica na tabua (`POUSO_Q` e `cabeNoLiqui` em `mundo.js`).
- **Bug corrigido:** o lado direito da tabua nao contava como tabua (sobra de quando a faca descansava ali); a fatia que caia nele ficava "na bancada", nao ia junto e sumia debaixo da tabua. Agora a tabua inteira conta (`TAMPO`).

## 21. O copo do liquidificador enche por espaco (01/12/2026)

O limite deixou de ser por quantidade (4 inteiros ou 8 fatias). Agora cada coisa ocupa a area do desenho dela e cabe enquanto houver espaco: a soma das areas nao pode passar da area do copo com folga (`COPO_AREA`, `ocupa` em `mundo.js`) e a pilha de dentro nao pode ter chegado na boca (`m.cabeNoCopo`, em `tela.js`, que olha a fisica do copo). No teste couberam 25 rodelas de banana, ou 8 coisas misturadas (inteiras e fatias).

A cor do suco hoje e a media simples das cores dos ingredientes (`COR_DE` e `mistura` em `mundo.js`), cada item com o mesmo peso. Ideia em aberto: pesar pelo espaco que cada um ocupa e misturar como tinta, nao como luz.

## 22. Cor do suco como tinta; tampa sem abre-e-fecha; despejo sem travar (01/12/2026)

- **Cor do suco** (`mistura` em `mundo.js`): cada ingrediente pesa pelo espaco que ocupa no copo, e a mistura e feita como tinta: em cada canal vale a media geometrica das cores (75%) temperada com a media simples (25%). Um tomate inteiro com uma rodela de banana da quase vermelho; uma banana inteira com uma fatia de tomate da um pessego claro.
- **Tampa do liquidificador:** um movimento so. Abre quando algo vai entrar (pedaco na mao perto da boca, tabua chegando, coisa no ar por cima do copo ou ainda caindo la dentro) e so fecha depois de meio segundo sem nada pedindo. Antes cada motivo valia sozinho e ela abria e fechava duas vezes.
- **Despejo da tabua no liquidificador travava:** duas causas. (1) A faixa que valia para o liquidificador era so bem no alto; agora, levada para a direita, da linha do meio para cima e o liquidificador e dela para baixo e a bandeja (`DIVISA`). (2) A coisa que acabava de entrar no copo, ainda la em cima caindo, contava como pilha na boca, o copo parecia cheio e a tabua desistia; agora so conta o que ja assentou. Teste: 12 rodelas de banana entram num movimento so.

## 23. Bife e milho liberados (01/12/2026)

A dona pediu: o bife entra no liquidificador e na tigela, e o milho entra na tigela (antes eram recusados por escolha minha). Suco com bife continua sendo "suco maluco" (so banana, cenoura e tomate dao a receita de suco).

## 24. Carne em tiras, batata frita e o copo mostrando a comida como ela esta (01/12/2026)

- **A carne corta-se em tiras** (4), com a faca ou com toques, na tabua; a tira sai como o bife esta (cru ou ja cozido). Forma nova `tira` (`cortavel` e `cortar` em `mundo.js`).
- **Cortador de palitos** (utensilio novo do preparo, ao lado dos temperos): levado ate uma batata inteira na tabua, encaixa nela, aperta e ela vira 8 palitos de uma vez. Forma nova `palito` (`cortarEmPalitos`; `passoCortador` em `tela.js`). Receita nova: **batata frita** (13 no caderno); a batata dourada continua sendo a de rodelas.
- Os desenhos dos cortes novos (de cima e de lado) e o cortador estao em `ingredientes-cortes.js`.
- **No liquidificador e na tigela a comida aparece como esta:** a carne assada entra assada (antes aparecia sempre crua). O mundo guarda o estado de cada coisa que entrou (`liqui.estados`, `tigela.estados`).
- **A massa no liquidificador** parecia nao fazer nada: virava uma faixa clarinha parada no fundo. Agora um fio grosso cai da boca do copo e o caldo amarelo sobe, com a beirada mais escura e um brilho.
