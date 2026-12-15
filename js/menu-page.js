/* =========================================================
   NUEZ MOSCADA — página del menú (la que abre el QR)
   ========================================================= */
(function () {
  "use strict";
  const C = window.NM_CONFIG, M = window.NM_MENU, U = window.NM_COMUN;
  const { esc, dinero, slug } = U;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  /* ---------- Datos fijos ---------- */
  if (!C.MODO_DEMO) $("#demoBar").hidden = true;
  const e = U.estadoHoy();
  const est = $("#estado");
  est.textContent = e.texto; est.classList.add(e.tipo);
  $("#pieDir").textContent = C.direccion;
  $("#pieWa").href = `https://wa.me/${C.whatsapp}`;
  $("#pieIg").href = C.instagram;
  $("#pieMapa").href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${C.nombre} ${C.subtitulo}, ${C.direccion}`)}&destination_place_id=${C.placeId}`;
  // recuadros como los del menú impreso (el destacado va en negro, a todo lo ancho)
  $("#avisos").innerHTML = (M.avisos || []).map(a =>
    `<li${a.id ? ` id="aviso-${esc(a.id)}"` : ""}${a.destacado ? ' class="destacado"' : ""}>${esc(a.texto)}</li>`).join("");

  // fotos de fondo de cada sección (en la vista previa de un solo archivo vienen incrustadas en NM_FOTOS)
  const fotoUrl = n => (window.NM_FOTOS && window.NM_FOTOS[n]) || `../img/menu/${n}.webp`;

  /* ---------- Menú ---------- */
  const precio = (p, g) => {
    if (p.precio == null) return "";
    if (Array.isArray(p.precio)) {
      const t = g.tamanos || ["Chico", "Grande"];
      return `<span class="it-precio precio-2" aria-label="${p.precio.map((v, i) => `${t[i]} ${dinero(v)}`).join(", ")}">${p.precio.map(v => `<span>${dinero(v)}</span>`).join("")}</span>`;
    }
    return `<span class="it-precio">${dinero(p.precio)}</span>`;
  };
  const item = (p, g) => `
    <li class="it${g.pasos ? " paso" : ""}" id="prod-${esc(p._id)}" data-q="${esc(slug(`${p.nombre} ${p.desc || ""} ${g.nombre}`).replace(/-/g, " "))}">
      <div class="it-row">
        <h4 class="it-name">${esc(p.nombre)}${p.veg ? '<svg class="veg" role="img" aria-label="vegetariano"><use href="#i-leaf"/></svg>' : ""}${p.nota ? `<span class="tag">${esc(p.nota)}</span>` : ""}</h4>
        ${p.precio != null ? '<span class="it-dots" aria-hidden="true"></span>' : ""}
        ${precio(p, g)}
      </div>
      ${p.desc ? `<p class="it-desc">${esc(p.desc)}</p>` : ""}
      ${p.ig ? `<button class="it-foto" type="button" data-ig="${esc(p.ig)}" data-titulo="${esc(p.nombre)}"><svg aria-hidden="true"><use href="#i-cam"/></svg>Ver foto</button>` : ""}
      ${g.pasos ? "" : `<div class="it-pedir" data-pid="${esc(p._id)}"></div>`}
    </li>`;
  const grupo = g => `
    <div class="grp" id="grp-${esc(g.id)}">
      <div class="grp-head">
        <h3>${esc(g.nombre)}</h3>
        ${g.tamanos ? `<span class="tallas" aria-hidden="true">${g.tamanos.map(t => `<span>${esc(t)}</span>`).join("")}</span>` : ""}
      </div>
      ${g.nota ? `<p class="grp-nota">${esc(g.nota)}</p>` : ""}
      <${g.pasos ? "ol" : "ul"} class="items${g.pasos ? " pasos" : ""}">${g.productos.map(p => item(p, g)).join("")}</${g.pasos ? "ol" : "ul"}>
      ${g.pasos && g.precio != null ? `<button class="grp-add" type="button" data-bowl="${esc(g.id)}"><svg aria-hidden="true"><use href="#i-plus"/></svg>Armar mi bowl · ${dinero(g.precio)}</button>` : ""}
    </div>`;

  $("#secciones").innerHTML = M.secciones.map(s => {
    const r = U.resumenSeccion(s);
    return `
    <section class="msec${s.foto ? "" : " sin-foto"}" id="sec-${esc(s.id)}" aria-labelledby="h-${esc(s.id)}">
      ${s.foto ? `<figure class="msec-foto" aria-hidden="true"><img src="${esc(fotoUrl(s.foto))}" alt="" loading="lazy" decoding="async"></figure>` : ""}
      <header class="msec-head">
        <h2 id="h-${esc(s.id)}">${esc(s.nombre)}</h2>
        <span class="msec-count">${r.opciones} opciones</span>
      </header>
      <div class="msec-hoja">
        ${s.nota ? `<p class="msec-nota">${esc(s.nota)}</p>` : ""}
        ${s.grupos.map(grupo).join("")}
      </div>
    </section>`;
  }).join("");

  $("#catsScroll").innerHTML = M.secciones.map(s =>
    `<button class="cat" type="button" data-sec="${esc(s.id)}" aria-current="false">${esc(s.nombre)}</button>`).join("");

  /* ---------- Altura del encabezado (para los anclajes) ---------- */
  const head = $("#head");
  const medir = () => document.documentElement.style.setProperty("--head-h", `${Math.round(head.getBoundingClientRect().height)}px`);
  medir();
  if ("ResizeObserver" in window) new ResizeObserver(medir).observe(head);

  /* ---------- Categorías: tocar lleva a la sección; al bajar se marca la actual ---------- */
  const cats = $("#catsScroll");
  let activa = null, saltando = 0;
  function marcar(id) {
    if (id === activa) return;
    activa = id;
    $$(".cat", cats).forEach(b => b.setAttribute("aria-current", b.dataset.sec === id));
    const b = $(`.cat[data-sec="${id}"]`, cats);
    // centra la pestaña (se mide contra la barra, no contra la página: en pantallas anchas la barra no empieza en 0)
    if (b && cats.scrollWidth > cats.clientWidth) {
      const x = b.getBoundingClientRect().left - cats.getBoundingClientRect().left + cats.scrollLeft;
      cats.scrollTo({ left: x - (cats.clientWidth - b.offsetWidth) / 2, behavior: suave() });
    }
  }
  cats.addEventListener("click", ev => {
    const b = ev.target.closest("[data-sec]"); if (!b) return;
    marcar(b.dataset.sec);
    saltando = Date.now();
    document.getElementById(`sec-${b.dataset.sec}`).scrollIntoView({ behavior: suave(), block: "start" });
  });
  function seccionActual() {
    const y = head.getBoundingClientRect().bottom + 24;
    let actual = M.secciones[0].id;
    for (const s of M.secciones) {
      const el = document.getElementById(`sec-${s.id}`);
      if (!el.hidden && el.getBoundingClientRect().top <= y) actual = s.id;
    }
    return actual;
  }
  let pend = false;
  addEventListener("scroll", () => {
    if (pend) return; pend = true;
    requestAnimationFrame(() => {
      pend = false;
      if (Date.now() - saltando > 700) marcar(seccionActual());
    });
  }, { passive: true });
  marcar(M.secciones[0].id);

  /* ---------- Buscador ---------- */
  const q = $("#q"), caja = $("#buscador"), btnBuscar = $("#btnBuscar");
  function abrirBuscador() {
    caja.hidden = false; btnBuscar.setAttribute("aria-expanded", "true");
    q.focus({ preventScroll: true });
  }
  function cerrarBuscador() {
    q.value = ""; filtrar("");
    caja.hidden = true; btnBuscar.setAttribute("aria-expanded", "false");
    btnBuscar.focus({ preventScroll: true });
  }
  btnBuscar.addEventListener("click", () => (caja.hidden ? abrirBuscador() : cerrarBuscador()));
  $("#qCerrar").addEventListener("click", cerrarBuscador);
  $("#vacioLimpiar").addEventListener("click", () => { q.value = ""; filtrar(""); q.focus(); });
  q.addEventListener("input", () => filtrar(q.value));
  q.addEventListener("keydown", ev => { if (ev.key === "Escape") cerrarBuscador(); if (ev.key === "Enter") q.blur(); });

  function filtrar(texto) {
    const t = slug(texto).replace(/-/g, " ").trim();
    document.body.classList.toggle("buscando", !!t);
    let total = 0;
    $$(".msec").forEach(sec => {
      let enSec = 0;
      $$(".grp", sec).forEach(g => {
        let enGrp = 0;
        $$(".it", g).forEach(li => {
          const ok = !t || t.split(" ").every(w => li.dataset.q.includes(w));
          li.hidden = !ok; if (ok) enGrp++;
        });
        g.hidden = !enGrp; enSec += enGrp;
      });
      sec.hidden = !enSec; total += enSec;
    });
    const res = $("#resultados");
    res.hidden = !t || !total;
    res.textContent = total === 1 ? "1 resultado" : `${total} resultados`;
    $("#vacio").hidden = !t || total > 0;
    if (t) scrollTo({ top: 0 });
  }

  /* ---------- Enlace directo: menu/#prod-…, #grp-…, #sec-… ---------- */
  function irAlAncla(ev) {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el) return;
    const esItem = el.classList.contains("it") || el.tagName === "LI";
    // al abrir el enlace se llega directo; dentro de la página, con desplazamiento suave
    el.scrollIntoView({ block: esItem ? "center" : "start", behavior: ev ? suave() : "instant" });
    if (esItem) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
    const sec = el.closest(".msec"); if (sec) marcar(sec.id.replace(/^sec-/, ""));
    saltando = Date.now();
  }
  addEventListener("hashchange", irAlAncla);
  if (location.hash) {
    // espera a que carguen las fuentes para que la posición sea exacta
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => irAlAncla()));
  }

  /* ---------- Foto de Instagram en una hoja ---------- */
  const hoja = $("#hoja"), frame = $("#hojaFrame");
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-ig]"); if (!b) return;
    $("#hojaTitulo").textContent = b.dataset.titulo || "Foto";
    $("#hojaLink").href = `https://www.instagram.com/p/${b.dataset.ig}/`;
    frame.style.height = "";
    frame.src = `https://www.instagram.com/p/${b.dataset.ig}/embed/`;
    hoja.showModal();
  });
  $("#hojaCerrar").addEventListener("click", () => hoja.close());
  hoja.addEventListener("click", ev => { if (ev.target === hoja) hoja.close(); });
  hoja.addEventListener("close", () => { frame.src = "about:blank"; });
  addEventListener("message", ev => {
    if (ev.origin !== "https://www.instagram.com" || ev.source !== frame.contentWindow) return;
    let d = ev.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (_) { return; } }
    const h = d && d.type === "MEASURE" && d.details && d.details.height;
    if (h) frame.style.height = `${Math.ceil(h)}px`;
  });
})();
