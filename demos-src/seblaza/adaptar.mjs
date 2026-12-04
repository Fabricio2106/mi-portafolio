// Adapta la copia del front-end de Seblaza para la demo del portafolio.
// Se ejecuta una sola vez sobre una copia limpia del código original (ver demos-src/README.md).
import fs from "node:fs";

function editar(ruta, cambios) {
  const original = fs.readFileSync(ruta, "utf8");
  const crlf = original.includes("\r\n");
  let t = original.replace(/\r\n/g, "\n");
  for (const [viejo, nuevo, etiqueta] of cambios) {
    const n = t.split(viejo).length - 1;
    if (n !== 1) {
      console.log(`✗ ${ruta} — ${etiqueta}: se esperaba 1 coincidencia y hay ${n}`);
      process.exit(1);
    }
    t = t.replace(viejo, () => nuevo);
    console.log(`✓ ${ruta} — ${etiqueta}`);
  }
  fs.writeFileSync(ruta, crlf ? t.replace(/\n/g, "\r\n") : t);
}

const BASE = "${import.meta.env.BASE_URL}";

// 1) El sitio se sirve dentro de /demo-apps/seblaza/: el enrutador necesita su ruta base.
editar("src/router/AppRouter.jsx", [
  ["]);\n\nexport default router;", '], { basename: import.meta.env.BASE_URL.replace(/[/]$/, "") });\n\nexport default router;', "ruta base del enrutador"],
]);

// 2) Archivos de /public referenciados con ruta absoluta: hay que prefijarlos con la ruta base.
for (const ruta of ["src/components/subcomponents/Navbar.jsx", "src/components/subcomponents/Navbar2.jsx"]) {
  editar(ruta, [['src="/logo-seblaza.webp"', "src={`" + BASE + "logo-seblaza.webp`}", "logo con ruta base"]]);
}
editar("src/layout/AuthLayout.jsx", [["backgroundImage: \"url('/login.jpg')\"", "backgroundImage: `url('" + BASE + "login.jpg')`", "fondo con ruta base"]]);
editar("src/pages/MiPerfil.jsx", [['href="/mis-resenas"', "href={`" + BASE + "mis-resenas`}", "enlace con ruta base"]]);

// 3) El código original reconoce a un administrador real por su correo. En la demo es una cuenta de ejemplo.
//    (El correo real no se escribe aquí: se busca por patrón para no publicarlo en el repositorio.)
const CORREO_REAL = /[a-z]+\d+@gmail\.com/g;
for (const ruta of ["src/components/Header.jsx", "src/components/ProtectedAdminRoute.jsx", "src/components/subcomponents/Navbar.jsx", "src/components/subcomponents/Navbar2.jsx", "src/pages/Login.jsx"]) {
  const t = fs.readFileSync(ruta, "utf8");
  if (!CORREO_REAL.test(t)) {
    console.log(`✗ ${ruta} — no se encontró el correo del administrador`);
    process.exit(1);
  }
  fs.writeFileSync(ruta, t.replace(CORREO_REAL, "admin@demo.test"));
  console.log(`✓ ${ruta} — correo de administrador de ejemplo`);
}

// 4) Sin fotos de personas reales: los testimonios usan avatares generados.
editar("src/data/productos.js", [
  [
    'import comentario1 from "..//assets/img/comentario1.webp";\nimport comentario2 from "../assets/img/comentario2.webp";\nimport comentario3 from "../assets/img/comentario3.webp";\n',
    '// Avatares generados (iniciales sobre un color): la demo no usa fotos de personas reales.\nconst avatar = (iniciales, matiz) =>\n  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(${matiz} 45% 40%)"/><text x="60" y="76" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${iniciales}</text></svg>`)}`;\nconst comentario1 = avatar("JJ", 210);\nconst comentario2 = avatar("RF", 20);\nconst comentario3 = avatar("CW", 150);\n',
    "avatares generados",
  ],
]);

// 5) Mis reseñas: sin fotos de producto de terceros ni imágenes externas; usa la imagen del producto.
editar("src/pages/MisResenas.jsx", [
  [
    'import extractorBano from "../assets/img/ExtractordeBaño.jpg";\nimport termoventilador from "../assets/img/Termoventilador.jpg";\nimport ventiladorTecho from "../assets/img/VentiladorTecho.jpg";\nimport bosch from "../assets/img/Bosch.jpg";\n',
    "",
    "quitar fotos de terceros",
  ],
  [
    '    const imagenesProductos = {\n      "Extractor de aire": bosch,\n      "Extractor de baño": extractorBano,\n      "Termoventilador": termoventilador,\n      "Ventilador de Techo LED": ventiladorTecho\n    };',
    "    const imagenesProductos = {};",
    "sin mapeo de imágenes",
  ],
  ['let imagenProducto = "https://via.placeholder.com/80";', 'let imagenProducto = "";', "sin imagen externa"],
]);

// 6) Título, idioma, ícono y etiqueta de no indexar.
editar("index.html", [
  ['<html lang="en">', '<html lang="es">', "idioma"],
  ['<link rel="icon" type="image/svg+xml" href="/vite.svg" />', '<link rel="icon" type="image/webp" href="/logo-seblaza.webp" />\n    <meta name="robots" content="noindex" />', "ícono y noindex"],
  ["<title>Parcial</title>", "<title>Seblaza · Demo</title>", "título"],
]);

// 7) Archivos que no se usan en la demo (el módulo de datos de prueba no lo importa nadie).
for (const f of ["src/utils/inicializarDatosPrueba.js", "src/assets/img/comentario1.webp", "src/assets/img/comentario2.webp", "src/assets/img/comentario3.webp", "src/assets/img/Bosch.jpg", "src/assets/img/ExtractordeBaño.jpg", "src/assets/img/Termoventilador.jpg", "src/assets/img/VentiladorTecho.jpg"]) {
  fs.rmSync(f, { force: true });
  console.log(`✓ ${f} — eliminado`);
}

// 8) Variables de demostración (el cliente simulado las ignora).
fs.writeFileSync(".env.production", "# Valores de demostración. Ningún servicio externo se usa.\nVITE_SUPABASE_URL=https://demo.invalid\nVITE_SUPABASE_ANN_KEY=demo\n");
console.log("✓ .env.production");

// 9) El código esperaba el id del pedido como texto; en la base es numérico y fallaba al cortarlo.
editar("src/pages/admin/AdminPedidos.jsx", [
  ["title: `Pedido #${pedido.id.substring(0, 8)}`", "title: `Pedido #${String(pedido.id).substring(0, 8)}`", "id numérico en el detalle"],
  ["{pedido.id.substring(0, 8)}...", "{String(pedido.id).substring(0, 8)}", "id numérico en la tabla"],
]);
