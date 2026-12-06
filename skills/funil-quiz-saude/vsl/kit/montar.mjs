#!/usr/bin/env node
// Monta o vídeo da VSL com HyperFrames (HTML → MP4) a partir de saida/alinhamento.json.
// Cada cena: imagem de fundo com zoom lento (ou fundo de cor) e o texto da fala acendendo palavra por palavra.
//
// Uso: node kit/montar.mjs [--formato 4x5|9x16|16x9] [--cor "#2f7d5b"] [--fundo "#111418"] [--fonte Montserrat]
// Depois: cd saida/video && npx --yes hyperframes@latest render --output ../vsl.mp4
// Imagens: pasta imagens/ ao lado do roteiro (só licenciadas: Pexels, Unsplash, CC0, ou geradas por IA).

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const FORMATOS = { "4x5": [1080, 1350], "9x16": [1080, 1920], "16x9": [1920, 1080] };
const [W, H] = FORMATOS[opt("formato", "4x5")] || FORMATOS["4x5"];
const COR = opt("cor", "#e2fe26"), FUNDO = opt("fundo", "#101214"), FONTE = opt("fonte", "Montserrat");
const BUNDLED = ["Inter", "Montserrat", "Outfit", "Nunito", "Oswald", "Poppins", "Roboto", "Open Sans", "Lato", "Playfair Display", "EB Garamond"];
if (!BUNDLED.includes(FONTE)) console.warn(`Aviso: a fonte ${FONTE} não vem com o HyperFrames; use uma destas: ${BUNDLED.join(", ")}`);

const AL = JSON.parse(fs.readFileSync("saida/alinhamento.json", "utf8"));
const AUDIO = fs.existsSync("saida/audio-final.m4a") ? "saida/audio-final.m4a" : "saida/voz-bruta.mp3";
const OUT = "saida/video";
fs.mkdirSync(OUT + "/assets/img", { recursive: true });
fs.copyFileSync(AUDIO, `${OUT}/assets/audio${path.extname(AUDIO)}`);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const limpa = p => p.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]/g, "");
const FIM = +(AL.duracao + 0.8).toFixed(2);
const r2 = n => +n.toFixed(2);

let html = "", tl = "";
AL.cenas.forEach((c, i) => {
  const ini = r2(c.ini);
  const fim = i < AL.cenas.length - 1 ? r2(AL.cenas[i + 1].ini) : FIM;
  const d = r2(fim - ini);
  let img = "";
  if (c.img) {
    const orig = path.join("imagens", c.img);
    if (fs.existsSync(orig)) { fs.copyFileSync(orig, `${OUT}/assets/img/${c.img}`); img = `<img id="f${i}" class="foto" src="assets/img/${esc(c.img)}" alt="">`; }
    else console.warn(`Aviso: imagem não encontrada: ${orig} (cena ${i + 1} fica com fundo de cor)`);
  }
  const n = c.palavras.length;
  const tam = Math.round((W < H ? 1 : 0.8) * (n <= 8 ? 86 : n <= 16 ? 70 : n <= 26 ? 58 : 48));
  const dest = new Set(c.destaques.map(limpa));
  const spans = c.palavras.map((w, j) => `<span id="w${i}_${j}" class="w${dest.has(limpa(w.p)) ? " d" : ""}">${esc(w.p)}</span>`).join(" ");
  html += `
      <div id="c${i}" class="clip cena" data-start="${ini}" data-duration="${d}" data-track-index="1">
        ${img || `<div class="liso"></div>`}<div class="veu"></div>
        <p id="t${i}" class="texto" style="font-size:${tam}px">${spans}</p>
      </div>`;
  if (img) tl += `\n      tl.fromTo("#f${i}", { scale: 1.0 }, { scale: 1.1, duration: ${d}, ease: "none" }, ${ini});`;
  tl += `\n      tl.fromTo("#t${i}", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${ini});`;
  c.palavras.forEach((w, j) => {
    tl += `\n      tl.fromTo("#w${i}_${j}", { opacity: 0.28 }, { opacity: 1, duration: 0.12 }, ${r2(Math.max(ini, w.ini - 0.04))});`;
  });
});

const index = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${FUNDO}; }
      #root { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: ${FUNDO}; font-family: "${FONTE}", sans-serif; }
      .cena { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
      .foto { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; object-fit: cover; }
      .liso { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; background: radial-gradient(120% 90% at 50% 100%, ${COR}22, ${FUNDO} 60%); }
      .veu { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; background: linear-gradient(180deg, rgba(0,0,0,.15) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,.82) 100%); }
      .texto { position: absolute; left: ${Math.round(W * 0.08)}px; width: ${Math.round(W * 0.84)}px; bottom: ${Math.round(H * 0.12)}px;
        color: #fff; font-weight: 800; line-height: 1.12; letter-spacing: -0.02em; text-shadow: 0 4px 24px rgba(0,0,0,.45); }
      .w { display: inline-block; }
      .d { color: ${COR}; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${FIM}" data-width="${W}" data-height="${H}">${html}
      <audio id="narracao" class="clip" src="assets/audio${path.extname(AUDIO)}" data-start="0" data-duration="${FIM}" data-volume="1" data-track-index="9"></audio>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });${tl}
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(`${OUT}/index.html`, index);
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ id: "vsl", name: "vsl" }, null, 2));
console.log(`Pronto: ${OUT}/index.html (${W}x${H}, ${FIM} s, ${AL.cenas.length} cenas)`);
console.log(`Prévia:  cd ${OUT} && npx --yes hyperframes@latest preview`);
console.log(`Vídeo:   cd ${OUT} && npx --yes hyperframes@latest render --output ../vsl.mp4`);
console.log(`Web:     bash kit/comprimir.sh  (deixa abaixo de 25 MB e gera a capa)`);
