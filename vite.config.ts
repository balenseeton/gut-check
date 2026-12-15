import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Gut & FODMAP Tracker',
        short_name: 'GutTracker',
        description: 'Personal IBS-D, UC & Weight-Gain Food Database',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          {
            src: 'https://flaticon.com',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})
