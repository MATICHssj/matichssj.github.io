# NUEZ MOSCADA · Café et boulangerie — sitio web

Sitio de una sola página para **NUEZ MOSCADA Café et Boulangerie**
(Calz. de las Brujas 309, Coapa, Tlalpan, CDMX).

Es HTML, CSS y JavaScript sin compilación: se sube tal cual a cualquier hosting
estático (GitHub Pages, Netlify, Cloudflare Pages…).

> **Estado: propuesta.** Tiene una franja "Propuesta de sitio web" arriba y no
> aparece en Google. Ver [Pasar a sitio oficial](#pasar-a-sitio-oficial).

## Regla del contenido

La página solo muestra información confirmada:

| Dato | Fuente |
| --- | --- |
| Dirección, teléfono, Plus Code, calificación 4.5 y 128 reseñas, horario del sábado y apertura del domingo | Google Maps |
| Menú completo con precios (bebidas, desayunos, ciabattas, croissants, sándwiches, toast, wraps, ensaladas, pastas, fajitas, pizzas y bowls), "desayunos hasta las 13:30", paquete de desayuno por $60, pan gourmet en mostrador, WiFi | Fotos del menú impreso del local (nov. 2026) |
| Pizarrón de bebidas, barra, vitrina con croissants y pasteles (para el 3D) | Foto del local en Google Maps |
| Pumpkin Latte, Pumpkin Spice + panqué de calabaza (temporada), "para comer aquí o para llevar", fotos | Instagram @nuezmoscada_coapa |

Lo que no se sabe (horario de lunes a viernes, cierre del domingo) se muestra como
"por confirmar".

## Qué incluye

| Sección | Qué hace |
| --- | --- |
| Recorrido 3D (portada) | Recreación 3D del local basada en su foto de Google Maps. Al deslizar, la cámara entra desde la banqueta hasta la barra y el pizarrón. Tocar la vitrina, un pastel, la taza o una bebida del pizarrón lleva a ese producto en el menú; tocar el letrero lleva a "Cómo llegar". De día, tarde o noche según la hora de CDMX; letrero "Abierto/Cerrado" según el horario; lluvia si está lloviendo en Coapa (Open-Meteo). |
| Menú (vista corta) | Datos útiles, las 8 secciones con cuántas opciones hay y desde cuánto, y botón al menú completo. En computadora muestra el QR para abrirlo en el celular. |
| Barra inferior (celular) | Inicio · Menú · Fotos · Reseñas · Llegar, siempre a la mano como en una app. |
| Fotos | Visor oficial del perfil de Instagram: muestra sus publicaciones recientes y se actualiza solo. |
| Reseñas | Calificación de Google y botones para leer y escribir reseñas (abren Google con el Place ID del local). |
| Visítanos | Dirección, Plus Code, Google Maps y Waze, horario con el día de hoy resaltado, WhatsApp, teléfono, Instagram y mapa. |

### Página del menú (la del QR) — `menu/`

Página aparte, ligera (sin 3D), pensada para abrirse en el celular al escanear el QR de la mesa.
Tiene el estilo del menú impreso del local: papel kraft, letra de máquina de escribir (Courier Prime),
etiquetas negras y una foto en blanco y negro al inicio de cada sección.

- Botón **"Página web"** arriba que lleva a la página principal.
- Categorías arriba que siguen el scroll, buscador, precios por tamaño (CH / GDE),
  hojita en lo vegetariano y "Ver foto" en lo que sale en su Instagram.
- Muestra si está abierto según el horario.
- Enlaces directos: `menu/#sec-pizzas` (sección), `menu/#prod-latte-matcha` (producto).

### Pedido para llevar por WhatsApp — `js/pedido.js`

- En el menú, el botón **"Pedir para llevar por WhatsApp"** muestra un **+** junto a cada producto.
  También se abre así con `menu/?llevar` (lo usa el botón de la página principal).
- Al tocar **+** se elige tamaño (CH / GDE), cantidad, "en paquete +$60" en los desayunos e
  indicaciones. El bowl se arma con sus 6 pasos (base, proteína, 3 toppings, semilla, queso, aderezo).
- La barra de abajo muestra el pedido y el total estimado. En "Ver mi pedido" se pone el nombre
  y la hora a la que pasa, y **"Enviar pedido por WhatsApp"** abre WhatsApp con el mensaje ya
  escrito para el número de `config.js` (`whatsapp`). El cliente solo lo envía.
- El pedido se guarda en el celular del cliente, así no se pierde si cierra la página.
- **Mientras `MODO_DEMO` sea `true`**, antes de abrir WhatsApp se muestra "Así llega tu pedido"
  con el mensaje y un aviso, para que nadie mande por accidente un pedido de prueba al local.
  Con `MODO_DEMO: false`, WhatsApp se abre directo.

### QR

- `img/qr-menu.svg` apunta a **https://matichssj.github.io/nuez-moscada/menu/**.
- Si el sitio se publica en otra dirección (otro repositorio o un dominio propio), hay que
  hacer un QR nuevo que apunte a `<dirección del sitio>/menu/` y reemplazar ese archivo y la
  tarjeta impresa.

Modo claro y oscuro automático, pensado primero para celular, y respeta la opción
"reducir movimiento" (en ese caso la portada es una imagen fija).

## Archivos

```
index.html          la página principal
menu/index.html     la página del menú (la que abre el QR)
creditos.html       créditos (Instagram, modelos 3D, three.js)
robots.txt          bloquea buscadores mientras sea propuesta
css/styles.css      estilos de la página principal (colores al inicio, en :root)
css/menu.css        estilos de la página del menú
js/config.js        ← DATOS DEL NEGOCIO: teléfono, horario, reseñas, redes
js/menu.js          ← EL MENÚ: productos, precios y publicaciones de Instagram
js/comun.js         horario e índice del menú, compartido por las dos páginas
js/app.js           funcionamiento de la página principal
js/menu-page.js     funcionamiento de la página del menú
js/pedido.js        pedido para llevar por WhatsApp (página del menú)
js/tour3d.js        el recorrido 3D de la portada
vendor/three/       three.js r170 (motor 3D, licencia MIT)
assets3d/           modelos .glb, texturas y fondos 360° (Poly Haven, CC0)
img/tour-poster.webp  imagen fija del recorrido (mientras carga o sin 3D)
img/og.jpg          imagen que aparece al compartir el enlace
img/qr-menu.svg     el QR que abre el menú
img/menu/           fotos en blanco y negro del menú (portada.webp y una por sección)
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
- El recorrido 3D (que abre la página del menú en ese producto) usa estos `id`: `espresso`, `americano`, `cappuccino`, `cafe-latte`,
  `latte-matcha`, el grupo `calientes`, el grupo `croissant` y el aviso `pan-mostrador`.

### Fotos del menú — `img/menu/`

Hoy son fotos ilustrativas de dominio público (CC0), en el mismo estilo que el menú impreso
(créditos en `creditos.html`). Lo ideal es cambiarlas por fotos propias del local:

1. Tomar la foto en horizontal y pasarla a blanco y negro (cualquier editor del celular sirve).
2. Guardarla como `.webp` de unos 900 px de ancho, con el mismo nombre (`pizzas.webp`, `bebidas.webp`…).
   `portada.webp` es la foto grande de arriba (unos 1100 px).
3. Reemplazar el archivo en `img/menu/` y quitar su crédito de `creditos.html`.

### Horario y reseñas — `js/config.js`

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

### Probar otra hora o clima

- `?hora=sabado-20:45` muestra la página como si fuera ese día y hora.
- `?clima=lluvia` o `?clima=sol` cambia el clima del 3D.
- `?p=0.74` fija la cámara del recorrido (0 = afuera, 1 = pizarrón).
- `?estatico` muestra la portada sin 3D.

## Pasar a sitio oficial

1. `js/config.js` → `MODO_DEMO: false`.
2. `index.html` → borrar la línea `<meta name="robots" content="noindex, nofollow">`.
3. `robots.txt` → borrar la línea `Disallow: /`.
4. Agregar la URL del sitio en Google Maps (Perfil de Negocio → Sitio web) y en la
   biografía de Instagram.
5. Confirmar con el local que quieren recibir pedidos para llevar por WhatsApp en ese número.
   Si no, quitar el botón "Pedir para llevar" de `menu/index.html` y de `index.html`.

## Vista previa sin publicar

`vista-previa.html` es un solo archivo con la página, el menú y los créditos incrustados: se
abre directo en el navegador o el celular, sin servidor. La portada es la imagen fija (el
recorrido 3D se ve en el sitio publicado). No se sube al sitio (está en `.gitignore`).
Para rehacerla después de cambiar algo (desde la carpeta del sitio): `node herramientas/hacer_vista.js . vista-previa.html`.
