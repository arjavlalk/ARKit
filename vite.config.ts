import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'ARKit — Local Browser Toolbox',
        short_name: 'ARKit',
        description: 'Every file, image, PDF, code, media, and everyday utility running 100% locally in your browser.',
        theme_color: '#4f46e5',
        background_color: '#0d1117',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globIgnores: ['**/ort-wasm*', '**/*background-removal*', '**/ffmpeg*']
      }
    })
  ],
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util', '@imgly/background-removal']
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react'],
          pdf: ['pdf-lib'],
          zip: ['jszip'],
          markup: ['marked', 'katex', 'diff', 'js-yaml', 'fast-xml-parser', 'qrcode']
        }
      }
    }
  }
});
