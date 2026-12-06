// diagnostico.mjs — raio-x do traqueamento de uma página.
// Uso: node diagnostico.mjs https://minhapagina.com [https://outra-pagina ...]
// Lê o HTML como ele chega do servidor. Página montada por JavaScript (Lovable, React, construtores)
// pode esconder o Pixel daqui: nesse caso confira também pelo navegador (aba Rede / Meta Pixel Helper).
const urls = process.argv.slice(2);
if (!urls.length) { console.log("Uso: node diagnostico.mjs https://sua-pagina [mais páginas]"); process.exit(1); }

const contar = (s, re) => [...s.matchAll(re)].map((m) => m[1]);
const unicos = (l) => [...new Set(l)];

for (const url of urls) {
  const teste = new URL(url);
  teste.searchParams.set("utm_source", "teste_diag");
  teste.searchParams.set("utm_content", "anuncio|1234567890");
  console.log("\n================ " + url);
  let html = "";
  try {
    const r = await fetch(teste, { headers: { "User-Agent": "Mozilla/5.0 (diagnostico-traqueamento)" }, redirect: "follow" });
    html = await r.text();
    console.log(`Status ${r.status} · ${html.length.toLocaleString("pt-BR")} caracteres · final: ${r.url}`);
    const perdeu = !new URL(r.url).searchParams.get("utm_source");
    if (perdeu) console.log("✗ O redirecionamento APAGOU as UTMs da URL. Toda venda vinda daqui chega sem origem.");
  } catch (e) { console.log("✗ Não abriu: " + e.message); continue; }

  const pixels = contar(html, /fbq\(\s*['"]init['"]\s*,\s*['"](\d{8,20})['"]/g);
  const fbevents = (html.match(/connect\.facebook\.net\/[^"']*fbevents\.js/g) || []).length;
  const eventos = contar(html, /fbq\(\s*['"]track['"]\s*,\s*['"]([A-Za-z]+)['"]/g);
  const gtag = unicos(contar(html, /gtag\(\s*['"]config['"]\s*,\s*['"]([A-Z]{1,3}-[A-Z0-9-]+)['"]/g));
  const gtm = unicos(contar(html, /(GTM-[A-Z0-9]+)/g));
  const tiktok = unicos(contar(html, /ttq\.load\(\s*['"]([A-Z0-9]+)['"]/g));
  const outros = ["utmify", "stape", "trackify", "hyros", "redtrack", "voluum", "rastreio.js", "clarity.ms", "hotjar"].filter((n) => html.toLowerCase().includes(n));

  console.log("\nMeta Pixel");
  if (!pixels.length && !fbevents) console.log("  — nenhum Pixel no HTML (pode estar no GTM ou ser carregado por JS: conferir no navegador)");
  for (const p of unicos(pixels)) {
    const n = pixels.filter((x) => x === p).length;
    console.log(`  ${n > 1 ? "✗" : "✓"} Pixel ${p}${n > 1 ? `  iniciado ${n}x → evento DUPLICADO` : ""}`);
  }
  if (unicos(pixels).length > 1) console.log(`  ⚠ ${unicos(pixels).length} Pixels diferentes na mesma página: confirme se todos são seus e da mesma conta.`);
  if (fbevents > 1) console.log(`  ✗ fbevents.js carregado ${fbevents}x`);
  if (eventos.length) {
    const c = eventos.reduce((o, e) => ((o[e] = (o[e] || 0) + 1), o), {});
    console.log("  Eventos no HTML: " + Object.entries(c).map(([e, n]) => `${e}${n > 1 ? ` (${n}x ✗)` : ""}`).join(", "));
    if (c.Purchase) console.log("  ⚠ Purchase disparando nesta página: se não for a página de obrigado, está inflando vendas.");
  }
  if (gtag.length) console.log("Google: " + gtag.join(", "));
  if (gtm.length) console.log("Google Tag Manager: " + gtm.join(", ") + "  (Pixel dentro do GTM não aparece aqui; se o Pixel também está no HTML, pode duplicar)");
  if (tiktok.length) console.log("TikTok Pixel: " + tiktok.join(", "));
  if (outros.length) console.log("Outras ferramentas: " + outros.join(", ") + (outros.filter((o) => !["clarity.ms", "hotjar"].includes(o)).length > 1 ? "  ⚠ mais de um rastreador de UTM ao mesmo tempo" : ""));

  const links = unicos(contar(html, /href=["']([^"']+)["']/g)).filter((h) => /hotmart|kiwify|navenaut|pay\.|checkout|eduzz|perfectpay|ticto|braip|monetizze|cakto|lastlink|greenn/i.test(h));
  console.log("\nLinks de checkout no HTML: " + (links.length ? "" : "nenhum (botão por JavaScript? conferir clicando no navegador)"));
  for (const l of links.slice(0, 10)) {
    let leva = "";
    try { const u = new URL(l, url); leva = ["sck", "src", "utm_source", "utm_campaign", "utm_content"].filter((k) => u.searchParams.get(k)).join(", "); } catch {}
    console.log(`  ${leva ? "✓" : "·"} ${l.slice(0, 110)}${leva ? "   leva: " + leva : "   (sem parâmetros fixos: o rastreio.js precisa decorar na hora)"}`);
  }
  console.log("\nrastreio.js da skill: " + (html.includes("rastreio.js") ? "✓ instalado" : "✗ não encontrado"));
}
console.log("\nPróximo passo: conferir no navegador (Meta Pixel Helper + aba Rede filtrando 'facebook') clicando até o checkout.");
