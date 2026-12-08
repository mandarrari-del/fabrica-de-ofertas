#!/usr/bin/env node
// Ajudante da API /v1 da Naut (https://docs.navenaut.com · para agentes: https://docs.navenaut.com/llms.txt).
// A chave vem do .env da pasta atual (NAUT_API_KEY = naut_test_... ou naut_live_...) e nunca é impressa.
// Produtos, ofertas avulsas, chaves e webhooks são criados no PAINEL (dash.navenaut.com): a API não faz isso.
//
//   node naut.mjs teste-pix <productRef> [offerRef]   cria uma cobrança Pix (use chave naut_test_) e mostra o copia e cola
//   node naut.mjs cobranca <chargeId>                 estado da cobrança (pending, paid, failed, cancelled)
//   node naut.mjs venda <chargeId|saleCode>           detalhes da venda: comprador, produto, oferta, itens
//   node naut.mjs saldo                               saldo da conta (só chave de todos os produtos)
//   node naut.mjs planos <productRef>                 planos de um produto de ASSINATURA (escopo offers:read)
//   node naut.mjs conferir-webhook <segredo> <timestamp> <arquivo-corpo> <assinatura>
//                                                     confere uma assinatura x-naut-signature recebida
import { readFileSync, existsSync } from "node:fs";
import { randomUUID, createHmac, timingSafeEqual } from "node:crypto";

const BASE = "https://api.navenaut.com";

function lerEnv() {
  const env = { ...process.env };
  if (existsSync(".env")) {
    for (const linha of readFileSync(".env", "utf8").split(/\r?\n/)) {
      const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*([^#]*?)\s*(#.*)?$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  const chave = env.NAUT_API_KEY || "";
  if (!/^naut_(test|live)_/.test(chave)) {
    console.error("Falta NAUT_API_KEY (naut_test_... ou naut_live_...) no .env desta pasta. A pessoa cria no painel e cola; não mande no chat.");
    process.exit(1);
  }
  return { chave, modo: chave.startsWith("naut_live_") ? "PRODUÇÃO" : "teste" };
}

async function api(metodo, caminho, corpo, extra = {}) {
  const { chave } = lerEnv();
  const r = await fetch(BASE + caminho, {
    method: metodo,
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json", ...extra },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const txt = await r.text();
  let json; try { json = JSON.parse(txt); } catch { json = { raw: txt.slice(0, 300) }; }
  if (!r.ok) {
    // decida sempre pelo code, nunca pela mensagem
    console.error(`Erro ${r.status} ${json.code || ""}${json.message ? ": " + json.message : ""}`);
    if (r.headers.get("retry-after")) console.error("Tente de novo em", r.headers.get("retry-after"), "s");
    process.exit(2);
  }
  return json;
}

const reais = (c) => (c == null ? "-" : "R$ " + (Number(c) / 100).toFixed(2).replace(".", ","));
const [cmd, ...args] = process.argv.slice(2);

if (cmd === "conferir-webhook") {
  const [segredo, ts, arquivo, sig] = args;
  if (!sig) { console.error("Uso: conferir-webhook <segredo> <x-naut-timestamp> <arquivo-com-o-corpo-cru> <x-naut-signature>"); process.exit(1); }
  const corpo = readFileSync(arquivo, "utf8");
  const esperado = "sha256=" + createHmac("sha256", segredo).update(`${ts}.${corpo}`).digest("hex");
  const a = Buffer.from(sig), b = Buffer.from(esperado);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  const idade = Math.round(Math.abs(Date.now() / 1000 - Number(ts)));
  console.log(ok ? "Assinatura confere." : "Assinatura NÃO confere (segredo errado ou corpo alterado: use o corpo cru).", `Idade: ${idade}s${idade > 300 ? " (passou de 300 s: recusar)" : ""}`);
  process.exit(ok ? 0 : 3);
}

const { modo } = lerEnv();
console.log(`(chave de ${modo})`);

if (cmd === "teste-pix") {
  const [productRef, offerRef] = args;
  if (!productRef) { console.error("Uso: teste-pix <productRef (UUID do produto)> [offerRef]"); process.exit(1); }
  if (modo !== "teste") { console.error("Use uma chave naut_test_ para cobrança de teste."); process.exit(1); }
  const corpo = {
    productRef, method: "pix",
    buyer: { name: "Comprador Teste", email: "teste@exemplo.com.br", phone: "+55 11 90000-0000", document: "000.000.000-00" },
  };
  if (offerRef) corpo.offerRef = offerRef;
  const j = await api("POST", "/v1/charges", corpo, { "idempotency-key": randomUUID() });
  console.log(`Cobrança ${j.chargeId}  ${j.status}  ${reais(j.amountCents)} (taxa ${reais(j.platformFeeCents)})`);
  if (j.payable?.emv) console.log("Pix copia e cola:", j.payable.emv);
  if (j.payable?.qrImageUrl) console.log("QR:", j.payable.qrImageUrl);
  console.log("No sandbox não há rota para marcar o Pix como pago: use o reenvio de webhook do painel para testar a confirmação.");
} else if (cmd === "cobranca") {
  const j = await api("GET", `/v1/charges/${encodeURIComponent(args[0] || "")}`);
  console.log(`${j.chargeId}  ${j.status}  ${j.method}  ${reais(j.amountCents)}  estornado ${reais(j.refundedAmountCents)}  ${j.createdAt}`);
} else if (cmd === "venda") {
  const j = await api("GET", `/v1/sales/${encodeURIComponent(args[0] || "")}`);
  console.log(`${j.saleCode}  ${j.status}  ${j.method}  ${reais(j.amountCents)}  produto: ${j.product?.name || "-"}  oferta: ${j.offer?.name || "preço base"}`);
  for (const i of j.items || []) console.log(`  - ${i.kind}: ${i.name} ${reais(i.amountCents)}`);
} else if (cmd === "saldo") {
  console.log(JSON.stringify(await api("GET", "/v1/balance"), null, 2));
} else if (cmd === "planos") {
  const j = await api("GET", `/v1/products/${encodeURIComponent(args[0] || "")}/offers`);
  for (const o of j.data || []) console.log(`- ${o.name}  ${o.offerRef || o.id || ""}  ${reais(o.priceCents)}  ${o.interval ? o.interval.count + " " + o.interval.unit : ""}  ${o.status || ""}`);
} else {
  console.log("Comandos: teste-pix <productRef> [offerRef] | cobranca <chargeId> | venda <chargeId|saleCode> | saldo | planos <productRef> | conferir-webhook ...");
}
