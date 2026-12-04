# Áudios pendentes (Pipoca Aprende)

A geração de voz está pausada até o fim da revisão das estações de desafio. Este arquivo junta tudo o que vai precisar
de áudio novo quando a geração voltar. Ao mudar uma fala no código, anote aqui.

Enquanto o áudio novo não existe, o texto antigo continua no código (se o texto mudar sem a gravação, a fala sai pela
voz do aparelho ou fica muda). Para ver no navegador quais falas estão sem gravação: `PC.debug.semGravacao` no console.

## 1. "Figurinha" vira "presente" (decidido em 12/11/2026)

Os textos que só aparecem escritos já foram trocados (área dos pais, contador da coleção). Faltam as falas:

| Onde | Fala de hoje | Fala nova |
|---|---|---|
| `telas/atividade.js` (fim da estação) | Parabéns! Você ganhou uma figurinha nova! | Parabéns! Você ganhou um presente novo! |
| `telas/album.js` `entrada` | Seu álbum! Toque numa figurinha. | Seus presentes! Toque num presente. |
| `telas/album.js` `vazio` | Brinque na trilha e ganhe figurinhas! | Brinque na trilha e ganhe presentes! |
| `telas/album.js` `nova` | Figurinha nova! Toque nela. | Presente novo! Toque nele. |
| `telas/album.js` `novas` | Figurinhas novas! Toque nelas. | Presentes novos! Toque neles. |
| `telas/album.js` `completo` | Álbum completo! Sessenta figurinhas! | Você ganhou todos os presentes! Setenta presentes! |
| `telas/album.js` `convite` | Toque numa figurinha! | Toque num presente! |
| `telas/album.js` `outraCena` | Suas figurinhas estão aqui! | Seus presentes estão aqui! |
| `telas/album.js` `nenhuma` | Nenhuma figurinha ainda. | Nenhum presente ainda. |

**Contagem** (`telas/album.js`, linha do "Você tem..."): hoje existem gravações de "Você tem uma figurinha!" até
"Você tem sessenta figurinhas!" (feminino). Vão precisar de **70 frases novas**, no masculino: "Você tem um presente!",
"Você tem dois presentes!", ..., "Você tem vinte e um presentes!", ..., "Você tem setenta presentes!". No código, trocar
`PC.voz.quantidade(ganhas, 'figurinha', 'figurinhas', { feminino: true })` por
`PC.voz.quantidade(ganhas, 'presente', 'presentes')`.

A decidir junto: a tela da coleção continua se chamando "álbum"? (A sugestão acima já fala em "Seus presentes".)

## 2. Outras pendências
- Nenhuma fala nova foi criada na Casa da Pipoca (etapas 1 a 5 e ajustes de 12/11/2026): as reações usam só sons e
  falas que já tinham gravação.
- As falas das estações de desafio vão mudar com a revisão em andamento (outra sessão): ver o que ela anotar.

## 3. O motor da história (capítulo 1, 01/12/2026)

Falas novas da Pipoca em `js/historia.js` (`PC.historia.FALA`). Sem gravação, aparecem só no balão.

| Chave | Fala |
|---|---|
| `chegada` | Chegamos na casa nova! Quanta caixa! |
| `novaCaixa` | Uma caixa da mudança! O que será que tem dentro? |
| `outroDia` | Essa caixa é para outro dia! |
| `cheia` | Tudo no baú! Agora é só arrumar. |
| `noite` | Já está de noite. Que sono! |
| `bomDia` + dia | Bom dia! Segunda! (um áudio por dia: Domingo, Segunda, Terça, Quarta, Quinta, Sexta, Sábado) |
| `fim` | A casa nova está arrumadinha! |

## 4. A introdução (01/12/2026)

Narração (hoje aparece só escrita, no alto da tela), em `js/telas/intro.js`:

| Cena | Fala |
|---|---|
| 1 | Esta é a Pipoca! |
| 2 | Ela mora com a Mamãe e o Papai. |
| 3 | Hoje é dia de mudança! |
| 3 | Tchau, apartamento! Vamos para a casa nova. |
| 4 | Lá vai a família, com o caminhão da mudança atrás! |
| 4 | Olha a escola nova da Pipoca! |
| 5 | Chegamos! Esta é a casa nova. |
| 5 | Vamos entrar? |
