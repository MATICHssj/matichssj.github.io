/* =========================================================
   MENÚ — NUEZ MOSCADA
   Transcrito del menú impreso del local (fotos de nov. 2026).
   Lo marcado "De temporada" sale de su Instagram @nuezmoscada_coapa.

   Estructura:
     secciones → pestañas (Bebidas, Desayunos, …)
       grupos  → cajas dentro de la pestaña (Café, Bebidas calientes, …)
                 tamanos: ["CH", "GDE"] si los precios son por tamaño
                 nota: texto bajo el título del grupo
         productos:
           nombre   como aparece en el menú
           desc     ingredientes (opcional)
           precio   número en MXN, o [chico, grande] si el grupo tiene tamanos
           veg      true = lleva la hojita (vegetariano / vegano)
           ig       código de una publicación de Instagram (instagram.com/p/CODIGO/)
                    → agrega el botón "Ver foto"
           nota     etiqueta corta (p. ej. "De temporada")
           id       solo hace falta en los que usa el recorrido 3D:
                    espresso, americano, cappuccino, cafe-latte, latte-matcha
   ========================================================= */
window.NM_MENU = {
  esParcial: false,

  /* Datos útiles que aparecen en el menú impreso (y en su Instagram) */
  avisos: [
    { icono: "🕜", texto: "Desayunos hasta las 13:30 h" },
    { icono: "☕", texto: "Por $60 más, tu desayuno en paquete: incluye café, jugo o fruta", destacado: true },
    { id: "pan-mostrador", icono: "🥐", texto: "Pan gourmet en mostrador" },
    { icono: "🌿", texto: "Opciones vegetarianas y veganas" },
    { icono: "🧒", texto: "Menú para niñ@s" },
    { icono: "📶", texto: "¿Necesitas WiFi? Pide la clave" },
    { icono: "🛍️", texto: "Para comer aquí o para llevar" }
  ],

  /* Pedido para llevar por WhatsApp (página del menú, js/pedido.js) */
  pedido: {
    // Cómo se nombra cada producto en el mensaje: "Chilaquiles · Con pollo".
    // (Si el nombre ya trae esa palabra, no se repite: "Molletes de tres quesos".)
    prefijos: {
      jugos: "Jugo", huevos: "Huevos", chilaquiles: "Chilaquiles", "torta-chilaquiles": "Torta de chilaquiles",
      molletes: "Molletes", enchiladas: "Enchiladas", ciabatta: "Ciabatta", croissant: "Croissant",
      wraps: "Wrap", ensaladas: "Ensalada", pastas: "Pasta", fajitas: "Fajitas",
      "pizzas-veg": "Pizza", "pizzas-mex": "Pizza", "pizzas-esp": "Pizza",
      "extras-bebidas": "Extra", "extras-desayuno": "Extra", "extras-ensaladas": "Extra de ensalada", "extras-bowl": "Extra de bowl"
    },
    // "Por $60 más, tu desayuno en paquete": se ofrece en estos grupos
    paquete: {
      precio: 60, incluye: "café, jugo o fruta",
      grupos: ["huevos", "chilaquiles", "torta-chilaquiles", "molletes", "enchiladas", "dulces", "veganos"]
    }
  },

  secciones: [
    /* ======================= BEBIDAS ======================= */
    {
      id: "bebidas", nombre: "Bebidas", foto: "bebidas",
      grupos: [
        { id: "cafe", nombre: "Café", productos: [
          { id: "espresso", nombre: "Espresso", precio: 35 },
          { nombre: "Espresso doble", precio: 40 },
          { nombre: "Espresso cortado", precio: 44 },
          { id: "americano", nombre: "Americano", precio: 38 }
        ]},
        { id: "calientes", nombre: "Bebidas calientes", productos: [
          { nombre: "Caramel machiato", precio: 69 },
          { nombre: "Vainilla latte", precio: 69, ig: "De99VUABsMe" },
          { id: "latte-matcha", nombre: "Latte matcha", precio: 69 },
          { nombre: "Chai latte", precio: 69 },
          { nombre: "Chocolate chiapaneco", precio: 65 },
          { nombre: "Mocaccino", precio: 65 },
          { id: "cafe-latte", nombre: "Café latte", precio: 65 },
          { id: "cappuccino", nombre: "Cappuccino clásico", precio: 65 },
          { nombre: "Taro", precio: 69 },
          { nombre: "Vienés", desc: "Espresso con crema batida y canela", precio: 60 },
          { nombre: "Bombón", desc: "Espresso con leche condensada", precio: 65 },
          { nombre: "Affogato", desc: "Espresso con helado de vainilla", precio: 75 }
        ]},
        { id: "frias", nombre: "Bebidas frías", productos: [
          { nombre: "Caramel machiato", precio: 75 },
          { nombre: "Vainilla latte", precio: 75 },
          { nombre: "Latte matcha", precio: 75 },
          { nombre: "Chai latte", precio: 75 },
          { nombre: "Chocolate frío", precio: 75 },
          { nombre: "Iced coco espresso", precio: 75 },
          { nombre: "Iced coco matcha", precio: 75 },
          { nombre: "Iced horchata coffee", precio: 75 },
          { nombre: "Taro", precio: 75 },
          { nombre: "Té helado o caliente", precio: 45 },
          { nombre: "Tisana fría o caliente", precio: 65 },
          { nombre: "Limonada / Naranjada", precio: 50 },
          { nombre: "Pink lemonade", precio: 60 },
          { nombre: "Refresco", precio: 35 },
          { nombre: "Agua mineral", precio: 35 },
          { nombre: "Suero", precio: 49 },
          { nombre: "Soda italiana con perlas", precio: 75 },
          { nombre: "Malteada", desc: "Chocolate, fresa o vainilla", precio: 90 },
          { nombre: "Flotante", precio: 80 }
        ]},
        { id: "frappes", nombre: "Frappés y smoothies", productos: [
          { nombre: "Frappés", desc: "Frappuccino, taro, matcha, horchata, chocolate, mazapán", precio: 90 },
          { nombre: "Smoothies", desc: "Frutos rojos, fresa, mango, chamoyada", precio: 90 }
        ]},
        { id: "extras-bebidas", nombre: "Extras", productos: [
          { nombre: "Leche de avena, coco, almendra o soya", precio: 15 },
          { nombre: "Crema batida", precio: 15 },
          { nombre: "Perlas (soda italiana)", precio: 25 }
        ]},
        { id: "uva-cebada", nombre: "La hora de la uva y la cebada", productos: [
          { nombre: "Cerveza nacional", desc: "Modelo Especial", precio: 55 },
          { nombre: "Vino tinto de temporada", desc: "Copa", precio: 90 },
          { nombre: "Vino rosado de temporada", desc: "Copa", precio: 90 }
        ]},
        { id: "temporada", nombre: "De temporada", nota: "Publicados en su Instagram", productos: [
          { nombre: "Pumpkin Latte", nota: "Otoño", ig: "De99VUABsMe" },
          { nombre: "Pumpkin Spice + panqué de calabaza", nota: "Otoño", ig: "DewuMNXh18F" }
        ]}
      ]
    },

    /* ======================= DESAYUNOS ======================= */
    {
      id: "desayunos", nombre: "Desayunos", foto: "desayunos",
      nota: "Se sirven hasta las 13:30 h. Por $60 más conviertes tu desayuno en paquete: incluye café, jugo o fruta.",
      grupos: [
        { id: "jugos", nombre: "Jugos", tamanos: ["CH", "GDE"], productos: [
          { nombre: "Naranja", precio: [40, 60] },
          { nombre: "Verde", desc: "Piña, apio y espinaca", precio: [50, 65] },
          { nombre: "Fresa tropical", desc: "Naranja, fresa y piña", precio: [50, 65] },
          { nombre: "Mango tropical", desc: "Naranja y mango", precio: [40, 60] }
        ]},
        { id: "fruta", nombre: "Plato de fruta", productos: [
          { nombre: "Fruta de temporada", precio: 60 },
          { nombre: "Fruta de temporada", desc: "Con yogurt, granola y miel de abeja", precio: 85 },
          { nombre: "Fruta de temporada", desc: "Con queso cottage", precio: 95 }
        ]},
        { id: "huevos", nombre: "Huevos al gusto", nota: "Todos los huevos se sirven con 3 piezas, acompañados con frijol de la casa y totopos.", productos: [
          { nombre: "Rancheros o divorciados", precio: 80 },
          { nombre: "Revueltos", desc: "A la mexicana, jamón, pechuga de pavo, tocino, chistorra o chorizo", precio: 80 },
          { nombre: "Huevos patrón", nota: "2 piezas", desc: "Sincronizada de frijol con queso, huevo estrellado bañado en salsa a elección, cebolla, queso fresco, chicharrón de jalapeño, aguacate y crema", precio: 120 },
          { nombre: "Burro patrón", nota: "2 piezas", desc: "Burrito de huevo revuelto con queso provolone, frijol, crema, aguacate, lechuga, envuelto en una costra de queso, acompañado con salsa de tu elección", precio: 140 },
          { nombre: "Flor de calabaza y queso de cabra", desc: "Revueltos con guisado de flor de calabaza con cebolla, chile serrano y epazote", precio: 140 },
          { nombre: "Huitlacoche y queso manchego", desc: "Revueltos con guisado de huitlacoche con cebolla, chile serrano y epazote", precio: 130 },
          { nombre: "Espinaca, cebolla, chile serrano y queso manchego", precio: 110 },
          { nombre: "Huevos con jamón serrano", precio: 120 }
        ]},
        { id: "chilaquiles", nombre: "Chilaquiles", nota: "Salsa verde y roja.", productos: [
          { nombre: "Sencillos", precio: 65 },
          { nombre: "Con huevos (2 piezas)", precio: 95 },
          { nombre: "Con pollo", precio: 95 },
          { nombre: "Con chorizo o chistorra", precio: 95 },
          { nombre: "Con cochinita pibil", precio: 110 },
          { nombre: "Con arrachera", precio: 185 }
        ]},
        { id: "torta-chilaquiles", nombre: "Torta de chilaquiles", productos: [
          { nombre: "Sencilla", precio: 85 },
          { nombre: "Huevo", precio: 95 },
          { nombre: "Pollo", precio: 115 },
          { nombre: "Cochinita", precio: 135 },
          { nombre: "Arrachera", precio: 150 }
        ]},
        { id: "molletes", nombre: "Molletes", productos: [
          { nombre: "Sencillos", precio: 80 },
          { nombre: "Con chilaquil", precio: 110 },
          { nombre: "Con jamón o tocino", precio: 110 },
          { nombre: "Con chorizo o chistorra", precio: 120 },
          { nombre: "Con cochinita", precio: 140 },
          { nombre: "Con arrachera", precio: 150 },
          { nombre: "Mollepizza", desc: "Queso mozzarella y pepperoni", precio: 110 },
          { nombre: "Molletes de tres quesos", desc: "Queso mozzarella, manchego y gouda", precio: 120 }
        ]},
        { id: "enchiladas", nombre: "Enchiladas", productos: [
          { nombre: "Verdes, rojas y frijol", desc: "Rellenas de queso manchego o panela", precio: 120 },
          { nombre: "Rellenas de pollo", precio: 130 }
        ]},
        { id: "dulces", nombre: "Hotcakes y pan francés", productos: [
          { nombre: "Hotcakes tradicionales", desc: "Acompañados con nutella, miel y guarnición de manzana", precio: 110 },
          { nombre: "Pan francés tradicional", desc: "Acompañado con una guarnición de manzana", precio: 85 }
        ]},
        { id: "extras-desayuno", nombre: "Extras", productos: [
          { nombre: "Huevos o claras", precio: 15 },
          { nombre: "Pollo, pavo, chorizo o chistorra", precio: 25 }
        ]},
        { id: "ninos", nombre: "Menú niñ@s", productos: [
          { nombre: "Menú niñ@s", desc: "5 nuggets de pollo, 1 huevo revuelto y 1 jugo chico o chocolate", precio: 120 }
        ]},
        { id: "veganos", nombre: "Veganos", nota: "Contamos con pan de caja para sándwich vegano.", productos: [
          { nombre: "Avena con arándanos", desc: "Frutos rojos, miel, granola y leche a su elección", precio: 130, veg: true },
          { nombre: "Quinoa con frutos rojos", desc: "Miel, granola y leche a su elección", precio: 150, veg: true },
          { nombre: "Quinoa con manzana", desc: "Nuez, miel, granola y leche a su elección", precio: 150, veg: true }
        ]}
      ]
    },

    /* ======================= CIABATTA Y CROISSANT ======================= */
    {
      id: "ciabatta", nombre: "Ciabatta y croissant", foto: "ciabatta",
      grupos: [
        { id: "ciabatta", nombre: "Ciabatta", productos: [
          { nombre: "Vegi", desc: "Espinaca, champiñones, jitomate, aguacate, lechuga, aderezo de mostaza y miel (opcional mayonesa y queso a elección)", precio: 130, veg: true },
          { nombre: "Huevo al gusto", desc: "Huevos al gusto, queso manchego, lechuga, jitomate, mayonesa y aderezo de chipotle", precio: 120 },
          { nombre: "Tres quesos", desc: "Queso manchego, gouda, mozzarella, jitomate, lechuga y aderezo de chipotle", precio: 130 },
          { nombre: "Capresse", desc: "Queso mozzarella, jitomate, aceite de oliva y pesto", precio: 135 },
          { nombre: "Pechuga de pavo con queso", desc: "Pechuga de pavo con queso manchego, jitomate, lechuga, mayonesa y aderezo de chipotle", precio: 140 },
          { nombre: "Pavo y manzana", desc: "Pechuga de pavo, queso manchego, manzana y miel", precio: 140 },
          { nombre: "Pollo asado", desc: "Pechuga de pollo, queso manchego, jitomate, lechuga, mayonesa, aderezo de chipotle y aguacate", precio: 145 },
          { nombre: "Pollo empanizado", desc: "Milanesa de pollo, queso manchego, jitomate, lechuga, mayonesa y aderezo de chipotle", precio: 150 },
          { nombre: "Salami o chorizo pamplona", desc: "Salami o chorizo pamplona, queso manchego, jitomate deshidratado, lechuga y aceite de oliva", precio: 145 },
          { nombre: "Jamón serrano", desc: "Jamón serrano, queso manchego, jitomate deshidratado, lechuga y aceite de oliva", precio: 160 },
          { nombre: "Roastbeef", desc: "Roastbeef, queso manchego, espinaca, mayonesa y aderezo de chipotle", precio: 140 },
          { nombre: "Salmón", desc: "Salmón ahumado, queso crema, alcaparras, aceitunas, pepino y lechuga", precio: 150 },
          { nombre: "Arrachera", desc: "Arrachera, queso manchego, arúgula, jitomate y mayonesa", precio: 175 }
        ]},
        { id: "croissant", nombre: "Croissant", productos: [
          { nombre: "Vegi", desc: "Espinaca, champiñones, jitomate, aguacate, lechuga, aderezo de mostaza y miel (opcional mayonesa y queso a elección)", precio: 95, veg: true },
          { nombre: "Pechuga de pavo", desc: "Pechuga de pavo, queso manchego, lechuga, jitomate, mayonesa y aderezo de chipotle", precio: 110 },
          { nombre: "Huevo con jamón serrano", desc: "Jamón serrano, queso manchego, lechuga, jitomate, mayonesa y aderezo de chipotle", precio: 130 },
          { nombre: "Huevo al gusto", desc: "Ingrediente a elección, queso manchego, lechuga, jitomate, mayonesa y aderezo de chipotle", precio: 120 },
          { nombre: "Capresse", desc: "Queso mozzarella, jitomate, aceite de oliva y pesto", precio: 110 },
          { nombre: "Salmón", desc: "Salmón ahumado, queso crema, pepino, aceituna, alcaparras y lechuga", precio: 150 },
          { nombre: "Jamón serrano", desc: "Jamón serrano, queso manchego, lechuga, mayonesa y aderezo de chipotle", precio: 140 }
        ]}
      ]
    },

    /* ======================= SÁNDWICHES Y TOAST ======================= */
    {
      id: "sandwiches", nombre: "Sándwiches y toast", foto: "sandwiches",
      grupos: [
        { id: "sandwiches", nombre: "Sándwiches", productos: [
          { nombre: "Sandwich pechuga de pavo", desc: "Pan artesanal con pechuga de pavo, queso manchego, jitomate, aguacate, espinaca o lechuga, aderezo de chipotle y mayonesa", precio: 95 },
          { nombre: "Sandwich croque monsieur", desc: "Pan artesanal con jamón de pierna o pechuga de pavo, queso manchego, bañado en salsa bechamel y queso gratinado", precio: 110 },
          { nombre: "Sandwich croque madame", desc: "Pan artesanal con pechuga de pavo, huevo estrellado, salsa bechamel y queso manchego gratinado", precio: 110 },
          { nombre: "Sandwich pechuga de pollo", desc: "Pan artesanal con pechuga de pollo, queso manchego, jitomate, aguacate, espinaca o lechuga, aderezo de chipotle y mayonesa", precio: 120 },
          { nombre: "Club sandwich", desc: "Pan artesanal, pavo, tocino, pollo, mayonesa, lechuga y jitomate", precio: 140 },
          { nombre: "Sandwich de roastbeef con cebolla caramelizada", desc: "Pan artesanal, roastbeef, lechuga, jitomate, aderezo de chipotle y mayonesa", precio: 120 }
        ]},
        { id: "toast", nombre: "Avocado toast", productos: [
          { nombre: "Toast de croissant", desc: "Pan croissant, huevo al gusto, lechuga, jitomate, aderezo de chipotle y mayonesa", precio: 130 },
          { nombre: "Toast dulce", desc: "Pan artesanal, crema de avellana, manzana y nuez", precio: 85 },
          { nombre: "Toast de huevo", desc: "Pan artesanal, guacamole, huevos estrellados, germinado, jitomate cherry y espolvoreado de ajonjolí", precio: 120 },
          { nombre: "Toast salmón", desc: "Pan artesanal, queso crema, salmón ahumado, pepino, aguacate y espolvoreado de ajonjolí", precio: 160, ig: "DfaR8J3Pu5e" },
          { nombre: "Toast verde vivo", desc: "Pan artesanal, pesto, huevo estrellado y espinaca", precio: 130 },
          { nombre: "Toast champiñones", desc: "Pan artesanal, aguacate, champiñones y jitomate cherry", precio: 120 }
        ]}
      ]
    },

    /* ======================= WRAPS Y ENSALADAS ======================= */
    {
      id: "wraps", nombre: "Wraps y ensaladas", foto: "wraps",
      grupos: [
        { id: "wraps", nombre: "Wraps", productos: [
          { nombre: "Vegi", desc: "Espinaca, champiñones, jitomate, aguacate, lechuga, aderezo mostaza y miel (opcional mayonesa y queso)", precio: 110, veg: true },
          { nombre: "Pollo", desc: "Pechuga de pollo, espinaca, jitomate, aguacate y aderezo de mayonesa con chipotle", precio: 140 },
          { nombre: "Pollo empanizado", desc: "Milanesa de pollo, queso manchego, espinaca, jitomate y aderezo de mayonesa con chipotle", precio: 140 },
          { nombre: "Pechuga de pavo", desc: "Pechuga de pavo, queso manchego, espinaca, jitomate, aguacate y aderezo de mayonesa", precio: 120 },
          { nombre: "Pesto", desc: "Mozzarella, jitomate, aguacate y pesto", precio: 130 },
          { nombre: "Salmón", desc: "Salmón ahumado, queso crema, alcaparras, aceituna, pepino y lechuga", precio: 150 },
          { nombre: "Arrachera", desc: "Arrachera, queso manchego, arúgula, jitomate y mayonesa", precio: 175, ig: "DfnCYrLP0Px" },
          { nombre: "Wrap mediterráneo", desc: "Pechuga de pollo asada, hummus, espinaca, pepino y aceitunas", precio: 140 },
          { nombre: "Wrap ranchero", desc: "Pechuga de pollo asada, frijoles, chorizo, aguacate y aderezo de chipotle", precio: 150 }
        ]},
        { id: "ensaladas", nombre: "Ensaladas", productos: [
          { nombre: "César", desc: "Lechuga, pollo a la plancha, croutones, queso parmesano y aderezo César", precio: 130 },
          { nombre: "Capresse", desc: "Queso mozzarella, jitomate, aceite de oliva y pesto", precio: 125 },
          { nombre: "Mozzarella", desc: "Queso mozzarella servido en una cama de arúgula y jamón serrano", precio: 160 },
          { nombre: "Simona", desc: "Lechuga, espinaca, manzana, arándanos, queso de cabra, nuez garapiñada y aderezo de frambuesa", precio: 160 },
          { nombre: "Nuez Moscada", desc: "Espinaca, manzana, pollo a la plancha, aguacate, almendra, nuez garapiñada, aderezo de mostaza y miel", precio: 170 },
          { nombre: "Nina", desc: "Quinoa, pistaches, durazno en almíbar, aguacate, cebolla, arúgula, aderezado con limón y pimienta", precio: 170 },
          { nombre: "Suzzete", desc: "Lechuga, pollo a la plancha, tocino, almendra fileteada, arándanos, nuez pecana, aderezo de mostaza y miel", precio: 190 }
        ]},
        { id: "extras-ensaladas", nombre: "Extras", productos: [
          { nombre: "Queso parmesano", precio: 30 },
          { nombre: "Aderezo", precio: 10 }
        ]}
      ]
    },

    /* ======================= PASTAS Y FAJITAS ======================= */
    {
      id: "pastas", nombre: "Pastas y fajitas", foto: "pastas",
      grupos: [
        { id: "pastas", nombre: "Pastas", productos: [
          { nombre: "Al burro", desc: "Mantequilla y queso parmesano fresco", precio: 120 },
          { nombre: "4 quesos", desc: "Salsa cremosa a los 4 quesos, servida con queso parmesano fresco", precio: 160 },
          { nombre: "Pasta cuatro quesos con champiñones", desc: "Salsa cremosa a los 4 quesos, servida con champiñones y queso parmesano fresco", precio: 170 },
          { nombre: "4 quesos con salmón", desc: "Salsa cremosa a los 4 quesos, servida con salmón y queso parmesano fresco", precio: 230 },
          { nombre: "Pesto", desc: "Salsa pesto y queso parmesano fresco", precio: 160 },
          { nombre: "Bolognesa", desc: "Tradicional salsa bolognesa, servida con queso parmesano fresco", precio: 190 },
          { nombre: "Pasta al chipotle con pollo asado", desc: "Salsa cremosa de chipotle, servida con pollo asado y queso parmesano fresco", precio: 170 }
        ]},
        { id: "fajitas", nombre: "Fajitas", nota: "Servidas en orden de 3 tacos con cebolla y queso manchego.", productos: [
          { nombre: "Arrachera", precio: 160 },
          { nombre: "Pollo", precio: 130 },
          { nombre: "Mixtas", precio: 145 }
        ]}
      ]
    },

    /* ======================= PIZZAS ======================= */
    {
      id: "pizzas", nombre: "Pizzas", foto: "pizzas",
      grupos: [
        { id: "pizzas-veg", nombre: "Pizzas vegetarianas", tamanos: ["CH", "GDE"], productos: [
          { nombre: "Vegetariana", desc: "Champiñones, cebolla, jitomate, aceituna, chile serrano y aguacate", precio: [140, 245], veg: true },
          { nombre: "Margarita", desc: "Jitomate, queso mozzarella, hierbas finas", precio: [130, 195], veg: true },
          { nombre: "Silvestre", desc: "Cebolla y chile serrano", precio: [130, 190], veg: true },
          { nombre: "Cuatro quesos", desc: "Combinación de quesos de la casa, gorgonzola y parmesano", precio: [160, 265], veg: true }
        ]},
        { id: "pizzas-mex", nombre: "Pizzas mexicanas", tamanos: ["CH", "GDE"], productos: [
          { nombre: "Veracruzana", desc: "Atún, aceituna, cebolla, chile serrano y aguacate", precio: [175, 280] },
          { nombre: "Mexicana", desc: "Chorizo, cebolla, chile serrano, jitomate y aguacate", precio: [175, 280] },
          { nombre: "Yucateca", desc: "Cochinita pibil, cebolla, chile habanero y frijol", precio: [175, 280] },
          { nombre: "Mencharra", desc: "Chistorra, cebolla, chile serrano, aguacate y frijol", precio: [165, 280] },
          { nombre: "Charra", desc: "Chorizo, cebolla, chile serrano, aguacate y frijoles", precio: [165, 280] }
        ]},
        { id: "pizzas-esp", nombre: "Pizzas de especialidades", tamanos: ["CH", "GDE"], productos: [
          { nombre: "Chistorra", desc: "Chistorra, cebolla, chile serrano y aguacate", precio: [145, 285] },
          { nombre: "Española", desc: "Jamón serrano, queso de cabra y arúgula", precio: [195, 285] },
          { nombre: "Moscada", desc: "Mozzarella, jamón serrano, jitomate deshidratado, cebolla y queso de cabra", precio: [195, 290] },
          { nombre: "Arúgula", desc: "Mozzarella, jamón serrano, arúgula y reducción de balsámico", precio: [195, 290] },
          { nombre: "Hawaiana", desc: "Jamón de pierna, tocino y piña en almíbar", precio: [165, 280] },
          { nombre: "Nuez Moscada", desc: "Manzana, cebolla morada, nuez y queso gorgonzola", precio: [165, 295] },
          { nombre: "Pepperoni", desc: "Pepperoni y queso de la casa", precio: [160, 270] },
          { nombre: "Combinada", desc: "Chorizo, jamón de pierna, cebolla y champiñones", precio: [165, 280] },
          { nombre: "Tres chiles", desc: "Chile chipotle, chile serrano, habanero, cebolla y tocino", precio: [160, 250] }
        ]}
      ]
    },

    /* ======================= BOWLS ======================= */
    {
      id: "bowls", nombre: "Bowls", foto: "bowls",
      nota: "Elige tus ingredientes favoritos y arma tu bowl: $190.",
      grupos: [
        { id: "bowl", nombre: "Arma tu bowl · $190", pasos: true, precio: 190, productos: [
          { nombre: "Elige tu base", nota: "150 g · 1", desc: "Arroz, mix de lechugas, quinoa, espinaca y arúgula" },
          { nombre: "Elige tu proteína", nota: "100 g · 1", desc: "Pechuga de pollo asada, atún ahumado, atún ahumado limón y soya, salmón ahumado" },
          { nombre: "Elige tus toppings", nota: "80 g · 3", desc: "Pepino, zanahoria, elote dulce, calabazas asadas, jitomate cherry, aguacate, germen de soya" },
          { nombre: "Elige tu semilla", nota: "30 g · 1", desc: "Pepita tostada, cacahuate tostado, hummus" },
          { nombre: "Elige tu queso", nota: "60 g · 1", desc: "Panela, cabra, parmesano, mozzarella" },
          { nombre: "Elige tu aderezo", nota: "30 g · 1", desc: "César, vinagre balsámico, mostaza y miel, soya limón, vinagreta de frambuesa" }
        ]},
        { id: "extras-bowl", nombre: "Extras del bowl", productos: [
          { nombre: "Base", precio: 30 },
          { nombre: "Proteína (100 g)", precio: 80 },
          { nombre: "Topping", precio: 30 },
          { nombre: "Semilla", precio: 30 },
          { nombre: "Queso", precio: 40 },
          { nombre: "Aderezo", precio: 24 }
        ]}
      ]
    }
  ]
};
