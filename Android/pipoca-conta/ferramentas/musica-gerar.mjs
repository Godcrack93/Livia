// Mundo da Pipoca — gera a música de fundo no ElevenLabs (Eleven Music) a partir de um plano por seções.
// Lê:  gravacao/musica-plano.json (modelo, formato e as seções), gravacao/chave-elevenlabs-musica.txt (chave com permissão "Music").
// Grava: gravacao/musica/<nome>-<n>.mp3 — cada rodada cria um arquivo novo (nunca apaga os anteriores), para ouvir e escolher.
// CADA RODADA GASTA CRÉDITO (a música inteira). O ElevenLabs não segue partitura: cada rodada sai com uma melodia diferente.
// Uso (ou pelo GERAR-MUSICA.bat):
//   node ferramentas/musica-gerar.mjs              gera uma versão
//   node ferramentas/musica-gerar.mjs --conferir   só confere o plano e mostra a duração (não gasta nada)
//   node ferramentas/musica-gerar.mjs --plano gravacao/outro-plano.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARQ_CHAVE = path.join(RAIZ, 'gravacao', 'chave-elevenlabs-musica.txt');
const PASTA_SAIDA = path.join(RAIZ, 'gravacao', 'musica');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const s = process.argv[i];
  if (!s.startsWith('--')) continue;
  args[s.slice(2)] = i + 1 < process.argv.length && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true;
}
const sair = (msg) => { console.error('\n' + msg); process.exit(1); };

// ---------- o plano ----------
const arqPlano = path.resolve(RAIZ, typeof args.plano === 'string' ? args.plano : 'gravacao/musica-plano.json');
let cfg;
try { cfg = JSON.parse(fs.readFileSync(arqPlano, 'utf8')); } catch (e) { sair(`Não consegui ler o plano ${arqPlano}: ${e.message}`); }
const partes = (cfg.plano && cfg.plano.chunks) || [];
if (!partes.length) sair('O plano não tem seções (plano.chunks).');
if (partes.length > 30) sair('O plano tem mais de 30 seções.');
let total = 0;
partes.forEach((p, i) => {
  const onde = `Seção ${i + 1}`;
  if (typeof p.text !== 'string' || !p.text.trim()) sair(`${onde}: falta o texto.`);
  if (!(p.duration_ms >= 3000 && p.duration_ms <= 120000)) sair(`${onde}: a duração precisa ficar entre 3 e 120 segundos.`);
  if (!Array.isArray(p.positive_styles) || !p.positive_styles.length) sair(`${onde}: faltam os estilos (positive_styles).`);
  total += p.duration_ms;
  console.log(`  ${String(i + 1).padStart(2)}. ${(p.duration_ms / 1000).toFixed(0).padStart(3)} s  ${p.text.split('\n')[0]}`);
});
if (total > 600000) sair('A música passa de 10 minutos.');
const min = Math.floor(total / 60000), seg = Math.round((total % 60000) / 1000);
console.log(`Total: ${min} min ${String(seg).padStart(2, '0')} s — modelo ${cfg.modelo}, formato ${cfg.formato}`);
if (args.conferir) { console.log('Plano conferido. Nada foi gerado.'); process.exit(0); }

// ---------- a chave ----------
let chave = '';
try { chave = fs.readFileSync(ARQ_CHAVE, 'utf8').replace(/^﻿/, '').trim(); } catch (e) { /* sem arquivo */ }
if (!chave || chave.startsWith('COLE')) {
  if (!fs.existsSync(ARQ_CHAVE)) fs.writeFileSync(ARQ_CHAVE, 'COLE AQUI A SUA CHAVE DO ELEVENLABS COM PERMISSÃO DE MÚSICA (começa com sk_) E SALVE\n');
  sair(`Falta a chave de música do ElevenLabs. Abra o arquivo abaixo no Bloco de Notas, troque o texto pela chave e salve:\n  ${ARQ_CHAVE}`);
}

// ---------- gerar ----------
const API = String(args.api || 'https://api.elevenlabs.io').replace(/\/$/, '');
const corpo = { model_id: cfg.modelo || 'music_v2_5', composition_plan: cfg.plano };
if (cfg.semente != null) corpo.seed = Number(cfg.semente);
console.log('Pedindo a música ao ElevenLabs (pode levar alguns minutos)...');
let r;
try {
  r = await fetch(`${API}/v1/music?output_format=${encodeURIComponent(cfg.formato || 'mp3_44100_128')}`, {
    method: 'POST',
    headers: { 'xi-api-key': chave, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(15 * 60 * 1000),
  });
} catch (e) { sair(`A rede falhou: ${e.message}. Nada foi salvo; confira no site do ElevenLabs se a geração foi cobrada antes de rodar de novo.`); }
if (!r.ok) {
  const txt = (await r.text().catch(() => '')).slice(0, 1500);
  if (r.status === 401 && /quota|credit/i.test(txt)) sair('Os créditos do ElevenLabs não bastam para esta música.\n' + txt);
  if (r.status === 401 || r.status === 403) sair(`O ElevenLabs recusou a chave (${r.status}). Confira se ela tem a permissão "Music" e se o plano da conta inclui a API de música.\n${txt}`);
  if (r.status === 422) sair('O ElevenLabs não aceitou o plano (422):\n' + txt);
  sair(`HTTP ${r.status}: ${txt}`);
}
const dados = Buffer.from(await r.arrayBuffer());
if (dados.length < 5000) sair('O áudio veio vazio ou curto demais.');
fs.mkdirSync(PASTA_SAIDA, { recursive: true });
const nome = String(cfg.nome || 'musica').replace(/[^a-z0-9-]/gi, '-');
let n = 1;
while (fs.existsSync(path.join(PASTA_SAIDA, `${nome}-${n}.mp3`))) n++;
const destino = path.join(PASTA_SAIDA, `${nome}-${n}.mp3`);
fs.writeFileSync(destino, dados);
const idMusica = r.headers.get('song-id');
console.log(`Salvo: ${destino} (${(dados.length / 1048576).toFixed(2)} MB)${idMusica ? ' — id no ElevenLabs: ' + idMusica : ''}`);
