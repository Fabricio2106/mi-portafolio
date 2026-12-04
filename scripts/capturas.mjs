// Genera las capturas de los proyectos a partir de sus demos, de forma reproducible.
//
//   npm run capturas              todos los proyectos que tienen demo
//   npm run capturas -- cinerama  solo uno
//
// Por cada proyecto abre su demo (public/demo-apps/<slug>/) en un navegador sin ventana, con un
// servidor local propio, y guarda public/proyectos/<slug>.png y .webp (1280 × 720). Como las demos
// parten siempre de los mismos datos ficticios, la captura sale igual cada vez. Si un proyecto indica
// `capturaComo`, la captura es de la pantalla de esa cuenta de prueba en lugar del inicio de la demo.
//
// Requiere un navegador basado en Chromium (Chrome o Edge). Si no lo encuentra, indicar su ruta:
//   CHROME_PATH="C:/ruta/a/chrome.exe" npm run capturas
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { proyectos } from "../app/data/proyectos.ts";

const raiz = path.resolve(import.meta.dirname, "..");
const publico = path.join(raiz, "public");
const salida = path.join(publico, "proyectos");
const ANCHO = 1280;
const ALTO = 720;
const PUERTO = 4599;

const CANDIDATOS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
].filter(Boolean);
const navegador = CANDIDATOS.find((ruta) => fs.existsSync(ruta));
if (!navegador) {
  console.error("No encontré Chrome ni Edge. Indica su ruta con la variable CHROME_PATH.");
  process.exit(1);
}

const disponibles = proyectos.filter((p) => p.demo);
const pedidos = process.argv.slice(2);
const desconocidos = pedidos.filter((s) => !disponibles.some((p) => p.slug === s));
if (desconocidos.length) {
  console.error(`Sin demo o inexistente: ${desconocidos.join(", ")}. Disponibles: ${disponibles.map((p) => p.slug).join(", ")}`);
  process.exit(1);
}
const objetivos = pedidos.length ? disponibles.filter((p) => pedidos.includes(p.slug)) : disponibles;

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };

// Sirve public/ como el sitio real: un archivo que existe se entrega tal cual y cualquier otra
// ruta de una demo devuelve su index.html (son aplicaciones de una sola página).
const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  let archivo = path.join(publico, url);
  if (!archivo.startsWith(publico)) return res.writeHead(403).end();
  if (!fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    const demo = url.match(/^\/demo-apps\/[^/]+\//)?.[0];
    if (!demo) return res.writeHead(404).end();
    archivo = path.join(publico, demo, "index.html");
  }
  res.writeHead(200, { "content-type": TIPOS[path.extname(archivo)] ?? "application/octet-stream" });
  fs.createReadStream(archivo).pipe(res);
});
await new Promise((resolver) => servidor.listen(PUERTO, resolver));

const espera = (ms) => new Promise((resolver) => setTimeout(resolver, ms));
const kb = (n) => `${Math.round(n / 1024)} KB`;
let fallo = false;

const browser = await puppeteer.launch({ executablePath: navegador, headless: "new", args: ["--no-sandbox"] });
try {
  fs.mkdirSync(salida, { recursive: true });
  for (const p of objetivos) {
    const pagina = await browser.newPage();
    // Ventana común de escritorio y sin escalado, para que la captura salga igual en cualquier equipo.
    await pagina.setViewport({ width: ANCHO, height: ALTO, deviceScaleFactor: 1 });
    const errores = [];
    pagina.on("pageerror", (e) => errores.push(e.message));
    try {
      await pagina.goto(`http://localhost:${PUERTO}${p.demo}`, { waitUntil: "networkidle0", timeout: 30000 });
      // Si el proyecto lo pide, entra con una cuenta de prueba (como el visor) y fotografía su pantalla.
      const cuenta = p.cuentasDemo?.find((c) => c.rol === p.capturaComo);
      if (cuenta) {
        await pagina.evaluate((correo, destino) => {
          globalThis.__demo.entrar(correo);
          history.pushState({}, "", destino);
          dispatchEvent(new PopStateEvent("popstate"));
        }, cuenta.correo, p.demo + cuenta.ruta);
      }
      await pagina.evaluate(() => document.fonts.ready);
      // Donde la demo muestra su propia dirección (como el enlace del evento), se escribe la del sitio publicado.
      await pagina.evaluate((local, publicada) => {
        const nodos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = nodos.nextNode(); n; n = nodos.nextNode()) n.nodeValue = n.nodeValue.replaceAll(local, publicada);
      }, `http://localhost:${PUERTO}`, "https://fabricio-orihuela.vercel.app");
      await espera(2500); // deja terminar las animaciones de entrada
      const png = await pagina.screenshot({ type: "png" });
      await fs.promises.writeFile(path.join(salida, `${p.slug}.png`), await sharp(png).png({ compressionLevel: 9 }).toBuffer());
      const webp = await sharp(png).webp({ quality: 82 }).toBuffer();
      await fs.promises.writeFile(path.join(salida, `${p.slug}.webp`), webp);
      console.log(`✓ ${p.slug}: ${ANCHO}×${ALTO} · png ${kb(fs.statSync(path.join(salida, `${p.slug}.png`)).size)} · webp ${kb(webp.length)}`);
      if (errores.length) console.warn(`  ⚠ errores de la página: ${errores.join(" | ")}`);
    } catch (e) {
      fallo = true;
      console.error(`✗ ${p.slug}: ${e.message}`);
    } finally {
      await pagina.close();
    }
  }
} finally {
  await browser.close();
  servidor.close();
}
process.exit(fallo ? 1 : 0);
