#!/usr/bin/env node
/* Confere o site como uma pessoa rolando: prints no computador e no celular,
   peso baixado, travadas na rolagem, erros no console e imagens quebradas.

   Uso:
     cd kit && npm install            (só na primeira vez: instala o puppeteer-core)
     node kit/checar.mjs ../modelo/index.html        (ou uma URL: https://…)
   Opções:
     --pontos 0,0.1,0.2,…   onde tirar os prints (fração da página; padrão 11 pontos)
     --saida PASTA          padrão: checagem/ ao lado do index.html
     --chrome CAMINHO       Chrome/Chromium instalado (o script tenta achar sozinho)

   Gera PASTA/computador-XX.png, PASTA/celular-XX.png e PASTA/relatorio.md */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let puppeteer;
try { puppeteer = require("puppeteer-core"); }
catch { console.error("Falta o puppeteer-core. Rode: cd kit && npm install"); process.exit(1); }

const args = process.argv.slice(2);
const alvo = args.find(a => !a.startsWith("--") && !/^[\d.,]+$/.test(a));
if (!alvo) { console.error("Uso: node kit/checar.mjs caminho/index.html | https://…"); process.exit(1); }
const opt = k => { const i = args.indexOf("--" + k); return i > -1 ? args[i + 1] : null; };
const url = /^https?:/.test(alvo) ? alvo : pathToFileURL(path.resolve(alvo)).href;
const pontos = (opt("pontos") || "0,0.05,0.1,0.15,0.2,0.3,0.4,0.5,0.65,0.8,1").split(",").map(Number);
const saida = path.resolve(opt("saida") || (/^https?:/.test(alvo) ? "checagem" : path.join(path.dirname(path.resolve(alvo)), "checagem")));
const chrome = opt("chrome") || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "C:/Program Files/Google/Chrome/Application/chrome.exe"
].find(p => fs.existsSync(p));
if (!chrome) { console.error("Não achei o Chrome. Passe --chrome CAMINHO"); process.exit(1); }
fs.mkdirSync(saida, { recursive: true });

const APARELHOS = [
  { nome: "computador", w: 1440, h: 900, mobile: false, dpr: 1, limiteMB: 15 },
  { nome: "celular", w: 390, h: 844, mobile: true, dpr: 2, limiteMB: 8 }
];
const browser = await puppeteer.launch({ executablePath: chrome, headless: "new", args: ["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"] });
const linhas = [`# Checagem do site\n\n${url}\n`];
let problemas = 0;

for (const ap of APARELHOS) {
  const page = await browser.newPage();
  await page.setViewport({ width: ap.w, height: ap.h, isMobile: ap.mobile, hasTouch: ap.mobile, deviceScaleFactor: ap.dpr });
  const erros = [], quebrados = new Set(); let bytes = 0;
  page.on("console", m => { if (m.type() === "error") erros.push(m.text()); });
  page.on("pageerror", e => erros.push(String(e)));
  page.on("requestfailed", r => quebrados.add(r.url()));
  page.on("response", async r => { if (r.status() >= 400) quebrados.add(r.url() + " (" + r.status() + ")"); try { const b = await r.buffer(); bytes += b.length; } catch {} });

  await page.goto(url, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction("window.__pronto === true", { timeout: 20000 }).catch(() => erros.push("motor não sinalizou __pronto"));
  await new Promise(r => setTimeout(r, 2500)); // deixa os quadros baixarem

  // rola a página inteira devagar medindo o maior intervalo entre quadros
  const travada = await page.evaluate(async () => {
    const alt = document.documentElement.scrollHeight - innerHeight;
    let ult = performance.now(), maior = 0, y = 0, vivo = true;
    (function mede(t) { maior = Math.max(maior, t - ult); ult = t; if (vivo) requestAnimationFrame(mede); })(ult);
    while (y < alt) { y = Math.min(alt, y + innerHeight / 14); scrollTo(0, y); await new Promise(r => setTimeout(r, 16)); }
    vivo = false; scrollTo(0, 0);
    return Math.round(maior);
  });

  for (const p of pontos) {
    await page.evaluate(f => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), p);
    await new Promise(r => setTimeout(r, 700));
    await page.screenshot({ path: path.join(saida, `${ap.nome}-${String(Math.round(p * 100)).padStart(3, "0")}.png`) });
  }
  // canvas vazio = quadro não desenhou
  const vazios = await page.evaluate(async () => {
    const out = [];
    for (const c of document.querySelectorAll("canvas")) {
      c.scrollIntoView(); await new Promise(r => setTimeout(r, 400));
      try { const d = c.getContext("2d").getImageData(c.width / 2 | 0, c.height / 2 | 0, 1, 1).data; if (!d[3]) out.push(c.closest("section")?.dataset.i); } catch {}
    }
    return out;
  });

  const mb = bytes / 1048576;
  linhas.push(`## ${ap.nome} (${ap.w}×${ap.h})`,
    `- Peso baixado: **${mb.toFixed(1)} MB** ${mb > ap.limiteMB ? `⚠️ acima de ${ap.limiteMB} MB` : "✓"}`,
    `- Maior travada na rolagem: **${travada} ms** ${travada > 50 ? "⚠️ acima de 50 ms (reduza quadros/largura)" : "✓"}`,
    `- Cenas com canvas vazio: ${vazios.length ? "⚠️ " + vazios.join(", ") : "nenhuma ✓"}`,
    `- Arquivos quebrados: ${quebrados.size ? "⚠️\n" + [...quebrados].slice(0, 15).map(u => "  - " + u).join("\n") : "nenhum ✓"}`,
    `- Erros no console: ${erros.length ? "⚠️\n" + erros.slice(0, 15).map(e => "  - " + e).join("\n") : "nenhum ✓"}`, "");
  problemas += (mb > ap.limiteMB) + (travada > 50) + vazios.length + quebrados.size + erros.length;
  await page.close();
}
await browser.close();
linhas.push(problemas ? `**${problemas} ponto(s) para olhar.**` : "**Tudo certo.**", "", `Prints em ${saida}`);
fs.writeFileSync(path.join(saida, "relatorio.md"), linhas.join("\n"));
console.log(linhas.join("\n"));
