import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@monorepo/ui': resolve(__dirname, '../../packages/ui/index.ts'),
      '@monorepo/styles': resolve(__dirname, '../../styles/index.css'),
    },
  },
})
