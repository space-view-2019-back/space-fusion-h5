import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import IconsResolver from 'unplugin-icons/resolver'
import Icons from 'unplugin-icons/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { ConfigEnv, defineConfig, loadEnv, UserConfig } from 'vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

import { getSharedAliases } from '../common/vite-config'
import { dependencies, name, version } from './package.json'

/** 平台的名称、版本、运行所需的`node`版本、依赖、构建时间的类型提示 */
const __APP_INFO__ = {
  pkg: { name, version, dependencies },
}

/** 自动生成环境变量映射的函数 */
function generateEnvDefines(env: Record<string, string>) {
  const defines: Record<string, string> = {}

  // 遍历环境变量，自动生成 import.meta.env.XXX 的映射
  Object.keys(env).forEach((key) => {
    if (key.startsWith('VITE_')) {
      defines[`import.meta.env.${key}`] = JSON.stringify(env[key])
    }
  })

  return defines
}

const pathSrc = resolve(__dirname, 'src')
//  https://cn.vitejs.dev/config
export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, '../../')
  return {
    base: '/sf-sat/',
    resolve: {
      alias: {
        '@': pathSrc,
        // satellite.js v7 wasm 分支的构建端封堵（与下方 optimizeDeps.exclude 的
        // dev 端策略配套）：dist/index.js 静态再导出 wasm 分支，内部
        // await import('#wasm-*') 经包内 imports 映射命中 wasm-build/*.js；
        // pthreads 变体含 top-level await 且 new Worker(new URL(自身))，
        // Vite 将其按 worker 入口以 iife 打包 → 构建直接失败。
        // 本项目仅用纯 JS SGP4，两个 wasm 入口别名到桩模块，
        // 使 wasm-build/* 彻底不进入任何打包图（误调用会抛明确错误）。
        '#wasm-single-thread': resolve(__dirname, 'src/stubs/satellite-wasm.js'),
        '#wasm-multi-thread': resolve(__dirname, 'src/stubs/satellite-wasm.js'),
        ...getSharedAliases(),
      },
    },
    server: {
      // 允许IP访问
      host: '0.0.0.0',
      // 应用端口 (默认:3000)
      port: Number(env.VITE_APP_SAT_MANAGER_PORT),
      // 运行是否自动打开浏览器
      open: false,
      // proxy: {
      //   /** 代理前缀为 /dev-api 的请求  */
      //   [env.VITE_APP_BASE_API]: {
      //     changeOrigin: true,
      //     // 接口地址
      //     target: env.VITE_APP_API_URL,
      //     rewrite: (path) =>
      //       path.replace(new RegExp('^' + env.VITE_APP_BASE_API), ''),
      //   },
      // },
    },
    plugins: [
      nodePolyfills({
        include: ['buffer', 'process', 'stream', 'util'],
        globals: { Buffer: true, process: true, global: true },
      }),
      vue(),
      tailwindcss(),
      // jsx、tsx语法支持
      vueJsx(),
      // 自动导入参考： https://github.com/sxzz/element-plus-best-practices/blob/main/vite.config.ts
      AutoImport({
        resolvers: [
          // 自动导入图标组件
          IconsResolver({}),
          ElementPlusResolver(),
        ],
      }),
      Components({
        resolvers: [
          // 自动注册图标组件
          IconsResolver({
            enabledCollections: ['ep'],
          }),
          ElementPlusResolver(),
        ],
        // 避免组件名称冲突
        directoryAsNamespace: true,
      }),
      Icons({
        // 自动安装图标库
        autoInstall: true,
      }),
      createSvgIconsPlugin({
        // 只指定 icons 包中的图标目录
        iconDirs: [
          resolve(__dirname, 'src/assets/icons'),
          resolve(__dirname, '../common/assets/icons'),
        ],
        // 指定symbolId格式
        symbolId: 'icon-[dir]-[name]',
      }),
    ],
    // 预加载项目必需的组件
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        '@vueuse/core',
        'path-to-regexp',
        'path-browserify',
        // three/topojson-client 仅在懒加载的 dashboard 路由中引用，
        // 必须显式声明预构建，避免运行时才发现依赖触发重新优化（504 Outdated Optimize Dep）
        'three',
        'topojson-client',
      ],
      // satellite.js 同样仅懒加载路由引用，但其 v7 带可选 wasm：运行时动态
      // import('#wasm-*') → .wasm。若走 include 预打包，esbuild 会沿该动态 import
      // 拉入 .wasm 而报“No loader for .wasm”，故改用 exclude 由 Vite 原生 ESM 直出：
      // 既避免运行时才发现依赖触发的 504，又不触碰从未执行的 wasm 分支（本实现仅用 JS 版 SGP4）。
      exclude: ['satellite.js'],
    },
    // 构建配置
    build: {
      outDir: 'dist_sat',
      chunkSizeWarningLimit: 2000,
      minify: 'terser',
      terserOptions: {
        compress: {
          keep_infinity: true,
          drop_console: true,
          drop_debugger: true,
          pure_funcs: [
            'console.log',
            'console.info',
            'console.debug',
            'console.warn',
          ], // 移除所有console
        },
        format: {
          comments: false,
        },
      },
      rollupOptions: {
        output: {
          // 用于从入口点创建的块的打包输出格式[name]表示文件名,[hash]表示该文件内容hash值
          entryFileNames: 'js/[name].[hash].js',
          // 用于命名代码拆分时创建的共享块的输出命名
          chunkFileNames: 'js/[name].[hash].js',
          // 用于输出静态资源的命名，[ext]表示文件扩展名
          assetFileNames: (assetInfo: any) => {
            const info = assetInfo.name.split('.')
            let extType = info[info.length - 1]
            // console.log('文件信息', assetInfo.name)
            if (
              /\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/i.test(assetInfo.name)
            ) {
              extType = 'media'
            } else if (/\.(png|jpe?g|gif|svg)(\?.*)?$/.test(assetInfo.name)) {
              extType = 'img'
            } else if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/i.test(assetInfo.name)) {
              extType = 'fonts'
            }
            return `${extType}/[name].[hash].[ext]`
          },
          // 交给 Rollup 自动拆包，避免手动分块把 Vue 运行时拆成循环依赖。
        },
      },
      // 启用/禁用 CSS 代码拆分
      cssCodeSplit: true,
      // 构建后是否生成 source map 文件
      sourcemap: false,
      // 启用/禁用 gzip 压缩大小报告
      reportCompressedSize: false,
    },
    define: {
      __APP_INFO__: JSON.stringify(__APP_INFO__),
      ...generateEnvDefines(env),
    },
  }
})
