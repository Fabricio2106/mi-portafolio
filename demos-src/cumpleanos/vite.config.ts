import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Demo de Registro de invitados: se sirve dentro del portafolio y usa un cliente de Supabase simulado.
export default defineConfig({
  base: '/demo-apps/cumpleanos/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@supabase/supabase-js': path.resolve(import.meta.dirname, 'src/demo/supabase-js.js'),
    },
  },
  build: { chunkSizeWarningLimit: 1200 },
})
