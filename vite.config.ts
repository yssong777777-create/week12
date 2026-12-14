import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api/mafra': {
        target: 'http://211.237.50.150:7080',
        changeOrigin: true,
        rewrite: () =>
          '/openapi/sample/xml/Grid_20151029000000000273_1/1/5',
      },
    },
  },
})
