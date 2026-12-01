// Mundo da Pipoca — todas as falas possíveis das estações de letras (as pares), geradas a partir do banco de palavras
// (jogo/js/palavras.js) e dos modelos de frase de cada atividade (jogo/js/atividades/*.js), com a mesma grafia.
// O robô (frases-coletar.mjs) só ouve as palavras que sorteou; aqui entram todas as que podem aparecer.
// Cada fala vai para a PRIMEIRA estação em que pode aparecer (frases-montar.mjs tira as repetidas).
// Uso: import frasesLetras from './frases-letras.mjs'; frasesLetras() → [{ origem: 'estacao-02', texto }, ...]
// Se mudar uma fala numa atividade de letras, mude aqui também.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const JS = path.resolve(AQUI, '..', 'jogo', 'js');
const require = createRequire(import.meta.url);

export default function frasesLetras() {
  // carrega o banco de palavras, as figurinhas e a trilha num "window" falso
  const antes = globalThis.window;
  globalThis.window = { PC: { atividades: { obter() { return null; } } } };
  for (const f of ['palavras.js', 'figurinhas.js', 'fases.js']) {
    const arq = path.join(JS, f);
    delete require.cache[require.resolve(arq)];
    require(arq);
  }
  const PC = globalThis.window.PC;
  globalThis.window = antes;
  const P = PC.palavras;

  const M = s => s.charAt(0).toUpperCase() + s.slice(1);
  const nome = w => P.nome(w), Nome = w => M(P.nome(w));
  const fs = s => P.falaSilaba(s);
  const L = l => P.falaLetra(l);
  const ehA = w => P.artigo(w) === 'a';
  const VOGAIS = ['A', 'E', 'I', 'O', 'U'];
  const PEDACOS = ['', 'um pedaço', 'dois pedaços', 'três pedaços', 'quatro pedaços', 'cinco pedaços'];
  const todas = P.lista;

  const A = {
    // jogo/js/atividades/tambor.js
    // jogo/js/atividades/tambor.js (fase: a estação inteira — o termo e os estágios dependem dela)
    tambor(p, f, fase) {
      // termo: no Prado "pedacinho"; fora dele "sílaba" (feminino: "uma sílaba", "duas sílabas")
      const sil = !!(fase && fase.regiao && fase.regiao !== 'prado');
      const NUM = sil ? ['', 'uma', 'duas', 'três', 'quatro', 'cinco'] : ['', 'um', 'dois', 'três', 'quatro', 'cinco'];
      const qtd = n => NUM[n] + ' ' + (sil ? (n === 1 ? 'sílaba' : 'sílabas') : (n === 1 ? 'pedacinho' : 'pedacinhos'));
      const W = P.filtrar({ silabas: p.silabas, bichos: p.bichos ? true : undefined });
      // estágio da estação: a posição dela entre as estações do mesmo jogo (telas/atividade.js)
      const chave = PC.jogoDa(fase);
      const estagio = Math.min(3, PC.fases.filter(x => PC.jogoDa(x) === chave && x.n <= fase.n).length);
      // a primeira estação do tambor fora do Prado apresenta a palavra "sílaba" (na primeira vez que é jogada)
      const apresenta = PC.fases.find(x => x.atividade === 'tambor' && x.regiao && x.regiao !== 'prado');
      if (apresenta && apresenta.n === fase.n) f('Sabia? Esses pedacinhos têm nome: sílabas!');
      if (p.demo) { f('Para apagar, toque na bolinha.'); f('Agora é sua vez!'); }
      // estágio 1 (e a vez da criança no estágio 2; o nome e as sílabas também servem à ajuda)
      for (const w of W) {
        const s = w.silabas.map(fs);
        f(`Bata no tambor: um toque para ${sil ? 'cada sílaba' : 'cada pedacinho'}. ${Nome(w)}!`);
        f(Nome(w) + '!');
        s.forEach(x => f(x));
        f(`${Nome(w)} tem ${qtd(s.length)}: ${s.join(', ')}.`);
      }
      // estágio 2: "qual é mais comprida"
      if (estagio >= 2) {
        f('Qual palavra é mais comprida?');
        for (const w of W) {
          const k = w.silabas.length;
          f(`Eu bato primeiro. ${Nome(w)}!`);
          f(`Agora é sua vez! ${Nome(w)}!`);
          // erro: "Gato tem dois pedacinhos. Borboleta tem quatro." — a voz divide nas frases, então basta cada metade
          if (W.some(o => o.silabas.length > k)) f(`${Nome(w)} tem ${qtd(k)}.`);
          if (W.some(o => o.silabas.length < k)) { f(`${Nome(w)} tem ${NUM[k]}.`); f(`${Nome(w)} tem mais ${sil ? 'sílabas' : 'pedacinhos'}!`); }
        }
      }
      // estágio 3: "sem a Pipoca dizer" (só bichos do álbum, sem as plantas)
      if (estagio >= 3) {
        const B = P.filtrar({ silabas: p.silabas, bichos: true }).filter(w => ['ipe', 'caju'].indexOf(w.id) < 0);
        f(`Que bicho é? Bata ${sil ? 'as sílabas' : 'os pedacinhos'} dele!`);
        for (const w of B) {
          f(`Esse bicho tem ${qtd(w.silabas.length)}.`);
          f(Nome(w) + '!');
          w.silabas.map(fs).forEach(x => f(x));
        }
      }
    },
    // jogo/js/atividades/tracar.js (modo letra)
    tracar(p, f) {
      if (!p.letras) return;
      f('Comece na bolinha verde.');
      f('Agora arraste o dedo pela setinha!');
      ['Agora o tracinho do meio!', 'Agora os tracinhos deitados!', 'Agora a barriga!', 'Agora a barriga de cima!',
        'Agora a barriga de baixo!', 'Agora a perninha!'].forEach(t => f(t));
      if (p.demo) f(`Olha como se escreve a letra ${L(p.letras[0])}!`);
      for (const l of p.letras) {
        f(`Vamos escrever a letra ${L(l)}! Comece na bolinha verde.`);
        const ws = P.filtrar({ iniciais: [l] });              // (aqui não há desenhos carregados: todas as do banco)
        f(M(L(l)) + '!');
        ws.forEach(w => f(`${M(L(l))} de ${nome(w)}!`));
      }
    },
    // jogo/js/atividades/inicial.js
    inicial(p, f) {
      const modo = p.modo === 'bicho' ? 'bicho' : 'letra';
      const W = P.filtrar({ iniciais: p.letras }).filter(w => w.id !== 'escada');
      const letras = [...new Set([...p.letras, ...VOGAIS])];
      const esticada = w => {
        const s = fs(w.silabas[0]);
        const m = s.match(/[aeiouáéíóúâêôãõ]/i);
        const comeco = m ? s.slice(0, m.index) + m[0].repeat(3) + s.slice(m.index + 1) : s;
        const resto = w.silabas.slice(1).join('').toLowerCase();
        return M(comeco) + '… ' + (resto ? resto + '. ' : '') + Nome(w) + '!';
      };
      if (modo === 'letra') {
        for (const l of letras) { f(`${L(l)},`); f(`ou ${L(l)}?`); f(`Toque na letra ${L(l)}!`); }
        for (const w of W) {
          f(`${Nome(w)}! Com que letra começa ${nome(w)}?`);
          f(`${M(L(w.inicial))}! ${Nome(w)} começa com ${L(w.inicial)}!`);
          f(esticada(w));
          for (const l of letras) if (l !== w.inicial) f(`Essa é a letra ${L(l)}. ${Nome(w)} começa com ${L(w.inicial)}.`);
        }
      } else {
        for (const l of p.letras) { f(`Qual começa com ${L(l)}?`); f(M(L(l)) + '!'); }
        // opções: a certa e outras do banco (com figura)
        for (const w of todas) {
          f(Nome(w) + ','); f(nome(w) + ','); f(`ou ${nome(w)}?`);
          f(`Toque ${ehA(w) ? 'na' : 'no'} ${nome(w)}!`);
          f(`${ehA(w) ? 'Essa é a' : 'Esse é o'} ${nome(w)}. ${Nome(w)} começa com ${L(w.inicial)}.`);
        }
        for (const w of W) { f(`${Nome(w)}! ${Nome(w)} começa com ${L(w.inicial)}!`); f(esticada(w)); }
      }
    },
    // jogo/js/atividades/rimas.js
    rimas(p, f) {
      const R = P.filtrar({ rima: true });
      const G = P.gruposDeRima();
      f('Escute o fim!');
      for (const w of R) {
        f(Nome(w) + '!');
        const s = w.silabas.map(fs);
        f(s.join('… ') + '… ' + s[s.length - 1] + '!');
      }
      if (p.modo === 'intruso') {
        f('Qual não rima?');
        for (const g of Object.values(G)) for (const a of g) for (const b of g) if (a !== b) {
          f(`${Nome(a)} rima com ${nome(b)}. Qual não rima?`);
          f(`${Nome(a)}, ${nome(b)}!`);
        }
        for (const w of R) f(`Isso! ${Nome(w)} não rima.`);
      } else {
        for (const g of Object.values(G)) for (const m of g) {
          f(`${Nome(m)} rima com…?`);
          for (const c of g) if (c !== m) f(`${Nome(m)}, ${nome(c)}! Rimou!`);
        }
        for (const w of R) f(`${Nome(w)} não rima.`);
      }
    },
    // jogo/js/atividades/montar.js
    montar(p, f) {
      const W = P.filtrar({ silabas: p.silabas, bichos: p.bichos ? true : undefined });
      const daPalavra = new Set(W.flatMap(w => w.silabas));
      const despistes = p.despiste ? new Set(todas.flatMap(w => w.silabas)) : new Set();
      if (p.demo) f('Toque numa folhinha para ouvir.');
      for (const w of W) { f(`Vamos montar ${nome(w)}! Arraste as folhinhas para os espaços.`); f(`Vamos montar ${nome(w)}!`); f(Nome(w) + '!'); }
      for (const s of daPalavra) { f(M(fs(s)) + '…'); f(`Aqui vai ${fs(s)}.`); if (p.demo) f(`Olhe! ${M(fs(s))} vai aqui.`); }
      for (const s of new Set([...daPalavra, ...despistes])) { f(M(fs(s)) + '…'); f(`Essa é ${fs(s)}.`); }
    },
    // jogo/js/atividades/pares.js
    pares(p, f) {
      f('Leve cada ovinho para o ninho da mesma letra!');
      for (const l of p.letras) {
        f(`${M(L(l))} grande e ${L(l)} pequeno!`); f(`Esse é o ${L(l)} pequeno.`); f(`${M(L(l))} pequeno.`);
        f(`${M(L(l))} grande.`); f(`O ${L(l)} pequeno vai no ninho do ${L(l)} grande!`);
      }
    },
    // jogo/js/atividades/ler.js
    ler(p, f) {
      const W = P.filtrar({ silabas: p.silabas });
      f('Leia comigo! Que palavra é essa?');
      f('Que palavra é essa?');                           // rodadas seguintes
      f('Vamos ler devagar, sílaba por sílaba.');
      if (p.demo) { f('Olhe como eu leio: toco em cada sílaba.'); f('Agora toque no pato!'); }
      for (const w of W) { f(Nome(w) + '!'); w.silabas.forEach(s => f(fs(s))); }
      for (const w of todas) f(`${ehA(w) ? 'Essa é' : 'Esse é'} ${P.artigo(w)} ${nome(w)}. Toque nas sílabas e leia de novo.`);
    },
  };

  // jogo/js/atividades/tracar.js (modo letra), estágio 3: "Bola! Com que letra começa? Escolha e escreva!"
  // (só da 3ª estação de traçar letras em diante; o estágio 2 não tem fala nova)
  function tracarLetrasEstagios(fase, f) {
    const p = fase.params;
    if (fase.atividade !== 'tracar' || !p.letras) return;
    const posicao = PC.fases.filter(g => PC.jogoDa(g) === PC.jogoDa(fase) && g.n <= fase.n).length;
    if (posicao < 3) return;
    for (const l of p.letras) {
      const W = P.filtrar({ iniciais: [l] }).filter(w => w.id !== 'escada');
      if (!W.length) continue;                              // Z, H, X: a rodada fica no estágio 2
      const outras = p.letras.filter(x => x !== l);
      const erradas = outras.length ? outras : VOGAIS.filter(x => x !== l);
      for (const x of [l, ...erradas]) { f(`${M(L(x))},`); f(`ou ${L(x)}?`); }
      f(`Toque na letra ${L(l)}!`);
      f(`Vamos escrever a letra ${L(l)}!`);
      for (const w of W) {
        f(`${Nome(w)}! Com que letra começa? Escolha e escreva!`);
        f(`${Nome(w)}!`);
        f(`${M(L(l))}! ${Nome(w)} começa com ${L(l)}!`);
        for (const x of erradas) f(`Essa é a letra ${L(x)}. ${Nome(w)} começa com ${L(l)}.`);
        f(`${M(L(l))}! ${M(L(l))} de ${nome(w)}!`);
      }
    }
  }

  const lista = [];
  for (const fase of PC.fases) {
    if (fase.materia !== 'letras' || !A[fase.atividade]) continue;
    const origem = 'estacao-' + String(fase.n).padStart(2, '0');
    A[fase.atividade](fase.params, texto => lista.push({ origem, texto }), fase);
    tracarLetrasEstagios(fase, texto => lista.push({ origem, texto }));
  }
  return lista;
}
