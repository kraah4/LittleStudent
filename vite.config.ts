/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }
const buildInfo = JSON.parse(readFileSync(new URL('./build-info.json', import.meta.url), 'utf8')) as { build: string }

// Relativní base: aplikace pak funguje na GitHub Pages pod libovolným názvem repozitáře
// (https://<uživatel>.github.io/<repo>/) i lokálně, bez úprav konfigurace.
export default defineConfig({
  base: './',
  // Verze a build se vkládají při sestavení – v aplikaci jsou vidět v Nastavení → O aplikaci.
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __APP_BUILD__: JSON.stringify(buildInfo.build),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Novou verzi nasazuje aplikace sama, až když dítě není uprostřed cvičení (src/services/appUpdate.ts).
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        name: 'Malý školák',
        short_name: 'Školák',
        description: 'Procvičování pro malé školáky – sčítání a odčítání a další.',
        lang: 'cs',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FFF8EC',
        theme_color: '#7C5CFF',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Fonty a všechny assety do precache, aby aplikace běžela kompletně offline.
        // Včetně fotek stromů (jpg), jinak by poznávání stromů offline ukazovalo jen náhradní emoji.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,jpg}'],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
