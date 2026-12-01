# Escola — como cada coisa reage ao toque (especificação)

Vale para os itens de `jogo/js/escola/` e segue `CLEAN_CODE.md` §13. Cada item tem:
- **Repouso:** como ele fica parado.
- **Toque:** o que acontece, em quadros-chave (tempos em ms a partir do toque).
- **Fim:** onde ele termina.
- **Não pode:** os erros que não podem acontecer.

## Regras gerais
- **Pivôs reais.** O que balança gira no ponto em que está preso: o sino no parafuso do suporte, a mochila no gancho, a toalha na barra, o desenho na tachinha. Nunca gira no meio do desenho.
- **Origem e destino.** Água, giz, tinta e notas saem do ponto de onde viriam de verdade: o bico, a ponta do giz, a ponta do pincel, a boca do instrumento. O que cai, cai no lugar certo (a bacia, o chão, a terra) e só some depois de chegar.
- **Partículas são acabamento.** No máximo 2 ou 3, no fim, e só quando combinam: nota para som musical, gota para água, pó para areia e giz. Nada de estrelinhas e coraçõezinhos genéricos em móvel. Corações só quando a Pipoca demonstra carinho.
- **Som no impacto.** O som toca no quadro em que a coisa acontece. Os sons novos estão no topo de `som.js`: `jato(dur)`, `escorregar`, `tique(n)`, `pincel`, `apagador`, `fecho`, além de `sino`, `giz`, `chocalho`, `tambor` e `xilofone(n)`.
- **Toque durante a animação.** É ignorado, menos nos itens que ligam e desligam (torneira), em que o toque inverte o estado.
- **Volta ao repouso.** O último quadro é idêntico ao desenho de repouso, sem salto. Para isso, use animações com `fill: 'none'` que terminam no valor do repouso, ou troque de desenho no fim.
- **Desempenho.** Anime só `transform` e `opacity`, sempre em grupos pequenos (o item tocado). A exceção são os traços que se desenham (giz, pincel e o jato de água), com `pathLength="1"` e `stroke-dashoffset`. O que se redesenha é um caminho só e por menos de 1 s.
- **Conferência.** Cada item tem sua tira de quadros, feita com o passo `quadros` do testador. Antes da tira, chame `PC.debug.casa.esconderVisitas()` para a Capi não ficar na frente.

---
## SALA (`sala.js`)

**sino** (preso)
- **Repouso:** o sino parado, a cordinha reta para baixo, sem riscos de vibração nem notas.
- **Toque:**
  - 0–120: a bolinha da corda desce 18 (puxada); o sino inclina −8°, girando no parafuso do suporte (antecipação).
  - 120–160: o sino vai para +22°. Aos 140 toca `sino()`.
  - 140–1500: o balanço amortece (+22, −16, +10, −6, +3, 0), sempre no mesmo pivô; a corda vai junto com o sino.
  - Aos 140 e aos ~520 (as duas batidas mais fortes): dois arquinhos de vibração de cada lado da boca do sino, que somem em 200.
  - Aos 160, 320 e 480: notas saindo da BOCA do sino, que sobem 120 balançando e somem até 1100.
- **Fim:** o desenho de repouso.
- **Não pode:** riscos no repouso; o sino girar pelo meio (ele se descola do suporte); notas saindo do suporte.

**lousa** (presa): desenho passo a passo.
- **Repouso:** "A a 1 2 3", a calha com 4 gizes coloridos e o apagador, e na área livre o desenho do jeito que estiver (`e.desenho`, `e.passo`). Saem o sol fixo grudado no "3" e os rabiscos soltos de agora.
- **Desenhos:** três, nesta ordem, com 5 passos cada; cada passo é um traço reconhecível sozinho:
  - borboleta: corpo, asas de cima, asas de baixo, antenas, bolinhas coloridas nas asas;
  - peixe: corpo, rabo, olho e boquinha, barbatanas, 3 bolhas;
  - flor: miolo, pétalas, caule, 2 folhas, chão com grama.
- **Toque com desenho incompleto:**
  - 0–220: o giz da cor do passo sai da calha num arco até o começo do traço.
  - 220–900: o giz percorre o traço e a linha aparece atrás da ponta dele (o traço revelado acompanha a posição do giz). `giz()` toca aos 220 e aos 560.
  - 900–1150: o giz volta para a calha num arco; aos 1150 encaixa (`clique`).
- **Último passo:** aos 1200 o desenho inteiro dá uma "respirada" (escala 1.04 e volta, 400) e toca `acerto()`. Se a Pipoca está perto, ela bate palmas.
- **Toque com o desenho pronto:** o apagador apaga.
  - 0–200: ele sai da calha.
  - 200–1000: faz 3 vaivéns sobre o desenho; o desenho some no ritmo dos vaivéns (opacidade em 3 degraus) e sai um pozinho de giz atrás do apagador. `apagador()` toca aos 200.
  - 1000–1200: o apagador volta.
  - `e.desenho` passa para o próximo e `e.passo` volta a 0.
- **Também:** a lousa recebe o giz tirado do armário (`recebe`): soltar o giz nela faz o próximo passo, como um toque.
- **Não pode:** o traço aparecer de uma vez; o giz sumir no meio do caminho; desenho abstrato.

**cabideiro** (preso)
- **Repouso:** as mochilas paradas e o gancho da Pipoca vazio.
- **Toque:**
  - As mochilas balançam em onda da esquerda para a direita, cada uma 90 depois da anterior.
  - Cada mochila gira no SEU gancho: +8°, −5°, +3°, 0, em 900. Um `pegar()` baixinho no começo.
  - O gancho vazio não mexe.
- **Não pode:** estrelinhas; a mochila girar pelo meio.

**relogioSala** (preso)
- **Repouso:** a hora `e.hora` (1 a 12; começa em 8), com o ponteiro grande no 12.
- **Toque:**
  - 0–1200: o ponteiro grande dá uma volta inteira com aceleração e freada; o pequeno anda 30° junto (uma hora); `tique(n)` a cada 100.
  - 1200: o relógio dá uma tremidinha (±2°, 200, no prego de cima) e um `piu()`.
  - `e.hora` = hora + 1.
- **Arrumar:** as bandeirinhas não podem passar na frente do relógio. Mova o relógio ou ajuste o varal.

**estanteBaixa** (presa)
- **Repouso:** o globo parado, o urso e os livros.
- **Toque:**
  - O globo gira: os continentes, recortados dentro da esfera, correm na horizontal (2 voltas, 1200, freando).
  - O suporte fica parado. Toca um `clique()` no começo.
  - Aos 1250 o urso dá um pulinho de 6 e volta (ele "achou graça").
- **Não pode:** brilhos e estrelinhas.

**tapeteRoda** (preso)
- **Toque:**
  - Os 6 símbolos do tapete acendem em sequência, cada um 140 depois do anterior.
  - Cada um cresce até 1.2 e volta em 250 e toca `xilofone(k)`, com k de 1 a 6.
  - É um "ensaio da chamada".

**almofada1–3** (soltas, lugar)
- **Toque:**
  - 0–120: amassa (escala Y .82, X 1.1, a origem no chão) e toca `soltar()`.
  - 120–600: volta com mola (1.05/.96, depois 1).
- **Com a Pipoca sentada:** ela afunda junto e sobe (uma `pipocaMomento` alegre).

**cadeirinha1–4** (soltas, lugar)
- **Toque sem a Pipoca:** a cadeira é arrastada um pouquinho, como se alguém a puxasse: 14 para trás e de volta em 400, com uma inclinação de 3° nos pés de trás e um `rangido()` curto.
- **Com a Pipoca sentada:** ela balança as pernas (momento alegre).
- **Não pode:** coração; a cadeira pular no ar.

**mesinha1–2** (presas)
- **Toque:** dois "toc-toc" (`clique` aos 0 e aos 180).
  - O tampo baixa 3 e volta a cada toc.
  - O que está em cima (pote, folha) dá um pulinho de 6, 40 depois de cada toc.

**folhaDesenho1–2** (soltas)
- **Toque:** a folha vira, mostrando o outro lado, com o desenho de criança da folha (sol / casinha).
  - 0–200: escala X de 1 a 0.
  - Aos 200: troca o lado.
  - 200–400: escala X de 0 a 1.
  - `pagina()` aos 0; o estado `e.virada` alterna.

**poteGiz1–2** (soltos)
- **Toque:** os gizes do pote sobem um por vez, 12 cada, 60 de intervalo, e voltam. Um `clique()` baixinho por giz.

**mural** (preso)
- **Toque:** os desenhos balançam em onda, cada um na SUA tachinha (±7°, 700), começando 80 depois do anterior.
- **Não pode:** girar pelo meio.

**caixaBrinquedos** (presa): o que aparece dá para pegar.
- **Repouso:** fechada.
- **Toque com a caixa fechada:**
  - 0–100: a caixa amassa 4% (antecipação).
  - 100–350: a tampa gira na dobradiça de TRÁS até ficar aberta e encostada, com um pouquinho de passagem e volta.
  - 300–500: três brinquedos de pano (ursinho, coelhinho, bonequinha) sobem 20 e ficam aparecendo por cima da borda.
  - Os três são partes soltas `tipo: 'brinquedo'`: a criança tira um e solta em cima da Pipoca, e ela abraça; solto em outro lugar, ele volta para a caixa.
  - `e.aberta` = true.
- **Toque com a caixa aberta:** os brinquedos descem para dentro (200), a tampa fecha com um quiquezinho e `encaixar()`.
- **Não pode:** brinquedos voando para fora sem dar para pegar; a tampa flutuando.

**armarioMateriais** (preso): o que aparece dá para pegar.
- **Repouso:** fechado.
- **Toque:**
  - As portas abrem nas dobradiças (300) e mostram SÓ o que dá para usar, cada um numa prateleira:
    - o pincel: parte solta, que o cavalete recebe e pinta o próximo passo;
    - a caixinha de giz: parte solta, que a lousa recebe e desenha o próximo passo.
  - As outras prateleiras ficam vazias e limpas.
  - Outro toque fecha (300) com `encaixar()`.
- **Não pode:** potes, papéis e tesourinhas que não servem para nada.

**cavalete** (preso): uma pintura passo a passo.
- **Repouso:** a tela com a pintura do jeito que estiver (`e.pintura`, `e.passo`), os 3 potes (azul, amarelo, vermelho) e o pincel no suporte do cavalete.
- **Pinturas:** três, nesta ordem:
  - flor: caule verde (azul + amarelo: o pincel molha nos dois), pétalas vermelhas, miolo amarelo, céu azul em cima;
  - barco: mar azul, casco vermelho, vela amarela, sol amarelo;
  - casinha: parede amarela, telhado vermelho, porta azul, grama verde.
- **Toque com a pintura incompleta:**
  - 0–250: o pincel sai do suporte e vai até o pote da cor; mergulha (desce 20 e sobe), o pote balança e a ponta do pincel fica da cor.
  - 250–450: o pincel vai até a tela.
  - 450–1100: pinta o traço, que aparece atrás da ponta (como o giz). `pincel()` aos 450 e aos 800.
  - 1100–1350: o pincel volta, já sem tinta na ponta.
- **No último passo:** a pintura "respira" e toca `acerto()`; com a Pipoca perto, palmas.
- **Toque com a pintura pronta:**
  - A folha pintada sai da tela, deslizando para cima e para fora (500).
  - Uma folha branca cai no lugar com um quiquezinho.
  - Começa a próxima pintura.
- **Também:** o pincel do armário solto no cavalete faz o próximo passo.

**quadroTempo** (preso)
- **Repouso:** a figurinha do tempo (`e.tempo`) e os 5 quadradinhos dos dias.
- **Toque:** a figurinha vira.
  - 0–150: escala X de 1 a 0.
  - Aos 150: troca a figurinha; a ordem é sol → nuvem → chuva → sol.
  - 150–300: escala X de 0 a 1.
- **Depois de virar:**
  - sol: os raios dão um giro de 30° e voltam; toca `piu()`;
  - nuvem: a nuvem balança de lado; toca `pagina()`;
  - chuva: 3 gotinhas caem DENTRO da figurinha e somem na beirada de baixo; toca `bolha()`.
- **Não pode:** estrelinhas.

**prateleiraInstrumentos** (presa)
- **Repouso:** sem nota nenhuma (sai a nota fixa embaixo da prateleira).
- **Toque:** um mini concerto: `tocarOutro('chocalho')` aos 0, `tocarOutro('tambor')` aos 700 e `tocarOutro('xilofone')` aos 1300.

**chocalho** (solto, apoia)
- **Toque:**
  - 0–100: sobe 10 e inclina −15°, com o pivô no pé do cabo.
  - 100–700: chacoalha ±20° três vezes. `chocalho()` aos 100.
  - 700–900: assenta.
  - 2 notas saem da CABEÇA aos 200 e aos 450.

**tambor** (solto, apoia)
- **Repouso:** as duas baquetas cruzadas em cima.
- **Toque:**
  - 0–150: a baqueta da direita levanta 30°, girando na ponta de fora.
  - 150–200: bate no couro.
  - Aos 200: o couro afunda (o centro desce 6 por 80), o corpo do tambor amassa 3% e toca `tambor()`; uma nota sai do couro.
  - Aos 520: o mesmo com a baqueta da esquerda.
  - 900: repouso.
- **Não pode:** o tambor inteiro pular.

**xilofone** (solto, apoia)
- **Repouso:** a baqueta deitada na frente das teclas, parada.
- **Toque:**
  - A nota do toque é n = 1, 2, 3, 4, 5, 4, 3, 2, 1...
  - 0–150: a baqueta levanta até cima da tecla n.
  - Aos 200: bate. A tecla afunda 4 e sobe; um brilho branco SÓ nessa tecla (opacidade .6 até 0 em 250); toca `xilofone(n)`; uma nota da cor da tecla sai dela.
  - 450–650: a baqueta volta a deitar.
- **Não pode:** o retângulo pálido fantasma por cima da tecla no repouso.

---
## BANHEIRINHO e REFEITÓRIO (`refeitorio.js`)

**piaBanheiro1, piaBanheiro2, piaRefeitorio** (presas; ligam e desligam)
- **Repouso:** a torneira fechada, sem água.
- **Abrir:**
  - 0–150: a manopla gira 90°.
  - Aos 150: o fio de água nasce no bico e cresce até a cuba (escala Y de 0 a 1, com a origem no bico, 150).
  - Depois: o fio corre, com listras claras andando para baixo; a ondinha na cuba pulsa; o som contínuo de água (`somLigado`).
- **Fechar:**
  - A manopla volta.
  - O fio se desprende do bico: a escala Y vai a 0 com a origem EMBAIXO, em 200.
  - Aos 300, uma última gota cai do bico na cuba. Silêncio.
- **Com a Pipoca no lugar e a água aberta:** as bolhinhas saem das MÃOS dela, na água.

**prateleiraEscovas** (presa)
- **Toque:** cada escova pula do seu copinho (sobe 14 com uma inclinação de 6° e cai de volta), em onda com 70 de intervalo; um `clique()` baixinho em cada uma.
- **Não pode:** bolhas.

**toalheiro** (preso)
- **Toque:** as toalhinhas balançam na barra (o pivô em cima), ±10° amortecido, em onda; um `pagina()` baixinho.
- **Não pode:** ventinho.

**vasinho** (preso)
- **Toque:**
  - 0–100: o botão da caixa afunda.
  - Aos 120: `descarga()`; a caixa treme 2 px por 600 (a água descendo).
  - 800: o botão volta.
- **Não pode:** a tampa voando; gotas no ar.

**espelhoBanheiro** (preso)
- **Toque:** uma faixa de brilho atravessa o vidro na diagonal, recortada dentro da moldura, em 600. Uma faísca no canto no fim.

**filtro** (preso; enche a canequinha)
- **Repouso:** uma canequinha vazia embaixo da torneirinha, sem água.
- **Toque com a caneca vazia:**
  - 0–100: a torneirinha gira.
  - 100–250: o fio de água nasce no bico e chega na caneca.
  - 250–900: a água sobe dentro da caneca (escala Y do líquido, com a origem no fundo) e toca `gluglu()`.
  - 900–1100: o fio se desprende; uma última gota.
  - Fica `e.cheia` = true: a caneca cheia vira parte solta `tipo: 'bebida'`. A criança leva até a Pipoca, ela bebe e a caneca volta vazia.
- **Toque com a caneca cheia:** a água balança dentro da caneca e nada mais.
- **Não pode:** a Pipoca "beber" sem a água chegar nela.

**banquinho1–6** (soltos, lugar): como as cadeirinhas.

**mesaLanche** (presa): como as mesinhas (toc-toc; o que está em cima dá um pulinho).
- **Não pode:** tambor e estrelinhas.

**lancheira<Id>** (6, soltas): o que aparece dá para pegar.
- **Repouso:** fechada.
- **Toque com a lancheira fechada:**
  - 0–100: `fecho()`; o fecho salta.
  - 100–320: a tampa gira na dobradiça de trás (com passagem de 6° e volta).
  - 300–450: a comida sobe 10 e fica aparecendo. É uma parte solta `tipo: 'comida'`: a criança dá para a Pipoca e ela come.
  - Comida tirada: a lancheira fica vazia e fecha sozinha em 600. Ela se enche de novo quando a escola abre outra vez: `e.vazia` não é guardado de um dia para o outro, use uma data.
  - Sem ninguém tirar, fecha sozinha em 5 s (`encaixar()`).
- **Toque com a lancheira aberta:** fecha.
- **Não pode:** coraçõezinhos; a comida aparecer sem dar para pegar.

**fruteira** (solta)
- **Toque:** as frutas pulam em onda e caem de volta com um amassadinho.
- A maçã é parte solta `tipo: 'comida'` e volta à fruteira depois de um tempo.

---
## PÁTIO (`patio.js`)

**bebedouro** (preso; lugar da Pipoca em pé no degrau, de frente para o bico)
- **Repouso:** sem água (sai o arco azul do desenho).
- **Toque:**
  - 0–100: o botão coral afunda.
  - Aos 100: o jato nasce no BICO e cresce ao longo do arco até cair na bacia (revelação do traço em 150), com `jato(1.1)`.
  - 250–1100: o jato fica, com listras claras correndo pelo arco, e uma ondinha na bacia, no ponto onde ele cai.
  - 1100–1300: o botão volta; o jato encolhe do bico até a bacia.
  - Aos 1350: uma última gota na bacia.
- **Com a Pipoca no lugar:**
  - o arco é mais alto e termina na boca dela;
  - ela fecha os olhos e faz cara de beber; `gole()` aos 400 e aos 800;
  - quando o jato para, ela sorri (`feliz`).
- **Não pode:** gotas saindo para cima do nada; água caindo no chão; o arco no repouso.

**amarelinha** (presa): a contagem continua como está.
- Nenhuma casa fica acesa no repouso; quando acaba, elas apagam juntas em 300.
- Partículas só no céu.

**bola**: a física fica como está. No toque, o quique no lugar tem amassado no chão e a sombra encolhe quando ela sobe.

**escorregador**
- **Descida:**
  - A Pipoca desce SENTADA, inclinada para trás, com os braços para cima.
  - `escorregar()` toca no começo.
  - No fim da rampa ela "aterrissa" sentada: um pozinho da grama sai do chão e toca `pulo()`.
  - Depois a volta pela escada fica como está.
- **Sem a Pipoca:** só a folhinha escorregando (sem o brilho da rampa).

**balanco**, **gangorra**: ficam como estão. Confira na tira que o repouso não mostra nada em uso.

**ipe**
- **Toque:**
  - 6 a 8 florzinhas se soltam DE DENTRO da copa.
  - Elas caem balançando como folha (pêndulo de ±30 px) e param NO CHÃO, onde ficam 400 antes de sumir.
  - Toca `pagina()` baixinho.

**caixaDeAreia** (presa): o castelo passo a passo.
- **Repouso:** a areia com o castelo no passo em que estiver (`e.castelo`, de 0 a 4).
- **Cada toque:**
  - Um balde de areia virado cai do alto e faz "tump": o balde some e aparece a parte nova, com um amassadinho.
  - Ordem das partes: a base, a torre da esquerda, a torre da direita, a bandeirinha.
  - Toca `pulo()` grave; um pozinho de areia sai do lugar onde caiu.
- **No 4:** a bandeirinha tremula 2 vezes e toca `acerto()`.
- **Toque com o castelo pronto:** ele desmorona em areia (300) e volta ao 0.

**baldinho, pazinha**
- **baldinho:** inclina, derrama um tiquinho de areia que cai no chão e some; volta.
- **pazinha:** cava (inclina para dentro e para fora) e joga um pouquinho de areia, que cai no chão.

**girassol, girassolAlto**
- **Toque:** a cabeça faz uma reverência (inclina 15° no talo e volta em 700) e as pétalas balançam. Toca `piu()`.
- **Não pode:** a cabeça girar sozinha.

**canteiroAlface**: as folhas balançam (como está).

**tomateiro**: os tomates maduros são partes soltas `tipo: 'comida'`; voltam depois de um tempo. O toque balança as folhas.

**canteiroSemana**
- **O toque não rega mais.** Ele balança a planta (fases 1 a 3); na fase 3, colhe (como está).

**regador** (solto)
- **Toque perto do canteiro da semana** (até 600 px):
  - 0–400: o regador sobe e vai pelo ar até ficar em cima do canteiro.
  - 400–1200: inclina; as gotas saem do BICO e caem na TERRA, onde somem.
  - 1200–1600: volta para o lugar.
  - Conta uma regada.
- **Toque longe:** inclina no lugar e derrama umas gotas no chão.
- **Não pode:** gotas nascendo no ar sem o regador.

---
## CENA: a Pipoca pinta no cavalete (o pincel do armário dado a ela)

**Quando acontece:** a criança tira o pincel do armário e solta em cima da Pipoca. Ela precisa estar em pé (não sentada), no mesmo andar e a até 900 px do cavalete, e o cavalete não pode estar no meio de uma animação. Fora dessas condições, o pincel volta para o armário, como hoje. O motor já tem o gancho: a parte solta tem `naPipoca(ctx, cena)` e devolve `true` quando a cena começa (ver `cenaPipoca` em `telas/casa.js`). Durante a cena a Pipoca não é pega nem tocada. A cena termina com `cena.fim()`, que faz o pincel voltar voando para o armário.

**Ao alcance dela:** o cavalete é de criança. A tela dele precisa ficar onde a Pipoca alcança com o braço levantado e na ponta dos pés. Escolha a escala (ou redesenhe a altura do cavalete) para o traço mais alto ficar ao alcance sem esticar o braço de um jeito estranho. O cavalete continua bonito ao lado das mesinhas.

**A Pipoca de costas:** ela ainda não tem esse desenho.
- **Onde fica:** um desenho NOVO em `pipoca.js`, no mesmo espaço do da frente (300 × 360, chão em y = 343, mesmo `ESCALA`) e com as mesmas medidas, cores e contorno.
- **Cabeça:** é a da frente, vista por trás. O gorrinho escuro cobre a nuca toda, com a barra ondulada embaixo, e o topete fica em cima. Não aparece nada do rosto.
- **Tufos, corpo e rabo:**
  - os dois tufos brancos, nas mesmas posições da frente;
  - o corpo de pera todo marrom, sem a barriga clara;
  - o rabo de anéis saindo do pé das costas e subindo enrolado ao lado dela.
- **Pernas e pés:** as pernas e os calcanhares.
- **Braços:**
  - o braço do lado do cavalete levanta e segura o pincel; a mão vai para onde a cena manda, como em `braco()`;
  - o outro braço fica solto e balança de leve.
- **Viva:** respira, o rabo ondula, os tufos balançam atrasados, e a cabeça inclina um pouco seguindo o pincel.
- **Controles:** ela tem `mao(x, y)`, `corpo({ pulo, inclina })` e `destruir()`.
- **Na frente, com o pincel na mão:** um formato novo de mão, como os de `MAOS`: o punho fechado segurando o pincel (o mesmo desenho do pincel da escola), que acompanha o braço sozinho. É assim que ela segura o pincel quando está de frente.

**Quadros-chave** (tempos de cada trecho, a partir do começo dele)
- **A. Pega o pincel (0–600):**
  - o pincel some do dedo e aparece na mão dela, de frente;
  - ela olha para o pincel com cara feliz, dá um pulinho de 12 e toca `pegar()`;
  - a câmera vai mostrar o cavalete e ela (`cena.focar`).
- **B. Vai até o cavalete:**
  - pulinhos de 22 de altura a cada 260 ms, andando uns 110 px por pulinho, com `pulo()` baixinho a cada um;
  - ela para no LUGAR DE PINTAR: do lado do cavalete, com o braço do pincel do lado da tela, cobrindo o mínimo possível dela.
- **C. Cada passo que falta da pintura**, do passo atual até o 4:
  - **C1. Vira de costas (0–240):**
    - 0–120: a Pipoca encolhe de lado (escala X de 1 a 0, `ease-in`, com a origem no meio dos pés);
    - aos 120: troca o desenho da frente pelo de costas, já com o pincel levantado;
    - 120–240: escala X de 0 a 1 (`ease-out`).
  - **C2. Molha e pinta:** os mesmos dados de `PINTURAS[d][passo]` e o mesmo roteiro de `pintarPasso`, mas o pincel é o que está na MÃO dela:
    - **Molhar:** a mão leva o pincel até o pote (ou os dois, para o verde). Ela abaixa um pouco o corpo para alcançar a bandeja. O pincel mergulha, o pote balança e a ponta fica da cor.
    - **Pintar:** a mão leva a ponta até o começo do traço e pinta. O traço aparece atrás da ponta; `pincel()` toca duas vezes.
    - **O pincel:** fica com a ponta para cima e para a frente (a mão embaixo da ponta), para ela alcançar os traços altos. Nos altos, ela fica na ponta dos pés.
    - **O corpo acompanha:** o corpo balança um pouco junto com o braço, a cabeça inclina seguindo a ponta e o rabo ondula.
    - **O cavalete:** o pincel do suporte NÃO sai de lá.
  - **C3. Vira de volta (0–240):** a mesma virada, ao contrário. O traço novo já é do desenho (`e.passo++`, o `mudou()` do cavalete).
  - **C4. Mostra (240–1100):**
    - ela dá um pulinho para o lado (uns 150 px, para longe da tela) e a pintura aparece inteira;
    - vira a cabeça para a pintura, com cara feliz, e faz `aponta` ou `joia` (alterna a cada passo);
    - `piu()` toca aos 400;
    - se ainda falta passo, ela pula de volta ao lugar de pintar (1100–1400).
- **D. Fim, depois do último passo:**
  - o cavalete faz o "pronto" de sempre: respira e toca `acerto()`;
  - ela comemora (`momento('comemora', 1600)`, pulo de 26) com 5 estrelinhas saindo de cima da cabeça dela;
  - depois `cena.fim()`, e o pincel volta para o armário.
- **E. A pintura já estava pronta quando a cena começa:** no lugar de pintar e de frente, ela vê a folha pintada sair (`trocarFolha`), faz cara de `surpresa` e depois `feliz`, e começa a nova.

**Não pode:**
- o pincel sumir ou pular entre a frente e as costas;
- a mão longe do pincel;
- o braço esticado de um jeito estranho;
- a Pipoca de costas maior, menor ou de outra cor que a da frente;
- a sombra subindo junto;
- estrelinhas antes da comemoração final;
- tocar ou arrastar a Pipoca no meio da cena.

**Conferência:**
- tiras de quadros da cena inteira, em 3 ou 4 tiras: pegar e ir; virar, pintar e voltar de um passo; mostrar; o fim;
- uma tira da Pipoca de costas parada, ao lado da de frente, no mesmo tamanho;
- o `--fraco` medido durante a pintura.

---
## ESCORREGADOR: a bola e a grade (revisão de nov/2026)

**A grade fica na frente de quem está lá em cima.**
- A grade da plataforma do escorregador (as barras e o corrimão de cima) passa a ficar NA FRENTE de quem está lá em cima: a bola guardada e a Pipoca sentada no alto.
- **A Pipoca:** o lugar de cima ganha `frente(estado, info)` com a grade, desenhada nas mesmas posições do escorregador para não pular nada (o motor desenha o `frente` POR CIMA dela). Assim ela aparece atrás da grade. Quando ela sai do alto (escorregando), a grade da frente some no mesmo quadro em que ela sai da plataforma: na rampa ela fica na FRENTE de tudo.

**A bola esperando no alto.** A bola de futebol do pátio é solta pela criança em cima da plataforma do escorregador (a área da plataforma, com uma folga generosa, porque é criança soltando).
- **Como entra:** o escorregador acolhe a bola (`acao.acolhe(ctx, id, ponto)` → true só para 'bola' e só dentro da área; o motor esconde a bola de verdade e marca `e.dentro`).
- **Como aparece:** o escorregador desenha a bola parada na plataforma, ATRÁS da grade e na frente do fundo da torre. `ctx.guarda('bola')` diz se ela está lá.
- **Ao entrar:**
  - 0–200: a bola assenta com um quiquezinho na plataforma (cai 20 e sobe 6);
  - `encaixar()`, que o motor já toca.
- **Tocar no escorregador com a bola lá em cima e SEM a Pipoca lá:**
  - **0–150:** a bola sai da plataforma rolando para a beirada da rampa e gira.
  - **150 até a descida terminar (uns 900):**
    - a bola desce rolando pela rampa, colada na superfície, acelerando como algo que cai, e gira no sentido certo para quem rola para a direita;
    - ela passa NA FRENTE da rampa;
    - `escorregar()` toca no começo.
  - **No fim da rampa:** a bola some do desenho do escorregador NO MESMO QUADRO em que a bola de verdade aparece ali. Use `ctx.devolverItem('bola', x, y, vx, vy)` com a posição da ponta da rampa e a velocidade de saída, na direção da rampa, para a frente e um pouco para cima (uns 900 px/s): ela sai voando com a física, quica e para longe.
  - A sombra da bola no desenho do escorregador acompanha a bola NO CHÃO (embaixo dela), nunca na rampa junto.
- **Tocar com a bola lá e a Pipoca também lá em cima:** a Pipoca escorrega primeiro (como já faz) e a bola fica. Tocar de novo com ela embaixo: a bola desce.

**Não pode:**
- a bola aparecer duas vezes, ou sumir entre o fim da rampa e o voo;
- a bola na frente da grade lá em cima;
- a bola atravessar a rampa;
- a Pipoca na frente da grade enquanto está sentada lá em cima.

**Conferência:**
- a tira da bola entrando (solta com o dedo de verdade);
- a tira da bola descendo e voando;
- a tira da Pipoca sentada lá em cima atrás da grade e escorregando.

---
## A Pipoca de perfil (escorregador e viradas)

**O desenho:** a Pipoca de PERFIL, viva, em `pipoca.js`, ao lado do de costas (`PC.pipoca.perfil(el)`), no mesmo espaço (300 × 360, chão em y = 343), na mesma escala, com as mesmas cores e o mesmo contorno. Vista de lado, olhando para a DIREITA (o lado da descida do escorregador).
- **Cabeça:**
  - redonda de lado, com o focinho claro e o narizinho na frente;
  - um olho só, o da frente: o mesmo olho da frente, com cílios e o brilho;
  - a boca de lado, que pode abrir num sorriso grande;
  - o gorrinho escuro cobrindo o alto e a nuca, com o topete;
  - os DOIS tufos: o de trás aparece atrás da cabeça e o da frente cobre a orelha.
- **Corpo:** a pera de lado, com a barriga clara só na metade da frente.
- **Pernas e braços:**
  - as pernas e os pés de lado;
  - os dois braços, o de trás atrás do corpo e o da frente na frente, com as mãos que já existem.
- **Rabo:** o rabo de anéis saindo de trás.
- **Viva:** respira, pisca, o rabo ondula e os tufos balançam atrasados.
- **Poses de perfil:** em pé, sentada (pernas para a frente, esticadas), "uiii" (sentada, inclinada para trás, braços para cima, boca aberta) e saltando (pernas encolhidas).
- **Controles:** `pose(nome)`, `corpo({ pulo, inclina })`, `virar(dir)` (dir = 1 olha para a direita, -1 para a esquerda: o desenho espelha) e `destruir()`.

**Virar (frente ↔ perfil ↔ costas):** a virada usa o perfil no meio, em vez do "afinar até virar uma linha":
- frente → perfil: 0–110 encolhe a escala X da frente até ~0.55; aos 110 troca para o perfil já em ~0.7; 110–220 volta a 1;
- perfil → costas: igual.

Fica uma função só de virada, que a cena do cavalete e o escorregador usam.

**Escorregador, a descida de lado** (substitui a descida de frente atual):
- **A. No alto (0–260), sentada de frente atrás da grade:** vira para o perfil sentada, olhando para a rampa, com a virada acima.
- **B. Sai para a rampa e desce:**
  - de perfil, na pose "uiii", inclinada como a rampa (o corpo acompanha a inclinação da superfície em cada ponto);
  - a rampa é a que já existe; o bumbum sempre encostado na superfície;
  - a borda da frente da rampa cobre o bumbum, como hoje;
  - `escorregar()` toca no começo.
- **C. No fim da rampa:**
  - ela dá um leve pulinho para fora: sai da ponta com a velocidade da descida, faz um arco curto (sobe ~30 e anda ~120) e pousa EM PÉ no chão, de perfil, com um amassadinho;
  - `pulo()` toca e sai um pozinho de grama.
- **D. Vira para a frente (em pé, 220)** com a virada acima, e faz um momento alegre (`feliz`).
- **Depois:** o lugar dela embaixo fica como hoje: tocar de novo faz ela subir pela escada.

**Cavalete:** a virada da cena de pintar (frente → costas e costas → frente) passa a usar a mesma função, passando pelo perfil.

**Não pode:**
- a Pipoca de perfil maior, menor ou de outra cor que a de frente;
- olho do lado de trás aparecendo;
- o perfil "flutuando" sobre a rampa;
- pulo de posição na troca de desenho (os pés ficam no mesmo lugar);
- a sombra subindo junto.

**Conferência:**
- a tira da frente, do perfil e das costas lado a lado, paradas;
- a tira da descida inteira;
- a tira de perto do fim da rampa (o pulinho e a virada), de 40 em 40 ms;
- a tira de uma virada no cavalete;
- o `--fraco` medido na descida.
