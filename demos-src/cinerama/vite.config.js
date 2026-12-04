import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Versión de DEMOSTRACIÓN de Cinerama para el portafolio: es el mismo front-end del sistema real,
// pero `@supabase/supabase-js` se reemplaza por un cliente simulado (src/demo/supabase-js.js) que
// guarda datos ficticios en el navegador. No se conecta a ningún servidor.
export default defineConfig({
  // Se sirve desde el propio portafolio: https://<sitio>/demo-apps/cinerama/
  base: '/demo-apps/cinerama/',
  plugins: [react()],
  resolve: {
    alias: {
      '@supabase/supabase-js': path.resolve(import.meta.dirname, 'src/demo/supabase-js.js'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (/node_modules\/(react-router|react-router-dom)\//.test(id)) return 'router'
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return 'animacion'
          if (id.includes('@radix-ui')) return 'radix'
          return undefined
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
})
