/**
 * satellite.js v7 wasm 运行时桩（vite.config.ts 别名替换 #wasm-single-thread / #wasm-multi-thread）
 *
 * 背景：satellite.js 的 dist/index.js 静态再导出 wasm 分支，两个 wasm 入口仅被
 * dist/wasm/runtimes 的 createSingleThreadRuntime/createMultiThreadRuntime 动态 import。
 * 真实入口 wasm-build/pthreads-release 含 top-level await 与 new Worker(new URL(自身))，
 * Vite 构建将其识别为 worker 入口按 iife 打包 → "iife does not support top-level await" 构建失败。
 * 本项目仅用纯 JS 版 SGP4（见 useTleSatellites），该分支从不执行；
 * 误调用时抛出明确错误便于定位，而非静默失败。
 */
export default () => {
  throw new Error(
    '[satellite-wasm-stub] wasm 运行时已禁用：本项目仅使用 satellite.js 纯 JS SGP4'
  )
}
