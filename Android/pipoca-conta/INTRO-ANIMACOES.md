# Introdução — plano das animações (para aprovar)

Estado: **plano, aguardando o "pode criar"** (01/12/2026). A primeira versão da introdução (`js/telas/intro.js`) funciona, mas a dona achou as animações fracas: "precisam melhorar bastante", "o mais realistas possíveis".

## O que está errado hoje

1. **Os pais de lado andam como bonecos de papel.** Os braços e as pernas giram inteiros no ombro e no quadril, sem joelho nem cotovelo. Os pés escorregam no chão (o passo não combina com a velocidade). O rosto não muda.
2. **Tudo anda em linha reta e em velocidade constante.** Ninguém acelera, freia, se prepara para pular nem assenta depois de parar.
3. **As trocas de vista são cortes.** O Papai de lado some e aparece de costas.
4. **O abraço não encosta.** Os pais abrem os braços a um palmo da Pipoca.
5. **A pilha de caixas fica apoiada na cabeça do Papai**, não nas mãos, e balança como um bloco só.
6. **O carro não tem roda girando, suspensão nem freada.** A família "aparece" ao lado do carro em vez de descer dele.
7. **A porta abre sozinha.** Ninguém encosta na maçaneta.
8. **As cenas trocam com um apagar e acender**, sem ligação entre uma e outra.

## Princípios (valem para todas as cenas)

- **Peso:** todo movimento tem preparação, ação e assentamento. Antes de pular, agacha; depois de cair, amassa e volta.
- **Arrasto:** o que é mole chega depois. Rabo, tufos, saia, antena do carro e caixas empilhadas seguem o corpo com atraso.
- **Pé no chão:** o pé que apoia não escorrega. O tamanho do passo vem da velocidade.
- **Aceleração:** ninguém sai nem para de uma vez.
- **Olhar:** quem fala olha para quem ouve; todos olham para o que acontece (a pipoca que estoura, a pilha que balança).
- **Som no quadro certo:** passo, estouro, freada e porta tocam no quadro do contato.

## Etapa 1 — o motor de andar de lado (a base de tudo)

Refazer `PC.pais.vivo` como um boneco de perfil de verdade, e fazer o mesmo para a Pipoca andando (hoje ela só pula no lugar).

- **Pernas com joelho** (coxa e canela, dois ossos): o pé segue uma curva de passo e o joelho dobra para a frente.
- **Ciclo de 8 poses por passo:** contato (calcanhar encosta, perna esticada), descida (o corpo no ponto mais baixo, o joelho da frente dobra), passagem (a perna de trás passa dobrada, o corpo no ponto mais alto), impulso (ponta do pé de trás empurra). O corpo sobe e desce duas vezes por ciclo.
- **Pé plantado:** o pé de apoio fica parado no mundo enquanto o corpo passa por cima; o comprimento do passo = a velocidade × meio ciclo.
- **Rolamento do pé:** calcanhar, planta, ponta.
- **Braços com cotovelo**, em oposição às pernas; a mão atrasa um pouco.
- **Tronco:** inclina para a frente ao andar (uns 4°), mais ao acelerar, para trás ao frear.
- **Cabeça:** compensa o sobe e desce (fica mais estável que o corpo) e atrasa nas viradas.
- **Arrasto:** o rabo ondula com atraso da base à ponta; os tufos e a flor balançam; a saia da Mamãe abre para trás a cada passo.
- **Rosto de lado:** piscar, olhar para a frente e para cima, boca que sorri e abre (hoje é fixa).
- **Carregando peso** (o Papai com as caixas): passos mais curtos e largos, joelhos mais dobrados, tronco inclinado para trás, braços dobrados segurando por baixo.
- **Sair e parar:** um passo de arranque (inclina e empurra) e um de parada (o último passo junta os pés e o corpo assenta com um balancinho).
- **Virada:** frente, perfil e costas trocam passando pelo meio (o desenho estreita, troca e abre), em vez de corte. É o mesmo jeito da virada da Pipoca na escola.

Entrega: uma página de teste com os três andando numa esteira, e **tiras de quadros** de um ciclo completo de cada um, para aprovar antes de mexer nas cenas.

## Etapa 2 — as cenas, uma de cada vez

Cada cena é entregue com a sua tira de quadros.

### Cena 1 — Esta é a Pipoca
| Tempo | O que acontece |
|---|---|
| 0,0 s | o grão cai com a sombra crescendo embaixo |
| 0,6 s | bate no chão e amassa (largo e baixo), quica duas vezes, cada vez menos |
| 1,4 s | esquenta: fica mais alaranjado, treme cada vez mais rápido, solta três fiapos de vapor |
| 2,3 s | incha um instante (a preparação) |
| 2,4 s | ESTOURA: um clarão branco de 2 quadros, a casca voa em pedaços, flocos de pipoca saem em arco e quicam no chão |
| 2,4 s | a Pipoca sai de dentro esticada para cima, sobe uns 120 px, encolhe as pernas no ar |
| 3,0 s | cai, amassa, volta; os tufos chegam depois; sacode a cabeça |
| 3,6 s | olha para a criança, pisca, acena |
| 5,5 s | dá uma voltinha e ri |

### Cena 2 — A família
| Tempo | O que acontece |
|---|---|
| 0,0 s | a Pipoca ouve passos, olha para um lado e para o outro |
| 0,6 s | a Mamãe entra andando pela esquerda e o Papai pela direita (o andar novo); a Pipoca pula de alegria |
| 2,4 s | os dois freiam; a Pipoca corre dois passinhos e pula no colo |
| 2,9 s | o abraço ENCOSTA: os pais se abaixam, os braços dão a volta nela, as três cabeças se juntam; apertam (amassa de leve) e balançam de um lado para o outro |
| 4,6 s | soltam; a Mamãe ajeita a flor, o Papai coça a cabeça |
| 5,2 s | acenam os três; as plaquinhas dos nomes caem de cima e quicam |

### Cena 3 — A mudança
| Tempo | O que acontece |
|---|---|
| 0,0 s | a Mamãe fecha uma caixa com fita (puxa, corta, alisa) |
| 1,2 s | o Papai entra de lado com três caixas nos BRAÇOS, por baixo, tronco para trás, espiando pelo lado da pilha |
| 1,2 s | a pilha é um pêndulo de três partes: cada caixa atrasa em relação à de baixo; a cada passo ela pende para o lado contrário |
| 3,2 s | ele tropeça num rolo de fita: a pilha vai para a frente, ele corre três passinhos para ficar embaixo dela, ela volta e assenta |
| 4,4 s | a Mamãe leva as mãos ao rosto e depois ri |
| 5,0 s | a caixa do meio treme; as abas abrem uma de cada vez |
| 5,6 s | a Pipoca pula de dentro com os braços para cima, papel picado voa; a caixa de cima do Papai escorrega e ele pega com o queixo |
| 7,0 s | os três olham pela janela e dão tchau para os prédios |

### Cena 4 — A viagem
- **Carro e caminhão:** as rodas giram na velocidade do chão; a carroceria sobe e desce em molas e inclina nas lombadas; a antena e as caixas do caminhão balançam atrasadas; fumacinha no escapamento.
- **A estrada:** quatro camadas em velocidades diferentes (nuvens, morros de longe, árvores, postes de perto) e as faixas da pista.
- **Dentro do carro:** o Papai gira o volante de leve, a Mamãe aponta, a Pipoca cola o rosto no vidro e embaça.
- **A escola:** o carro diminui a marcha ao passar; a Pipoca vira a cabeça para acompanhar e acena; a Capi acena da porta.
- **Lombada:** as duas rodas da frente sobem, depois as de trás; todos dão um pulinho no banco.

### Cena 5 — A casa nova
| Tempo | O que acontece |
|---|---|
| 0,0 s | o carro entra e FREIA: a frente abaixa, a traseira levanta, volta e balança |
| 1,0 s | o motor desliga (a carroceria para de tremer); as portas abrem |
| 1,4 s | a Pipoca pula para fora primeiro; o Papai desce e se espreguiça; a Mamãe desce e põe a mão na testa para olhar a casa |
| 2,6 s | a Pipoca corre na frente pelo caminho (corrida de verdade, com as duas pernas no ar), os pais andam atrás; todos diminuem de tamanho ao se afastar |
| 4,6 s | o Papai procura a chave nos bolsos, acha, mostra, põe na fechadura e gira |
| 5,8 s | a mão na maçaneta; a porta abre devagar com rangido; a luz de dentro sai pelo chão |
| 6,6 s | a Pipoca espia, entra correndo; os pais se olham, sorriem e entram (virada para costas) |
| 7,6 s | a câmera avança para a porta, devagar no começo e no fim, e emenda na casa |

### Entre as cenas
Em vez de apagar e acender: a 1 emenda na 2 no mesmo palco; da 2 para a 3, uma caixa da mudança passa na frente e "limpa" a tela; da 3 para a 4, a porta do caminhão fecha; da 4 para a 5, o carro sai por um lado e entra pelo outro.

## Como eu faço e confiro

- Cada movimento escrito em quadros-chave com tempo, como nas tabelas acima, antes de programar.
- Uma tira de quadros por movimento (o testador já faz), conferida por mim e mostrada a você.
- Medição em aparelho fraco (`--fraco`) cena por cena; se pesar, simplifico o fundo, não o movimento.
- A narração continua sem áudio; os sons de efeito entram nos quadros de contato.

## Ordem e paradas para aprovar

1. O motor de andar de lado e as viradas → **parada 1:** você vê os três andando.
2. Cenas 1 e 2 → **parada 2.**
3. Cena 3 → **parada 3.**
4. Cenas 4 e 5 e as emendas → **parada 4.**

## Para decidir

1. A ordem acima, com as quatro paradas, está boa?
2. Posso mudar o que acontece nas cenas como descrito (o tropeço do Papai, a chave, a Capi acenando na escola), ou prefere manter só o que já tinha e melhorar o movimento?
3. A duração sobe de uns 50 para uns 65 segundos. Tudo bem?

## Feito até agora (01/12/2026)

- **O motor de andar de lado** (`js/personagens/andar.js`, `PC.andante.criar`): joelhos, cotovelos, pé plantado, pé que rola, arranque e parada, rabo e saia atrasados, rosto que pisca, jeito de carregar peso. Peles da Pipoca, da Mamãe e do Papai. Página: `jogo/teste/andar.html` (`?tiras` = as tiras do ciclo).
- **A virada de verdade** (`PC.andante.giro(nome, el)`), pedida pela dona no lugar do "espelhar o desenho":
  - a **cabeça gira** como uma bola (`cabecaGira`): olhos, máscara, focinho, nariz, boca, bochechas e a mancha da testa deslizam; o olho de longe estreita e some; a nuca escura vai tomando a cabeça; os tufos passam para a frente ou para trás. Contínuo, de -180° a 180°, igual para os três;
  - o **corpo** usa os três desenhos (frente, lado, costas), que estreitam e trocam um por cima do outro no meio de um **passinho**;
  - **em ordem:** os olhos espiam, a cabeça gira (passa do ponto e volta), o corpo vai atrás;
  - `cabeca(a)` vira só a cabeça (até 70° para cada lado), para olhar sem virar o corpo.
  - Tiras: `teste/andar.html?giros` (9 ângulos) e `ferramentas/saida/andar/virada.png`.
- **Cenas 1 e 2 refeitas (parada 2, aguardando aprovação):** em `intro.js`, `gente()` junta num ator só o boneco de frente, o que anda de lado e a virada (`a.caminhar(x)` freia em cima do ponto). Cena 1: o grão cai com a sombra, amassa, quica duas vezes, esquenta com vapor, incha e estoura com clarão; casca e flocos voam com gravidade e quicam (`chuva()`); a Pipoca sai esticada, amassa ao cair, acena e dá a voltinha. Cena 2 emenda no mesmo palco: a Pipoca olha para os lados, os pais entram andando, viram de frente, abraçam abaixados (`abracaD`/`abracaE`), soltam, acenam e as plaquinhas caem de cima. Tiras em `ferramentas/saida/intro/` (`c1-grao`, `c1-voltinha`, `c2-chegam`, `c2-abraco2`).
- **Cena 3 refeita (parada 3, aguardando aprovação):** a Mamãe passa a fita numa caixa; o Papai entra andando com as três caixas apoiadas nas mãos (`andante.maos()`), e a pilha é uma corrente de três molas empurrada pela aceleração dele e pelo passo; tropeça no rolo de fita (que sai rolando), corre uns passinhos e freia; a caixa do meio treme, as abas abrem uma de cada vez e a Pipoca sobe de dentro com papel picado; saem os três andando. Tiras: `c3-entra`, `c3-caixa`.
- **Cenas 4 e 5 e as emendas refeitas (parada 4, aguardando aprovação):** `veiculo()` = carroceria em molas (afunda ao frear, empina ao acelerar, treme com o motor) e rodas que giram na velocidade do chão. Cena 4: cinco camadas que correm na velocidade do carro, fumacinha, a escola com a Capi acenando (o carro diminui, a Pipoca acena do vidro), a lombada roda por roda, e o carro sai acelerando. Cena 5: o carro entra e freia, a Pipoca pula para fora, os pais aparecem por cima do carro e dão a volta andando, a Pipoca corre na frente, o Papai acha a chave e gira na fechadura, a porta abre devagar com a luz no chão, os três entram de costas e a câmera avança. Emendas: uma caixa enorme passa na frente da 2 para a 3 e da 3 para a 4 (`passaCaixa()`); da 4 para a 5 o carro sai por um lado e entra pelo outro. Atalho de teste: `#tela=intro&cena=4`. Tiras: `c4-viagem`, `c5-casa`, `c5-fim`. Em `--fraco` a introdução inteira roda até o fim em 85 s, sem erros.
- **Falta (antigo):** as cenas 4 e 5 ainda usavam o andar e as trocas antigas; o corpo não tem desenho próprio de três quartos; medir em aparelho fraco e no celular.
