/* =========================================================
   NUEZ MOSCADA — página principal
   Todo sale de js/config.js y js/menu.js (secciones y avisos).
   ========================================================= */
(function () {
  "use strict";
  const C = window.NM_CONFIG, M = window.NM_MENU, U = window.NM_COMUN;
  const { esc, aMin, aHora, DIAS } = U;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  let toastT;
  function toast(txt) {
    const t = $("#toast");
    t.textContent = txt; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- Enlaces y datos ---------- */
  const destino = encodeURIComponent(`${C.nombre} ${C.subtitulo}, ${C.direccion}`);
  const ENLACES = {
    comoLlegar: `https://www.google.com/maps/dir/?api=1&destination=${destino}&destination_place_id=${C.placeId}`,
    waze: `https://waze.com/ul?ll=${C.lat},${C.lon}&navigate=yes`,
    leerResenas: `https://search.google.com/local/reviews?placeid=${C.placeId}`,
    escribirResena: `https://search.google.com/local/writereview?placeid=${C.placeId}`,
    whatsapp: `https://wa.me/${C.whatsapp}`,
    telefono: `tel:${C.telefonoLink}`,
    instagram: C.instagram
  };
  const RES = M.secciones.map(s => ({ s, r: U.resumenSeccion(s) }));
  const totalOpciones = RES.reduce((a, x) => a + x.r.opciones, 0);
  const DATOS = {
    totalOpciones: String(totalOpciones),
    totalSecciones: String(M.secciones.length),
    resumenMenu: `${totalOpciones} opciones, con precios`,
    calificacion: String(C.calificacionGoogle),
    resenas: String(C.resenasGoogle),
    direccion: C.direccion,
    igUsuario: C.instagramUsuario
  };
  if (!C.MODO_DEMO) $("#demoBar").hidden = true;
  $$("[data-ir]").forEach(a => { if (ENLACES[a.dataset.ir]) a.href = ENLACES[a.dataset.ir]; });
  $$("[data-dato]").forEach(el => { if (DATOS[el.dataset.dato] != null) el.textContent = DATOS[el.dataset.dato]; });
  $("#estrellas").style.width = `${Math.max(0, Math.min(1, C.calificacionGoogle / 5)) * 100}%`;

  /* ---------- Redes y contacto (solo las que tiene el local) ---------- */
  const usuario = url => "@" + url.replace(/\/+$/, "").split("/").pop().replace(/^@/, "");
  const REDES = [
    C.instagram && { ico: "ig", nombre: "Instagram", det: C.instagramUsuario, href: C.instagram, fuera: true },
    C.facebook && { ico: "fb", nombre: "Facebook", det: "NUEZ MOSCADA", href: C.facebook, fuera: true },
    C.tiktok && { ico: "tt", nombre: "TikTok", det: usuario(C.tiktok), href: C.tiktok, fuera: true },
    { ico: "wa", nombre: "WhatsApp", det: C.telefonoVisible, href: ENLACES.whatsapp, fuera: true },
    { ico: "tel", nombre: "Llamar", det: C.telefonoVisible, href: ENLACES.telefono },
    { ico: "pin", nombre: "Google Maps", det: "Cómo llegar", href: ENLACES.comoLlegar, fuera: true }
  ].filter(Boolean);
  $("#redes").innerHTML = REDES.map(r => `
    <li><a class="red red-${r.ico}" href="${esc(r.href)}"${r.fuera ? ' target="_blank" rel="noopener"' : ""}>
      <span class="red-ico"><svg aria-hidden="true"><use href="#i-${r.ico}"/></svg></span>
      <span class="red-txt"><b>${esc(r.nombre)}</b><span>${esc(r.det)}</span></span>
      <svg class="red-fl" aria-hidden="true"><use href="#i-arrow"/></svg>
    </a></li>`).join("");

  /* ---------- Secciones del menú con su foto (cada una abre esa parte del menú) ---------- */
  const foto = n => (window.NM_FOTOS && window.NM_FOTOS[n]) || `img/menu/${n}.webp`;
  $("#tiles").innerHTML = RES.map(({ s, r }) => `
    <li><a class="tile" href="menu/#sec-${esc(s.id)}">
      ${s.foto ? `<img src="${esc(foto(s.foto))}" alt="" loading="lazy" decoding="async" width="900" height="600">` : ""}
      <span class="tile-txt"><b>${esc(s.nombre)}</b><small><span>${r.opciones} opciones</span>${r.desde != null ? `<span>desde ${U.dinero(r.desde)}</span>` : ""}</small></span>
    </a></li>`).join("");

  /* ---------- Bueno saber (los mismos recuadros del menú) ---------- */
  $("#avisos").innerHTML = (M.avisos || []).map(a =>
    `<li${a.destacado ? ' class="destacado"' : ""}>${esc(a.texto)}</li>`).join("");

  /* ---------- Hoy y horario de la semana ---------- */
  const e = U.estadoHoy();
  const est = $("#estado");
  est.textContent = e.texto; est.classList.add(e.tipo);
  const filas = [1, 2, 3, 4, 5, 6, 0].map(d => {
    const h = C.horario[d];
    let txt;
    if (h && h.descanso) txt = "Cerrado";
    else if (!h || !h.abre) txt = '<span class="pc">por confirmar</span>';
    else if (!h.cierra) txt = `${aHora(aMin(h.abre))} – <span class="pc">cierre por confirmar</span>`;
    else txt = `${aHora(aMin(h.abre))} – ${aHora(aMin(h.cierra))}`;
    return `<tr${d === e.n.dia ? ' class="hoy"' : ""}><th scope="row">${DIAS[d]}${d === e.n.dia ? " <i>hoy</i>" : ""}</th><td>${txt}</td></tr>`;
  });
  $("#horarioTabla").innerHTML = `<tbody>${filas.join("")}</tbody>`;

  /* ---------- Mapa e Instagram: se cargan al acercarse a ellos ---------- */
  const ig = $("#igPerfil");
  const igUser = C.instagram.replace(/\/+$/, "").split("/").pop();
  const cuandoSeVea = (el, fn) => {
    if (!("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver(ents => { if (ents.some(x => x.isIntersecting)) { fn(); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(el);
  };
  cuandoSeVea($("#mapa"), () => { $("#mapa").src = C.mapsEmbed; });
  cuandoSeVea(ig, () => { ig.src = `https://www.instagram.com/${igUser}/embed/`; });
  // el visor de Instagram avisa su altura
  addEventListener("message", ev => {
    if (ev.origin !== "https://www.instagram.com" || ev.source !== ig.contentWindow) return;
    let d = ev.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (_) { return; } }
    const h = d && d.type === "MEASURE" && d.details && d.details.height;
    if (h) ig.style.height = `${Math.ceil(h)}px`;
  });

  /* ---------- Celular: botones rápidos al pasar los botones grandes ---------- */
  const rapida = $("#rapida"), acciones = $("#acciones");
  if (rapida && acciones && "IntersectionObserver" in window) {
    new IntersectionObserver(([x]) => {
      rapida.classList.toggle("ver", !x.isIntersecting && x.boundingClientRect.top < 0);
    }).observe(acciones);
  }

  /* ---------- Barra de arriba: marca la sección que se está viendo ---------- */
  const navLinks = $$('.top-nav a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const visibles = new Map();
    const io = new IntersectionObserver(ents => {
      ents.forEach(x => visibles.set(x.target.id, x.isIntersecting));
      const actual = navLinks.map(a => a.getAttribute("href").slice(1)).filter(id => visibles.get(id)).pop();
      navLinks.forEach(a => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${actual}`)));
    }, { rootMargin: "-45% 0px -45% 0px" });
    navLinks.forEach(a => { const el = document.getElementById(a.getAttribute("href").slice(1)); if (el) io.observe(el); });
  }

  /* ---------- Copiar dirección y compartir la página ---------- */
  $("#copiarDir").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(C.direccion); toast("Dirección copiada"); }
    catch (_) { toast(C.direccion); }
  });
  $("#compartir").addEventListener("click", async () => {
    const datos = { title: `${C.nombre} · ${C.subtitulo}`, text: `${C.nombre} · ${C.subtitulo} en Coapa`, url: location.href.split("#")[0] };
    try {
      if (navigator.share) await navigator.share(datos);
      else { await navigator.clipboard.writeText(datos.url); toast("Enlace copiado"); }
    } catch (err) { if (!err || err.name !== "AbortError") toast(datos.url); }
  });
})();
