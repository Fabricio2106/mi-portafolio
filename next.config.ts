import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // La versión Vuesax vive en public/webs/constant/ y es un sitio estático aparte.
  // Sin esto, Next quita la barra final y se rompen las rutas relativas de esa página.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return {
      // La página principal (/) muestra la versión Vuesax, sin cambiar la dirección.
      // La versión anterior del portafolio quedó en /clasico.
      beforeFiles: [
        {
          source: "/",
          destination: "/webs/constant/index.html",
        },
      ],
      afterFiles: [
        {
          source: "/webs/:path*/",
          destination: "/webs/:path*/index.html",
        },
        // Las demos son aplicaciones de una sola página con su propio enrutador (public/demo-apps/).
        // Un archivo que existe (scripts, imágenes) se sirve tal cual; cualquier otra ruta, como
        // /demo-apps/cinerama/admin, devuelve su index.html para que la aplicación la resuelva.
        {
          source: "/demo-apps/cinerama/:path*",
          destination: "/demo-apps/cinerama/index.html",
        },
        {
          source: "/demo-apps/seblaza/:path*",
          destination: "/demo-apps/seblaza/index.html",
        },
        {
          source: "/demo-apps/blu/:path*",
          destination: "/demo-apps/blu/index.html",
        },
        {
          source: "/demo-apps/cumpleanos/:path*",
          destination: "/demo-apps/cumpleanos/index.html",
        },
        {
          source: "/demo-apps/losreyes/:path*",
          destination: "/demo-apps/losreyes/index.html",
        },
      ],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
