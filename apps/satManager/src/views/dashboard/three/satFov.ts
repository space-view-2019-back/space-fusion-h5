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
 * 钳制后由统一球面参数化 P(s,t) = normalize(nadir + s·he·cross + t·hn·along) × R
 * 细分重建角点 / 足迹弧边 / 侧膜 / 足迹 patch（细分贴球，任意半边长恒贴地表，
 * 杜绝宽幅弦面下沉穿球），各层几何完美闭合。
 * RECTANGULAR = 矩形四棱锥；CIRCLE 以垂直半角退化方锥。
 *
 * 足迹球面半径随视距自适应（update 第四参 viewDist）：远端 groundLift(1.002)
 * 浮于界线层 R=1.0 之上，深缩端降至 groundLiftNear(0.9995) 贴瓦片面
 * （界线已 lineFade 全隐，可见地面 = 贴片 0.999）——插值区间与 lineFade 对齐。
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
 * 基准系语义（2026-08-04 改轨道系）：足迹切向基 (ex, ey) 固连轨道系而非地理
 * 东/北——ex = cross（跨迹，轨迹左）、ey = along（沿迹，速度有限差分切向）；
 * 垂直半角沿沿迹展开、水平半角沿跨迹展开，FOV 长边恒与星下点轨迹平行
 * （旧地理东/北基准下倾斜轨道视场与轨迹错位——"视场不跟轨道平行"的根治）。
 * along 逐帧无条件解算（此前仅姿态/扇弧开启时解算），差分退化沿用上次
 * 有效值，首帧兜底 north。
 *
 * 姿态支持（侧摆/俯仰双自由度）：update 第三参 attitude = { yaw(侧摆°), pitch(俯仰°) }。
 * 在轨道系 (cross, along, −up) 之上施加刚体旋转 q = qPitch(cross)·qYaw(along)：
 * along = 星位逐帧有限差分切向化（退化沿用上次有效值），cross = up×along（轨迹左）；
 * 负号角参使 yaw+ → 足迹偏向轨迹右、pitch+ → 偏向飞行前方（spec §6.3/§6.6）。
 * 光轴偏转后足迹中心 = 光轴与球面解析交（掠射降级星下点），切向基取旋转
 * cross/along 在中心切平面的投影，各层几何沿同一球面参数化重建——足迹随光轴
 * 刚性偏转（传感器固连语义）。姿态缺省/双零走零姿态路径（基准 = 轨道系）。
 * maxYawAngle 可视化（兑现旧版预留钩子）：侧摆极限扇弧 setGuideVisible 开关，
 * 面板开关联动；visible=false 零 draw call。
 *
 * 调参通道：constants.ts `SAT_FOV` 块。
 */
import * as THREE from 'three'
import type { SatFovConfig } from '@common/api/sat-basic/types/UserModelTypes'

import { GLOBE_TILES, SAT_FOV } from './constants'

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

/** 足迹四角的切向符号序（s = 跨迹 / t = 沿迹，环形闭合） */
const CORNER_SIGNS = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
] as const

/** 足迹球面半径（= SAT_FOV.groundLift，球面参数化闭包引用，免逐帧重取） */
const GROUND_R = SAT_FOV.groundLift

/** 沿迹有限差分最小切向位移²：低于此视为静止（暂停/scrub），沿用上次有效沿迹 */
const MIN_ALONG_EPS = 1e-14

/** 度 → 弧度 */
const DEG2RAD = Math.PI / 180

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

/** patch 网格细分坐标（−1..1 均布，s = 跨迹 / t = 沿迹，与 aUv 同语义） */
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
  uniform float uDaylight;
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
    // 白天模式（普通混合）：加色低透读法在亮瓦片上被洗白 → 提不透明度
    alpha = mix(alpha, clamp(alpha * 4.0 + 0.12, 0.0, 0.85), uDaylight);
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
  uniform float uDaylight;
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
    float alpha = mix(ridgeAlpha, rimAlpha, vRim);
    // 白天模式：描边略提不透明度保亮底可读
    alpha = mix(alpha, clamp(alpha * 1.8 + 0.1, 0.0, 0.95), uDaylight);
    gl_FragColor = vec4(mix(ridgeCol, uEdgeColor, vRim), alpha);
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
  uniform float uDaylight;
  varying vec2 vUv;
  void main() {
    float m = max(abs(vUv.x), abs(vUv.y));
    // 矩形 ping 环：中心→边缘扩散，随扩张余辉衰减
    float p = fract(uTime / uPingPeriod + uPhase);
    float ring = exp(-pow((m - p) / uPingRingWidth, 2.0)) * (1.0 - p * 0.85);
    float fill = uPingBase * (1.0 - m * 0.55);
    float alpha = fill + ring * uPingBoost;
    // 白天模式：足迹填充大幅提不透明度（加色低透在亮瓦片上不可见 → 加深实色）
    alpha = mix(alpha, clamp(fill * 6.0 + ring * 1.6 + 0.12, 0.0, 0.85), uDaylight);
    gl_FragColor = vec4(mix(uPatchColor, uRingColor, ring), alpha);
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
  uniform float uDaylight;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = smoothstep(1.0, 0.15, d) * (0.35 + 0.65 * vTw);
    // 白天模式：星芒提不透明度保亮底可见
    alpha = mix(alpha, clamp(alpha * 2.2, 0.0, 0.95), uDaylight);
    gl_FragColor = vec4(uColor, alpha);
  }
`

/** 视场姿态角（度）：yaw = 侧摆（轨迹右为正），pitch = 俯仰（飞行前方为正） */
export interface FovAttitude {
  yaw: number
  pitch: number
}

export interface SatFovPyramid {
  /** FOV 根节点（挂入地球组，顶点坐标即地固系绝对坐标） */
  group: THREE.Group
  /**
   * 帧驱动：顶点跟随卫星位置（in-place 写入）+ 写共享 uTime。
   * @param satPos 卫星当前地固系位置（单位球尺度，只读勿改）
   * @param timeMs 当前帧时间戳（epoch 毫秒，内部本地化为秒；reduced-motion 下忽略）
   * @param attitude 姿态角（度）；缺省或双零 = 原对地指向路径（逐位等价）
   * @param viewDist 相机视距（世界单位）；驱动足迹贴地抬升插值（深缩贴瓦片面、
   * 远端浮于界线层，插值区间 = GLOBE_TILES.lineFade）；缺省恒远端抬升
   */
  update: (
    satPos: THREE.Vector3,
    timeMs: number,
    attitude?: FovAttitude,
    viewDist?: number
  ) => void
  /** 侧摆极限扇弧显隐（visible=false 时零 draw call；姿态面板开关联动） */
  setGuideVisible: (v: boolean) => void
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

  /**
   * 侧摆极限（度）：后端 maxYawAngle 优先，缺失/≤0 兜底 SAT_FOV.defaultMaxYaw。
   * 扇弧几何与姿态面板量程共用本值（useTleSatellites.getFovLimits 同规则）。
   */
  const guideMaxYaw =
    (cfg.maxYawAngle ?? 0) > 0 ? cfg.maxYawAngle! : SAT_FOV.defaultMaxYaw

  // 每棱锥独立相位（多星错拍，避免齐刷刷同步的机械感）；
  // uTime 4 材质共享同一对象 → 每帧仅 1 次标量写
  const uTime = { value: 0 }
  const uPhase = { value: Math.random() }
  /** 首帧 epoch 惰性锚点（本地化 uTime，规避 float32 精度问题） */
  let t0 = -1

  /**
   * 颜色系统：深空青初始色板 / 白天加深色板交叉淡变（瓦片白天影像上加色青
   * 被洗白；用户 2026-08-03 复裁决"用初始化的颜色加深就行"，弃独立琥珀色板）。
   * dayBase = 初始色逐色 offsetHSL(daylightShift) 派生——统一加深保留既有
   * 亮度层级（apex/scanHot 仍相对最亮）。live = uniform 引用的活色对象
   * （update 内 lerpColors 原位重写，零分配）；cyanBase = 初始色不变基准。
   */
  const cyanBase = {
    apex: new THREE.Color(colors.apex),
    edge: new THREE.Color(colors.edge),
    face: new THREE.Color(colors.face),
    patch: new THREE.Color(colors.patch),
    scanHot: new THREE.Color(colors.scanHot),
    ringHot: new THREE.Color(colors.ringHot),
    glint: new THREE.Color(colors.glint),
  }
  /**
   * 初始色加深派生（调参见 SAT_FOV.daylightShift）——加深 ≠ 加黑：
   * 色相不动，饱和度拉至 sat 上限（防灰），亮度自初始区间 [lMin, lMax]
   * 线性压入鲜艳区间 [lLo, lHi]（最亮→lHi、最暗→lLo，层级原序保留）。
   * 得"深青"而非"黑青"（offsetHSL 负亮度混黑方案已被用户验收否决）。
   */
  const hslScan = { h: 0, s: 0, l: 0 }
  const lMin = Math.min(
    ...Object.values(cyanBase).map((c) => c.getHSL(hslScan).l)
  )
  const lMax = Math.max(
    ...Object.values(cyanBase).map((c) => c.getHSL(hslScan).l)
  )
  const dayOf = (c: THREE.Color): THREE.Color => {
    const hsl = { h: 0, s: 0, l: 0 }
    c.getHSL(hsl)
    const span = lMax - lMin
    const f = span > 1e-6 ? (hsl.l - lMin) / span : 1
    const { sat, lLo, lHi } = SAT_FOV.daylightShift
    return c
      .clone()
      .setHSL(hsl.h, Math.min(Math.max(hsl.s, sat), 1), lLo + f * (lHi - lLo))
  }
  const dayBase = {
    apex: dayOf(cyanBase.apex),
    edge: dayOf(cyanBase.edge),
    face: dayOf(cyanBase.face),
    patch: dayOf(cyanBase.patch),
    scanHot: dayOf(cyanBase.scanHot),
    ringHot: dayOf(cyanBase.ringHot),
    glint: dayOf(cyanBase.glint),
  }
  const live = {
    apex: new THREE.Color(colors.apex),
    edge: new THREE.Color(colors.edge),
    face: new THREE.Color(colors.face),
    patch: new THREE.Color(colors.patch),
    scanHot: new THREE.Color(colors.scanHot),
    ringHot: new THREE.Color(colors.ringHot),
    glint: new THREE.Color(colors.glint),
  }
  /** 白天系数 uniform（0=深空加色青，1=白天加深实色），多材质共享每帧 1 次写 */
  const uDaylight = { value: 0 }
  /** 上一帧白天系数（未变则跳过颜色/混合模式刷新） */
  let lastDayF = -1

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
      uApexColor: { value: live.apex },
      uFaceColor: { value: live.face },
      uScanColor: { value: live.scanHot },
      uDaylight,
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
      uApexColor: { value: live.apex },
      uEdgeColor: { value: live.edge },
      uDaylight,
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
      uPatchColor: { value: live.patch },
      uRingColor: { value: live.ringHot },
      uDaylight,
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
      uColor: { value: live.glint },
      uDaylight,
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
  /**
   * 足迹中心：零姿态 = 星下点（与旧 nadir 逐位一致）；
   * 姿态路径 = 光轴与球面解析交（掠射降级收拢星下点）
   */
  const center = new THREE.Vector3()
  const corners = CORNER_SIGNS.map(() => new THREE.Vector3())
  /** 球面参数化写入暂存（put 即拷入属性数组，pA/pB 交替复用安全） */
  const pA = new THREE.Vector3()
  const pB = new THREE.Vector3()
  /** 切向半宽（帧内更新：四角放大后足迹切向基投影均值，保符号取正） */
  let he = 0
  let hn = 0

  // ——— 轨道系 scratch（along/cross 每帧无条件解算——FOV 基准系，非姿态专属）———
  /** 上一帧卫星位置（沿迹有限差分用；每帧无条件刷新，无首帧空洞） */
  const prevPos = new THREE.Vector3()
  /** 最后有效沿迹方向（差分退化时沿用）+ 有效标志（首帧前 false） */
  const along = new THREE.Vector3()
  let alongValid = false
  /** 跨迹轴 = up×along（右手系指向轨迹左侧） */
  const cross = new THREE.Vector3()
  const dTmp = new THREE.Vector3()
  const tTmp = new THREE.Vector3()
  const qYaw = new THREE.Quaternion()
  const qPitch = new THREE.Quaternion()
  const q = new THREE.Quaternion()
  /** 光轴（旋转后 −up）与旋转后轨道系两切向轴 */
  const axis = new THREE.Vector3()
  const crossR = new THREE.Vector3()
  const alongR = new THREE.Vector3()
  /** 足迹切向基（旋转 cross/along 在足迹中心切平面的投影）+ 中心法向暂存 */
  const ex_ = new THREE.Vector3()
  const ey_ = new THREE.Vector3()
  const nTmp = new THREE.Vector3()
  /** 最近一次姿态（扇弧按当前俯仰扫掠侧摆范围；零姿态帧不刷新） */
  let lastPitchDeg = 0
  /**
   * 足迹球面半径（帧变量，update 头部按视距刷新）：远端 GROUND_R(1.002)
   * 浮于界线层 R=1.0 之上；深缩端降至 SAT_FOV.groundLiftNear(0.9995) 贴瓦片面
   * （界线已 lineFade 全隐，可见地面 = 贴片 0.999）——"放大后视场悬空"的根治。
   * 闭包内 surfacePoint/rayHit/updateGuide 统一引用本值。
   */
  let groundR: number = GROUND_R

  /**
   * 射线与球面（groundR）解析求交：t² + 2(o·d)t + (|o|²−R²) = 0，取近交点。
   * 命中写 out 返回 true；掠射/无交/背向返回 false（调用方降级）。
   * 仅用于足迹中心与扇弧采样（每帧 ≤20 次）；四角射线走 update 内联快路径。
   */
  const rayHit = (
    o: THREE.Vector3,
    d: THREE.Vector3,
    out: THREE.Vector3
  ): boolean => {
    const b = o.dot(d)
    const disc = b * b - (o.lengthSq() - groundR * groundR)
    if (disc < 0) return false
    const t = -b - Math.sqrt(disc)
    if (t <= 0) return false
    out.copy(d).multiplyScalar(t).add(o)
    return true
  }

  // ——— 侧摆极限扇弧（maxYawAngle 可视化兑现）：固定拓扑线层，帧内零分配 ———
  /** 扇弧采样点数（guideSegments+1）：当前俯仰下扫掠侧摆全程的足迹中心 */
  const GUIDE_N = SAT_FOV.guideSegments
  const guidePts = Array.from(
    { length: GUIDE_N + 1 },
    () => new THREE.Vector3()
  )
  /** 线层顶点数：弧段逐对（guideSegments 段）+ 两端刻度短线 ×2 */
  const GUIDE_VERTS = GUIDE_N * 2 + 4
  const guideGeo = buildGeo(GUIDE_VERTS, {})
  const guideMat = new THREE.LineBasicMaterial({
    color: live.edge,
    transparent: true,
    opacity: SAT_FOV.guideOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const guideLines = new THREE.LineSegments(guideGeo, guideMat)
  guideLines.frustumCulled = false
  guideLines.visible = false // 面板联动 setGuideVisible；隐藏时零 draw call
  group.add(guideLines)
  const guidePos = guideGeo.getAttribute('position') as THREE.BufferAttribute
  /** 端点刻度短线半长（世界单位，仪表刻度感） */
  const GUIDE_TICK_LEN = 0.008

  /** 扇弧显隐状态（update 内决定是否解算沿迹基轴） */
  let guideVisible = false

  /**
   * 扇弧逐帧更新（仅 guideVisible 时调用）：当前俯仰下角点
   * yaw ∈ [−guideMaxYaw, +guideMaxYaw] 采样光轴球面交点 → 足迹中心轨迹弧
   * + 弧端点沿切向刻度短线。复用姿态路径 scratch（update 尾部调用，
   * 主路径本帧已消费完毕，qYaw/qPitch/q/axis/tTmp/dTmp 复用安全）。
   */
  const updateGuide = (satPos: THREE.Vector3) => {
    for (let i = 0; i <= GUIDE_N; i++) {
      const yawDeg = -guideMaxYaw + (2 * guideMaxYaw * i) / GUIDE_N
      qYaw.setFromAxisAngle(along, -yawDeg * DEG2RAD)
      qPitch.setFromAxisAngle(cross, -lastPitchDeg * DEG2RAD)
      q.copy(qPitch).multiply(qYaw)
      axis.copy(up).multiplyScalar(-1).applyQuaternion(q)
      // 掠射降级：收拢星下点（与主路径退化策略一致）
      if (!rayHit(satPos, axis, guidePts[i]))
        guidePts[i].copy(up).multiplyScalar(groundR)
    }
    let gi = 0
    for (let i = 0; i < GUIDE_N; i++) {
      put(guidePos, gi++, guidePts[i])
      put(guidePos, gi++, guidePts[i + 1])
    }
    // 端点刻度：沿弧端切向双向短线
    tTmp.copy(guidePts[1]).sub(guidePts[0]).normalize()
    put(
      guidePos,
      gi++,
      dTmp.copy(guidePts[0]).addScaledVector(tTmp, -GUIDE_TICK_LEN)
    )
    put(
      guidePos,
      gi++,
      dTmp.copy(guidePts[0]).addScaledVector(tTmp, GUIDE_TICK_LEN)
    )
    tTmp
      .copy(guidePts[GUIDE_N])
      .sub(guidePts[GUIDE_N - 1])
      .normalize()
    put(
      guidePos,
      gi++,
      dTmp.copy(guidePts[GUIDE_N]).addScaledVector(tTmp, -GUIDE_TICK_LEN)
    )
    put(
      guidePos,
      gi++,
      dTmp.copy(guidePts[GUIDE_N]).addScaledVector(tTmp, GUIDE_TICK_LEN)
    )
    guidePos.needsUpdate = true
  }

  const facePos = faceGeo.getAttribute('position') as THREE.BufferAttribute
  const edgePos = edgeGeo.getAttribute('position') as THREE.BufferAttribute
  const patchPos = patchGeo.getAttribute('position') as THREE.BufferAttribute
  const glintPos = glintGeo.getAttribute('position') as THREE.BufferAttribute

  /** 顶点写入辅助：绝对坐标（group 挂地球组原点，局部即地固系） */
  const put = (attr: THREE.BufferAttribute, i: number, v: THREE.Vector3) => {
    attr.setXYZ(i, v.x, v.y, v.z)
  }

  /**
   * 球面参数化：P(s,t) = normalize(center + s·he·ex' + t·hn·ey') × R。
   * (±1,±1) 即足迹四角；弧边 / 侧膜 / patch 全部取自本函数 →
   * 各层几何沿球面严格闭合，任意半边长恒贴地表（弦面下沉穿球根除）。
   * 零姿态时 center = 星下点、(ex',ey') = (cross,along) —— 基准 = 轨道系，
   * FOV 长边（垂直半角轴）平行星下点轨迹。
   */
  const surfacePoint = (s: number, t: number, out: THREE.Vector3) =>
    out
      .copy(center)
      .addScaledVector(ex_, s * he)
      .addScaledVector(ey_, t * hn)
      .normalize()
      .multiplyScalar(groundR)

  const update = (
    satPos: THREE.Vector3,
    timeMs: number,
    attitude?: FovAttitude,
    viewDist?: number
  ) => {
    // 地面抬升随视距自适应：远端 GROUND_R(1.002) 浮于界线层 R=1.0 之上防遮挡；
    // 深缩端降至 groundLiftNear(0.9995) 贴瓦片面（界线已 lineFade 全隐，
    // 可见地面 = 贴片 0.999）——插值区间与 lineFade 对齐，随界线淡出平滑过渡。
    // viewDist 缺省（旧调用方）→ 恒远端值，逐位等价改造前。
    if (viewDist !== undefined) {
      const { start, end } = GLOBE_TILES.lineFade
      const t = Math.min(Math.max((viewDist - end) / (start - end), 0), 1)
      groundR = SAT_FOV.groundLiftNear + (GROUND_R - SAT_FOV.groundLiftNear) * t
      // 深缩贴地双护栏（"放大到极限视场消失"根治）：足迹恒钳制在
      // [瓦片面上方 fovTileEps, 相机前方 fovCamClearance]——相机下潜时
      // 足迹随之平滑下沉贴地，极限放大仍位于相机前方可见、不沉入瓦片
      const floorR = GLOBE_TILES.tileRadius + SAT_FOV.fovTileEps
      const camFloorR = viewDist - SAT_FOV.fovCamClearance
      groundR = Math.max(floorR, Math.min(groundR, camFloorR))
    } else {
      groundR = GROUND_R
    }

    // ——— 白天加深模式（瓦片地图为白天影像；用户 2026-08-03 裁决"初始色加深"）———
    // 加色混合青在明亮瓦片上被"洗白"→ 视距跌破触发点交叉淡变到加深色板
    // （初始色 HSL 派生）并切普通混合。触发点 = revealDistance + daylightLeadDistance
    // （用户裁决"触发高度再提高一点"——更高处即开始切换）；淡变带宽 daylightFadeBand。
    // lerpColors 原位重写 uniform 引用的活色对象（零分配）；系数未变跳过刷新
    let dayF = 0
    if (viewDist !== undefined) {
      const triggerDist =
        GLOBE_TILES.revealDistance + SAT_FOV.daylightLeadDistance
      dayF = Math.min(
        Math.max((triggerDist - viewDist) / SAT_FOV.daylightFadeBand, 0),
        1
      )
    }
    if (dayF !== lastDayF) {
      lastDayF = dayF
      live.apex.lerpColors(cyanBase.apex, dayBase.apex, dayF)
      live.edge.lerpColors(cyanBase.edge, dayBase.edge, dayF)
      live.face.lerpColors(cyanBase.face, dayBase.face, dayF)
      live.patch.lerpColors(cyanBase.patch, dayBase.patch, dayF)
      live.scanHot.lerpColors(cyanBase.scanHot, dayBase.scanHot, dayF)
      live.ringHot.lerpColors(cyanBase.ringHot, dayBase.ringHot, dayF)
      live.glint.lerpColors(cyanBase.glint, dayBase.glint, dayF)
      uDaylight.value = dayF
      // 加色混合在亮底增亮即洗白 → 普通混合加深实色（着色器内 uDaylight 提透明度）
      const blending =
        dayF > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending
      faceMat.blending = blending
      edgeMat.blending = blending
      patchMat.blending = blending
      glintMat.blending = blending
      guideMat.blending = blending
      // 扇弧白天略提不透明度（低透加深色在亮底不可读）
      guideMat.opacity = SAT_FOV.guideOpacity + 0.27 * dayF
    }

    const r = satPos.length()
    const R = groundR
    if (r <= R) return // 星体没入球面（理论不发生）→ 本帧跳过

    // uTime 本地化（首帧锚定；reduced-motion 恒 0 → 动效冻结为确定态）
    if (!MOTION) {
      if (t0 < 0) t0 = timeMs
      uTime.value = (timeMs - t0) * 0.001
    }

    // 切向基线：up = 径向；east/north 为地理方向（仅首帧 along 兜底用）
    up.copy(satPos).multiplyScalar(1 / r)
    east.crossVectors(WORLD_Y, up)
    if (east.lengthSq() < 1e-8) east.crossVectors(WORLD_X, up)
    east.normalize()
    north.crossVectors(up, east) // up/east 正交单位 → north 天然单位

    // ——— 姿态解算（spec §6）：双零/缺省走零姿态路径 ———
    const hasAttitude =
      !!attitude && (attitude.yaw !== 0 || attitude.pitch !== 0)
    // 沿迹切向（速度方向）每帧无条件解算：FOV 基准系固连轨道系（cross/along），
    // 不再仅是姿态/扇弧的旋转轴——零姿态足迹长边亦须平行轨迹
    dTmp.copy(satPos).sub(prevPos)
    prevPos.copy(satPos)
    tTmp.copy(dTmp).addScaledVector(up, -dTmp.dot(up)) // 切向分量（去径向）
    if (tTmp.lengthSq() > MIN_ALONG_EPS) {
      along.copy(tTmp).normalize()
      alongValid = true
    } else if (!alongValid) {
      along.copy(north) // 首帧兜底：任意切向即可（各层几何自洽）
      alongValid = true
    }
    // 差分退化（暂停/scrub）：沿用上次有效 along，绝不产出零轴
    cross.crossVectors(up, along).normalize() // 跨迹轴，指向轨迹左侧（右手系）
    if (hasAttitude) {
      lastPitchDeg = attitude!.pitch
      // q = qPitch(cross)·qYaw(along)：先侧摆后俯仰；负号角参使
      // yaw+ → 光轴偏向轨迹右，pitch+ → 偏向飞行前方（spec §6.3/§6.6）
      qYaw.setFromAxisAngle(along, -attitude!.yaw * DEG2RAD)
      qPitch.setFromAxisAngle(cross, -attitude!.pitch * DEG2RAD)
      q.copy(qPitch).multiply(qYaw)
      crossR.copy(cross).applyQuaternion(q)
      alongR.copy(along).applyQuaternion(q)
      axis.copy(up).multiplyScalar(-1).applyQuaternion(q) // 光轴（boresight）
      // 足迹中心 = 光轴与球面解析交；掠射降级收拢星下点（同角点退化策略）
      if (!rayHit(satPos, axis, center)) center.copy(up).multiplyScalar(R)
      // 足迹切向基：旋转后 cross/along 投影至足迹中心切平面
      // （center 模长 = 当前自适应半径 groundR，归一须同除）
      nTmp.copy(center).multiplyScalar(1 / groundR)
      ex_.copy(crossR).addScaledVector(nTmp, -crossR.dot(nTmp)).normalize()
      ey_.copy(alongR).addScaledVector(nTmp, -alongR.dot(nTmp)).normalize()
    } else {
      axis.copy(up).multiplyScalar(-1) // 对地指向（零姿态路径）
      center.copy(up).multiplyScalar(R) // 星下点
      ex_.copy(cross) // 跨迹（轨迹左）——水平半角展开轴
      ey_.copy(along) // 沿迹——垂直半角展开轴，FOV 长边平行轨迹
      lastPitchDeg = 0 // 回中/无姿态：扇弧俯仰基准同步归零
    }

    // 四角射线与球面（R）解析求交：t² + 2(o·d)t + (|o|²−R²) = 0
    // tanH（水平半角）沿跨迹 ex_、tanV（垂直半角）沿沿迹 ey_ 展开
    const cTerm = r * r - R * R
    let maxTrueHalf = 0
    for (let k = 0; k < 4; k++) {
      const [sx, sy] = CORNER_SIGNS[k]
      dir
        .copy(axis)
        .addScaledVector(ex_, tanH * sx)
        .addScaledVector(ey_, tanV * sy)
        .normalize()
      const b = satPos.dot(dir)
      const disc = b * b - cTerm
      const corner = corners[k]
      if (disc >= 0) {
        const t = -b - Math.sqrt(disc)
        if (t > 0) corner.copy(dir).multiplyScalar(t).add(satPos)
        else corner.copy(center)
      } else corner.copy(center) // 掠射无交 → 退化收拢至足迹中心

      maxTrueHalf = Math.max(maxTrueHalf, corner.distanceTo(center))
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

    // 切向半宽：四角放大后足迹切向基投影均值（乘符号归正；掠射退化角贡献 0）
    he = 0
    hn = 0
    for (let k = 0; k < 4; k++) {
      const corner = corners[k]
      const [sx, sy] = CORNER_SIGNS[k]
      corner.sub(center).multiplyScalar(scale) // corner := 切向偏移向量
      he += corner.dot(ex_) * sx
      hn += corner.dot(ey_) * sy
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

    // 侧摆极限扇弧（仅面板开启时；update 尾部调用复用姿态 scratch）
    if (guideVisible) updateGuide(satPos)
  }

  /** 侧摆极限扇弧显隐（面板开关联动；visible=false 零 draw call） */
  const setGuideVisible = (v: boolean) => {
    guideVisible = v
    guideLines.visible = v
  }

  const dispose = () => {
    group.removeFromParent()
    faceGeo.dispose()
    edgeGeo.dispose()
    patchGeo.dispose()
    glintGeo.dispose()
    guideGeo.dispose()
    faceMat.dispose()
    edgeMat.dispose()
    patchMat.dispose()
    glintMat.dispose()
    guideMat.dispose()
  }

  return { group, update, setGuideVisible, dispose }
}
