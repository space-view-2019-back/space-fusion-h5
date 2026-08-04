/**
 * 街景潜航瓦片数据层（纯数据：无相机、无控制器）
 *
 * 单一 TilesRenderer 消费 Cesium ion asset 96188（OSM Buildings，b3dm）。
 * 地形(asset 1)/影像(asset 2) 经 T0 探测为非 3D Tiles 格式（quantized-mesh /
 * Bing key），0.3.46 无消费插件，用户裁决保留 ION.assets 键作扩展位、本期不启用。
 *
 * 坐标空间：ECEF 米制（group.rotation.x = -π/2 转 three Y-up），
 * 与俯瞰单位球空间相差 6 个数量级，overview 相机 far(100) 天然裁掉，互不可见。
 *
 * 性能契约：update / getCameraHeightM 路径仅用模块级 scratch（零帧内分配）；
 * dispose 幂等（disposed 旗标，双调用无副作用）。
 */
import * as THREE from 'three'
import {
  CesiumIonAuthPlugin,
  TilesRenderer,
  WGS84_ELLIPSOID,
} from '3d-tiles-renderer'
import {
  GLTFExtensionsPlugin,
  TilesFadePlugin,
} from '3d-tiles-renderer/plugins'
// 物理路径约定同 useThreeEarth（tsconfig moduleResolution=node 不解析 exports 映射）
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'

import { ION_ACCESS_TOKEN } from '@/constants/cesiumIon'

import { ION } from './constants'

/** 帧序列 scratch：getCameraHeightM 的 world→瓦片局部逆变换（零分配复用） */
const scratchPos = new THREE.Vector3()
/** 大地坐标 scratch：getPositionToCartographic 原地写回（lat/lon 弧度、height 米） */
const scratchCarto = { lat: 0, lon: 0, height: 0 }
/** 归属 scratch：getAttributions(target) 原地追加，调用前清零长度复用 */
const scratchAttributions: Array<{ type: string; value: string }> = []

export interface DiveTilesHandle {
  /** 帧驱动（DIVE 态，camera.updateMatrixWorld() 之后调用）：setResolutionFromRenderer+setCamera+update */
  update(camera: THREE.Camera, renderer: THREE.WebGLRenderer): void
  /** 相机相对 WGS84 椭球大地高（米）；group 矩阵逆变换已内含；无效返回 +Infinity（防误触退出） */
  getCameraHeightM(camera: THREE.Camera): number
  /** 动态归属 HTML（取建筑渲染器 getAttributions()[0]?.value ?? ''；可见瓦片为空时返回 ''） */
  getAttribution(): string
  /** 建筑渲染器（供 GlobeControls 第 4 参绑定；controls 椭球读自此.ellipsoid） */
  getControlsRenderer(): TilesRenderer
  /** 幂等：remove group + tiles.dispose（含插件链/DRACO 自动释放）+ env 纹理 + 失败回调摘除 */
  dispose(): void
}

/** 构建即注册渲染器 group 到 scene（rotation.x=-π/2）+ 插件组 + env 白纹理（D6） */
export const createDiveTiles = (scene: THREE.Scene): DiveTilesHandle => {
  const tiles = new TilesRenderer()

  // ion 鉴权（assetId 经 endpoint 换临时 Bearer token，autoRefreshToken 默认开启）
  tiles.registerPlugin(
    new CesiumIonAuthPlugin({
      apiToken: ION_ACCESS_TOKEN,
      assetId: ION.assets.buildings,
    })
  )

  // DRACO 兜底：解码器自托管（BASE_URL + dracoPath，base '/sf-sat/'）。
  // T0 实测 96188 无 draco 压缩，解码器惰性实例化——注册零运行期成本，
  // 换用含 draco 的资产时无需改动（官方范式 ion-ex.js:48-52）
  const dracoLoader = new DRACOLoader().setDecoderPath(
    import.meta.env.BASE_URL + ION.dracoPath
  )
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader }))

  // 瓦片淡入淡出（官方范式 gmaps-ex.js:85，默认参数）
  tiles.registerPlugin(new TilesFadePlugin())

  tiles.fetchOptions.mode = 'cors'
  /** SSE 目标（官方示例基线，静态值一次性设置） */
  tiles.errorTarget = ION.errorTarget

  // ECEF Z-up → three Y-up（官方范式 gmaps-ex.js:89）
  tiles.group.rotation.x = -Math.PI / 2
  scene.add(tiles.group)

  // env 白纹理：OSM Buildings 为 MeshStandardMaterial，无 env 时 metalness 项黑脸
  // （D6，ion-ex.js:104-107）。⚠ scene 与俯瞰共享——useDiveView 按相位切
  // scene.environment 保证 OVERVIEW 视觉逐位不变，dispose 此处兜底摘除
  const env = new THREE.DataTexture(
    new Uint8Array(64 * 64 * 4).fill(255),
    64,
    64
  )
  env.mapping = THREE.EquirectangularReflectionMapping
  env.needsUpdate = true
  scene.environment = env

  // group 世界矩阵挂载后恒定（父级 scene 无变换）：一次性求逆复用，
  // getCameraHeightM 帧路径零矩阵运算开销
  tiles.group.updateMatrixWorld(true)
  const groupMatrixInverse = tiles.group.matrixWorld.clone().invert()

  // 失败降级：0.3.46 无 'load-error' 事件（事件表仅 load-tile-set/load-model 等，
  // TilesRenderer.d.ts:7-20），改挂 manager.onError——覆盖全部内容加载器
  // （B3DM/PNTS/I3DM/CMPT/GLTF，TilesRenderer.js:609-664）。
  // 语义：每渲染器仅 warn 一次 + 该层降级停用（update 空操作）；
  // 状态机退出判定仅依赖相机高程（getCameraHeightM 与瓦片存活无关），降级后仍可收敛退出
  let degraded = false
  tiles.manager.onError = (url: string) => {
    if (degraded) return
    degraded = true
    console.warn('[diveTiles] 瓦片加载失败，该层降级停用:', url)
  }

  let disposed = false

  const update = (camera: THREE.Camera, renderer: THREE.WebGLRenderer) => {
    if (disposed || degraded) return
    tiles.setResolutionFromRenderer(camera, renderer)
    tiles.setCamera(camera)
    tiles.update()
  }

  const getCameraHeightM = (camera: THREE.Camera): number => {
    if (disposed) return Infinity
    // world → 瓦片局部（group 逆矩阵）→ WGS84 大地高
    scratchPos.copy(camera.position).applyMatrix4(groupMatrixInverse)
    WGS84_ELLIPSOID.getPositionToCartographic(scratchPos, scratchCarto)
    return Number.isFinite(scratchCarto.height) ? scratchCarto.height : Infinity
  }

  const getAttribution = (): string => {
    if (disposed) return ''
    scratchAttributions.length = 0
    tiles.getAttributions(scratchAttributions)
    return scratchAttributions[0]?.value ?? ''
  }

  const getControlsRenderer = (): TilesRenderer => tiles

  const dispose = () => {
    if (disposed) return
    disposed = true
    // 失败回调摘除（置空逻辑而非 null：LoadingManager.onError 类型非可空）
    tiles.manager.onError = () => undefined
    scene.remove(tiles.group)
    // 插件链随 dispose 释放（GLTFExtensionsPlugin autoDispose 默认 true → DRACO 解码器回收）
    tiles.dispose()
    env.dispose()
    if (scene.environment === env) scene.environment = null
  }

  return {
    update,
    getCameraHeightM,
    getAttribution,
    getControlsRenderer,
    dispose,
  }
}
