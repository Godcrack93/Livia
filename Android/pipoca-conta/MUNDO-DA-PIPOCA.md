# Mundo da Pipoca — proposta de mudança de rumo (para aprovar)

Estado: **aprovado** (30/11/2026; decisões na seção 8). **Etapa 1 feita** (ver o fim da seção 7). **Etapa 2, o motor da história, feita em 01/12/2026** (ver `CAPITULO-1.md`, último item). Falta escolher os nomes dos pais (antes da etapa 3).

## Em uma frase

O jogo deixa de ser uma trilha de desafios com prêmios e vira um **mundo para brincar**: a casa da Pipoca, a escola e, depois, os passeios. Uma **história leve, contada em dias**, vai abrindo coisas novas aos poucos. O aprender continua, mas acontece **dentro da história** (na escola, com a família), e não em fases de certo e errado.

---

## 1. O nome: Mundo da Pipoca

| | Hoje | Proposta |
|---|---|---|
| Nome no jogo | Pipoca Aprende | **Mundo da Pipoca** |
| Nome na loja | "Pipoca Aprende: letras e números" | "Mundo da Pipoca: casa e escola" (a lista de lugares cresce com o jogo) |
| applicationId | `br.livia.pipocaaprende` | `br.livia.mundodapipoca`: ainda dá para trocar, porque nada foi publicado; depois da Play, não dá mais |
| Assinatura na Play | `pipoca_mensal`, "Pipoca Aprende – assinatura mensal" | `mundo_mensal`, "Mundo da Pipoca – assinatura mensal" (ainda não foi criada no Play Console) |
| Pasta | `Android/pipoca-conta/` | `Android/mundo-da-pipoca/`. Da última vez, o Windows travou a renomeação: fecho o Android Studio e os servidores antes de tentar |
| Logo da abertura | "Pipoca Aprende" | logo novo "Mundo da Pipoca" (esboços para escolher antes) |

Também muda o nome no app Android (rótulo e tema), na política de privacidade, no README, no PROJETO.md e nos títulos dos documentos. As falas gravadas que dizem o nome antigo ou "figurinha" entram na lista de áudios pendentes, para quando a gravação for liberada.

## 2. O que sai (guardado, não apagado)

Vai para `guardado/desafios/`, com um LEIAME explicando como voltar:
- **A trilha**: o mapa das 70 estações, o "Parabéns" e as regras da moldura (erros e dicas em degraus).
- **As 14 atividades**: torre, juntar, separar, feirinha, sapinho, pintinhos, traçar, tambor das sílabas, letra inicial, rimas, montar, pares e ler.
- **O álbum de figurinhas e a lista de presentes das estações** (`PREMIOS-INTERACAO.md`), que perdem o sentido.

**Ficam:** a abertura, a engrenagem, a área dos pais, o portão dos adultos, o limite diário, a música e todo o motor de cenários (casa, escola, carro, bonecos, visitas e plaquinha de missão). A área dos pais troca o "progresso por estação" por **"a história até aqui"** (em que dia a Pipoca está e o que já foi descoberto).

**Mais para frente, se fizer sentido:** algumas brincadeiras guardadas podem voltar como coisas para fazer **dentro de um lugar**, como a feirinha na Feira livre ou os pintinhos no Sítio do Vovô Tufo. Nunca como fase com estrela.

**Navegação nova:**
```
abertura ──Jogar──> a casa (onde a história parou)
                     ├──carro──> mapa da cidade ──> escola (depois: outros lugares)
                     └──engrenagem → cadeado dos adultos──[portão]──> pais
```

## 3. A história em dias (o que faz o jogo andar)

O tempo do jogo anda em **dias**. Um dia de escola tem uns 10 a 15 minutos, se a criança seguir só a história:

1. **Manhã em casa**: a Pipoca acorda no quarto, toma café com a Mamãe e o Papai e põe a mochila.
2. **Ida para a escola**: o carro sai com um dos pais dirigindo e a Pipoca na cadeirinha atrás.
3. **Escola**: o dia de aula guiado de ~5 minutos, como a segunda-feira que já está pronta.
4. **Volta e tarde livre em casa**: a **novidade do dia** chega (ver seção 4) e a criança brinca o quanto quiser.
5. **Noite**: banho, historinha com os pais e cama. **Dormir é o que passa para o dia seguinte.**

Regras:
- **A criança nunca é obrigada a seguir a história.** Pode brincar na casa o tempo que quiser; a história só anda quando ela faz o próximo passo.
- **A plaquinha de missão vale no mundo todo**, não só na escola. Em casa ela mostra o próximo passo ("SUA VEZ · Hora de ir para a escola!", "Dê boa noite para a Pipoca") e pode ser ignorada. No brincar livre ela mostra "BRINCAR" com um sininho para quem quiser continuar a história.
- **Semana 1 é a semana da escola** (segunda a sexta, com os ajudantes e as letras P, B, T, K e C, como em `ESCOLA.md`). O **fim de semana** é um passeio em família; o primeiro pode ser o Sítio do Vovô Tufo (o pai do Papai), que já tem foto na casa.
- Terminada a semana, **qualquer dia pode ser repetido**, e a escola fica livre para brincar.

## 4. Desbloquear os itens da casa aos poucos

### A casa começa com menos
Hoje a casa já vem cheia de enfeites, e os outros ~60 itens vinham das estações. A proposta é que ela comece com **o básico de uma família morando ali**:

| Cômodo | Já vem |
|---|---|
| Quarto da Pipoca | cama, criado-mudo, abajur, tapete |
| Quarto dos pais | cama de casal, guarda-roupa (o quarto de cima é dividido em dois: decisão 1) |
| Banheiro | pia, vaso, banheira, toalhas |
| Sala | sofá, tapete, luminária, a foto do sagui |
| Cozinha | geladeira, pia, fogão, mesa e cadeiras |
| Quintal | varal |

Saem da casa inicial (passam a ser descobertas): luzinhas, bandeirinhas, pipa, quadros, móbile, prateleiras com livros, balanço e o resto.

### De onde vêm as coisas novas (três fontes)
1. **A escola: o que a Pipoca faz na aula vira coisa em casa.**
   - Exemplos: a flor pintada vai para a geladeira (já está pronto); plantar a cenoura traz a horta; a música traz o tambor; a letra do dia vira um ímã de letra na geladeira; o lanche traz a lancheira e a fruteira.
2. **Os pais: presentes e coisas feitas em família.**
   - Exemplos: montar a casinha de passarinho com o Papai; fazer pipoca com a Mamãe (a pipoqueira); pendurar as luzinhas juntos numa noite.
3. **Os passeios: lembranças de cada lugar.**
   - Exemplos: a pracinha traz a bola e a pipa; o Sítio do Vovô Tufo traz os pintinhos.

### Como a novidade chega
- Quando a Pipoca volta para casa, a novidade aparece numa **cena curta**: a Mamãe ou o Papai mostra a coisa, ela brilha e a plaquinha diz o que é ("Novidade: a horta!").
- Coisas que têm lugar certo já aparecem **montadas** (a horta no quintal). As outras entram no **baú**, que passa a mostrar **só o que já foi descoberto**.
- Um ritmo de **2 a 3 novidades por dia** faz a primeira semana trazer umas 12 a 15 coisas. O resto vem dos fins de semana e dos passeios.

### A horta (o primeiro exemplo completo)
1. **Segunda**, no recreio, a Pipoca planta uma cenoura no canteiro da escola (já está pronto).
2. **À noite**, no jantar, ela conta para os pais. Um balão de figura mostra a cenoura e a Mamãe tem uma ideia.
3. **Na terça de manhã**, o Papai está terminando um **canteiro no quintal**. Ele entrega à Pipoca as sementinhas e o **regador**, e ela planta a primeira coisa da horta de casa.
4. **A cada dia de jogo**, a horta cresce uma fase, como o canteiro da escola. Regar com o regador deixa a planta mais bonita, mas ela nunca morre. No fim da semana tem colheita, e a cenoura vai para a cozinha.

A horta **não existe** antes da segunda-feira. Hoje a "hortinha" é um item do baú; com a mudança, ela vira o canteiro do quintal.

## 5. Os pais da Pipoca

**Quem são:** Mamãe e Papai, **saguis como ela** (os tufos brancos de pipoca na orelha são de família). São adultos: cerca de 1,4 vez a altura da Pipoca, com proporções de gente grande. Cada um precisa ser reconhecido de longe, por exemplo:
- **Mamãe:** tufos maiores e mais redondos, uma blusa ou avental de cor viva;
- **Papai:** gorrinho de pelo mais escuro, uma camisa xadrez ou um suéter.

Antes de desenhar de verdade, mostro **2 ou 3 esboços diferentes de cada um** para escolher. Os dois vão no mesmo motor de bonecos da turma, com o mesmo estilo, contorno e paleta.

**O que fazem na casa:** moram lá e têm uma **rotina viva**, com o mesmo "cérebro" das visitas.
- **Mamãe:** cozinha, cuida da horta, lê no sofá.
- **Papai:** lava a louça, conserta coisas, brinca de bola no quintal.
- **Os dois:** à noite, contam história na cama da Pipoca.
- **Tocar num deles:** um carinho, um abraço ou um aceno.
- **Juntos com a Pipoca:** comer à mesa, regar a horta, sentar no sofá.

**Mudanças que isso traz:**
- **O carro:** hoje a Pipoca dirige sozinha. Com os pais, um deles dirige e ela vai atrás, na cadeirinha.
- **As visitas:** a Capi não vem mais sempre à casa (era só para teste). Amigos e a professora visitam em dias da história.
- **A família:** o Vovô Tufo é pai do Papai, e o porta-retrato da Pipoca com a Mamãe passa a ser a família de verdade.
- **Os pais falam?** Hoje só a Pipoca e a Capi falam palavras. Os pais, adultos, falam também (decisão 3): as falas deles entram no roteiro de gravação desde já, mas os áudios só serão gerados quando a gravação for liberada. Até lá, ficam mudos, como as outras falas, e a plaquinha explica.

## 6. Assinatura

Antes, a assinatura liberava as estações 5 a 70. Sem estações, ela precisa liberar outra coisa. Sugestão:
- **Grátis:** a casa inteira para brincar e a **segunda-feira completa** (manhã, escola, horta e noite).
- **Assinatura:** o resto da semana, os fins de semana, os passeios e os capítulos novos que forem saindo.

Assim a criança nunca perde o que já ganhou. Quando a assinatura acaba, a história fica parada no dia em que está, sem mensagem de perda. (Aprovado: decisão 2.)

## 7. Ordem de trabalho

1. **Nome e limpeza:** o nome novo, o applicationId, a pasta, a abertura indo direto para a casa e os desafios guardados.
2. **O motor da história:**
   - os dias e o que já foi descoberto, salvo no aparelho;
   - a casa inicial menor e o baú mostrando só o que já foi descoberto;
   - a plaquinha de missão na casa;
   - o "dormir passa o dia".
3. **Os pais:**
   - esboços para escolher;
   - os bonecos;
   - a rotina na casa;
   - o carro com eles dirigindo;
   - o quarto dos pais.
4. **A segunda-feira inteira:** manhã em casa, a escola (pronta), a tarde, a noite e a horta aparecendo na terça.
5. **Terça a sexta** e, depois, o primeiro fim de semana.

### O que a etapa 1 fez (30/11/2026)
- **Nome:** o jogo, o logo da abertura, o título, a área dos pais e o paywall se chamam Mundo da Pipoca.
- **App Android:** `br.livia.mundodapipoca` (pacote Kotlin, namespace e applicationId), o tema `Tema.MundoDaPipoca`, a assinatura `mundo_mensal`, o APK `MundoDaPipoca.apk` e a política de privacidade.
- **Jogo salvo:** a chave nova é `mundo-da-pipoca:v1`, então o jogo começa do zero.
- **Desafios guardados:** em `guardado/desafios/jogo/js/` estão as 13 atividades, o mapa, a tela da atividade e do Parabéns, o álbum, `fases.js`, `torre.js`, `medalhoes.js` e os desenhos das palavras (`palavras-arte-1/2.js`). Para voltar, basta devolver os arquivos para `jogo/js/` e as linhas `<script>` para `index.html`.
- **Ficaram no jogo:** `figurinhas*.js` (os desenhos dos bichos, que a casa usa) e `palavras.js` (o nome das letras dos ímãs).
- **Navegação:** o "Jogar" vai direto para a casa; o voltar da casa e da escola leva à abertura.
- **Área dos pais:** "A história até aqui" (dias de escola e lembranças) substitui o progresso por estação; os textos da assinatura seguem a seção 6.
- **Ainda não mudou:** o baú da casa só tinha o que vinha das estações, então por enquanto ele fica quase vazio. A etapa 2 resolve isso com as descobertas da história. As páginas de teste em `jogo/teste/` que usavam as atividades não abrem mais. Os comentários de `dados.js` e das ferramentas de voz ainda falam em estações.

## 8. Decisões (30/11/2026)

1. **Quarto dos pais:** o quarto de cima, que é grande (uns 4.000 px, quase três telas), é **dividido em dois**: o quarto da Pipoca e o dos pais, com uma parede e uma porta no meio.
2. **Assinatura:** como na seção 6. Grátis: a casa inteira e a segunda-feira completa. Assinatura: o resto da semana, os fins de semana, os passeios e os capítulos novos.
3. **Os pais falam palavras.** As falas deles entram no roteiro de gravação, mas **os áudios ainda não serão gerados**.
4. **Nomes:** **Canjica** (a Mamãe) e **Paçoca** (o Papai), escolhidos em 01/12/2026. A Pipoca sempre os chama de "Mamãe" e "Papai"; o nome próprio aparece quando outros personagens falam com eles (a Capi, o Vovô Tufo) e na área dos pais.
5. **Jogo salvo:** começa do zero. O progresso das estações não é convertido.

### Pares de nomes sugeridos para os pais

| | Mamãe | Papai | Por quê |
|---|---|---|---|
| A | **Canjica** | **Paçoca** | doces de festa junina, como a Pipoca: a família toda tem "nome de quitute" (o Vovô Tufo é a exceção, apelido de avô) |
| B | **Pitanga** | **Jatobá** | uma fruta e uma árvore do Brasil, combinando com o mundo de bichos e plantas brasileiras do jogo |
| C | **Nina** | **Beto** | nomes de gente, curtos e fáceis de falar |
| D | **Lia** | **Téo** | também curtos, um pouco mais modernos |

Todos têm som bem diferente dos nomes da turma (Capi, Bolota, Kiko, Tuca, Lelê, Jaci, Gui, Juca, Pulo) e do Vovô Tufo, para a criança não confundir.
