/* =========================================================
   NUEZ MOSCADA — pedido para llevar por WhatsApp (página del menú)
   El cliente arma su pedido aquí y se abre WhatsApp con el mensaje
   ya escrito para el número del local (config.js → whatsapp).
   Se carga después de menu-page.js.
   ========================================================= */
(function () {
  "use strict";
  const C = window.NM_CONFIG, M = window.NM_MENU, U = window.NM_COMUN;
  const { esc, dinero, slug, aMin, aHora } = U;
  const CFG = M.pedido || {};
  const PREF = CFG.prefijos || {};
  const PAQ = CFG.paquete || null;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const CLAVE = "nm-pedido-v1";

  /* ---------- Estado (se guarda en este celular) ---------- */
  let st = { activo: false, lineas: [], nombre: "", hora: "", cuando: "" };
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (g && Array.isArray(g.lineas)) st = { ...st, ...g };
  } catch (_) { /* sin almacenamiento: el pedido vive mientras la página esté abierta */ }
  st.lineas = st.lineas.filter(l => (l.bowl ? U.GRUPOS[l.bowl] : U.PRODUCTOS[l.id]) && l.n > 0);
  if (!st.cuando) st.cuando = st.hora ? "hora" : "ya";
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(st)); } catch (_) {} };
  let sec = 0;
  const nuevaClave = () => `l${Date.now().toString(36)}${(sec++).toString(36)}`;

  /* ---------- Nombres para el mensaje ---------- */
  // productos con el mismo nombre en grupos distintos (p. ej. "Taro" caliente y frío)
  const gruposPorNombre = {};
  Object.values(U.PRODUCTOS).forEach(p => {
    const k = slug(p.nombre);
    (gruposPorNombre[k] = gruposPorNombre[k] || new Set()).add(p.grupo);
  });
  function etiqueta(p) {
    const g = U.GRUPOS[p.grupo];
    let t = p.nombre;
    if (g.productos.filter(x => x.nombre === p.nombre).length > 1 && p.desc) {
      t += ` ${p.desc.charAt(0).toLowerCase()}${p.desc.slice(1)}`;
    }
    const pre = PREF[p.grupo];
    if (pre && !slug(t).includes(slug(pre).split("-")[0])) t = `${pre} · ${t}`;
    else if (!pre && gruposPorNombre[slug(p.nombre)].size > 1) t += ` (${g.nombre.toLowerCase()})`;
    return t;
  }
  const ABREV = { CH: "Chico", MED: "Mediano", GDE: "Grande" };
  const tallas = g => (g.tamanos || ["Chico", "Grande"]).map(t => ABREV[t] || t);
  function nombreLinea(l) {
    if (l.bowl) return "Bowl";
    const p = U.PRODUCTOS[l.id];
    return etiqueta(p) + (Array.isArray(p.precio) ? ` (${tallas(U.GRUPOS[p.grupo])[l.talla || 0]})` : "");
  }

  /* Pasos del bowl, leídos del menú: "Elige tus toppings" · nota "80 g · 3" · opciones en desc */
  function pasosBowl(g) {
    return g.productos.map(p => {
      const t = p.nombre.replace(/^elige\s+(tu|tus)\s+/i, "");
      return {
        titulo: t.charAt(0).toUpperCase() + t.slice(1),
        max: Number(((p.nota || "").match(/·\s*(\d+)/) || [])[1]) || 1,
        opciones: (p.desc || "").split(/,\s*/).filter(Boolean).map(o => o.charAt(0).toUpperCase() + o.slice(1))
      };
    });
  }

  function unitario(l) {
    if (l.bowl) return U.GRUPOS[l.bowl].precio;
    const p = U.PRODUCTOS[l.id];
    let v = Array.isArray(p.precio) ? p.precio[l.talla || 0] : p.precio;
    if (v == null) return null;
    if (l.paquete && PAQ) v += PAQ.precio;
    return v;
  }
  function detalles(l) {
    const d = [];
    if (l.paquete && PAQ) d.push(`En paquete (+${dinero(PAQ.precio)}): ${PAQ.incluye}`);
    if (l.bowl) pasosBowl(U.GRUPOS[l.bowl]).forEach((s, i) => {
      const elegidos = (l.picks && l.picks[i]) || [];
      if (elegidos.length) d.push(`${s.titulo}: ${elegidos.join(", ")}`);
    });
    if (l.nota && l.nota.trim()) d.push(`Nota: ${l.nota.trim()}`);
    return d;
  }
  const firma = l => JSON.stringify([l.id, l.bowl, l.talla || 0, !!l.paquete, l.picks || {}, (l.nota || "").trim()]);

  function totales() {
    let total = 0, sinPrecio = 0, piezas = 0;
    st.lineas.forEach(l => {
      const u = unitario(l);
      piezas += l.n;
      if (u == null) sinPrecio += l.n; else total += u * l.n;
    });
    return { total, sinPrecio, piezas };
  }

  /* ---------- El mensaje de WhatsApp ---------- */
  function mensaje() {
    const { total, sinPrecio } = totales();
    const L = ["¡Buenas! Quisiera *para llevar*:", ""];
    st.lineas.forEach(l => {
      const u = unitario(l);
      L.push(`• ${l.n} × ${nombreLinea(l)} — ${u != null ? dinero(u * l.n) : "precio por confirmar"}`);
      detalles(l).forEach(x => L.push(`   ${x}`));
    });
    L.push("", `*Total: ${dinero(total)}*${sinPrecio ? ` (más ${sinPrecio === 1 ? "1 producto" : `${sinPrecio} productos`} por confirmar)` : ""}`);
    if (st.nombre.trim()) L.push(`A nombre de: ${st.nombre.trim()}`);
    if (st.cuando === "hora") { if (st.hora) L.push(`Paso por él a las ${aHora(aMin(st.hora))}`); }
    else L.push(`Paso por él ${CUANDO[st.cuando] || CUANDO.ya}`);
    L.push("", "¡Gracias!");
    return L.join("\n");
  }
  const CUANDO = { ya: "lo antes posible", 15: "en unos 15 min", 30: "en unos 30 min", 60: "en 1 hora" };
  const urlWhatsApp = () => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(mensaje())}`;

  /* ---------- Avisos cortos ---------- */
  let toastT;
  function toast(txt) {
    const t = $("#toast");
    t.textContent = txt; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- Modo "para llevar" ---------- */
  const barra = $("#barraPedido");
  function activar(on = true, avisar = false) {
    st.activo = !!on; guardar();
    document.body.classList.toggle("llevar", st.activo);
    pintar();
    if (st.activo && avisar) toast("Toca Agregar en lo que quieras llevar");
  }
  $("#btnLlevar").addEventListener("click", () => activar(true, true));

  /* ---------- Hoja "Agregar" (producto o bowl) ---------- */
  const hojaAg = $("#agregar"), form = $("#agForm"), cuerpo = $("#agCuerpo");
  let borrador = null, editando = null;

  function abrirAgregar(linea, clave) {
    borrador = JSON.parse(JSON.stringify(linea));
    borrador.picks = borrador.picks || {};
    editando = clave || null;
    const p = borrador.id ? U.PRODUCTOS[borrador.id] : null;
    const g = borrador.bowl ? U.GRUPOS[borrador.bowl] : U.GRUPOS[p.grupo];
    $("#agTitulo").textContent = borrador.bowl ? "Arma tu bowl" : etiqueta(p);
    let h = "";
    if (p && p.desc) h += `<p class="ag-desc">${esc(p.desc)}</p>`;
    if (borrador.bowl) h += `<p class="ag-desc">Elige tus ingredientes. Si quieres más, los extras del bowl se agregan aparte.</p>`;
    if (p && Array.isArray(p.precio)) {
      const t = tallas(g);
      h += `<fieldset class="ag-bloque"><legend>Tamaño</legend><div class="chips">${p.precio.map((v, i) =>
        `<label class="chip"><input type="radio" name="talla" value="${i}"${(borrador.talla || 0) === i ? " checked" : ""}><span>${esc(t[i])} · ${dinero(v)}</span></label>`).join("")}</div></fieldset>`;
    }
    if (borrador.bowl) pasosBowl(g).forEach((s, i) => {
      const tipo = s.max === 1 ? "radio" : "checkbox";
      h += `<fieldset class="ag-bloque" data-paso="${i}" data-max="${s.max}"><legend>${esc(s.titulo)} <i>elige ${s.max}</i></legend><div class="chips">${s.opciones.map(o =>
        `<label class="chip"><input type="${tipo}" name="paso${i}" value="${esc(o)}"${(borrador.picks[i] || []).includes(o) ? " checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div></fieldset>`;
    });
    if (p && PAQ && PAQ.grupos.includes(p.grupo)) {
      h += `<label class="ag-paq"><input type="checkbox" id="agPaq"${borrador.paquete ? " checked" : ""}><span class="sw" aria-hidden="true"></span>
        <span><b>En paquete · +${dinero(PAQ.precio)}</b><small>Incluye ${esc(PAQ.incluye)}</small></span></label>`;
    }
    if (p && p.precio == null) h += `<p class="ag-sp">Este producto no tiene precio en el menú: el local te lo confirma.</p>`;
    h += `<label class="campo"><span>Indicaciones <i>(opcional)</i></span>
      <textarea id="agNota" rows="2" maxlength="160" placeholder="Ej.: sabor, salsa, tipo de leche…">${esc(borrador.nota || "")}</textarea></label>`;
    cuerpo.innerHTML = h;
    cuerpo.scrollTop = 0;
    $("#agQuitar").hidden = !editando;
    limitarPasos();
    pintarAgregar();
    hojaAg.showModal();
  }
  function leerFormulario() {
    const t = form.querySelector('input[name="talla"]:checked');
    if (t) borrador.talla = Number(t.value);
    const paq = $("#agPaq");
    borrador.paquete = !!(paq && paq.checked);
    borrador.picks = {};
    $$("[data-paso]", form).forEach(fs => {
      borrador.picks[fs.dataset.paso] = $$("input:checked", fs).map(i => i.value);
    });
    const nota = $("#agNota");
    borrador.nota = nota ? nota.value.trim() : "";
  }
  // en los pasos con "elige 3" se desactivan las demás opciones al llegar al máximo
  function limitarPasos() {
    $$("[data-paso]", form).forEach(fs => {
      const max = Number(fs.dataset.max);
      if (max === 1) return;
      const lleno = $$("input:checked", fs).length >= max;
      $$("input", fs).forEach(i => { i.disabled = lleno && !i.checked; });
    });
  }
  function pintarAgregar() {
    $("#agN").textContent = borrador.n;
    $("#agMenos").disabled = borrador.n <= 1;
    const u = unitario(borrador);
    const verbo = editando ? "Guardar" : "Agregar";
    $("#agOk").textContent = u != null ? `${verbo} · ${dinero(u * borrador.n)}` : verbo;
  }
  form.addEventListener("change", () => { leerFormulario(); limitarPasos(); pintarAgregar(); });
  $("#agMenos").addEventListener("click", () => { if (borrador.n > 1) { borrador.n--; pintarAgregar(); } });
  $("#agMas").addEventListener("click", () => { if (borrador.n < 50) { borrador.n++; pintarAgregar(); } });
  form.addEventListener("submit", ev => ev.preventDefault());
  $("#agOk").addEventListener("click", () => {
    leerFormulario();
    if (editando) {
      const i = st.lineas.findIndex(l => l.k === editando);
      if (i >= 0) st.lineas[i] = { ...borrador, k: editando };
      toast("Pedido actualizado");
    } else {
      const igual = st.lineas.find(l => firma(l) === firma(borrador));
      if (igual) igual.n = Math.min(50, igual.n + borrador.n);
      else st.lineas.push({ ...borrador, k: nuevaClave() });
      toast(`Agregado: ${nombreLinea(borrador)}`);
    }
    if (!st.activo) activar(true);
    guardar(); pintar();
    hojaAg.close();
  });
  $("#agQuitar").addEventListener("click", () => {
    st.lineas = st.lineas.filter(l => l.k !== editando);
    guardar(); pintar(); hojaAg.close();
    toast("Quitado del pedido");
  });

  /* ---------- Agregar / − n + en cada platillo ---------- */
  // la línea "sencilla" de un producto y tamaño (sin paquete ni indicaciones) es la que mueven los botones − +
  const sencilla = (id, t) => st.lineas.find(l => l.id === id && (l.talla || 0) === t && !l.paquete && !(l.nota || "").trim());
  const usaHoja = p => !!(PAQ && PAQ.grupos.includes(p.grupo)); // desayunos: se pregunta si va en paquete
  function cambiar(id, t, d) {
    let l = sencilla(id, t);
    if (!l && d > 0) { l = { id, n: 0, talla: t, k: nuevaClave() }; st.lineas.push(l); }
    if (!l) return;
    l.n = Math.max(0, Math.min(50, l.n + d));
    if (!l.n) st.lineas = st.lineas.filter(x => x !== l);
    if (d > 0 && l.n === 1) toast(`Agregado: ${nombreLinea(l)}`);
    guardar(); pintar();
  }
  const MAS = '<svg aria-hidden="true"><use href="#i-plus"/></svg>';
  function controles(p) {
    const id = esc(p._id);
    if (usaHoja(p)) {
      const n = st.lineas.filter(l => l.id === p._id).reduce((a, l) => a + l.n, 0);
      return `${n ? `<span class="pd-ya">${n} en tu pedido</span>` : ""}<button class="pd-add" type="button" data-add="${id}" aria-label="Agregar ${esc(p.nombre)}">${MAS}Agregar</button>`;
    }
    const g = U.GRUPOS[p.grupo];
    const vars = Array.isArray(p.precio) ? p.precio.map((_, i) => ({ t: i, etq: tallas(g)[i] })) : [{ t: 0, etq: "" }];
    return vars.map(({ t, etq }) => {
      const l = sencilla(p._id, t);
      const quien = esc(`${p.nombre}${etq ? ` ${etq.toLowerCase()}` : ""}`);
      if (!l) return `<button class="pd-add" type="button" data-inc="${id}" data-t="${t}" aria-label="Agregar ${quien}">${MAS}${etq ? esc(etq) : "Agregar"}</button>`;
      return `<div class="pd-step" role="group" aria-label="${quien} en tu pedido">${etq ? `<span>${esc(etq)}</span>` : ""}<button type="button" data-dec="${id}" data-t="${t}" aria-label="${l.n === 1 ? "Quitar" : "Uno menos"}">−</button><output>${l.n}</output><button type="button" data-inc="${id}" data-t="${t}" aria-label="Uno más">+</button></div>`;
    }).join("");
  }
  function pintarControles() {
    // si el botón tocado se vuelve a dibujar, el foco regresa a su equivalente
    const a = document.activeElement, caja = a && a.closest && a.closest(".it-pedir");
    const foco = caja && { pid: caja.dataset.pid, t: a.dataset.t, inc: "inc" in a.dataset, dec: "dec" in a.dataset, add: "add" in a.dataset };
    $$(".it-pedir").forEach(c => { const p = U.PRODUCTOS[c.dataset.pid]; if (p) c.innerHTML = controles(p); });
    if (!foco) return;
    const c = $(`.it-pedir[data-pid="${CSS.escape(foco.pid)}"]`); if (!c) return;
    const t = foco.t != null ? `[data-t="${foco.t}"]` : "";
    const b = (foco.dec && $(`[data-dec]${t}`, c)) || (foco.add && $("[data-add]", c)) || $(`[data-inc]${t}`, c);
    if (b) b.focus({ preventScroll: true });
  }

  document.addEventListener("click", ev => {
    const s = ev.target.closest(".it-pedir [data-inc], .it-pedir [data-dec]");
    if (s) { cambiar(s.dataset.inc || s.dataset.dec, Number(s.dataset.t) || 0, s.dataset.inc ? 1 : -1); return; }
    const b = ev.target.closest("[data-add], [data-bowl]");
    if (!b) return;
    if (b.dataset.bowl) abrirAgregar({ bowl: b.dataset.bowl, n: 1, picks: {} });
    else abrirAgregar({ id: b.dataset.add, n: 1, talla: 0 });
  });

  /* ---------- Hoja "Tu pedido" ---------- */
  const hojaPd = $("#pedido"), lista = $("#pdLineas"), enviar = $("#pdEnviar");
  $("#pdTel").textContent = C.telefonoVisible;
  const nombre = $("#pdNombre"), hora = $("#pdHora"), horaCampo = $("#pdHoraCampo");
  nombre.value = st.nombre || ""; hora.value = st.hora || "";
  nombre.addEventListener("input", () => { st.nombre = nombre.value; guardar(); enviar.href = urlWhatsApp(); });
  hora.addEventListener("input", () => { st.hora = hora.value; guardar(); enviar.href = urlWhatsApp(); });
  const cuando = $$('input[name="cuando"]');
  cuando.forEach(r => {
    r.checked = r.value === st.cuando;
    r.addEventListener("change", () => {
      st.cuando = r.value; horaCampo.hidden = st.cuando !== "hora"; guardar(); enviar.href = urlWhatsApp();
      if (st.cuando === "hora") hora.focus();
    });
  });
  horaCampo.hidden = st.cuando !== "hora";

  function pintar() {
    const { total, sinPrecio, piezas } = totales();
    const vacio = !st.lineas.length;
    // barra inferior: fuera del modo "para llevar" es el botón para entrar
    const cta = !st.activo && vacio;
    barra.classList.toggle("cta", cta);
    barra.classList.toggle("vacia", st.activo && vacio);
    $("#bpN").textContent = piezas;
    $("#bpTxt").textContent = cta ? "Pedir para llevar" : vacio ? "Toca Agregar en lo que quieras" : "Ver mi pedido";
    $("#bpTotal").textContent = cta ? "por WhatsApp" : vacio ? "" : dinero(total) + (sinPrecio ? "+" : "");
    pintarControles();
    // hoja del pedido
    lista.innerHTML = st.lineas.map(l => {
      const u = unitario(l);
      const det = detalles(l);
      return `<li class="pd-linea">
        <button class="pd-info" type="button" data-editar="${l.k}">
          <span class="pd-nombre">${esc(nombreLinea(l))}</span>
          ${det.map(d => `<span class="pd-det">${esc(d)}</span>`).join("")}
          <span class="pd-editar">Cambiar</span>
        </button>
        <div class="pd-der">
          <span class="pd-precio">${u != null ? dinero(u * l.n) : "Por confirmar"}</span>
          <div class="stepper sm" role="group" aria-label="Cantidad de ${esc(nombreLinea(l))}">
            <button type="button" data-menos="${l.k}" aria-label="${l.n === 1 ? "Quitar" : "Uno menos"}">${l.n === 1 ? "×" : "−"}</button>
            <output>${l.n}</output>
            <button type="button" data-mas="${l.k}" aria-label="Uno más">+</button>
          </div>
        </div>
      </li>`;
    }).join("");
    $("#pdVacio").hidden = !vacio;
    $("#pdResumen").hidden = vacio;
    $("#pdTotal").textContent = dinero(total);
    const sp = $("#pdSp");
    sp.hidden = !sinPrecio;
    sp.textContent = sinPrecio ? `Más ${sinPrecio === 1 ? "1 producto" : `${sinPrecio} productos`} sin precio en el menú.` : "";
    enviar.setAttribute("aria-disabled", String(vacio));
    enviar.href = vacio ? "#" : urlWhatsApp();
  }

  lista.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    const k = b.dataset.menos || b.dataset.mas || b.dataset.editar;
    const l = st.lineas.find(x => x.k === k); if (!l) return;
    if (b.dataset.editar) { abrirAgregar(l, k); return; }
    if (b.dataset.mas) l.n = Math.min(50, l.n + 1);
    else if (--l.n <= 0) st.lineas = st.lineas.filter(x => x !== l);
    guardar(); pintar();
  });

  function abrirPedido() {
    const e = U.estadoHoy();
    const est = $("#pdEstado");
    est.textContent = e.texto; est.className = `pd-estado ${e.tipo}`;
    pintar();
    hojaPd.showModal();
  }
  $("#bpVer").addEventListener("click", () => {
    if (!st.activo) { activar(true, !st.lineas.length); if (!st.lineas.length) return; }
    abrirPedido();
  });

  $("#pdVaciar").addEventListener("click", () => {
    if (!st.lineas.length) return;
    st.lineas = []; guardar(); pintar(); toast("Pedido vacío");
  });
  $("#pdSalir").addEventListener("click", () => { hojaPd.close(); activar(false); });

  /* En la versión de prueba se muestra el mensaje antes de abrir WhatsApp,
     para que nadie mande por accidente un pedido de prueba al local. */
  const hojaPr = $("#prueba");
  enviar.addEventListener("click", ev => {
    if (!st.lineas.length) { ev.preventDefault(); return; }
    if (!C.MODO_DEMO) return;
    ev.preventDefault();
    $("#prMsg").innerHTML = esc(mensaje()).replace(/\*([^*\n]+)\*/g, "<b>$1</b>");
    $("#prEnviar").href = urlWhatsApp();
    hojaPr.showModal();
  });

  /* Cerrar hojas: botón ✕ o tocar fuera */
  [hojaAg, hojaPd, hojaPr].forEach(d => {
    d.addEventListener("click", ev => {
      if (ev.target === d || ev.target.closest("[data-cerrar]")) d.close();
    });
  });

  /* ---------- Arranque ---------- */
  const pedirlo = new URLSearchParams(location.search).has("llevar");
  activar(st.activo || pedirlo, pedirlo && !st.lineas.length);
  window.NM_PEDIDO = { activar: () => activar(true, true), mensaje };
})();
