/* =========================================================
   NUEZ MOSCADA — página principal (sencilla)
   Todo sale de js/config.js y js/menu.js (avisos).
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
  const DATOS = {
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
