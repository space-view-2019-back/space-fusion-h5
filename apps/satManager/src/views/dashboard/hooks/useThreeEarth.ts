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
  WORLD_LINES,
} from '../three/constants'
import {
  type GeoJsonFeature,
  geoJsonToLineSegments,
} from '../three/geoSegments'
import { createStarfield } from '../three/starfield'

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

  /** 帧回调表：(elapsedMs: 自 init 起的累计毫秒数) => void */
  const frameCallbacks: Array<(elapsedMs: number) => void> = []

  const onResize = () => {
    if (!renderer || !camera || !container) return
    const w = container.clientWidth
    const h = container.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }

  /** 单一渲染循环：controls.update → 帧回调 → render（循环内零对象分配） */
  const loop = () => {
    if (disposed) return
    rafId = requestAnimationFrame(loop)
    if (!renderer || !scene || !camera || !controls) return
    controls.update()
    const elapsedMs = performance.now() - startTime
    for (let i = 0; i < frameCallbacks.length; i++) {
      frameCallbacks[i](elapsedMs)
    }
    renderer.render(scene, camera)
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

    // 轨道控制器（禁用平移）
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = CONTROLS.dampingFactor
    controls.enablePan = CONTROLS.enablePan
    controls.autoRotate = CONTROLS.autoRotate
    controls.target.set(0, 0, 0)
    controls.update()

    window.addEventListener('resize', onResize)

    startTime = performance.now()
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
      earthGroup.add(
        new THREE.LineSegments(
          worldGeo,
          new THREE.LineBasicMaterial({
            color: WORLD_LINES.color,
            transparent: true,
            opacity: WORLD_LINES.opacity,
          })
        )
      )

      // 中国省级边界（浅金色）
      const chinaGeo = new THREE.BufferGeometry()
      chinaGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(geoJsonToLineSegments(china.features), 3)
      )
      earthGroup.add(
        new THREE.LineSegments(
          chinaGeo,
          new THREE.LineBasicMaterial({
            color: CHINA_LINES.color,
            transparent: true,
            opacity: CHINA_LINES.opacity,
          })
        )
      )
    } catch (error) {
      console.error('[useThreeEarth] 地理数据加载失败，降级为纯色球:', error)
    }
  }

  /** 回家：复位相机位置、控制器目标与地球朝向 */
  const resetView = () => {
    if (disposed || !camera || !controls || !earthGroup) return
    camera.position.set(...CAMERA.position)
    controls.target.set(0, 0, 0)
    earthGroup.rotation.y = EARTH_ROTATION_Y
    controls.update()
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

  /** 全量释放（幂等）：几何/材质/纹理/控制器/渲染器/canvas/rAF/监听 */
  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(rafId)
    window.removeEventListener('resize', onResize)
    frameCallbacks.length = 0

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
  }

  return {
    init,
    loadGeoLayers,
    resetView,
    onFrame,
    getEarthGroup,
    getViewportHeight,
    dispose,
  }
}
