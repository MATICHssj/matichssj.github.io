/* =========================================================
   NUEZ MOSCADA — datos para Google (SEO)
   Escribe los datos estructurados (schema.org, JSON-LD) en
   index.html y menu/index.html, pone la dirección del sitio
   (config.sitio) en canonical y og:url/og:image, y genera
   sitemap.xml. Todo sale de js/config.js y js/menu.js, así
   que hay que volver a correrlo cuando cambie el menú, la
   dirección o algún dato:

     node herramientas/seo.js
   ========================================================= */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITIO = path.join(__dirname, '..');
const hoy = new Date().toISOString().slice(0, 10);

// carga config.js y menu.js como lo haría el navegador
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['js/config.js', 'js/menu.js']) vm.runInContext(fs.readFileSync(path.join(SITIO, f), 'utf8'), ctx);
const C = ctx.window.NM_CONFIG, M = ctx.window.NM_MENU;
const URL_SITIO = C.sitio.replace(/\/?$/, '/');

/* ---------- Rango de precios (sin contar los extras) ---------- */
const precios = [];
M.secciones.forEach(s => s.grupos.forEach(g => {
  if (/^extras/.test(g.id)) return;
  if (g.pasos) { if (typeof g.precio === 'number') precios.push(g.precio); return; }
  g.productos.forEach(p => [].concat(p.precio).forEach(v => typeof v === 'number' && precios.push(v)));
}));
const rango = `$${Math.min(...precios)} – $${Math.max(...precios)} MXN`;

/* ---------- El local ---------- */
const local = {
  '@type': ['CafeOrCoffeeShop', 'Bakery'],
  '@id': `${URL_SITIO}#local`,
  name: `${C.nombre} ${C.subtitulo.replace(/^c/, 'C').replace(' b', ' B')}`,
  alternateName: [C.nombre, 'Nuez Moscada Coapa', 'Nuez Moscada Café et Boulangerie'],
  description: `Café y boulangerie en Coapa, Tlalpan (CDMX): café, desayunos, pan, ciabattas, croissants, sándwiches, wraps, pastas, pizzas y bowls. Pedidos para llevar por WhatsApp.`,
  url: URL_SITIO,
  image: `${URL_SITIO}img/og.jpg`,
  logo: `${URL_SITIO}img/icon-512.png`,
  telephone: C.telefonoLink,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Calz. de las Brujas 309, Rinconada de las Hadas, Coapa',
    addressLocality: 'Tlalpan',
    addressRegion: 'Ciudad de México',
    postalCode: '14390',
    addressCountry: 'MX'
  },
  geo: { '@type': 'GeoCoordinates', latitude: C.lat, longitude: C.lon },
  hasMap: C.mapsUrl,
  sameAs: [C.instagram, C.mapsUrl, C.facebook, C.tiktok].filter(Boolean),
  servesCuisine: ['Café', 'Desayunos', 'Panadería', 'Sándwiches', 'Pizzas', 'Bowls'],
  priceRange: rango,
  hasMenu: `${URL_SITIO}menu/`
};
// El horario solo se publica cuando estén confirmados todos los días (si no, Google lo daría por cerrado)
const dias = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
if ([0, 1, 2, 3, 4, 5, 6].every(d => C.horario[d] && (C.horario[d].descanso || (C.horario[d].abre && C.horario[d].cierra)))) {
  local.openingHoursSpecification = [0, 1, 2, 3, 4, 5, 6].filter(d => !C.horario[d].descanso).map(d => ({
    '@type': 'OpeningHoursSpecification', dayOfWeek: dias[d], opens: C.horario[d].abre, closes: C.horario[d].cierra
  }));
}

const sitioWeb = {
  '@type': 'WebSite',
  '@id': `${URL_SITIO}#sitio`,
  name: C.nombre,
  alternateName: ['Nuez Moscada Coapa', `${C.nombre} ${C.subtitulo}`],
  url: URL_SITIO,
  inLanguage: 'es-MX',
  publisher: { '@id': `${URL_SITIO}#local` }
};

/* ---------- El menú completo ---------- */
const oferta = (precio, nombre) => ({ '@type': 'Offer', ...(nombre ? { name: nombre } : {}), price: String(precio), priceCurrency: 'MXN' });
const menu = {
  '@type': 'Menu',
  '@id': `${URL_SITIO}menu/#menu`,
  name: `Menú de ${C.nombre}`,
  url: `${URL_SITIO}menu/`,
  inLanguage: 'es-MX',
  hasMenuSection: M.secciones.map(s => ({
    '@type': 'MenuSection',
    name: s.nombre,
    ...(s.nota ? { description: s.nota } : {}),
    hasMenuSection: s.grupos.map(g => ({
      '@type': 'MenuSection',
      name: g.nombre,
      hasMenuItem: g.pasos
        ? [{
            '@type': 'MenuItem', name: g.nombre.replace(/\s*·.*$/, ''),
            description: g.productos.map(p => `${p.nombre}: ${p.desc || ''}`.trim()).join(' · '),
            ...(typeof g.precio === 'number' ? { offers: oferta(g.precio) } : {})
          }]
        : g.productos.map(p => ({
            '@type': 'MenuItem',
            name: p.nombre,
            ...(p.desc ? { description: p.desc } : {}),
            ...(p.veg ? { suitableForDiet: 'https://schema.org/VegetarianDiet' } : {}),
            ...(p.precio == null ? {} : Array.isArray(p.precio)
              ? { offers: p.precio.map((v, i) => oferta(v, (g.tamanos || ['Chico', 'Grande'])[i])) }
              : { offers: oferta(p.precio) })
          }))
    }))
  }))
};

/* ---------- Escribir en las páginas ---------- */
const bloque = datos => `<!-- SEO:inicio (lo escribe herramientas/seo.js; no editar a mano) -->
  <script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': datos }, null, 1)}
  </script>
  <!-- SEO:fin -->`;
function poner(archivo, datos) {
  const p = path.join(SITIO, archivo);
  let html = fs.readFileSync(p, 'utf8');
  const re = /<!-- SEO:inicio[\s\S]*?<!-- SEO:fin -->/;
  html = re.test(html) ? html.replace(re, () => bloque(datos)) : html.replace('</head>', () => `  ${bloque(datos)}\n</head>`);
  // dirección del sitio en canonical, og:url y og:image
  const ruta = archivo.replace(/index\.html$/, '');
  html = html
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${URL_SITIO}${ruta}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${URL_SITIO}${ruta}`)
    .replace(/(<meta property="og:image" content=")[^"]*(img\/og\.jpg)/, `$1${URL_SITIO}$2`);
  fs.writeFileSync(p, html);
  console.log(`${archivo}: datos para Google actualizados`);
}
poner('index.html', [sitioWeb, local]);
poner('menu/index.html', [{ '@type': local['@type'], '@id': local['@id'], name: local.name, url: URL_SITIO, hasMenu: menu }]);

fs.writeFileSync(path.join(SITIO, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL_SITIO}</loc><lastmod>${hoy}</lastmod></url>
  <url><loc>${URL_SITIO}menu/</loc><lastmod>${hoy}</lastmod></url>
</urlset>
`);
// robots.txt: deja pasar a Google y le dice dónde está el sitemap
fs.writeFileSync(path.join(SITIO, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${URL_SITIO}sitemap.xml\n`);
console.log(`sitemap.xml y robots.txt: 2 páginas · precios ${rango}`);
