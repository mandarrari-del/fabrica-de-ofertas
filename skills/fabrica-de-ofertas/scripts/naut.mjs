#!/usr/bin/env node
// Ajudante da API pública da Naut (https://navenaut.com/api/public/v1/llm.txt).
// As chaves vêm do .env da pasta atual (NAUT_PUBLIC_KEY / NAUT_SECRET_KEY) e nunca são impressas.
//
//   node naut.mjs produtos                                   lista produtos, ofertas, ids e links
//   node naut.mjs ajustar-oferta <productId> <offerId> x.json  PATCH na oferta (valores em centavos)
//   node naut.mjs webhook <url> [evento,evento]              cria o webhook (padrão: paid, refunded, failed)
//   node naut.mjs webhooks                                   lista os webhooks
import { readFileSync, existsSync } from "node:fs";

const BASE = "https://navenaut.com/api/public/v1";

function lerEnv() {
  const env = { ...process.env };
  if (existsSync(".env")) {
    for (const linha of readFileSync(".env", "utf8").split(/\r?\n/)) {
      const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  const pk = env.NAUT_PUBLIC_KEY, sk = env.NAUT_SECRET_KEY;
  if (!pk || !sk) {
    console.error("Faltam NAUT_PUBLIC_KEY e NAUT_SECRET_KEY no .env desta pasta (a pessoa cola, não mande no chat).");
    process.exit(1);
  }
  const modo = sk.startsWith("sk_live_") ? "PRODUÇÃO" : sk.startsWith("sk_test_") ? "teste" : "desconhecido";
  return { pk, sk, modo };
}

async function api(metodo, caminho, corpo) {
  const { pk, sk } = lerEnv();
  const r = await fetch(BASE + caminho, {
    method: metodo,
    headers: { "X-Public-Key": pk, "X-Secret-Key": sk, "Content-Type": "application/json" },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const txt = await r.text();
  let json; try { json = JSON.parse(txt); } catch { json = { raw: txt.slice(0, 500) }; }
  if (!r.ok || json.success === false) {
    const e = json.error || {};
    console.error(`Erro ${r.status} ${e.code || ""}: ${e.message || txt.slice(0, 300)}`);
    if (r.status === 429) console.error("Espere até:", r.headers.get("x-ratelimit-reset"));
    process.exit(2);
  }
  return json;
}

const reais = (c) => (c == null ? "-" : "R$ " + (c / 100).toFixed(2).replace(".", ","));

const [cmd, ...args] = process.argv.slice(2);
const { modo } = lerEnv();
console.log(`(chaves de ${modo})`);

if (cmd === "produtos") {
  const j = await api("GET", "/products?status=all&limit=100");
  for (const p of j.data.items) {
    console.log(`\n${p.name}  [${p.status}]  productId=${p.id}  código=${p.shortId}`);
    for (const o of p.offers || []) {
      console.log(`  - ${o.name}  offerId=${o.id}  ${reais(o.price)}${o.pricePromotional ? " (promo " + reais(o.pricePromotional) + ")" : ""}  ${(o.paymentMethods || []).join("/")}  parcelas=${o.installments ?? "-"}`);
      console.log(`    checkout: https://pay.navenaut.com/${p.shortId}?offer=${o.slug}`);
    }
  }
} else if (cmd === "ajustar-oferta") {
  const [productId, offerId, arquivo] = args;
  if (!arquivo) { console.error("Uso: ajustar-oferta <productId> <offerId> arquivo.json"); process.exit(1); }
  const corpo = JSON.parse(readFileSync(arquivo, "utf8"));
  const j = await api("PATCH", `/products/${productId}/offers/${offerId}`, corpo);
  console.log("Oferta atualizada:", JSON.stringify(j.data, null, 2));
} else if (cmd === "webhook") {
  const [url, evs] = args;
  if (!url?.startsWith("https://")) { console.error("Uso: webhook https://seu-servidor/webhook/naut [eventos]"); process.exit(1); }
  const events = evs ? evs.split(",") : ["transaction.paid", "transaction.refunded", "transaction.failed"];
  const j = await api("POST", "/webhooks/create", { url, events });
  console.log("Webhook criado:", JSON.stringify(j.data ?? j, null, 2));
} else if (cmd === "webhooks") {
  const j = await api("GET", "/webhooks/list");
  console.log(JSON.stringify(j.data ?? j, null, 2));
} else {
  console.log("Comandos: produtos | ajustar-oferta <productId> <offerId> arquivo.json | webhook <url> [eventos] | webhooks");
}
