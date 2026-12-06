/* ============================================================================
   Motor do site com rolagem estilo Apple. NÃO PRECISA MEXER AQUI.
   Todo o conteúdo vem do config.js (window.SITE). Sem dependências.

   Tipos de seção: heroi · fixa · frase · galeria · numeros · planos · perguntas · final
   Teste rápido: ?ir=0.5 rola até 50% da página (usado pelo kit/checar.mjs).
   ============================================================================ */
(function () {
  "use strict";
  var S = window.SITE || {};
  var site = document.getElementById("site");
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var celular = function () { return innerWidth < 768; };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  // *texto* vira destaque (cor/degradê da marca). Só no texto do config, que é seu.
  var rico = function (t) { return esc(t).replace(/\*(.+?)\*/g, '<em class="dest">$1</em>').replace(/\n/g, "<br>"); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- marca e tema ---------- */
  var M = S.marca || {};
  var raiz = document.documentElement.style;
  [["--fundo", M.fundo], ["--texto", M.texto], ["--suave", M.suave], ["--linha", M.linha], ["--cartao", M.cartao],
   ["--destaque", M.destaque], ["--botao", M.botao], ["--botao-texto", M.botaoTexto], ["--fonte", M.fonte]]
    .forEach(function (p) { if (p[1]) raiz.setProperty(p[0], p[1]); });
  if (M.tema === "escuro") document.documentElement.classList.add("escuro");
  if (S.titulo) document.title = S.titulo;

  /* ---------- UTMs: guardadas na chegada e repassadas ao checkout ---------- */
  var UTM_K = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "src", "sck"];
  var q = new URLSearchParams(location.search), utm = {};
  try { utm = JSON.parse(sessionStorage.getItem("site_utm") || "{}"); } catch (e) {}
  UTM_K.forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); });
  try { sessionStorage.setItem("site_utm", JSON.stringify(utm)); } catch (e) {}
  function linkCheckout(href) {
    try { var u = new URL(href, location.href); Object.keys(utm).forEach(function (k) { u.searchParams.set(k, utm[k]); }); return u.href; }
    catch (e) { return href; }
  }

  /* ---------- Pixel da Meta (opcional: só liga se S.pixel tiver o ID) ---------- */
  if (S.pixel) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", S.pixel); fbq("track", "PageView");
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.checkout");
    if (!a) return;
    a.href = linkCheckout(a.getAttribute("data-href"));
    if (window.fbq) fbq("track", "InitiateCheckout", { content_name: a.getAttribute("data-plano") || "", value: +(a.getAttribute("data-valor") || 0), currency: "BRL" });
  });
  function botao(b, extra) {
    if (!b) return "";
    var ck = /^https?:/.test(b.href || "") && b.checkout !== false;
    return '<a class="btn ' + (extra || "") + (ck ? " checkout" : "") + '" href="' + esc(b.href || "#") + '"' +
      (ck ? ' data-href="' + esc(b.href) + '" data-plano="' + esc(b.plano || "") + '" data-valor="' + esc(b.valor || "") + '"' : "") + ">" + esc(b.texto) + "</a>";
  }

  /* ---------- sequência de quadros num canvas (o coração do efeito) ---------- */
  function Sequencia(canvas, cfg) {
    var pasta = cfg.midia + "/" + (celular() && cfg.celular !== false ? "m" : "d") + "/";
    var ext = cfg.formato || "webp", n = cfg.quadros, imgs = new Array(n), atual = -1, alvo = 0;
    var ctx = canvas.getContext("2d");
    var nome = function (i) { return pasta + String(i + 1).padStart(4, "0") + "." + ext; };
    function carrega(i) {
      if (imgs[i]) return;
      var im = new Image(); im.decoding = "async"; im.src = nome(i); imgs[i] = im;
      im.onload = function () { if (Math.abs(i - alvo) < 3 || atual < 0) desenha(alvo, true); };
    }
    // ordem: 1º quadro → de 8 em 8 → o resto (a rolagem já funciona antes de baixar tudo)
    carrega(0);
    var ordem = [];
    for (var i = 8; i < n; i += 8) ordem.push(i);
    for (i = 1; i < n; i++) if (i % 8) ordem.push(i);
    var k = 0;
    (function lote() { var fim = k + 6; for (; k < fim && k < ordem.length; k++) carrega(ordem[k]); if (k < ordem.length) setTimeout(lote, 60); })();

    function perto(i) { // quadro carregado mais próximo
      for (var d = 0; d < n; d++) {
        if (imgs[i - d] && imgs[i - d].complete && imgs[i - d].naturalWidth) return imgs[i - d];
        if (imgs[i + d] && imgs[i + d].complete && imgs[i + d].naturalWidth) return imgs[i + d];
      }
      return null;
    }
    function tamanho() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; atual = -1; }
    }
    function desenha(i, forca) {
      alvo = i;
      if (i === atual && !forca) return;
      var im = perto(i); if (!im) return;
      tamanho();
      var cw = canvas.width, ch = canvas.height, iw = im.naturalWidth, ih = im.naturalHeight;
      var s = (cfg.ajuste === "conter" ? Math.min : Math.max)(cw / iw, ch / ih);
      var w = iw * s, h = ih * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      atual = i;
    }
    this.progresso = function (p) { desenha(Math.round(clamp(p, 0, 1) * (n - 1))); };
    this.redesenha = function () { atual = -1; desenha(alvo, true); };
  }

  /* ---------- montar as seções ---------- */
  var ativos = []; // { el, alt, fn(p) }  → chamados a cada quadro de rolagem
  var html = "";
  if (S.menu) {
    html += '<header class="menu"><a class="logo" href="#topo">' + (S.menu.logo ? '<img src="' + esc(S.menu.logo) + '" alt="' + esc(M.nome || "") + '">' : esc(M.nome || "")) + "</a>" +
      '<nav>' + (S.menu.links || []).map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.texto) + "</a>"; }).join("") + "</nav>" +
      botao(S.menu.botao, "pequeno") + "</header>";
  }
  (S.secoes || []).forEach(function (s, i) { html += montar(s, i); });
  if (S.rodape) html += '<footer class="rodape"><div>' + rico(S.rodape.texto || "") + "</div><nav>" +
    (S.rodape.links || []).map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.texto) + "</a>"; }).join("") + "</nav></footer>";
  site.innerHTML = html;

  function textosSobre(s) {
    return (s.textos || []).map(function (t, k) {
      return '<div class="sobre pos-' + esc(t.posicao || "centro") + '" data-de="' + (t.de || 0) + '" data-ate="' + (t.ate == null ? 1 : t.ate) + '" data-k="' + k + '">' +
        (t.rotulo ? '<span class="rotulo">' + esc(t.rotulo) + "</span>" : "") +
        (t.titulo ? "<h2>" + rico(t.titulo) + "</h2>" : "") + (t.texto ? "<p>" + rico(t.texto) + "</p>" : "") +
        (t.botoes ? '<div class="botoes">' + t.botoes.map(function (b, j) { return botao(b, j ? "fantasma" : ""); }).join("") + "</div>" : "") + "</div>";
    }).join("");
  }

  function montar(s, i) {
    var id = s.id ? ' id="' + esc(s.id) + '"' : "";
    var alt = s.altura || 300;
    switch (s.tipo) {
      case "heroi":
      case "fixa": {
        var palco = s.ajuste === "fone" ? '<div class="fone"><canvas></canvas></div>' : '<canvas class="tela-cheia"></canvas>';
        var lado = s.passos ? '<div class="passos">' + s.passos.map(function (p, k) {
          return '<div class="passo" data-k="' + k + '">' + (p.rotulo ? '<span class="rotulo">' + esc(p.rotulo) + "</span>" : "") + "<h3>" + rico(p.titulo) + "</h3><p>" + rico(p.texto || "") + "</p></div>";
        }).join("") + "</div>" : "";
        return '<section class="cena ' + s.tipo + (s.ajuste === "fone" ? " com-fone" : "") + (s.passos ? " com-passos" : "") + '"' + id + ' data-i="' + i + '" style="--alt:' + alt + 'vh">' +
          '<div class="gruda"><div class="palco">' + palco + "</div>" + lado + textosSobre(s) +
          (s.tipo === "heroi" ? '<div class="rolar" aria-hidden="true">role</div>' : "") + "</div></section>";
      }
      case "frase":
        return '<section class="cena frase"' + id + ' data-i="' + i + '" style="--alt:' + (s.altura || 220) + 'vh"><div class="gruda"><p>' +
          esc(s.texto).split(/\s+/).map(function (w) {
            var d = /^\*.*\*[.,!?]*$/.test(w) || (s.destaques || []).indexOf(w.replace(/[.,!?*]/g, "")) > -1;
            return '<span class="pal' + (d ? " dest" : "") + '">' + w.replace(/\*/g, "") + "</span>";
          }).join(" ") + "</p></div></section>";
      case "galeria":
        return '<section class="cena galeria"' + id + ' data-i="' + i + '" style="--alt:' + (s.altura || 320) + 'vh"><div class="gruda">' +
          '<div class="cab rev">' + (s.rotulo ? '<span class="rotulo">' + esc(s.rotulo) + "</span>" : "") + "<h2>" + rico(s.titulo || "") + "</h2></div>" +
          '<div class="trilho">' + (s.itens || []).map(function (it) {
            return '<figure class="card">' + (it.video ? '<video muted loop playsinline preload="none" poster="' + esc(it.poster || "") + '" data-src="' + esc(it.video) + '"></video>' : '<img loading="lazy" src="' + esc(it.imagem || it.poster) + '" alt="">') +
              "<figcaption><b>" + esc(it.titulo) + "</b>" + (it.texto ? "<span>" + esc(it.texto) + "</span>" : "") + "</figcaption></figure>";
          }).join("") + "</div></div></section>";
      case "numeros":
        return '<section class="bloco numeros"' + id + '><div class="grade">' + (s.itens || []).map(function (it) {
          return '<div class="num rev"><b data-n="' + esc(it.n) + '" data-casas="' + (String(it.n).split(".")[1] || "").length + '">0</b><i>' + esc(it.sufixo || "") + "</i><span>" + esc(it.rotulo) + "</span></div>";
        }).join("") + "</div></section>";
      case "planos":
        return '<section class="bloco planos"' + id + '><div class="cab rev">' + (s.rotulo ? '<span class="rotulo">' + esc(s.rotulo) + "</span>" : "") + "<h2>" + rico(s.titulo || "") + "</h2>" + (s.texto ? "<p>" + rico(s.texto) + "</p>" : "") + "</div>" +
          '<div class="lista">' + (s.planos || []).map(function (p) {
            return '<div class="plano rev' + (p.destaque ? " top" : "") + '">' + (p.destaque ? '<span class="fita">' + esc(p.destaque === true ? "Mais escolhido" : p.destaque) + "</span>" : "") +
              "<h3>" + esc(p.nome) + "</h3>" + (p.desc ? '<p class="desc">' + esc(p.desc) + "</p>" : "") +
              '<div class="preco">' + (p.de ? "<s>" + esc(p.de) + "</s>" : "") + "<b>" + esc(p.preco) + "</b>" + (p.periodo ? "<span>" + esc(p.periodo) + "</span>" : "") + "</div>" +
              "<ul>" + (p.itens || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
              botao({ texto: p.botao || "Quero este", href: p.checkout, plano: p.nome, valor: p.valor }, p.destaque ? "" : "contorno") + "</div>";
          }).join("") + "</div>" +
          (s.garantia ? '<div class="garantia rev"><b>' + esc(s.garantia.titulo) + "</b><p>" + rico(s.garantia.texto) + "</p></div>" : "") +
          (s.pagamento ? '<p class="pagamento rev">' + rico(s.pagamento) + "</p>" : "") + "</section>";
      case "perguntas":
        return '<section class="bloco perguntas"' + id + '><div class="cab rev"><h2>' + rico(s.titulo || "Perguntas frequentes") + "</h2></div>" +
          (s.itens || []).map(function (it) { return '<details class="rev"><summary>' + esc(it.p) + "</summary><p>" + rico(it.r) + "</p></details>"; }).join("") + "</section>";
      case "final":
        return '<section class="bloco final"' + id + '><div class="rev"><h2>' + rico(s.titulo || "") + "</h2>" + (s.texto ? "<p>" + rico(s.texto) + "</p>" : "") +
          '<div class="botoes">' + (s.botoes || []).map(function (b, j) { return botao(b, j ? "fantasma" : ""); }).join("") + "</div></div></section>";
    }
    return "";
  }

  /* ---------- ligar o comportamento de cada seção ---------- */
  var secoes = S.secoes || [];
  [].forEach.call(document.querySelectorAll("section.cena"), function (el) {
    var s = secoes[+el.getAttribute("data-i")];
    var fn = null;
    if (s.tipo === "heroi" || s.tipo === "fixa") {
      var cv = el.querySelector("canvas");
      var seq = s.midia ? new Sequencia(cv, s) : null;
      var sobres = el.querySelectorAll(".sobre"), passos = el.querySelectorAll(".passo"), fone = el.querySelector(".fone");
      var rolar = el.querySelector(".rolar");
      fn = function (p) {
        if (seq) seq.progresso(reduz ? (s.parado == null ? 0 : s.parado) : p);
        [].forEach.call(sobres, function (o) {
          var de = +o.dataset.de, ate = +o.dataset.ate, f = 0.06;
          var v = reduz ? 1 : (p < de ? clamp(1 - (de - p) / f, 0, 1) : p > ate ? clamp(1 - (p - ate) / f, 0, 1) : 1);
          if (de === 0 && p <= de) v = 1;
          o.style.opacity = v.toFixed(3);
          o.style.transform = reduz ? "" : "translateY(" + ((1 - v) * (p < de ? 24 : -24)).toFixed(1) + "px)";
          o.style.pointerEvents = v > .5 ? "auto" : "none";
        });
        if (passos.length) {
          var k = clamp(Math.floor(p * passos.length), 0, passos.length - 1);
          [].forEach.call(passos, function (o, j) { o.classList.toggle("on", j === k); });
        }
        if (fone && s.escala && !reduz) {
          var e = s.escala, t = clamp(p / (e.ate || .25), 0, 1);
          fone.style.transform = "scale(" + (e.de + (1 - e.de) * (1 - Math.pow(1 - t, 3))).toFixed(4) + ")";
        }
        if (rolar) rolar.style.opacity = clamp(1 - p * 12, 0, 1).toFixed(2);
      };
      if (seq) addEventListener("resize", function () { seq.redesenha(); });
    } else if (s.tipo === "frase") {
      var pals = el.querySelectorAll(".pal");
      fn = function (p) {
        var lim = reduz ? 1e9 : clamp((p - .1) / .7, 0, 1) * pals.length;
        [].forEach.call(pals, function (w, j) { w.classList.toggle("on", j < lim); });
      };
    } else if (s.tipo === "galeria") {
      var trilho = el.querySelector(".trilho");
      fn = function (p) {
        if (reduz) return;
        var extra = trilho.scrollWidth - innerWidth + 48;
        trilho.style.transform = "translate3d(" + (-clamp(p, 0, 1) * Math.max(0, extra)).toFixed(1) + "px,0,0)";
      };
    }
    if (fn) ativos.push({ el: el, fn: fn });
  });
  if (reduz) document.documentElement.classList.add("reduz");

  /* ---------- um só laço de rolagem ---------- */
  var pedido = false;
  function quadro() {
    pedido = false;
    var vh = innerHeight;
    ativos.forEach(function (a) {
      var r = a.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      a.fn(clamp(-r.top / Math.max(1, r.height - vh), 0, 1));
    });
  }
  function agenda() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener("scroll", agenda, { passive: true });
  addEventListener("resize", agenda);
  quadro();

  /* ---------- aparecer ao entrar, vídeos que tocam só quando visíveis, contadores ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var t = e.target;
      if (t.tagName === "VIDEO") {
        if (e.isIntersecting) { if (!t.src) t.src = t.getAttribute("data-src"); var pr = t.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else t.pause();
        return;
      }
      if (!e.isIntersecting) return;
      t.classList.add("on");
      var b = t.querySelector && t.querySelector("b[data-n]");
      if (b && !b.dataset.feito) {
        b.dataset.feito = 1;
        var alvoN = parseFloat(b.dataset.n), casas = +b.dataset.casas, t0 = performance.now(), dur = reduz ? 0 : 1400;
        (function conta(agora) {
          var x = dur ? clamp((agora - t0) / dur, 0, 1) : 1, v = alvoN * (1 - Math.pow(1 - x, 3));
          b.textContent = v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
          if (x < 1) requestAnimationFrame(conta);
        })(t0);
      }
      io.unobserve(t);
    });
  }, { threshold: .2 });
  document.querySelectorAll(".rev, video[data-src]").forEach(function (n) { io.observe(n); });

  /* ---------- menu vira vidro ao rolar ---------- */
  var menu = document.querySelector(".menu");
  if (menu) addEventListener("scroll", function () { menu.classList.toggle("vidro", scrollY > 40); }, { passive: true });

  /* ---------- ?ir=0.5 → rola até 50% (para print e teste) ---------- */
  var ir = q.get("ir");
  if (ir !== null) {
    document.documentElement.style.scrollBehavior = "auto";
    var vai = function () { scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * parseFloat(ir)); quadro(); };
    vai(); setTimeout(vai, 300); setTimeout(function () { vai(); window.__pronto = true; }, 1500);
  } else window.__pronto = true;
})();
