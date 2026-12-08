// servidor.mjs — webhook de vendas + API de Conversões + painel de traqueamento.
// Node 18+, sem dependências. Rodar: node servidor.mjs  (lê o .env da mesma pasta)
//
// Rotas:
//   GET  /                         painel (pede a senha do painel)
//   GET  /rastreio.js              script das páginas
//   POST /api/visita               registra a visita (vem do rastreio.js)
//   POST /webhook/<plataforma>?k=  venda (hotmart | kiwify | naut | generico)
//   GET  /api/resumo?de=&ate=      gasto do Meta x vendas (Authorization: Bearer PAINEL_SENHA)
//   GET  /api/saude                diagnóstico do traqueamento (mesma senha)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
carregarEnv(path.join(AQUI, ".env"));
const E = process.env;
const PORTA = Number(E.PORT || E.PORTA || 8790);
const DADOS = path.resolve(AQUI, E.DADOS_DIR || "dados");
const FUSO = E.FUSO || "-03:00";
const MOEDA = E.MOEDA || "BRL";
const VERSAO_META = E.META_VERSAO || "v24.0";
fs.mkdirSync(DADOS, { recursive: true });

function carregarEnv(f) {
  if (!fs.existsSync(f)) return;
  for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

// ---------- armazenamento (arquivos .jsonl) ----------
const arq = (n) => path.join(DADOS, n);
const anexar = (n, o) => fs.appendFileSync(arq(n), JSON.stringify(o) + "\n");
function lerJsonl(n) {
  if (!fs.existsSync(arq(n))) return [];
  return fs.readFileSync(arq(n), "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
const visitas = new Map(lerJsonl("visitas.jsonl").map((v) => [v.id, v]));
const vendas = new Map();
for (const v of lerJsonl("vendas.jsonl")) vendas.set(v.chave, v); // a última versão de cada venda vence

// ---------- utilidades ----------
const sha = (s) => (s ? crypto.createHash("sha256").update(String(s).trim().toLowerCase()).digest("hex") : undefined);
const soDigitos = (s) => String(s || "").replace(/\D/g, "");
function telefoneE164(s) {
  let d = soDigitos(s);
  if (!d) return "";
  if (d.length === 10 || d.length === 11) d = "55" + d; // número BR sem DDI
  return d;
}
const pega = (o, ...caminhos) => {
  for (const c of caminhos) {
    const v = c.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
    if (v !== undefined && v !== null && v !== "") return v;
  }
};
const num = (v) => {
  if (typeof v === "number") return v;
  const n = Number(String(v ?? "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};
function dataISO(v) {
  if (v == null || v === "") return new Date().toISOString();
  if (typeof v === "number" || /^\d{10,13}$/.test(String(v))) { const n = Number(v); return new Date(n < 1e12 ? n * 1000 : n).toISOString(); }
  const d = new Date(v); return isNaN(d) ? new Date().toISOString() : d.toISOString();
}
const diaLocal = (iso) => new Date(new Date(iso).getTime() + offsetMin(FUSO) * 60000).toISOString().slice(0, 10);
function offsetMin(f) { const m = String(f).match(/([+-])(\d{2}):?(\d{2})/); return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0; }
const idDoFim = (s) => { const m = String(s || "").match(/(?:\||::|__)\s*(\d{6,})\s*$/) || String(s || "").match(/^(\d{6,})$/); return m ? m[1] : ""; };
const nomeSemId = (s) => String(s || "").replace(/\s*(\||::|__)\s*\d{6,}\s*$/, "");
function assinaturaNaut(bruto, h) {
  const ts = String(h["x-naut-timestamp"] || ""), sig = String(h["x-naut-signature"] || "");
  if (!ts || !sig || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  return iguais(sig, "sha256=" + crypto.createHmac("sha256", E.NAUT_WEBHOOK_SECRET).update(`${ts}.${bruto}`).digest("hex"));
}
function iguais(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
}

// ---------- plataformas: payload do webhook -> venda padrão ----------
// ATENÇÃO: confira os campos com o 1º webhook real (fica salvo em dados/brutos.jsonl).
const STATUS_OK = /approved|aprovad|complete|paid|pago|succeeded|conclu/i;
const STATUS_VOLTA = /refund|reembols|chargeback|estorn|protest|cancel/i;
const status = (s) => (STATUS_VOLTA.test(s) ? "reembolsada" : STATUS_OK.test(s) ? "aprovada" : "outra");

const PLATAFORMAS = {
  hotmart(b) {
    const d = b.data || b;
    return {
      id: pega(d, "purchase.transaction", "transaction"),
      status: status(pega(b, "event") || pega(d, "purchase.status")),
      valor: num(pega(d, "purchase.full_price.value", "purchase.price.value")),
      data: dataISO(pega(d, "purchase.approved_date", "purchase.order_date") ?? b.creation_date),
      email: pega(d, "buyer.email"),
      telefone: pega(d, "buyer.checkout_phone", "buyer.phone"),
      produto: pega(d, "product.name"),
      rastreio: { sck: pega(d, "purchase.origin.sck"), src: pega(d, "purchase.origin.src"), xcod: pega(d, "purchase.origin.xcod") },
    };
  },
  kiwify(b) {
    const t = b.TrackingParameters || {};
    const centavos = pega(b, "Commissions.charge_amount", "Commissions.product_base_price");
    return {
      id: pega(b, "order_id", "order_ref"),
      status: status(pega(b, "order_status", "webhook_event_type")),
      valor: centavos != null ? num(centavos) / 100 : 0, // Kiwify manda em centavos (confira no 1º webhook)
      data: dataISO(pega(b, "approved_date", "created_at")),
      email: pega(b, "Customer.email"),
      telefone: pega(b, "Customer.mobile"),
      produto: pega(b, "Product.product_name"),
      rastreio: { ...t },
    };
  },
  // Naut, API /v1 (docs.navenaut.com/guias/webhooks): { event: "sale.paid", id, data: { chargeId, saleCode, buyer, product, offer, items[], occurredAt, metadata? } }
  naut(b) {
    const d = b.data || {};
    const ev = String(b.event || "");
    const st = ev === "sale.paid" ? "aprovada" : /^sale\.(refunded|chargeback|med_returned)$/.test(ev) ? "reembolsada" : "outra";
    const itens = Array.isArray(d.items) ? d.items : [];
    const centavos = itens.length ? itens.reduce((t, i) => t + (parseInt(i.amountCents, 10) || 0), 0) : parseInt(d.amountCents, 10) || 0;
    return {
      id: d.chargeId || d.saleCode,
      status: st,
      valor: centavos / 100,
      data: dataISO(d.occurredAt),
      email: pega(d, "buyer.email"),
      telefone: pega(d, "buyer.phone"),
      produto: pega(d, "product.name", "items.0.name"),
      rastreio: { ...(d.metadata || {}) }, // só vem em pedidos da API de pedidos; no checkout, a origem vem pela visita
    };
  },
  // Para checkout próprio ou plataforma sem modelo: mande este formato.
  generico(b) {
    return {
      id: b.id, status: status(b.status), valor: num(b.valor), data: dataISO(b.data),
      email: b.email, telefone: b.telefone, produto: b.produto,
      rastreio: { ...(b.rastreio || b.metadata || {}) },
    };
  },
};

// ---------- atribuição: venda -> visita -> anúncio ----------
function atribuir(r = {}) {
  const codigo = r.rastreio_id || r.sck || r.src || r.xcod;
  const vis = codigo && visitas.get(String(codigo));
  const p = { ...(vis?.p || {}) };
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) if (r[k] && !p[k]) p[k] = r[k];
  return {
    visita: vis ? vis.id : null,
    fbp: vis?.fbp || r.fbp || r.m_fbp, fbc: vis?.fbc || r.fbc || r.m_fbc,
    ip: vis?.ip, ua: vis?.ua, url: vis?.entrada,
    utm_source: p.utm_source, utm_campaign: p.utm_campaign, utm_medium: p.utm_medium, utm_content: p.utm_content, utm_term: p.utm_term,
    campanha_id: idDoFim(p.utm_campaign), conjunto_id: idDoFim(p.utm_medium), anuncio_id: idDoFim(p.utm_content),
  };
}

// Reembolso costuma chegar sem as UTMs: fica a origem mais completa entre a antiga e a nova.
const pontos = (o) => (o ? (o.anuncio_id ? 4 : 0) + (o.visita ? 2 : 0) + (o.utm_source || o.utm_campaign ? 1 : 0) : -1);
const melhorOrigem = (antiga, nova) => (pontos(antiga) >= pontos(nova) ? antiga : nova);

// ---------- API de Conversões (Purchase) ----------
async function enviarCapi(v) {
  if (E.CAPI_LIGADA !== "sim" || !E.PIXEL_ID || !(E.CAPI_TOKEN || E.META_TOKEN)) return "desligada";
  const evento = {
    event_name: "Purchase",
    event_time: Math.floor(new Date(v.data).getTime() / 1000),
    event_id: "compra-" + v.chave, // use o mesmo id no Pixel do navegador para o Meta deduplicar
    action_source: "website",
    event_source_url: v.origem.url,
    user_data: {
      em: v.em ? [v.em] : undefined, ph: v.ph ? [v.ph] : undefined,
      fbp: v.origem.fbp, fbc: v.origem.fbc,
      client_ip_address: v.origem.ip, client_user_agent: v.origem.ua,
    },
    custom_data: { value: v.valor, currency: MOEDA, content_name: v.produto },
  };
  const corpo = { data: [evento] };
  if (E.CAPI_TESTE) corpo.test_event_code = E.CAPI_TESTE;
  try {
    const r = await fetch(`https://graph.facebook.com/${VERSAO_META}/${E.PIXEL_ID}/events?access_token=${encodeURIComponent(E.CAPI_TOKEN || E.META_TOKEN)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo),
    });
    const j = await r.json().catch(() => ({}));
    return r.ok ? "enviada" : "erro: " + (j.error?.message || r.status);
  } catch (e) { return "erro: " + e.message; }
}

// ---------- Meta Ads: gasto por anúncio ----------
const cacheMeta = new Map();
async function gastoMeta(de, ate) {
  if (!E.META_TOKEN || !E.META_CONTA) return { linhas: [], aviso: "Sem META_TOKEN/META_CONTA no .env: o painel mostra só as vendas, sem o gasto." };
  const chave = de + ate, c = cacheMeta.get(chave);
  if (c && Date.now() - c.t < 5 * 60000) return c.v;
  const conta = String(E.META_CONTA).startsWith("act_") ? E.META_CONTA : "act_" + E.META_CONTA;
  const campos = "campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,spend,impressions,clicks,inline_link_clicks";
  let url = `https://graph.facebook.com/${VERSAO_META}/${conta}/insights?level=ad&fields=${campos}&time_range=${encodeURIComponent(JSON.stringify({ since: de, until: ate }))}&limit=500&access_token=${encodeURIComponent(E.META_TOKEN)}`;
  const linhas = [];
  try {
    while (url) {
      const r = await fetch(url); const j = await r.json();
      if (j.error) return { linhas: [], aviso: "Meta respondeu: " + j.error.message };
      linhas.push(...(j.data || []));
      url = j.paging?.next || null;
    }
  } catch (e) { return { linhas: [], aviso: "Não consegui falar com o Meta: " + e.message }; }
  const v = { linhas, aviso: null };
  cacheMeta.set(chave, { t: Date.now(), v });
  return v;
}

async function resumo(de, ate) {
  const meta = await gastoMeta(de, ate);
  const porAnuncio = new Map();
  const linha = (id, base) => {
    if (!porAnuncio.has(id)) porAnuncio.set(id, { anuncio_id: id, gasto: 0, impressoes: 0, cliques: 0, vendas: 0, faturamento: 0, reembolsos: 0, ...base });
    return porAnuncio.get(id);
  };
  for (const m of meta.linhas) {
    const l = linha(m.ad_id, { anuncio: m.ad_name, conjunto_id: m.adset_id, conjunto: m.adset_name, campanha_id: m.campaign_id, campanha: m.campaign_name });
    l.gasto += num(m.spend); l.impressoes += num(m.impressions); l.cliques += num(m.inline_link_clicks ?? m.clicks);
  }
  const fora = { semRastreio: { vendas: 0, faturamento: 0 }, outraOrigem: { vendas: 0, faturamento: 0, origens: {} } };
  let aprovadas = 0, faturamento = 0, reembolsos = 0;
  for (const v of vendas.values()) {
    const dia = diaLocal(v.data);
    if (dia < de || dia > ate) continue;
    if (v.status === "reembolsada") { reembolsos++; const l = v.origem.anuncio_id && porAnuncio.get(v.origem.anuncio_id); if (l) l.reembolsos++; continue; }
    if (v.status !== "aprovada") continue;
    aprovadas++; faturamento += v.valor;
    const o = v.origem;
    if (o.anuncio_id) {
      const l = linha(o.anuncio_id, { anuncio: nomeSemId(o.utm_content), conjunto_id: o.conjunto_id, conjunto: nomeSemId(o.utm_medium), campanha_id: o.campanha_id, campanha: nomeSemId(o.utm_campaign) });
      l.vendas++; l.faturamento += v.valor;
    } else if (o.utm_source || o.utm_campaign) {
      fora.outraOrigem.vendas++; fora.outraOrigem.faturamento += v.valor;
      const k = [o.utm_source, o.utm_campaign].filter(Boolean).join(" / ");
      fora.outraOrigem.origens[k] = (fora.outraOrigem.origens[k] || 0) + 1;
    } else { fora.semRastreio.vendas++; fora.semRastreio.faturamento += v.valor; }
  }
  const linhas = [...porAnuncio.values()];
  const gasto = linhas.reduce((s, l) => s + l.gasto, 0);
  const avisos = [meta.aviso].filter(Boolean);
  if (aprovadas && fora.semRastreio.vendas / aprovadas > 0.2) avisos.push(`${Math.round((fora.semRastreio.vendas / aprovadas) * 100)}% das vendas chegaram sem origem: confira se o rastreio.js está em todas as páginas e se o link do checkout leva o sck.`);
  return { de, ate, moeda: MOEDA, totais: { gasto, faturamento, vendas: aprovadas, reembolsos }, linhas, ...fora, avisos };
}

function saude() {
  const lista = [...vendas.values()];
  const ap = lista.filter((v) => v.status === "aprovada");
  const ult = (n) => { const l = lerJsonl(n); return l.length ? l[l.length - 1] : null; };
  const b = ult("brutos.jsonl");
  return {
    visitas: visitas.size,
    vendas: lista.length,
    aprovadas: ap.length,
    comVisita: ap.filter((v) => v.origem.visita).length,
    comAnuncio: ap.filter((v) => v.origem.anuncio_id).length,
    comFbp: ap.filter((v) => v.origem.fbp).length,
    capi: lista.reduce((o, v) => ((o[v.capi || "—"] = (o[v.capi || "—"] || 0) + 1), o), {}),
    ultimoWebhook: b ? { quando: b.recebido, plataforma: b.plataforma } : null,
    metaConfigurado: !!(E.META_TOKEN && E.META_CONTA),
    capiLigada: E.CAPI_LIGADA === "sim",
  };
}

// ---------- HTTP ----------
const ORIGENS = (E.ORIGENS || "").split(",").map((s) => s.trim()).filter(Boolean);
function cors(req, res) {
  const o = req.headers.origin;
  if (o && (ORIGENS.length === 0 || ORIGENS.includes(o))) res.setHeader("Access-Control-Allow-Origin", o);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
const json = (res, cod, o) => { res.writeHead(cod, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };
function corpo(req, max = 1e6) {
  return new Promise((ok, erro) => {
    let s = ""; req.on("data", (c) => { s += c; if (s.length > max) { erro(new Error("grande demais")); req.destroy(); } });
    req.on("end", () => ok(s)); req.on("error", erro);
  });
}
const ipDe = (req) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
const autorizado = (req) => !!E.PAINEL_SENHA && iguais(String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""), E.PAINEL_SENHA);
const hoje = () => diaLocal(new Date().toISOString());

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  try {
    if (req.method === "OPTIONS") { cors(req, res); res.writeHead(204); return res.end(); }

    if (req.method === "GET" && (u.pathname === "/" || u.pathname === "/painel")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(fs.readFileSync(path.join(AQUI, "painel.html")));
    }
    if (req.method === "GET" && u.pathname === "/rastreio.js") {
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" });
      return res.end(fs.readFileSync(path.join(AQUI, "rastreio.js")));
    }

    if (req.method === "POST" && u.pathname === "/api/visita") {
      cors(req, res);
      const b = JSON.parse((await corpo(req, 2e4)) || "{}");
      if (!/^v[a-z0-9]{6,20}$/.test(b.id || "")) return json(res, 400, { erro: "id" });
      const antes = visitas.get(b.id);
      const v = { id: b.id, t: antes?.t || new Date().toISOString(), p: b.p || antes?.p || {}, entrada: String(b.entrada || antes?.entrada || "").slice(0, 500), fbp: b.fbp || antes?.fbp, fbc: b.fbc || antes?.fbc, ip: ipDe(req), ua: String(req.headers["user-agent"] || "").slice(0, 300) };
      visitas.set(v.id, v); anexar("visitas.jsonl", v);
      return json(res, 200, { ok: true });
    }

    const wh = u.pathname.match(/^\/webhook\/([a-z]+)$/);
    if (req.method === "POST" && wh) {
      const nome = wh[1], fn = PLATAFORMAS[nome];
      const txt = await corpo(req);
      // Naut: com NAUT_WEBHOOK_SECRET, vale a assinatura x-naut-signature (HMAC de "<timestamp>.<corpo cru>", até 300 s)
      const assinadoNaut = nome === "naut" && E.NAUT_WEBHOOK_SECRET && assinaturaNaut(txt, req.headers);
      if (!assinadoNaut && !iguais(u.searchParams.get("k"), E.WEBHOOK_SEGREDO)) return json(res, 401, { erro: "segredo" });
      if (!fn) return json(res, 404, { erro: "plataforma desconhecida", tem: Object.keys(PLATAFORMAS) });
      let b; try { b = JSON.parse(txt); } catch { b = Object.fromEntries(new URLSearchParams(txt)); }
      // CPF não fica guardado nem no bruto
      const bruto = JSON.parse(JSON.stringify(b)); for (const o of [bruto?.data?.buyer, bruto?.buyer]) if (o && o.document) o.document = "***";
      anexar("brutos.jsonl", { recebido: new Date().toISOString(), plataforma: nome, corpo: bruto });
      const n = fn(b);
      if (!n.id) return json(res, 200, { ok: true, aviso: "sem id da venda: confira o campo em dados/brutos.jsonl" });
      const chave = nome + "-" + n.id, antiga = vendas.get(chave);
      const venda = {
        chave, plataforma: nome, id: String(n.id), status: n.status, valor: n.valor, data: n.data, produto: n.produto,
        em: sha(n.email), ph: telefoneE164(n.telefone) ? sha(telefoneE164(n.telefone)) : undefined,
        origem: melhorOrigem(antiga?.origem, atribuir(n.rastreio)), capi: antiga?.capi,
      };
      if (venda.status === "aprovada" && !String(venda.capi || "").startsWith("enviada")) venda.capi = await enviarCapi(venda);
      vendas.set(chave, venda); anexar("vendas.jsonl", venda);
      return json(res, 200, { ok: true, status: venda.status, origem: venda.origem.anuncio_id ? "anúncio" : venda.origem.visita ? "visita" : "sem origem", capi: venda.capi });
    }

    if (req.method === "GET" && u.pathname === "/api/resumo") {
      if (!autorizado(req)) return json(res, 401, { erro: "senha" });
      const re = /^\d{4}-\d{2}-\d{2}$/;
      const de = re.test(u.searchParams.get("de")) ? u.searchParams.get("de") : hoje();
      const ate = re.test(u.searchParams.get("ate")) ? u.searchParams.get("ate") : hoje();
      return json(res, 200, await resumo(de, ate));
    }
    if (req.method === "GET" && u.pathname === "/api/saude") {
      if (!autorizado(req)) return json(res, 401, { erro: "senha" });
      return json(res, 200, saude());
    }
    json(res, 404, { erro: "não encontrado" });
  } catch (e) {
    console.error(e); json(res, 500, { erro: "interno" });
  }
}).listen(PORTA, () => {
  console.log(`Traqueamento no ar: http://localhost:${PORTA}  (dados em ${DADOS})`);
  if (!E.PAINEL_SENHA) console.log("⚠ Falta PAINEL_SENHA no .env: o painel fica trancado.");
  if (!E.WEBHOOK_SEGREDO) console.log("⚠ Falta WEBHOOK_SEGREDO no .env: os webhooks serão recusados.");
});
