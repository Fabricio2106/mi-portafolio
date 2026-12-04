# Demos del portafolio

Cada proyecto con demo vive aquí como una copia de su front-end, adaptada para funcionar **sin servidor
y con datos ficticios**. Se compilan con Vite y el resultado se publica en `public/demo-apps/<demo>/`,
dentro del propio portafolio.

Se hace así porque los sistemas desplegados (en Vercel) leen y escriben datos reales en Supabase, y no
es conveniente que cualquier visitante vea o modifique eso.

## Cómo funciona

- **`compartido/supabase-simulado.js`** imita la parte de `@supabase/supabase-js` que usan los proyectos:
  consultas con filtros y relaciones, funciones del servidor (RPC), sesión, almacenamiento y canales.
  Trabaja solo en memoria y **no guarda nada**: cada visitante parte de los mismos datos ficticios, puede
  registrarse, comprar o editar, y al recargar la página todo vuelve al inicio (botón «Reiniciar demo»
  del visor). Con la opción `persistir: true` guardaría el estado en `localStorage`.
- **`compartido/imagenes.js`** genera carteles, banners y fotos de producto como SVG, para no usar
  imágenes de terceros ni de la empresa real.
- Cada demo tiene su `src/demo/` con las **tablas, los datos de partida y las funciones del servidor**
  reescritas en JavaScript a partir del SQL del sistema real. En `vite.config.js`, un alias cambia
  `@supabase/supabase-js` por el cliente simulado, así que el código de la aplicación casi no cambia.
- **Proyectos que no usan Supabase** (BLU con `fetch`, De los Reyes con `axios`) llevan en `src/demo/` un
  servidor simulado que responde en el navegador lo que respondería su API (mismas reglas y mensajes de
  error, datos ficticios y en memoria). BLU reemplaza la función `api()`; De los Reyes registra un
  adaptador de `axios`. En ambos, el visor entra con `__demo.entrar(correo)`.
- **`adaptar.mjs`** (en cada demo) documenta los cambios hechos sobre el código original: ruta base del
  enrutador, datos de la empresa de ejemplo, rutas absolutas a archivos, etc. Se ejecutó una sola vez
  sobre una copia limpia; no es re-ejecutable.

## Cuentas de prueba

| Demo | Rol | Correo | Contraseña |
| --- | --- | --- | --- |
| Cinerama | Cliente | `cliente@demo.test` | `demo1234` |
| Cinerama | Administración | `admin@demo.test` | `demo1234` |
| Cinerama | Boletería | `boleteria@demo.test` | `demo1234` |
| Seblaza | Cliente | `cliente@demo.test` | `demo1234` |
| Seblaza | Administración | `admin@demo.test` | `demo1234` |
| BLU | Cliente | `cliente@demo.test` | `demo1234` |
| Registro de invitados | Administración | `admin@demo.test` | `demo1234` |
| De los Reyes | Administración | `admin@demo.test` | `demo1234` |
| De los Reyes | Trabajador | `trabajador@demo.test` | `demo1234` |

En BLU, el código de 6 dígitos que el sistema real manda por correo (al crear una cuenta o recuperar la
contraseña) aparece en un aviso «Correo simulado» dentro de la demo: no sale ningún correo.

## Comandos

```bash
npm run demos              # compila todas y copia el resultado a public/demo-apps/
npm run demos -- cinerama  # solo una
node --test demos-src/compartido/supabase-simulado.test.mjs   # pruebas del cliente simulado
```

Vercel no compila las demos: lo que está en `public/demo-apps/` se guarda en git. Después de cambiar
algo en `demos-src/`, hay que correr `npm run demos` y subir también el resultado.

## Agregar una demo

1. Copiar el front-end del proyecto a `demos-src/<demo>/` (sin `.env`, sin SQL ni datos reales).
2. En su `vite.config.js`: `base: "/demo-apps/<demo>/"` y el alias de `@supabase/supabase-js`
   hacia `src/demo/supabase-js.js`.
3. Pasarle a `<BrowserRouter>` / `createBrowserRouter` el `basename` desde `import.meta.env.BASE_URL`,
   y prefijar con `import.meta.env.BASE_URL` los archivos de `public/` que se llamen con ruta absoluta.
4. Escribir `src/demo/configuracion.js` (datos de partida, relaciones, funciones del servidor).
5. Reemplazar cualquier dato real (nombres, teléfonos, correos, fotos de personas).
6. Agregar la regla de `rewrites` en `next.config.ts` y la entrada (`demo`, `cuentasDemo`, `almacenDemo`)
   en `app/data/proyectos.ts`.

## Capturas de los proyectos

`npm run capturas` abre cada demo con un navegador sin ventana y guarda `public/proyectos/<demo>.png` y
`.webp` (1280 × 720), las imágenes que usan las páginas de proyectos y la portada. Sale igual cada vez
porque la demo parte siempre de los mismos datos. Si no encuentra Chrome o Edge: `CHROME_PATH="ruta" npm run capturas`.
Al agregar un proyecto con demo en `app/data/proyectos.ts`, el script lo toma solo. Si el proyecto indica
`capturaComo` (rol de una cuenta de prueba), la captura es de la pantalla de esa cuenta en vez del inicio
(p. ej. el panel de administración).
