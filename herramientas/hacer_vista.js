// Arma una vista previa de UN SOLO ARCHIVO (sin servidor ni internet propio):
// la página principal, el menú y los créditos van dentro, con CSS, JS e imágenes incrustados.
// La portada usa la imagen fija (el recorrido 3D necesita el sitio publicado).
// Uso: node hacer_vista.js <carpeta del sitio> <salida.html>
const fs = require('fs');
const path = require('path');
const [SITIO, SALIDA] = process.argv.slice(2);
const leer = f => fs.readFileSync(path.join(SITIO, f), 'utf8');
const dataUri = (f, tipo) => `data:${tipo};base64,${fs.readFileSync(path.join(SITIO, f)).toString('base64')}`;

// Script que va dentro de cada página: los enlaces entre páginas los resuelve el marco.
const PUENTE = `<script>
(function () {
  var PAG = { "menu/": "menu", "../": "pagina", "./": "pagina", "index.html": "pagina", "creditos.html": "creditos", "": null };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href");
    if (/^(https?:|mailto:|tel:)/.test(h)) { if (!a.target) a.target = "_blank"; return; }
    var m = h.match(/^([^?#]*)(\\?[^#]*)?(#.*)?$/); if (!m) return;
    e.preventDefault();
    var destino = PAG[m[1]];
    if (destino === null) { if (m[3] && m[3].length > 1) { if (location.hash === m[3]) dispatchEvent(new HashChangeEvent("hashchange")); location.hash = m[3]; } else if (m[3]) scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (destino) parent.postMessage({ nmVista: "ir", pagina: destino, query: m[2] || "", hash: m[3] || "" }, "*");
  }, true);
  addEventListener("message", function (e) {
    var d = e.data; if (!d || d.nmVista !== "llegar" || e.source !== parent) return;
    if (d.hash && d.hash.length > 1) { if (location.hash === d.hash) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = d.hash; }
    else scrollTo(0, 0);
    if (/llevar/.test(d.query || "") && window.NM_PEDIDO) window.NM_PEDIDO.activar();
  });
})();
</script>`;

function incrustar(html, base) {
  const js = f => `<script>\n${leer(path.join(base, f))}\n</script>`;
  return html
    .replace(/<link rel="(icon|apple-touch-icon|preload)"[^>]*>\s*/g, '')
    .replace(/<script type="importmap">[\s\S]*?<\/script>\s*/, '')
    .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${leer(path.join(base, f))}\n</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => js(f))
    .replace(/<meta name="robots"[^>]*>/, '')
    .replace('<head>', `<head>\n${PUENTE}`);
}

const pagina = incrustar(leer('index.html'), '')
  .replace(/src="img\/tour-poster\.webp"/g, `src="${dataUri('img/tour-poster.webp', 'image/webp')}"`)
  .replace(/src="img\/qr-menu\.svg"/g, `src="${dataUri('img/qr-menu.svg', 'image/svg+xml')}"`)
  .replace('<section class="tour"', '<section class="tour tour--static"')
  .replace('Desliza para entrar al local en 3D', 'El recorrido 3D se ve en el sitio publicado')
  // lo mismo que hace tour3d.js al cargar: sube el texto de la portada lo que tapa el encabezado
  .replace('</body>', `<script>(function () { var t = document.querySelector(".tour"); if (!t) return;
  var f = function () { t.style.setProperty("--off", Math.max(0, Math.round(t.getBoundingClientRect().top)) + "px"); };
  f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f); })();</script>\n</body>`);
// fotos del menú: la portada va directo en el HTML; las de cada sección, en NM_FOTOS (las lee menu-page.js)
const fotosMenu = fs.existsSync(path.join(SITIO, 'img/menu'))
  ? fs.readdirSync(path.join(SITIO, 'img/menu')).filter(f => f.endsWith('.webp')) : [];
const NM_FOTOS = Object.fromEntries(fotosMenu.filter(f => f !== 'portada.webp')
  .map(f => [f.replace(/\.webp$/, ''), dataUri(`img/menu/${f}`, 'image/webp')]));
const menu = incrustar(leer('menu/index.html'), 'menu')
  .replace(/src="\.\.\/img\/menu\/portada\.webp"/g, () => `src="${dataUri('img/menu/portada.webp', 'image/webp')}"`)
  .replace('<script>\n', `<script>window.NM_FOTOS = ${JSON.stringify(NM_FOTOS)};</script>\n<script>\n`);
const creditos = incrustar(leer('creditos.html'), '');

for (const [n, h] of Object.entries({ pagina, menu, creditos })) {
  const resto = h.match(/(src|href)="(?!https?:|data:|#|mailto:|tel:|menu\/|\.\.\/|\.\/|creditos\.html|index\.html)[^"]+"/g);
  const reales = (resto || []).filter(r => !r.includes("${"));
  if (reales.length) console.warn('Referencias locales sin resolver en', n, resto);
}

const b64 = s => Buffer.from(s, 'utf8').toString('base64');
const salida = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Vista previa · NUEZ MOSCADA</title>
<style>
  :root { --bg: #e7dfd2; --barra: #1f2427; --txt: #fff; --sel: #f3d9a4; color-scheme: light; }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #0b1012; --barra: #182326; color-scheme: dark; } }
  :root[data-theme="dark"] { --bg: #0b1012; --barra: #182326; color-scheme: dark; }
  html, body { margin: 0; height: 100%; background: var(--bg); overflow: hidden; }
  .barra {
    position: fixed; inset: 0 0 auto; height: 46px; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 10px;
    padding: 0 10px; background: var(--barra); color: var(--txt); font: 600 13px/1 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .barra small { opacity: .65; font-weight: 500; white-space: nowrap; }
  .seg { display: flex; padding: 3px; border-radius: 999px; background: rgba(255, 255, 255, .12); }
  .seg button {
    border: 0; background: none; color: inherit; font: inherit; height: 32px; padding: 0 14px; border-radius: 999px; cursor: pointer; white-space: nowrap;
  }
  .seg button[aria-pressed="true"] { background: var(--sel); color: #3a2a0c; }
  .solo-ancho { display: none; }
  .marco { position: fixed; inset: 46px 0 0; display: flex; justify-content: center; }
  iframe { display: block; width: 100%; height: 100%; border: 0; background: #fff; }
  iframe[hidden] { display: none; }
  @media (min-width: 760px) {
    .solo-ancho { display: flex; }
    .cel .marco { padding: 18px 0; }
    .cel iframe { width: 390px; border-radius: 30px; box-shadow: 0 0 0 10px #111, 0 30px 60px -20px rgba(0, 0, 0, .6); }
  }
  @media (max-width: 420px) { .barra small { display: none; } }
</style>
</head>
<body class="cel">
<div class="barra">
  <small>Vista previa</small>
  <div class="seg" role="group" aria-label="Página">
    <button type="button" data-ver="pagina" aria-pressed="true">Página web</button>
    <button type="button" data-ver="menu" aria-pressed="false">Menú (QR)</button>
  </div>
  <div class="seg solo-ancho" role="group" aria-label="Tamaño">
    <button type="button" data-tam="cel" aria-pressed="true">Celular</button>
    <button type="button" data-tam="pc" aria-pressed="false">Computadora</button>
  </div>
</div>
<div class="marco">
  <iframe id="f-pagina" title="Página web de NUEZ MOSCADA"></iframe>
  <iframe id="f-menu" title="Menú de NUEZ MOSCADA" hidden></iframe>
  <iframe id="f-creditos" title="Créditos" hidden></iframe>
</div>
<script>
(function () {
  var P = { pagina: "${b64(pagina)}", menu: "${b64(menu)}", creditos: "${b64(creditos)}" };
  var dec = function (b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new TextDecoder().decode(u); };
  var F = {}; ["pagina", "menu", "creditos"].forEach(function (n) { F[n] = document.getElementById("f-" + n); });
  var listo = {};
  function ir(n, query, hash) {
    Object.keys(F).forEach(function (k) { F[k].hidden = k !== n; });
    document.querySelectorAll("[data-ver]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.ver === n || (n === "creditos" && b.dataset.ver === "pagina"))); });
    var avisar = function () { F[n].contentWindow.postMessage({ nmVista: "llegar", query: query || "", hash: hash || "" }, "*"); };
    if (!listo[n]) { listo[n] = true; F[n].addEventListener("load", function () { setTimeout(avisar, 60); }, { once: true }); F[n].srcdoc = dec(P[n]); }
    else avisar();
  }
  document.querySelectorAll("[data-ver]").forEach(function (b) { b.addEventListener("click", function () { ir(b.dataset.ver); }); });
  document.querySelectorAll("[data-tam]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.body.classList.toggle("cel", b.dataset.tam === "cel");
      document.querySelectorAll("[data-tam]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    });
  });
  addEventListener("message", function (e) {
    var d = e.data; if (!d || d.nmVista !== "ir" || !P[d.pagina]) return;
    if (!Object.keys(F).some(function (k) { return F[k].contentWindow === e.source; })) return;
    ir(d.pagina, d.query, d.hash);
  });
  ir("pagina");
})();
</script>
</body>
</html>
`;
fs.writeFileSync(SALIDA, salida);
console.log('listo:', SALIDA, Math.round(salida.length / 1024) + ' KB');
