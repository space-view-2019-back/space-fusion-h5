/**
 * 3d-tiles-renderer@0.3.46 模块扩充（module augmentation）
 * 官方 index.d.ts 未声明 controls 系（GlobeControls.js 无同名 d.ts），
 * strict 模式下 import 必报 TS2305；此处与官方 d.ts 合并补齐用到的符号。
 * 签名溯源：GlobeControls.js:32/34/46、EnvironmentControls.js:78/101/154/160/172/522/606/714/737
 */
import type { Ellipsoid, TilesRenderer } from '3d-tiles-renderer'
import type { Camera, Scene, Vector3 } from 'three'

declare module '3d-tiles-renderer' {
  export class GlobeControls {
    constructor(
      scene?: Scene | null,
      camera?: Camera | null,
      domElement?: HTMLElement | null,
      tilesRenderer?: TilesRenderer | null
    )
    /** 椭球读自绑定 tilesRenderer.ellipsoid（米制内禀，与瓦片数据共用定义） */
    readonly ellipsoid: Ellipsoid | null
    enabled: boolean
    enableDamping: boolean
    setScene(scene: Scene): void
    setCamera(camera: Camera): void
    setTilesRenderer(tilesRenderer: TilesRenderer): void
    getPivotPoint(target: Vector3): Vector3
    update(deltaTime?: number): void
    adjustCamera(camera: Camera): void
    dispose(): void
  }
}
