/* =========================================================
   NUEZ MOSCADA — lógica de la página principal
   (usa js/comun.js para horario y menú)
   ========================================================= */
(function () {
  "use strict";
  const C = window.NM_CONFIG;
  const M = window.NM_MENU;
  const U = window.NM_COMUN;
  const { esc, dinero, aMin, aHora, DIAS } = U;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const MENU_URL = "menu/";

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- Enlaces y datos fijos ---------- */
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
    plusCode: C.plusCode,
    telefono: C.telefonoVisible,
    igUsuario: C.instagramUsuario
  };
  const igUser = C.instagram.replace(/\/+$/, "").split("/").pop();

  function initEstatico() {
    if (!C.MODO_DEMO) $("#demoBar").hidden = true;
    $$("[data-ir]").forEach(a => { if (ENLACES[a.dataset.ir]) a.href = ENLACES[a.dataset.ir]; });
    $$("[data-dato]").forEach(el => { if (DATOS[el.dataset.dato] != null) el.textContent = DATOS[el.dataset.dato]; });
    $("#headWa").href = ENLACES.whatsapp;
    $$(".stars-big i").forEach(i => i.style.setProperty("--v", Math.max(0, Math.min(1, C.calificacionGoogle / 5))));
    $("#mapFrame").src = C.mapsEmbed;
    $("#copyAddr").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(C.direccion); toast("Dirección copiada"); }
      catch (e) { toast(C.direccion); }
    });
  }

  /* ---------- Horario y "abierto ahora" ---------- */
  function initHorario() {
    const e = U.estadoHoy();
    const pill = $("#statusPill");
    pill.textContent = e.tipo === "open" ? "Abierto ahora" : e.tipo === "closed" ? "Cerrado ahora" : "Horario por confirmar";
    pill.className = `status-pill ${e.tipo}`;
    pill.hidden = false;
    $("#heroHoy").textContent = e.texto;

    const tbody = document.createElement("tbody");
    [1, 2, 3, 4, 5, 6, 0].forEach(d => {
      const h = C.horario[d];
      const tr = document.createElement("tr");
      if (d === e.n.dia) tr.className = "today";
      let txt;
      if (h && h.descanso) txt = "Cerrado";
      else if (!h || !h.abre) txt = '<span class="tbd">por confirmar</span>';
      else if (!h.cierra) txt = `${aHora(aMin(h.abre))} – <span class="tbd">cierre por confirmar</span>`;
      else txt = `${aHora(aMin(h.abre))} – ${aHora(aMin(h.cierra))}`;
      tr.innerHTML = `<td>${DIAS[d]}${d === e.n.dia ? " · hoy" : ""}</td><td>${txt}</td>`;
      tbody.appendChild(tr);
    });
    $("#hoursTable").appendChild(tbody);
  }

  /* ---------- Menú: vista corta que lleva a la página del menú ---------- */
  function initMenu() {
    $("#menuAvisos").innerHTML = (M.avisos || []).map(a =>
      `<li><span aria-hidden="true">${a.icono || "•"}</span>${esc(a.texto)}</li>`).join("");
    let total = 0;
    $("#menuCats").innerHTML = M.secciones.map(s => {
      const r = U.resumenSeccion(s);
      total += r.opciones;
      return `<li><a href="${MENU_URL}#sec-${esc(s.id)}">
        <b>${esc(s.nombre)}</b>
        <span>${r.opciones} opciones${r.desde != null ? ` · desde ${dinero(r.desde)}` : ""}</span>
        <svg aria-hidden="true"><use href="#ico-arrow"/></svg>
      </a></li>`;
    }).join("");
    $("#menuTotal").textContent = total;
  }

  /* Lleva a un producto, grupo o aviso en la página del menú (lo usa el recorrido 3D) */
  function verEnMenu(id) {
    const ancla = U.anclaDe(id);
    location.href = MENU_URL + (ancla ? `#${ancla}` : "");
    return true;
  }

  /* ---------- Instagram: perfil ---------- */
  function initInstagram() {
    const prof = $("#igProfile");
    // el iframe del perfil se carga cuando la sección se acerca a la pantalla
    const cargar = () => { if (!prof.src) prof.src = `https://www.instagram.com/${igUser}/embed/`; };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(ents => { if (ents.some(e => e.isIntersecting)) { cargar(); io.disconnect(); } }, { rootMargin: "600px 0px" });
      io.observe(prof);
    } else cargar();
    // el embed de Instagram avisa su altura con postMessage
    window.addEventListener("message", e => {
      if (e.origin !== "https://www.instagram.com" || e.source !== prof.contentWindow) return;
      let d = e.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (_) { return; } }
      const h = d && d.type === "MEASURE" && d.details && d.details.height;
      if (h) prof.style.height = `${Math.ceil(h)}px`;
    });
  }

  /* ---------- Barra inferior (celular): marca la sección visible ---------- */
  function initBarra() {
    const links = $$(".tabbar a[data-sec]");
    if (!links.length || !("IntersectionObserver" in window)) return;
    const visibles = new Set();
    const io = new IntersectionObserver(ents => {
      ents.forEach(en => (en.isIntersecting ? visibles.add(en.target.id) : visibles.delete(en.target.id)));
      const actual = links.map(a => a.dataset.sec).filter(id => visibles.has(id)).pop();
      links.forEach(a => a.toggleAttribute("aria-current", a.dataset.sec === actual));
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const s = document.getElementById(a.dataset.sec); if (s) io.observe(s); });
  }

  /* ---------- Clima (solo para la lluvia del recorrido 3D) ---------- */
  let clima = null;
  async function cargarClima() {
    const n = U.ahora();
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${C.lat}&longitude=${C.lon}&current=temperature_2m,weather_code,is_day,precipitation&timezone=${encodeURIComponent(C.zonaHoraria)}`;
      const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(url, { signal: ctrl.signal }); clearTimeout(to);
      if (!r.ok) throw new Error(r.status);
      const d = (await r.json()).current;
      clima = { temp: d.temperature_2m, lluvia: d.weather_code >= 51 || d.precipitation > 0, codigo: d.weather_code, esDia: d.is_day === 1 };
    } catch (e) { clima = null; }
    // Para pruebas: ?clima=lluvia | sol
    const forzado = new URLSearchParams(location.search).get("clima");
    if (forzado === "lluvia" || forzado === "sol") {
      const ll = forzado === "lluvia";
      clima = { temp: ll ? 14 : 25, lluvia: ll, codigo: ll ? 63 : 0, esDia: n.hora >= 7 && n.hora < 19 };
    }
    window.dispatchEvent(new CustomEvent("nm:clima", { detail: clima }));
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  }

  /* ---------- API para el recorrido 3D (js/tour3d.js) ---------- */
  window.NM = {
    existe: id => !!U.anclaDe(id),
    nombre: U.nombreDe,
    verEnMenu,
    estadoHoy: U.estadoHoy,
    ahora: U.ahora,
    get clima() { return clima; }
  };

  /* ---------- Arranque ---------- */
  initEstatico();
  initHorario();
  initMenu();
  initInstagram();
  initBarra();
  initReveal();
  cargarClima();
})();
