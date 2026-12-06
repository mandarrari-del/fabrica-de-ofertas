/* rastreio.js — vai em TODAS as páginas do funil (página, quiz, obrigado), antes do </body>:

   <script>window.RASTREIO = { servidor: "https://SEU-SERVIDOR" };</script>
   <script src="https://SEU-SERVIDOR/rastreio.js" defer></script>

   O que faz:
   1. Guarda as UTMs e o fbclid da visita por 30 dias (último clique em anúncio vence).
   2. Dá um código para a visita (ex.: v1abc23) e registra no servidor, junto com _fbp/_fbc.
   3. Põe esse código (sck) + as UTMs em todo link de checkout, para a venda voltar com a origem.
   4. window.rastreio.dados() devolve tudo, para checkout próprio mandar no metadata da venda.
*/
(function () {
  var C = window.RASTREIO || {};
  var SERVIDOR = (C.servidor || "").replace(/\/$/, "");
  var CHECKOUT = C.checkout || /hotmart|kiwify|navenaut|pay\.|checkout|eduzz|perfectpay|ticto|braip|monetizze|cakto|lastlink|greenn/i;
  var PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "src", "xcod"];
  var K = "rastreio_v1", DIAS = 30;

  function cookie(n) {
    var m = document.cookie.match("(?:^|; )" + n + "=([^;]*)");
    return m ? decodeURIComponent(m[1]) : "";
  }
  function ler() {
    try {
      var d = JSON.parse(localStorage.getItem(K) || "null");
      if (d && Date.now() - d.t < DIAS * 864e5) return d;
    } catch (e) {}
    return null;
  }
  function salvar(d) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  function novoId() { return "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var q = new URLSearchParams(location.search), novos = {}, tem = false;
  PARAMS.forEach(function (k) { var v = q.get(k); if (v) { novos[k] = v; tem = true; } });

  var d = ler();
  var cliqueNovo = tem && (novos.fbclid || novos.utm_source) &&
    (!d || novos.fbclid !== d.p.fbclid || novos.utm_content !== d.p.utm_content);
  if (!d || cliqueNovo) {
    d = { id: novoId(), t: Date.now(), p: novos, entrada: location.href.split("#")[0], enviado: 0 };
  } else if (tem) {
    for (var k in novos) d.p[k] = novos[k];
  }
  if (novos.fbclid) d.fbc = "fb.1." + Date.now() + "." + novos.fbclid;
  salvar(d);

  function dados() {
    var fbp = cookie("_fbp"), fbc = cookie("_fbc") || d.fbc || "";
    var o = { rastreio_id: d.id, fbp: fbp, fbc: fbc };
    for (var k in d.p) o[k] = d.p[k];
    return o;
  }

  // Registra a visita no servidor (1x, e de novo quando o _fbp do Pixel aparecer).
  function registrar() {
    if (!SERVIDOR) return;
    var x = dados();
    var etapa = x.fbp ? 2 : 1;
    if (d.enviado >= etapa) return;
    var corpo = JSON.stringify({ id: d.id, p: d.p, entrada: d.entrada, fbp: x.fbp, fbc: x.fbc });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(SERVIDOR + "/api/visita", new Blob([corpo], { type: "text/plain" }));
      else fetch(SERVIDOR + "/api/visita", { method: "POST", body: corpo, keepalive: true, headers: { "Content-Type": "text/plain" } });
      d.enviado = etapa; salvar(d);
    } catch (e) {}
  }
  setTimeout(registrar, 1500);
  setTimeout(registrar, 5000);

  // Leva o código da visita + UTMs para o link do checkout.
  function decorar(a) {
    if (!a || !a.href || a.dataset.rastreio === "ok") return;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || !CHECKOUT.test(u.hostname + u.pathname)) return;
    var x = dados();
    if (!u.searchParams.get("sck")) u.searchParams.set("sck", d.id);   // Hotmart e Kiwify devolvem o sck no webhook
    PARAMS.forEach(function (k) {
      if (k !== "fbclid" && x[k] && !u.searchParams.get(k)) u.searchParams.set(k, x[k]);
    });
    a.href = u.toString();
    a.dataset.rastreio = "ok";
  }
  function decorarTodos() { var l = document.querySelectorAll("a[href]"); for (var i = 0; i < l.length; i++) decorar(l[i]); }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a) { a.dataset.rastreio = ""; decorar(a); }
  }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorarTodos);
  else decorarTodos();

  window.rastreio = {
    dados: dados,
    // Para botão que abre o checkout por JavaScript: location.href = rastreio.link(url)
    link: function (url) { var a = document.createElement("a"); a.href = url; decorar(a); return a.href; }
  };
})();
