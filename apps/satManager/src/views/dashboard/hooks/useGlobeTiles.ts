/**
 * 街道瓦片叠加接入层：调度器惰性创建 + onFrame 帧驱动 + 归属条节流写入
 *
 * 惰性创建：首帧即建（调度器远端门控零开销，无需按视距延迟建）；
 * 归属条与潜航子系统共用元素（dive 总开关默认禁用，写入方天然互斥；
 * 若未来启用潜航——DIVE 态归属由 useDiveView 写、OVERVIEW 态由本层写，
 * 相位互斥仍成立）。释放序：onFrame 反注册 → 调度器 dispose → 归属清空。
 */
import type * as THREE from 'three'

import { GLOBE_TILES } from '../three/constants'
import { createGlobeTiles, type GlobeTilesHandle } from '../three/globeTiles'

export interface GlobeTilesDeps {
  getEarthGroup: () => THREE.Group
  getRenderer: () => THREE.WebGLRenderer
  getOverviewCamera: () => THREE.PerspectiveCamera
  /** useThreeEarth.onFrame（统一 rAF 驱动） */
  onFrame: (cb: (elapsedMs: number) => void) => () => void
  /** 归属条元素（可选）：静态前缀 + 活动源文本，空串时 CSS :empty 自动隐藏 */
  attributionEl?: HTMLElement
}

export interface GlobeTilesBinding {
  /** 幂等释放（先于 useThreeEarth.dispose 执行） */
  dispose(): void
}

/** 归属条写入节流（毫秒；条款要求常驻展示，节流防频写 DOM） */
const ATTRIB_INTERVAL_MS = 500

export const useGlobeTiles = (deps: GlobeTilesDeps): GlobeTilesBinding => {
  const { getEarthGroup, getRenderer, getOverviewCamera, onFrame } = deps
  const attributionEl = deps.attributionEl

  const tiles: GlobeTilesHandle = createGlobeTiles(
    getEarthGroup(),
    getRenderer()
  )

  /** 上次归属条写入内容（变更才写 DOM）与时间戳（-Infinity 保证首帧即写） */
  let lastAttrib = ''
  let lastAttribMs = -Infinity
  let disposed = false

  const unbind = onFrame((elapsedMs) => {
    if (disposed) return
    tiles.update(getOverviewCamera())
    if (!attributionEl) return
    if (elapsedMs - lastAttribMs < ATTRIB_INTERVAL_MS) return
    lastAttribMs = elapsedMs
    const text = tiles.getAttribution()
    const full = text ? GLOBE_TILES.attributionPrefix + text : ''
    if (full !== lastAttrib) {
      lastAttrib = full
      attributionEl.innerHTML = full
    }
  })

  const dispose = () => {
    if (disposed) return
    disposed = true
    unbind()
    tiles.dispose()
    if (attributionEl && lastAttrib) {
      lastAttrib = ''
      attributionEl.innerHTML = ''
    }
  }

  return { dispose }
}
