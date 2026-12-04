// Adapta la copia del front-end de BLU para la demo del portafolio.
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

// 1) Las peticiones a la API las atiende el servidor simulado (src/demo/servidor.ts), no la red.
editar("src/api.ts", [
  ["const API_URL = import.meta.env.VITE_API_URL ?? ''\n", "import { atender, ErrorHttp } from './demo/servidor.ts'\n", "servidor simulado"],
  [
    /* el cuerpo de api() completo */ fs
      .readFileSync("src/api.ts", "utf8")
      .split("\r\n")
      .join("\n")
      .slice(fs.readFileSync("src/api.ts", "utf8").split("\r\n").join("\n").indexOf("export async function api<T>")),
    `export async function api<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  const method = options.method ?? (options.body ? 'POST' : 'GET')
  try {
    return await atender<T>(method, path, options.body, options.token)
  } catch (e) {
    if (e instanceof ErrorHttp) throw new ApiError(e.message, e.status)
    throw new ApiError('Ocurrió un error')
  }
}
`,
    "api() usa el servidor simulado",
  ],
]);

// 2) La demo se sirve dentro de /demo-apps/blu/: el enrutador necesita su ruta base.
editar("src/main.tsx", [
  ["<BrowserRouter>", "<BrowserRouter basename={import.meta.env.BASE_URL.replace(/[/]$/, '')}>", "ruta base del enrutador"],
]);

// 3) Las imágenes de /public se piden con la ruta base.
const base = "${import.meta.env.BASE_URL}";
for (const f of ["src/components/AuthLayout.tsx", "src/components/Footer.tsx", "src/components/Header.tsx", "src/pages/Home.tsx"]) {
  editar(f, [['src="/images/logo-blu.jpg"', "src={`" + base + "images/logo-blu.jpg`}", "logo con ruta base"]]);
}
editar("src/data/flavors.ts", [["encodeURI(`/images/helados/${info.file}`)", "encodeURI(`" + base + "images/helados/${info.file}`)", "fotos de sabores con ruta base"]]);

// 4) El visor del portafolio inicia sesión con una cuenta de prueba (botones «Entrar como…»).
editar("src/auth/AuthContext.tsx", [
  ["import { api, getToken, TOKEN_KEY } from '../api.ts'\n", "import { api, getToken, TOKEN_KEY } from '../api.ts'\nimport { entrarSin, reiniciar } from '../demo/servidor.ts'\n", "importa el servidor simulado"],
  [
    "  const start = useCallback((s: Session) => {\n    localStorage.setItem(KEY, s.accessToken)\n    setUser(s.user)\n    setReady(true)\n    return s.user\n  }, [])\n",
    `  const start = useCallback((s: Session) => {
    localStorage.setItem(KEY, s.accessToken)
    setUser(s.user)
    setReady(true)
    return s.user
  }, [])

  // Demo: el visor del portafolio puede iniciar sesión con una cuenta de prueba o reiniciar los datos.
  useEffect(() => {
    ;(globalThis as Record<string, unknown>).__demo = {
      nombre: 'blu',
      entrar: (correo: string) => {
        const s = entrarSin(correo)
        if (!s) return false
        start(s)
        return true
      },
      restaurar: () => {
        reiniciar()
        location.reload()
      },
    }
  }, [start])
`,
    "gancho __demo para el visor",
  ],
]);

// 5) Título y etiqueta de no indexar: es una demostración.
editar("index.html", [
  ["<title>BLU: il gelato del barrio</title>", '<title>BLU: il gelato del barrio · Demo</title>\n    <meta name="robots" content="noindex" />', "título y noindex"],
]);

// 6) Sin la API ni el mapa de Google reales.
const p = JSON.parse(fs.readFileSync("package.json", "utf8"));
p.name = "blu-demo";
p.description = "Demostración del sitio de BLU con datos ficticios (servidor simulado en el navegador). Ver demos-src/README.md.";
fs.writeFileSync("package.json", JSON.stringify(p, null, 2) + "\n");
console.log("✓ package.json");
