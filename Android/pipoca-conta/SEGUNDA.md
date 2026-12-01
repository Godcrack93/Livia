# Segunda-feira na escola (roteiro para aprovar)

O primeiro dia de aula da Pipoca, em 5 momentos de mais ou menos 1 minuto. Segue o plano aprovado em `ESCOLA.md` e as regras de `CLEAN_CODE.md` §13. **Estado: aprovado (27/11/2026) e construído.**

- **O condutor do dia:** `jogo/js/escola/aula.js`. Ele faz as esperas pelo gesto, a mãozinha, a Capi repetindo, o brilho, a fila com o sininho, os balõezinhos e o salvamento por momento.
- **O roteiro:** `jogo/js/escola/segunda.js`, com a chegada e os 5 momentos.
- **A turma obedecendo:** `ordem(nome)` em `jogo/js/casa/visita.js`.
- **As frases:** `ferramentas/frases-extras.mjs`, nas origens `escola-capi` (voz da professora) e `escola-pipoca`.

**Respostas das perguntas** (as sugestões, já que o roteiro foi aprovado sem mudanças):
1. Lelê e Jaci ficam **guardadas**. `ESC.TURMA` tem só quem já existe; `ESC.TURMA_TODA` guarda as 6.
2. A pintura da segunda é **sempre a flor**.
3. O recreio acaba em **40 s** ou antes, quando a criança toca a Capi (que segura o sininho).

## Regras do dia

- **Ninguém erra.** Tudo o que a criança faz é recebido com alegria. Quando ela toca numa coisa "fora do combinado" (uma letra que não é P, uma lancheira para o amigo errado), a coisa reage com graça e a turma continua esperando, sem nenhum som ou cara de erro.
- **A criança conduz.** Cada momento espera o gesto dela: nada passa sozinho. Se ela ficar parada por **5 s**, aparece a **mãozinha** (a mesma da trilha), mostrando o gesto (tocar ou arrastar). Aos 12 s parada, a Capi repete o pedido com um gesto.
- **O que está em jogo brilha.** O item do momento ganha um contorno claro que pulsa devagar; o resto da escola continua tocável, mas não faz o dia andar.
- **A Pipoca é a aluna.** No dia de aula, a Pipoca não é arrastada livremente: ela segue a turma e faz o que o momento pede. Arrastá-la de leve a faz dar um pulinho, e ela volta para o lugar.
- **Sair e voltar.** O botão de voltar leva para o mapa da cidade, depois de confirmar com o desenho da casinha e do sino. O dia fica salvo no começo de cada momento; ao voltar, a turma já está no lugar e o momento recomeça.
- **Transição entre momentos (uns 6 s):**
  - a Capi toca o sino e o sino balança;
  - a turma anda junto para o próximo cômodo: a Capi na frente, depois o Kiko, a Tuca, a Pipoca e o Bolota por último, devagar;
  - a câmera acompanha e todos param nos lugares do momento.
- **Voz:** só a Capi e a Pipoca falam palavras.
  - As frases (lista no fim) **precisam ser gravadas**; até lá, ficam mudas, como as outras ainda não gravadas.
  - Por isso, cada pedido também é mostrado: a Capi aponta, o item brilha e a mãozinha aparece.
  - Os amigos se comunicam com o som próprio e com **balõezinhos de figura** (um desenho dentro de um balão, sem letras).
- **Pausa livre entre as tarefas (01/12/2026, pedido da dona).** Quando uma tarefa termina, tudo se solta: a Pipoca pode ser pega e levada para brincar em qualquer lugar da escola, e as coisas funcionam como na escola livre. A próxima tarefa espera na plaquinha ("PRÓXIMA", com um sininho amarelo no lugar do "?"); não começa sozinha e não tem tempo.
  - **Continuar:** tocar o sininho da plaquinha ou a Capi (que fica com o sininho na mão). A cada 30 s o sininho balança uma vez, como lembrete.
  - **Os amigos** levantam e passeiam por perto do lugar deles (não saem do cômodo e não são arrastados: só a Pipoca).
  - **Na volta,** as coisas vão para o lugar, e a Pipoca e os amigos voltam depressa para onde estavam (sentam de novo, se estavam sentados). Quando a próxima tarefa é em outro cômodo, a turma vai direto para lá.
  - **Onde há pausa:** depois da mochila, da chamada, da contagem, do tempo, de traçar o P, da cestinha do P, da pintura, de lavar as mãos e do lanche (9 pausas). Dentro da pintura e do plantio não há pausa (são uma tarefa só), e depois do plantio vem o brincar livre do recreio.
  - **Sair no meio da pausa:** uma pausa que fecha um momento (depois do tempo, da cestinha, da pintura e do lanche) guarda o dia já no momento seguinte; nas outras, ao voltar o momento recomeça, como antes.
  - Código: `h.pausa` em `js/escola/aula.js`.
- **A turma anda mais depressa para os lugares (01/12/2026):** de 150 para uns 250 px/s (o Bolota, de 100 para 200), e a Pipoca de 240 para 300.
- **Toque justo (01/12/2026).** No dia de aula, o toque num amigo ou na Pipoca vale só em cima do desenho dele, não no retângulo em volta (que cobria o cavalete, a lousa, a pia). E se o dedo pega um amigo que está na frente da coisa que o momento espera (a que brilha), vale a coisa: a Tuca na frente do cavalete não atrapalha mais a pintura. Um dedo que escorrega um pouco em cima de um amigo conta como toque. Código: `.em-aula` em `casa/visita.js` e `atrasDoDedo` em `escola/aula.js`.
- **A plaquinha de missão (no alto da tela, entre o botão de voltar e a engrenagem).** Diz o que está acontecendo agora, para a criança (figuras e rostos) e para os pais, que leem e podem ajudar.
  - **Linha de cima:** "OLHE" (cinza) quando a criança só assiste; "SUA VEZ" (lilás, com a moldura pulsando) quando o dia espera o gesto dela; "RECREIO" no brincar livre.
  - **Frase e contagem:** uma frase curta para ler em voz alta ("Pendure a mochila da Pipoca") e, quando houver, a contagem ("Toque em cada um · 2 de 4"). Cada passo feito ganha um certinho; no fim, um certinho grande e a plaquinha sobe.
  - **Como fazer:** tocar na plaquinha (ou no "?") abre embaixo dela a explicação do gesto, mostra a mãozinha na hora e faz a Capi repetir o pedido. Aos 12 s parada, a explicação abre sozinha.
  - **O dia:** embaixo, uma bolinha por momento (1 a 5); a de agora fica amarela e as feitas, verdes.
  - Código: `h.missao` em `js/escola/aula.js` (mostrar, contar, certo, como, pronta, tirar); os textos de cada momento estão em `js/escola/segunda.js`.
- **A turma de hoje:** Capi, Bolota, Kiko, Tuca e a Pipoca. A Lelê e a Jaci ainda não existem: os ganchos, os copinhos e as lancheiras delas continuam no prédio, mas no dia de aula ficam vazios ou guardados (ver a pergunta 1).

---
## Chegada (antes do momento 1)

A Pipoca chega de carro (o que já existe). Na primeira vez, a escola abre já no dia de aula; das outras vezes, a Capi espera no portão com duas plaquinhas: o **sino** (aula) e a **mãozinha** (brincar livre, só depois da segunda-feira concluída).

- **0–1500:** o carro para, a Pipoca desce de mochila nas costas (a mochila lilás, com o símbolo dela, que é uma pipoca) e acena.
- **1500–3000:** a Capi acena do portão e a turma aparece pela porta: o Kiko espia primeiro, a Tuca saltita e o Bolota vem atrás.
- **3000:** a câmera anda até o portão.
- A Capi diz: *"Bom dia, Pipoca! Que bom que você chegou!"*

## Momento 1: Chegada e roda (sala)

**1a. Pendurar a mochila**
- A turma entra e cada amigo pendura a mochila no gancho dele, em sequência: cada mochila voa do ombro para o gancho e balança.
- O gancho da Pipoca (o do símbolo pipoca) é o único vazio, e brilha.
- **Gesto:** a criança arrasta a mochila das costas da Pipoca até o gancho.
  - Soltou perto do gancho: a mochila encaixa, balança e toca `encaixar()`. A turma faz "ehh!", cada um com o seu som.
  - Soltou longe: a mochila volta para as costas dela e a mãozinha reaparece.

**1b. A roda**
- A Capi diz: *"Vamos fazer a roda!"*
- Todos vão para o tapete da roda e sentam, cada um na fatia do seu símbolo; a Pipoca senta na fatia dela. A Capi fica em pé no meio, de frente para a tela.

**1c. A chamada**
- Para cada amigo (Bolota, Kiko, Tuca), a Capi aponta e chama o nome.
  - O amigo levanta a mão (ou a asa) e faz o som dele, e um balãozinho com o símbolo dele aparece por cima.
  - O Bolota, tímido, primeiro se encolhe e depois levanta a mão bem devagar.
- Então a Capi chama: *"Pipoca?"*
- **Gesto:** a criança toca na Pipoca. Ela levanta a mão bem alto e diz *"Presente!"*.

**1d. Quantos vieram?**
- A Capi pergunta: *"Quantos amigos vieram hoje?"*
- **Gesto:** a criança toca em cada um da roda.
  - Cada toque faz o amigo pular, acende um número em cima da cabeça dele e toca `contar(n)` subindo.
  - Depois do último, os números se juntam no meio da roda e a Capi diz: *"Quatro amigos! Que turma bonita!"* A turma bate palmas.
- O total conta só as crianças da roda: a Capi conta, mas não entra na conta.

**1e. O tempo**
- A Capi aponta a janela: *"Como está o tempo hoje?"*
- Lá fora o céu mostra o tempo do dia (segunda: sol).
- **Gesto:** a criança toca no quadro do tempo até aparecer o tempo da janela (ou só uma vez, se já estiver certo).
  - Com a figurinha igual à janela, o quadradinho da segunda (a 1ª bolinha) acende.
  - Qualquer figurinha é aceita sem "errado": se não for a da janela, a Capi só olha para a janela e o quadro continua tocável.

## Momento 2: Letra do dia (lousa)

- **Ida:** a turma vai para as mesinhas e senta nas cadeirinhas; a Pipoca fica em pé ao lado da lousa, porque hoje é a ajudante.
- **2a. A letra:**
  - A Capi diz: *"Hoje a ajudante é a Pipoca! Pipoca começa com P!"*
  - A Capi escreve na lousa um **P** grande, devagar e com o giz, usando a mesma animação de traço da lousa.
- **2b. Passar o giz:**
  - O P vira um caminho pontilhado, como no jogo de traçar.
  - **Gesto:** a criança passa o dedo por cima do P, do jeito do traçar, sem nota nem erro: o traço aparece onde o dedo passa.
  - No fim, o P brilha e a turma bate palmas.
- **2c. A cesta do P:**
  - A Pipoca traz uma cestinha com 5 coisas da escola: **pincel**, **pá** (a pazinha da areia), **pote** (de giz), **bola** e **tambor**.
  - **Gesto:** a criança toca em cada uma. A Pipoca diz o nome dela, por exemplo *"Pincel!"*.
    - **Começa com P:** a coisa pula para perto do P na lousa e o P sorri.
    - **Não começa com P:** a coisa só dança na cestinha. Nada de "errado".
  - Com as 3 do P ao lado da lousa, a Capi diz: *"Pincel, pá e pote! Todos começam com P!"*

## Momento 3: Pintura no cavalete

- A Capi tira o pincel do armário e entrega para a Pipoca: *"Vamos pintar!"*
- **Gesto:** a cada toque no cavalete, a Pipoca pinta uma etapa. É a cena de pintura que já existe: ela vira de costas, pinta e vira de volta.
- **A pintura de hoje** é a FLOR. A etapa do caule pede a mistura de **azul + amarelo = verde**:
  - a Capi segura os dois potes;
  - **gesto:** a criança arrasta um pote até o outro;
  - as tintas se misturam num redemoinho e aparece o verde;
  - a Capi diz: *"Azul com amarelo fica verde!"*
- **Enquanto isso:** os amigos pintam nas mesinhas, cada um na sua folha, com o braço indo e voltando, e no fim mostram a folha.
- **No fim:**
  - a pintura da Pipoca vai para o mural, com uma tachinha;
  - a Capi diz: *"Que flor linda! Você vai levar para casa no fim do dia."*

## Momento 4: Mãos e lanche

- A turma vai para o banheirinho, em fila. Na primeira vez, a Capi diz: *"Antes do lanche, mãos limpinhas!"*
- **4a. Lavar as mãos:**
  - **Gesto:** a criança toca na torneira da pia da Pipoca.
  - A Pipoca lava as mãos com bolhinhas (a cena que já existe) e mostra as mãos limpinhas.
  - Os amigos lavam nas outras pias, um depois do outro.
- **4b. O lanche:**
  - Todos sentam à mesa do refeitório. A Capi traz as lancheiras numa bandeja, misturadas.
  - **Gesto:** a criança arrasta cada lancheira até o amigo do mesmo símbolo. O símbolo da lancheira brilha junto com o do amigo (no balãozinho em cima dele).
    - Lancheira certa: o amigo abraça a lancheira, abre e começa a comer a comida preferida (pose `come`).
    - Lancheira de outro: o amigo olha, faz o som dele, aponta para o dono certo (o balãozinho mostra o símbolo dono) e a lancheira volta para a bandeja.
  - A lancheira da Pipoca vai por último: ela come a pipoca dela.
  - Todos comendo por uns 4 s. Depois a Capi diz: *"Hora do recreio!"*

## Momento 5: Recreio (plantar na horta)

- A turma vai para o pátio. A Capi espera na horta com um saquinho de sementes: *"Vamos plantar uma cenoura!"*
- **5a. Cavar:** **gesto:** a criança toca no canteiro da semana; a pazinha cava um buraquinho.
- **5b. A semente:**
  - **Gesto:** a criança arrasta a sementinha do saquinho até o buraco.
  - A terra fecha por cima, com um montinho, e a plaquinha da cenoura aparece.
- **5c. Regar:**
  - **Gesto:** a criança toca no regador; ele voa até o canteiro e rega (como já faz).
  - O canteiro fica na fase 0 da semana, plantado: a fase muda de dia para dia, e não com regas.
- **5d. Brincar:** um minutinho livre no parquinho, com a turma brincando sozinha: o Kiko no escorregador, a Tuca no balanço e o Bolota na caixa de areia. A criança brinca com o que quiser.
- **5e. Fim:** depois de **40 s**, ou quando a criança tocar no sino da Capi, a Capi toca o sino.
  - A turma volta ao portão, cada um pega a mochila no caminho e a Pipoca pega a dela, com a flor enroladinha dentro.
  - Todos acenam. A Capi diz: *"Tchau, Pipoca! Até amanhã!"*
  - A Pipoca entra no carro, o carro vai para casa e lá a flor aparece na geladeira.

## Depois da segunda-feira

- O **Brincar Livre** da escola fica liberado: a mãozinha no portão.
- O dia seguinte é a **terça**: no portão, o sino leva a ela.
- A **lembrança** (a flor na geladeira) é um enfeite da casa, separado dos presentes das estações.

## O que precisa ser feito para isso

1. **O condutor do dia:** os momentos, as esperas pelos gestos, a mãozinha aos 5 s, o salvamento por momento e a transição com o sino e a turma andando em fila.
2. **A turma obedecendo ao roteiro:** ir a um lugar, sentar num lugar marcado, fazer uma pose ou um gesto quando o roteiro mandar. Hoje cada um decide sozinho; no dia de aula, o roteiro manda.
3. **Coisas novas:**
   - a mochila nas costas da Pipoca e dos amigos;
   - os balõezinhos de figura;
   - os números da contagem em cima da turma;
   - o P pontilhado na lousa;
   - a cestinha do P;
   - a mistura de tintas;
   - o saquinho de sementes;
   - a flor na geladeira da casa.
4. **As frases da Capi e da Pipoca:** uma lista de umas 25 frases em `ferramentas/frases-extras.mjs`, a gravar quando você liberar os áudios.

## Diferenças do construído para o roteiro

- **A mochila nas costas faz parte do desenho de cada um** (28/11/2026), com o corpo atrás e as alças na frente. Nos bonecos é `vestir('mochila', 'sim')`; na Pipoca, `rig.mochila(cor, { canudo })`. Quando sai das costas para o gancho, uma mochila inteira aparece no mesmo lugar e voa.
- **O recreio do pátio é longe da sala:** a ida e a volta para o portão são um corte. A turma anda um trecho, a tela clareia e todos aparecem lá.
- **No lanche,** a turma senta atrás da mesa, nos banquinhos. A Capi fica na ponta da mesa, com a bandeja.
- **O "voltar"** ainda vai direto para o mapa, sem a confirmação desenhada. O dia continua salvo no começo de cada momento.
