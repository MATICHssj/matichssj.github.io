# NUEZ MOSCADA · Café et boulangerie — sitio web

Sitio sencillo (página principal + menú) para **NUEZ MOSCADA Café et Boulangerie**
(Calz. de las Brujas 309, Coapa, Tlalpan, CDMX).

Es HTML, CSS y JavaScript sin compilación: se sube tal cual a cualquier hosting
estático (GitHub Pages, Netlify, Cloudflare Pages…).

> **Estado: propuesta.** Tiene una franja "Propuesta de sitio web" arriba. Ya está
> abierta para Google (sin `noindex`, con `robots.txt` y `sitemap.xml`). Ver
> [Pasar a sitio oficial](#pasar-a-sitio-oficial).

## Regla del contenido

La página solo muestra información confirmada:

| Dato | Fuente |
| --- | --- |
| Dirección, teléfono, Plus Code, calificación 4.5 y 128 reseñas, horario del sábado y apertura del domingo | Google Maps |
| Menú completo con precios (bebidas, desayunos, ciabattas, croissants, sándwiches, toast, wraps, ensaladas, pastas, fajitas, pizzas y bowls), "desayunos hasta las 13:30", paquete de desayuno por $60, pan gourmet en mostrador, WiFi | Fotos del menú impreso del local (nov. 2026) |
| Pumpkin Latte, Pumpkin Spice + panqué de calabaza (temporada), "para comer aquí o para llevar", fotos | Instagram @nuezmoscada_coapa |

Lo que no se sabe (horario de lunes a viernes, cierre del domingo) se muestra como
"por confirmar".

## Qué incluye

### Página principal — `index.html`

Con el mismo estilo del menú impreso. Se adapta a celular, tablet (desde 720 px) y
computadora (desde 1024 px):

| Parte | Qué tiene |
| --- | --- |
| Barra de arriba | Solo en tablet y computadora: logo, Menú, Para llevar, Horario, Cómo llegar, Instagram y WhatsApp. |
| Portada | Foto en blanco y negro, logo, nombre, si está abierto hoy y los botones **Ver el menú** (`menu/`) y **Pedir para llevar** (`menu/?llevar`). En celular los botones van debajo de la foto; en tablet y computadora, encima. |
| El menú | Una foto por sección con cuántas opciones tiene y desde cuánto cuesta (sale de `menu.js`). Cada foto abre esa sección (`menu/#sec-…`). En computadora, además, el QR para abrir el menú en el celular. |
| Para llevar | Cómo pedir en 3 pasos y botón **Empezar mi pedido**. |
| Redes y contacto | Instagram, WhatsApp, llamar y Google Maps. Facebook y TikTok aparecen solos si se ponen en `config.js` (hoy no se conocen). |
| Horario | La semana con el día de hoy resaltado. |
| Bueno saber | Los mismos recuadros del menú (desayunos hasta las 13:30, paquete de $60, WiFi…). |
| Reseñas en Google | Calificación y botones para leer y dejar reseña. |
| Cómo llegar | Dirección, Google Maps, Waze, copiar dirección y mapa. |
| En su Instagram | Visor oficial del perfil (se actualiza solo) y botón para seguirlos. |
| Pie | Enlaces, botón para compartir la página y créditos. |
| Botones rápidos | Solo en celular: al bajar aparece abajo una barra con Menú, Para llevar, Llamar y Llegar. |

### Página del menú (la del QR) — `menu/`

Página aparte, pensada para abrirse en el celular al escanear el QR de la mesa.
En computadora cada sección se ve en dos columnas, como una carta, y en "para llevar"
el botón **Agregar** queda a la derecha de cada platillo.
Tiene el estilo del menú impreso del local: papel kraft, letra de máquina de escribir (Courier Prime),
etiquetas negras y una foto en blanco y negro al inicio de cada sección.

- Botón **"Página web"** arriba que lleva a la página principal.
- Categorías arriba que siguen el scroll, buscador, precios por tamaño (CH / GDE),
  hojita en lo vegetariano y "Ver foto" en lo que sale en su Instagram.
- Muestra si está abierto según el horario.
- Enlaces directos: `menu/#sec-pizzas` (sección), `menu/#prod-latte-matcha` (producto).

### Pedido para llevar por WhatsApp — `js/pedido.js`

- Abajo del menú siempre está el botón **"Pedir para llevar"**. Al tocarlo (o al entrar con
  `menu/?llevar`), cada platillo muestra **Agregar**; al tocarlo se vuelve **− 1 +** para
  cambiar la cantidad. Las bebidas con tamaño tienen un botón por tamaño (Chico / Grande).
- Los desayunos abren una hojita para elegir si van **en paquete (+$60)**, la cantidad y
  indicaciones. El bowl se arma con sus 6 pasos.
- La barra de abajo muestra cuántas cosas lleva y el **total**. En "Ver mi pedido" se puede
  cambiar o quitar, poner el nombre y cuándo pasa (lo antes posible, 15 min, 30 min, 1 hora o
  una hora exacta). **"Mandar pedido por WhatsApp"** abre WhatsApp con el mensaje ya escrito
  para el número de `config.js` (`whatsapp`):

  ```
  ¡Buenas! Quisiera *para llevar*:

  • 2 × Espresso — $70
  • 1 × Jugo · Naranja (Grande) — $60

  *Total: $130*
  A nombre de: Ana
  Paso por él en unos 15 min

  ¡Gracias!
  ```
- El pedido se guarda en el celular del cliente, así no se pierde si cierra la página.
- **Mientras `MODO_DEMO` sea `true`**, antes de abrir WhatsApp se muestra "Así llega tu pedido"
  con el mensaje y un aviso, para que nadie mande por accidente un pedido de prueba al local.
  Con `MODO_DEMO: false`, WhatsApp se abre directo.

### QR

- `img/qr-menu.svg` apunta a **https://matichssj.github.io/menu/** (la página está en **https://matichssj.github.io/**).
- Si el sitio se publica en otra dirección (otro repositorio o un dominio propio), hay que
  hacer un QR nuevo que apunte a `<dirección del sitio>/menu/` y reemplazar ese archivo y la
  tarjeta impresa.

Modo claro y oscuro automático, pensado primero para celular, y respeta la opción
"reducir movimiento".

## Archivos

```
index.html          la página principal
menu/index.html     la página del menú (la que abre el QR)
creditos.html       créditos (Instagram y fotos de uso libre)
robots.txt          bloquea buscadores mientras sea propuesta
css/styles.css      estilos de la página principal (colores al inicio, en :root)
css/menu.css        estilos de la página del menú
js/config.js        ← DATOS DEL NEGOCIO: teléfono, horario, reseñas, redes
js/menu.js          ← EL MENÚ: productos, precios y publicaciones de Instagram
js/comun.js         horario e índice del menú, compartido por las dos páginas
js/app.js           funcionamiento de la página principal
js/menu-page.js     funcionamiento de la página del menú
js/pedido.js        pedido para llevar por WhatsApp (página del menú)
img/og.jpg          imagen que aparece al compartir el enlace
img/qr-menu.svg     el QR que abre el menú
img/menu/           fotos en blanco y negro (portada.webp, que usan las dos páginas, y una por sección)
herramientas/       hacer_vista.js: arma vista-previa.html (un solo archivo, sin servidor)
```

## Cambios comunes

### Menú y precios — `js/menu.js`

El menú está dividido en `secciones` (las pestañas) y cada sección en `grupos`:

```js
{ id: "calientes", nombre: "Bebidas calientes", productos: [
  { nombre: "Café latte", precio: 65 },
  { nombre: "Vienés", desc: "Espresso con crema batida y canela", precio: 60 },
  { nombre: "Vainilla latte", precio: 69, ig: "De99VUABsMe" }
]},
{ id: "pizzas-veg", nombre: "Pizzas vegetarianas", tamanos: ["CH", "GDE"], productos: [
  { nombre: "Margarita", desc: "Jitomate, queso mozzarella, hierbas finas", precio: [130, 195], veg: true }
]}
```

- `precio`: número en pesos, o `[chico, grande]` si el grupo tiene `tamanos`.
- `desc` (opcional): ingredientes.
- `veg: true`: muestra la hojita de vegetariano.
- `ig` (opcional): código de una publicación (`instagram.com/p/CODIGO/`). Agrega el botón "Ver foto".
- `nota` (opcional): etiqueta corta, por ejemplo "Otoño" o "2 piezas".
- `avisos` (al inicio del archivo): los datos cortos que salen arriba del menú.
  `destacado: true` lo pone en el recuadro negro de arriba (hoy: el paquete de $60).
- `foto` (en una sección): nombre de la foto de fondo, `img/menu/<foto>.webp`. Sin `foto`, el
  título de la sección va sobre el papel, sin imagen.
- `pedido` (al inicio del archivo): cómo se nombra cada grupo en el mensaje de WhatsApp
  (`prefijos`, p. ej. "Chilaquiles · Con pollo") y en qué grupos se ofrece el paquete de $60.
- Las dos páginas leen este mismo archivo: se cambia una vez y se actualizan ambas.

### Fotos del menú — `img/menu/`

Hoy son fotos ilustrativas de dominio público (CC0), en el mismo estilo que el menú impreso
(créditos en `creditos.html`). Lo ideal es cambiarlas por fotos propias del local:

1. Tomar la foto en horizontal y pasarla a blanco y negro (cualquier editor del celular sirve).
2. Guardarla como `.webp` de unos 900 px de ancho, con el mismo nombre (`pizzas.webp`, `bebidas.webp`…).
   `portada.webp` es la foto grande de arriba (unos 1100 px).
3. Reemplazar el archivo en `img/menu/` y quitar su crédito de `creditos.html`.

### Horario, reseñas y redes — `js/config.js`

```js
horario: {
  0: { abre: "08:30", cierra: "15:00" },  // domingo
  1: { abre: "08:00", cierra: "21:00" },  // lunes
  ...
}
calificacionGoogle: 4.5,
resenasGoogle: 128,
```

`null` = por confirmar · `{ descanso: true }` = cerrado ese día.

Redes: `instagram` ya está. Si el local tiene Facebook o TikTok, poner el enlace en
`facebook` / `tiktok` y aparecen solos en "Redes y contacto".

### Probar otra hora

- `?hora=sabado-20:45` muestra la página como si fuera ese día y hora.

## Google (SEO)

- Cada página tiene título y descripción pensados para búsquedas como
  "nuez moscada coapa" o "nuez moscada café tlalpan", su dirección canónica e ícono.
- `herramientas/seo.js` escribe los datos estructurados de schema.org (el local como
  cafetería y panadería, con dirección, teléfono, Instagram, Google Maps y el menú
  completo con precios) y genera `sitemap.xml`. Hay que correrlo de nuevo cuando
  cambie el menú o algún dato de `config.js`:

  ```bash
  node herramientas/seo.js
  ```

- El horario no se publica en esos datos hasta que estén confirmados todos los días
  (si no, Google daría el local por cerrado esos días).
- La franja "Propuesta de sitio web" tiene `data-nosnippet` para que Google no la use
  en el resultado.
- Para que Google la encuentre antes: en [Search Console](https://search.google.com/search-console)
  agregar la propiedad (prefijo de URL), verificarla con la etiqueta HTML
  (`<meta name="google-site-verification" …>` en el `<head>` de `index.html`), enviar
  `sitemap.xml` y pedir la indexación de `/` y `/menu/` en "Inspección de URLs".

## Dominio propio

GitHub Pages sirve el sitio con un dominio propio (por ejemplo `nuezmoscadacoapa.com`) sin
cambiar de repositorio; `matichssj.github.io` redirige solo al dominio nuevo.

1. Comprar el dominio (Cloudflare, Namecheap, GoDaddy, Akky para `.mx`…).
2. En el DNS del dominio:

   | Tipo | Nombre | Valor |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | matichssj.github.io |

   En Cloudflare, esos registros en "Solo DNS" (nube gris).
3. En el repositorio: archivo `CNAME` con el dominio (una línea, sin `https://`), y en
   `js/config.js` → `sitio: "https://<dominio>/"`. Luego `node herramientas/seo.js`
   (actualiza canonical, og, datos para Google, `sitemap.xml` y `robots.txt`) y volver a
   hacer el QR y la tarjeta.
4. Settings → Pages → marcar **Enforce HTTPS** cuando GitHub termine el certificado.
5. Search Console: agregar el dominio nuevo como propiedad y enviar `sitemap.xml`.

## Pasar a sitio oficial

1. `js/config.js` → `MODO_DEMO: false` (quita la franja de propuesta y el aviso antes de WhatsApp).
2. Confirmar el número de WhatsApp del local (`whatsapp` en `js/config.js`) y que quieren
   recibir ahí los pedidos para llevar. El 55 1717 3272 de Google Maps no tiene WhatsApp:
   se queda como número para llamar.
3. Agregar la URL del sitio en Google Maps (Perfil de Negocio → Sitio web) y en la
   biografía de Instagram.
4. Si el dominio lo compró otra persona, pasarlo a nombre del local.

## Vista previa sin publicar

`vista-previa.html` es un solo archivo con la página, el menú y los créditos incrustados: se
abre directo en el navegador o el celular, sin servidor. No se sube al sitio (está en `.gitignore`).
Para rehacerla después de cambiar algo (desde la carpeta del sitio): `node herramientas/hacer_vista.js . vista-previa.html`.
