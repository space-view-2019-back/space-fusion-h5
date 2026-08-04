import * as THREE from 'three'
// 应用 tsconfig 为 moduleResolution: node（node10，不解析 three 的 exports 映射），
// 故走物理路径 three/examples/jsm/*（与 three/addons/* 运行时等价，
// three package.json exports: './addons/*' → './examples/jsm/*'）
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { feature as topoFeature } from 'topojson-client'

import { createAtmosphere } from '../three/atmosphere'
import {
  AMBIENT,
  ATMOS_INNER,
  ATMOS_OUTER,
  BACKGROUND,
  BASE_SPHERE,
  CAMERA,
  CHINA_LINES,
  CONTROLS,
  DIR_LIGHTS,
  EARTH_ROTATION_Y,
  GLOBE_TILES,
  WORLD_LINES,
} from '../three/constants'
import {
  type GeoJsonFeature,
  geoJsonToLineSegments,
} from '../three/geoSegments'
import { createStarfield } from '../three/starfield'

/**
 * 基准视距：CAMERA.position 到原点（controls.target）的距离，
 * 作为拖拽灵敏度随缩放线性衰减的归一化基准（不裸写 3.5）
 */
const BASE_DISTANCE = Math.hypot(...CAMERA.position)

/** reduced-motion 守护（模块级一次性求值，同 useTleSatellites / satFov） */
const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 线条地球场景核心（three@0.163）
 *
 * 视觉基线来自参考实现 deepseek_html_20260723_cc1156.html：
 * 深空背景 + 底衬球 + 国家/省界线框 + 双层 Fresnel 大气辉光，
 * 平行光挂载相机下（光照不随拖拽漂移），OrbitControls 阻尼旋转。
 *
 * 生命周期由调用方（EarthView.vue）显式编排：
 * init → loadGeoLayers → onFrame 订阅 → dispose（幂等）。
 */
export const useThreeEarth = () => {
  let renderer: THREE.WebGLRenderer | undefined
  let scene: THREE.Scene | undefined
  let camera: THREE.PerspectiveCamera | undefined
  let controls: OrbitControls | undefined
  let earthGroup: THREE.Group | undefined
  let container: HTMLElement | undefined

  let rafId = 0
  let startTime = 0
  let inited = false
  let disposed = false

  /** 潜航渲染相机：非 null 时 loop 渲染它（onResize 同步其 aspect）；null = overview 默认路径 */
  let renderCamera: THREE.PerspectiveCamera | null = null

  /**
   * 滚轮缩放目标半径（接管 OrbitControls 原生 dolly，见 CONTROLS.zoomWheelStep 注）：
   * null = 无缩放意图；非 null 时 loop 内逐帧指数逼近，到达即归 null
   */
  let zoomTarget: number | null = null

  /** 上一帧时间戳（ms）：缩放滑行衰减按时间归一化，手感与显示器刷新率解耦（见 CONTROLS.zoomSmoothing 注） */
  let lastFrameTime = 0

  /**
   * 定位飞行目标方向（单位向量，世界系）：null = 无飞行意图；
   * 非 null 时 loop 内逐帧指数衰减转向，收敛即归 null（同 zoomTarget 范式）
   */
  let flyDir: THREE.Vector3 | null = null

  /** 定位飞行 scratch（hook 级一次分配：循环内零对象分配） */
  const flyTmp = new THREE.Vector3()
  /** 定位飞行四元数 scratch：全量旋转 / alpha 分数旋转 / 单位元 */
  const flyQ = new THREE.Quaternion()
  const flyQStep = new THREE.Quaternion()
  const flyQIdentity = new THREE.Quaternion()

  /** 帧回调表：(elapsedMs: 自 init 起的累计毫秒数) => void */
  const frameCallbacks: Array<(elapsedMs: number) => void> = []

  /**
   * 界线淡出对（世界国家界 + 中国省界）：贴脸时瓦片层接管地表，
   * R=1.0 界线与 R=0.999 贴片的掠射深度差会 shimmer，随视距线性减淡至全隐
   */
  const lineFadePairs: Array<{
    lines: THREE.LineSegments
    material: THREE.LineBasicMaterial
    base: number
  }> = []

  const onResize = () => {
    if (!renderer || !camera || !container) return
    const w = container.clientWidth
    const h = container.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // 潜航相机 aspect 同步（否则潜航中 resize 黑边）；overview 两行逐位不变
    if (renderCamera) {
      renderCamera.aspect = w / h
      renderCamera.updateProjectionMatrix()
    }
    renderer.setSize(w, h)
  }

  /** 单一渲染循环：灵敏度/惯性/近裁面/界线淡出 → controls.update → 帧回调 → render（循环内零对象分配） */
  const loop = () => {
    if (disposed) return
    rafId = requestAnimationFrame(loop)
    if (!renderer || !scene || !camera || !controls) return
    const viewDist = camera.position.distanceTo(controls.target)
    // 帧间隔（s）：缩放滑行衰减时间归一化——任意刷新率手感等同 60Hz 等效；
    // 钳 66ms 防 RAF 长中断（切后台）后复帧追赶跳变
    const now = performance.now()
    const dt = Math.min(Math.max(now - lastFrameTime, 0), 66) / 1000
    lastFrameTime = now
    // 滚轮缩放滑行：指数逼近目标半径（爆发输入已在 onWheel 折叠进目标，
    // 此处单帧变化 ≤ 剩余差距 × alpha → 跳变物理不可达；
    // target 恒原点 → 位置向量即径向，multiplyScalar 变半径不变朝向。
    // OrbitControls 下次 update 从 object.position 反解球坐标——外部径向
    // 写入是其标准协作方式，旋转阻尼不受影响。
    // 收敛判绝对阈值 zoomSettleEpsilon：旧半径相对 1e-4（≈640m）大于深缩
    // 单步全程，滑行首帧即判到位——深退缩化成瞬时跳变的根因）
    if (zoomTarget !== null) {
      const alpha = 1 - Math.pow(1 - CONTROLS.zoomSmoothing, dt * 60)
      const nr = viewDist + (zoomTarget - viewDist) * alpha
      camera.position.multiplyScalar(nr / viewDist)
      if (Math.abs(nr - zoomTarget) <= CONTROLS.zoomSettleEpsilon) {
        zoomTarget = null
      }
    }
    // 定位飞行转向：剩余角指数衰减（同缩放滑行范式，帧率无关）；视距保持
    // （仅写朝向），与缩放径向可复合；用户 pointerdown 打断（onFlyInterrupt）。
    // OrbitControls 下次 update 从 position 反解球坐标——与缩放径向同型协作
    if (flyDir) {
      const radius = camera.position.length()
      flyTmp.copy(camera.position).normalize()
      const angle = flyTmp.angleTo(flyDir)
      if (angle <= CONTROLS.flySettleAngle) {
        flyTmp.copy(flyDir)
        flyDir = null
      } else {
        // 四元数限角转向：setFromUnitVectors 内置共线/反平行退化处置
        // （three 自动挑选正交轴兜底），slerp(单位元→全量旋转) 取 alpha 分数角
        flyQ.setFromUnitVectors(flyTmp, flyDir)
        flyQStep
          .copy(flyQIdentity)
          .slerp(flyQ, 1 - Math.exp(-dt * CONTROLS.flyTurnRate))
        flyTmp.applyQuaternion(flyQStep)
      }
      camera.position.copy(flyTmp).multiplyScalar(radius)
    }
    // 贴地式拖拽灵敏度衰减：∝ (视距−tileRadius)/(基准−tileRadius)（高德跟手
    // 范式：1px 拖拽的地面位移 ∝ 当前海拔）。锚点必须是贴片表面 tileRadius
    // 而非 R=1.0——否则深缩段（视距<1.0）比值 ≤0 恒钳常数下限，灵敏度与海拔
    // 脱钩（与 CONTROLS.minDistance 联动第 4 处）；≥基准视距钳 1，纯算术零分配
    const gripRatio = Math.min(
      (viewDist - GLOBE_TILES.tileRadius) /
        (BASE_DISTANCE - GLOBE_TILES.tileRadius),
      1
    )
    controls.rotateSpeed =
      CONTROLS.rotateSpeed * Math.max(gripRatio, CONTROLS.minRotateSpeedRatio)
    // 拖拽惯性按视距截断（见 CONTROLS.inertiaRestoreDistance 注）：瓦片地图显现
    // （视距 ≤ revealDistance）→ dampingFactor=1（1:1 跟手、松手即停）；缩小越过
    // 阈值后线性插值回远距滑行（纯算术零分配；属性每帧幂等写入无副作用）
    const inertiaRatio = Math.min(
      Math.max(
        (viewDist - GLOBE_TILES.revealDistance) /
          (CONTROLS.inertiaRestoreDistance - GLOBE_TILES.revealDistance),
        0
      ),
      1
    )
    controls.dampingFactor = 1 - (1 - CONTROLS.dampingFactor) * inertiaRatio
    controls.update()
    // 动态近裁面：贴脸海拔 h = 视距−1，near 须 < h 否则近裁球面黑屏；
    // 远端钳回 CAMERA.near（俯瞰逐位不变），变更才重算投影矩阵
    const near = Math.min(
      Math.max((viewDist - 1) * CAMERA.nearRatio, CAMERA.nearFloor),
      CAMERA.near
    )
    if (near !== camera.near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    // 界线随视距淡出：start 起线性减淡、end 处全隐（整段隐藏省 draw call）
    if (lineFadePairs.length > 0) {
      const { start, end } = GLOBE_TILES.lineFade
      const fade = Math.min(Math.max((viewDist - end) / (start - end), 0), 1)
      const linesVisible = fade > 0
      for (let i = 0; i < lineFadePairs.length; i++) {
        const pair = lineFadePairs[i]
        pair.lines.visible = linesVisible
        pair.material.opacity = pair.base * fade
      }
    }
    const elapsedMs = performance.now() - startTime
    for (let i = 0; i < frameCallbacks.length; i++) {
      frameCallbacks[i](elapsedMs)
    }
    // 帧序保持：衰减/惯性/near/淡出 → controls.update → frameCallbacks → render，
    // 仅渲染相机可切换（renderCamera ?? camera，零分配）
    renderer.render(scene, renderCamera ?? camera)
  }

  /**
   * 初始化场景并挂载到容器（仅首次调用生效）
   * @param el 容器元素（fixed 全屏）
   */
  const init = (el: HTMLElement) => {
    if (inited) {
      console.warn('[useThreeEarth] init 重复调用已忽略')
      return
    }
    inited = true
    container = el

    scene = new THREE.Scene()
    scene.background = new THREE.Color(BACKGROUND)

    camera = new THREE.PerspectiveCamera(
      CAMERA.fov,
      el.clientWidth / el.clientHeight,
      CAMERA.near,
      CAMERA.far
    )
    camera.position.set(...CAMERA.position)

    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    // 星空天幕：三层 GPU 点精灵（静态几何 + 共享 uTime 闪烁，帧内零分配）
    // ★ 挂 scene 而非 earthGroup——星天独立于地球朝向；点尺寸换算需真实像素比
    const starfield = createStarfield(renderer.getPixelRatio())
    scene.add(starfield.group)
    frameCallbacks.push(starfield.update)

    // 光照：环境光 + 双向平行光
    // ★ 平行光挂到相机下：光照方向在视图空间恒定，球面明暗不随拖拽移动
    //   （相机需先加入场景图，子级灯光才会生效）
    const cam = camera
    scene.add(new THREE.AmbientLight(AMBIENT.color, AMBIENT.intensity))
    scene.add(cam)
    DIR_LIGHTS.forEach(({ color, intensity, position }) => {
      const light = new THREE.DirectionalLight(color, intensity)
      light.position.set(...position)
      cam.add(light)
      cam.add(light.target)
    })

    // 地球组：Y 轴旋转 -105° 使中国居中
    earthGroup = new THREE.Group()
    earthGroup.rotation.y = EARTH_ROTATION_Y

    // 底衬球体
    const baseSphere = new THREE.Mesh(
      new THREE.SphereGeometry(
        BASE_SPHERE.radius,
        BASE_SPHERE.segments,
        BASE_SPHERE.segments
      ),
      new THREE.MeshStandardMaterial({
        color: BASE_SPHERE.color,
        roughness: BASE_SPHERE.roughness,
        metalness: BASE_SPHERE.metalness,
        transparent: false,
        opacity: BASE_SPHERE.opacity,
        emissive: BASE_SPHERE.emissive,
      })
    )
    earthGroup.add(baseSphere)

    // 双层大气辉光
    earthGroup.add(
      createAtmosphere(
        ATMOS_INNER.radius,
        ATMOS_INNER.color,
        ATMOS_INNER.power,
        ATMOS_INNER.intensity
      )
    )
    earthGroup.add(
      createAtmosphere(
        ATMOS_OUTER.radius,
        ATMOS_OUTER.color,
        ATMOS_OUTER.power,
        ATMOS_OUTER.intensity
      )
    )

    scene.add(earthGroup)

    // 轨道控制器（禁用平移；禁用原生缩放改由 onWheel 接管——见 CONTROLS.zoomWheelStep）
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = CONTROLS.dampingFactor
    controls.enablePan = CONTROLS.enablePan
    controls.autoRotate = CONTROLS.autoRotate
    controls.enableZoom = false
    controls.minDistance = CONTROLS.minDistance
    controls.maxDistance = CONTROLS.maxDistance
    controls.target.set(0, 0, 0)
    controls.update()

    renderer.domElement.addEventListener('wheel', onWheel, { passive: false })
    // 定位飞行打断（先于 OrbitControls 的拖拽响应无特殊序要求——仅清意图标记）
    renderer.domElement.addEventListener('pointerdown', onFlyInterrupt)
    window.addEventListener('resize', onResize)

    startTime = performance.now()
    lastFrameTime = startTime
    loop()
  }

  /**
   * 加载地理线框图层：世界国家边界（TopoJSON 运行时转换）+ 中国省界线
   * 失败时仅 console.error，降级为纯色球，不阻塞页面其他面板
   */
  const loadGeoLayers = async (worldTopoUrl: string, chinaUrl: string) => {
    try {
      const [worldTopo, china] = await Promise.all([
        fetch(worldTopoUrl).then((r) => r.json()),
        fetch(chinaUrl).then((r) => r.json()),
      ])
      if (disposed || !earthGroup) return

      const worldCollection = topoFeature(
        worldTopo,
        worldTopo.objects.countries
      ) as unknown as { features: GeoJsonFeature[] }

      // 世界国家边界（蓝色）
      const worldGeo = new THREE.BufferGeometry()
      worldGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(
          geoJsonToLineSegments(worldCollection.features),
          3
        )
      )
      const worldMaterial = new THREE.LineBasicMaterial({
        color: WORLD_LINES.color,
        transparent: true,
        opacity: WORLD_LINES.opacity,
      })
      const worldLines = new THREE.LineSegments(worldGeo, worldMaterial)
      earthGroup.add(worldLines)
      lineFadePairs.push({
        lines: worldLines,
        material: worldMaterial,
        base: WORLD_LINES.opacity,
      })

      // 中国省级边界（浅金色）
      const chinaGeo = new THREE.BufferGeometry()
      chinaGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(geoJsonToLineSegments(china.features), 3)
      )
      const chinaMaterial = new THREE.LineBasicMaterial({
        color: CHINA_LINES.color,
        transparent: true,
        opacity: CHINA_LINES.opacity,
      })
      const chinaLines = new THREE.LineSegments(chinaGeo, chinaMaterial)
      earthGroup.add(chinaLines)
      lineFadePairs.push({
        lines: chinaLines,
        material: chinaMaterial,
        base: CHINA_LINES.opacity,
      })
    } catch (error) {
      console.error('[useThreeEarth] 地理数据加载失败，降级为纯色球:', error)
    }
  }

  /**
   * 滚轮缩放接管：海拔对数空间步进（越贴近地面单步越细，见 CONTROLS.zoomWheelStep 注），
   * loop 内 tween 逼近。deltaMode=1（Firefox 行模式）×16 折算像素当量；
   * 海拔零点 = GLOBE_TILES.tileRadius 贴片表面（可见地面 R=0.999 而非 R=1.0——
   * 旧零点在视距 <1.0 时 current−1 ≤ 0 退化为常数 1e-7，滚轮永远推不进深缩地板）；
   * 海拔下限 1e-7 防贴死 minDistance 时 exp 步进退化为 0；目标半径钳制在
   * [minDistance, maxDistance]——OrbitControls 内部 update 另有同值钳制双保险
   */
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    if (disposed || !camera || !controls) return
    const current = zoomTarget ?? camera.position.distanceTo(controls.target)
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    const altitude = Math.max(current - GLOBE_TILES.tileRadius, 1e-7)
    const next =
      GLOBE_TILES.tileRadius + altitude * Math.exp(dy * CONTROLS.zoomWheelStep)
    zoomTarget = Math.min(
      Math.max(next, CONTROLS.minDistance),
      CONTROLS.maxDistance
    )
  }

  /** 回家：复位相机位置、控制器目标与地球朝向（打断进行中的缩放滑行） */
  const resetView = () => {
    if (disposed || !camera || !controls || !earthGroup) return
    zoomTarget = null
    flyDir = null
    camera.position.set(...CAMERA.position)
    controls.target.set(0, 0, 0)
    earthGroup.rotation.y = EARTH_ROTATION_Y
    controls.update()
  }

  /**
   * 定位飞行：相机绕地心转向对准目标方向（视距保持）。
   * reduced-motion → 直接 snap（无动画）；否则 loop 内指数衰减转向
   * （速率见 CONTROLS.flyTurnRate）。用户拖拽可打断（onFlyInterrupt）。
   * @param worldDir 目标方向（世界系，非零向量；内部归一化）
   */
  const flyToDirection = (worldDir: THREE.Vector3) => {
    if (disposed || !camera || !controls) return
    const radius = camera.position.length()
    if (MOTION) {
      camera.position.copy(worldDir).normalize().multiplyScalar(radius)
      controls.update()
      return
    }
    flyDir = worldDir.clone().normalize()
  }

  /** 定位飞行打断：用户 pointerdown 即接管视角（转向取消；缩放滑行不受影响） */
  const onFlyInterrupt = () => {
    flyDir = null
  }

  /**
   * 注册帧回调（单一 rAF 循环统一驱动）
   * @param cb (elapsedMs: 自 init 起的累计毫秒数) => void
   * @returns 反注册函数
   */
  const onFrame = (cb: (elapsedMs: number) => void) => {
    frameCallbacks.push(cb)
    return () => {
      const idx = frameCallbacks.indexOf(cb)
      if (idx > -1) frameCallbacks.splice(idx, 1)
    }
  }

  const getEarthGroup = (): THREE.Group => {
    if (!earthGroup) throw new Error('[useThreeEarth] init 未调用')
    return earthGroup
  }

  /** 视口 CSS 像素高度（屏幕恒定尺寸标签等换算用） */
  const getViewportHeight = (): number => container?.clientHeight ?? 0

  const getRenderer = (): THREE.WebGLRenderer => {
    if (!renderer) throw new Error('[useThreeEarth] init 未调用')
    return renderer
  }

  const getScene = (): THREE.Scene => {
    if (!scene) throw new Error('[useThreeEarth] init 未调用')
    return scene
  }

  /** 渲染画布（OrbitControls / GlobeControls 的事件绑定元素） */
  const getDomElement = (): HTMLElement => {
    if (!renderer) throw new Error('[useThreeEarth] init 未调用')
    return renderer.domElement
  }

  const getOverviewCamera = (): THREE.PerspectiveCamera => {
    if (!camera) throw new Error('[useThreeEarth] init 未调用')
    return camera
  }

  /** 禁用/启用 OrbitControls（潜航期间 false）；禁用态 update() 为 no-op（OrbitControls 语义） */
  const setOverviewControlsEnabled = (enabled: boolean) => {
    if (controls) controls.enabled = enabled
  }

  /** 切换 loop 渲染相机；null 恢复 overview（loop 帧序不变，仅渲染入参切换） */
  const setRenderCamera = (cam: THREE.PerspectiveCamera | null) => {
    renderCamera = cam
  }

  /** 全量释放（幂等）：几何/材质/纹理/控制器/渲染器/canvas/rAF/监听 */
  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', onResize)
    renderer?.domElement.removeEventListener('wheel', onWheel)
    renderer?.domElement.removeEventListener('pointerdown', onFlyInterrupt)
    frameCallbacks.length = 0
    lineFadePairs.length = 0
    zoomTarget = null
    flyDir = null
    lastFrameTime = 0

    scene?.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const material = (mesh as any).material
      if (material) {
        const materials = Array.isArray(material) ? material : [material]
        materials.forEach((m: any) => {
          // 释放材质上挂载的纹理（uniforms 中的贴图与常规 map 字段）
          Object.values(m).forEach((v: any) => {
            if (v?.isTexture) v.dispose()
            if (v?.value?.isTexture) v.value.dispose()
          })
          m.dispose?.()
        })
      }
    })
    controls?.dispose()
    renderer?.dispose()
    if (renderer?.domElement && container?.contains(renderer.domElement)) {
      container.removeChild(renderer.domElement)
    }
    renderer = undefined
    scene = undefined
    camera = undefined
    controls = undefined
    earthGroup = undefined
    container = undefined
    renderCamera = null
  }

  return {
    init,
    loadGeoLayers,
    resetView,
    flyToDirection,
    onFrame,
    getEarthGroup,
    getViewportHeight,
    getRenderer,
    getScene,
    getDomElement,
    getOverviewCamera,
    setOverviewControlsEnabled,
    setRenderCamera,
    dispose,
  }
}
