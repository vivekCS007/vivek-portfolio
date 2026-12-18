import { localStats } from './server/local.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react(), localStats],
  build: { assetsInlineLimit: 0, modulePreload: false, target: 'es2022' },
})
