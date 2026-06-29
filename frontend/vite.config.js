import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// CommunityAid NYC frontend.
//
// - In development (`npm run dev`), Vite serves the app on :5173 and proxies
//   any /api request to the Spring Boot backend on :8080, so there is no CORS
//   setup to worry about.
// - For the demo (`npm run build`), the app is built straight into the
//   backend's static resources folder, so Spring Boot serves everything from
//   a single port (:8080). One command to run, nothing to wire up live.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  build: {
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true,
  },
})
