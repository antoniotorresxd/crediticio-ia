import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En desarrollo (npm run dev) las peticiones a /api se redirigen al backend local.
// En Docker, nginx hace este mismo proxy hacia el servicio "api".
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1000 },
  server: {
    proxy: { '/api': 'http://localhost:5000' },
  },
})
