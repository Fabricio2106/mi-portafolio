// Compila las demos de demos-src/ y copia el resultado a public/demo-apps/<demo>/.
//
//   npm run demos             construye todas
//   npm run demos -- cinerama construye solo esa
//
// Lo publicado en public/demo-apps/ se guarda en git (Vercel no compila las demos), así que
// después de cambiar algo en demos-src/ hay que volver a correr este script y subir el resultado.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
const origen = path.join(raiz, "demos-src");
const destino = path.join(raiz, "public", "demo-apps");

const disponibles = fs
  .readdirSync(origen, { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(origen, e.name, "package.json")))
  .map((e) => e.name);

const pedidas = process.argv.slice(2);
const desconocidas = pedidas.filter((d) => !disponibles.includes(d));
if (desconocidas.length) {
  console.error(`No existe: ${desconocidas.join(", ")}. Demos disponibles: ${disponibles.join(", ")}`);
  process.exit(1);
}
const demos = pedidas.length ? pedidas : disponibles;

const correr = (cwd, orden) => {
  const r = spawnSync(orden, { cwd, stdio: "inherit", shell: true });
  if (r.status !== 0) {
    console.error(`\n✗ Falló «${orden}» en ${path.relative(raiz, cwd)}`);
    process.exit(r.status ?? 1);
  }
};

for (const demo of demos) {
  const carpeta = path.join(origen, demo);
  console.log(`\n=== ${demo} ===`);
  if (!fs.existsSync(path.join(carpeta, "node_modules"))) correr(carpeta, "npm ci --no-audit --no-fund");
  correr(carpeta, "npm run build");

  const salida = path.join(destino, demo);
  fs.rmSync(salida, { recursive: true, force: true });
  fs.mkdirSync(destino, { recursive: true });
  fs.cpSync(path.join(carpeta, "dist"), salida, { recursive: true });
  console.log(`✓ ${demo} → public/demo-apps/${demo}/`);
}
