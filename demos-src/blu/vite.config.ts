import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Demo de BLU: se sirve dentro del portafolio y usa un servidor simulado en el navegador (src/demo/servidor.ts).
export default defineConfig({
  base: '/demo-apps/blu/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'react', test: /node_modules[\/](react|react-dom|react-router|react-router-dom|scheduler)[\/]/ }],
        },
      },
    },
  },
})
