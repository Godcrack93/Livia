# Pipoca Aprende — roadmap dos passeios

A Pipoca entra no **carro da família** (parado na vaga, à esquerda da Casa da Pipoca) e vai visitar lugares. Cada lugar é uma cena nova de brincar livre, no mesmo jeito da casa: grande, de lado, a criança passeia arrastando o dedo, toca nas coisas e elas fazem algo. Os lugares têm gente: personagens com vida própria, que andam, brincam e reagem à Pipoca e ao toque.

Estado: **ideias aprovadas** (nov/2026). Começamos pela **Escola** (plano em `ESCOLA.md`).

## Como a viagem funciona (para todos os lugares)

1. Na casa, a criança toca no carro: a porta abre e a Pipoca entra (ou a criança arrasta a Pipoca até o carro).
2. O carro sai pela esquerda e aparece o **mapinha da cidade**, com os lugares desenhados como casinhas e ícones. Os que ainda não existem ficam com tapume e "em obras".
3. Toca num lugar: o carro anda pela estradinha do mapa até lá (uma animação curta) e a cena do lugar abre, com o carro chegando.
4. Para voltar, toca no carro (ou no botão da casinha): o carro leva a Pipoca de volta para a vaga.

O que cada lugar precisa: a cena (de lado, como a casa), os objetos que reagem ao toque, os personagens do lugar e, se fizer sentido, uma ligação leve com o que a criança aprende na trilha (números, letras), sem virar prova.

## Os lugares

| # | Lugar | O que tem para fazer | Personagens | Liga com |
|---|---|---|---|---|
| 1 | **Escola** | sala de aula, lousa, massinha, pintura, leitura, lanche, recreio, música | professora + turma (7 a 8 alunos) | letras, números, rotina |
| 2 | **Lava-rápido e posto** | encher o tanque, espuma, escovões, secador; o carro sai brilhando | frentista | o próprio carro |
| 3 | **Pracinha / parquinho** | escorregador, balanço, gangorra (precisa de dois), areia, pipoqueiro, sorveteiro | crianças da turma, vendedores | brincar junto |
| 4 | **Sítio do Vovô Tufo** | galinhas e pintinhos (os do jogo), vaca, horta, ovos no ninho, trator | Vovô Tufo, bichos do sítio | contar, cuidar |
| 5 | **Feira livre** | barracas, balança, sacolinha, pagar com moedinhas | feirantes (tucano, arara, quati da feirinha) | dinheiro, contar |
| 6 | **Supermercado** | carrinho, prateleiras, separar por cor e tipo, caixa | caixa, repositor | classificar, contar |
| 7 | **Praia** | castelo de areia, conchas, ondas, guarda-sol, picolé, siri | família na praia, salva-vidas | — |
| 8 | **Padaria** | sovar a massa, forno, pão de queijo, decorar bolo | padeiro | receitas, contar |
| 9 | **Médico e dentista dos bichos** | curativo, termômetro, estetoscópio, escovar dentes | doutora, pacientes | perder o medo |
| 10 | **Zoológico / Pantanal** | os bichos do álbum de antes (capivara, onça, tuiuiú, jacaré) | tratador | bichos do Brasil |
| 11 | **Festa junina** | bandeirinhas, pescaria, quadrilha, fogueira de mentira, comidas típicas | a turma toda | cultura brasileira |
| 12 | **Aeroporto e viagens** | etapa grande, mais para frente: outras cidades | — | — |

## Ordem sugerida

1. **Escola** — a maior e a que cria a base de tudo: o sistema de personagens com vida própria.
2. **Lava-rápido** — pequeno; completa a ida e volta do carro.
3. **Pracinha** — reaproveita a turma da escola fora da sala.
4. **Sítio do Vovô Tufo** — história da família da Pipoca e os pintinhos.
5. Os outros, conforme a vontade.

## Base técnica que todos vão usar

- **Personagens com vida própria**: o boneco animado da Pipoca (`js/pipoca.js`: molas, respirar, piscar, olhar, falar com a boca, poses) vira um **sistema de bonecos** que serve para qualquer bicho, cada um com as suas partes (orelhas, rabo, bico, casco). Cada personagem tem um "cérebro" simples: o que está fazendo agora, para onde vai, com quem brinca, como reage a um toque.
- **Cenas grandes de lado**: o motor da Casa da Pipoca (passeio com o dedo, pedaços de cenário em imagem, objetos que reagem, sons) vira a base de qualquer lugar.
- **Viagem**: o carro, o mapinha da cidade e a transição entre cenas.
- **Desempenho**: muitos personagens vivos ao mesmo tempo em celular fraco; medir com `--fraco` desde o primeiro boneco.
