import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

const root = fileURLToPath(new URL('./', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '~': root,
      '@': root,
      // The Vue compiler turns a template's `~/assets/…` into an `assets/…` import
      assets: `${root}assets`,
    },
  },
  test: {
    environment: 'happy-dom',
  },
})
