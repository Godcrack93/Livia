# Desafios guardados (a trilha do Pipoca Aprende)

Em 30/11/2026 o jogo virou **Mundo da Pipoca** (ver `MUNDO-DA-PIPOCA.md`) e as fases de desafio saíram do jogo, sem ser apagadas:

- `jogo/js/atividades/`: as 13 atividades (torre, juntar, separar, feirinha, sapinho, pintinhos, traçar, tambor, inicial, rimas, montar, pares, ler);
- `jogo/js/telas/`: o mapa da trilha, a tela da atividade (com a moldura e o Parabéns) e o álbum;
- `jogo/js/fases.js` (as 70 estações), `torre.js`, `medalhoes.js` e `palavras-arte-1.js` / `palavras-arte-2.js` (os desenhos das palavras).

As regras de cada atividade continuam descritas no `PROJETO.md` (seções 5 a 7).

**Para voltar:** copie os arquivos de volta para `jogo/js/` (nos mesmos caminhos) e devolva as linhas `<script>` ao `jogo/index.html`, na ordem do histórico do git: `medalhoes.js`, `palavras-arte-1.js`, `palavras-arte-2.js` e `torre.js` depois de `palavras.js`; `fases.js` logo depois de `ui.js`; as atividades e as telas `mapa`, `atividade` e `album` antes das telas da casa. Depois, volte o "Jogar" da abertura para a tela `mapa`.
