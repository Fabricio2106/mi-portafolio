import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Demo de Seblaza: se sirve dentro del portafolio y usa un cliente de Supabase simulado.
export default defineConfig({
  base: "/demo-apps/seblaza/",
  plugins: [react()],
  resolve: {
    alias: {
      "@supabase/supabase-js": path.resolve(import.meta.dirname, "src/demo/supabase-js.js"),
      "@emailjs/browser": path.resolve(import.meta.dirname, "src/demo/emailjs.js"),
    },
  },
  build: { chunkSizeWarningLimit: 900 },
});
