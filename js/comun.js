/* =========================================================
   NUEZ MOSCADA — funciones compartidas por la página y el menú
   (horario, formato de precios e índice del menú)
   Se carga después de config.js y menu.js.
   ========================================================= */
(function () {
  "use strict";
  const C = window.NM_CONFIG;
  const M = window.NM_MENU;

  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const dinero = n => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const aMin = hhmm => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const aHora = min => { const h = Math.floor(min / 60), m = min % 60; const ap = h >= 12 ? "p.m." : "a.m."; const h12 = ((h + 11) % 12) + 1; return `${h12}:${String(m).padStart(2, "0")} ${ap}`; };

  /* Hora actual en Ciudad de México, sin importar la zona del visitante */
  function ahoraCdmx() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: C.zonaHoraria, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short"
    }).formatToParts(new Date());
    const g = t => parts.find(p => p.type === t).value;
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
    const hour = Number(g("hour")) % 24;
    return { dia: wd, min: hour * 60 + Number(g("minute")), hora: hour, fecha: `${g("year")}-${g("month")}-${g("day")}` };
  }
  // Permite simular una hora para pruebas: ?hora=sabado-10:00
  function ahora() {
    const q = new URLSearchParams(location.search).get("hora");
    if (q) {
      const [d, t] = q.split("-");
      const idx = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"].indexOf(d);
      if (idx >= 0 && t) { const m = aMin(t); return { dia: idx, min: m, hora: Math.floor(m / 60), fecha: ahoraCdmx().fecha }; }
    }
    return ahoraCdmx();
  }

  /* Abierto / cerrado / por confirmar según el horario de config.js */
  function estadoHoy() {
    const n = ahora();
    const h = C.horario[n.dia];
    if (h && h.descanso) return { tipo: "closed", texto: "Hoy cerrado", n, descanso: true };
    if (!h || !h.abre) return { tipo: "unknown", texto: "Horario de hoy por confirmar", n };
    const abre = aMin(h.abre);
    if (!h.cierra) {
      return n.min < abre
        ? { tipo: "closed", texto: `Abre hoy a las ${aHora(abre)}`, n, abre }
        : { tipo: "unknown", texto: `Hoy abre desde las ${aHora(abre)}`, n, abre };
    }
    const cierra = aMin(h.cierra);
    if (n.min < abre) return { tipo: "closed", texto: `Cerrado · abre a las ${aHora(abre)}`, n, abre, cierra };
    if (n.min >= cierra) return { tipo: "closed", texto: "Cerrado por hoy", n, abre, cierra };
    const faltan = cierra - n.min;
    return {
      tipo: "open", n, abre, cierra,
      texto: faltan <= 60 ? `Abierto · cierra en ${faltan} min` : `Abierto · hasta las ${aHora(cierra)}`
    };
  }

  /* Índice del menú: cada producto recibe un id estable (_id) */
  const PRODUCTOS = {}, GRUPOS = {}, SECCIONES = {}, AVISOS = {};
  M.secciones.forEach(sec => {
    SECCIONES[sec.id] = sec;
    sec.grupos.forEach(g => {
      GRUPOS[g.id] = { ...g, seccion: sec.id };
      g.productos.forEach(p => {
        let id = p.id || `${g.id}-${slug(p.nombre)}${p.desc ? "-" + slug(p.desc).slice(0, 24) : ""}`;
        while (PRODUCTOS[id] && !p.id) id += "-b";
        p._id = id;
        PRODUCTOS[id] = { ...p, grupo: g.id, seccion: sec.id };
      });
    });
  });
  (M.avisos || []).forEach(a => { if (a.id) AVISOS[a.id] = a; });

  /* id del elemento en la página del menú para un producto, grupo, aviso o sección */
  function anclaDe(id) {
    if (PRODUCTOS[id]) return `prod-${PRODUCTOS[id]._id}`;
    if (GRUPOS[id]) return `grp-${id}`;
    if (AVISOS[id]) return `aviso-${id}`;
    if (SECCIONES[id]) return `sec-${id}`;
    return null;
  }
  const nombreDe = id => PRODUCTOS[id] ? PRODUCTOS[id].nombre : GRUPOS[id] ? GRUPOS[id].nombre : AVISOS[id] ? AVISOS[id].texto : SECCIONES[id] ? SECCIONES[id].nombre : id;

  /* Resumen por sección (para la portada): cuántas opciones y desde cuánto */
  function resumenSeccion(sec) {
    let n = 0, min = Infinity;
    sec.grupos.forEach(g => {
      if (g.pasos) { n += 1; if (typeof g.precio === "number") min = Math.min(min, g.precio); return; }
      g.productos.forEach(p => {
        n++;
        const v = Array.isArray(p.precio) ? p.precio[0] : p.precio;
        if (typeof v === "number" && !/^extras/.test(g.id)) min = Math.min(min, v);
      });
    });
    return { opciones: n, desde: isFinite(min) ? min : null };
  }

  window.NM_COMUN = {
    DIAS, esc, slug, dinero, aMin, aHora, ahora, estadoHoy,
    PRODUCTOS, GRUPOS, SECCIONES, AVISOS, anclaDe, nombreDe, resumenSeccion
  };
})();
