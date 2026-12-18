/* =========================================================
   CONFIGURACIÓN DEL SITIO — NUEZ MOSCADA Café et Boulangerie
   Solo datos confirmados (Google Maps e Instagram del local).
   ========================================================= */
window.NM_CONFIG = {
  /* true  = propuesta: se ve la franja "Propuesta de sitio web".
     false = sitio oficial. Al pasar a false, quitar también
     <meta name="robots" content="noindex"> de index.html y "Disallow: /" de robots.txt. */
  MODO_DEMO: true,

  /* Dirección del sitio (con / al final). Si cambia, correr
     "node herramientas/seo.js" y volver a hacer el QR. */
  sitio: "https://matichssj.github.io/",

  nombre: "NUEZ MOSCADA",
  subtitulo: "Café et boulangerie",

  /* Contacto (Google Maps). WhatsApp: 52 + 10 dígitos, solo números */
  whatsapp: "525517173272",
  telefonoVisible: "55 1717 3272",
  telefonoLink: "+525517173272",
  instagram: "https://www.instagram.com/nuezmoscada_coapa/",
  instagramUsuario: "@nuezmoscada_coapa",
  /* Otras redes: poner el enlace cuando el local lo confirme (null = no se muestra) */
  facebook: null,   // ej. "https://www.facebook.com/…"
  tiktok: null,     // ej. "https://www.tiktok.com/@…"

  /* Ubicación (Google Maps) */
  direccion: "Calz. de las Brujas 309, Coapa, Rinconada de las Hadas, Tlalpan, 14390 CDMX",
  plusCode: "7VXH+3P",
  lat: 19.2976396,
  lon: -99.1206425,
  placeId: "ChIJMeSv9FcBzoURfX2DK6fR5_c",
  mapsUrl: "https://www.google.com/maps/place/NUEZ+MOSCADA+Caf%C3%A9+et+Boulangerie/@19.2976396,-99.1206425,17z/data=!4m6!3m5!1s0x85ce0157f4afe431:0xf7e7d1a72b837d7d!8m2!3d19.2976396!4d-99.1206425!16s%2Fg%2F11wx0006b4",
  mapsEmbed: "https://www.google.com/maps?q=NUEZ+MOSCADA+Caf%C3%A9+et+Boulangerie,+Calz+de+las+Brujas+309,+Coapa,+Tlalpan,+CDMX&z=17&output=embed",
  zonaHoraria: "America/Mexico_City",

  /* Reseñas en Google (actualizar de vez en cuando) */
  calificacionGoogle: 4.5,
  resenasGoogle: 128,

  /* Horario por día (0 = domingo … 6 = sábado). Formato "HH:MM".
     null = por confirmar · { descanso: true } = cerrado ese día. */
  horario: {
    0: { abre: "08:30", cierra: null },   // domingo — abre 8:30 (Maps); cierre por confirmar
    1: null,                              // lunes — por confirmar
    2: null,                              // martes — por confirmar
    3: null,                              // miércoles — por confirmar
    4: null,                              // jueves — por confirmar
    5: null,                              // viernes — por confirmar
    6: { abre: "08:30", cierra: "21:00" } // sábado — Google Maps
  }
};
