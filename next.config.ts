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
