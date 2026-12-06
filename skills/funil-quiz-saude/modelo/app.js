// MOTOR DO QUIZ: lê CONFIG (config.js) e PASSOS (passos.js). Normalmente não precisa mexer aqui.
(function () {
  const C = window.CONFIG, P = window.PASSOS;
  const CHAVE = "quiz_" + C.marca.toLowerCase().replace(/\W+/g, "_");
  const $app = document.getElementById("app");
  document.documentElement.style.setProperty("--destaque", C.corDestaque);
  document.documentElement.style.setProperty("--fundo", C.corFundo);
  document.title = C.marca;

  // ---------- estado (o lead pode fechar e voltar de onde parou; #reiniciar zera) ----------
  if (location.hash === "#reiniciar") { localStorage.removeItem(CHAVE); history.replaceState(null, "", location.pathname + location.search); }
  let E = JSON.parse(localStorage.getItem(CHAVE) || "null") || { i: 0, r: {}, hist: [] };
  const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(E));

  // ---------- UTMs: guardadas na chegada e repassadas ao checkout da Naut ----------
  const UTM_K = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "src", "sck"];
  const q = new URLSearchParams(location.search);
  const utm = JSON.parse(localStorage.getItem(CHAVE + "_utm") || "{}");
  UTM_K.forEach(k => { if (q.get(k)) utm[k] = q.get(k); });
  localStorage.setItem(CHAVE + "_utm", JSON.stringify(utm));
  function linkCheckout(url) {
    if (!url) return "";
    const u = new URL(url);
    Object.entries(utm).forEach(([k, v]) => u.searchParams.set(k, v));
    return u.toString();
  }

  // ---------- Pixel ----------
  function fbq() { if (window.fbq) window.fbq.apply(null, arguments); }
  if (C.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.pixel); window.fbq("track", "PageView");
  }

  // ---------- textos personalizados ----------
  function txt(s) {
    if (!s) return "";
    const familiar = E.r.para === "familiar";
    const d = new Date(); const passo = P.find(p => p.tipo === "projecao"); d.setDate(d.getDate() + (passo ? passo.dias : 21));
    return s.replace(/\{nome\}/g, E.r.nome ? E.r.nome.split(" ")[0] : "")
      .replace(/\{pessoa\}/g, familiar ? "seu familiar" : "você")
      .replace(/\{idade\}/g, E.r.idade || "").replace(/\{tempo\}/g, E.r.tempo || "10")
      .replace(/\{data\}/g, d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" }))
      .replace(/^,\s*/, "");
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const visiveis = () => P.filter(p => !p.se || p.se(E.r));
  const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  // ---------- navegação ----------
  function ir(delta) {
    const lista = visiveis();
    let idx = lista.findIndex(p => p.id === (P[E.i] || {}).id); if (idx < 0) idx = 0;
    const prox = Math.max(0, Math.min(lista.length - 1, idx + delta));
    if (delta > 0) E.hist.push(E.i);
    E.i = P.indexOf(lista[prox]); salvar(); render(); scrollTo(0, 0);
  }
  function voltar() { if (E.hist.length) { E.i = E.hist.pop(); salvar(); render(); } }
  function responder(id, valor) { E.r[id] = valor; salvar(); ir(1); }

  // ---------- telas ----------
  function moldura(p, corpo) {
    const lista = visiveis(); const pos = lista.indexOf(p) + 1;
    const pct = Math.round(pos / lista.length * 100);
    return `<header class="topo">${E.hist.length ? '<button class="volta" data-volta aria-label="Voltar">‹</button>' : "<span></span>"}
      <strong>${esc(C.marca)}</strong><span></span></header>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <main class="tela t-${p.tipo}">${corpo}</main>`;
  }
  const opcoes = (p, multi) => p.opcoes.map(o => `<button class="op" data-op="${esc(o.id)}" ${multi ? 'data-multi' : ""}>${esc(txt(o.t))}</button>`).join("");

  const R = {
    escolha: p => `<h1>${esc(txt(p.titulo))}</h1>${p.sub ? `<p class="sub">${esc(txt(p.sub))}</p>` : ""}<div class="ops">${opcoes(p)}</div>`,
    multipla: p => `<h1>${esc(txt(p.titulo))}</h1>${p.sub ? `<p class="sub">${esc(txt(p.sub))}</p>` : ""}<div class="ops">${opcoes(p, true)}</div><button class="cta" data-multi-ok>Continuar</button>`,
    escala: p => `<h1>${esc(txt(p.titulo))}</h1><blockquote>${esc(txt(p.frase))}</blockquote><div class="escala">${[1, 2, 3, 4, 5].map(n => `<button class="op" data-op="${n}">${n}</button>`).join("")}</div><div class="legenda"><span>Discordo</span><span>Concordo</span></div>`,
    info: p => `${p.img ? `<img class="foto" src="${esc(p.img)}" alt="">` : ""}<h1>${esc(txt(p.titulo))}</h1><p>${esc(txt(p.texto))}</p>${p.fonte ? `<small class="fonte">${esc(p.fonte)}</small>` : ""}<button class="cta" data-seguir>Continuar</button>`,
    numero: p => `<h1>${esc(txt(p.titulo))}</h1><div class="numero"><b data-conta="${p.valor}">0</b>${esc(p.sufixo || "")}</div><p>${esc(txt(p.texto))}</p>${p.fonte ? `<small class="fonte">${esc(p.fonte)}</small>` : ""}<button class="cta" data-seguir>Continuar</button>`,
    hotspots: p => `<h1>${esc(txt(p.titulo))}</h1><p class="sub">${esc(txt(p.sub || "Toque nos pontos"))}</p><div class="hot"><img src="${esc(p.img)}" alt="">${p.pontos.map((pt, k) => `<button class="ponto" data-ponto="${k}" style="left:${pt.x}%;top:${pt.y}%" aria-label="${esc(pt.titulo)}"></button>`).join("")}</div><div class="hot-info" data-hotinfo><strong>${esc(p.pontos[0].titulo)}</strong><p>${esc(txt(p.pontos[0].texto))}</p></div><button class="cta" data-seguir>Continuar</button>`,
    comparar: p => `<h1>${esc(txt(p.titulo))}</h1>${p.sub ? `<p class="sub">${esc(txt(p.sub))}</p>` : ""}<div class="comp" data-comp><img src="${esc(p.depois)}" alt=""><div class="comp-antes"><img src="${esc(p.antes)}" alt=""></div><span class="comp-r e">${esc(p.rotulos ? p.rotulos[0] : "Antes")}</span><span class="comp-r d">${esc(p.rotulos ? p.rotulos[1] : "Depois")}</span><input type="range" min="0" max="100" value="50" aria-label="Arraste para comparar"></div><button class="cta" data-seguir>Continuar</button>`,
    carregando: p => `<h1>${esc(txt(p.titulo))}</h1><div class="carga"><i></i></div><p class="sub" data-pct>0%</p>`,
    captura: p => `<h1>${esc(txt(p.titulo))}</h1><p class="sub">${esc(txt(p.sub))}</p>
      <form data-captura><input name="nome" placeholder="Seu primeiro nome" autocomplete="given-name" required>
      <input name="email" type="email" placeholder="Seu melhor e-mail" autocomplete="email" required>
      <button class="cta">Ver meu resultado</button><small>Seus dados ficam protegidos. Nada de spam.</small></form>`,
    mapa: p => `<h1>${esc(txt(p.titulo))}</h1><div class="perfil"><small>Seu perfil</small><strong>${esc(p.perfil)}</strong></div><p>${esc(txt(p.texto))}</p>${p.medos && E.r.medo ? `<p class="medo">${esc(p.medos[E.r.medo] || "")}</p>` : ""}<button class="cta" data-seguir>Ver meu plano</button>`,
    projecao: p => `<h1>${esc(txt(p.titulo))}</h1><div class="grafico"><svg viewBox="0 0 300 140"><path d="M10 120 C 90 115, 150 80, 290 20" fill="none" stroke="var(--destaque)" stroke-width="5" stroke-linecap="round"/><circle cx="290" cy="20" r="8" fill="var(--destaque)"/></svg></div><p>${esc(txt(p.texto))}</p><small class="fonte">Resultados variam de pessoa para pessoa.</small><button class="cta" data-seguir>Continuar</button>`,
    vsl: p => C.vsl.src ? `<h1>${esc(txt(p.titulo))}</h1><video src="${esc(C.vsl.src)}" poster="${esc(C.vsl.capa)}" controls playsinline preload="metadata"></video><button class="cta" data-seguir>Quero meu plano</button>` : "",
    oferta: p => {
      const O = C.oferta || {}; const mapa = P.find(x => x.tipo === "mapa");
      const planos = `<div class="planos" id="planos">${C.planos.map(pl => `
      <button class="plano ${pl.destaque ? "on" : ""}" data-plano="${pl.id}">${pl.selo ? `<em>${esc(pl.selo)}</em>` : ""}
      <b>${esc(pl.nome)}</b>${pl.de ? `<s>${brl(pl.de)}</s>` : ""}<span class="preco">${brl(pl.preco)}</span>
      <small>ou ${pl.parcelas}x no cartão · Pix sem taxa</small><ul>${pl.itens.map(i => `<li>${esc(i)}</li>`).join("")}</ul><span class="plano-cta">Escolher este plano</span></button>`).join("")}</div>`;
      return `<section class="resumo"><small>${E.r.nome ? esc(txt("{nome}, seu plano está pronto")) : "Seu plano está pronto"}</small>
        <h1>${esc(txt(p.titulo))}</h1>${mapa ? `<div class="perfil"><small>Seu perfil</small><strong>${esc(mapa.perfil)}</strong></div>` : ""}
        <ul class="chips"><li>${esc(txt("{tempo} min por dia"))}</li>${O.duracao ? `<li>${esc(O.duracao)}</li>` : ""}<li>Feito em casa</li></ul></section>
        ${planos}
        ${O.recebe && O.recebe.length ? `<section><h2>O que você recebe</h2><ul class="lista">${O.recebe.map(r => `<li><b>${esc(r.t)}</b>${r.d ? `<span>${esc(r.d)}</span>` : ""}</li>`).join("")}</ul></section>` : ""}
        ${O.bonus && O.bonus.length ? `<section><h2>Bônus</h2><ul class="lista bonus">${O.bonus.map(r => `<li><b>${esc(r.t)}</b>${r.d ? `<span>${esc(r.d)}</span>` : ""}</li>`).join("")}</ul></section>` : ""}
        ${O.depoimentos && O.depoimentos.length ? `<section><h2>Quem já fez</h2>${O.depoimentos.map(d => `<blockquote>${esc(d.t)}<cite>${esc(d.nome)}</cite></blockquote>`).join("")}</section>` : ""}
        <section class="garantia"><strong>${esc(C.garantia.nome)}</strong><p>${esc(C.garantia.texto)}</p></section>
        ${O.faq && O.faq.length ? `<section><h2>Perguntas frequentes</h2>${O.faq.map(f => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join("")}</section>` : ""}
        <button class="cta fixo" data-ir-planos>Quero meu plano</button>`;
    }
  };

  function render() {
    let p = P[E.i]; if (!p || (p.se && !p.se(E.r))) { E.i = P.indexOf(visiveis()[0]); p = P[E.i]; }
    if (p.tipo === "vsl" && !C.vsl.src) return ir(1);
    $app.innerHTML = moldura(p, R[p.tipo](p)) + rodape();
    if (p === visiveis()[0]) fbq("track", "ViewContent", { content_name: "inicio" });
    if (p.tipo === "carregando") carregar(p);
    if (p.tipo === "numero") contar($app.querySelector("[data-conta]"));
    if (p.tipo === "comparar") { const c = $app.querySelector("[data-comp]"), r = c.querySelector("input"); const f = () => c.style.setProperty("--x", r.value + "%"); r.addEventListener("input", f); f(); }
    if (p.tipo === "oferta") fbq("track", "ViewContent", { content_name: "oferta" });
  }
  function rodape() {
    const r = C.rodape;
    return `<footer>${r.aviso ? `<p>${esc(r.aviso)}</p>` : ""}<p>${r.empresa ? esc(r.empresa) + " · " : ""}<a href="${r.termos}">Termos</a> · <a href="${r.privacidade}">Privacidade</a> · <a href="${r.reembolso}">Reembolso</a></p></footer>`;
  }
  function contar(el) {
    const alvo = parseFloat(el.dataset.conta), dec = String(el.dataset.conta).includes(".") ? 1 : 0, t0 = performance.now();
    const passo = now => { const k = Math.min(1, (now - t0) / 1400), v = alvo * (1 - Math.pow(1 - k, 3)); el.textContent = v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
  function carregar(p) {
    let pct = 0, perguntou = false; const el = $app.querySelector(".carga i"), tx = $app.querySelector("[data-pct]");
    const passo = () => {
      pct = Math.min(100, pct + 2); el.style.width = pct + "%"; tx.textContent = pct + "%";
      if (pct === 50 && p.pergunta && !perguntou) { perguntou = true; return popup(p.pergunta, passo); }
      if (pct < 100) setTimeout(passo, 60); else setTimeout(() => ir(1), 400);
    };
    passo();
  }
  function popup(pg, depois) {
    const d = document.createElement("div"); d.className = "pop";
    d.innerHTML = `<div><h2>${esc(txt(pg.titulo))}</h2><div class="ops">${pg.opcoes.map(o => `<button class="op" data-pop="${esc(o.id)}">${esc(o.t)}</button>`).join("")}</div></div>`;
    d.addEventListener("click", e => { const b = e.target.closest("[data-pop]"); if (!b) return; E.r[pg.id] = b.dataset.pop; salvar(); d.remove(); depois(); });
    document.body.appendChild(d);
  }

  // ---------- cliques ----------
  $app.addEventListener("click", e => {
    const p = P[E.i]; const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-volta")) return voltar();
    if (b.hasAttribute("data-seguir")) return ir(1);
    if (b.hasAttribute("data-ir-planos")) return document.getElementById("planos").scrollIntoView({ behavior: "smooth" });
    if (b.dataset.ponto !== undefined) {
      const pt = p.pontos[+b.dataset.ponto]; $app.querySelectorAll(".ponto").forEach(x => x.classList.toggle("on", x === b));
      $app.querySelector("[data-hotinfo]").innerHTML = `<strong>${esc(pt.titulo)}</strong><p>${esc(txt(pt.texto))}</p>`; return;
    }
    if (b.dataset.op && b.hasAttribute("data-multi")) return b.classList.toggle("on");
    if (b.hasAttribute("data-multi-ok")) {
      const sel = [...$app.querySelectorAll(".op.on")].map(x => x.dataset.op); if (!sel.length) return;
      return responder(p.id, sel);
    }
    if (b.dataset.op) { b.classList.add("on"); return setTimeout(() => responder(p.id, b.dataset.op), 180); }
    if (b.dataset.plano) {
      const pl = C.planos.find(x => x.id === b.dataset.plano);
      fbq("track", "InitiateCheckout", { value: pl.preco, currency: "BRL", content_name: pl.nome });
      const url = linkCheckout(pl.checkout);
      if (!url) return alert("Link do checkout da Naut ainda não configurado no config.js (" + pl.nome + ").");
      location.href = url;
    }
  });
  $app.addEventListener("submit", e => {
    e.preventDefault(); const f = new FormData(e.target);
    E.r.nome = String(f.get("nome")).trim(); E.r.email = String(f.get("email")).trim(); salvar();
    fbq("track", "Lead"); ir(1);
  });

  render();
})();
