// vite.config.ts
import tailwindcss from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/@tailwindcss+vite@4.1.10_vite@5.4.19/node_modules/@tailwindcss/vite/dist/index.mjs";
import vue from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/@vitejs+plugin-vue@5.2.4_vite@5.4.19_vue@3.5.17/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import vueJsx from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/@vitejs+plugin-vue-jsx@4.2.0_vite@5.4.19_vue@3.5.17/node_modules/@vitejs/plugin-vue-jsx/dist/index.mjs";
import { resolve } from "path";
import AutoImport from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/unplugin-auto-import@0.17.8_@vueuse+core@10.11.1/node_modules/unplugin-auto-import/dist/vite.js";
import IconsResolver from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/unplugin-icons@0.18.5_@vue+compiler-sfc@3.5.17/node_modules/unplugin-icons/dist/resolver.js";
import Icons from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/unplugin-icons@0.18.5_@vue+compiler-sfc@3.5.17/node_modules/unplugin-icons/dist/vite.js";
import { ElementPlusResolver } from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/unplugin-vue-components@0.26.0_vue@3.5.17/node_modules/unplugin-vue-components/dist/resolvers.js";
import Components from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/unplugin-vue-components@0.26.0_vue@3.5.17/node_modules/unplugin-vue-components/dist/vite.js";
import { defineConfig, loadEnv } from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/vite@5.4.19_@types+node@22.15.32_sass@1.50.1_terser@5.43.1/node_modules/vite/dist/node/index.js";
import { lazyImport, VxeResolver } from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/vite-plugin-lazy-import@1.0.7/node_modules/vite-plugin-lazy-import/dist/index.cjs";
import { createSvgIconsPlugin } from "file:///D:/codes/H5-SpaceFusion/node_modules/.pnpm/vite-plugin-svg-icons@2.0.1_vite@5.4.19/node_modules/vite-plugin-svg-icons/dist/index.mjs";

// package.json
var name = "@monorepo/auth-center";
var version = "2.12.0";
var dependencies = {
  "@monorepo/ui": "workspace:*"
};

// vite.config.ts
var __vite_injected_original_dirname = "D:\\codes\\H5-SpaceFusion\\apps\\authCenter";
var __APP_INFO__ = {
  pkg: { name, version, dependencies }
};
function generateEnvDefines(env) {
  const defines = {};
  Object.keys(env).forEach((key) => {
    if (key.startsWith("VITE_")) {
      defines[`import.meta.env.${key}`] = JSON.stringify(env[key]);
    }
  });
  return defines;
}
var pathSrc = resolve(__vite_injected_original_dirname, "src");
var vite_config_default = defineConfig(({ mode }) => {
  const env = loadEnv(mode, "../../");
  return {
    resolve: {
      alias: {
        "@": pathSrc,
        "@monorepo/auth": resolve(__vite_injected_original_dirname, "../../packages/auth"),
        "@monorepo/utils": resolve(__vite_injected_original_dirname, "../../utils"),
        "@monorepo/ui": resolve(__vite_injected_original_dirname, "../../packages/ui"),
        "@monorepo/styles": resolve(__vite_injected_original_dirname, "../../styles/index.css"),
        "@monorepo/svgIcon": resolve(__vite_injected_original_dirname, "../../packages/svgIcon")
      }
    },
    server: {
      // 允许IP访问
      host: "0.0.0.0",
      // 应用端口 (默认:3000)
      port: Number(env.VITE_APP_AUTH_PORT),
      // 运行是否自动打开浏览器
      open: false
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
        imports: ["vue", "@vueuse/core", "pinia", "vue-router"],
        resolvers: [
          // 自动导入图标组件
          IconsResolver({}),
          // 自动导入 Element Plus 相关函数，如：ElMessage, ElMessageBox... (带样式)
          ElementPlusResolver()
        ],
        // 是否在 vue 模板中自动导入
        vueTemplate: true
      }),
      Components({
        resolvers: [
          // 自动注册图标组件
          IconsResolver({
            enabledCollections: ["ep"]
          }),
          // 自动导入 Element Plus 组件
          ElementPlusResolver()
        ],
        // 指定自定义组件位置(默认:src/components)
        dirs: ["src/components", "src/**/components"],
        // 指定自动导入组件TS类型声明文件路径
        dts: "src/types/components.d.ts",
        // 避免组件名称冲突
        directoryAsNamespace: true
      }),
      Icons({
        // 自动安装图标库
        autoInstall: true
      }),
      createSvgIconsPlugin({
        // 只指定 icons 包中的图标目录
        iconDirs: [resolve(__vite_injected_original_dirname, "src/assets/icons")],
        // 指定symbolId格式
        symbolId: "icon-[dir]-[name]"
      }),
      lazyImport({
        resolvers: [
          VxeResolver({
            libraryName: "vxe-table"
          }),
          VxeResolver({
            libraryName: "vxe-pc-ui"
          })
        ]
      })
      /* VueDevTools({
        openInEditorHost: `http://localhost:${env.VITE_APP_PORT}`,
      }), */
    ],
    // 预加载项目必需的组件
    optimizeDeps: {
      include: [
        "vue",
        "vue-router",
        "pinia",
        "axios",
        "@vueuse/core",
        "sortablejs",
        "path-to-regexp",
        "echarts",
        "path-browserify"
      ]
    },
    // 构建配置
    build: {
      outDir: "dist_auth",
      chunkSizeWarningLimit: 2e3,
      minify: "terser",
      terserOptions: {
        compress: {
          keep_infinity: true,
          drop_console: true,
          drop_debugger: true,
          pure_funcs: [
            "console.log",
            "console.info",
            "console.debug",
            "console.warn"
          ]
          // 移除所有console
        },
        format: {
          comments: false
        }
      },
      rollupOptions: {
        output: {
          // 用于从入口点创建的块的打包输出格式[name]表示文件名,[hash]表示该文件内容hash值
          entryFileNames: "js/[name].[hash].js",
          // 用于命名代码拆分时创建的共享块的输出命名
          chunkFileNames: "js/[name].[hash].js",
          // 用于输出静态资源的命名，[ext]表示文件扩展名
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split(".");
            let extType = info[info.length - 1];
            if (/\.(mp4|webm|ogg|mp3|wav|flac|aac)(\?.*)?$/i.test(assetInfo.name)) {
              extType = "media";
            } else if (/\.(png|jpe?g|gif|svg)(\?.*)?$/.test(assetInfo.name)) {
              extType = "img";
            } else if (/\.(woff2?|eot|ttf|otf)(\?.*)?$/i.test(assetInfo.name)) {
              extType = "fonts";
            }
            return `${extType}/[name].[hash].[ext]`;
          },
          // 手动分块配置
          manualChunks: (id) => {
            if (id.includes("node_modules/vue/") || id.includes("node_modules/@vue/") || id.includes("node_modules/vue-router/") || id.includes("node_modules/pinia/")) {
              return "vue-vendor";
            }
            if (id.includes("node_modules/element-plus/") || id.includes("node_modules/@element-plus/")) {
              return "element-plus";
            }
            if (id.includes("node_modules/vxe-table/") || id.includes("node_modules/vxe-pc-ui/")) {
              return "vxe-ui";
            }
            if (id.includes("node_modules/@vueuse/")) {
              return "vue-use";
            }
            if (id.includes("node_modules/axios/") || id.includes("node_modules/lodash/") || id.includes("node_modules/dayjs/")) {
              return "utils";
            }
            if (id.includes("node_modules/animate.css/") || id.includes("node_modules/@formkit/auto-animate/")) {
              return "animations";
            }
            if (id.includes("node_modules/")) {
              if (id.includes("three/")) {
                return "three-lib";
              }
              if (id.includes("echarts/")) {
                return "echarts-lib";
              }
              return "vendor";
            }
          }
        }
      },
      // 启用/禁用 CSS 代码拆分
      cssCodeSplit: true,
      // 构建后是否生成 source map 文件
      sourcemap: false,
      // 启用/禁用 gzip 压缩大小报告
      reportCompressedSize: false
    },
    define: {
      __APP_INFO__: JSON.stringify(__APP_INFO__),
      ...generateEnvDefines(env)
    }
  };
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicGFja2FnZS5qc29uIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRDpcXFxcY29kZXNcXFxcSDUtU3BhY2VGdXNpb25cXFxcYXBwc1xcXFxhdXRoQ2VudGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJEOlxcXFxjb2Rlc1xcXFxINS1TcGFjZUZ1c2lvblxcXFxhcHBzXFxcXGF1dGhDZW50ZXJcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Q6L2NvZGVzL0g1LVNwYWNlRnVzaW9uL2FwcHMvYXV0aENlbnRlci92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSdcbmltcG9ydCB2dWUgZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlJ1xuaW1wb3J0IHZ1ZUpzeCBmcm9tICdAdml0ZWpzL3BsdWdpbi12dWUtanN4J1xuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ3BhdGgnXG5pbXBvcnQgQXV0b0ltcG9ydCBmcm9tICd1bnBsdWdpbi1hdXRvLWltcG9ydC92aXRlJ1xuaW1wb3J0IEljb25zUmVzb2x2ZXIgZnJvbSAndW5wbHVnaW4taWNvbnMvcmVzb2x2ZXInXG5pbXBvcnQgSWNvbnMgZnJvbSAndW5wbHVnaW4taWNvbnMvdml0ZSdcbmltcG9ydCB7IEVsZW1lbnRQbHVzUmVzb2x2ZXIgfSBmcm9tICd1bnBsdWdpbi12dWUtY29tcG9uZW50cy9yZXNvbHZlcnMnXG5pbXBvcnQgQ29tcG9uZW50cyBmcm9tICd1bnBsdWdpbi12dWUtY29tcG9uZW50cy92aXRlJ1xuaW1wb3J0IHsgQ29uZmlnRW52LCBkZWZpbmVDb25maWcsIGxvYWRFbnYsIFVzZXJDb25maWcgfSBmcm9tICd2aXRlJ1xuaW1wb3J0IHsgbGF6eUltcG9ydCwgVnhlUmVzb2x2ZXIgfSBmcm9tICd2aXRlLXBsdWdpbi1sYXp5LWltcG9ydCdcbmltcG9ydCB7IGNyZWF0ZVN2Z0ljb25zUGx1Z2luIH0gZnJvbSAndml0ZS1wbHVnaW4tc3ZnLWljb25zJ1xuXG5pbXBvcnQgeyBkZXBlbmRlbmNpZXMsIG5hbWUsIHZlcnNpb24gfSBmcm9tICcuL3BhY2thZ2UuanNvbidcblxuLyoqIFx1NUU3M1x1NTNGMFx1NzY4NFx1NTQwRFx1NzlGMFx1MzAwMVx1NzI0OFx1NjcyQ1x1MzAwMVx1OEZEMFx1ODg0Q1x1NjI0MFx1OTcwMFx1NzY4NGBub2RlYFx1NzI0OFx1NjcyQ1x1MzAwMVx1NEY5RFx1OEQ1Nlx1MzAwMVx1Njc4NFx1NUVGQVx1NjVGNlx1OTVGNFx1NzY4NFx1N0M3Qlx1NTc4Qlx1NjNEMFx1NzkzQSAqL1xuY29uc3QgX19BUFBfSU5GT19fID0ge1xuICBwa2c6IHsgbmFtZSwgdmVyc2lvbiwgZGVwZW5kZW5jaWVzIH0sXG59XG5cbi8qKiBcdTgxRUFcdTUyQThcdTc1MUZcdTYyMTBcdTczQUZcdTU4ODNcdTUzRDhcdTkxQ0ZcdTY2MjBcdTVDMDRcdTc2ODRcdTUxRkRcdTY1NzAgKi9cbmZ1bmN0aW9uIGdlbmVyYXRlRW52RGVmaW5lcyhlbnY6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4pIHtcbiAgY29uc3QgZGVmaW5lczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9XG5cbiAgLy8gXHU5MDREXHU1Mzg2XHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXHVGRjBDXHU4MUVBXHU1MkE4XHU3NTFGXHU2MjEwIGltcG9ydC5tZXRhLmVudi5YWFggXHU3Njg0XHU2NjIwXHU1QzA0XG4gIE9iamVjdC5rZXlzKGVudikuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgaWYgKGtleS5zdGFydHNXaXRoKCdWSVRFXycpKSB7XG4gICAgICBkZWZpbmVzW2BpbXBvcnQubWV0YS5lbnYuJHtrZXl9YF0gPSBKU09OLnN0cmluZ2lmeShlbnZba2V5XSlcbiAgICB9XG4gIH0pXG5cbiAgcmV0dXJuIGRlZmluZXNcbn1cblxuY29uc3QgcGF0aFNyYyA9IHJlc29sdmUoX19kaXJuYW1lLCAnc3JjJylcbi8vICBodHRwczovL2NuLnZpdGVqcy5kZXYvY29uZmlnXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9OiBDb25maWdFbnYpOiBVc2VyQ29uZmlnID0+IHtcbiAgY29uc3QgZW52ID0gbG9hZEVudihtb2RlLCAnLi4vLi4vJylcbiAgcmV0dXJuIHtcbiAgICByZXNvbHZlOiB7XG4gICAgICBhbGlhczoge1xuICAgICAgICAnQCc6IHBhdGhTcmMsXG4gICAgICAgICdAbW9ub3JlcG8vYXV0aCc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vcGFja2FnZXMvYXV0aCcpLFxuICAgICAgICAnQG1vbm9yZXBvL3V0aWxzJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi91dGlscycpLFxuICAgICAgICAnQG1vbm9yZXBvL3VpJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi9wYWNrYWdlcy91aScpLFxuICAgICAgICAnQG1vbm9yZXBvL3N0eWxlcyc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vc3R5bGVzL2luZGV4LmNzcycpLFxuICAgICAgICAnQG1vbm9yZXBvL3N2Z0ljb24nOiByZXNvbHZlKF9fZGlybmFtZSwgJy4uLy4uL3BhY2thZ2VzL3N2Z0ljb24nKSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzZXJ2ZXI6IHtcbiAgICAgIC8vIFx1NTE0MVx1OEJCOElQXHU4QkJGXHU5NUVFXG4gICAgICBob3N0OiAnMC4wLjAuMCcsXG4gICAgICAvLyBcdTVFOTRcdTc1MjhcdTdBRUZcdTUzRTMgKFx1OUVEOFx1OEJBNDozMDAwKVxuICAgICAgcG9ydDogTnVtYmVyKGVudi5WSVRFX0FQUF9BVVRIX1BPUlQpLFxuICAgICAgLy8gXHU4RkQwXHU4ODRDXHU2NjJGXHU1NDI2XHU4MUVBXHU1MkE4XHU2MjUzXHU1RjAwXHU2RDRGXHU4OUM4XHU1NjY4XG4gICAgICBvcGVuOiBmYWxzZSxcbiAgICAgIC8vIHByb3h5OiB7XG4gICAgICAvLyAgIC8qKiBcdTRFRTNcdTc0MDZcdTUyNERcdTdGMDBcdTRFM0EgL2Rldi1hcGkgXHU3Njg0XHU4QkY3XHU2QzQyICAqL1xuICAgICAgLy8gICBbZW52LlZJVEVfQVBQX0JBU0VfQVBJXToge1xuICAgICAgLy8gICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcbiAgICAgIC8vICAgICAvLyBcdTYzQTVcdTUzRTNcdTU3MzBcdTU3NDBcbiAgICAgIC8vICAgICB0YXJnZXQ6IGVudi5WSVRFX0FQUF9BUElfVVJMLFxuICAgICAgLy8gICAgIHJld3JpdGU6IChwYXRoKSA9PlxuICAgICAgLy8gICAgICAgcGF0aC5yZXBsYWNlKG5ldyBSZWdFeHAoJ14nICsgZW52LlZJVEVfQVBQX0JBU0VfQVBJKSwgJycpLFxuICAgICAgLy8gICB9LFxuICAgICAgLy8gfSxcbiAgICB9LFxuICAgIHBsdWdpbnM6IFtcbiAgICAgIHZ1ZSgpLFxuICAgICAgdGFpbHdpbmRjc3MoKSxcbiAgICAgIC8vIGpzeFx1MzAwMXRzeFx1OEJFRFx1NkNENVx1NjUyRlx1NjMwMVxuICAgICAgdnVlSnN4KCksXG4gICAgICAvLyBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcdTUzQzJcdTgwMDNcdUZGMUEgaHR0cHM6Ly9naXRodWIuY29tL3N4enovZWxlbWVudC1wbHVzLWJlc3QtcHJhY3RpY2VzL2Jsb2IvbWFpbi92aXRlLmNvbmZpZy50c1xuICAgICAgQXV0b0ltcG9ydCh7XG4gICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUJGQ1x1NTE2NSBWdWUgXHU3NkY4XHU1MTczXHU1MUZEXHU2NTcwXHVGRjBDXHU1OTgyXHVGRjFBcmVmLCByZWFjdGl2ZSwgdG9SZWYgXHU3QjQ5XG4gICAgICAgIGltcG9ydHM6IFsndnVlJywgJ0B2dWV1c2UvY29yZScsICdwaW5pYScsICd2dWUtcm91dGVyJ10sXG4gICAgICAgIHJlc29sdmVyczogW1xuICAgICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUJGQ1x1NTE2NVx1NTZGRVx1NjgwN1x1N0VDNFx1NEVGNlxuICAgICAgICAgIEljb25zUmVzb2x2ZXIoe30pLFxuICAgICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUJGQ1x1NTE2NSBFbGVtZW50IFBsdXMgXHU3NkY4XHU1MTczXHU1MUZEXHU2NTcwXHVGRjBDXHU1OTgyXHVGRjFBRWxNZXNzYWdlLCBFbE1lc3NhZ2VCb3guLi4gKFx1NUUyNlx1NjgzN1x1NUYwRilcbiAgICAgICAgICBFbGVtZW50UGx1c1Jlc29sdmVyKCksXG4gICAgICAgIF0sXG4gICAgICAgIC8vIFx1NjYyRlx1NTQyNlx1NTcyOCB2dWUgXHU2QTIxXHU2NzdGXHU0RTJEXHU4MUVBXHU1MkE4XHU1QkZDXHU1MTY1XG4gICAgICAgIHZ1ZVRlbXBsYXRlOiB0cnVlLFxuICAgICAgfSksXG4gICAgICBDb21wb25lbnRzKHtcbiAgICAgICAgcmVzb2x2ZXJzOiBbXG4gICAgICAgICAgLy8gXHU4MUVBXHU1MkE4XHU2Q0U4XHU1MThDXHU1NkZFXHU2ODA3XHU3RUM0XHU0RUY2XG4gICAgICAgICAgSWNvbnNSZXNvbHZlcih7XG4gICAgICAgICAgICBlbmFibGVkQ29sbGVjdGlvbnM6IFsnZXAnXSxcbiAgICAgICAgICB9KSxcbiAgICAgICAgICAvLyBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjUgRWxlbWVudCBQbHVzIFx1N0VDNFx1NEVGNlxuICAgICAgICAgIEVsZW1lbnRQbHVzUmVzb2x2ZXIoKSxcbiAgICAgICAgXSxcbiAgICAgICAgLy8gXHU2MzA3XHU1QjlBXHU4MUVBXHU1QjlBXHU0RTQ5XHU3RUM0XHU0RUY2XHU0RjREXHU3RjZFKFx1OUVEOFx1OEJBNDpzcmMvY29tcG9uZW50cylcbiAgICAgICAgZGlyczogWydzcmMvY29tcG9uZW50cycsICdzcmMvKiovY29tcG9uZW50cyddLFxuICAgICAgICAvLyBcdTYzMDdcdTVCOUFcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcdTdFQzRcdTRFRjZUU1x1N0M3Qlx1NTc4Qlx1NThGMFx1NjYwRVx1NjU4N1x1NEVGNlx1OERFRlx1NUY4NFxuICAgICAgICBkdHM6ICdzcmMvdHlwZXMvY29tcG9uZW50cy5kLnRzJyxcbiAgICAgICAgLy8gXHU5MDdGXHU1MTREXHU3RUM0XHU0RUY2XHU1NDBEXHU3OUYwXHU1MUIyXHU3QTgxXG4gICAgICAgIGRpcmVjdG9yeUFzTmFtZXNwYWNlOiB0cnVlLFxuICAgICAgfSksXG4gICAgICBJY29ucyh7XG4gICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUI4OVx1ODhDNVx1NTZGRVx1NjgwN1x1NUU5M1xuICAgICAgICBhdXRvSW5zdGFsbDogdHJ1ZSxcbiAgICAgIH0pLFxuICAgICAgY3JlYXRlU3ZnSWNvbnNQbHVnaW4oe1xuICAgICAgICAvLyBcdTUzRUFcdTYzMDdcdTVCOUEgaWNvbnMgXHU1MzA1XHU0RTJEXHU3Njg0XHU1NkZFXHU2ODA3XHU3NkVFXHU1RjU1XG4gICAgICAgIGljb25EaXJzOiBbcmVzb2x2ZShfX2Rpcm5hbWUsICdzcmMvYXNzZXRzL2ljb25zJyldLFxuICAgICAgICAvLyBcdTYzMDdcdTVCOUFzeW1ib2xJZFx1NjgzQ1x1NUYwRlxuICAgICAgICBzeW1ib2xJZDogJ2ljb24tW2Rpcl0tW25hbWVdJyxcbiAgICAgIH0pLFxuICAgICAgbGF6eUltcG9ydCh7XG4gICAgICAgIHJlc29sdmVyczogW1xuICAgICAgICAgIFZ4ZVJlc29sdmVyKHtcbiAgICAgICAgICAgIGxpYnJhcnlOYW1lOiAndnhlLXRhYmxlJyxcbiAgICAgICAgICB9KSxcbiAgICAgICAgICBWeGVSZXNvbHZlcih7XG4gICAgICAgICAgICBsaWJyYXJ5TmFtZTogJ3Z4ZS1wYy11aScsXG4gICAgICAgICAgfSksXG4gICAgICAgIF0sXG4gICAgICB9KSxcbiAgICAgIC8qIFZ1ZURldlRvb2xzKHtcbiAgICAgICAgb3BlbkluRWRpdG9ySG9zdDogYGh0dHA6Ly9sb2NhbGhvc3Q6JHtlbnYuVklURV9BUFBfUE9SVH1gLFxuICAgICAgfSksICovXG4gICAgXSxcbiAgICAvLyBcdTk4ODRcdTUyQTBcdThGN0RcdTk4NzlcdTc2RUVcdTVGQzVcdTk3MDBcdTc2ODRcdTdFQzRcdTRFRjZcbiAgICBvcHRpbWl6ZURlcHM6IHtcbiAgICAgIGluY2x1ZGU6IFtcbiAgICAgICAgJ3Z1ZScsXG4gICAgICAgICd2dWUtcm91dGVyJyxcbiAgICAgICAgJ3BpbmlhJyxcbiAgICAgICAgJ2F4aW9zJyxcbiAgICAgICAgJ0B2dWV1c2UvY29yZScsXG4gICAgICAgICdzb3J0YWJsZWpzJyxcbiAgICAgICAgJ3BhdGgtdG8tcmVnZXhwJyxcbiAgICAgICAgJ2VjaGFydHMnLFxuICAgICAgICAncGF0aC1icm93c2VyaWZ5JyxcbiAgICAgIF0sXG4gICAgfSxcbiAgICAvLyBcdTY3ODRcdTVFRkFcdTkxNERcdTdGNkVcbiAgICBidWlsZDoge1xuICAgICAgb3V0RGlyOiAnZGlzdF9hdXRoJyxcbiAgICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMjAwMCxcbiAgICAgIG1pbmlmeTogJ3RlcnNlcicsXG4gICAgICB0ZXJzZXJPcHRpb25zOiB7XG4gICAgICAgIGNvbXByZXNzOiB7XG4gICAgICAgICAga2VlcF9pbmZpbml0eTogdHJ1ZSxcbiAgICAgICAgICBkcm9wX2NvbnNvbGU6IHRydWUsXG4gICAgICAgICAgZHJvcF9kZWJ1Z2dlcjogdHJ1ZSxcbiAgICAgICAgICBwdXJlX2Z1bmNzOiBbXG4gICAgICAgICAgICAnY29uc29sZS5sb2cnLFxuICAgICAgICAgICAgJ2NvbnNvbGUuaW5mbycsXG4gICAgICAgICAgICAnY29uc29sZS5kZWJ1ZycsXG4gICAgICAgICAgICAnY29uc29sZS53YXJuJyxcbiAgICAgICAgICBdLCAvLyBcdTc5RkJcdTk2NjRcdTYyNDBcdTY3MDljb25zb2xlXG4gICAgICAgIH0sXG4gICAgICAgIGZvcm1hdDoge1xuICAgICAgICAgIGNvbW1lbnRzOiBmYWxzZSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICAgIG91dHB1dDoge1xuICAgICAgICAgIC8vIFx1NzUyOFx1NEU4RVx1NEVDRVx1NTE2NVx1NTNFM1x1NzBCOVx1NTIxQlx1NUVGQVx1NzY4NFx1NTc1N1x1NzY4NFx1NjI1M1x1NTMwNVx1OEY5M1x1NTFGQVx1NjgzQ1x1NUYwRltuYW1lXVx1ODg2OFx1NzkzQVx1NjU4N1x1NEVGNlx1NTQwRCxbaGFzaF1cdTg4NjhcdTc5M0FcdThCRTVcdTY1ODdcdTRFRjZcdTUxODVcdTVCQjloYXNoXHU1MDNDXG4gICAgICAgICAgZW50cnlGaWxlTmFtZXM6ICdqcy9bbmFtZV0uW2hhc2hdLmpzJyxcbiAgICAgICAgICAvLyBcdTc1MjhcdTRFOEVcdTU0N0RcdTU0MERcdTRFRTNcdTc4MDFcdTYyQzZcdTUyMDZcdTY1RjZcdTUyMUJcdTVFRkFcdTc2ODRcdTUxNzFcdTRFQUJcdTU3NTdcdTc2ODRcdThGOTNcdTUxRkFcdTU0N0RcdTU0MERcbiAgICAgICAgICBjaHVua0ZpbGVOYW1lczogJ2pzL1tuYW1lXS5baGFzaF0uanMnLFxuICAgICAgICAgIC8vIFx1NzUyOFx1NEU4RVx1OEY5M1x1NTFGQVx1OTc1OVx1NjAwMVx1OEQ0NFx1NkU5MFx1NzY4NFx1NTQ3RFx1NTQwRFx1RkYwQ1tleHRdXHU4ODY4XHU3OTNBXHU2NTg3XHU0RUY2XHU2MjY5XHU1QzU1XHU1NDBEXG4gICAgICAgICAgYXNzZXRGaWxlTmFtZXM6IChhc3NldEluZm86IGFueSkgPT4ge1xuICAgICAgICAgICAgY29uc3QgaW5mbyA9IGFzc2V0SW5mby5uYW1lLnNwbGl0KCcuJylcbiAgICAgICAgICAgIGxldCBleHRUeXBlID0gaW5mb1tpbmZvLmxlbmd0aCAtIDFdXG4gICAgICAgICAgICAvLyBjb25zb2xlLmxvZygnXHU2NTg3XHU0RUY2XHU0RkUxXHU2MDZGJywgYXNzZXRJbmZvLm5hbWUpXG4gICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgIC9cXC4obXA0fHdlYm18b2dnfG1wM3x3YXZ8ZmxhY3xhYWMpKFxcPy4qKT8kL2kudGVzdChhc3NldEluZm8ubmFtZSlcbiAgICAgICAgICAgICkge1xuICAgICAgICAgICAgICBleHRUeXBlID0gJ21lZGlhJ1xuICAgICAgICAgICAgfSBlbHNlIGlmICgvXFwuKHBuZ3xqcGU/Z3xnaWZ8c3ZnKShcXD8uKik/JC8udGVzdChhc3NldEluZm8ubmFtZSkpIHtcbiAgICAgICAgICAgICAgZXh0VHlwZSA9ICdpbWcnXG4gICAgICAgICAgICB9IGVsc2UgaWYgKC9cXC4od29mZjI/fGVvdHx0dGZ8b3RmKShcXD8uKik/JC9pLnRlc3QoYXNzZXRJbmZvLm5hbWUpKSB7XG4gICAgICAgICAgICAgIGV4dFR5cGUgPSAnZm9udHMnXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXR1cm4gYCR7ZXh0VHlwZX0vW25hbWVdLltoYXNoXS5bZXh0XWBcbiAgICAgICAgICB9LFxuICAgICAgICAgIC8vIFx1NjI0Qlx1NTJBOFx1NTIwNlx1NTc1N1x1OTE0RFx1N0Y2RVxuICAgICAgICAgIG1hbnVhbENodW5rczogKGlkKSA9PiB7XG4gICAgICAgICAgICAvLyBcdTU3RkFcdTc4NDBcdTVFOTNcdTUyMDZcdTU3NTdcbiAgICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy92dWUvJykgfHxcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AdnVlLycpIHx8XG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvdnVlLXJvdXRlci8nKSB8fFxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3BpbmlhLycpXG4gICAgICAgICAgICApIHtcbiAgICAgICAgICAgICAgcmV0dXJuICd2dWUtdmVuZG9yJ1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBFbGVtZW50IFBsdXNcdTc2RjhcdTUxNzNcdTUyMDZcdTU3NTcgLSBcdTYzMDlcdTk3MDBcdTUyQTBcdThGN0RcbiAgICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9lbGVtZW50LXBsdXMvJykgfHxcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AZWxlbWVudC1wbHVzLycpXG4gICAgICAgICAgICApIHtcbiAgICAgICAgICAgICAgcmV0dXJuICdlbGVtZW50LXBsdXMnXG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFZYRVx1NzZGOFx1NTE3M1x1NTIwNlx1NTc1NyAtIFx1NjMwOVx1OTcwMFx1NTJBMFx1OEY3RFxuICAgICAgICAgICAgaWYgKFxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3Z4ZS10YWJsZS8nKSB8fFxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3Z4ZS1wYy11aS8nKVxuICAgICAgICAgICAgKSB7XG4gICAgICAgICAgICAgIHJldHVybiAndnhlLXVpJ1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBWdWVVc2VcdTc2RjhcdTUxNzNcdTUyMDZcdTU3NTdcbiAgICAgICAgICAgIGlmIChpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL0B2dWV1c2UvJykpIHtcbiAgICAgICAgICAgICAgcmV0dXJuICd2dWUtdXNlJ1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBcdTUxNzZcdTRFRDZcdTVFMzhcdTc1MjhcdTVERTVcdTUxNzdcdTVFOTNcdTUyMDZcdTU3NTdcbiAgICAgICAgICAgIGlmIChcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9heGlvcy8nKSB8fFxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2xvZGFzaC8nKSB8fFxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2RheWpzLycpXG4gICAgICAgICAgICApIHtcbiAgICAgICAgICAgICAgcmV0dXJuICd1dGlscydcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gXHU1MkE4XHU3NTNCXHU3NkY4XHU1MTczXHU1RTkzXHU1MjA2XHU1NzU3XG4gICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvYW5pbWF0ZS5jc3MvJykgfHxcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AZm9ybWtpdC9hdXRvLWFuaW1hdGUvJylcbiAgICAgICAgICAgICkge1xuICAgICAgICAgICAgICByZXR1cm4gJ2FuaW1hdGlvbnMnXG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFx1NTE3Nlx1NEVENlx1N0IyQ1x1NEUwOVx1NjVCOVx1NUU5M1x1NTIwNlx1NTc1N1xuICAgICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvJykpIHtcbiAgICAgICAgICAgICAgLy8gXHU1QzA2XHU1OTI3XHU1NzhCXHU1RTkzXHU1MzU1XHU3MkVDXHU1MjA2XHU1NzU3XG4gICAgICAgICAgICAgIGlmIChpZC5pbmNsdWRlcygndGhyZWUvJykpIHtcbiAgICAgICAgICAgICAgICByZXR1cm4gJ3RocmVlLWxpYidcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmIChpZC5pbmNsdWRlcygnZWNoYXJ0cy8nKSkge1xuICAgICAgICAgICAgICAgIHJldHVybiAnZWNoYXJ0cy1saWInXG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICByZXR1cm4gJ3ZlbmRvcidcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIC8vIFx1NTQyRlx1NzUyOC9cdTc5ODFcdTc1MjggQ1NTIFx1NEVFM1x1NzgwMVx1NjJDNlx1NTIwNlxuICAgICAgY3NzQ29kZVNwbGl0OiB0cnVlLFxuICAgICAgLy8gXHU2Nzg0XHU1RUZBXHU1NDBFXHU2NjJGXHU1NDI2XHU3NTFGXHU2MjEwIHNvdXJjZSBtYXAgXHU2NTg3XHU0RUY2XG4gICAgICBzb3VyY2VtYXA6IGZhbHNlLFxuICAgICAgLy8gXHU1NDJGXHU3NTI4L1x1Nzk4MVx1NzUyOCBnemlwIFx1NTM4Qlx1N0YyOVx1NTkyN1x1NUMwRlx1NjJBNVx1NTQ0QVxuICAgICAgcmVwb3J0Q29tcHJlc3NlZFNpemU6IGZhbHNlLFxuICAgIH0sXG4gICAgZGVmaW5lOiB7XG4gICAgICBfX0FQUF9JTkZPX186IEpTT04uc3RyaW5naWZ5KF9fQVBQX0lORk9fXyksXG4gICAgICAuLi5nZW5lcmF0ZUVudkRlZmluZXMoZW52KSxcbiAgICB9LFxuICB9XG59KVxuIiwgIntcclxuICBcIm5hbWVcIjogXCJAbW9ub3JlcG8vYXV0aC1jZW50ZXJcIixcclxuICBcInZlcnNpb25cIjogXCIyLjEyLjBcIixcclxuICBcInByaXZhdGVcIjogdHJ1ZSxcclxuICBcInR5cGVcIjogXCJtb2R1bGVcIixcclxuICBcInNjcmlwdHNcIjoge1xyXG4gICAgXCJkZXZcIjogXCJ2aXRlXCIsXHJcbiAgICBcImJ1aWxkXCI6IFwidml0ZSBidWlsZFwiLFxyXG4gICAgXCJidWlsZDpjaGVja1wiOiBcInZ1ZS10c2MgJiYgdml0ZSBidWlsZFwiLFxyXG4gICAgXCJwcmV2aWV3XCI6IFwidml0ZSBwcmV2aWV3XCIsXHJcbiAgICBcImxpbnRcIjogXCJlc2xpbnQgLiAtLWV4dCAudnVlLC5qcywuanN4LC5janMsLm1qcywudHMsLnRzeCwuY3RzLC5tdHMgLS1maXhcIlxyXG4gIH0sXHJcbiAgXCJkZXBlbmRlbmNpZXNcIjoge1xyXG4gICAgXCJAbW9ub3JlcG8vdWlcIjogXCJ3b3Jrc3BhY2U6KlwiXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBaVQsT0FBTyxpQkFBaUI7QUFDelUsT0FBTyxTQUFTO0FBQ2hCLE9BQU8sWUFBWTtBQUNuQixTQUFTLGVBQWU7QUFDeEIsT0FBTyxnQkFBZ0I7QUFDdkIsT0FBTyxtQkFBbUI7QUFDMUIsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsMkJBQTJCO0FBQ3BDLE9BQU8sZ0JBQWdCO0FBQ3ZCLFNBQW9CLGNBQWMsZUFBMkI7QUFDN0QsU0FBUyxZQUFZLG1CQUFtQjtBQUN4QyxTQUFTLDRCQUE0Qjs7O0FDVm5DLFdBQVE7QUFDUixjQUFXO0FBVVgsbUJBQWdCO0FBQUEsRUFDZCxnQkFBZ0I7QUFDbEI7OztBRGRGLElBQU0sbUNBQW1DO0FBZ0J6QyxJQUFNLGVBQWU7QUFBQSxFQUNuQixLQUFLLEVBQUUsTUFBTSxTQUFTLGFBQWE7QUFDckM7QUFHQSxTQUFTLG1CQUFtQixLQUE2QjtBQUN2RCxRQUFNLFVBQWtDLENBQUM7QUFHekMsU0FBTyxLQUFLLEdBQUcsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUNoQyxRQUFJLElBQUksV0FBVyxPQUFPLEdBQUc7QUFDM0IsY0FBUSxtQkFBbUIsR0FBRyxFQUFFLElBQUksS0FBSyxVQUFVLElBQUksR0FBRyxDQUFDO0FBQUEsSUFDN0Q7QUFBQSxFQUNGLENBQUM7QUFFRCxTQUFPO0FBQ1Q7QUFFQSxJQUFNLFVBQVUsUUFBUSxrQ0FBVyxLQUFLO0FBRXhDLElBQU8sc0JBQVEsYUFBYSxDQUFDLEVBQUUsS0FBSyxNQUE2QjtBQUMvRCxRQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVE7QUFDbEMsU0FBTztBQUFBLElBQ0wsU0FBUztBQUFBLE1BQ1AsT0FBTztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsa0JBQWtCLFFBQVEsa0NBQVcscUJBQXFCO0FBQUEsUUFDMUQsbUJBQW1CLFFBQVEsa0NBQVcsYUFBYTtBQUFBLFFBQ25ELGdCQUFnQixRQUFRLGtDQUFXLG1CQUFtQjtBQUFBLFFBQ3RELG9CQUFvQixRQUFRLGtDQUFXLHdCQUF3QjtBQUFBLFFBQy9ELHFCQUFxQixRQUFRLGtDQUFXLHdCQUF3QjtBQUFBLE1BQ2xFO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUFBO0FBQUEsTUFFTixNQUFNO0FBQUE7QUFBQSxNQUVOLE1BQU0sT0FBTyxJQUFJLGtCQUFrQjtBQUFBO0FBQUEsTUFFbkMsTUFBTTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFXUjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsSUFBSTtBQUFBLE1BQ0osWUFBWTtBQUFBO0FBQUEsTUFFWixPQUFPO0FBQUE7QUFBQSxNQUVQLFdBQVc7QUFBQTtBQUFBLFFBRVQsU0FBUyxDQUFDLE9BQU8sZ0JBQWdCLFNBQVMsWUFBWTtBQUFBLFFBQ3RELFdBQVc7QUFBQTtBQUFBLFVBRVQsY0FBYyxDQUFDLENBQUM7QUFBQTtBQUFBLFVBRWhCLG9CQUFvQjtBQUFBLFFBQ3RCO0FBQUE7QUFBQSxRQUVBLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFBQSxNQUNELFdBQVc7QUFBQSxRQUNULFdBQVc7QUFBQTtBQUFBLFVBRVQsY0FBYztBQUFBLFlBQ1osb0JBQW9CLENBQUMsSUFBSTtBQUFBLFVBQzNCLENBQUM7QUFBQTtBQUFBLFVBRUQsb0JBQW9CO0FBQUEsUUFDdEI7QUFBQTtBQUFBLFFBRUEsTUFBTSxDQUFDLGtCQUFrQixtQkFBbUI7QUFBQTtBQUFBLFFBRTVDLEtBQUs7QUFBQTtBQUFBLFFBRUwsc0JBQXNCO0FBQUEsTUFDeEIsQ0FBQztBQUFBLE1BQ0QsTUFBTTtBQUFBO0FBQUEsUUFFSixhQUFhO0FBQUEsTUFDZixDQUFDO0FBQUEsTUFDRCxxQkFBcUI7QUFBQTtBQUFBLFFBRW5CLFVBQVUsQ0FBQyxRQUFRLGtDQUFXLGtCQUFrQixDQUFDO0FBQUE7QUFBQSxRQUVqRCxVQUFVO0FBQUEsTUFDWixDQUFDO0FBQUEsTUFDRCxXQUFXO0FBQUEsUUFDVCxXQUFXO0FBQUEsVUFDVCxZQUFZO0FBQUEsWUFDVixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQUEsVUFDRCxZQUFZO0FBQUEsWUFDVixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0YsQ0FBQztBQUFBO0FBQUE7QUFBQTtBQUFBLElBSUg7QUFBQTtBQUFBLElBRUEsY0FBYztBQUFBLE1BQ1osU0FBUztBQUFBLFFBQ1A7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUVBLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLHVCQUF1QjtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUNSLGVBQWU7QUFBQSxRQUNiLFVBQVU7QUFBQSxVQUNSLGVBQWU7QUFBQSxVQUNmLGNBQWM7QUFBQSxVQUNkLGVBQWU7QUFBQSxVQUNmLFlBQVk7QUFBQSxZQUNWO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUFBO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsTUFDQSxlQUFlO0FBQUEsUUFDYixRQUFRO0FBQUE7QUFBQSxVQUVOLGdCQUFnQjtBQUFBO0FBQUEsVUFFaEIsZ0JBQWdCO0FBQUE7QUFBQSxVQUVoQixnQkFBZ0IsQ0FBQyxjQUFtQjtBQUNsQyxrQkFBTSxPQUFPLFVBQVUsS0FBSyxNQUFNLEdBQUc7QUFDckMsZ0JBQUksVUFBVSxLQUFLLEtBQUssU0FBUyxDQUFDO0FBRWxDLGdCQUNFLDZDQUE2QyxLQUFLLFVBQVUsSUFBSSxHQUNoRTtBQUNBLHdCQUFVO0FBQUEsWUFDWixXQUFXLGdDQUFnQyxLQUFLLFVBQVUsSUFBSSxHQUFHO0FBQy9ELHdCQUFVO0FBQUEsWUFDWixXQUFXLGtDQUFrQyxLQUFLLFVBQVUsSUFBSSxHQUFHO0FBQ2pFLHdCQUFVO0FBQUEsWUFDWjtBQUNBLG1CQUFPLEdBQUcsT0FBTztBQUFBLFVBQ25CO0FBQUE7QUFBQSxVQUVBLGNBQWMsQ0FBQyxPQUFPO0FBRXBCLGdCQUNFLEdBQUcsU0FBUyxtQkFBbUIsS0FDL0IsR0FBRyxTQUFTLG9CQUFvQixLQUNoQyxHQUFHLFNBQVMsMEJBQTBCLEtBQ3RDLEdBQUcsU0FBUyxxQkFBcUIsR0FDakM7QUFDQSxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFDRSxHQUFHLFNBQVMsNEJBQTRCLEtBQ3hDLEdBQUcsU0FBUyw2QkFBNkIsR0FDekM7QUFDQSxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFDRSxHQUFHLFNBQVMseUJBQXlCLEtBQ3JDLEdBQUcsU0FBUyx5QkFBeUIsR0FDckM7QUFDQSxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxHQUFHLFNBQVMsdUJBQXVCLEdBQUc7QUFDeEMscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQ0UsR0FBRyxTQUFTLHFCQUFxQixLQUNqQyxHQUFHLFNBQVMsc0JBQXNCLEtBQ2xDLEdBQUcsU0FBUyxxQkFBcUIsR0FDakM7QUFDQSxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFDRSxHQUFHLFNBQVMsMkJBQTJCLEtBQ3ZDLEdBQUcsU0FBUyxxQ0FBcUMsR0FDakQ7QUFDQSxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxHQUFHLFNBQVMsZUFBZSxHQUFHO0FBRWhDLGtCQUFJLEdBQUcsU0FBUyxRQUFRLEdBQUc7QUFDekIsdUJBQU87QUFBQSxjQUNUO0FBRUEsa0JBQUksR0FBRyxTQUFTLFVBQVUsR0FBRztBQUMzQix1QkFBTztBQUFBLGNBQ1Q7QUFFQSxxQkFBTztBQUFBLFlBQ1Q7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQTtBQUFBLE1BRUEsY0FBYztBQUFBO0FBQUEsTUFFZCxXQUFXO0FBQUE7QUFBQSxNQUVYLHNCQUFzQjtBQUFBLElBQ3hCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixjQUFjLEtBQUssVUFBVSxZQUFZO0FBQUEsTUFDekMsR0FBRyxtQkFBbUIsR0FBRztBQUFBLElBQzNCO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
