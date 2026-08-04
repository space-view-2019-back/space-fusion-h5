/**
 * 街景潜航状态机：OVERVIEW / VEIL_IN / DIVE / VEIL_OUT
 *
 * 进出双门限滞回（D9）：俯瞰视距 ≤ enterDistance 触发进入；
 * 潜航大地高 ≥ exitAltitude 连续 hysteresisFrames 帧触发退出。
 * 稀疏落点优雅降级：入场后建筑三角形持续稀疏（DIVE.sparse 窗口判据）→
 * 提示 + （autoExit）程序化退出，提示于俯瞰态保留引导、下次入场自动清除。
 * 蒙版仅切 class（.dive-veil--active），淡变由 CSS 过渡承担；
 * transitionend 失事件时以 veilMs+veilFallbackPadMs 一次性定时器兜底。
 *
 * 生命周期：diveTiles 首次进入时惰性创建、跨潜航保活（避免重连/重取瓦片），
 * GlobeControls 每次 VEIL_OUT 销毁（隐藏期不吃事件）；
 * tick 挂 useThreeEarth.onFrame，OVERVIEW 态仅一次视距读取，近零开销。
 */
import * as THREE from 'three'
import { GlobeControls, WGS84_ELLIPSOID } from '3d-tiles-renderer'

import { DIVE } from '../three/constants'
import { createDiveTiles, type DiveTilesHandle } from '../three/diveTiles'

export type DivePhase = 'OVERVIEW' | 'VEIL_IN' | 'DIVE' | 'VEIL_OUT'

export interface DiveViewDeps {
  scene: THREE.Scene
  renderer: THREE.WebGLRenderer
  domElement: HTMLElement
  earthGroup: THREE.Group
  /** HUD 蒙版元素：状态机仅切 class（.dive-veil--active），过渡由 CSS 承担 */
  veilEl: HTMLElement
  /** 归属条元素（可选）：每 attributionIntervalMs 节流写 静态前缀 + getAttribution() */
  attributionEl?: HTMLElement
  /** 稀疏数据提示元素（可选）：状态机仅切 class（.dive-sparse-hint--active），淡变由 CSS 承担 */
  sparseHintEl?: HTMLElement
  getOverviewCamera: () => THREE.PerspectiveCamera
  setRenderCamera: (cam: THREE.PerspectiveCamera | null) => void
  setOverviewControlsEnabled: (enabled: boolean) => void
}

export interface DiveViewHandle {
  /** 挂 useThreeEarth.onFrame；OVERVIEW 态仅做阈值检测，近零开销 */
  tick(elapsedMs: number): void
  /** 命令式退出（回家按钮）；OVERVIEW 态 no-op */
  exit(): void
  phase(): DivePhase
  /** 幂等：兜底定时器清理 + GlobeControls.dispose + diveTiles.dispose + 渲染/可见性复位 */
  dispose(): void
}

/** 蒙版激活 class（淡变过渡由 CSS 承担） */
const VEIL_ACTIVE_CLASS = 'dive-veil--active'

/** 稀疏提示激活 class（淡变过渡由 CSS 承担） */
const SPARSE_HINT_ACTIVE_CLASS = 'dive-sparse-hint--active'

export interface SparseHintState {
  /** 已确认密集（三角形曾达阈值）：终止评估，提示恒关 */
  settled: boolean
  /** 提示展示中 */
  hintOn: boolean
}

/** 稀疏提示初始态（不可变对象；决策函数无变化时返回原引用 → 调用侧恒等检查零帧分配） */
export const SPARSE_HINT_IDLE: SparseHintState = {
  settled: false,
  hintOn: false,
}

/**
 * 稀疏检测决策（纯函数）：每帧以 当帧建筑三角形数 + 入场历时 调用。
 * - triangles ≥ minTriangles → settled（永久密集、提示关）——兼得"出提示后
 *   飞入密集区自动恢复隐藏"语义
 * - 未 settled 且 sinceEntryMs ≥ graceMs+windowMs → 出提示（窗口语义：
 *   整个观察区间未见密集帧）
 * - 其余返回原状态（引用不变 → 稳态零分配）
 */
export const sparseHintDecision = (
  prev: SparseHintState,
  frameTriangles: number,
  sinceEntryMs: number,
  cfg: { graceMs: number; windowMs: number; minTriangles: number }
): SparseHintState => {
  if (prev.settled) return prev
  if (frameTriangles >= cfg.minTriangles) {
    return { settled: true, hintOn: false }
  }
  if (!prev.hintOn && sinceEntryMs >= cfg.graceMs + cfg.windowMs) {
    return { settled: false, hintOn: true }
  }
  return prev
}

/** 模块级 scratch：入口几何反解（零帧内分配） */
const scratchDir = new THREE.Vector3()
const scratchEntryPos = new THREE.Vector3()
/** 模块级 scratch：瓦片组世界矩阵之逆（高度钳制 world↔局部变换） */
const scratchMatrix = new THREE.Matrix4()
/** 模块级 scratch：大地坐标读写（lat/lon 弧度、height 米） */
const scratchCarto = { lat: 0, lon: 0, height: 0 }

export const useDiveView = (deps: DiveViewDeps): DiveViewHandle => {
  const {
    scene,
    renderer,
    domElement,
    earthGroup,
    veilEl,
    getOverviewCamera,
    setRenderCamera,
    setOverviewControlsEnabled,
  } = deps
  const attributionEl = deps.attributionEl
  const sparseHintEl = deps.sparseHintEl

  // reduced-motion 判定与 starfield.ts:186-188 同源：蒙版淡变即时完成（veilMs→0）
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  const veilMs = reducedMotion ? 0 : DIVE.veilMs

  let current: DivePhase = 'OVERVIEW'
  let disposed = false

  /** 潜航相机（米制空间）：创建一次，resize 经 setRenderCamera 注册由 useThreeEarth.onResize 同步 */
  const diveCam = new THREE.PerspectiveCamera(
    DIVE.camera.fov,
    domElement.clientWidth / Math.max(domElement.clientHeight, 1),
    DIVE.camera.near,
    DIVE.camera.far
  )

  let diveTiles: DiveTilesHandle | null = null
  let controls: GlobeControls | null = null
  /** 潜航前 scene.environment（diveTiles 构建即应用白 env，退出恢复，保 overview 视觉不漂移） */
  let prevEnvironment: THREE.Texture | null = null
  let diveEnvironment: THREE.Texture | null = null

  let veilTimer: ReturnType<typeof setTimeout> | null = null
  /** 过渡等待器：transitionend 与兜底定时器先到先赢，取消时统一摘除 */
  let veilWaiter: { onEnd: () => void; cancel: () => void } | null = null
  /** 退出滞回计数（≥ exitAltitude 的连续帧数） */
  let exitArmedFrames = 0
  /** 诊断：DIVE 态首帧标记（仅状态迁移日志，非帧路径输出） */
  let diveFirstFrameLogged = false
  /** DIVE 态帧计数：高度钳制稳定窗判据（每次入场归零） */
  let diveFrameCount = 0
  /** 稀疏检测状态（每次入场复位；sparseHintDecision 纯决策，无变化返回原引用） */
  let sparseState: SparseHintState = SPARSE_HINT_IDLE
  /** DIVE 切入时刻 performance.now()（稀疏评估时基，与 tick 同源时钟） */
  let diveEntryPerfMs = 0
  /** 归属条上次写入的 elapsedMs（-Infinity 保证进入 DIVE 首帧即写） */
  let lastAttribMs = -Infinity

  /** 等待蒙版过渡结束；veilMs=0（reduced-motion）时同步执行 */
  const awaitVeil = (onDone: () => void) => {
    if (veilMs <= 0) {
      onDone()
      return
    }
    const cleanup = () => {
      if (veilTimer !== null) {
        clearTimeout(veilTimer)
        veilTimer = null
      }
      veilEl.removeEventListener('transitionend', waiter.onEnd)
      veilWaiter = null
    }
    const waiter = {
      onEnd: () => {
        cleanup()
        onDone()
      },
      cancel: cleanup,
    }
    veilWaiter = waiter
    veilEl.addEventListener('transitionend', waiter.onEnd)
    veilTimer = setTimeout(waiter.onEnd, veilMs + DIVE.veilFallbackPadMs)
  }

  const cancelVeilWait = () => {
    veilWaiter?.cancel()
  }

  /**
   * 潜航相机落位子相机点：俯瞰相机视线与单位球交点（OrbitControls target 恒原点）。
   * 反解与 lngLatToVector3（three/geoSegments.ts:27）正向公式互逆：
   * 正向 lon = -lng，x = cos(lat)cos(lon) / y = sin(lat) / z = cos(lat)sin(lon)
   * 逆向 先逆 earthGroup.rotation.y（Y 轴 θ→-θ），再 lat = asin(y)、lng = -atan2(z, x)。
   * WGS84 椭球 (lat, lng, entryAltitude) → ECEF → ×tiles.group.matrixWorld（rotation.x=-π/2）
   * 得世界坐标，lookAt 椭球心（group 仅绕原点旋转，椭球心即世界原点）
   */
  const placeDiveCamera = () => {
    const tiles = diveTiles
    if (!tiles) return
    scratchDir.copy(getOverviewCamera().position).normalize()
    const theta = earthGroup.rotation.y
    const cosT = Math.cos(theta)
    const sinT = Math.sin(theta)
    const x = scratchDir.x * cosT - scratchDir.z * sinT
    const z = scratchDir.x * sinT + scratchDir.z * cosT
    const lat = Math.asin(THREE.MathUtils.clamp(scratchDir.y, -1, 1))
    const lng = -Math.atan2(z, x)
    WGS84_ELLIPSOID.getCartographicToPosition(
      lat,
      lng,
      DIVE.entryAltitude,
      scratchEntryPos
    )
    scratchEntryPos.applyMatrix4(tiles.getControlsRenderer().group.matrixWorld)
    diveCam.position.copy(scratchEntryPos)
    diveCam.lookAt(0, 0, 0)
    diveCam.updateMatrixWorld()
  }

  /** 切入序列（蒙版遮屏下执行）：隐藏俯瞰 → 禁 Orbit → 落位 → 绑 GlobeControls → 切渲染相机 → 蒙版出 */
  const enterDive = () => {
    if (disposed) return
    if (!diveTiles) {
      // 惰性创建瓦片数据层（跨潜航保活）；构建即应用白 env（D6），捕获前后值供退出恢复
      prevEnvironment = scene.environment
      diveTiles = createDiveTiles(scene)
      diveEnvironment = scene.environment
    } else {
      scene.environment = diveEnvironment
    }
    earthGroup.visible = false
    setOverviewControlsEnabled(false)
    placeDiveCamera()
    // ⚠ 第 1 参 scene 必须传 null：构造器 setScene(scene) 先于 setTilesRenderer 执行，
    // 传共享场景会使 pivot raycast（intersectObject(this.scene)）命中俯瞰底衬球
    // （单位球，位于 tile 世界行星中心）等无关物体 → 缩放基准塌成行星中心 →
    // 相机被拖入地下（实测 -2371km 黑屏）。null 使 setTilesRenderer 回退绑定
    // tiles.group，pivot 仅射线瓦片网格（官方示例的 scene 为瓦片独占场景，等价此行为）
    controls = new GlobeControls(
      null,
      diveCam,
      domElement,
      diveTiles.getControlsRenderer()
    )
    controls.enableDamping = true
    controls.enabled = true
    setRenderCamera(diveCam)
    exitArmedFrames = 0
    diveFrameCount = 0
    diveFirstFrameLogged = false
    // 稀疏检测复位（上一潜航遗留的提示 class 一并摘除，防跨潜航残影）
    sparseState = SPARSE_HINT_IDLE
    diveEntryPerfMs = performance.now()
    if (sparseHintEl) sparseHintEl.classList.remove(SPARSE_HINT_ACTIVE_CLASS)
    current = 'DIVE'
    veilEl.classList.remove(VEIL_ACTIVE_CLASS)
    // 诊断日志（验收期）：版本号 + 相机世界坐标 + 椭球大地高
    // v3 = pivot 传 null（射线仅瓦片组）+ 高度双向钳制/稳定窗
    console.info(
      '[dive] DIVE 切入 v3',
      diveCam.position.toArray().map((v) => Math.round(v)),
      '高度m:',
      diveTiles ? Math.round(diveTiles.getCameraHeightM(diveCam)) : null
    )
    // 诊断暴露（验收期，收尾移除）：控制台直查相机/瓦片渲染实况
    ;(window as any).__diveDebug = {
      diveCam,
      tilesRenderer: diveTiles.getControlsRenderer(),
    }
  }

  /** 恢复序列（蒙版遮屏下执行）：俯瞰推离防重入 → 切回俯瞰相机 → 启 Orbit → 显示俯瞰 → 销毁 GlobeControls → 复原 env/归属 → 蒙版出 */
  const restoreOverview = () => {
    if (disposed) return
    // 俯瞰相机在潜航期间冻结于入口触发瞬间（视距 ≤ enterDistance），原样返回则
    // 下一帧立即再触进入口 → 死循环。径向推离至 enterDistance × reentryGuardRatio
    // 之上（蒙版遮屏不可见；用户再滚轮放大可有意重入，语义不变）
    const overviewCam = getOverviewCamera()
    overviewCam.position.setLength(
      Math.max(
        overviewCam.position.length(),
        DIVE.enterDistance * DIVE.reentryGuardRatio
      )
    )
    setRenderCamera(null)
    setOverviewControlsEnabled(true)
    earthGroup.visible = true
    if (controls) {
      controls.dispose()
      controls = null
    }
    scene.environment = prevEnvironment
    if (attributionEl) attributionEl.innerHTML = ''
    // 稀疏触发的程序化退出：提示保留（俯瞰态继续引导）；常规退出（用户缩小/回家）摘除。
    // 状态恒复位——下次入场重新评估，enterDive 处另有 class 兜底清除
    if (sparseHintEl && !sparseState.hintOn) {
      sparseHintEl.classList.remove(SPARSE_HINT_ACTIVE_CLASS)
    }
    sparseState = SPARSE_HINT_IDLE
    lastAttribMs = -Infinity
    exitArmedFrames = 0
    current = 'OVERVIEW'
    veilEl.classList.remove(VEIL_ACTIVE_CLASS)
    // 诊断日志（验收期）
    console.info('[dive] OVERVIEW 恢复')
  }

  /**
   * 潜航高度双向钳制（每帧，controls.update 之后），仅改高度不动方位：
   * - 下限恒生效：大地高 < minAltitude → 拉回 minAltitude（防控制器瞬态把相机
   *   拽入地下——首轮验收实测 -2371km 地下黑屏事故）
   * - 上限仅稳定窗内（入场前 settleFrames 帧）：控制器初始归一化/pivot 建立期
   *   可能把相机弹至数百 km 高空（实测 912km），单层建筑瓦片高空 LOD 全空壳即
   *   纯黑；窗口过后解除上限，缩回高空仍可触达 exitAltitude 自动退出。
   * 实现：世界 → 瓦片组局部 → 椭球大地高 → 法向（局部即径向）拉回；
   * 模块级 scratch 复写，零帧内分配
   */
  const clampDiveAltitude = (tiles: DiveTilesHandle, settled: boolean) => {
    const group = tiles.getControlsRenderer().group
    scratchDir.copy(diveCam.position)
    scratchMatrix.copy(group.matrixWorld).invert()
    scratchDir.applyMatrix4(scratchMatrix)
    WGS84_ELLIPSOID.getPositionToCartographic(scratchDir, scratchCarto)
    let targetHeight = -1
    if (scratchCarto.height < DIVE.minAltitude) {
      targetHeight = DIVE.minAltitude
    } else if (!settled && scratchCarto.height > DIVE.entryAltitude) {
      targetHeight = DIVE.entryAltitude
    }
    if (targetHeight < 0) return
    WGS84_ELLIPSOID.getCartographicToPosition(
      scratchCarto.lat,
      scratchCarto.lon,
      targetHeight,
      scratchDir
    )
    scratchDir.applyMatrix4(group.matrixWorld)
    diveCam.position.copy(scratchDir)
  }

  /** OVERVIEW → VEIL_IN：蒙版淡入，过渡完成后执行切入序列 */
  const beginEntry = () => {
    current = 'VEIL_IN'
    veilEl.classList.add(VEIL_ACTIVE_CLASS)
    // 诊断日志（验收期）：入口触发视距
    console.info(
      '[dive] VEIL_IN 触发，俯瞰视距:',
      getOverviewCamera().position.length().toFixed(3)
    )
    awaitVeil(enterDive)
  }

  /** DIVE → VEIL_OUT：蒙版淡入，过渡完成后执行恢复序列 */
  const beginExit = () => {
    current = 'VEIL_OUT'
    veilEl.classList.add(VEIL_ACTIVE_CLASS)
    awaitVeil(restoreOverview)
  }

  const tick = (elapsedMs: number) => {
    if (disposed) return
    switch (current) {
      case 'OVERVIEW': {
        // 总开关：禁用时放大停留在俯瞰（贴脸至 minDistance），不触发潜航
        if (!DIVE.enabled) return
        // 入口检测：视距（相机到原点，target 恒原点）≤ enterDistance。
        // 拖拽旋转不改视距，仅滚轮触发；position.length() 零分配
        if (getOverviewCamera().position.length() <= DIVE.enterDistance) {
          beginEntry()
        }
        return
      }
      case 'DIVE': {
        const tiles = diveTiles
        if (!tiles) return
        // 帧序列（官方范式 gmaps-ex.js:307-327）：controls.update → 高度钳制 → 相机矩阵 → 瓦片更新
        if (controls) controls.update()
        diveFrameCount++
        clampDiveAltitude(tiles, diveFrameCount > DIVE.settleFrames)
        diveCam.updateMatrixWorld()
        tiles.update(diveCam, renderer)
        if (!diveFirstFrameLogged) {
          diveFirstFrameLogged = true
          // 诊断日志（验收期）：DIVE 首帧存活 + 当前高度
          console.info(
            '[dive] DIVE 首帧 tick 存活，高度m:',
            Math.round(tiles.getCameraHeightM(diveCam))
          )
        }
        // 稀疏落点优雅降级：renderer.info 反映上一帧绘制结果（帧序 tick→render，
        // 一帧延迟无害）；潜航态俯瞰层已隐藏，triangles ≡ 纯瓦片建筑几何。
        // 纯函数决策 + 引用恒等检查 → 稳态零分配
        const nextSparse = sparseHintDecision(
          sparseState,
          renderer.info.render.triangles,
          performance.now() - diveEntryPerfMs,
          DIVE.sparse
        )
        if (nextSparse !== sparseState) {
          sparseState = nextSparse
          if (sparseHintEl) {
            sparseHintEl.classList.toggle(
              SPARSE_HINT_ACTIVE_CLASS,
              nextSparse.hintOn
            )
          }
          // 稀疏落点程序化退出：蒙版遮屏返回俯瞰，提示保留至下次入场继续引导
          // （restoreOverview 依 hintOn 决定去留）；用户主动缩小退出走常规滞回路径
          if (nextSparse.hintOn && DIVE.sparse.autoExit) {
            beginExit()
            return
          }
        }
        // 退出双门限滞回：大地高 ≥ exitAltitude 连续 hysteresisFrames 帧（防缩放抖动往返）
        if (tiles.getCameraHeightM(diveCam) >= DIVE.exitAltitude) {
          exitArmedFrames++
          if (exitArmedFrames >= DIVE.hysteresisFrames) beginExit()
        } else {
          exitArmedFrames = 0
        }
        // 归属条常驻（ion 条款）：节流写 静态前缀 + 动态 HTML（帧内字符串拼接唯一豁免处）
        if (
          attributionEl &&
          elapsedMs - lastAttribMs >= DIVE.attributionIntervalMs
        ) {
          lastAttribMs = elapsedMs
          attributionEl.innerHTML =
            DIVE.attributionPrefix + tiles.getAttribution()
        }
        return
      }
      default:
        // VEIL_IN / VEIL_OUT 过渡期：忽略一切迁移触发（单飞行中，防重入）
        return
    }
  }

  const exit = () => {
    if (disposed) return
    if (current === 'DIVE') {
      beginExit()
    } else if (current === 'VEIL_IN') {
      // 强制退出：蒙版已遮屏且切入序列尚未执行 → 取消入场等待，直接恢复俯瞰
      cancelVeilWait()
      restoreOverview()
    }
    // OVERVIEW / VEIL_OUT：no-op
  }

  const phase = (): DivePhase => current

  const dispose = () => {
    if (disposed) return
    disposed = true
    // 释放序（spec §5）：兜底定时器/监听 → GlobeControls → diveTiles → 渲染相机 → DOM 内容
    cancelVeilWait()
    if (controls) {
      controls.dispose()
      controls = null
    }
    if (diveTiles) {
      diveTiles.dispose()
      diveTiles = null
    }
    setRenderCamera(null)
    setOverviewControlsEnabled(true)
    earthGroup.visible = true
    scene.environment = prevEnvironment
    veilEl.classList.remove(VEIL_ACTIVE_CLASS)
    if (sparseHintEl) sparseHintEl.classList.remove(SPARSE_HINT_ACTIVE_CLASS)
    sparseState = SPARSE_HINT_IDLE
    if (attributionEl) attributionEl.innerHTML = ''
    current = 'OVERVIEW'
  }

  return { tick, exit, phase, dispose }
}
