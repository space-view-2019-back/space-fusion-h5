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
import { createSvgIconsPlugin } from "file:///F:/H5-SpaceFusion/node_modules/.pnpm/vite-plugin-svg-icons@2.0.1_2917d86f8074c6bb6b657f15b2d78e75/node_modules/vite-plugin-svg-icons/dist/index.mjs";

// package.json
var name = "@monorepo/plan-manage";
var version = "1.0.0";
var dependencies = {
  "@monorepo/ui": "workspace:*",
  "file-saver": "^2.0.5",
  xlsx: "^0.18.5"
};

// vite.config.ts
var __vite_injected_original_dirname = "F:\\H5-SpaceFusion\\apps\\planManage";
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
    base: "/sf-plan/",
    resolve: {
      alias: {
        "@": pathSrc,
        "@monorepo/auth": resolve(__vite_injected_original_dirname, "../../packages/auth"),
        "@monorepo/utils": resolve(__vite_injected_original_dirname, "../../utils"),
        "@monorepo/ui": resolve(__vite_injected_original_dirname, "../../packages/ui"),
        "@monorepo/styles": resolve(__vite_injected_original_dirname, "../../styles/index.css"),
        "@monorepo/svgIcon": resolve(__vite_injected_original_dirname, "../../packages/svgIcon"),
        "@oa": resolve(__vite_injected_original_dirname, "../oa/src"),
        "@planManage": resolve(__vite_injected_original_dirname, "src"),
        "@common": resolve(__vite_injected_original_dirname, "../common")
      }
    },
    server: {
      // 允许IP访问
      host: "0.0.0.0",
      // 应用端口 (默认:3000)
      port: Number(env.VITE_APP_PLAN_PORT),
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
        resolvers: [
          // 自动导入图标组件
          IconsResolver({}),
          ElementPlusResolver()
        ]
      }),
      Components({
        resolvers: [
          // 自动注册图标组件
          IconsResolver({
            enabledCollections: ["ep"]
          }),
          ElementPlusResolver()
        ],
        // 避免组件名称冲突
        directoryAsNamespace: true
      }),
      Icons({
        // 自动安装图标库
        autoInstall: true
      }),
      createSvgIconsPlugin({
        // 只指定 icons 包中的图标目录
        iconDirs: [
          resolve(__vite_injected_original_dirname, "src/assets/icons"),
          resolve(__vite_injected_original_dirname, "../common/assets/icons")
        ],
        // 指定symbolId格式
        symbolId: "icon-[dir]-[name]"
      })
    ],
    // 预加载项目必需的组件
    optimizeDeps: {
      include: [
        "vue",
        "vue-router",
        "pinia",
        "axios",
        "@vueuse/core",
        "path-to-regexp",
        "path-browserify"
      ]
    },
    // 构建配置
    build: {
      outDir: "dist_plan",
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAicGFja2FnZS5qc29uIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRjpcXFxcSDUtU3BhY2VGdXNpb25cXFxcYXBwc1xcXFxwbGFuTWFuYWdlXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJGOlxcXFxINS1TcGFjZUZ1c2lvblxcXFxhcHBzXFxcXHBsYW5NYW5hZ2VcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L0g1LVNwYWNlRnVzaW9uL2FwcHMvcGxhbk1hbmFnZS92aXRlLmNvbmZpZy50c1wiO2ltcG9ydCB0YWlsd2luZGNzcyBmcm9tICdAdGFpbHdpbmRjc3Mvdml0ZSdcclxuaW1wb3J0IHZ1ZSBmcm9tICdAdml0ZWpzL3BsdWdpbi12dWUnXHJcbmltcG9ydCB2dWVKc3ggZnJvbSAnQHZpdGVqcy9wbHVnaW4tdnVlLWpzeCdcclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ3BhdGgnXHJcbmltcG9ydCBBdXRvSW1wb3J0IGZyb20gJ3VucGx1Z2luLWF1dG8taW1wb3J0L3ZpdGUnXHJcbmltcG9ydCBJY29uc1Jlc29sdmVyIGZyb20gJ3VucGx1Z2luLWljb25zL3Jlc29sdmVyJ1xyXG5pbXBvcnQgSWNvbnMgZnJvbSAndW5wbHVnaW4taWNvbnMvdml0ZSdcclxuaW1wb3J0IHsgRWxlbWVudFBsdXNSZXNvbHZlciB9IGZyb20gJ3VucGx1Z2luLXZ1ZS1jb21wb25lbnRzL3Jlc29sdmVycydcclxuaW1wb3J0IENvbXBvbmVudHMgZnJvbSAndW5wbHVnaW4tdnVlLWNvbXBvbmVudHMvdml0ZSdcclxuaW1wb3J0IHsgQ29uZmlnRW52LCBkZWZpbmVDb25maWcsIGxvYWRFbnYsIFVzZXJDb25maWcgfSBmcm9tICd2aXRlJ1xyXG5pbXBvcnQgeyBjcmVhdGVTdmdJY29uc1BsdWdpbiB9IGZyb20gJ3ZpdGUtcGx1Z2luLXN2Zy1pY29ucydcclxuXHJcbmltcG9ydCB7IGRlcGVuZGVuY2llcywgbmFtZSwgdmVyc2lvbiB9IGZyb20gJy4vcGFja2FnZS5qc29uJ1xyXG5cclxuLyoqIFx1NUU3M1x1NTNGMFx1NzY4NFx1NTQwRFx1NzlGMFx1MzAwMVx1NzI0OFx1NjcyQ1x1MzAwMVx1OEZEMFx1ODg0Q1x1NjI0MFx1OTcwMFx1NzY4NGBub2RlYFx1NzI0OFx1NjcyQ1x1MzAwMVx1NEY5RFx1OEQ1Nlx1MzAwMVx1Njc4NFx1NUVGQVx1NjVGNlx1OTVGNFx1NzY4NFx1N0M3Qlx1NTc4Qlx1NjNEMFx1NzkzQSAqL1xyXG5jb25zdCBfX0FQUF9JTkZPX18gPSB7XHJcbiAgcGtnOiB7IG5hbWUsIHZlcnNpb24sIGRlcGVuZGVuY2llcyB9LFxyXG59XHJcblxyXG4vKiogXHU4MUVBXHU1MkE4XHU3NTFGXHU2MjEwXHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXHU2NjIwXHU1QzA0XHU3Njg0XHU1MUZEXHU2NTcwICovXHJcbmZ1bmN0aW9uIGdlbmVyYXRlRW52RGVmaW5lcyhlbnY6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4pIHtcclxuICBjb25zdCBkZWZpbmVzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge31cclxuXHJcbiAgLy8gXHU5MDREXHU1Mzg2XHU3M0FGXHU1ODgzXHU1M0Q4XHU5MUNGXHVGRjBDXHU4MUVBXHU1MkE4XHU3NTFGXHU2MjEwIGltcG9ydC5tZXRhLmVudi5YWFggXHU3Njg0XHU2NjIwXHU1QzA0XHJcbiAgT2JqZWN0LmtleXMoZW52KS5mb3JFYWNoKChrZXkpID0+IHtcclxuICAgIGlmIChrZXkuc3RhcnRzV2l0aCgnVklURV8nKSkge1xyXG4gICAgICBkZWZpbmVzW2BpbXBvcnQubWV0YS5lbnYuJHtrZXl9YF0gPSBKU09OLnN0cmluZ2lmeShlbnZba2V5XSlcclxuICAgIH1cclxuICB9KVxyXG5cclxuICByZXR1cm4gZGVmaW5lc1xyXG59XHJcblxyXG5jb25zdCBwYXRoU3JjID0gcmVzb2x2ZShfX2Rpcm5hbWUsICdzcmMnKVxyXG4vLyAgaHR0cHM6Ly9jbi52aXRlanMuZGV2L2NvbmZpZ1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoKHsgbW9kZSB9OiBDb25maWdFbnYpOiBVc2VyQ29uZmlnID0+IHtcclxuICBjb25zdCBlbnYgPSBsb2FkRW52KG1vZGUsICcuLi8uLi8nKVxyXG4gIHJldHVybiB7XHJcbiAgICBiYXNlOiAnL3NmLXBsYW4vJyxcclxuICAgIHJlc29sdmU6IHtcclxuICAgICAgYWxpYXM6IHtcclxuICAgICAgICAnQCc6IHBhdGhTcmMsXHJcbiAgICAgICAgJ0Btb25vcmVwby9hdXRoJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi9wYWNrYWdlcy9hdXRoJyksXHJcbiAgICAgICAgJ0Btb25vcmVwby91dGlscyc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vLi4vdXRpbHMnKSxcclxuICAgICAgICAnQG1vbm9yZXBvL3VpJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi9wYWNrYWdlcy91aScpLFxyXG4gICAgICAgICdAbW9ub3JlcG8vc3R5bGVzJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi9zdHlsZXMvaW5kZXguY3NzJyksXHJcbiAgICAgICAgJ0Btb25vcmVwby9zdmdJY29uJzogcmVzb2x2ZShfX2Rpcm5hbWUsICcuLi8uLi9wYWNrYWdlcy9zdmdJY29uJyksXHJcbiAgICAgICAgJ0BvYSc6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vb2Evc3JjJyksXHJcbiAgICAgICAgJ0BwbGFuTWFuYWdlJzogcmVzb2x2ZShfX2Rpcm5hbWUsICdzcmMnKSxcclxuICAgICAgICAnQGNvbW1vbic6IHJlc29sdmUoX19kaXJuYW1lLCAnLi4vY29tbW9uJyksXHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gICAgc2VydmVyOiB7XHJcbiAgICAgIC8vIFx1NTE0MVx1OEJCOElQXHU4QkJGXHU5NUVFXHJcbiAgICAgIGhvc3Q6ICcwLjAuMC4wJyxcclxuICAgICAgLy8gXHU1RTk0XHU3NTI4XHU3QUVGXHU1M0UzIChcdTlFRDhcdThCQTQ6MzAwMClcclxuICAgICAgcG9ydDogTnVtYmVyKGVudi5WSVRFX0FQUF9QTEFOX1BPUlQpLFxyXG4gICAgICAvLyBcdThGRDBcdTg4NENcdTY2MkZcdTU0MjZcdTgxRUFcdTUyQThcdTYyNTNcdTVGMDBcdTZENEZcdTg5QzhcdTU2NjhcclxuICAgICAgb3BlbjogZmFsc2UsXHJcbiAgICAgIC8vIHByb3h5OiB7XHJcbiAgICAgIC8vICAgLyoqIFx1NEVFM1x1NzQwNlx1NTI0RFx1N0YwMFx1NEUzQSAvZGV2LWFwaSBcdTc2ODRcdThCRjdcdTZDNDIgICovXHJcbiAgICAgIC8vICAgW2Vudi5WSVRFX0FQUF9CQVNFX0FQSV06IHtcclxuICAgICAgLy8gICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgLy8gICAgIC8vIFx1NjNBNVx1NTNFM1x1NTczMFx1NTc0MFxyXG4gICAgICAvLyAgICAgdGFyZ2V0OiBlbnYuVklURV9BUFBfQVBJX1VSTCxcclxuICAgICAgLy8gICAgIHJld3JpdGU6IChwYXRoKSA9PlxyXG4gICAgICAvLyAgICAgICBwYXRoLnJlcGxhY2UobmV3IFJlZ0V4cCgnXicgKyBlbnYuVklURV9BUFBfQkFTRV9BUEkpLCAnJyksXHJcbiAgICAgIC8vICAgfSxcclxuICAgICAgLy8gfSxcclxuICAgIH0sXHJcbiAgICBwbHVnaW5zOiBbXHJcbiAgICAgIHZ1ZSgpLFxyXG4gICAgICB0YWlsd2luZGNzcygpLFxyXG4gICAgICAvLyBqc3hcdTMwMDF0c3hcdThCRURcdTZDRDVcdTY1MkZcdTYzMDFcclxuICAgICAgdnVlSnN4KCksXHJcbiAgICAgIC8vIFx1ODFFQVx1NTJBOFx1NUJGQ1x1NTE2NVx1NTNDMlx1ODAwM1x1RkYxQSBodHRwczovL2dpdGh1Yi5jb20vc3h6ei9lbGVtZW50LXBsdXMtYmVzdC1wcmFjdGljZXMvYmxvYi9tYWluL3ZpdGUuY29uZmlnLnRzXHJcbiAgICAgIEF1dG9JbXBvcnQoe1xyXG4gICAgICAgIHJlc29sdmVyczogW1xyXG4gICAgICAgICAgLy8gXHU4MUVBXHU1MkE4XHU1QkZDXHU1MTY1XHU1NkZFXHU2ODA3XHU3RUM0XHU0RUY2XHJcbiAgICAgICAgICBJY29uc1Jlc29sdmVyKHt9KSxcclxuICAgICAgICAgIEVsZW1lbnRQbHVzUmVzb2x2ZXIoKSxcclxuICAgICAgICBdLFxyXG4gICAgICB9KSxcclxuICAgICAgQ29tcG9uZW50cyh7XHJcbiAgICAgICAgcmVzb2x2ZXJzOiBbXHJcbiAgICAgICAgICAvLyBcdTgxRUFcdTUyQThcdTZDRThcdTUxOENcdTU2RkVcdTY4MDdcdTdFQzRcdTRFRjZcclxuICAgICAgICAgIEljb25zUmVzb2x2ZXIoe1xyXG4gICAgICAgICAgICBlbmFibGVkQ29sbGVjdGlvbnM6IFsnZXAnXSxcclxuICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgRWxlbWVudFBsdXNSZXNvbHZlcigpLFxyXG4gICAgICAgIF0sXHJcbiAgICAgICAgLy8gXHU5MDdGXHU1MTREXHU3RUM0XHU0RUY2XHU1NDBEXHU3OUYwXHU1MUIyXHU3QTgxXHJcbiAgICAgICAgZGlyZWN0b3J5QXNOYW1lc3BhY2U6IHRydWUsXHJcbiAgICAgIH0pLFxyXG4gICAgICBJY29ucyh7XHJcbiAgICAgICAgLy8gXHU4MUVBXHU1MkE4XHU1Qjg5XHU4OEM1XHU1NkZFXHU2ODA3XHU1RTkzXHJcbiAgICAgICAgYXV0b0luc3RhbGw6IHRydWUsXHJcbiAgICAgIH0pLFxyXG4gICAgICBjcmVhdGVTdmdJY29uc1BsdWdpbih7XHJcbiAgICAgICAgLy8gXHU1M0VBXHU2MzA3XHU1QjlBIGljb25zIFx1NTMwNVx1NEUyRFx1NzY4NFx1NTZGRVx1NjgwN1x1NzZFRVx1NUY1NVxyXG4gICAgICAgIGljb25EaXJzOiBbXHJcbiAgICAgICAgICByZXNvbHZlKF9fZGlybmFtZSwgJ3NyYy9hc3NldHMvaWNvbnMnKSxcclxuICAgICAgICAgIHJlc29sdmUoX19kaXJuYW1lLCAnLi4vY29tbW9uL2Fzc2V0cy9pY29ucycpLFxyXG4gICAgICAgIF0sXHJcbiAgICAgICAgLy8gXHU2MzA3XHU1QjlBc3ltYm9sSWRcdTY4M0NcdTVGMEZcclxuICAgICAgICBzeW1ib2xJZDogJ2ljb24tW2Rpcl0tW25hbWVdJyxcclxuICAgICAgfSksXHJcbiAgICBdLFxyXG4gICAgLy8gXHU5ODg0XHU1MkEwXHU4RjdEXHU5ODc5XHU3NkVFXHU1RkM1XHU5NzAwXHU3Njg0XHU3RUM0XHU0RUY2XHJcbiAgICBvcHRpbWl6ZURlcHM6IHtcclxuICAgICAgaW5jbHVkZTogW1xyXG4gICAgICAgICd2dWUnLFxyXG4gICAgICAgICd2dWUtcm91dGVyJyxcclxuICAgICAgICAncGluaWEnLFxyXG4gICAgICAgICdheGlvcycsXHJcbiAgICAgICAgJ0B2dWV1c2UvY29yZScsXHJcbiAgICAgICAgJ3BhdGgtdG8tcmVnZXhwJyxcclxuICAgICAgICAncGF0aC1icm93c2VyaWZ5JyxcclxuICAgICAgXSxcclxuICAgIH0sXHJcbiAgICAvLyBcdTY3ODRcdTVFRkFcdTkxNERcdTdGNkVcclxuICAgIGJ1aWxkOiB7XHJcbiAgICAgIG91dERpcjogJ2Rpc3RfcGxhbicsXHJcbiAgICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMjAwMCxcclxuICAgICAgbWluaWZ5OiAndGVyc2VyJyxcclxuICAgICAgdGVyc2VyT3B0aW9uczoge1xyXG4gICAgICAgIGNvbXByZXNzOiB7XHJcbiAgICAgICAgICBrZWVwX2luZmluaXR5OiB0cnVlLFxyXG4gICAgICAgICAgZHJvcF9jb25zb2xlOiB0cnVlLFxyXG4gICAgICAgICAgZHJvcF9kZWJ1Z2dlcjogdHJ1ZSxcclxuICAgICAgICAgIHB1cmVfZnVuY3M6IFtcclxuICAgICAgICAgICAgJ2NvbnNvbGUubG9nJyxcclxuICAgICAgICAgICAgJ2NvbnNvbGUuaW5mbycsXHJcbiAgICAgICAgICAgICdjb25zb2xlLmRlYnVnJyxcclxuICAgICAgICAgICAgJ2NvbnNvbGUud2FybicsXHJcbiAgICAgICAgICBdLCAvLyBcdTc5RkJcdTk2NjRcdTYyNDBcdTY3MDljb25zb2xlXHJcbiAgICAgICAgfSxcclxuICAgICAgICBmb3JtYXQ6IHtcclxuICAgICAgICAgIGNvbW1lbnRzOiBmYWxzZSxcclxuICAgICAgICB9LFxyXG4gICAgICB9LFxyXG4gICAgICByb2xsdXBPcHRpb25zOiB7XHJcbiAgICAgICAgb3V0cHV0OiB7XHJcbiAgICAgICAgICAvLyBcdTc1MjhcdTRFOEVcdTRFQ0VcdTUxNjVcdTUzRTNcdTcwQjlcdTUyMUJcdTVFRkFcdTc2ODRcdTU3NTdcdTc2ODRcdTYyNTNcdTUzMDVcdThGOTNcdTUxRkFcdTY4M0NcdTVGMEZbbmFtZV1cdTg4NjhcdTc5M0FcdTY1ODdcdTRFRjZcdTU0MEQsW2hhc2hdXHU4ODY4XHU3OTNBXHU4QkU1XHU2NTg3XHU0RUY2XHU1MTg1XHU1QkI5aGFzaFx1NTAzQ1xyXG4gICAgICAgICAgZW50cnlGaWxlTmFtZXM6ICdqcy9bbmFtZV0uW2hhc2hdLmpzJyxcclxuICAgICAgICAgIC8vIFx1NzUyOFx1NEU4RVx1NTQ3RFx1NTQwRFx1NEVFM1x1NzgwMVx1NjJDNlx1NTIwNlx1NjVGNlx1NTIxQlx1NUVGQVx1NzY4NFx1NTE3MVx1NEVBQlx1NTc1N1x1NzY4NFx1OEY5M1x1NTFGQVx1NTQ3RFx1NTQwRFxyXG4gICAgICAgICAgY2h1bmtGaWxlTmFtZXM6ICdqcy9bbmFtZV0uW2hhc2hdLmpzJyxcclxuICAgICAgICAgIC8vIFx1NzUyOFx1NEU4RVx1OEY5M1x1NTFGQVx1OTc1OVx1NjAwMVx1OEQ0NFx1NkU5MFx1NzY4NFx1NTQ3RFx1NTQwRFx1RkYwQ1tleHRdXHU4ODY4XHU3OTNBXHU2NTg3XHU0RUY2XHU2MjY5XHU1QzU1XHU1NDBEXHJcbiAgICAgICAgICBhc3NldEZpbGVOYW1lczogKGFzc2V0SW5mbzogYW55KSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IGluZm8gPSBhc3NldEluZm8ubmFtZS5zcGxpdCgnLicpXHJcbiAgICAgICAgICAgIGxldCBleHRUeXBlID0gaW5mb1tpbmZvLmxlbmd0aCAtIDFdXHJcbiAgICAgICAgICAgIC8vIGNvbnNvbGUubG9nKCdcdTY1ODdcdTRFRjZcdTRGRTFcdTYwNkYnLCBhc3NldEluZm8ubmFtZSlcclxuICAgICAgICAgICAgaWYgKFxyXG4gICAgICAgICAgICAgIC9cXC4obXA0fHdlYm18b2dnfG1wM3x3YXZ8ZmxhY3xhYWMpKFxcPy4qKT8kL2kudGVzdChhc3NldEluZm8ubmFtZSlcclxuICAgICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgICAgZXh0VHlwZSA9ICdtZWRpYSdcclxuICAgICAgICAgICAgfSBlbHNlIGlmICgvXFwuKHBuZ3xqcGU/Z3xnaWZ8c3ZnKShcXD8uKik/JC8udGVzdChhc3NldEluZm8ubmFtZSkpIHtcclxuICAgICAgICAgICAgICBleHRUeXBlID0gJ2ltZydcclxuICAgICAgICAgICAgfSBlbHNlIGlmICgvXFwuKHdvZmYyP3xlb3R8dHRmfG90ZikoXFw/LiopPyQvaS50ZXN0KGFzc2V0SW5mby5uYW1lKSkge1xyXG4gICAgICAgICAgICAgIGV4dFR5cGUgPSAnZm9udHMnXHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIGAke2V4dFR5cGV9L1tuYW1lXS5baGFzaF0uW2V4dF1gXHJcbiAgICAgICAgICB9LFxyXG4gICAgICAgICAgLy8gXHU2MjRCXHU1MkE4XHU1MjA2XHU1NzU3XHU5MTREXHU3RjZFXHJcbiAgICAgICAgICBtYW51YWxDaHVua3M6IChpZCkgPT4ge1xyXG4gICAgICAgICAgICAvLyBcdTU3RkFcdTc4NDBcdTVFOTNcdTUyMDZcdTU3NTdcclxuICAgICAgICAgICAgaWYgKFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvdnVlLycpIHx8XHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AdnVlLycpIHx8XHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy92dWUtcm91dGVyLycpIHx8XHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9waW5pYS8nKVxyXG4gICAgICAgICAgICApIHtcclxuICAgICAgICAgICAgICByZXR1cm4gJ3Z1ZS12ZW5kb3InXHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIC8vIEVsZW1lbnQgUGx1c1x1NzZGOFx1NTE3M1x1NTIwNlx1NTc1NyAtIFx1NjMwOVx1OTcwMFx1NTJBMFx1OEY3RFxyXG4gICAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9lbGVtZW50LXBsdXMvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL0BlbGVtZW50LXBsdXMvJylcclxuICAgICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgICAgcmV0dXJuICdlbGVtZW50LXBsdXMnXHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIC8vIFZ1ZVVzZVx1NzZGOFx1NTE3M1x1NTIwNlx1NTc1N1xyXG4gICAgICAgICAgICBpZiAoaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AdnVldXNlLycpKSB7XHJcbiAgICAgICAgICAgICAgcmV0dXJuICd2dWUtdXNlJ1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBcdTUxNzZcdTRFRDZcdTVFMzhcdTc1MjhcdTVERTVcdTUxNzdcdTVFOTNcdTUyMDZcdTU3NTdcclxuICAgICAgICAgICAgaWYgKFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvYXhpb3MvJykgfHxcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2xvZGFzaC8nKSB8fFxyXG4gICAgICAgICAgICAgIGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvZGF5anMvJylcclxuICAgICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgICAgcmV0dXJuICd1dGlscydcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gXHU1MkE4XHU3NTNCXHU3NkY4XHU1MTczXHU1RTkzXHU1MjA2XHU1NzU3XHJcbiAgICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgICBpZC5pbmNsdWRlcygnbm9kZV9tb2R1bGVzL2FuaW1hdGUuY3NzLycpIHx8XHJcbiAgICAgICAgICAgICAgaWQuaW5jbHVkZXMoJ25vZGVfbW9kdWxlcy9AZm9ybWtpdC9hdXRvLWFuaW1hdGUvJylcclxuICAgICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgICAgcmV0dXJuICdhbmltYXRpb25zJ1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBcdTUxNzZcdTRFRDZcdTdCMkNcdTRFMDlcdTY1QjlcdTVFOTNcdTUyMDZcdTU3NTdcclxuICAgICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKCdub2RlX21vZHVsZXMvJykpIHtcclxuICAgICAgICAgICAgICByZXR1cm4gJ3ZlbmRvcidcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgfSxcclxuICAgICAgICB9LFxyXG4gICAgICB9LFxyXG4gICAgICAvLyBcdTU0MkZcdTc1MjgvXHU3OTgxXHU3NTI4IENTUyBcdTRFRTNcdTc4MDFcdTYyQzZcdTUyMDZcclxuICAgICAgY3NzQ29kZVNwbGl0OiB0cnVlLFxyXG4gICAgICAvLyBcdTY3ODRcdTVFRkFcdTU0MEVcdTY2MkZcdTU0MjZcdTc1MUZcdTYyMTAgc291cmNlIG1hcCBcdTY1ODdcdTRFRjZcclxuICAgICAgc291cmNlbWFwOiBmYWxzZSxcclxuICAgICAgLy8gXHU1NDJGXHU3NTI4L1x1Nzk4MVx1NzUyOCBnemlwIFx1NTM4Qlx1N0YyOVx1NTkyN1x1NUMwRlx1NjJBNVx1NTQ0QVxyXG4gICAgICByZXBvcnRDb21wcmVzc2VkU2l6ZTogZmFsc2UsXHJcbiAgICB9LFxyXG4gICAgZGVmaW5lOiB7XHJcbiAgICAgIF9fQVBQX0lORk9fXzogSlNPTi5zdHJpbmdpZnkoX19BUFBfSU5GT19fKSxcclxuICAgICAgLi4uZ2VuZXJhdGVFbnZEZWZpbmVzKGVudiksXHJcbiAgICB9LFxyXG4gIH1cclxufSlcclxuIiwgIntcclxuICBcIm5hbWVcIjogXCJAbW9ub3JlcG8vcGxhbi1tYW5hZ2VcIixcclxuICBcInByaXZhdGVcIjogdHJ1ZSxcclxuICBcInZlcnNpb25cIjogXCIxLjAuMFwiLFxyXG4gIFwidHlwZVwiOiBcIm1vZHVsZVwiLFxyXG4gIFwic2NyaXB0c1wiOiB7XHJcbiAgICBcImRldlwiOiBcInZpdGVcIixcclxuICAgIFwiYnVpbGRcIjogXCJ2aXRlIGJ1aWxkXCIsXHJcbiAgICBcInByZXZpZXdcIjogXCJ2aXRlIHByZXZpZXdcIixcclxuICAgIFwibGludFwiOiBcImVzbGludCAuIC0tZXh0IC52dWUsLmpzLC5qc3gsLmNqcywubWpzLC50cywudHN4LC5jdHMsLm10cyAtLWZpeFwiXHJcbiAgfSxcclxuICBcImRlcGVuZGVuY2llc1wiOiB7XHJcbiAgICBcIkBtb25vcmVwby91aVwiOiBcIndvcmtzcGFjZToqXCIsXHJcbiAgICBcImZpbGUtc2F2ZXJcIjogXCJeMi4wLjVcIixcclxuICAgIFwieGxzeFwiOiBcIl4wLjE4LjVcIlxyXG4gIH0sXHJcbiAgXCJkZXZEZXBlbmRlbmNpZXNcIjoge1xyXG4gICAgXCJAdHlwZXMvZmlsZS1zYXZlclwiOiBcIl4yLjAuN1wiXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNlIsT0FBTyxpQkFBaUI7QUFDclQsT0FBTyxTQUFTO0FBQ2hCLE9BQU8sWUFBWTtBQUNuQixTQUFTLGVBQWU7QUFDeEIsT0FBTyxnQkFBZ0I7QUFDdkIsT0FBTyxtQkFBbUI7QUFDMUIsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsMkJBQTJCO0FBQ3BDLE9BQU8sZ0JBQWdCO0FBQ3ZCLFNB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
