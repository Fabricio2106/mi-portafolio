import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Sitio estático de Vuesax (plantilla Constant), ya compilado: no es código propio.
    "public/webs/**",
    // Demos: el código fuente se mantiene aparte (demos-src/) y lo publicado ya está compilado.
    "demos-src/**",
    "public/demo-apps/**",
  ]),
]);

export default eslintConfig;
