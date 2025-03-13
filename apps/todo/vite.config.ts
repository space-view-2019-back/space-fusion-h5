import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { defineConfig } from 'vite'

const pathSrc = resolve(__dirname, 'src')

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': pathSrc,
      '@monorepo/utils': resolve(__dirname, '../../utils/index.ts'),
      '@monorepo/ui': resolve(__dirname, '../../packages/ui/index.ts'),
      '@monorepo/styles': resolve(__dirname, '../../styles/index.css'),
    },
  },
})
