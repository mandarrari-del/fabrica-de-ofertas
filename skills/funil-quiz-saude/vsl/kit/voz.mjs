#!/usr/bin/env node
// Narração da VSL pela ElevenLabs, com o tempo de cada palavra (para o texto acender no vídeo).
// Node 18+, sem dependências. Precisa de ffmpeg instalado.
//
// Chave: variável ELEVENLABS_API_KEY ou arquivo .env na pasta onde você roda o comando
// (linha: ELEVENLABS_API_KEY=...). A chave nunca vai para o código nem para o GitHub.
//
// Uso:
//   node kit/voz.mjs vozes                         lista as vozes da sua conta
//   node kit/voz.mjs amostra <voice_id> "texto"    gera uma amostra curta para escolher a voz
//   node kit/voz.mjs gerar <voice_id> roteiro.txt  gera a narração completa em saida/
// Opções: --modelo eleven_multilingual_v2 (padrão) | eleven_v3   --pausa 0.35 (segundos entre cenas)   --velocidade 1.05

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const API = "https://api.elevenlabs.io/v1";
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args.splice(i, 2)[1] : d; };
const MODELO = opt("modelo", "eleven_multilingual_v2");
const PAUSA = parseFloat(opt("pausa", "0.35"));
const VELOC = parseFloat(opt("velocidade", "1.05"));   // 0.7 a 1.2 (ritmo da fala)
const [cmd, a1, a2] = args;

function chave() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (fs.existsSync(".env")) {
    const m = fs.readFileSync(".env", "utf8").match(/^ELEVENLABS_API_KEY\s*=\s*(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  console.error("Falta a chave. Crie em elevenlabs.io → Developers → API Keys e salve em .env:\nELEVENLABS_API_KEY=sua_chave");
  process.exit(1);
}
async function el(url, body) {
  const r = await fetch(API + url, {
    method: body ? "POST" : "GET",
    headers: { "xi-api-key": chave(), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) { console.error(`ElevenLabs ${r.status}: ${await r.text()}`); process.exit(1); }
  return r.json();
}
const voz = (texto, id) => el(`/text-to-speech/${id}/with-timestamps?output_format=mp3_44100_128`, {
  text: texto, model_id: MODELO, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: VELOC }
});
const dur = f => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

// Lê o roteiro: cenas separadas por linha em branco; [img: x] e [destaque: y] por cena.
export function lerRoteiro(arq) {
  return fs.readFileSync(arq, "utf8").split(/\n\s*\n/).map(b => {
    const linhas = b.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#"));
    const cena = { img: null, destaques: [], texto: "" };
    for (const l of linhas) {
      let m;
      if ((m = l.match(/^\[img:\s*(.+?)\]$/i))) cena.img = m[1];
      else if ((m = l.match(/^\[destaque:\s*(.+?)\]$/i))) cena.destaques.push(m[1].toLowerCase());
      else cena.texto += (cena.texto ? " " : "") + l;
    }
    return cena;
  }).filter(c => c.texto);
}

// Junta os caracteres da ElevenLabs em palavras com início e fim.
function palavras(al, desloc) {
  const out = []; let atual = null;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) { if (atual) { out.push(atual); atual = null; } return; }
    if (!atual) atual = { p: "", ini: al.character_start_times_seconds[i] + desloc, fim: 0 };
    atual.p += ch; atual.fim = al.character_end_times_seconds[i] + desloc;
  });
  if (atual) out.push(atual);
  return out;
}

if (cmd === "vozes") {
  const { voices } = await el("/voices");
  for (const v of voices) console.log(`${v.voice_id}  ${v.name}  ${Object.values(v.labels || {}).join(", ")}`);
  console.log("\nDica: em elevenlabs.io → Voices → Voice Library dá para adicionar vozes em português à sua conta.");
} else if (cmd === "amostra" && a1 && a2) {
  const r = await voz(a2, a1);
  fs.writeFileSync(`amostra-${a1}.mp3`, Buffer.from(r.audio_base64, "base64"));
  console.log(`amostra-${a1}.mp3`);
} else if (cmd === "gerar" && a1 && a2) {
  const cenas = lerRoteiro(a2);
  fs.mkdirSync("saida/partes", { recursive: true });
  const lista = []; const todas = []; let t = 0;
  for (const [i, c] of cenas.entries()) {
    const nome = `saida/partes/cena-${String(i + 1).padStart(2, "0")}.mp3`;
    let r;
    if (fs.existsSync(nome + ".json") && JSON.parse(fs.readFileSync(nome + ".json", "utf8")).texto === c.texto) {
      r = JSON.parse(fs.readFileSync(nome + ".json", "utf8")).r;          // texto igual: reaproveita, não gasta crédito
    } else {
      process.stdout.write(`cena ${i + 1}/${cenas.length}… `);
      r = await voz(c.texto, a1);
      fs.writeFileSync(nome, Buffer.from(r.audio_base64, "base64"));
      fs.writeFileSync(nome + ".json", JSON.stringify({ texto: c.texto, r: { alignment: r.alignment } }));
      console.log("ok");
    }
    const d = dur(nome);
    todas.push({ ...c, ini: t, fim: t + d, palavras: palavras(r.alignment, t) });
    lista.push(`file '${path.resolve(nome)}'`);
    t += d + PAUSA;
  }
  // junta as cenas com a pausa entre elas
  const silencio = "saida/partes/pausa.mp3";
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(PAUSA), "-c:a", "libmp3lame", "-b:a", "128k", silencio]);
  fs.writeFileSync("saida/partes/lista.txt", lista.join(`\nfile '${path.resolve(silencio)}'\n`) + "\n");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "saida/partes/lista.txt", "-c:a", "libmp3lame", "-b:a", "192k", "saida/voz-bruta.mp3"]);
  fs.writeFileSync("saida/alinhamento.json", JSON.stringify({ duracao: t - PAUSA, cenas: todas }, null, 1));
  console.log(`\nPronto: saida/voz-bruta.mp3 (${(t - PAUSA).toFixed(1)} s) e saida/alinhamento.json`);
  console.log("Próximo: bash kit/tratar-voz.sh  →  node kit/montar.mjs");
} else {
  console.log("Uso: node kit/voz.mjs vozes | amostra <voice_id> \"texto\" | gerar <voice_id> roteiro.txt");
}
