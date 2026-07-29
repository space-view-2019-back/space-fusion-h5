import * as THREE from 'three'

import { STARFIELD } from './constants'

/**
 * 深空星场模块（风格 2 反 AI 味：物理星色 + 银盘密度带 + 亮星十字芒）
 *
 * 性能契约（与 useThreeEarth 的零分配渲染循环一致）：
 * - 几何体静态单次生成：位置/星色/尺寸/相位全部烘焙进 BufferAttribute
 * - 运行时仅写 1 个共享 uTime uniform（三层材质引用同一对象，一次赋值全层生效）
 * - 闪烁/辉光/十字芒全部在着色器内完成，CPU 无逐星计算、循环内零对象分配
 * - 零纹理：点精灵形状由片元着色器程序化生成，无加载、无额外显存上传
 * - 释放由 useThreeEarth.dispose 的场景遍历统一处理（几何/材质均标准 dispose）
 */

/** Box-Muller 标准正态采样（均匀球面分布与银盘高斯带共用） */
const randn = (): number => {
  let u = 0
  while (u === 0) u = Math.random() // 排除 0 避免 log(0)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

/**
 * 顶点着色器
 * ★ 点尺寸用纯屏幕空间 px（星壳半径 ≥40 vs 相机轨道 3.5，视距变化 ≤9%，
 *   深度衰减不可感知，省去逐星除法）；闪烁为正弦亮度调制，相位/速度逐星随机
 */
const vertexShader = `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSpike;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTwinkleAmp;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vColor = aColor;
    vSpike = aSpike;
    float tw = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase); // 0..1 闪烁因子
    vAlpha = aAlpha * (1.0 - uTwinkleAmp * (1.0 - tw));
    float sizeMod = 1.0 - uTwinkleAmp * 0.4 * (1.0 - tw); // 尺寸调制浅于亮度
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * sizeMod;
    gl_Position = projectionMatrix * mvPosition;
  }
`

/**
 * 片元着色器
 * 程序化点精灵：高斯亮核 + 软晕 + 衍射十字芒（aSpike 逐星门控，远星为 0）。
 * AdditiveBlending（SRC_ALPHA, ONE）：rgb 直出色值、alpha 即叠加强度
 */
const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0; // 0 中心 → 1 边
    float core = exp(-d * d * 9.0); // 高斯亮核
    float halo = exp(-d * d * 3.0) * 0.45; // 软晕
    // 十字芒：轴对齐细束，长向慢衰、横向速衰（仅亮星层 aSpike > 0）
    float sx = exp(-abs(uv.y) * 46.0) * exp(-abs(uv.x) * 6.0);
    float sy = exp(-abs(uv.x) * 46.0) * exp(-abs(uv.y) * 6.0);
    float intensity = (core + halo + (sx + sy) * vSpike) * vAlpha;
    if (intensity < 0.003) discard; // 圆化点精灵 + 剔除无效片元
    gl_FragColor = vec4(vColor, intensity);
  }
`

export interface Starfield {
  /** 星场根节点（挂入 scene，非 earthGroup——星天不随地球朝向联动） */
  group: THREE.Group
  /** 帧驱动：写共享 uTime + 整体漂移（reduced-motion 下冻结为空操作） */
  update: (elapsedMs: number) => void
}

/**
 * 创建三层星场（远密暗 / 中过渡 / 近亮疏），各层单 draw call
 * @param pixelRatio 渲染器实际像素比（与 renderer.setPixelRatio 同值，点尺寸换算用）
 */
export const createStarfield = (pixelRatio: number): Starfield => {
  const group = new THREE.Group()

  // 共享 uniform：三层材质引用同一对象，update 内一次赋值全层生效
  const uTime = { value: 0 }
  const uPixelRatio = { value: pixelRatio }

  // 星色权重表预计算（累加阈值数组，初始化期一次性）
  const palette = STARFIELD.starColors
  const colorObjs = palette.map(({ color }) => new THREE.Color(color))
  const thresholds: number[] = []
  let acc = 0
  for (const { weight } of palette) {
    acc += weight
    thresholds.push(acc)
  }
  const pickColor = (target: THREE.Color): void => {
    const r = Math.random() * acc
    for (let i = 0; i < thresholds.length; i++) {
      if (r <= thresholds[i]) {
        target.copy(colorObjs[i])
        return
      }
    }
    target.copy(colorObjs[colorObjs.length - 1])
  }

  // 银盘带法向（非轴对齐，使密度带斜贯画面）
  const bandNormal = new THREE.Vector3(...STARFIELD.band.normal).normalize()

  for (const layer of STARFIELD.layers) {
    const { count, radiusMin, radiusMax, sizeMin, sizeMax, alphaMin, alphaMax } =
      layer
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const phases = new Float32Array(count)
    const speeds = new Float32Array(count)
    const spikes = new Float32Array(count)

    const dir = new THREE.Vector3()
    const tint = new THREE.Color()

    for (let i = 0; i < count; i++) {
      // 方向：bandRatio 比例的星沿银盘大圆高斯聚集（压缩法向分量 ×σ）
      dir.set(randn(), randn(), randn())
      if (Math.random() < STARFIELD.band.ratio) {
        dir.addScaledVector(bandNormal, -dir.dot(bandNormal) * (1 - STARFIELD.band.sigma))
      }
      dir.normalize()

      const radius = radiusMin + Math.random() * (radiusMax - radiusMin)
      positions[i * 3] = dir.x * radius
      positions[i * 3 + 1] = dir.y * radius
      positions[i * 3 + 2] = dir.z * radius

      pickColor(tint)
      colors[i * 3] = tint.r
      colors[i * 3 + 1] = tint.g
      colors[i * 3 + 2] = tint.b

      sizes[i] = sizeMin + Math.random() * (sizeMax - sizeMin)
      alphas[i] = alphaMin + Math.random() * (alphaMax - alphaMin)
      phases[i] = Math.random() * Math.PI * 2
      speeds[i] =
        STARFIELD.twinkleSpeedMin +
        Math.random() * (STARFIELD.twinkleSpeedMax - STARFIELD.twinkleSpeedMin)
      spikes[i] = layer.spike
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geometry.setAttribute('aSpike', new THREE.BufferAttribute(spikes, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime, // 引用共享：update 写一次，三层同步
        uPixelRatio,
        uTwinkleAmp: { value: layer.twinkleAmp },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const points = new THREE.Points(geometry, material)
    // 星壳包围相机，视锥剔除无意义且可能误裁——显式关闭
    points.frustumCulled = false
    group.add(points)
  }

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

  const update = (elapsedMs: number): void => {
    if (reducedMotion) return // 减少动态偏好：星空静止（逐星相位仍呈静态疏密）
    const t = elapsedMs * 0.001
    uTime.value = t
    group.rotation.y = t * STARFIELD.driftSpeed // 约 26 分钟/周的不可察漂移
  }

  return { group, update }
}
