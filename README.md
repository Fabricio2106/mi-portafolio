# mi-portafolio

Soy un programador web Full Stack de 22 años y actualmente trabajo en Hannah Lab. Mi principal fortaleza es el frontend, creando interfaces modernas y responsivas. Estoy fortaleciendo mis conocimientos en backend. En este repositorio presento mi portafolio personal, donde comparto mis proyectos, habilidades y crecimiento profesional.

**Sitio publicado:** [fabricio-orihuela.vercel.app](https://fabricio-orihuela.vercel.app)

## Qué incluye

- Presentación, experiencia y educación.
- Cinco proyectos, cada uno con su página de detalle, su repositorio y una demo en línea con datos ficticios: venta de entradas de cine (Cinerama), tienda de aire acondicionado (Seblaza), pedidos para heladería (BLU), registro de invitados y sistema de inventario y ventas (De los Reyes).
- Certificados con su archivo para ver: Claude 101, IT Essentials y DevNet Associate (Cisco Networking Academy).
- Habilidades agrupadas por categoría, con iconos.
- Formulario de contacto (se envía con EmailJS, sin mostrar correo ni teléfono) y enlaces a LinkedIn, X, Instagram y GitHub.
- Diseño responsive, con navegación por teclado. La página principal saca 100 en accesibilidad, buenas prácticas y SEO en Lighthouse.

## Cómo está armado el sitio

- **Página principal (`/`):** una adaptación de la plantilla *Constant* de [Vuesax](https://vuesax.com), con mis datos. Es un sitio estático que vive en `public/webs/constant/` y se muestra en la raíz gracias a una regla de `next.config.ts`. Carga sus componentes visuales desde `vuesax.com` y sus fuentes desde Fontshare, así que necesita conexión a internet.
- **Proyectos (`/proyectos` y `/proyectos/<nombre>`):** una página de detalle por proyecto, con lo que incluye, su stack, su demo y su código. Los datos salen de un solo archivo, `app/data/proyectos.ts`: para agregar un proyecto basta una entrada nueva y su captura en `public/proyectos/`.
- **Visor de demos (`/demos/<nombre>`):** muestra la demo en línea de cada proyecto dentro del portafolio, en un iframe, con un selector de computadora o celular, un aviso sobre los datos y un botón para abrirla en otra pestaña. Las demos son copias de los sistemas con datos ficticios y sin servidor (ver `demos-src/README.md`): no guardan nada y, al recargar, vuelven a su estado inicial. El visor ofrece botones «Entrar como…» con cuentas de prueba.
- **Versión clásica (`/clasico`):** el portafolio anterior, hecho con componentes de React y Tailwind. Se mantiene accesible, pero sin indexar en buscadores.

## Tecnologías

- [Next.js](https://nextjs.org) 16 y [React](https://react.dev) 19
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com) 4
- [lucide-react](https://lucide.dev) y [react-icons](https://react-icons.github.io/react-icons/) para los iconos
- Publicado en [Vercel](https://vercel.com)

## Cómo ejecutarlo en local

Requiere [Node.js](https://nodejs.org) instalado.

```bash
git clone https://github.com/Fabricio2106/mi-portafolio.git
cd mi-portafolio
npm install
npm run dev
```

Luego abre [http://localhost:3000](http://localhost:3000) en el navegador.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Compila el sitio para producción |
| `npm start` | Sirve la versión compilada |
| `npm run lint` | Revisa el código con ESLint |
| `npm run demos` | Compila las demos de `demos-src/` y las copia a `public/demo-apps/` |
| `npm run capturas` | Genera las capturas de `public/proyectos/` a partir de las demos (necesita Chrome o Edge) |

## Estructura

```
app/
  components/   Secciones de la versión clásica (Navbar, Hero, About, Projects, Skills, Contact, Footer)
  data/         Datos de contacto y de los proyectos (proyectos.ts)
  proyectos/    Lista y páginas de detalle de cada proyecto
  demos/        Visor de demos (iframe), una página por proyecto con demo
  globals.css   Colores, fuentes y animaciones
  clasico/      Versión clásica del portafolio (ruta /clasico)
  layout.tsx    Metadatos y estructura base
demos-src/      Código de las demos con datos ficticios (ver demos-src/README.md)
scripts/        construir-demos.mjs y capturas.mjs
public/         Archivos públicos: las capturas, las demos compiladas y los certificados
  webs/constant/  Página principal (plantilla Constant de Vuesax adaptada)
```

## Contacto

- Formulario en [fabricio-orihuela.vercel.app/#contacto](https://fabricio-orihuela.vercel.app/#contacto)
- LinkedIn: [fabricio-figueroa-184985397](https://www.linkedin.com/in/fabricio-figueroa-184985397)
- X: [@FabriX2106](https://x.com/FabriX2106)
- Instagram: [@fabricio_ori21](https://www.instagram.com/fabricio_ori21/)
- GitHub: [Fabricio2106](https://github.com/Fabricio2106)
