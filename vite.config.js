import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Steam mağaza API'si tarayıcıdan doğrudan isteğe izin vermiyor (CORS).
// /api/steam/... istekleri Steam'e bu proxy üzerinden iletilir.
// Yayında aynı işi netlify.toml içindeki yönlendirme yapar.
const steamProxy = {
  '/api/steam': {
    target: 'https://store.steampowered.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/steam/, '/api'),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: steamProxy },
  preview: { proxy: steamProxy },
})
