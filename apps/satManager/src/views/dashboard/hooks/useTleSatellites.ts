import * as satellite from 'satellite.js'
import * as THREE from 'three'
import type { SatFovConfig } from '@common/api/sat-basic/types/UserModelTypes'
import { useAppStore } from '@common/store'
import dayjs from 'dayjs'

import { onBeforeUnmount } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { tleApi } from '@/utils/generatedRequest'

import {
  EARTH_RADIUS_METERS,
  SAT_ALTITUDE_SCALE,
  SAT_DEFAULT_ORBIT_HEIGHT_KM,
  SAT_FOV,
  SAT_MARKER,
  SAT_ORBIT_COLOR,
  SAT_ORBIT_OPACITY,
} from '../three/constants'
import {
  applyFixedScreenScale,
  createLabelSprite,
  disposeLabelSprite,
} from '../three/labelSprite'
import { createSatelliteIconTexture } from '../three/satelliteIcon'
import { createSatFov } from '../three/satFov'
import type { SatFovPyramid } from '../three/satFov'

/** reduced-motion 守护（模块级一次性求值，同 satFov / useBaseStations） */
const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 轨道环采样点数（惯性椭圆离散精度，闭合由 LineLoop 保证） */
const ORBIT_SEGMENTS = 128
/** TLE 查询时间窗（格式与现有 TleDetailsDialog 一致：'YYYY-MM-DD HH:mm:ss'） */
const TLE_LOOKBACK_DAYS = 15
const TLE_LOOKAHEAD_DAYS = 1
/** km → 场景单位的除数（WGS84 半长轴，单位 km） */
const KM_PER_UNIT = EARTH_RADIUS_METERS / 1000

type SatRec = ReturnType<typeof satellite.twoline2satrec>

/** TLE 查询返回的单条（结构子集，免去额外类型导入） */
interface TleRow {
  tleLine1?: string
  tleLine2?: string
  tleTime?: string
  name?: string
  valid?: boolean
}

/** 单星构建产物：SGP4 传播体 + 惯性椭圆 + 名称 + 配置轨道高度 */
interface BuiltSatellite {
  id: string
  satrec: SatRec
  eci: Float32Array
  name: string
  /** 配置轨道高度（km，已归一化：空/非数/<1 已兜底默认值） */
  orbitHeightKm: number
  /** 视场配置（来自 appStore.satelliteGroup；后端未返回时缺省） */
  fovConfig?: SatFovConfig
}

/** 轨道高度归一化：orbitHeight 为空/非数/<1 时兜底默认 LEO 高度 */
const normalizeOrbitHeight = (raw?: string): number => {
  const h = Number(raw)
  return Number.isFinite(h) && h >= 1 ? h : SAT_DEFAULT_ORBIT_HEIGHT_KM
}

/** 单星渲染物：图标 sprite + 惯性椭圆环 + 名称 label */
interface SatelliteRenderable {
  id: string
  satrec: SatRec
  /** 惯性系椭圆顶点（km），长度 ORBIT_SEGMENTS*3；逐帧用同一 gmst 旋转到地固系 */
  eci: Float32Array
  /**
   * 显示轨道半径（km）= 地球半径 + 轨道高度 × 视觉放大系数；
   * 逐帧归一化轨道环/点位半径（方向来自 SGP4，模长固定本值）
   */
  orbitRadiusKm: number
  point: THREE.Sprite
  pointMaterial: THREE.SpriteMaterial
  orbit: THREE.LineLoop
  orbitGeometry: THREE.BufferGeometry
  /** 环顶点缓冲引用，逐帧 in-place 填充（零几何重建） */
  orbitArr: Float32Array
  orbitAttr: THREE.BufferAttribute
  orbitMaterial: THREE.LineBasicMaterial
  label: THREE.Sprite
  /** 上一帧有效点位（propagate 偶发失败时沿用，避免闪烁） */
  lastDot: THREE.Vector3
  /** 视场棱锥（fovConfig 缺失/非法时为 null，不渲染视场） */
  fov: SatFovPyramid | null
}

/**
 * 卫星轨道业务（satellite.js / SGP4 平迁，替代旧 CZML 采样连线）
 *
 * 数据链：eventbus satelliteSelectChange → 逐星 tleApi.tleControllerQuery →
 * twoline2satrec → 预算一条惯性椭圆 + 每帧 eciToEcf(gmst(当前)) 画到地固系。
 *
 * 为什么这样画：旧实现把 ECEF 全时段采样连成一条线，地固系下多圈旋转成“网笼”；
 * 而同一轨道在惯性系只是一条闭合椭圆。本实现几何全部自算于“标准 ECEF”
 * （eciToEcf 惯例），与国界线框 lngLatToVector3 同坐标系，故环/点/国界天然对齐，
 * 无需任何偏角标定，且对任意倾角（含赤道）成立。名称取自 appStore，不依赖 CZML。
 *
 * 在 setup 上下文调用（内部注册 onBeforeUnmount 自动清理）。
 */
export const useTleSatellites = (deps: {
  getEarthGroup: () => THREE.Group
  onTick: (cb: (timeMs: number) => void) => () => void
  /** 视口 CSS 像素高度（标签固定像素尺寸换算） */
  getViewportHeight: () => number
  /** 概览相机（点击拾取射线构造，T4） */
  getCamera: () => THREE.PerspectiveCamera
  /** 渲染画布（点击拾取 NDC 换算，T4） */
  getDomElement: () => HTMLElement
}) => {
  const appStore = useAppStore()
  const monitorCenterStore = useMonitorCenterStore()

  /** id → 渲染物 */
  const renderables = new Map<string, SatelliteRenderable>()
  /** 当前选中卫星 ID，供每小时定时刷新 */
  let currentSatelliteIds: string[] = []
  let disposed = false

  /**
   * 视场配置反查（hook 级：fetchAll 每次 load 刷新；
   * getFovLimits 供姿态面板量程查询，与 fetchAll 兜底规则一致）
   */
  let fovConfigs = new Map<string, SatFovConfig>()

  // ——— 点击拾取 scratch（hook 级一次分配）———
  const raycaster = new THREE.Raycaster()
  const pickNdc = new THREE.Vector2()
  const pickTmp = new THREE.Vector3()
  /** earthGroup 逆世界矩阵（世界射线 → 局部系，抵消 -195° 居中旋转） */
  const pickInvMatrix = new THREE.Matrix4()

  /** 所有卫星共享的图标纹理 */
  let sharedIconTexture: THREE.CanvasTexture | undefined
  /** 上一次应用标签缩放时的视口高度（变化检测，避免逐帧换算） */
  let lastViewportH = 0
  /** 逐帧复用的临时 ECI 向量（传给 eciToEcf，避免每点分配） */
  const eciTmp = { x: 0, y: 0, z: 0 }

  const getIconTexture = (): THREE.CanvasTexture => {
    if (sharedIconTexture) return sharedIconTexture
    sharedIconTexture = createSatelliteIconTexture()
    return sharedIconTexture
  }

  /**
   * 由 appStore.satelliteGroup 建 卫星 id → 轨道高度（km）反查表。
   * 每次 load 遍历一次（星座卫星规模小）；orbitHeight 后端未返回时
   * 字段为空串，normalizeOrbitHeight 统一兜底默认高度。
   */
  const buildOrbitHeightMap = (): Map<string, number> => {
    const map = new Map<string, number>()
    const groups = appStore.satelliteGroup
    for (const constellation of Object.keys(groups)) {
      for (const sat of groups[constellation] ?? []) {
        map.set(sat.id, normalizeOrbitHeight(sat.orbitHeight))
      }
    }
    return map
  }

  /**
   * 由 appStore.satelliteGroup 建 卫星 id → 视场配置（fovConfig）反查表。
   * 仅登记显式配置存在者（未配置者在 fetchAll 兜底 SAT_FOV.defaultConfig）；
   * 渲染级校验（半角 > 0、sensorType 白名单）统一收敛于 createSatFov，
   * 显式非法配置按"该星无视场"降级，不回退默认。
   */
  const buildFovConfigMap = (): Map<string, SatFovConfig> => {
    const map = new Map<string, SatFovConfig>()
    const groups = appStore.satelliteGroup
    for (const constellation of Object.keys(groups)) {
      for (const sat of groups[constellation] ?? []) {
        if (sat.fovConfig) map.set(sat.id, sat.fovConfig)
      }
    }
    return map
  }

  /** 从 TLE 列表挑一条可用且最接近 now 的 */
  const pickTle = (info: TleRow[], now: number): TleRow | null => {
    const valid = info.filter(
      (b) => b && b.valid !== false && !!b.tleLine1 && !!b.tleLine2
    )
    if (valid.length === 0) return null
    let best = valid[0]
    let bestDiff = Infinity
    for (const b of valid) {
      const t = b.tleTime ? new Date(b.tleTime).getTime() : NaN
      const diff = Number.isFinite(t) ? Math.abs(t - now) : Infinity
      if (diff < bestDiff) {
        bestDiff = diff
        best = b
      }
    }
    return best
  }

  /** 由 satrec 预算一条惯性椭圆 + 周期；任一点传播失败返回 null（整星降级） */
  const buildOrbit = (
    satrec: SatRec,
    baseMs: number
  ): { eci: Float32Array; periodMs: number } | null => {
    const pv0 = satellite.propagate(satrec, new Date(baseMs))
    const nm = pv0?.meanElements?.nm ?? 0 // 平均角速度 rad/min
    if (!pv0 || !pv0.position || !(nm > 0)) return null
    const periodMs = ((2 * Math.PI) / nm) * 60000
    const eci = new Float32Array(ORBIT_SEGMENTS * 3)
    for (let k = 0; k < ORBIT_SEGMENTS; k++) {
      const t = baseMs + (k / ORBIT_SEGMENTS) * periodMs
      const pv = satellite.propagate(satrec, new Date(t))
      if (!pv || !pv.position) return null
      eci[k * 3] = pv.position.x
      eci[k * 3 + 1] = pv.position.y
      eci[k * 3 + 2] = pv.position.z
    }
    return { eci, periodMs }
  }

  const createRenderable = (b: BuiltSatellite): SatelliteRenderable => {
    const group = deps.getEarthGroup()

    // 多色图标配色已烘焙进纹理，材质不再 tint（默认白色即原样显示）
    const pointMaterial = new THREE.SpriteMaterial({
      map: getIconTexture(),
      transparent: true,
      depthWrite: false,
    })
    const point = new THREE.Sprite(pointMaterial)
    point.scale.set(SAT_MARKER.iconSize, SAT_MARKER.iconSize, 1)

    const orbitArr = new Float32Array(ORBIT_SEGMENTS * 3)
    const orbitGeometry = new THREE.BufferGeometry()
    const orbitAttr = new THREE.BufferAttribute(orbitArr, 3)
    orbitAttr.setUsage(THREE.DynamicDrawUsage)
    orbitGeometry.setAttribute('position', orbitAttr)
    const orbitMaterial = new THREE.LineBasicMaterial({
      color: SAT_ORBIT_COLOR,
      transparent: true,
      opacity: SAT_ORBIT_OPACITY,
    })
    const orbit = new THREE.LineLoop(orbitGeometry, orbitMaterial)

    const label = createLabelSprite(b.name, {
      fontSize: SAT_MARKER.labelFontSize,
      fixedScreen: true,
    })
    applyFixedScreenScale(label, deps.getViewportHeight())

    // 视场棱锥：配置有效 → 三层棱锥（侧膜/脊线/足迹）；缺省或非法 → 该星不渲染视场
    const fov = b.fovConfig ? createSatFov(b.fovConfig) : null
    if (fov) group.add(fov.group)

    group.add(point, orbit, label)
    return {
      id: b.id,
      satrec: b.satrec,
      eci: b.eci,
      // 地球半径（KM_PER_UNIT 即 WGS84 半长轴 km）+ 配置高度 × 视觉放大系数
      orbitRadiusKm: KM_PER_UNIT + b.orbitHeightKm * SAT_ALTITUDE_SCALE,
      point,
      pointMaterial,
      orbit,
      orbitGeometry,
      orbitArr,
      orbitAttr,
      orbitMaterial,
      label,
      lastDot: new THREE.Vector3(),
      fov,
    }
  }

  const disposeRenderable = (r: SatelliteRenderable) => {
    const group = deps.getEarthGroup()
    group.remove(r.point, r.orbit, r.label)
    r.fov?.dispose() // 视场棱锥自摘父节点并释放几何/材质
    r.pointMaterial.dispose()
    r.orbitGeometry.dispose()
    r.orbitMaterial.dispose()
    disposeLabelSprite(r.label)
  }

  /** 差集协调：取消的移除、新增/更新的重建 */
  const reconcile = (built: BuiltSatellite[]) => {
    const nextIds = new Set(built.map((b) => b.id))
    Array.from(renderables.keys()).forEach((id) => {
      if (!nextIds.has(id)) {
        disposeRenderable(renderables.get(id)!)
        renderables.delete(id)
      }
    })
    built.forEach((b) => {
      const existing = renderables.get(b.id)
      if (existing) disposeRenderable(existing)
      renderables.set(b.id, createRenderable(b))
    })
  }

  const removeAll = () => {
    renderables.forEach((r) => disposeRenderable(r))
    renderables.clear()
  }

  /** 逐星取 TLE → 建 satrec + 惯性椭圆；单星失败不影响其它 */
  const fetchAll = async (ids: string[]) => {
    const now = Date.now()
    const startTime = dayjs(now)
      .subtract(TLE_LOOKBACK_DAYS, 'day')
      .format('YYYY-MM-DD HH:mm:ss')
    const endTime = dayjs(now)
      .add(TLE_LOOKAHEAD_DAYS, 'day')
      .format('YYYY-MM-DD HH:mm:ss')

    // 配置轨道高度反查（后端 orbitHeight 未返回时统一兜底默认值）
    const orbitHeights = buildOrbitHeightMap()
    // 视场配置反查（后端 fovConfig 未返回时兜底 SAT_FOV.defaultConfig）；
    // 写入 hook 级缓存（getFovLimits 面板量程查询同源）
    fovConfigs = buildFovConfigMap()

    const results = await Promise.all(
      // 显式回收类型：字面量 fovConfig 经 ?? 兜底恒为 SatFovConfig（必填），
      // 收窄为 BuiltSatellite | null 后 filter 谓词与 reconcile 参数一致
      ids.map(async (id): Promise<BuiltSatellite | null> => {
        try {
          const res = await tleApi.tleControllerQuery({
            satelliteId: id,
            startTime,
            endTime,
          })
          const info = (res?.data?.info ?? []) as TleRow[]
          const bt = pickTle(info, now)
          if (!bt) {
            console.warn('[useTleSatellites] 无可用 TLE，跳过:', id)
            return null
          }
          let satrec: SatRec
          try {
            satrec = satellite.twoline2satrec(bt.tleLine1!, bt.tleLine2!)
          } catch (error) {
            console.warn('[useTleSatellites] TLE 解析失败，跳过:', id, error)
            return null
          }
          const orbit = buildOrbit(satrec, now)
          if (!orbit) {
            console.warn('[useTleSatellites] 轨道传播失败，跳过:', id)
            return null
          }
          const name =
            appStore.satelliteIdNameMap?.[id]?.cnName || bt.name || id
          return {
            id,
            satrec,
            eci: orbit.eci,
            name,
            orbitHeightKm: orbitHeights.get(id) ?? SAT_DEFAULT_ORBIT_HEIGHT_KM,
            fovConfig: fovConfigs.get(id) ?? SAT_FOV.defaultConfig,
          }
        } catch (error) {
          console.warn('[useTleSatellites] TLE 获取失败，跳过:', id, error)
          return null
        }
      })
    )
    return results.filter((x): x is BuiltSatellite => x !== null)
  }

  const load = async (ids: string[]) => {
    if (ids.length === 0) {
      currentSatelliteIds = []
      removeAll()
      // 渲染物变更信号：姿态面板据此复检显隐（生命周期事件，非连续态）
      eventbus.$emit('tleRenderablesChange')
      return
    }
    currentSatelliteIds = ids
    const built = await fetchAll(ids)
    if (disposed) return
    reconcile(built)
    eventbus.$emit('tleRenderablesChange')
  }

  const onSatelliteSelectChange = (satelliteIds: string[]) => {
    load(satelliteIds)
  }

  /**
   * 逐帧：惯性椭圆用“同一 gmst(当前)”旋转到地固系 → 画成闭合环；
   * 卫星点用 propagate(当前) 同系换算 → 永远压在环上。
   * 环顶点 in-place 填充，零几何重建。
   */
  const unsubTick = deps.onTick((timeMs) => {
    const date = new Date(timeMs)
    const gmst = satellite.gstime(date)

    // 视距（相机至地心距离；OrbitControls.target 恒原点，position 模长即视距）：
    // 驱动足迹贴地抬升插值（每帧一次，多星共享；零分配）
    const viewDist = deps.getCamera().position.length()

    // 视口高度变化（resize 后）→ 刷新全部标签的固定像素缩放
    const viewportH = deps.getViewportHeight()
    if (viewportH > 0 && viewportH !== lastViewportH) {
      lastViewportH = viewportH
      renderables.forEach((r) => applyFixedScreenScale(r.label, viewportH))
    }

    renderables.forEach((r) => {
      const eci = r.eci
      const arr = r.orbitArr
      for (let k = 0; k < ORBIT_SEGMENTS; k++) {
        eciTmp.x = eci[k * 3]
        eciTmp.y = eci[k * 3 + 1]
        eciTmp.z = eci[k * 3 + 2]
        const ecf = satellite.eciToEcf(eciTmp, gmst)
        // 半径归一到配置轨道高度：保留 SGP4 传播方向、模长固定 orbitRadiusKm
        // （TLE 椭圆 → 配置圆轨，偏心率本近零，视觉无损）
        const len = Math.sqrt(ecf.x * ecf.x + ecf.y * ecf.y + ecf.z * ecf.z)
        const s = len > 0 ? r.orbitRadiusKm / len : 0
        arr[k * 3] = (ecf.x * s) / KM_PER_UNIT
        arr[k * 3 + 1] = (ecf.z * s) / KM_PER_UNIT
        arr[k * 3 + 2] = (-ecf.y * s) / KM_PER_UNIT
      }
      r.orbitAttr.needsUpdate = true

      const pv = satellite.propagate(r.satrec, date)
      if (pv && pv.position) {
        const ecf = satellite.eciToEcf(pv.position, gmst)
        // 卫星点与轨道环同径归一，保证点位恒压在环上
        const len = Math.sqrt(ecf.x * ecf.x + ecf.y * ecf.y + ecf.z * ecf.z)
        const s = len > 0 ? r.orbitRadiusKm / len : 1
        r.lastDot.set(
          (ecf.x * s) / KM_PER_UNIT,
          (ecf.z * s) / KM_PER_UNIT,
          (-ecf.y * s) / KM_PER_UNIT
        )
      }
      r.point.position.copy(r.lastDot)
      r.label.position.copy(r.lastDot).multiplyScalar(SAT_MARKER.labelOffset)
      // 视场棱锥跟随卫星位置（update 内纯顶点写入，零帧内分配）；
      // 姿态直读 store（O(1)，不走 eventbus——滑杆连续更新零事件风暴）；
      // 视距驱动足迹贴地抬升插值（深缩贴瓦片面，远端浮于界线层，见 satFov.update 注）
      r.fov?.update(
        r.lastDot,
        timeMs,
        monitorCenterStore.satFovAttitudes[r.id],
        viewDist
      )
    })

    // 聚焦高亮环：直读 store.focusedSatelliteId（O(1)）；目标不存在
    // （未选中/已移除/TLE 重建间隙）→ 隐藏。呼吸用墙钟（回放暂停不停摆），
    // reduced-motion 恒常亮
    const focusId = monitorCenterStore.focusedSatelliteId
    const focusTarget = focusId ? renderables.get(focusId) : undefined
    // 侧摆极限扇弧：仅聚焦星可见（姿态面板同源联动；逐帧幂等布尔写，
    // TLE 整点重建后新棱锥自动恢复显隐——状态自愈，无需面板侧重放）
    renderables.forEach((r) => r.fov?.setGuideVisible(r.id === focusId))
    if (focusTarget) {
      const ring = ensureFocusRing()
      if (ring) {
        ring.visible = true
        ring.position.copy(focusTarget.lastDot)
        if (focusRingMaterial) {
          focusRingMaterial.opacity = MOTION
            ? 0.85
            : 0.6 + 0.28 * Math.sin(performance.now() * 0.0035)
        }
      }
    } else if (focusRing) {
      focusRing.visible = false
    }
  })

  eventbus.$on('satelliteSelectChange', onSatelliteSelectChange)
  // 每隔一小时刷新一次 TLE（镜像原 CZML 定时刷新语义）
  const tleRefreshTimer = setInterval(
    () => {
      load(currentSatelliteIds)
    },
    60 * 60 * 1000
  )

  onBeforeUnmount(() => {
    disposed = true
    eventbus.$off('satelliteSelectChange')
    if (tleRefreshTimer) clearInterval(tleRefreshTimer)
    unsubTick()
    removeAll()
    sharedIconTexture?.dispose()
    sharedIconTexture = undefined
    // 聚焦高亮环释放（纹理/材质自摘，sprite 随场景遍历兜底）
    focusRing?.removeFromParent()
    focusRingTexture?.dispose()
    focusRingMaterial?.dispose()
    focusRingTexture = null
    focusRingMaterial = null
    focusRing = null
  })

  /**
   * 屏幕坐标拾取卫星（点击聚焦用）：射线-点球检测——球心 lastDot，
   * 容差角对应屏幕约 14px（深度无关的恒定像素点击手感）；
   * 沿射线取最近命中。星座规模小，线性扫描。
   * 点击判定（与 OrbitControls 拖拽区分）由调用方以位移阈值完成。
   */
  const pick = (clientX: number, clientY: number): string | null => {
    const el = deps.getDomElement()
    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    const cam = deps.getCamera()
    pickNdc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    )
    raycaster.setFromCamera(pickNdc, cam)
    // 世界射线 → earthGroup 局部系：卫星位置（lastDot）为 earthGroup 局部坐标，
    // earthGroup 带 EARTH_ROTATION_Y(-195°) 居中旋转，不逆变换则射线与点位
    // 方位恒差 195°、永不命中（同 useDiveView.placeDiveCamera 的逆变换先例）
    const group = deps.getEarthGroup()
    group.updateWorldMatrix(true, false)
    pickInvMatrix.copy(group.matrixWorld).invert()
    raycaster.ray.applyMatrix4(pickInvMatrix)
    // 容差角：垂直 fov 按视口高度均摊到 14px（小角近似）
    const tolTan = Math.tan((((cam.fov * Math.PI) / 180) * 14) / rect.height)
    let bestId: string | null = null
    let bestT = Infinity
    renderables.forEach((r) => {
      pickTmp.copy(r.lastDot).sub(raycaster.ray.origin)
      const tAlong = pickTmp.dot(raycaster.ray.direction)
      if (tAlong <= 0) return // 相机背后
      const perpSq = pickTmp.lengthSq() - tAlong * tAlong
      const th = tAlong * tolTan
      if (perpSq <= th * th && tAlong < bestT) {
        bestT = tAlong
        bestId = r.id
      }
    })
    return bestId
  }

  // ——— 聚焦高亮环（HUD 青环 sprite：姿态控制台的"控制对象"可视锚点）———
  let focusRingTexture: THREE.CanvasTexture | null = null
  let focusRingMaterial: THREE.SpriteMaterial | null = null
  let focusRing: THREE.Sprite | null = null

  /** 惰性创建高亮环（首次聚焦时）：静态纹理一次绘制，逐帧仅写 position/opacity */
  const ensureFocusRing = (): THREE.Sprite | null => {
    if (focusRing) return focusRing
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    // 软辉光外环（低透粗描）+ 锐利内环（高透细描），呼应 --hud-cyan
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(32, 32, 24, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.92)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(32, 32, 24, 0, Math.PI * 2)
    ctx.stroke()
    focusRingTexture = new THREE.CanvasTexture(canvas)
    focusRingMaterial = new THREE.SpriteMaterial({
      map: focusRingTexture,
      transparent: true,
      depthWrite: false,
    })
    focusRing = new THREE.Sprite(focusRingMaterial)
    focusRing.scale.set(SAT_MARKER.iconSize * 2.2, SAT_MARKER.iconSize * 2.2, 1)
    focusRing.visible = false
    // 位置逐帧写，包围球不重算 → 关剔除防误裁（同 FOV 层策略）
    focusRing.frustumCulled = false
    deps.getEarthGroup().add(focusRing)
    return focusRing
  }

  /**
   * 姿态面板量程查询：侧摆取 fovConfig.maxYawAngle（缺失/≤0 兜底
   * SAT_FOV.defaultMaxYaw，与 satFov 扇弧同规则）；俯仰后端暂无字段，
   * 恒 SAT_FOV.defaultMaxPitch。卫星未建渲染物返回 null。
   */
  const getFovLimits = (
    id: string
  ): { maxYaw: number; maxPitch: number } | null => {
    if (!renderables.has(id)) return null
    const cfg = fovConfigs.get(id) ?? SAT_FOV.defaultConfig
    const maxYaw =
      (cfg.maxYawAngle ?? 0) > 0 ? cfg.maxYawAngle! : SAT_FOV.defaultMaxYaw
    return { maxYaw, maxPitch: SAT_FOV.defaultMaxPitch }
  }

  /** 该星是否渲染了视场（姿态面板显隐条件；无 FOV 星聚焦仅高亮） */
  const hasFov = (id: string): boolean => renderables.get(id)?.fov != null

  return {
    /**
     * 卫星当前地固系位置（地球组局部坐标，单位球尺度）。
     * ⚠ 活引用：返回内部 lastDot，每帧随 SGP4 传播自更新；
     * 调用方只读勿改，且 TLE 整点刷新重建渲染物后旧引用失效——
     * 需要最新位置时每次重新调用本方法，不要缓存返回值。
     */
    getSatellitePosition: (id: string): THREE.Vector3 | null =>
      renderables.get(id)?.lastDot ?? null,
    pick,
    getFovLimits,
    hasFov,
  }
}
