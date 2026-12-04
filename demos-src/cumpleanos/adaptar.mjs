// Adapta la copia del front-end de Registro de invitados para la demo del portafolio.
// Se ejecutó una sola vez sobre una copia limpia del código original (ver demos-src/README.md).
import fs from "node:fs";

function editar(ruta, cambios) {
  const original = fs.readFileSync(ruta, "utf8");
  const crlf = original.includes("\r\n");
  let t = original.split("\r\n").join("\n");
  for (const [viejo, nuevo, etiqueta] of cambios) {
    const n = t.split(viejo).length - 1;
    if (n !== 1) {
      console.log(`✗ ${ruta} — ${etiqueta}: se esperaba 1 coincidencia y hay ${n}`);
      process.exit(1);
    }
    t = t.replace(viejo, () => nuevo);
    console.log(`✓ ${ruta} — ${etiqueta}`);
  }
  fs.writeFileSync(ruta, crlf ? t.split("\n").join("\r\n") : t);
}

// 1) La demo se sirve dentro de /demo-apps/cumpleanos/: el enrutador necesita su ruta base.
editar("src/main.tsx", [
  [
    "routeTree: rootRoute.addChildren([indexRoute, registerRoute, loginRoute, adminRoute]),\n})",
    "routeTree: rootRoute.addChildren([indexRoute, registerRoute, loginRoute, adminRoute]),\n  basepath: import.meta.env.BASE_URL.replace(/[/]$/, ''),\n})",
    "ruta base del enrutador",
  ],
]);

// 2) El enlace y el QR del evento deben incluir esa ruta base.
editar("src/routes/Admin.tsx", [
  ["`${window.location.origin}/r/${sel.id}`", "`${window.location.origin}${import.meta.env.BASE_URL}r/${sel.id}`", "enlace del evento con ruta base"],
]);

// 3) Los correos de administrador del sistema real son de personas: en la demo es una cuenta de ejemplo.
//    (Los correos reales no se escriben aquí: la línea se reemplaza completa, por patrón.)
{
  const ruta = "src/lib/supabase.ts";
  const t = fs.readFileSync(ruta, "utf8");
  const linea = /^export const ADMIN_EMAILS = \[.*\]\s*$/m;
  if (!linea.test(t)) {
    console.log(`✗ ${ruta} — no se encontró ADMIN_EMAILS`);
    process.exit(1);
  }
  fs.writeFileSync(ruta, t.replace(linea, "export const ADMIN_EMAILS = ['admin@demo.test']"));
  console.log(`✓ ${ruta} — correos de administrador de ejemplo`);
}

// 4) Correo de ejemplo en el inicio de sesión.
editar("src/routes/Login.tsx", [['placeholder="tucorreo@gmail.com"', 'placeholder="admin@demo.test"', "correo de ejemplo"]]);

// 5) Título y etiqueta de no indexar: es una demostración.
editar("index.html", [
  ["<title>Registro de invitados</title>", '<title>Registro de invitados · Demo</title>\n    <meta name="robots" content="noindex" />', "título y noindex"],
]);

// 6) Sin la librería real de Supabase ni la comprobación de tipos (el cliente simulado está en JavaScript).
const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
p.name = "registro-cumpleanos-demo";
p.description = "Demostración de Registro de invitados con datos ficticios (cliente de Supabase simulado). Ver demos-src/README.md.";
p.scripts.build = "vite build";
delete p.dependencies["@supabase/supabase-js"];
fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");
console.log("✓ package.json");

// 7) En la demo los registros llegan desde otra pestaña: el panel consulta los invitados cada pocos
//    segundos para mostrarlos sin recargar (el original solo los carga al elegir un evento).
editar("src/routes/Admin.tsx", [
  [
    "  useEffect(() => {\n    loadGuests()\n  }, [loadGuests])",
    "  useEffect(() => {\n    loadGuests()\n    const t = setInterval(loadGuests, 2500)\n    return () => clearInterval(t)\n  }, [loadGuests])",
    "actualización periódica de invitados",
  ],
]);
