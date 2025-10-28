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
import { lazyImport, VxeResolver } from 'vite-plugin-lazy-import'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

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
    // 添加基础路径配置
    base: '/sf-oa/',
    resolve: {
      alias: {
        '@': pathSrc,
        '@monorepo/auth': resolve(__dirname, '../../packages/auth'),
        '@monorepo/utils': resolve(__dirname, '../../packages/utils'),
        '@monorepo/ui': resolve(__dirname, '../../packages/ui'),
        '@monorepo/styles': resolve(
          __dirname,
          '../../packages/styles/index.css'
        ),
        '@monorepo/svgIcon': resolve(__dirname, '../../packages/svgIcon'),
        '@planManage': resolve(__dirname, '../planManage/src'),
        '@workFlow': resolve(__dirname, '../workFlow/src'),
        '@oa': resolve(__dirname, 'src'),
        '@common': resolve(__dirname, '../common'),
        '@satManager': resolve(__dirname, '../satManager/src'),
        '@bizOps': resolve(__dirname, '../bizOps/src'),
      },
    },
    server: {
      // 允许IP访问
      host: '0.0.0.0',
      // 应用端口 (默认:3000)
      port: Number(env.VITE_APP_OA_PORT),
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
      vue(),
      tailwindcss(),
      // jsx、tsx语法支持
      vueJsx(),
      // 自动导入参考： https://github.com/sxzz/element-plus-best-practices/blob/main/vite.config.ts
      AutoImport({
        // 自动导入 Vue 相关函数，如：ref, reactive, toRef 等
        imports: ['vue', '@vueuse/core', 'pinia', 'vue-router'],
        resolvers: [
          // 自动导入图标组件
          IconsResolver({}),
          // 自动导入 Element Plus 相关函数，如：ElMessage, ElMessageBox... (带样式)
          ElementPlusResolver(),
        ],
        // 是否在 vue 模板中自动导入
        vueTemplate: true,
      }),
      Components({
        resolvers: [
          // 自动注册图标组件
          IconsResolver({
            enabledCollections: ['ep'],
          }),
          // 自动导入 Element Plus 组件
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
      lazyImport({
        resolvers: [
          VxeResolver({
            libraryName: 'vxe-table',
          }),
          VxeResolver({
            libraryName: 'vxe-pc-ui',
          }),
        ],
      }),
      /* VueDevTools({
        openInEditorHost: `http://localhost:${env.VITE_APP_PORT}`,
      }), */
    ],
    // 预加载项目必需的组件
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        '@vueuse/core',
        'sortablejs',
        'path-to-regexp',
        'echarts',
        'path-browserify',
      ],
    },
    // 构建配置
    build: {
      outDir: 'dist_oa',
      chunkSizeWarningLimit: 2000, // 消除打包大小超过500kb警告
      minify: 'terser', // Vite 2.6.x 以上需要配置 minify: "terser", terserOptions 才能生效
      terserOptions: {
        compress: {
          keep_infinity: true, // 防止 Infinity 被压缩成 1/0，这可能会导致 Chrome 上的性能问题
          drop_console: true, // 生产环境去除 console
          drop_debugger: true, // 生产环境去除 debugger
        },
        format: {
          comments: false, // 删除注释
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
          // 手动分块配置
          manualChunks: (id) => {
            // 基础库分块
            if (
              id.includes('node_modules/vue/') ||
              id.includes('node_modules/@vue/') ||
              id.includes('node_modules/vue-router/') ||
              id.includes('node_modules/pinia/')
            ) {
              return 'vue-vendor'
            }

            // Element Plus相关分块
            if (
              id.includes('node_modules/element-plus/') ||
              id.includes('node_modules/@element-plus/')
            ) {
              return 'element-plus'
            }

            // VXE相关分块
            if (
              id.includes('node_modules/vxe-table/') ||
              id.includes('node_modules/vxe-pc-ui/')
            ) {
              return 'vxe-ui'
            }

            // VueUse相关分块
            if (id.includes('node_modules/@vueuse/')) {
              return 'vue-use'
            }

            // PDF相关分块
            // if (id.includes('node_modules/vue3-pdf-app/')) {
            //   return 'pdf-lib'
            // }

            // 其他常用工具库分块
            if (
              id.includes('node_modules/axios/') ||
              id.includes('node_modules/lodash/') ||
              id.includes('node_modules/dayjs/')
            ) {
              return 'utils'
            }

            // 动画相关库分块
            if (
              id.includes('node_modules/animate.css/') ||
              id.includes('node_modules/@formkit/auto-animate/')
            ) {
              return 'animations'
            }

            // 其他第三方库分块
            if (id.includes('node_modules/')) {
              // 排除vue3-pdf-app，它会通过动态导入加载
              // if (id.includes('vue3-pdf-app')) {
              //   return 'pdf-lib'
              // }

              // 将大型库单独分块
              if (id.includes('three/')) {
                return 'three-lib'
              }

              if (id.includes('echarts/')) {
                return 'echarts-lib'
              }

              return 'vendor'
            }
          },
        },
      },
      commonjsOptions: {
        transformMixedEsModules: true,
      },
    },
    define: {
      __APP_INFO__: JSON.stringify(__APP_INFO__),
      ...generateEnvDefines(env),
    },
  }
})
