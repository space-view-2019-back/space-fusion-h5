import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

// import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['**/*.vue', '**/*.ts'],
      beforeWriteFile: (filePath, content) => {
        return {
          filePath,
          content,
        }
      },
    }),
    // createSvgIconsPlugin({
    //   // 指定需要缓存的图标文件夹
    //   iconDirs: [
    //     resolve(__dirname, 'src/icons'),
    //     resolve(__dirname, '../../packages/icons/src/icons'),
    //   ],
    //   // 指定symbolId格式
    //   symbolId: 'icon-[dir]-[name]',
    // }),
  ],
  resolve: {
    alias: {
      '@monorepo/svgIcon': resolve(__dirname, '../svgIcon'),
      '@monorepo/utils': resolve(__dirname, '../../utils'),
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'index.ts'),
      name: 'MonorepoUI',
      fileName: 'monorepo-ui',
    },
    rollupOptions: {
      external: ['vue', 'element-plus', '@monorepo/svgIcon'],
      output: {
        globals: {
          vue: 'Vue',
          'element-plus': 'ElementPlus',
          '@monorepo/svgIcon': 'MonorepoIcons',
        },
      },
    },
  },
})
