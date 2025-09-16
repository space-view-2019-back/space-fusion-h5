// vite.config.ts
import tailwindcss from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/@tailwindcss+vite@4.1.5_vit_bc4c836170f486e3ec2d37c2e44d876f/node_modules/@tailwindcss/vite/dist/index.mjs";
import vue from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/@vitejs+plugin-vue@5.2.3_vi_0d772a7bfc086b760fb8060f0ac5876c/node_modules/@vitejs/plugin-vue/dist/index.mjs";
import vueJsx from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/@vitejs+plugin-vue-jsx@4.1._1f98963ac31dc534a3b1ba0fbd61c42c/node_modules/@vitejs/plugin-vue-jsx/dist/index.mjs";
import { resolve } from "path";
import AutoImport from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/unplugin-auto-import@0.17.8_8e97db2db48c6f7e09ff6ea59f9d831a/node_modules/unplugin-auto-import/dist/vite.js";
import IconsResolver from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/unplugin-icons@0.18.5_@vue+_ef2ce93947940fbb9df1f391af7dd61f/node_modules/unplugin-icons/dist/resolver.js";
import Icons from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/unplugin-icons@0.18.5_@vue+_ef2ce93947940fbb9df1f391af7dd61f/node_modules/unplugin-icons/dist/vite.js";
import { ElementPlusResolver } from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/unplugin-vue-components@0.2_d5e9926e51c945d0a3309781c4e43f58/node_modules/unplugin-vue-components/dist/resolvers.js";
import Components from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/unplugin-vue-components@0.2_d5e9926e51c945d0a3309781c4e43f58/node_modules/unplugin-vue-components/dist/vite.js";
import { defineConfig, loadEnv } from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/vite@5.4.19_@types+node@22._ca992af7dd40eab47824917a9b49fc1e/node_modules/vite/dist/node/index.js";
import { lazyImport, VxeResolver } from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/vite-plugin-lazy-import@1.0.7/node_modules/vite-plugin-lazy-import/dist/index.cjs";
import { createSvgIconsPlugin } from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/vite-plugin-svg-icons@2.0.1_2917d86f8074c6bb6b657f15b2d78e75/node_modules/vite-plugin-svg-icons/dist/index.mjs";

// package.json
var name = "@monorepo/auth-center";
var version = "2.12.0";
var dependencies = {
  "@monorepo/ui": "workspace:*"
};

// vite.config.ts
var __vite_injected_original_dirname = "F:\\H5-SpaceFusion\\apps\\authCenter";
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicGFja2FnZS5qc29uIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxcSDUtU3BhY2VGdXNpb25cXFxcYXBwc1xcXFxhdXRoQ2VudGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxINS1TcGFjZUZ1c2lvblxcXFxhcHBzXFxcXGF1dGhDZW50ZXJcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L0g1LVNwYWNlRnVzaW9uL2FwcHMvYXV0aENlbnRlci92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSdcclxuaW1wb3J0IHZ1ZSBmcm9tICdAdml0ZWpzL3BsdWdpbi12dWUnXHJcbmltcG9ydCB2dWVKc3ggZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlLWpzeCdcclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ3BhdGgnXHJcbmltcG9ydCBBdXRvSW1wb3J0IGZyb20gJ3VucGx1Z2luLWF1dG8taW1wb3J0L3ZpdGUnXHJcbmltcG9ydCBJY29uc1Jlc29sdmVyIGZyb20gJ3VucGx1Z2luLWljb25zL3Jlc29sdmVyJ1xyXG5pbXBvcnQgSWNvbnMgZnJvbSAndW5wbHVnaW4taWNvbnMvdml0ZSdcclxuaW1wb3J0IHsgRWxlbWVudFBsdXNSZXNvbHZlciB9IGZyb20gJ3VucGx1Z2luLXZ1ZS1jb21wb25lbnRzL3Jlc29sdmVycydcclxuaW1wb3J0IENvbXBvbmVudHMgZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvdml0ZSdcclxuaW1wb3J0IHsgQ29uZmlnRW52LCBkZWZpbmVDb25maWcsIGxvYWRFbnYsIFVzZXJDb25maWcgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgeyBsYXp5SW1wb3J0LCBWeGVSZXNvbHZlciB9IGZyb20gJ3ZpdGUtcGx1Z2luLWxhenktaW1wb3J0J1xyXG5pbXBvcnQgeyBjcmVhdGVTdmdJY29uc1BsdWdpbiB9IGZyb20gJ3ZpdGUtcGx1Z2luLXN2Zy1pY29ucydcclxuXHJcbmltcG9ydCB7IGRlcGVuZGVuY2llcywgbmFtZSwgdmVyc2lvbiB9IGZyb20gJy4vcGFja2FnZS5qc29uJ1xyXG5cclxuLyoqIFx1NUU3M1x1NTNGMFx1NzY4NFx1NTQwRFx1NzlGMFx1MzAwMVx1NzI0OFx1NjcyQ1x1MzAwMVx1OEZEMFx1ODg0Q1x1NjI0MFx1OTcwMFx1NzY4NGBub2RlYFx1NzI0OFx1NjcyQ1x1MzAwMVx1NEY5RFx1OEQ1Nlx1MzAwMVx1Njc4NFx1NUVGQVx1NjVGNlx1OTVGNFx1NzY4NFx1N0M3Qlx1NTc4Qlx1NjNEMFx1NzkzQSAqL1xyXG5jb25zdCBfX0FQUF9JTkZPX18gPSB7XHJcbiAgcGtnOiB7IG5hbWUsIHZlcnNpb24sIGRlcGVuZGVuY2llcyB9LFxyXG59XHJcblxyXG4vKiogXHU4MUVBXHU1MkE4XHU3NTFGXHU2MjEwXHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXHU2NjIwXHU1QzA0XHU3Njg0XHU1MUZEXHU2NTcwICovXHJcbmZ1bmN0aW9uIGdlbmVyYXRlRW52RGVmaW5lcyhlbnY6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4pIHtcclxuICBjb25zdCBkZWZpbmVzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge31cclxuXHJcbiAgLy8gXHU5MDREXHU1Mzg2XHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXHVGRjBDXHU4MUVBXHU1MkE4XHU3NTFGXHU2MjEwIGltcG9ydC5tZXRhLmVudi5YWFggXHU3Njg0XHU2NjIwXHU1QzA0XHJcbiAgT2JqZWN0LmtleXMoZW52KS5mb3JFYWNoKChrZXkpID0+IHtcclxuICAgIGlmIChrZXkuc3RhcnRzV2l0aCgnVklURV8nKSkge1xyXG4gICAgICBkZWZpbmVzW2BpbXBvcnQubWV0YS5lbnYuJHtrZXl9YF0gPSBKU09OLnN0cmluZ2lmeShlbnZba2V5XSlcclxuICAgIH1cclxuICB9KVxyXG5cclxuICByZXR1cm4gZGVmaW5lc1xyXG59XHJcblxyXG5jb25zdCBwYXRoU3JjID0gcmVzb2x2ZShfX2Rpcm5hbWUsICdzcmMnKVxyXG4vLyAgaHR0cHM6Ly9jbi52aXRlanMuZGV2L2NvbmZpZ1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9OiBDb25maWdFbnYpOiBVc2VyQ29uZmlnID0+IHtcclxuICBjb25zdCBlbnYgPSBsb2FkRW52KG1vZGUsICcuLi8uLi8nKVxyXG4gIHJldHVybiB7XHJcbiAgICByZXNvbHZlOiB7XHJcbiAgICAgIGFsaWFzOiB7XHJcbiAgICAgICAgJ0AnOiBwYXRoU3JjLFxyXG4gICAgICAgICdAbW9ub3JlcG8vYXV0aCc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vcGFja2FnZXMvYXV0aCcpLFxyXG4gICAgICAgICdAbW9ub3JlcG8vdXRpbHMnOiByZXNvbHZlKF9fZGlybmFtZSwgJy4uLy4uL3V0aWxzJyksXHJcbiAgICAgICAgJ0Btb25vcmVwby91aSc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vcGFja2FnZXMvdWknKSxcclxuICAgICAgICAnQG1vbm9yZXBvL3N0eWxlcyc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vc3R5bGVzL2luZGV4LmNzcycpLFxyXG4gICAgICAgICdAbW9ub3JlcG8vc3ZnSWNvbic6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vcGFja2FnZXMvc3ZnSWNvbicpLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICAgIHNlcnZlcjoge1xyXG4gICAgICAvLyBcdTUxNDFcdThCQjhJUFx1OEJCRlx1OTVFRVxyXG4gICAgICBob3N0OiAnMC4wLjAuMCcsXHJcbiAgICAgIC8vIFx1NUU5NFx1NzUyOFx1N0FFRlx1NTNFMyAoXHU5RUQ4XHU4QkE0OjMwMDApXHJcbiAgICAgIHBvcnQ6IE51bWJlcihlbnYuVklURV9BUFBfQVVUSF9QT1JUKSxcclxuICAgICAgLy8gXHU4RkQwXHU4ODRDXHU2NjJGXHU1NDI2XHU4MUVBXHU1MkE4XHU2MjUzXHU1RjAwXHU2RDRGXHU4OUM4XHU1NjY4XHJcbiAgICAgIG9wZW46IGZhbHNlLFxyXG4gICAgICAvLyBwcm94eToge1xyXG4gICAgICAvLyAgIC8qKiBcdTRFRTNcdTc0MDZcdTUyNERcdTdGMDBcdTRFM0EgL2Rldi1hcGkgXHU3Njg0XHU4QkY3XHU2QzQyICAqL1xyXG4gICAgICAvLyAgIFtlbnYuVklURV9BUFBfQkFTRV9BUEldOiB7XHJcbiAgICAgIC8vICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgIC8vICAgICAvLyBcdTYzQTVcdTUzRTNcdTU3MzBcdTU3NDBcclxuICAgICAgLy8gICAgIHRhcmdldDogZW52LlZJVEVfQVBQX0FQSV9VUkwsXHJcbiAgICAgIC8vICAgICByZXdyaXRlOiAocGF0aCkgPT5cclxuICAgICAgLy8gICAgICAgcGF0aC5yZXBsYWNlKG5ldyBSZWdFeHAoJ14nICsgZW52LlZJVEVfQVBQX0JBU0VfQVBJKSwgJycpLFxyXG4gICAgICAvLyAgIH0sXHJcbiAgICAgIC8vIH0sXHJcbiAgICB9LFxyXG4gICAgcGx1Z2luczogW1xyXG4gICAgICB2dWUoKSxcclxuICAgICAgdGFpbHdpbmRjc3MoKSxcclxuICAgICAgLy8ganN4XHUzMDAxdHN4XHU4QkVEXHU2Q0Q1XHU2NTJGXHU2MzAxXHJcbiAgICAgIHZ1ZUpzeCgpLFxyXG4gICAgICAvLyBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcdTUzQzJcdTgwMDNcdUZGMUEgaHR0cHM6Ly9naXRodWIuY29tL3N4enovZWxlbWVudC1wbHVzLWJlc3QtcHJhY3RpY2VzL2Jsb2IvbWFpbi92aXRlLmNvbmZpZy50c1xyXG4gICAgICBBdXRvSW1wb3J0KHtcclxuICAgICAgICAvLyBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjUgVnVlIFx1NzZGOFx1NTE3M1x1NTFGRFx1NjU3MFx1RkYwQ1x1NTk4Mlx1RkYxQXJlZiwgcmVhY3RpdmUsIHRvUmVmIFx1N0I0OVxyXG4gICAgICAgIGltcG9ydHM6IFsndnVlJywgJ0B2dWV1c2UvY29yZScsICdwaW5pYScsICd2dWUtcm91dGVyJ10sXHJcbiAgICAgICAgcmVzb2x2ZXJzOiBbXHJcbiAgICAgICAgICAvLyBcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcdTU2RkVcdTY4MDdcdTdFQzRcdTRFRjZcclxuICAgICAgICAgIEljb25zUmVzb2x2ZXIoe30pLFxyXG4gICAgICAgICAgLy8gXHU4MUVBXHU1MkE4XHU1QkZDXHU1MTY1IEVsZW1lbnQgUGx1cyBcdTc2RjhcdTUxNzNcdTUxRkRcdTY1NzBcdUZGMENcdTU5ODJcdUZGMUFFbE1lc3NhZ2UsIEVsTWVzc2FnZUJveC4uLiAoXHU1RTI2XHU2ODM3XHU1RjBGKVxyXG4gICAgICAgICAgRWxlbWVudFBsdXNSZXNvbHZlcigpLFxyXG4gICAgICAgIF0sXHJcbiAgICAgICAgLy8gXHU2NjJGXHU1NDI2XHU1NzI4IHZ1ZSBcdTZBMjFcdTY3N0ZcdTRFMkRcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcclxuICAgICAgICB2dWVUZW1wbGF0ZTogdHJ1ZSxcclxuICAgICAgfSksXHJcbiAgICAgIENvbXBvbmVudHMoe1xyXG4gICAgICAgIHJlc29sdmVyczogW1xyXG4gICAgICAgICAgLy8gXHU4MUVBXHU1MkE4XHU2Q0U4XHU1MThDXHU1NkZFXHU2ODA3XHU3RUM0XHU0RUY2XHJcbiAgICAgICAgICBJY29uc1Jlc29sdmVyKHtcclxuICAgICAgICAgICAgZW5hYmxlZENvbGxlY3Rpb25zOiBbJ2VwJ10sXHJcbiAgICAgICAgICB9KSxcclxuICAgICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUJGQ1x1NTE2NSBFbGVtZW50IFBsdXMgXHU3RUM0XHU0RUY2XHJcbiAgICAgICAgICBFbGVtZW50UGx1c1Jlc29sdmVyKCksXHJcbiAgICAgICAgXSxcclxuICAgICAgICAvLyBcdTYzMDdcdTVCOUFcdTgxRUFcdTVCOUFcdTRFNDlcdTdFQzRcdTRFRjZcdTRGNERcdTdGNkUoXHU5RUQ4XHU4QkE0OnNyYy9jb21wb25lbnRzKVxyXG4gICAgICAgIGRpcnM6IFsnc3JjL2NvbXBvbmVudHMnLCAnc3JjLyoqL2NvbXBvbmVudHMnXSxcclxuICAgICAgICAvLyBcdTYzMDdcdTVCOUFcdTgxRUFcdTUyQThcdTVCRkNcdTUxNjVcdTdFQzRcdTRFRjZUU1x1N0M3Qlx1NTc4Qlx1NThGMFx1NjYwRVx1NjU4N1x1NEVGNlx1OERFRlx1NUY4NFxyXG4gICAgICAgIGR0czogJ3NyYy90eXBlcy9jb21wb25lbnRzLmQudHMnLFxyXG4gICAgICAgIC8vIFx1OTA3Rlx1NTE0RFx1N0VDNFx1NEVGNlx1NTQwRFx1NzlGMFx1NTFCMlx1N0E4MVxyXG4gICAgICAgIGRpcmVjdG9yeUFzTmFtZXNwYWNlOiB0cnVlLFxyXG4gICAgICB9KSxcclxuICAgICAgSWNvbnMoe1xyXG4gICAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUI4OVx1ODhDNVx1NTZGRVx1NjgwN1x1NUU5M1xyXG4gICAgICAgIGF1dG9JbnN0YWxsOiB0cnVlLFxyXG4gICAgICB9KSxcclxuICAgICAgY3JlYXRlU3ZnSWNvbnNQbHVnaW4oe1xyXG4gICAgICAgIC8vIFx1NTNFQVx1NjMwN1x1NUI5QSBpY29ucyBcdTUzMDVcdTRFMkRcdTc2ODRcdTU2RkVcdTY4MDdcdTc2RUVcdTVGNTVcclxuICAgICAgICBpY29uRGlyczogW3Jlc29sdmUoX19kaXJuYW1lLCAnc3JjL2Fzc2V0cy9pY29ucycpXSxcclxuICAgICAgICAvLyBcdTYzMDdcdTVCOUFzeW1ib2xJZFx1NjgzQ1x1NUYwRlxyXG4gICAgICAgIHN5bWJvbElkOiAnaWNvbi1bZGlyXS1bbmFtZV0nLFxyXG4gICAgICB9KSxcclxuICAgICAgbGF6eUltcG9ydCh7XHJcbiAgICAgICAgcmVzb2x2ZXJzOiBbXHJcbiAgICAgICAgICBWeGVSZXNvbHZlcih7XHJcbiAgICAgICAgICAgIGxpYnJhcnlOYW1lOiAndnhlLXRhYmxlJyxcclxuICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgVnhlUmVzb2x2ZXIoe1xyXG4gICAgICAgICAgICBsaWJyYXJ5TmFtZTogJ3Z4ZS1wYy11aScsXHJcbiAgICAgICAgICB9KSxcclxuICAgICAgICBdLFxyXG4gICAgICB9KSxcclxuICAgICAgLyogVnVlRGV2VG9vbHMoe1xyXG4gICAgICAgIG9wZW5JbkVkaXRvckhvc3Q6IGBodHRwOi8vbG9jYWxob3N0OiR7ZW52LlZJVEVfQVBQX1BPUlR9YCxcclxuICAgICAgfSksICovXHJcbiAgICBdLFxyXG4gICAgLy8gXHU5ODg0XHU1MkEwXHU4RjdEXHU5ODc5XHU3NkVFXHU1RkM1XHU5NzAwXHU3Njg0XHU3RUM0XHU0RUY2XHJcbiAgICBvcHRpbWl6ZURlcHM6IHtcclxuICAgICAgaW5jbHVkZTogW1xyXG4gICAgICAgICd2dWUnLFxyXG4gICAgICAgICd2dWUtcm91dGVyJyxcclxuICAgICAgICAncGluaWEnLFxyXG4gICAgICAgICdheGlvcycsXHJcbiAgICAgICAgJ0B2dWV1c2UvY29yZScsXHJcbiAgICAgICAgJ3NvcnRhYmxlanMnLFxyXG4gICAgICAgICdwYXRoLXRvLXJlZ2V4cCcsXHJcbiAgICAgICAgJ2VjaGFydHMnLFxyXG4gICAgICAgICdwYXRoLWJyb3dzZXJpZnknLFxyXG4gICAgICBdLFxyXG4gICAgfSxcclxuICAgIC8vIFx1Njc4NFx1NUVGQVx1OTE0RFx1N0Y2RVxyXG4gICAgYnVpbGQ6IHtcclxuICAgICAgb3V0RGlyOiAnZGlzdF9hdXRoJyxcclxuICAgICAgY2h1bmtTaXplV2FybmluZ0xpbWl0OiAyMDAwLFxyXG4gICAgICBtaW5pZnk6ICd0ZXJzZXInLFxyXG4gICAgICB0ZXJzZXJPcHRpb25zOiB7XHJcbiAgICAgICAgY29tcHJlc3M6IHtcclxuICAgICAgICAgIGtlZXBfaW5maW5pdHk6IHRydWUsXHJcbiAgICAgICAgICBkcm9wX2NvbnNvbGU6IHRydWUsXHJcbiAgICAgICAgICBkcm9wX2RlYnVnZ2VyOiB0cnVlLFxyXG4gICAgICAgICAgcHVyZV9mdW5jczogW1xyXG4gICAgICAgICAgICAnY29uc29sZS5sb2cnLFxyXG4gICAgICAgICAgICAnY29uc29sZS5pbmZvJyxcclxuICAgICAgICAgICAgJ2NvbnNvbGUuZGVidWcnLFxyXG4gICAgICAgICAgICAnY29uc29sZS53YXJuJyxcclxuICAgICAgICAgIF0sIC8vIFx1NzlGQlx1OTY2NFx1NjI0MFx1NjcwOWNvbnNvbGVcclxuICAgICAgICB9LFxyXG4gICAgICAgIGZvcm1hdDoge1xyXG4gICAgICAgICAgY29tbWVudHM6IGZhbHNlLFxyXG4gICAgICAgIH0sXHJcbiAgICAgIH0sXHJcbiAgICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgICBvdXRwdXQ6IHtcclxuICAgICAgICAgIC8vIFx1NzUyOFx1NEU4RVx1NEVDRVx1NTE2NVx1NTNFM1x1NzBCOVx1NTIxQlx1NUVGQVx1NzY4NFx1NTc1N1x1NzY4NFx1NjI1M1x1NTMwNVx1OEY5M1x1NTFGQVx1NjgzQ1x1NUYwRltuYW1lXVx1ODg2OFx1NzkzQVx1NjU4N1x1NEVGNlx1NTQwRCxbaGFzaF1cdTg4NjhcdTc5M0FcdThCRTVcdTY1ODdcdTRFRjZcdTUxODVcdTVCQjloYXNoXHU1MDNDXHJcbiAgICAgICAgICBlbnRyeUZpbGVOYW1lczogJ2pzL1tuYW1lXS5baGFzaF0uanMnLFxyXG4gICAgICAgICAgLy8gXHU3NTI4XHU0RThFXHU1NDdEXHU1NDBEXHU0RUUzXHU3ODAxXHU2MkM2XHU1MjA2XHU2NUY2XHU1MjFCXHU1RUZBXHU3Njg0XHU1MTcxXHU0RUFCXHU1NzU3XHU3Njg0XHU4RjkzXHU1MUZBXHU1NDdEXHU1NDBEXHJcbiAgICAgICAgICBjaHVua0ZpbGVOYW1lczogJ2pzL1tuYW1lXS5baGFzaF0uanMnLFxyXG4gICAgICAgICAgLy8gXHU3NTI4XHU0RThFXHU4RjkzXHU1MUZBXHU5NzU5XHU2MDAxXHU4RDQ0XHU2RTkwXHU3Njg0XHU1NDdEXHU1NDBEXHVGRjBDW2V4dF1cdTg4NjhcdTc5M0FcdTY1ODdcdTRFRjZcdTYyNjlcdTVDNTVcdTU0MERcclxuICAgICAgICAgIGFzc2V0RmlsZU5hbWVzOiAoYXNzZXRJbmZvOiBhbnkpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgaW5mbyA9IGFzc2V0SW5mby5uYW1lLnNwbGl0KCcuJylcclxuICAgICAgICAgICAgbGV0IGV4dFR5cGUgPSBpbmZvW2luZm8ubGVuZ3RoIC0gMV1cclxuICAgICAgICAgICAgLy8gY29uc29sZS5sb2coJ1x1NjU4N1x1NEVGNlx1NEZFMVx1NjA2RicsIGFzc2V0SW5mby5uYW1lKVxyXG4gICAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgICAgL1xcLihtcDR8d2VibXxvZ2d8bXAzfHdhdnxmbGFjfGFhYykoXFw/LiopPyQvaS50ZXN0KGFzc2V0SW5mby5uYW1lKVxyXG4gICAgICAgICAgICApIHtcclxuICAgICAgICAgICAgICBleHRUeXBlID0gJ21lZGlhJ1xyXG4gICAgICAgICAgICB9IGVsc2UgaWYgKC9cXC4ocG5nfGpwZT9nfGdpZnxzdmcpKFxcPy4qKT8kLy50ZXN0KGFzc2V0SW5mby5uYW1lKSkge1xyXG4gICAgICAgICAgICAgIGV4dFR5cGUgPSAnaW1nJ1xyXG4gICAgICAgICAgICB9IGVsc2UgaWYgKC9cXC4od29mZjI/fGVvdHx0dGZ8b3RmKShcXD8uKik/JC9pLnRlc3QoYXNzZXRJbmZvLm5hbWUpKSB7XHJcbiAgICAgICAgICAgICAgZXh0VHlwZSA9ICdmb250cydcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICByZXR1cm4gYCR7ZXh0VHlwZX0vW25hbWVdLltoYXNoXS5bZXh0XWBcclxuICAgICAgICAgIH0sXHJcbiAgICAgICAgICAvLyBcdTYyNEJcdTUyQThcdTUyMDZcdTU3NTdcdTkxNERcdTdGNkVcclxuICAgICAgICAgIG1hbnVhbENodW5rczogKGlkKSA9PiB7XHJcbiAgICAgICAgICAgIC8vIFx1NTdGQVx1Nzg0MFx1NUU5M1x1NTIwNlx1NTc1N1xyXG4gICAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy92dWUvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL0B2dWUvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3Z1ZS1yb3V0ZXIvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3BpbmlhLycpXHJcbiAgICAgICAgICAgICkge1xyXG4gICAgICAgICAgICAgIHJldHVybiAndnVlLXZlbmRvcidcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gRWxlbWVudCBQbHVzXHU3NkY4XHU1MTczXHU1MjA2XHU1NzU3IC0gXHU2MzA5XHU5NzAwXHU1MkEwXHU4RjdEXHJcbiAgICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2VsZW1lbnQtcGx1cy8nKSB8fFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvQGVsZW1lbnQtcGx1cy8nKVxyXG4gICAgICAgICAgICApIHtcclxuICAgICAgICAgICAgICByZXR1cm4gJ2VsZW1lbnQtcGx1cydcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gVlhFXHU3NkY4XHU1MTczXHU1MjA2XHU1NzU3IC0gXHU2MzA5XHU5NzAwXHU1MkEwXHU4RjdEXHJcbiAgICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL3Z4ZS10YWJsZS8nKSB8fFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvdnhlLXBjLXVpLycpXHJcbiAgICAgICAgICAgICkge1xyXG4gICAgICAgICAgICAgIHJldHVybiAndnhlLXVpJ1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBWdWVVc2VcdTc2RjhcdTUxNzNcdTUyMDZcdTU3NTdcclxuICAgICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvQHZ1ZXVzZS8nKSkge1xyXG4gICAgICAgICAgICAgIHJldHVybiAndnVlLXVzZSdcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gXHU1MTc2XHU0RUQ2XHU1RTM4XHU3NTI4XHU1REU1XHU1MTc3XHU1RTkzXHU1MjA2XHU1NzU3XHJcbiAgICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2F4aW9zLycpIHx8XHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9sb2Rhc2gvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2RheWpzLycpXHJcbiAgICAgICAgICAgICkge1xyXG4gICAgICAgICAgICAgIHJldHVybiAndXRpbHMnXHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIC8vIFx1NTJBOFx1NzUzQlx1NzZGOFx1NTE3M1x1NUU5M1x1NTIwNlx1NTc1N1xyXG4gICAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9hbmltYXRlLmNzcy8nKSB8fFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvQGZvcm1raXQvYXV0by1hbmltYXRlLycpXHJcbiAgICAgICAgICAgICkge1xyXG4gICAgICAgICAgICAgIHJldHVybiAnYW5pbWF0aW9ucydcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gXHU1MTc2XHU0RUQ2XHU3QjJDXHU0RTA5XHU2NUI5XHU1RTkzXHU1MjA2XHU1NzU3XHJcbiAgICAgICAgICAgIGlmIChpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzLycpKSB7XHJcbiAgICAgICAgICAgICAgLy8gXHU1QzA2XHU1OTI3XHU1NzhCXHU1RTkzXHU1MzU1XHU3MkVDXHU1MjA2XHU1NzU3XHJcbiAgICAgICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKCd0aHJlZS8nKSkge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuICd0aHJlZS1saWInXHJcbiAgICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgICBpZiAoaWQuaW5jbHVkZXMoJ2VjaGFydHMvJykpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiAnZWNoYXJ0cy1saWInXHJcbiAgICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgICByZXR1cm4gJ3ZlbmRvcidcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgfSxcclxuICAgICAgICB9LFxyXG4gICAgICB9LFxyXG4gICAgICAvLyBcdTU0MkZcdTc1MjgvXHU3OTgxXHU3NTI4IENTUyBcdTRFRTNcdTc4MDFcdTYyQzZcdTUyMDZcclxuICAgICAgY3NzQ29kZVNwbGl0OiB0cnVlLFxyXG4gICAgICAvLyBcdTY3ODRcdTVFRkFcdTU0MEVcdTY2MkZcdTU0MjZcdTc1MUZcdTYyMTAgc291cmNlIG1hcCBcdTY1ODdcdTRFRjZcclxuICAgICAgc291cmNlbWFwOiBmYWxzZSxcclxuICAgICAgLy8gXHU1NDJGXHU3NTI4L1x1Nzk4MVx1NzUyOCBnemlwIFx1NTM4Qlx1N0YyOVx1NTkyN1x1NUMwRlx1NjJBNVx1NTQ0QVxyXG4gICAgICByZXBvcnRDb21wcmVzc2VkU2l6ZTogZmFsc2UsXHJcbiAgICB9LFxyXG4gICAgZGVmaW5lOiB7XHJcbiAgICAgIF9fQVBQX0lORk9fXzogSlNPTi5zdHJpbmdpZnkoX19BUFBfSU5GT19fKSxcclxuICAgICAgLi4uZ2VuZXJhdGVFbnZEZWZpbmVzKGVudiksXHJcbiAgICB9LFxyXG4gIH1cclxufSlcclxuIiwgIntcclxuICBcIm5hbWVcIjogXCJAbW9ub3JlcG8vYXV0aC1jZW50ZXJcIixcclxuICBcInZlcnNpb25cIjogXCIyLjEyLjBcIixcclxuICBcInByaXZhdGVcIjogdHJ1ZSxcclxuICBcInR5cGVcIjogXCJtb2R1bGVcIixcclxuICBcInNjcmlwdHNcIjoge1xyXG4gICAgXCJkZXZcIjogXCJ2aXRlXCIsXHJcbiAgICBcImJ1aWxkXCI6IFwidml0ZSBidWlsZFwiLFxyXG4gICAgXCJidWlsZDpjaGVja1wiOiBcInZ1ZS10c2MgJiYgdml0ZSBidWlsZFwiLFxyXG4gICAgXCJwcmV2aWV3XCI6IFwidml0ZSBwcmV2aWV3XCIsXHJcbiAgICBcImxpbnRcIjogXCJlc2xpbnQgLiAtLWV4dCAudnVlLC5qcywuanN4LC5janMsLm1qcywudHMsLnRzeCwuY3RzLC5tdHMgLS1maXhcIlxyXG4gIH0sXHJcbiAgXCJkZXBlbmRlbmNpZXNcIjoge1xyXG4gICAgXCJAbW9ub3JlcG8vdWlcIjogXCJ3b3Jrc3BhY2U6KlwiXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNlIsT0FBTyxpQkFBaUI7QUFDclQsT0FBTyxTQUFTO0FBQ2hCLE9BQU8sWUFBWTtBQUNuQixTQUFTLGVBQWU7QUFDeEIsT0FBTyxnQkFBZ0I7QUFDdkIsT0FBTyxtQkFBbUI7QUFDMUIsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsMkJBQTJCO0FBQ3BDLE9BQU8sZ0JBQWdCO0FBQ3ZCLFNBQW9CLGNBQWMsZUFBMkI7QUFDN0QsU0FBUyxZQUFZLG1CQUFtQjtBQUN4QyxTQUFTLDRCQUE0Qjs7O0FDVm5DLFdBQVE7QUFDUixjQUFXO0FBVVgsbUJBQWdCO0FBQUEsRUFDZCxnQkFBZ0I7QUFDbEI7OztBRGRGLElBQU0sbUNBQW1DO0FBZ0J6QyxJQUFNLGVBQWU7QUFBQSxFQUNuQixLQUFLLEVBQUUsTUFBTSxTQUFTLGFBQWE7QUFDckM7QUFHQSxTQUFTLG1CQUFtQixLQUE2QjtBQUN2RCxRQUFNLFVBQWtDLENBQUM7QUFHekMsU0FBTyxLQUFLLEdBQUcsRUFBRSxRQUFRLENBQUMsUUFBUTtBQUNoQyxRQUFJLElBQUksV0FBVyxPQUFPLEdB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
