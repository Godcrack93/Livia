# Presentes das estações — proposta de ordem (12/11/2026, aguardando aprovação; nada alterado no jogo)

## O que foi decidido
- O prêmio de cada estação passa a se chamar **presente** (antes, "figurinha").
- **Os bichos deixam de ser presente.** Os desenhos (fig01…fig60) continuam no jogo para as palavras e para os bichos da
  casa; só não são mais dados nas estações.
- **A ordem é fixa**: em cada bloco de 5 estações, 4 objetos de pouca ou nenhuma interação e, na 5ª, um objeto bem
  interativo. As duas filas vão do mais simples ao mais legal: a estação 5 dá o interativo mais simples e a 70 dá o
  "grande prêmio", o objeto mais elaborado do jogo (ainda a criar).

## A conta (mudou em relação ao levantamento anterior)
- A trilha tem **70 estações**: 56 vagas simples + 14 interativas.
- Sem os bichos, existem **50 objetos que são só prêmio**. Os outros 6 prêmios de hoje (móbile, bandeirinhas, dois
  quadros, pipa e luzinhas curtas) já vêm na casa inicial e eram "provisórios".
- Faltam **20**: o grande prêmio (novo) + **19 enfeites tirados da casa inicial**, que passa a começar mais vazia para
  a criança decorar com o que ganha. Quem já tem a casa salva não perde nada.

**Saem da casa inicial (19):** quadro de paisagem, quadro de flor, quadro da casinha, quadro do foguete, quadro do
arco-íris, porta-retrato, vasinho, tapete do quarto, prateleira da sala, prateleira do quarto, relógio, bandeirinhas,
móbile, luzinhas curtas, luzinhas, abajur, criado-mudo, livros, pipa.

**Continuam na casa inicial:** cama, sofá, tapete da sala, luminária de pé, foto do sagui (tem a história do Vovô
Tufo), geladeira com os ímãs, pia e fogão da cozinha, pia, banheira, cortina e toalha do banheiro, balanço e varal.

## A ordem proposta
Interativos (estações múltiplas de 5) em **negrito**.

| Estações | Presentes |
|---|---|
| 1–5 | quadro de paisagem, quadro de flor, quadro da casinha, quadro do foguete, **patinho** (no banho com a Pipoca) |
| 6–10 | quadro do arco-íris, porta-retrato, vasinho, planta da sala, **pião** (gira e a Pipoca bate palmas) |
| 11–15 | plantinha do banheiro, manjericão, hortelã, cebolinha, **carrinho** (a Pipoca empurra) |
| 16–20 | carrinho de flores, tapete do quarto, tapetinho do banheiro, sabonete, **ursinho** (abraço) |
| 21–25 | papel higiênico, pano de prato, escorredor, prateleira da sala, **filtro de barro** (copo d'água) |
| 26–30 | prateleira do quarto, prateleira do banheiro, relógio, espelho, **fruteira** (frutas para comer) |
| 31–35 | bandeirinhas, móbile, luzinhas curtas, luzinhas, **balde de pipoca** (punhados para comer) |
| 36–40 | abajur, luminária do teto, despertador, ventilador, **bola** (física, chute) |
| 41–45 | pantufas, criado-mudo, cômoda, guarda-roupa, **liquidificador** (fruta vira suco) |
| 46–50 | rack, baú, vaso sanitário, casinha de passarinho, **panela** (cozinha um prato no fogão) |
| 51–55 | aquário, mesa, cadeira amarela, cadeira rosa, **televisão** (a Pipoca assiste) |
| 56–60 | pufe, poltrona, banco, hortinha, **piscininha** |
| 61–65 | regador, escova de dente, livros, estante, **rede** (deita e balança) |
| 66–70 | baldinho, mesinha, pipa, panela de pipoca, **GRANDE PRÊMIO** (novo, a definir) |

Dependências conferidas: a fruteira (30) vem antes do liquidificador (45) e da panela (50); o balde de pipoca (35)
antes da panela de pipoca (69); a hortinha (59) antes do regador (61). As pias, o fogão e o sofá vêm com a casa.

**Atenção:** as estações 1 a 4 são as grátis. Com esta ordem, quem não assina ganha só quatro quadros; o primeiro
interativo (patinho, estação 5) já fica atrás da assinatura.

## Grande prêmio (estação 70) — ideias para escolher
1. **Casa na árvore na mangueira do quintal** (recomendada): uma escada até uma casinha no galho, com janelinha e um
   escorregador. A Pipoca sobe, acena da janela e desce escorregando; à noite acende uma lanterninha lá dentro.
2. **Cama elástica**: cada toque faz a Pipoca pular mais alto, até dar uma cambalhota no ar com estrelinhas.
3. **Trenzinho**: um trilho que dá a volta no térreo; a Pipoca senta no vagão e passeia pela casa.

## Onde mexer quando for aprovado
- `jogo/js/figurinhas.js`: `RECOMPENSAS` (a lista acima; os bichos saem).
- `jogo/js/casa/itens.js`: `CASA.inicial()` (os 19 enfeites saem).
- Textos e falas com "figurinha": ver `gravacao/AUDIOS-PENDENTES.md`.
