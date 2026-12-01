# Clean Code — regras do Pipoca Aprende

Regras de estilo e limpeza do jogo (HTML/JS/SVG dentro de um WebView Android). Adaptado do `CLEAN_CODE.md` do projeto Gestão: a base é a mesma; o que muda é o que pesa num jogo para crianças de 4 a 6 anos rodando em celular fraco. O que o jogo é e como cada atividade funciona está no `PROJETO.md`; aqui fica só o **como escrever**.

## Preceitos

O código é lido muito mais do que é escrito. Otimize para o próximo leitor — que pode ser uma sessão nova sem nenhum contexto.
Clareza vale mais que esperteza. Limpeza incremental vale mais que reescrita.

## 0. Inegociáveis

- **Regra do Escoteiro.** Cada arquivo que você toca fica um pouco mais limpo, mirando o problema real do arquivo. Sem reescrever atividades vizinhas "já que estou aqui".
- **Não quebre comportamento** salvo pedido explícito. Inclui o que a criança sente: tempo das falas, travas de toque, demonstração, ajudas.
- **Sem generalidade especulativa.** Nada de variação, opção ou "gancho para o futuro" que nenhuma estação usa agora.
- **Proposta antes de código** para ideia nova (jogo, variação, tela): apresente e espere o "pode criar".
- Se não der para deixar limpo, diga o que ficou sujo e por quê.
- **Não se consolida por conta própria** duplicação que envolva assinatura (Play Billing, `assinatura.js`, ponte nativa), progresso salvo (`dados.js`, conversões de versão) ou o que a criança acessa sozinha (área dos pais, compras, links). Aponte e pergunte.

## 1. Nomes

- Em português, com o vocabulário do jogo: `estacao`, `rodada`, `estagio`, `sorteio`, `alvo`, `faixa`, `fala`, `cubinho`, `pintinho`. Uma palavra por conceito (não alterne `estacao`/`fase`/`nivel` para a mesma coisa; `fase` é o objeto de `PC.fases`).
- Funções são verbos (`sortearRodada`, `mostrarOpcoes`, `contarJunto`); booleanos são predicados (`resolvida`, `podeAgir`, `ehBicho`).
- Os ganchos que a moldura espera têm nome fixo: `instrucao`, `proximoGesto`, `ajudar`, `resolver`, `estado`, `destruir`.
- Ao renomear, atualize o alcance real (inclusive `ferramentas/` e `PROJETO.md`).

## 2. Funções e o padrão das atividades

- Cada atividade registra `PC.atividades.registrar(id, { rodada(ctx), totalRodadas })`. A `rodada(ctx)` é uma closure grande, com funções internas que compartilham o estado da rodada. **Esse é o padrão do jogo** e não deve ser quebrado em classes ou arquivos por causa de tamanho.
- Dentro dele valem as regras de sempre: cada função interna faz uma coisa, com nome que dispensa comentário; o sorteio fica fora da `rodada` (funções puras no topo do arquivo: `sortearRodada`, `quantidadesComparar`…); textos de fala ficam em funções pequenas (`fraseErro`, `textoInstrucao`).
- Variações por estágio (`ctx.estagio`) são escolhidas num lugar só (no sorteio ou no começo da rodada) e guardadas num campo (`variacao`); o resto do código pergunta a esse campo, sem espalhar `if (estagio === 3)`.
- Argumento booleano que escolhe caminho quase sempre são duas funções.
- Promessas que dependem da rodada respeitam `ctx.sinal` (abortam quando a rodada acaba) e esperam com `ctx.esperar` (que segura durante o "Quer parar?").

## 3. Comentários

Os cabeçalhos dos arquivos e das funções contam **o porquê** de cada escolha pensando na criança ("só o primeiro toque vale até o retorno terminar", "sem número flutuando sobre os pintinhos"). Isso é parte do projeto: mantenha e atualize junto com o código.

Não escreva: narração da linha seguinte, código comentado, `TODO` sem dono. Se o comentário explica **o quê**, renomeie ou extraia.

## 4. Duplicação

- A mesma regra em dois lugares vira uma só (ex.: `PC.jogoDa` decide quais estações são o mesmo jogo, para a moldura e para as ferramentas).
- Semelhança acidental entre atividades não se unifica: o retorno do juntar e o do separar parecem iguais, mas mudam por motivos diferentes.
- **Exceção conhecida:** `ferramentas/frases-extras.mjs` tem uma cópia das estações de números e das regras de sorteio, para listar as falas sem abrir o jogo. Mudou estação, faixa ou fala no jogo → atualize a cópia no mesmo turno.

## 5. Arquivos

- Uma atividade por arquivo em `jogo/js/atividades/`; telas em `jogo/js/telas/`; a casa em `jogo/js/casa/`. Dados de progresso só por `PC.dados`.
- Mudou o formato do que é salvo no aparelho → nova versão em `dados.js` com conversão da anterior (como `MAPA_60_70`). Nunca perca o progresso de quem já joga.

## 6. Regras da criança (valem para toda atividade)

- **Toque:** áreas de toque de pelo menos 140 px no palco de 1600 × 900; só o primeiro toque vale até o retorno terminar; arrastar e tocar fazem a mesma coisa quando os dois existem.
- **Retorno:** sempre descritivo e neutro ("Temos quatro. Precisamos de cinco."), número no fim; nada de "errado" nem "não". "Quase!" só quando errou por um.
- **Números:** nenhum número flutuando sobre os objetos; o número aparece no balão da Pipoca (`ctx.falar(texto, { mostrar: n })`) ou numa placa presa ao objeto.
- **Ajudas:** 2º erro seguido → ajuda que ensina (contar junto, mostrar o que falta); 3º → mãozinha com `proximoGesto()`.
- **Demonstração:** só na 1ª rodada com `demo`, e a Pipoca mostra uma vez.

## 7. Sorteio

- Sempre `U.escolher`, `U.aleatorio` e `U.embaralhar` (com semente), nunca `Math.random` dentro de atividade: os testes precisam ser repetíveis. (A comemoração da moldura usa `Math.random` de propósito, para não mexer no sorteio.)
- O que se sorteia por rodada passa por `ctx.sorteio` (`escolher`, `marcar`), para não repetir na jogada nem começar igual à jogada anterior.

## 8. Desempenho (celular fraco)

- Anime só `transform` e `opacity`; nada de filtros SVG, sombras animadas ou `width/height/left/top` em animação.
- Desenhos repetidos (o mesmo SVG para muitos objetos) são montados uma vez e reaproveitados.
- Toda mudança visível se mede com `--fraco` (ver §10).

## 9. Fala e arte

- **Fala:** números por extenso (`PC.voz.extenso`, `PC.voz.quantidade` para concordar); frases curtas, que a voz divide nos pontos. Toda frase nova entra em `ferramentas/frases-extras.mjs` (números e telas) ou `ferramentas/frases-letras.mjs` (letras). **Nenhum áudio é gerado** (ElevenLabs, `vozes-gerar`) sem pedido explícito do usuário; calcular o custo pode.
- **Termos:** no Prado, "pedacinhos"; da Lagoa em diante, "sílabas".
- **Arte:** SVG próprio, fofo, contorno `#3A2A5A`; bichos com cara de bicho (nunca bolinha com olhos); cores dos tokens de `PC.cores` quando existir um.

## 10. Testes e checagem

O projeto tem um testador automático: `ferramentas/testar.mjs` (Chrome sem janela, joga sozinho com os gestos certos, tira fotos). Mudou uma atividade:

1. `node --check` nos arquivos alterados.
2. Rode as estações dessa atividade até a tela de Parabéns (`#estacao=N`, e `&estagio=2|3` para forçar uma variação), com `--rapido`; nenhuma exceção nem erro no console.
3. Tire fotos de cada variação e **olhe as fotos**.
4. Rode também com `--fraco`.
5. Mudou a trilha ou o sorteio: jogue as 70 estações duas vezes (estação concluída e repetição) e confira que nada se repete dentro da jogada.

O que só o celular mostra (zoom, toque com dois dedos, som) fica dito como não verificado.

## 11. Antes de encerrar

1. A checagem do §10 rodou e passou (não presuma).
2. Sumiu a regra duplicada? As cópias em `ferramentas/` foram atualizadas?
3. Nomes e estrutura dizem a intenção; os comentários dizem o porquê.
4. `PROJETO.md` continua verdadeiro (trilha, atividades, prêmios).
5. Nada de áudio gerado, nada de commit sem pedido.

## 12. Como trabalhar

- Leia a atividade inteira antes de mexer e use o vocabulário dela.
- Descreva a menor mudança numa frase antes de começar.
- Não invente arquivo, tela ou dado salvo que ninguém pediu.
- Prioridade: pedido atual > convenção já existente nos arquivos > `PROJETO.md` > este arquivo > idioma genérico do JS.

## 13. Coisas tocáveis (casa, escola e os próximos lugares)

**Repouso (regra fixa).** Um objeto parado NUNCA mostra as partes que só existem enquanto ele funciona. Exemplos:
- o bebedouro parado não tem arco de água;
- o sino parado não tem risquinhos de vibração;
- a torneira fechada não tem fio de água;
- o fogão apagado não tem chama;
- o instrumento parado não tem notas musicais.

Água, fumaça, chama, notas, brilhos, faíscas, riscos de movimento e coisas no meio do caminho (o pincel no meio da pincelada, a fruta saindo da lancheira) aparecem quando a ação começa e somem quando ela acaba. A exceção é um estado que a criança ligou e que se vê que está ligado (a torneira aberta, o rádio tocando); ele desliga com outro toque. O que a ação deixa feito pode ficar: o rabisco na lousa, a pincelada na tela, a planta que cresceu.

**Animação coerente.** Antes de programar, a animação é descrita em quadros-chave (o que acontece a cada momento, em ms). Ela segue o objeto de verdade:
- **Origem:** tudo nasce no ponto certo. A água sai do bico, a gota cai da torneira, a nota sai do instrumento.
- **Trajetória:** respeita a física. A água sobe em arco e cai na bacia, não no chão; o que cai, acelera.
- **Princípios:** os 12 princípios já usados na casa (antecipação, exagero na medida, continuidade e assentamento) e um tempo que a criança consegue acompanhar (de 300 a 1500 ms por ação).
- **Começo e fim:** a água começa no bico e cresce até a bacia, e quando fecha o fio some do bico para a ponta, com uma última gota.
- **Volta ao repouso:** o objeto termina exatamente no desenho de repouso, sem pulo nem corte.
- **Partículas:** são acabamento da ação, nunca a ação inteira, e saem do lugar certo, na cor e no tamanho do objeto.
- **Som:** sincronizado com o quadro em que a coisa acontece. O "tum" toca quando o tambor é batido, não antes.
- **A Pipoca:** quando a ação tem a Pipoca, ela está no lugar certo e de frente para a coisa (bebe com a boca no jato, lava as mãos com as mãos na água).

**A sombra fica no chão.** Quando a coisa (ou o personagem) sai do chão — pula, voa, cai, é levada pelo dedo — a sombra NÃO vai junto: fica no chão embaixo dela, menor e mais clara quanto mais alto ela está, e volta ao normal quando ela pousa. No desenho, a sombra é sempre `CASA.sombra` (class `casa-sombra`): o motor esconde essa e põe a do chão nos movimentos dele (arrastar, cair, a física da bola, `ctx.pular`). Numa animação própria que levanta uma parte do desenho, a sombra fica fora do grupo que se move.

**O mundo é sólido.** A bola e o que voa batem no que existe: chão, paredes, móveis e o telhado (`C.SOLIDOS` do lugar), e rolam por ele. Nada atravessa o telhado nem some para fora da tela sem a câmera ir atrás.

**O que se mostra dá para usar.** Uma interação não revela coisas com que não dá para brincar. Se o armário abre e mostra materiais, a criança consegue tirar e usar esses materiais; se não, o armário não abre, ou mostra só o que dá para pegar. Gaveta, caixa, lancheira e porta seguem a mesma regra: o que aparece lá dentro é pegável, ou o abrir faz alguma coisa clara (a fruta sai e a Pipoca come).

**Toques que somam constroem algo.** Uma sequência de toques leva a um resultado que a criança reconhece, nunca a uma soma abstrata. A lousa desenha uma borboleta ou um peixe passo a passo, um traço por toque, e no fim o desenho pronto comemora; a tela do cavalete pinta uma figura simples por partes. Cada toque acrescenta uma parte que faz sentido sozinha (o corpo, depois as asas...), e o próximo desenho só começa depois de o atual ficar pronto.

**Conferência.** Fotografe a ação em uma tira de quadros (o passo `quadros` de `ferramentas/testar.mjs`), do repouso de antes até o repouso de depois, e olhe quadro por quadro. Uma animação só está pronta quando a tira conta a história sem nenhum quadro estranho.

## 14. Trabalho dividido entre agentes

Quem divide o trabalho escreve, para cada coisa a fazer:
- **O repouso:** o que aparece e o que não aparece.
- **A ação em quadros-chave:** tempos, onde nasce cada elemento, o caminho, como termina, o som em cada momento e o que a Pipoca faz.
- **O que não pode acontecer:** os erros previsíveis.
- **Como conferir:** a tira de quadros.

Instrução genérica ("um arquinho de água e partículas") não serve: o agente preenche os detalhes do jeito dele e o resultado sai estranho. Ao receber o trabalho, quem dividiu olha as tiras de quadros antes de dar por pronto.
