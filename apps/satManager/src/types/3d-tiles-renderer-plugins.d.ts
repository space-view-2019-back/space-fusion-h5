/**
 * '3d-tiles-renderer/plugins' 子路径 ambient 模块声明（script 式 d.ts，勿加顶层 import）。
 * 该子路径仅存在于 package.json exports 映射（无物理 plugins/ 目录）：
 * Vite 运行期经 exports 正常解析；tsc moduleResolution=node 忽略 exports 无法解析，
 * 故以 ambient 声明补齐类型面。构造函数运行期实测为默认值 spread 合并
 * （GLTFExtensionsPlugin.js:10-20 / TilesFadePlugin.js:234-239），options 整体与各字段
 * 皆可省略——官方 d.ts 标全必填属类型滞后，此处按运行期真实形态声明
 */
declare module '3d-tiles-renderer/plugins' {
  export class GLTFExtensionsPlugin {
    constructor(options?: {
      /** DRACO 解码器（官方范式兜底；null 时不注册 draco 解析） */
      dracoLoader?:
        | import('three/examples/jsm/loaders/DRACOLoader.js').DRACOLoader
        | null
      autoDispose?: boolean
    })
  }
  export class TilesFadePlugin {
    constructor(options?: {
      maximumFadeOutTiles?: number
      fadeRootTiles?: boolean
      fadeDuration?: number
    })
  }
}
