// Adapta la copia del front-end de De los Reyes (ERP) para la demo del portafolio.
// Se ejecutó una sola vez sobre una copia limpia del código original (ver demos-src/README.md).
// Antes de correrlo se copió el código sin pruebas, sin las planillas .xlsx de la carpeta de imágenes
// (traen datos del negocio) y sin los logos de otras marcas.
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("../../node_modules/sharp");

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

// 1) Las peticiones las atiende el servidor simulado (src/demo/servidor.ts), no la red.
editar("src/api/client/axios.client.ts", [
  ["import { useConnectionStore } from '@store/connection.store'\n", "import { useConnectionStore } from '@store/connection.store'\nimport { adaptadorDemo } from '../../demo/servidor'\n", "importa el servidor simulado"],
  ["  timeout: 30000,\n", "  timeout: 30000,\n  adapter: adaptadorDemo,\n", "adaptador de la demostración"],
]);

// 2) La demo se sirve dentro de /demo-apps/losreyes/: el enrutador necesita su ruta base,
//    y al cerrarse la sesión se vuelve al inicio de sesión de la demo (no al de todo el sitio).
editar("src/app/providers/AppProviders.tsx", [
  ["const queryClient = new QueryClient(", "export const queryClient = new QueryClient(", "exporta el cliente de consultas"],
  ["<BrowserRouter>", "<BrowserRouter basename={import.meta.env.BASE_URL.replace(/[/]$/, '')}>", "ruta base del enrutador"],
  ["window.location.href = '/login'", "window.location.href = `${import.meta.env.BASE_URL}login`", "cierre de sesión con ruta base"],
]);

// 3) La sesión no se guarda en el navegador: al recargar, la demo vuelve al inicio de sesión.
editar("src/store/auth.store.ts", [
  [
    "      partialize: (state): PersistedAuth => ({\n        user: state.user,\n        expiresIn: state.expiresIn,\n        isAuthenticated: state.isAuthenticated,\n      }),",
    "      partialize: (): PersistedAuth => ({ user: null, expiresIn: null, isAuthenticated: false }),",
    "no guarda la sesión",
  ],
]);

// 4) El visor del portafolio inicia sesión con una cuenta de prueba (botones «Entrar como…»).
editar("src/main.tsx", [["import '@/index.css'\n", "import '@/index.css'\nimport '@/demo/gancho'\n", "gancho __demo para el visor"]]);

// 5) Título y etiqueta de no indexar: es una demostración.
editar("index.html", [
  ["<title>De los Reyes ERP</title>", '<title>De los Reyes ERP · Demo</title>\n    <meta name="robots" content="noindex" />', "título y noindex"],
]);

// 6) Sin pruebas ni herramientas de desarrollo que la demo no usa.
const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
p.name = "delosreyes-erp-demo";
p.description = "Demostración del ERP de De los Reyes con datos ficticios (API simulada en el navegador). Ver demos-src/README.md.";
for (const s of ["lint", "lint:fix", "format", "test", "test:watch", "type-check"]) delete p.scripts[s];
const sobran = /^(@eslint|@testing-library|eslint|globals|jsdom|vitest|typescript-eslint|prettier|@vitest)/;
for (const k of Object.keys(p.devDependencies)) if (sobran.test(k)) delete p.devDependencies[k];
fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");
console.log("✓ package.json");

// 7) Imágenes más livianas (las originales pesan ~2 MB cada una).
await sharp("src/assets/images/login-bg.jpg").resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 72 }).toFile("src/assets/images/login-bg.tmp.jpg");
fs.renameSync("src/assets/images/login-bg.tmp.jpg", "src/assets/images/login-bg.jpg");
for (const f of ["src/assets/logos/logo.png", "src/assets/images/logo.png"]) {
  const b = await sharp(f).resize({ width: 600, withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(f, b);
}
const ico = await sharp("public/logo-delosreyes.png").resize({ width: 192, withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer();
fs.writeFileSync("public/logo-delosreyes.png", ico);
console.log("✓ imágenes reducidas");
