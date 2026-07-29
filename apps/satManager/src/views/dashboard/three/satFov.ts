/**
 * 卫星视场（FOV）棱锥可视化模块（shader 驱动动效版）
 * 数据源：appStore.satelliteGroup → Satellite.fovConfig（后端 BSatellite.fovConfig；
 * 未配置的卫星由调用方兜底 SAT_FOV.defaultConfig）
 *
 * 几何模型：顶点锚定卫星本体、四角射线指向天底（无姿态数据下的默认对地指向），
 * 射线与地球球面求解析交得真实足迹，再沿足迹平面径向 ×exaggeration 放大
 * （严格保持垂直/水平半角比例——形状保真）；足迹半边长双向钳制
 * [minFootprintHalf, maxFootprintHalf]——宽视场配置（如垂直半角 20°）真足迹
 * 已具可读尺度，过度放大只会产出半球形巨足迹且弦面深陷球面。
 * 钳制后由统一球面参数化 P(s,t) = normalize(nadir + s·he·east + t·hn·north) × R
 * 细分重建角点 / 足迹弧边 / 侧膜 / 足迹 patch（细分贴球，任意半边长恒贴地表，
 * 杜绝宽幅弦面下沉穿球），各层几何完美闭合。
 * RECTANGULAR = 矩形四棱锥；CIRCLE 以垂直半角退化方锥。
 *
 * 动效叙事（风格 2 反 AI 味，四层活性结构，拒绝"静态透明锥"模板味）：
 * - 侧膜：顶点→足迹渐变 + 白热扫描光带循环扫掠（传感器扫描叙事）
 * - 脊线：能量虚流 顶点→足迹 下行（遥测下行）；足迹边稳态 holo + 呼吸
 * - 足迹：L∞ 范数矩形雷达 ping 环 中心→边缘扩散、余辉衰减（呼应 STATION ping 环）
 * - 角点：四角闪烁星芒（仪器感）
 *
 * 性能契约（同 starfield / TRANSIT_LINK.ribbon）：
 * - 拓扑固定，逐帧 in-place 顶点写入，零几何重建、零对象分配
 * - 全部动效由单一 uTime uniform 驱动（每棱锥 4 材质共享同一 uniform 对象，每帧仅 1 次标量写）
 * - uTime 取"首帧起的本地秒"：tick 传入的是 epoch 毫秒（含回放倍率），
 *   直接入 GLSL float32 会精度致死，本地化后既平滑又天然跟随回放节奏
 * - BufferGeometry 全部 DynamicDrawUsage；frustumCulled=false（包围球不逐帧重算）
 * - reduced-motion 冻结 uTime（位置跟踪属数据表达，不冻结）
 *
 * 调参通道：constants.ts `SAT_FOV` 块。
 * 后续迭代钩子：fovConfig.maxYawAngle（侧摆扫描范围）尚未可视化。
 */
import * as THREE from 'three'
import type { SatFovConfig } from '@common/api/sat-basic/types/UserModelTypes'

import { SAT_FOV } from './constants'

/** reduced-motion 守护（模块级一次性求值，同 useBaseStations / useTransitLink） */
const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches
/** 点尺寸 DPR 修正（近似 renderer pixelRatio，同 starfield uPixelRatio 策略） */
const DPR = window.devicePixelRatio || 1

/** 足迹弧边 / 侧面条带细分段数（每边；弦面下沉 → 细分球面弧，宽视场不穿球） */
const RIM_SEGMENTS = 8
/** 足迹 patch 网格细分阶数（单元数 = PATCH_GRID²，逐点径投球面） */
const PATCH_GRID = 8

/** 侧面三角形顶点数（4 侧面 × RIM_SEGMENTS 条带 × 3） */
const FACE_VERTS = 4 * RIM_SEGMENTS * 3
/** 边线顶点数（4 脊线 + 4 侧 × RIM_SEGMENTS 弧段，每段 2 顶点） */
const EDGE_VERTS = 8 + 4 * RIM_SEGMENTS * 2
/** 地面足迹顶点数（PATCH_GRID² 单元 × 2 三角形 × 3） */
const PATCH_VERTS = PATCH_GRID * PATCH_GRID * 6
/** 足迹角点星芒数 */
const GLINT_VERTS = 4

/** 世界 Y 轴（切向基线构造的参考向，极点邻域退化时换 X 轴） */
const WORLD_Y = new THREE.Vector3(0, 1, 0)
const WORLD_X = new THREE.Vector3(1, 0, 0)

/** 足迹四角的切向符号序（+东+北 → −东+北 → −东−北 → +东−北，环形闭合） */
const CORNER_SIGNS = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
] as const

/** 足迹球面半径（= SAT_FOV.groundLift，球面参数化闭包引用，免逐帧重取） */
const GROUND_R = SAT_FOV.groundLift

/**
 * 侧缘参数序列：4 侧各 RIM_SEGMENTS+1 个 (s,t) 点，环形闭合，
 * 与 CORNER_SIGNS 顺序一致（侧 k 由角 k 行至角 (k+1)%4）。
 * 侧膜条带 / 足迹弧边共用，保证各层沿同一球面弧闭合。
 */
const SIDE_PARAMS = CORNER_SIGNS.map((c, k) => {
  const n = CORNER_SIGNS[(k + 1) % 4]
  return Array.from({ length: RIM_SEGMENTS + 1 }, (_, j) => {
    const f = j / RIM_SEGMENTS
    return [c[0] + (n[0] - c[0]) * f, c[1] + (n[1] - c[1]) * f] as [
      number,
      number,
    ]
  })
})

/** patch 网格细分坐标（−1..1 均布，s = 东 / t = 北，与 aUv 同语义） */
const GRID_COORDS = Array.from(
  { length: PATCH_GRID + 1 },
  (_, i) => -1 + (2 * i) / PATCH_GRID
)

/* ————— GLSL（GLSL1 方言，同 starfield / TRANSIT_LINK.ribbon 约定）————— */

/** 侧膜：aT = 0(顶点) → 1(足迹)，扫描光带沿 vT 循环下行 */
const FACE_VERT = `
  attribute float aT;
  varying float vT;
  void main() {
    vT = aT;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const FACE_FRAG = `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uApexColor;
  uniform vec3 uFaceColor;
  uniform vec3 uScanColor;
  uniform float uFaceApex;
  uniform float uFaceBase;
  uniform float uScanPeriod;
  uniform float uScanWidth;
  uniform float uScanBoost;
  varying float vT;
  void main() {
    float grad = 1.0 - vT;
    vec3 col = mix(uFaceColor, uApexColor, grad * grad);
    float alpha = uFaceBase + (uFaceApex - uFaceBase) * grad * grad;
    // 扫描光带：高斯亮带沿 vT 顶点→足迹循环扫掠
    float p = fract(uTime / uScanPeriod + uPhase);
    float band = exp(-pow((vT - p) / uScanWidth, 2.0));
    col += uScanColor * band * uScanBoost;
    alpha += band * 0.35;
    gl_FragColor = vec4(col, alpha);
  }
`

/** 脊线：aT 同侧膜；aRim = 1 表示足迹边（稳态呼吸），= 0 为脊线（能量下行虚流） */
const EDGE_VERT = `
  attribute float aT;
  attribute float aRim;
  varying float vT;
  varying float vRim;
  void main() {
    vT = aT;
    vRim = aRim;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const EDGE_FRAG = `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uApexColor;
  uniform vec3 uEdgeColor;
  uniform float uEdgeBase;
  uniform float uEdgeDashAmp;
  uniform float uDashFreq;
  uniform float uDashSpeed;
  uniform float uRimBase;
  uniform float uRimBreathFreq;
  uniform float uRimBreathAmp;
  varying float vT;
  varying float vRim;
  void main() {
    float tau = 6.28318;
    // 脊线：正弦虚流锐化，相位随时间推进 → 虚流向足迹（vT 增大）流动
    float flow = 0.5 + 0.5 * sin((vT * uDashFreq - uTime * uDashSpeed) * tau + uPhase * tau);
    flow = pow(flow, 3.0);
    float ridgeAlpha = uEdgeBase + uEdgeDashAmp * flow;
    vec3 ridgeCol = mix(uEdgeColor, uApexColor, flow * 0.6 + (1.0 - vT) * 0.4);
    // 足迹边：稳态 + 慢呼吸
    float breath = 0.5 + 0.5 * sin(uTime * uRimBreathFreq * tau + uPhase * tau);
    float rimAlpha = uRimBase + uRimBreathAmp * breath;
    gl_FragColor = vec4(mix(ridgeCol, uEdgeColor, vRim), mix(ridgeAlpha, rimAlpha, vRim));
  }
`

/** 足迹 patch：aUv 为足迹局部坐标（±1），L∞ 范数得矩形雷达 ping 环 */
const PATCH_VERT = `
  attribute vec2 aUv;
  varying vec2 vUv;
  void main() {
    vUv = aUv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const PATCH_FRAG = `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uPatchColor;
  uniform vec3 uRingColor;
  uniform float uPingPeriod;
  uniform float uPingRingWidth;
  uniform float uPingBase;
  uniform float uPingBoost;
  varying vec2 vUv;
  void main() {
    float m = max(abs(vUv.x), abs(vUv.y));
    // 矩形 ping 环：中心→边缘扩散，随扩张余辉衰减
    float p = fract(uTime / uPingPeriod + uPhase);
    float ring = exp(-pow((m - p) / uPingRingWidth, 2.0)) * (1.0 - p * 0.85);
    float fill = uPingBase * (1.0 - m * 0.55);
    gl_FragColor = vec4(mix(uPatchColor, uRingColor, ring), fill + ring * uPingBoost);
  }
`

/** 角点星芒：屏幕空间点精灵，径向软核 + 错相闪烁 */
const GLINT_VERT = `
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  varying float vTw;
  void main() {
    float tw = 0.5 + 0.5 * sin(uTime * 2.4 + aPhase * 6.28318);
    vTw = tw;
    gl_PointSize = uSize * (0.7 + 0.3 * tw);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const GLINT_FRAG = `
  uniform vec3 uColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = smoothstep(1.0, 0.15, d) * (0.35 + 0.65 * vTw);
    gl_FragColor = vec4(uColor, alpha);
  }
`

export interface SatFovPyramid {
  /** FOV 根节点（挂入地球组，顶点坐标即地固系绝对坐标） */
  group: THREE.Group
  /**
   * 帧驱动：顶点跟随卫星位置（in-place 写入）+ 写共享 uTime。
   * @param satPos 卫星当前地固系位置（单位球尺度，只读勿改）
   * @param timeMs 当前帧时间戳（epoch 毫秒，内部本地化为秒；reduced-motion 下忽略）
   */
  update: (satPos: THREE.Vector3, timeMs: number) => void
  /** 释放几何/材质并从父节点摘除根节点 */
  dispose: () => void
}

/**
 * 归一化视场角配置 → 各轴 tan(半角)；非法配置返回 null（调用方跳过该星）。
 * CIRCLE 以垂直半角退化方锥；未知 sensorType 不渲染（console.warn 留痕）。
 */
const resolveFovAngles = (
  cfg: SatFovConfig
): { tanH: number; tanV: number } | null => {
  const v = cfg.verticalHalfAngle
  if (!(v! > 0)) return null
  let h = cfg.horizontalHalfAngle
  if (cfg.sensorType === 'CIRCLE') h = v
  else if (cfg.sensorType !== 'RECTANGULAR' || !(h! > 0)) {
    console.warn('[satFov] 不支持/非法的视场配置，跳过:', cfg)
    return null
  }
  const clamp = (a: number) => Math.min(a, SAT_FOV.maxHalfAngleDeg)
  const toTan = (deg: number) => Math.tan((clamp(deg) * Math.PI) / 180)
  return { tanH: toTan(h!), tanV: toTan(v!) }
}

/**
 * 创建卫星视场棱锥（四层 shader 动效结构：侧膜 / 脊线 / 足迹 ping / 角点星芒）。
 * 配置非法时返回 null，调用方按"该星无 FOV"降级。
 */
export const createSatFov = (cfg: SatFovConfig): SatFovPyramid | null => {
  const angles = resolveFovAngles(cfg)
  if (!angles) return null
  const { tanH, tanV } = angles
  const { colors } = SAT_FOV

  // 每棱锥独立相位（多星错拍，避免齐刷刷同步的机械感）；
  // uTime 4 材质共享同一对象 → 每帧仅 1 次标量写
  const uTime = { value: 0 }
  const uPhase = { value: Math.random() }
  /** 首帧 epoch 惰性锚点（本地化 uTime，规避 float32 精度问题） */
  let t0 = -1

  const apexColor = new THREE.Color(colors.apex)
  const edgeColor = new THREE.Color(colors.edge)
  const faceColor = new THREE.Color(colors.face)

  /** BufferGeometry 快速构建：position（动态）+ 若干静态属性 */
  const buildGeo = (
    vertCount: number,
    statics: Record<string, { arr: Float32Array; size: number }>
  ): THREE.BufferGeometry => {
    const geo = new THREE.BufferGeometry()
    const posAttr = new THREE.BufferAttribute(
      new Float32Array(vertCount * 3),
      3
    )
    posAttr.setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute('position', posAttr)
    for (const key of Object.keys(statics)) {
      geo.setAttribute(
        key,
        new THREE.BufferAttribute(statics[key].arr, statics[key].size)
      )
    }
    return geo
  }

  // ——— 侧膜（aT：顶点 0 → 足迹弧点 1）———
  const faceT = new Float32Array(FACE_VERTS)
  for (let k = 0; k < 4 * RIM_SEGMENTS; k++) {
    faceT[k * 3] = 0 // 条带顶点端（卫星）
    faceT[k * 3 + 1] = 1 // 弧段首端
    faceT[k * 3 + 2] = 1 // 弧段末端
  }
  const faceGeo = buildGeo(FACE_VERTS, { aT: { arr: faceT, size: 1 } })
  const faceMat = new THREE.ShaderMaterial({
    vertexShader: FACE_VERT,
    fragmentShader: FACE_FRAG,
    uniforms: {
      uTime,
      uPhase,
      uApexColor: { value: apexColor },
      uFaceColor: { value: faceColor },
      uScanColor: { value: new THREE.Color(colors.scanHot) },
      uFaceApex: { value: SAT_FOV.faceApex },
      uFaceBase: { value: SAT_FOV.faceBase },
      uScanPeriod: { value: SAT_FOV.scanPeriod / 1000 },
      uScanWidth: { value: SAT_FOV.scanWidth },
      uScanBoost: { value: SAT_FOV.scanBoost },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const faces = new THREE.Mesh(faceGeo, faceMat)

  // ——— 脊线 + 足迹边（aT 同上；aRim：脊线 0 / 足迹边 1）———
  const edgeT = new Float32Array(EDGE_VERTS)
  const edgeRim = new Float32Array(EDGE_VERTS)
  for (let k = 0; k < 4; k++) {
    edgeT[k * 2] = 0 // 脊线顶点端
    edgeT[k * 2 + 1] = 1 // 脊线足迹端
  }
  edgeT.fill(1, 8) // 足迹环两端均 1
  edgeRim.fill(1, 8)
  const edgeGeo = buildGeo(EDGE_VERTS, {
    aT: { arr: edgeT, size: 1 },
    aRim: { arr: edgeRim, size: 1 },
  })
  const edgeMat = new THREE.ShaderMaterial({
    vertexShader: EDGE_VERT,
    fragmentShader: EDGE_FRAG,
    uniforms: {
      uTime,
      uPhase,
      uApexColor: { value: apexColor },
      uEdgeColor: { value: edgeColor },
      uEdgeBase: { value: SAT_FOV.edgeBase },
      uEdgeDashAmp: { value: SAT_FOV.edgeDashAmp },
      uDashFreq: { value: SAT_FOV.dashFreq },
      uDashSpeed: { value: SAT_FOV.dashSpeed },
      uRimBase: { value: SAT_FOV.rimBase },
      uRimBreathFreq: { value: SAT_FOV.rimBreathFreq },
      uRimBreathAmp: { value: SAT_FOV.rimBreathAmp },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const edges = new THREE.LineSegments(edgeGeo, edgeMat)

  // ——— 足迹 patch（aUv：足迹局部坐标 ±1，供 L∞ 矩形 ping 环）———
  // GRID×GRID 网格逐单元双三角形，顶点 uv = 网格点 (s,t)，与 update 写入顺序一致
  const patchUv = new Float32Array(PATCH_VERTS * 2)
  for (let i = 0, u = 0; i < PATCH_GRID; i++) {
    for (let j = 0; j < PATCH_GRID; j++) {
      const s0 = GRID_COORDS[i]
      const s1 = GRID_COORDS[i + 1]
      const t0 = GRID_COORDS[j]
      const t1 = GRID_COORDS[j + 1]
      patchUv.set([s0, t0, s1, t0, s1, t1, s0, t0, s1, t1, s0, t1], u)
      u += 12
    }
  }
  const patchGeo = buildGeo(PATCH_VERTS, { aUv: { arr: patchUv, size: 2 } })
  const patchMat = new THREE.ShaderMaterial({
    vertexShader: PATCH_VERT,
    fragmentShader: PATCH_FRAG,
    uniforms: {
      uTime,
      uPhase,
      uPatchColor: { value: new THREE.Color(colors.patch) },
      uRingColor: { value: new THREE.Color(colors.ringHot) },
      uPingPeriod: { value: SAT_FOV.pingPeriod / 1000 },
      uPingRingWidth: { value: SAT_FOV.pingRingWidth },
      uPingBase: { value: SAT_FOV.pingBase },
      uPingBoost: { value: SAT_FOV.pingBoost },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const patch = new THREE.Mesh(patchGeo, patchMat)

  // ——— 角点星芒（逐点随机相位）———
  const glintPhase = new Float32Array(GLINT_VERTS)
  for (let k = 0; k < GLINT_VERTS; k++) glintPhase[k] = Math.random()
  const glintGeo = buildGeo(GLINT_VERTS, {
    aPhase: { arr: glintPhase, size: 1 },
  })
  const glintMat = new THREE.ShaderMaterial({
    vertexShader: GLINT_VERT,
    fragmentShader: GLINT_FRAG,
    uniforms: {
      uTime,
      uColor: { value: new THREE.Color(colors.glint) },
      uSize: { value: SAT_FOV.glintSize * DPR },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const glints = new THREE.Points(glintGeo, glintMat)

  const group = new THREE.Group()
  group.add(faces, edges, patch, glints)
  // 动态几何包围球不逐帧重算 → 关剔除防误裁（同 TRANSIT_LINK.ribbon 定案）
  faces.frustumCulled = false
  edges.frustumCulled = false
  patch.frustumCulled = false
  glints.frustumCulled = false

  // ——— 逐帧 scratch（闭包内一次分配，零帧内分配）———
  const up = new THREE.Vector3()
  const east = new THREE.Vector3()
  const north = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const nadir = new THREE.Vector3()
  const corners = CORNER_SIGNS.map(() => new THREE.Vector3())
  /** 球面参数化写入暂存（put 即拷入属性数组，pA/pB 交替复用安全） */
  const pA = new THREE.Vector3()
  const pB = new THREE.Vector3()
  /** 切向半宽（帧内更新：四角放大后东/北投影均值，保符号取正） */
  let he = 0
  let hn = 0

  const facePos = faceGeo.getAttribute('position') as THREE.BufferAttribute
  const edgePos = edgeGeo.getAttribute('position') as THREE.BufferAttribute
  const patchPos = patchGeo.getAttribute('position') as THREE.BufferAttribute
  const glintPos = glintGeo.getAttribute('position') as THREE.BufferAttribute

  /** 顶点写入辅助：绝对坐标（group 挂地球组原点，局部即地固系） */
  const put = (attr: THREE.BufferAttribute, i: number, v: THREE.Vector3) => {
    attr.setXYZ(i, v.x, v.y, v.z)
  }

  /**
   * 球面参数化：P(s,t) = normalize(nadir + s·he·east + t·hn·north) × R。
   * (±1,±1) 即足迹四角；弧边 / 侧膜 / patch 全部取自本函数 →
   * 各层几何沿球面严格闭合，任意半边长恒贴地表（弦面下沉穿球根除）。
   */
  const surfacePoint = (s: number, t: number, out: THREE.Vector3) =>
    out
      .copy(nadir)
      .addScaledVector(east, s * he)
      .addScaledVector(north, t * hn)
      .normalize()
      .multiplyScalar(GROUND_R)

  const update = (satPos: THREE.Vector3, timeMs: number) => {
    const r = satPos.length()
    const R = SAT_FOV.groundLift
    if (r <= R) return // 星体没入球面（理论不发生）→ 本帧跳过

    // uTime 本地化（首帧锚定；reduced-motion 恒 0 → 动效冻结为确定态）
    if (!MOTION) {
      if (t0 < 0) t0 = timeMs
      uTime.value = (timeMs - t0) * 0.001
    }

    // 切向基线：up = 径向；east = 世界Y × up（极点邻域退化换世界X）
    up.copy(satPos).multiplyScalar(1 / r)
    east.crossVectors(WORLD_Y, up)
    if (east.lengthSq() < 1e-8) east.crossVectors(WORLD_X, up)
    east.normalize()
    north.crossVectors(up, east) // up/east 正交单位 → north 天然单位

    // 四角射线与球面（R）解析求交：t² + 2(o·d)t + (|o|²−R²) = 0
    const cTerm = r * r - R * R
    let maxTrueHalf = 0
    nadir.copy(up).multiplyScalar(R) // 星下点（足迹放大基准）
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = CORNER_SIGNS[k]
      dir
        .copy(up)
        .multiplyScalar(-1)
        .addScaledVector(east, tanH * sx)
        .addScaledVector(north, tanV * sy)
        .normalize()
      const b = satPos.dot(dir)
      const disc = b * b - cTerm
      const corner = corners[k]
      if (disc >= 0) {
        const t = -b - Math.sqrt(disc)
        if (t > 0) corner.copy(dir).multiplyScalar(t).add(satPos)
        else corner.copy(nadir)
      } else corner.copy(nadir) // 掠射无交 → 退化收拢至星下点

      maxTrueHalf = Math.max(maxTrueHalf, corner.distanceTo(nadir))
    }

    // 足迹放大：径向 ×exaggeration（保比例），半边长双向钳制 [min, max]
    // 宽视场配置真足迹已具可读尺度，超放大仅得半球形巨足迹且弦面深陷球面
    let scale = SAT_FOV.exaggeration
    if (maxTrueHalf > 1e-9) {
      const scaledMax = maxTrueHalf * scale
      if (scaledMax < SAT_FOV.minFootprintHalf)
        scale = SAT_FOV.minFootprintHalf / maxTrueHalf
      else if (scaledMax > SAT_FOV.maxFootprintHalf)
        scale = SAT_FOV.maxFootprintHalf / maxTrueHalf
    }

    // 切向半宽：四角放大后东/北投影均值（乘切向符号归正；掠射退化角贡献 0）
    he = 0
    hn = 0
    for (let k = 0; k < 4; k++) {
      const corner = corners[k]
      const [sx, sy] = CORNER_SIGNS[k]
      corner.sub(nadir).multiplyScalar(scale) // corner := 切向偏移向量
      he += corner.dot(east) * sx
      hn += corner.dot(north) * sy
    }
    he = Math.max(he / 4, 0)
    hn = Math.max(hn / 4, 0)

    // 角点由统一球面参数化重建 → 角点/弧边/侧膜/patch/星芒逐点闭合，无弦面下沉
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = CORNER_SIGNS[k]
      surfacePoint(sx, sy, corners[k])
    }

    // 侧面：4 侧 × RIM_SEGMENTS 条带（顶点 + 球面弧相邻点，弧缘恒贴地表）
    let vi = 0
    for (let side = 0; side < 4; side++) {
      const params = SIDE_PARAMS[side]
      for (let j = 0; j < RIM_SEGMENTS; j++) {
        put(facePos, vi++, satPos)
        put(facePos, vi++, surfacePoint(params[j][0], params[j][1], pA))
        put(facePos, vi++, surfacePoint(params[j + 1][0], params[j + 1][1], pB))
      }
    }
    facePos.needsUpdate = true

    // 边线：4 脊线（直射线，卫星→角点）+ 足迹环球面弧段
    let ei = 0
    for (let k = 0; k < 4; k++) {
      put(edgePos, ei++, satPos)
      put(edgePos, ei++, corners[k])
    }
    for (let side = 0; side < 4; side++) {
      const params = SIDE_PARAMS[side]
      for (let j = 0; j < RIM_SEGMENTS; j++) {
        put(edgePos, ei++, surfacePoint(params[j][0], params[j][1], pA))
        put(edgePos, ei++, surfacePoint(params[j + 1][0], params[j + 1][1], pB))
      }
    }
    edgePos.needsUpdate = true

    // 足迹 patch：GRID×GRID 网格逐点径投球面（双三角形 / 单元，曲面无弦陷）
    let pi = 0
    for (let i = 0; i < PATCH_GRID; i++) {
      for (let j = 0; j < PATCH_GRID; j++) {
        const s0 = GRID_COORDS[i]
        const s1 = GRID_COORDS[i + 1]
        const t0 = GRID_COORDS[j]
        const t1 = GRID_COORDS[j + 1]
        put(patchPos, pi++, surfacePoint(s0, t0, pA))
        put(patchPos, pi++, surfacePoint(s1, t0, pB))
        put(patchPos, pi++, surfacePoint(s1, t1, pA))
        put(patchPos, pi++, surfacePoint(s0, t0, pB))
        put(patchPos, pi++, surfacePoint(s1, t1, pA))
        put(patchPos, pi++, surfacePoint(s0, t1, pB))
      }
    }
    patchPos.needsUpdate = true

    // 角点星芒跟随足迹四角
    for (let k = 0; k < GLINT_VERTS; k++) put(glintPos, k, corners[k])
    glintPos.needsUpdate = true
  }

  const dispose = () => {
    group.removeFromParent()
    faceGeo.dispose()
    edgeGeo.dispose()
    patchGeo.dispose()
    glintGeo.dispose()
    faceMat.dispose()
    edgeMat.dispose()
    patchMat.dispose()
    glintMat.dispose()
  }

  return { group, update, dispose }
}
