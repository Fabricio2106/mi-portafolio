// Adapta la copia del front-end de Cinerama para la demo del portafolio.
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

// 1) El sitio se sirve dentro de /demo-apps/cinerama/, así que el enrutador necesita su ruta base.
editar("src/App.jsx", [
  [
    "<BrowserRouter>",
    '<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\\/$/, "")}>',
    "ruta base del enrutador",
  ],
]);

// 2) Sin datos de la empresa real: nombre legal, RUC, dirección, teléfonos, correo y redes son de ejemplo.
fs.writeFileSync(
  "src/data/cine.js",
  `// Datos de EJEMPLO para la demostración del portafolio. No corresponden a ninguna empresa real.
export const CINE = {
  nombre: "Cinerama Pacífico",
  razonSocial: "Empresa de Ejemplo S.A.C.",
  ruc: "00000000000",
  direccion: "Av. Ejemplo 123",
  ciudad: "Lima, Perú",
  web: "https://example.com/",
  telefono: "(01) 000 0000",
  telefonoEnlace: "tel:+5110000000",
  celular: "900 000 000",
  celularEnlace: "tel:+51900000000",
  correo: "contacto@ejemplo.test",
  horario: "Lunes a domingo · 2:30 p.m. – 11:00 p.m.",
  facebook: "#",
  redes: [{ nombre: "Facebook", icono: "bi-facebook", url: "#" }],
};
`,
);
console.log("✓ src/data/cine.js — datos ficticios");

// 3) Correo de ejemplo en el inicio de sesión del personal.
editar("src/admin/AdminLogin.jsx", [
  ['placeholder="usuario@cinerama.com.pe"', 'placeholder="admin@demo.test"', "correo de ejemplo"],
]);

// 4) Título y etiquetas de la página: es una demo y no debe indexarse.
editar("index.html", [
  [
    "<title>Cinerama Pacífico</title>",
    '<title>Cinerama Pacífico · Demo</title>\n    <meta name="robots" content="noindex" />',
    "título y noindex",
  ],
]);

// 5) Variables de entorno de demostración (no son claves reales: el cliente simulado las ignora).
fs.writeFileSync(
  ".env.production",
  "# Valores de demostración. El cliente simulado no se conecta a ningún servidor.\nVITE_SUPABASE_URL=https://demo.invalid\nVITE_SUPABASE_PUBLISHABLE_KEY=demo\n",
);
console.log("✓ .env.production");

// 6) La imagen de fondo del inicio de sesión vive en /public: hay que prefijarla con la ruta base.
for (const ruta of ["src/components/PanelAuth/PanelAuth.jsx", "src/pages/Login.jsx"]) {
  editar(ruta, [['src="/login-fondo.webp"', "src={`${import.meta.env.BASE_URL}login-fondo.webp`}", "fondo con ruta base"]]);
}

// 7) Con el simulador la compra responde al instante y `limpiar()` vaciaba la elección mientras
//    Resumen seguía montado, así que redirigía a la portada en vez de mostrar el ticket.
editar("src/pages/Resumen.jsx", [
  ['import { useState', "import { useRef, useState", "importar useRef"],
  ["  const [metodoId, setMetodoId] = useState(METODOS[0].id);\n", "  const [metodoId, setMetodoId] = useState(METODOS[0].id);\n  const finalizada = useRef(false);\n", "marca de compra finalizada"],
  ["  if (!pelicula || !funcion || asientos.length === 0 || !esFechaValida(fecha)) {\n    return <Navigate", "  if (finalizada.current) {\n    return null;\n  }\n\n  if (!pelicula || !funcion || asientos.length === 0 || !esFechaValida(fecha)) {\n    return <Navigate", "no redirigir tras comprar"],
  ["      navigate(`/ticket/${compra.id}`, { replace: true });\n      limpiar();", "      finalizada.current = true;\n      navigate(`/ticket/${compra.id}`, { replace: true });\n      limpiar();", "marcar antes de limpiar"],
]);
