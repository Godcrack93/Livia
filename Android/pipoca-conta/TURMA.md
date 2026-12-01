# A turma da escola — os três primeiros amigos (especificação)

São Bolota, Kiko e Tuca: bonecos vivos no motor de bonecos (`jogo/js/boneco.js`), um arquivo por espécie em `jogo/js/personagens/<nome>.js`, no mesmo formato da professora Capi (`personagens/capi.js`, o exemplo completo). Os esboços parados estão em `jogo/teste/escola-turma.html` (funções `bolota()`, `kiko()`, `tuca()`) e são o ponto de partida do visual. Este arquivo diz o que muda e como cada um se mexe.

Regras de todos (além de `CLEAN_CODE.md` §8 e §13):
- **Tamanho.** São crianças da idade da Pipoca: do chão até o alto da cabeça, entre 0,9 e 1,05 da altura dela (a Pipoca tem uns 324 px no mundo, na escala da casa e da escola). O laço da Tuca e o rabo do Kiko podem passar disso. Na página de conferência, eles aparecem ao lado da Pipoca e da Capi na mesma escala.
- **Estilo.** É o mesmo da Pipoca e da Capi:
  - contorno `#3A2A5A` com a mesma grossura proporcional;
  - olhos grandes e redondos, com brilho e cílios quando o bicho tem;
  - bochechas coradas e boca de criança;
  - nada de filtro nem gradiente.
- **Cara de bicho de verdade.** A criança precisa reconhecer o bicho pela silhueta: o que faz ser aquele bicho está escrito em cada um.
- **Eles não falam palavras.** A boca (ou o bico) mexe com o som próprio de cada um, que já existe em `PC.som`: `bolota()`, `enrolar()`, `kiko()`, `tuca(n)`. Não tem visemas de fala; uma pose `fala` ou o `falar()` do motor abre e fecha a boca em sílabas curtas.
- **A sombra fica no chão.** Quando o boneco sobe (pulo, pose no alto), a sombra encolhe e clareia, mas não sobe junto, como na Capi (`sombra.rx`/`sombra.opacity`).
- **Repouso limpo.** Nenhum enfeite "em uso" na pose normal: notas, coraçõezinhos e risquinhos só aparecem quando a ação acontece.
- **Poses de todos:** `normal`, `solta` (braços soltos, para andar), `feliz`, `acena`, `surpresa`, `palmas`, `pensa`, `sentada` (para os banquinhos, as cadeirinhas e a roda) e `come` (mastigando, para o lanche), além do ciclo de `andar`.
- **Viva.** Respira, pisca e olha em volta; as partes macias balançam atrasadas (`arrasto`); tem manias próprias (`manias`) quando parado.
- **Desempenho.** O mesmo da Capi: montado uma vez, só os atributos mudam, `dormir()` fora da tela.

---
## Bolota — tatu-bola, tímido

**O visual** (melhorar o esboço):
- **Tatu-bola de verdade:** a carapaça é a parte mais importante. Ela é uma CONCHA amarelo-mostarda que cobre as costas e os lados, com faixas largas (as cintas) bem marcadas e o escudinho de casca no alto da cabeça.
- **A cara:** focinho pontudo e comprido saindo de uma cabeça pequena, e as orelhinhas de tatu (em pé, ovais, rosadas por dentro).
- **O corpo:** a barriga de pele rosada clara aparece só na frente (o tatu-bola tem a barriga mole); as patinhas são curtas, com unhas.
- **O rabo:** curto e grosso, também de casca.
- **Postura tímida:** as mãos juntinhas na frente da barriga, a cabeça um pouco baixa, olhando de lado e para baixo, as bochechas coradas. O esboço já tem isso; mantenha o jeito, mas a carapaça precisa ler como concha, e não como uma capa com faixas.

**O que faz ser ele:** **se enrola numa bola.** A pose `bola` é um desenho diferente (`discretos`: forma 'bicho' | 'bola'): uma bola amarela de cintas, com o escudinho da cabeça e o do rabo encaixados um no outro, sem pernas e sem cara. Às vezes um olhinho espia por uma frestinha.

**Toque** (a reação dele, em quadros-chave):
- **0–150:** encolhe de susto (os olhos fecham, a cabeça afunda nos ombros, o corpo amassa).
- **150–330:** vira bola: o corpo encolhe e gira para a frente, e a carapaça se fecha. É uma troca de desenho escondida pelo movimento, com o corpo já pequeno e redondo na hora da troca. `enrolar()` aos 150.
- **330–1300:** bola parada, com uma respiração bem de leve (escala de 1 a 1,03). Aos 900, a frestinha abre e um olho espia para os lados.
- **1300–1700:** desenrola DEVAGAR (o contrário da virada). Termina na pose normal com cara de vergonha, as bochechas mais coradas, e toca `bolota()` aos 1600.
- Tocar de novo enquanto é bola: a bola dá um quique de 10 e continua bola um pouco mais.

**Manias** (parado):
- olha para os lados, tímido;
- mexe os dedinhos;
- encolhe os ombros e solta;
- espirra e se enrola por um instante, a mais rara.

**Andar:** passinhos curtos e rápidos, o corpo balançando de um lado para o outro, as mãos juntas.

---
## Kiko — quati, curioso

**O visual** (corrigir o esboço: o focinho estava estranho):
- **Quati de verdade:** o focinho é COMPRIDO, FINO e MÓVEL, um pouco virado para cima na ponta, com o narizinho escuro na ponta. Ele sai do meio da cara e aponta para a FRENTE e para BAIXO, afinando. Visto de frente, aparece como um cone que afina para baixo, com a ponta levantadinha, e não como uma tromba de elefante, nem focinho de tamanduá, nem nariz de porco.
- **Máscara:** clara em volta dos olhos (manchinhas claras em cima e embaixo de cada olho) e orelhas pequenas e redondas, com a borda clara.
- **Rabo:** comprido, EM PÉ, com anéis escuros e claros bem marcados. É a silhueta do Kiko: o rabo listrado em pé atrás dele.
- **Cores:** pelo marrom avermelhado; mãos e pés escuros, com dedos compridos de quem mexe em tudo.
- **A lupa:** fica na mão dele, como no esboço.

**O que faz ser ele:** **fareja e investiga.**
- **Pose `fareja`:** o focinho mexe para os lados (o ciclo gira a ponta do focinho em volta da base), com os olhos fechadinhos de concentração.
- **Pose `lupa`:** ele levanta a lupa até o olho, e através da lente o olho aparece GRANDE. É o olho desenhado de novo, maior, recortado pelo círculo da lente.

**Toque** (em quadros-chave):
- **0–200:** vira o focinho para o lado de quem tocou e fareja (a pontinha mexe 3 vezes). `kiko()` aos 0.
- **200–500:** levanta a lupa até o olho.
- **500–1300:** olha pela lupa, com o olho enorme na lente, piscando uma vez aos 900, e as sobrancelhas sobem de curiosidade.
- **1300–1600:** abaixa a lupa e faz cara feliz de "achei!", com um pulinho de 10.

**Manias** (parado):
- fareja o ar;
- olha pela lupa para o chão;
- o rabo balança de um lado para o outro;
- coça a orelha.

**Arrasto:** o rabo balança atrasado em relação ao corpo (do meio para a ponta, com a ponta atrasando mais), e as orelhinhas também.

**Andar:** passos rápidos, o rabo balançando em pé atrás e o focinho farejando à frente.

---
## Tuca — tucana, falante e cantora

**O visual** (o esboço está bom; ajustes):
- **Tucano-toco:** corpo preto arredondado com o peito branco-creme (a gravata), a pele laranja e o anel azul em volta dos olhos, o bicão laranja e amarelo com a pontinha preta, e as penas vermelhas embaixo do rabo.
- **O laço rosa:** fica no alto da cabeça.
- **Postura:** pés de passarinho (dois dedos para a frente, dois para trás) e as ASAS no lugar dos braços. As asas são as "mãos" dela: abrem, fecham, batem palmas e acenam com a ponta das penas.
- **O bico:** é a boca. Abre e fecha articulado (a parte de baixo gira em volta da base do bico), e o bico de cima é fixo à cabeça.
- **No repouso:** o bico fechado e sem notas.

**O que faz ser ela:** **canta.**
- **Pose `canta`:** bico abrindo e fechando no ritmo, cabeça balançando, asas abrindo um pouco, olhos fechadinhos.
- **As notas:** saem DO BICO aberto, sobem balançando e somem.
- **Pose `danca`:** balança de um lado para o outro e bate as asas.

**Toque** (em quadros-chave):
- **0–120:** antecipação: estufa o peito (escala do tronco de 1 a 1,06) e a cabeça vai para trás.
- **120–1000:** canta um trinado com 3 aberturas do bico, aos 120, 400 e 680. A cada abertura toca `tuca(n)`, com n subindo a cada toque, e sai uma nota do bico; as asas abrem.
- **1000–1300:** fecha o bico e faz uma reverência rapidinha, como quem termina a música.

**Manias** (parado):
- ajeita o laço com a ponta da asa;
- cantarola, com o bico abrindo um pouquinho e sem nota;
- pula de um pé para o outro;
- olha para cima.

**Arrasto:** o laço e as penas do rabo balançam atrasados.

**Andar:** passarinho não anda, saltita. Pulinhos com os dois pés juntos (o corpo sobe ~14 a cada 300 ms) e as asas um pouco abertas para equilibrar.

---
## Conferência (cada um)

Página de conferência `jogo/teste/<nome>-vivo.html`, no formato de `teste/capi-viva.html`:
- o bicho vivo no palco, ao lado da Pipoca e da Capi na mesma escala;
- um botão por pose, mais `andar ↔`, `falar`, `pular` e o TOQUE (a reação própria);
- a tira com todas as poses paradas.

Tiras de quadros (o passo `quadros` do testador) da reação ao toque e do andar. Olhe quadro a quadro: sem pulos de posição na troca de desenho, a sombra no chão, nada "em uso" no repouso.
