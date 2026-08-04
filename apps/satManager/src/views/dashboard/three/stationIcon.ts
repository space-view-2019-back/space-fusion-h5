import * as THREE from 'three'

import { CAMERA, STATION } from './constants'

/** 标签画布超采样倍率（与 labelSprite 保持一致） */
const SUPERSAMPLE = 4

/** 标签字体栈：等宽拉丁（遥测读数控感）+ 中文回退苹方/雅黑 */
const LABEL_FONT_FAMILY = `ui-monospace, 'Cascadia Mono', Consolas, 'PingFang SC', 'Microsoft YaHei', monospace`

const { holo, amber, amberHot, ice, steel, deepNavy } = STATION.colors

/**
 * 加色辉光层基准透明度：创建与深缩淡变（applyStationSharedFade）单一真相源。
 * 加色混合下 alpha ≡ 亮度，淡变时按 基准 × 淡变系数 等比压低
 */
const HOLO_GLOW_OPACITY = 0.85
const HOLO_WIRE_OPACITY = 0.28
const CORE_GLOW_OPACITY = 0.8

/** 十六进制数值色 → rgba() 字符串 */
const rgba = (hex: number, alpha: number): string =>
  `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${alpha})`

/**
 * 天线装配体局部比例（局部坐标：+Y 向上，底座底面在 y=0）。
 *
 * DSN 深空天线形制 + 全息感知层：八边形发光阵地 → 基座 → 锥形桅杆 →
 * 俯仰轭架 → 抛物面主碟（y = x²/4f）+ 线框扫描罩 → 四脚馈源架 +
 * 副反射面 → 双陀螺进动环。实体承力（金属）+ 全息感知（青蓝）+ 驱动能量（暖琥珀）分层。
 */
const PEDESTAL_H = 0.05
const COLUMN_H = 0.06
const MAST_H = 0.42
const DISH_R = 0.3
/** 抛物线焦距 f（碟深 = R²/4f = 0.12） */
const FOCUS = 0.1875
/** 碟体顶点相对枢机的抬升（避让轭架） */
const DISH_BASE_Y = 0.05
/** 碟缘装饰环：半径取碟口 95%，高度按母线公式落位 */
const RIM_R = DISH_R * 0.95
const RIM_Y = (RIM_R * RIM_R) / (4 * FOCUS)
/** 四脚馈源架：锚点取碟口 85%，45° 偏移避开轭架轴向 */
const LEG_R = DISH_R * 0.85
const LEG_RIM_Y = (LEG_R * LEG_R) / (4 * FOCUS)
const LEG_TOP_R = 0.02
const LEG_TOP_Y = FOCUS + 0.01
const LEG_LEN = Math.hypot(LEG_R - LEG_TOP_R, LEG_TOP_Y - LEG_RIM_Y)
/** 副反射面：倒置迷你抛物面（口径 / 焦距） */
const SUB_R = 0.075
const SUB_F = 0.05
const SUB_Y = DISH_BASE_Y + FOCUS + 0.012
/** 馈源柱长度（主碟顶点 → 副反射面下方） */
const FEED_LEN = FOCUS - 0.03
/**
 * 碟面中心装配体局部高度（底座底面 y=0 起算）：枢机高度 + 碟顶抬升 + 碟缘高的一半
 * （孔径深度中点 = 碟面视觉中心）。装配体 +Y 经四元数对齐球面法线，
 * 故该轴上点的地球组位置 ≡ 球面半径 + 本值 × STATION.iconSize ——
 * useTransitLink 据此把过境弧站端从地垫抬到碟面（单一几何真相源，DRY）
 */
export const ASSEMBLY_DISH_CENTER_Y =
  PEDESTAL_H + COLUMN_H + MAST_H + DISH_BASE_Y + RIM_Y * -1.5

/** 背锥底缘高度（锥心 DISH_BASE_Y-0.05 减半高 0.05；驱动能量环沿底缘悬浮） */
const BACK_BASE_Y = DISH_BASE_Y - 0.1
/** 背锥驱动能量环：八边形封印环浮于底缘外沿（8 段 torus 与背锥棱面对齐） */
const CORE_RING_R = 0.118
const CORE_RING_TUBE = 0.0055
/** 背锥驱动光晕：锥心背后柔光（加色 sprite，大于锥径使辉光从暗甲背后泛出） */
const CORE_HALO_SIZE = 0.42
const CORE_HALO_Y = BACK_BASE_Y - 0.025

/** 陀螺进动环：桅杆中段高度、双环半径、轴线倾角 */
const GYRO_Y = PEDESTAL_H + COLUMN_H + MAST_H * 0.55
const GYRO_R_A = 0.155
const GYRO_R_B = 0.19
const GYRO_TILT_A = 0.5
const GYRO_TILT_B = 0.35

/** 所有基站共享资源：几何体 + 材质（hook 级创建/释放一次） */
export interface StationShared {
  platform: THREE.CylinderGeometry
  platformTrim: THREE.CylinderGeometry
  column: THREE.CylinderGeometry
  mast: THREE.CylinderGeometry
  yokeArm: THREE.BoxGeometry
  backCone: THREE.ConeGeometry
  dish: THREE.LatheGeometry
  rimTorus: THREE.TorusGeometry
  quadLeg: THREE.CylinderGeometry
  subDish: THREE.LatheGeometry
  feedCyl: THREE.CylinderGeometry
  feedDot: THREE.SphereGeometry
  beacon: THREE.SphereGeometry
  gyroRingA: THREE.TorusGeometry
  gyroRingB: THREE.TorusGeometry
  steelDark: THREE.MeshStandardMaterial
  steelMid: THREE.MeshStandardMaterial
  steelLight: THREE.MeshStandardMaterial
  dishSkin: THREE.MeshStandardMaterial
  holoGlow: THREE.MeshBasicMaterial
  holoWire: THREE.MeshBasicMaterial
  feedCore: THREE.MeshStandardMaterial
  beaconLight: THREE.MeshStandardMaterial
  /** 背锥驱动核：暗甲 + 琥珀自发光（渲染循环驱动全网同相慢拍心跳） */
  backCore: THREE.MeshStandardMaterial
  /** 驱动能量环几何（八边形，与背锥棱面对齐） */
  coreRing: THREE.TorusGeometry
  /** 驱动能量环材质（加色琥珀热色） */
  coreGlow: THREE.MeshBasicMaterial
}

export const createStationShared = (): StationShared => {
  // 主碟母线：13 个采样点，LatheGeometry 绕 Y 轴旋转成碟
  const dishProfile = Array.from({ length: 13 }, (_, i) => {
    const x = (i / 12) * DISH_R
    return new THREE.Vector2(x, (x * x) / (4 * FOCUS))
  })
  // 副反射面母线：倒置浅抛物面（开口朝下对准主碟）
  const subProfile = Array.from({ length: 7 }, (_, i) => {
    const x = (i / 6) * SUB_R
    return new THREE.Vector2(x, -(x * x) / (4 * SUB_F))
  })
  return {
    // 八边形阵地（flatShading 出硬朗棱面）
    platform: new THREE.CylinderGeometry(0.2, 0.22, PEDESTAL_H, 8),
    platformTrim: new THREE.CylinderGeometry(0.215, 0.215, 0.008, 8),
    column: new THREE.CylinderGeometry(0.075, 0.095, COLUMN_H, 8),
    mast: new THREE.CylinderGeometry(0.02, 0.032, MAST_H, 8),
    yokeArm: new THREE.BoxGeometry(0.013, 0.11, 0.026),
    backCone: new THREE.ConeGeometry(0.115, 0.1, 8),
    dish: new THREE.LatheGeometry(dishProfile, 40),
    rimTorus: new THREE.TorusGeometry(RIM_R, 0.005, 8, 48),
    quadLeg: new THREE.CylinderGeometry(0.005, 0.005, LEG_LEN, 6),
    subDish: new THREE.LatheGeometry(subProfile, 24),
    feedCyl: new THREE.CylinderGeometry(0.011, 0.011, FEED_LEN, 10),
    feedDot: new THREE.SphereGeometry(0.015, 12, 10),
    beacon: new THREE.SphereGeometry(0.011, 10, 8),
    // 陀螺进动环：270° 弧段（缺口让进动可视）
    gyroRingA: new THREE.TorusGeometry(GYRO_R_A, 0.0022, 6, 40, Math.PI * 1.5),
    gyroRingB: new THREE.TorusGeometry(GYRO_R_B, 0.0018, 6, 48, Math.PI * 1.5),
    // 驱动能量环：8 段 torus 呈八边形，与背锥棱面天然对齐
    coreRing: new THREE.TorusGeometry(CORE_RING_R, CORE_RING_TUBE, 6, 8),
    // 深钢阵地 / 背锥（flatShading 棱面感）
    // 结构材质恒 transparent: true：深缩淡变（applyStationSharedFade）写 opacity 即用；
    // opacity=1 时混合结果与不透明逐位一致，俯瞰端外观零变化
    steelDark: new THREE.MeshStandardMaterial({
      color: deepNavy,
      metalness: 0.6,
      roughness: 0.55,
      flatShading: true,
      transparent: true,
    }),
    // 中间调金属（基座柱，衔接深浅两级）
    steelMid: new THREE.MeshStandardMaterial({
      color: steel,
      metalness: 0.7,
      roughness: 0.45,
      flatShading: true,
      transparent: true,
    }),
    // 冰蓝亮金属（桅杆 / 馈源脚）
    steelLight: new THREE.MeshStandardMaterial({
      color: ice,
      metalness: 0.78,
      roughness: 0.34,
      transparent: true,
    }),
    // 主碟蒙皮：压暗一档冷钢，为线框扫描罩让出对比
    dishSkin: new THREE.MeshStandardMaterial({
      color: 0xb8d5e8,
      metalness: 0.55,
      roughness: 0.3,
      side: THREE.DoubleSide,
      transparent: true,
    }),
    // 全息辉光（加色混合：阵地缘条 / 碟缘环 / 陀螺环）
    holoGlow: new THREE.MeshBasicMaterial({
      color: holo,
      transparent: true,
      opacity: HOLO_GLOW_OPACITY,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    // 线框扫描罩（主碟网格全息复现，略放大避免 z-fighting）
    holoWire: new THREE.MeshBasicMaterial({
      color: holo,
      wireframe: true,
      transparent: true,
      opacity: HOLO_WIRE_OPACITY,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    // 馈源能量核（顶点自发光，与地面垫能量色同源）
    feedCore: new THREE.MeshStandardMaterial({
      color: amber,
      emissive: amber,
      emissiveIntensity: 1.8,
      transparent: true,
    }),
    // 阵地信标灯（高亮琥珀，航空障碍灯式闪烁）
    beaconLight: new THREE.MeshStandardMaterial({
      color: 0x1c1006,
      emissive: amberHot,
      emissiveIntensity: 1.4,
      transparent: true,
    }),
    // 背锥驱动核：深海军暗甲 + 琥珀自发光（全网共享，渲染循环单点心跳）
    backCore: new THREE.MeshStandardMaterial({
      color: deepNavy,
      emissive: amber,
      emissiveIntensity: 0.55,
      metalness: 0.6,
      roughness: 0.5,
      flatShading: true,
      transparent: true,
    }),
    // 驱动能量环（加色混合：锥座接缝处的亮琥珀封印）
    coreGlow: new THREE.MeshBasicMaterial({
      color: amberHot,
      transparent: true,
      opacity: CORE_GLOW_OPACITY,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  }
}

export const disposeStationShared = (s: StationShared) => {
  s.platform.dispose()
  s.platformTrim.dispose()
  s.column.dispose()
  s.mast.dispose()
  s.yokeArm.dispose()
  s.backCone.dispose()
  s.dish.dispose()
  s.rimTorus.dispose()
  s.quadLeg.dispose()
  s.subDish.dispose()
  s.feedCyl.dispose()
  s.feedDot.dispose()
  s.beacon.dispose()
  s.gyroRingA.dispose()
  s.gyroRingB.dispose()
  s.steelDark.dispose()
  s.steelMid.dispose()
  s.steelLight.dispose()
  s.dishSkin.dispose()
  s.holoGlow.dispose()
  s.holoWire.dispose()
  s.feedCore.dispose()
  s.beaconLight.dispose()
  s.backCore.dispose()
  s.coreRing.dispose()
  s.coreGlow.dispose()
}

/**
 * 深缩淡变统一写入：全网共享材质单点更新（渲染循环逐帧调用，幂等）。
 * opacity ∈ [STATION.fade.minOpacity, 1]：结构材质直接取值；加色辉光层
 * 按 基准透明度 × opacity 等比压低（加色混合下 alpha ≡ 亮度）。
 * 结构材质创建期已恒 transparent: true，此处仅写数值零编译切换。
 */
export const applyStationSharedFade = (
  s: StationShared,
  opacity: number
): void => {
  s.steelDark.opacity = opacity
  s.steelMid.opacity = opacity
  s.steelLight.opacity = opacity
  s.dishSkin.opacity = opacity
  s.feedCore.opacity = opacity
  s.beaconLight.opacity = opacity
  s.backCore.opacity = opacity
  s.holoGlow.opacity = HOLO_GLOW_OPACITY * opacity
  s.holoWire.opacity = HOLO_WIRE_OPACITY * opacity
  s.coreGlow.opacity = CORE_GLOW_OPACITY * opacity
}

/**
 * 3D 立起的深空天线装配体（DSN 形制 + 全息感知层）：
 * 八边形发光阵地 → 基座 → 桅杆 → 俯仰轭架 → 碟体枢机
 * （背锥 + 驱动辉光三件套 + 主碟 + 线框罩 + 缘环 + 四脚馈源架 + 副反射面 + 馈源核）→
 * 双陀螺进动环（270° 弧环反向进动，缺口扫过形成运转感）。
 *
 * 轭架不随碟面俯仰（真实 elevation 轴语义）：枢机在两臂之间绕 X 轴转动。
 * 进动环由调用方在渲染循环驱动 rotation.y；group 对齐球面法线并随机方位。
 * 整体缩放由 STATION.iconSize 控制。
 */
export const createStationAssembly = (
  shared: StationShared,
  glowTexture: THREE.Texture
): {
  group: THREE.Group
  pivot: THREE.Group
  gyroA: THREE.Group
  gyroB: THREE.Group
  coreRing: THREE.Mesh
  coreHalo: THREE.Sprite
} => {
  const group = new THREE.Group()
  const pivotY = PEDESTAL_H + COLUMN_H + MAST_H

  // ① 八边形阵地 + 全息缘条（顶面嵌一圈青蓝辉光轮廓）
  const platform = new THREE.Mesh(shared.platform, shared.steelDark)
  platform.position.y = PEDESTAL_H / 2
  const trim = new THREE.Mesh(shared.platformTrim, shared.holoGlow)
  trim.position.y = PEDESTAL_H - 0.002
  group.add(platform, trim)

  // ② 基座柱 + 锥形桅杆（八边形语言贯穿）
  const column = new THREE.Mesh(shared.column, shared.steelMid)
  column.position.y = PEDESTAL_H + COLUMN_H / 2
  const mast = new THREE.Mesh(shared.mast, shared.steelLight)
  mast.position.y = PEDESTAL_H + COLUMN_H + MAST_H / 2
  group.add(column, mast)

  // ③ 俯仰轭架：两臂沿 X 轴夹住枢机（不随碟面转动）
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(shared.yokeArm, shared.steelMid)
    arm.position.set(side * 0.05, pivotY + 0.015, 0)
    group.add(arm)
  }

  // ④ 阵地信标灯（八边形一角，航空障碍灯式闪烁）
  const beacon = new THREE.Mesh(shared.beacon, shared.beaconLight)
  beacon.position.set(0.15, PEDESTAL_H + 0.013, 0.15)
  group.add(beacon)

  // ⑤ 双陀螺进动环：桅杆中段，倾角各异、反向进动
  const gyroA = new THREE.Group()
  gyroA.position.y = GYRO_Y
  const ringA = new THREE.Mesh(shared.gyroRingA, shared.holoGlow)
  ringA.rotation.x = Math.PI / 2 - GYRO_TILT_A
  gyroA.add(ringA)
  const gyroB = new THREE.Group()
  gyroB.position.y = GYRO_Y
  const ringB = new THREE.Mesh(shared.gyroRingB, shared.holoGlow)
  ringB.rotation.x = Math.PI / 2 + GYRO_TILT_B
  gyroB.add(ringB)
  group.add(gyroA, gyroB)

  // ⑥ 碟体枢机：桅杆顶端，俯仰 + 扫描均作用于此
  const pivot = new THREE.Group()
  pivot.position.y = pivotY

  // 背锥（碟背结构，收束至桅杆顶端）+ 驱动辉光三件套：
  // 暗甲自发光本体 + 锥基八边形封印能量环 + 背后柔光晕（恒面向相机，
  // 被暗锥遮挡成环状泛光——碟背转到背面时的"反应堆"叙事）
  const back = new THREE.Mesh(shared.backCone, shared.backCore)
  back.position.y = DISH_BASE_Y - 0.05
  const coreRing = new THREE.Mesh(shared.coreRing, shared.coreGlow)
  coreRing.rotation.x = Math.PI / 2
  coreRing.position.y = BACK_BASE_Y
  const coreHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: amber,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  )
  coreHalo.position.y = CORE_HALO_Y
  coreHalo.scale.set(CORE_HALO_SIZE, CORE_HALO_SIZE, 1)
  pivot.add(back, coreRing, coreHalo)

  // 主碟 + 线框扫描罩 + 碟缘辉光环
  const dish = new THREE.Mesh(shared.dish, shared.dishSkin)
  dish.position.y = DISH_BASE_Y
  const wire = new THREE.Mesh(shared.dish, shared.holoWire)
  wire.position.y = DISH_BASE_Y
  wire.scale.setScalar(1.015)
  const rim = new THREE.Mesh(shared.rimTorus, shared.holoGlow)
  rim.rotation.x = Math.PI / 2
  rim.position.y = DISH_BASE_Y + RIM_Y
  pivot.add(dish, wire, rim)

  // 馈源柱 + 顶点能量核
  const feedCyl = new THREE.Mesh(shared.feedCyl, shared.steelLight)
  feedCyl.position.y = DISH_BASE_Y + FEED_LEN / 2
  const feedDot = new THREE.Mesh(shared.feedDot, shared.feedCore)
  feedDot.position.y = DISH_BASE_Y + 0.012
  pivot.add(feedCyl, feedDot)

  // 四脚馈源架：45° 均布，碟口锚点 → 副反射面边缘
  const up = new THREE.Vector3(0, 1, 0)
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2
    const start = new THREE.Vector3(
      Math.cos(a) * LEG_R,
      DISH_BASE_Y + LEG_RIM_Y,
      Math.sin(a) * LEG_R
    )
    const end = new THREE.Vector3(
      Math.cos(a) * LEG_TOP_R,
      DISH_BASE_Y + LEG_TOP_Y,
      Math.sin(a) * LEG_TOP_R
    )
    const leg = new THREE.Mesh(shared.quadLeg, shared.steelLight)
    leg.position.copy(start).add(end).multiplyScalar(0.5)
    leg.quaternion.setFromUnitVectors(up, end.sub(start).normalize())
    pivot.add(leg)
  }

  // 副反射面：倒置浅抛物面悬于焦点上方（卡塞格林式馈电）
  const sub = new THREE.Mesh(shared.subDish, shared.dishSkin)
  sub.position.y = SUB_Y
  pivot.add(sub)

  pivot.rotation.x = STATION.assembly.dishTilt
  group.add(pivot)
  return { group, pivot, gyroA, gyroB, coreRing, coreHalo }
}

/**
 * 地面站 HUD 铭牌：四角撑角框 + 信号强度柱 + 站名 + UPLINK 状态行
 * + 底部向下指示角 → CanvasTexture → Sprite。
 *
 * 全息青框线 / 站名冰白 / 状态行青蓝疏排；每站名称独立画布。
 * 铭牌为屏幕恒定尺寸（不随地球缩放）：恒定大小 ≡ 初始相机距离下的
 * 表观大小，基准世界高度由 STATION.labelHeight 统一。
 */
export const createStationLabel = (text: string): THREE.Sprite => {
  const fontSize = STATION.labelFontSize
  const nameFont = `600 ${fontSize}px ${LABEL_FONT_FAMILY}`
  const subText = 'UPLINK ACTIVE'.split('').join(' ')
  const subSize = 8
  const subFont = `500 ${subSize}px ${LABEL_FONT_FAMILY}`
  const padX = 10
  const padY = 7
  const barW = 3
  const barGap = 2
  const barsW = barW * 3 + barGap * 2
  const gap = 7
  const bracket = 8
  const notch = 6

  // 量文字宽度（逻辑像素，实际画布按 SUPERSAMPLE 放大）
  const measureCtx = document.createElement('canvas').getContext('2d')
  let textWidth = fontSize * text.length
  let subWidth = subSize * subText.length * 0.7
  if (measureCtx) {
    measureCtx.font = nameFont
    textWidth = Math.ceil(measureCtx.measureText(text).width)
    measureCtx.font = subFont
    subWidth = Math.ceil(measureCtx.measureText(subText).width)
  }

  const width = padX * 2 + barsW + gap + Math.max(textWidth, subWidth)
  const height = padY * 2 + fontSize + 3 + subSize

  const canvas = document.createElement('canvas')
  canvas.width = width * SUPERSAMPLE
  canvas.height = (height + notch) * SUPERSAMPLE
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.scale(SUPERSAMPLE, SUPERSAMPLE)

    // 底板：低透明度深海军蓝（框线承担轮廓，不用全边框）
    ctx.fillStyle = 'rgba(6, 16, 28, 0.62)'
    ctx.fillRect(1, 1, width - 2, height - 2)

    // 四角撑角（HUD 框线语言，全息青）
    ctx.strokeStyle = rgba(holo, 0.9)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(1, 1 + bracket)
    ctx.lineTo(1, 1)
    ctx.lineTo(1 + bracket, 1)
    ctx.moveTo(width - 1 - bracket, 1)
    ctx.lineTo(width - 1, 1)
    ctx.lineTo(width - 1, 1 + bracket)
    ctx.moveTo(width - 1, height - 1 - bracket)
    ctx.lineTo(width - 1, height - 1)
    ctx.lineTo(width - 1 - bracket, height - 1)
    ctx.moveTo(1 + bracket, height - 1)
    ctx.lineTo(1, height - 1)
    ctx.lineTo(1, height - 1 - bracket)
    ctx.stroke()

    // 信号强度柱（三根递高，底对齐站名基线区）
    const barsX = padX
    const barsBase = padY + fontSize - 2
    const barHeights = [5, 8, 11]
    barHeights.forEach((h, i) => {
      ctx.fillStyle = rgba(holo, 0.55 + i * 0.2)
      ctx.fillRect(barsX + i * (barW + barGap), barsBase - h, barW, h)
    })

    // 站名（等宽字体，冰白填充）
    const textX = padX + barsW + gap
    ctx.font = nameFont
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#eef6fc'
    ctx.fillText(text, textX, padY + fontSize - 2)

    // 状态行（青蓝疏排，字间细空拉开遥测感）
    ctx.font = subFont
    ctx.fillStyle = rgba(holo, 0.85)
    ctx.fillText(subText, textX, height - padY + 2)

    // 底部指示角：指向站点
    ctx.beginPath()
    ctx.moveTo(width / 2 - 5.5, height - 1.5)
    ctx.lineTo(width / 2, height + notch - 1)
    ctx.lineTo(width / 2 + 5.5, height - 1.5)
    ctx.closePath()
    ctx.fillStyle = 'rgba(6, 16, 28, 0.62)'
    ctx.fill()
    ctx.strokeStyle = rgba(holo, 0.9)
    ctx.lineWidth = 1.5
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    // 关闭透视衰减：着色器以 scale *= -mvPosition.z 抵消透视除法，尺寸恒定
    sizeAttenuation: false,
  })
  const sprite = new THREE.Sprite(material)
  // 恒定屏幕尺寸 ≡ 初始相机距离下的表观大小：scale.y = 世界字高 / 初始相机距离
  // （与视口无关的静态值，创建后无需逐帧换算）
  const h = STATION.labelHeight / Math.hypot(...CAMERA.position)
  sprite.scale.set(h * (canvas.width / canvas.height), h, 1)
  return sprite
}

/** 释放铭牌 sprite（纹理 + 材质） */
export const disposeStationLabel = (sprite: THREE.Sprite) => {
  const material = sprite.material as THREE.SpriteMaterial
  material.map?.dispose()
  material.dispose()
}

/**
 * 核心辉光纹理：径向白 → 透明，着色交由 SpriteMaterial.color。
 * 全部基站共享同一纹理。
 */
export const createGlowTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255, 255, 255, 1)')
    g.addColorStop(0.4, 'rgba(255, 255, 255, 0.45)')
    g.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  }
  return new THREE.CanvasTexture(canvas)
}
