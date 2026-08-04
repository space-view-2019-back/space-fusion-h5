/**
 * 球面街道瓦片调度器（纯渲染数据层：无相机创建、无控制器）
 *
 * 屏幕空间误差（SSD）驱动的四叉树细分：每帧以优先队列反复细分
 * "投影最大"的叶瓦片，直到全部叶 ≤ maxTilePx 或达预算/源上限——
 * 天然远粗近细、正对点最密。
 *
 * 三条防闪铁律（2026-07-30 废弃版用户裁决"放大一直闪"的根治）：
 * ① 细分滞回：已细分父级须投影跌破 maxTilePx × splitHysteresis 才并回
 *    （阻尼漂移跨阈值时父子不再每帧互换）
 * ② 父瓦片保持：4 子瓦片全部就绪前父 mesh 恒可见（不做透明度淡变，
 *    切换瞬间像素同源无跳变，免透明排序）
 * ③ LRU 钉住：当前可见叶 + 保持中的父级不参与淘汰（断"淘汰-重载"循环闪）
 *
 * 坐标：瓦片经纬度网格经 lngLatToVector3(tileRadius) 采样贴球，
 * 与界线层同父（earthGroup）同映射——任意朝向恒对齐，无需额外变换。
 * 极冠（|lat|>85.05°）无 Mercator 瓦片，露底衬深色球（设计内，同未加载区语义）。
 */
import * as THREE from 'three'

import { GLOBE_TILES } from './constants'
import { lngLatToVector3 } from './geoSegments'
import {
  createTileLadder,
  mercYToLat,
  type TileCoord,
  type TileRegion,
} from './tileSource'

/** 瓦片节点键："z/x/y"（Map 键字符串拼接仅发生在加载/建节点时，帧路径读现有键） */
const keyOf = (z: number, x: number, y: number) => `${z}/${x}/${y}`

interface TileNode {
  coord: TileCoord
  /** 路由区域（建节点时一次性调用阶梯判定并缓存：双阶梯键，逐坐标确定性路由） */
  region: TileRegion
  /** 细分锁定：true = 已展开子级，并回需过滞回门限 */
  subdivided: boolean
  texture: THREE.Texture | null
  mesh: THREE.Mesh | null
  /** 'idle' 待载 | 'loading' 在途 | 'ready' 就绪 | 'failed' 失败（源切换时复位重试） */
  state: 'idle' | 'loading' | 'ready' | 'failed'
  /** 当帧投影尺寸（CSS px，SSD 判据） */
  px: number
  /** LRU 最近使用时间戳（逻辑钟，非 Date——单调自增即可） */
  lastUsed: number
}

/** 模块级 scratch：SSD 投影的瓦片中心世界坐标（帧内复写，零分配） */
const scratchCenter = new THREE.Vector3()
/** 模块级 scratch：renderer 尺寸读取 */
const scratchSize = new THREE.Vector2()
/** Y 轴单位向量（earthGroup 朝向反解用） */
const Y_AXIS = new THREE.Vector3(0, 1, 0)

/**
 * 瓦片贴片几何：经纬网格 ×patchSegments 逐点投球面（tileRadius）。
 * UV 约定：flipY 默认 true → uv.v=1 对图像顶缘（北），j=0 网格行 = 北缘 ✓
 */
const buildPatchGeometry = (coord: TileCoord): THREE.BufferGeometry => {
  const n = GLOBE_TILES.patchSegments
  const span = 2 ** coord.z
  const lon0 = (coord.x / span) * 360 - 180
  const lon1 = ((coord.x + 1) / span) * 360 - 180
  // 图像行 y 自上而下：y/span = 北缘纬度，(y+1)/span = 南缘纬度
  const latNorth = mercYToLat(coord.y / span)
  const latSouth = mercYToLat((coord.y + 1) / span)

  const rows = n + 1
  const positions = new Float32Array(rows * rows * 3)
  const uvs = new Float32Array(rows * rows * 2)
  const indices: number[] = []

  for (let j = 0; j < rows; j++) {
    const v = j / n
    const lat = latNorth + (latSouth - latNorth) * v
    for (let i = 0; i < rows; i++) {
      const u = i / n
      const lng = lon0 + (lon1 - lon0) * u
      const p = lngLatToVector3(lng, lat, GLOBE_TILES.tileRadius)
      const idx = j * rows + i
      positions[idx * 3] = p.x
      positions[idx * 3 + 1] = p.y
      positions[idx * 3 + 2] = p.z
      uvs[idx * 2] = u
      uvs[idx * 2 + 1] = 1 - v
    }
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * rows + i
      const b = a + 1
      const c = a + rows
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return geo
}

export interface GlobeTilesHandle {
  /** 帧驱动：视距门控 → SSD 细分 → 加载泵 → 可见性通道（挂 useThreeEarth.onFrame） */
  update(camera: THREE.PerspectiveCamera): void
  /** 活动源归属文本（瓦片层未显现时返回 ''，调用侧据此清归属条） */
  getAttribution(): string
  /** 幂等释放：全部节点几何/材质/纹理 + tilesGroup 摘除 */
  dispose(): void
}

/**
 * @param earthGroup 俯瞰地球组（瓦片 mesh 挂载其下，随地球朝向旋转）
 * @param renderer 各向异性上限读取 + 视口尺寸（SSD 投影换算）
 */
export const createGlobeTiles = (
  earthGroup: THREE.Group,
  renderer: THREE.WebGLRenderer
): GlobeTilesHandle => {
  const tilesGroup = new THREE.Group()
  tilesGroup.name = 'globeTiles'
  earthGroup.add(tilesGroup)

  const ladder = createTileLadder()
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)

  /** 全量节点表（会话级增长，键 "z/x/y"；纹理淘汰 ≠ 节点删除） */
  const nodes = new Map<string, TileNode>()
  /** 加载队列（瓦片键 FIFO） */
  const loadQueue: string[] = []
  /** 在途加载数 */
  let loading = 0
  /** 逻辑钟（LRU 序，单调自增，零系统调用） */
  let clock = 0
  /** 双阶梯上一帧活动源名（逐阶梯熔断切换 → 该区域 failed 节点复位重试） */
  const lastActiveNames: Record<TileRegion, string> = {
    china: '',
    global: '',
  }
  /** 上一帧是否有可见瓦片（归属条语义） */
  let anyVisible = false
  /** 上一帧视距是否在显现门限内 */
  let revealed = false
  /** LRU 淘汰钉住集（当帧可见叶 + 保持中的父级） */
  const pinned = new Set<string>()
  /** 本帧实际展开的节点键集（可见性递归判据，区别于跨帧 subdivided 旗标） */
  const expandedKeys = new Set<string>()

  let disposed = false

  /**
   * 省多边形精化就绪 → 缓存节点区域重算：路由翻转的瓦片弃当前态按新源重载。
   * 仅影响加载期"框内即中国"启发式误路由到高德空白瓦片的节点——原画面
   * 本就空白，重载属修复而非闪烁（父瓦片保持兜底重载窗口，铁律不受扰）
   */
  ladder.onRegionRefine(() => {
    if (disposed) return
    for (const node of nodes.values()) {
      const region = ladder.region(node.coord)
      if (region === node.region) continue
      node.region = region
      if (node.state === 'idle') continue
      // 在途：回调见 state 失配自弃（loading 计数回调内自愈），复位待重排
      // failed/ready：释放资源重载（ready 必弃旧 mesh/纹理——高德空白瓦片）
      if (node.mesh) {
        tilesGroup.remove(node.mesh)
        node.mesh.geometry.dispose()
        ;(node.mesh.material as THREE.Material).dispose()
        node.mesh = null
      }
      node.texture?.dispose()
      node.texture = null
      node.state = 'idle'
    }
  })

  const getNode = (z: number, x: number, y: number): TileNode => {
    const key = keyOf(z, x, y)
    let node = nodes.get(key)
    if (!node) {
      const coord: TileCoord = { z, x, y }
      node = {
        coord,
        region: ladder.region(coord),
        subdivided: false,
        texture: null,
        mesh: null,
        state: 'idle',
        px: 0,
        lastUsed: 0,
      }
      nodes.set(key, node)
    }
    return node
  }

  /** 瓦片中心世界坐标（earthGroup 仅绕 Y：local 经 R_y(θ) 即世界；θ=group 旋转） */
  const tileCenterWorld = (coord: TileCoord, theta: number): THREE.Vector3 => {
    const span = 2 ** coord.z
    const lngMid = ((coord.x + 0.5) / span) * 360 - 180
    const latMid = mercYToLat((coord.y + 0.5) / span)
    scratchCenter.copy(lngLatToVector3(lngMid, latMid, GLOBE_TILES.tileRadius))
    return scratchCenter.applyAxisAngle(Y_AXIS, theta)
  }

  /**
   * SSD 投影尺寸（CSS px）：瓦片弧长 / 相机距 × 屏幕换算。
   * 弧长取经纬跨度的较大者（赤道 z 瓦片 ≈ πR/2^z）；近距 h→0 时 px→∞ 驱动细分至源上限
   */
  const projectedPx = (
    node: TileNode,
    camPos: THREE.Vector3,
    theta: number,
    viewportH: number,
    fovRad: number
  ): number => {
    const span = 2 ** node.coord.z
    const lonSpanDeg = 360 / span
    const latMid = mercYToLat((node.coord.y + 0.5) / span)
    const latSpanDeg = Math.abs(
      mercYToLat(node.coord.y / span) - mercYToLat((node.coord.y + 1) / span)
    )
    const arc =
      ((Math.max(lonSpanDeg * Math.cos((latMid * Math.PI) / 180), latSpanDeg) *
        Math.PI) /
        180) *
      GLOBE_TILES.tileRadius
    const center = tileCenterWorld(node.coord, theta)
    // 距离地板 1e-5（= CAMERA.nearFloor，物理最小相机至瓦片面距离）：纯防除零。
    // 旧值 1e-4(≈638m) 在贴脸深缩（视距可至 0.99902）虚增距离 → 正下方瓦片投影
    // 被低估（z19 < maxTilePx）永不细分，z20 源上限不可达；降地板复真全距投影
    const dist = Math.max(camPos.distanceTo(center), 1e-5)
    return (arc / dist) * (viewportH / (2 * Math.tan(fovRad / 2)))
  }

  const createMaterial = (texture: THREE.Texture): THREE.MeshBasicMaterial =>
    new THREE.MeshBasicMaterial({
      map: texture,
      // 地图瓦片自带光照表达，MeshBasic 免场景光依赖；toneMapped=false 保原色不灰洗
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })

  /**
   * 加载泵：并发上限内取队首加载（源按节点路由区域逐瓦片解析）；
   * Image CORS anonymous（源层已验 ACAO:*）
   */
  const pumpLoads = () => {
    while (
      loading < GLOBE_TILES.concurrency &&
      loadQueue.length > 0 &&
      !disposed
    ) {
      const key = loadQueue.shift()
      if (key === undefined) break
      const node = nodes.get(key)
      // 出队时可能已淘汰/已在途/源已切换——状态复检
      if (!node || node.state !== 'idle') continue
      const source = ladder.active(node.region)
      node.state = 'loading'
      loading++
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        loading--
        if (disposed) return
        if (node.state !== 'loading') return
        source.report(true)
        const texture = new THREE.Texture(img)
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = anisotropy
        texture.needsUpdate = true
        node.texture = texture
        node.mesh = new THREE.Mesh(
          buildPatchGeometry(node.coord),
          createMaterial(texture)
        )
        node.mesh.visible = false
        tilesGroup.add(node.mesh)
        node.state = 'ready'
      }
      img.onerror = () => {
        loading--
        if (disposed) return
        if (node.state !== 'loading') return
        source.report(false)
        node.state = 'failed'
      }
      img.src = source.buildUrl(node.coord)
    }
  }

  /** LRU 淘汰：超容时释放最久未用的非钉住节点（纹理+几何+材质） */
  const evictIfNeeded = () => {
    if (nodes.size <= GLOBE_TILES.lruCapacity) return
    let oldestKey: string | null = null
    let oldestTime = Infinity
    for (const [key, node] of nodes) {
      if (pinned.has(key)) continue
      // 在途节点不淘汰（回调会写回；淘汰在途 → 回调空转但无害，仍跳过简化语义）
      if (node.state === 'loading') continue
      if (node.lastUsed < oldestTime) {
        oldestTime = node.lastUsed
        oldestKey = key
      }
    }
    if (oldestKey === null) return
    const node = nodes.get(oldestKey)
    nodes.delete(oldestKey)
    if (!node) return
    if (node.mesh) {
      tilesGroup.remove(node.mesh)
      node.mesh.geometry.dispose()
      ;(node.mesh.material as THREE.Material).dispose()
    }
    node.texture?.dispose()
  }

  const update = (camera: THREE.PerspectiveCamera) => {
    if (disposed) return
    const viewDist = camera.position.length()

    // 远端门控：整体隐藏、跳过全部调度（俯瞰常态零开销）
    if (viewDist > GLOBE_TILES.revealDistance) {
      if (revealed) {
        revealed = false
        tilesGroup.visible = false
        anyVisible = false
      }
      return
    }
    if (!revealed) {
      revealed = true
      tilesGroup.visible = true
    }

    // 逐阶梯熔断切换 → 该区域 failed 节点复位（新源重试，避免一次熔断永久空白；
    // 区域为地理键确定性路由，复位不误伤另一阶梯）
    for (const region of ['china', 'global'] as const) {
      const name = ladder.active(region).name
      if (name !== lastActiveNames[region]) {
        lastActiveNames[region] = name
        for (const node of nodes.values()) {
          if (node.state === 'failed' && node.region === region) {
            node.state = 'idle'
          }
        }
      }
    }

    const theta = earthGroup.rotation.y
    const camPos = camera.position
    renderer.getSize(scratchSize)
    const viewportH = scratchSize.y
    const fovRad = (camera.fov * Math.PI) / 180
    clock++

    // ——— SSD 优先细分：从根瓦片出发，反复细分投影最大叶（滞回门限防闪）———
    // expandedKeys：本帧实际展开的节点（可见性通道的"叶 vs 展开"判据，
    // 区别于跨帧残留的 subdivided 旗标——合并后的子树不进递归）
    expandedKeys.clear()
    const root = getNode(0, 0, 0)
    root.px = projectedPx(root, camPos, theta, viewportH, fovRad)
    const leaves: TileNode[] = [root]

    // 预算内循环：反复挑选"可细分且 px 最大"的叶展开（跳过已达源上限与
    // 未过门限者——混级场景下远端未封顶叶仍可持续细分）
    for (let guard = 0; guard < GLOBE_TILES.tileBudget * 4; guard++) {
      if (leaves.length >= GLOBE_TILES.tileBudget) break
      let maxIdx = -1
      let maxPx = -1
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i]
        // 源上限（逐区域阶梯：高德/Carto z20，OSM 兜底 z19 混级共存）：跳过不终止
        if (l.coord.z >= ladder.active(l.region).maxZoom) continue
        // 细分门限：未锁 → maxTilePx；已锁 → 须跌破 maxTilePx × splitHysteresis 才并回
        const threshold = l.subdivided
          ? GLOBE_TILES.maxTilePx * GLOBE_TILES.splitHysteresis
          : GLOBE_TILES.maxTilePx
        if (l.px <= threshold) continue
        if (l.px > maxPx) {
          maxPx = l.px
          maxIdx = i
        }
      }
      if (maxIdx < 0) break // 无可细分叶 → 全收敛

      // 展开：4 子级替换本叶（极冠瓦片源返空 → failed 态，露底衬球）
      const leaf = leaves[maxIdx]
      const { z, x, y } = leaf.coord
      const childCoords: TileCoord[] = [
        { z: z + 1, x: x * 2, y: y * 2 },
        { z: z + 1, x: x * 2 + 1, y: y * 2 },
        { z: z + 1, x: x * 2, y: y * 2 + 1 },
        { z: z + 1, x: x * 2 + 1, y: y * 2 + 1 },
      ]
      const children = childCoords.map((c) => {
        const child = getNode(c.z, c.x, c.y)
        child.px = projectedPx(child, camPos, theta, viewportH, fovRad)
        return child
      })
      leaf.subdivided = true
      expandedKeys.add(keyOf(z, x, y))
      leaves.splice(maxIdx, 1, ...children)
    }

    // ——— 加载入队 + 钉住集 + 时间戳 ———
    pinned.clear()
    for (const leaf of leaves) {
      const key = keyOf(leaf.coord.z, leaf.coord.x, leaf.coord.y)
      pinned.add(key)
      leaf.lastUsed = clock
      if (leaf.state === 'idle' && !loadQueue.includes(key)) {
        loadQueue.push(key)
      }
    }
    // 父瓦片保持：子级未全就绪的父级钉住（防 LRU 抽空保持层 → 黑斑闪）
    for (const leaf of leaves) {
      let { z, x, y } = leaf.coord
      while (z > 0) {
        z -= 1
        x = Math.floor(x / 2)
        y = Math.floor(y / 2)
        const parentKey = keyOf(z, x, y)
        pinned.add(parentKey)
        const parent = nodes.get(parentKey)
        if (parent) parent.lastUsed = clock
        // 已就绪链路上溯即可止（更上层必已被其父循环钉过）
        if (parent?.state === 'ready') break
      }
    }
    pumpLoads()

    // ——— 可见性通道：refine-replacement（父瓦片整体保持，杜绝部分替换 z-fight）———
    // 递归语义：叶节点就绪即显；展开节点须 4 子级区域全覆盖才交棒（自身隐藏），
    // 否则以自身就绪态兜底整区（部分就绪的子级不单独显现——与父同半径必闪）
    const applyVisibility = (node: TileNode): boolean => {
      const key = keyOf(node.coord.z, node.coord.x, node.coord.y)
      if (!expandedKeys.has(key)) {
        // 本帧叶（含被合并的滞回节点）：就绪即显
        const vis = node.state === 'ready'
        if (node.mesh) node.mesh.visible = vis
        return vis
      }
      // 本帧展开：递归 4 子级
      const { z, x, y } = node.coord
      const cz = z + 1
      const covered =
        applyVisibility(getNode(cz, x * 2, y * 2)) &&
        applyVisibility(getNode(cz, x * 2 + 1, y * 2)) &&
        applyVisibility(getNode(cz, x * 2, y * 2 + 1)) &&
        applyVisibility(getNode(cz, x * 2 + 1, y * 2 + 1))
      const fallback = !covered && node.state === 'ready'
      if (node.mesh) node.mesh.visible = fallback
      return covered || fallback
    }
    anyVisible = applyVisibility(root)

    // 残留清理：非本帧钉住集的 mesh 一律隐藏（合并子树/淘汰节点的兜底）
    for (const [key, node] of nodes) {
      if (node.mesh?.visible && !pinned.has(key)) {
        node.mesh.visible = false
      }
    }

    evictIfNeeded()
  }

  const getAttribution = (): string =>
    revealed && anyVisible ? ladder.attribution() : ''

  const dispose = () => {
    if (disposed) return
    disposed = true
    loadQueue.length = 0
    for (const node of nodes.values()) {
      if (node.mesh) {
        node.mesh.geometry.dispose()
        ;(node.mesh.material as THREE.Material).dispose()
      }
      node.texture?.dispose()
    }
    nodes.clear()
    pinned.clear()
    earthGroup.remove(tilesGroup)
  }

  return { update, getAttribution, dispose }
}
