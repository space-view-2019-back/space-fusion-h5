/**
 * 线条地球视觉参数单一来源
 * 全部数值提取自参考实现 deepseek_html_20260723_cc1156.html（three@0.163）
 * 实现代码禁止出现裸魔法数字，统一引用本文件
 */

/** WGS84 椭球半长轴（米），CZML ECEF 坐标归一化除数 */
export const EARTH_RADIUS_METERS = 6378137

/** 深空背景色 */
export const BACKGROUND = 0x0a0e17

/**
 * 深空星场（"全息深空阵列"设计语言的天空层）
 * 性能契约：静态 BufferGeometry 单次生成；运行时仅写 1 个 uTime uniform，
 * 闪烁/辉光全部在着色器内完成——循环内零对象分配、零 CPU 逐星计算。
 * 反模板味：物理星色（黑体色温采样，非纯白点阵）+ 银盘高斯密度带 +
 * 亮星衍射十字芒；冷暖双温度呼应 STATION 色板（amber 能量层 / holo 感知层）
 */
export const STARFIELD = {
  /**
   * 三层星点（远/中/近 = 暗密/过渡/亮疏），各层单 draw call。
   * 半径均 < CAMERA.far(100)；相机轨道距 3.5，星壳半径 ≥40 → 视距变化 ≤9%，
   * 故点尺寸用纯屏幕空间 px（不做深度衰减，省去逐星除法）
   */
  layers: [
    {
      count: 3000,
      radiusMin: 55,
      radiusMax: 72,
      /** 点尺寸（CSS px，着色器内乘 devicePixelRatio；按 DPR=1 大屏可视距标定） */
      sizeMin: 1.0,
      sizeMax: 2.0,
      /** 基础亮度区间（远星整体压暗，退至背景层级） */
      alphaMin: 0.35,
      alphaMax: 0.78,
      /** 闪烁振幅（亮度正弦调制深度，克制 ≤0.4） */
      twinkleAmp: 0.16,
      /** 衍射十字芒强度（远星 = 0） */
      spike: 0,
    },
    {
      count: 1100,
      radiusMin: 45,
      radiusMax: 60,
      sizeMin: 1.8,
      sizeMax: 3.2,
      alphaMin: 0.5,
      alphaMax: 0.92,
      twinkleAmp: 0.26,
      spike: 0,
    },
    {
      count: 300,
      radiusMin: 40,
      radiusMax: 52,
      sizeMin: 3.0,
      sizeMax: 5.5,
      alphaMin: 0.75,
      alphaMax: 1,
      twinkleAmp: 0.36,
      /** 亮星十字芒（仅本层，约 300 星的片元开销可忽略） */
      spike: 0.45,
    },
  ],
  /** 闪烁角速度区间（rad/s，慢闪避免频闪感；各星相位随机） */
  twinkleSpeedMin: 0.4,
  twinkleSpeedMax: 1.6,
  /** 星场整体漂移角速度（rad/s，约 26 分钟/周——肉眼不可察的"活"感） */
  driftSpeed: 0.004,
  /**
   * 银盘密度带：bandRatio 比例的星沿倾斜大圆高斯聚集，
   * σ 为带半宽（rad），法向取非轴对齐方向使银盘斜贯画面
   */
  band: { ratio: 0.45, sigma: 0.16, normal: [0.35, 0.82, 0.45] as const },
  /**
   * 物理星色（按恒星光谱视觉权重采样，低饱和）：
   * 中性白 = A/F 主序主流；蓝白 = O/B 高温；暖白/橙 = G/K（呼应 amber）；
   * 冰蓝 = 少量点缀（呼应 holo）
   */
  starColors: [
    { color: 0xf6f8ff, weight: 46 },
    { color: 0xcdd9ff, weight: 20 },
    { color: 0xfff4e0, weight: 18 },
    { color: 0xffe0bd, weight: 8 },
    { color: 0xd9f4ff, weight: 8 },
  ],
} as const

/** 底衬球体（不透明：遮挡背面界线与轨道，避免透视正反面） */
export const BASE_SPHERE = {
  radius: 0.995,
  segments: 64,
  color: 0x0d1b2a,
  roughness: 0.7,
  metalness: 0.2,
  opacity: 1,
  emissive: 0x050a12,
}

/** 世界国家边界线 */
export const WORLD_LINES = { color: 0x44aaff, opacity: 0.6 }

/** 中国省级边界线 */
export const CHINA_LINES = { color: 0xffcc66, opacity: 0.2 }

/** 内层大气辉光（Fresnel rim pow4） */
export const ATMOS_INNER = {
  radius: 1.015,
  color: 0x88ccff,
  power: 4,
  intensity: 0.6,
}

/** 外层大气辉光（Fresnel rim pow6） */
export const ATMOS_OUTER = {
  radius: 1.05,
  color: 0x66aaff,
  power: 6,
  intensity: 0.25,
}

/** 环境光 */
export const AMBIENT = { color: 0x404060, intensity: 1.5 }

/**
 * 双向平行光——挂载到相机下，光照方向在视图空间恒定，
 * 球面明暗不随拖拽（相机公转）移动
 */
export const DIR_LIGHTS: Array<{
  color: number
  intensity: number
  position: readonly [number, number, number]
}> = [
  { color: 0xffffff, intensity: 0.8, position: [1, 1, 1] },
  { color: 0x446688, intensity: 0.5, position: [-1, -0.5, -1] },
]

/**
 * 相机：距离 3.5 不变，沿 Y 轴抬升 35°（中国几何中心约 35°N），
 * 与 EARTH_ROTATION_Y(-195°) 配合使盘面中心落于 (105°E, 35°N)，
 * 中国完整居中；位置分量 = [0, 3.5·sin35°, 3.5·cos35°]
 */
export const CAMERA = {
  fov: 45,
  near: 0.1,
  far: 100,
  position: [0, 2.0075, 2.867] as const,
}

/** 轨道控制器 */
export const CONTROLS = {
  dampingFactor: 0.05,
  enablePan: false,
  autoRotate: false,
}

/**
 * 地球组 Y 轴旋转角：使 105°E（中国居中）正对相机
 * 推导：经度取反映射（lon = -lng）+ 相机位于 +z 轴，
 * 盘面中心经度满足 L = -90° - θ，故 θ = -(90° + 105°) = -195°
 */
export const EARTH_ROTATION_Y = (-195 * Math.PI) / 180

/**
 * 地面站阵列视觉（"全息深空阵列"设计语言）
 * 三色分工：青蓝全息 = 感知层（扫描/线框/陀螺环）、
 * 暖琥珀 = 能量层（馈源/数据流/ping）、冰蓝金属 = 承力结构，
 * 冷暖双温度避免"暗黑+单霓虹"的单薄感
 */
export const STATION = {
  /** 站点图标世界尺寸（正方形 sprite 边长，单位球尺度；小于 SAT_MARKER.iconSize 体现层级） */
  iconSize: 0.1,
  /** 铭牌世界字高（单位球尺度） */
  labelHeight: 0.075,
  /** 铭牌径向偏移系数（乘站点位置向量，避让 3D 天线顶部） */
  labelOffset: 1.23,
  /** 铭牌芯片字号（px，canvas 逻辑像素，×4 超采样） */
  labelFontSize: 26,
  /** 地面垫：1700000 米归一化到单位球（着色器 quad 半径，沿用原扩散圆覆盖范围） */
  padRadiusNorm: 1700000 / 10378137,
  /** 基环半径（占地垫 quad 的比例 0..1） */
  baseRingRadius: 0.3,
  /** Ping 扩散周期（毫秒） */
  pingDuration: 3600,
  /** 光波（ping）最大扩散半径：占地面垫 quad 比例 0..1（1 = 扩至垫缘；缩小则光波在地垫内部收束） */
  pingRadius: 0.5,
  /** 光波（ping）环带半宽：占地面垫 quad 比例（越小越细锐；第二道 ping 取 0.78× 本值） */
  pingWidth: 0.01,
  /**
   * 光波（ping）强度倍率：1 = 基准，<1 减淡。
   * ⚠ 权重同样经 min(…, 1.0) 封顶：≈3 即全周期饱和，继续加大
   * 仅延长"满亮"时段，不增亮——整体亮暗请调 pad.opacity
   */
  pingIntensity: 3,
  /** 第二道 ping 环带半宽比（相对 pingWidth） */
  pingSecondWidth: 0.78,
  /** 第二道 ping 亮度比（相对主 ping） */
  pingSecondAlpha: 0.55,
  /** 上行光束：长度与底/顶半径（单位球尺度，底粗顶细） */
  beam: { height: 0.28, radiusBottom: 0.003, radiusTop: 0.0008 },
  /**
   * 地面垫片元着色器（padFragmentShader）图层亮度/透明度与动效速度。
   *
   * ⚠ 调参语义（必读）：各 *Alpha 是"图层相对权重"而非独立透明度——
   * 着色器内所有图层权重之和经 min(…, 1.0) 饱和封顶，单层调至 1 后
   * 再加大毫无增亮效果（仅改变青/琥珀混色比例）；
   * **整体亮暗只调 opacity**（最终 alpha × 本值，加色混合下 alpha ≡ 亮度）。
   *
   * 形状常数（锐化指数 48/36、对称周期 4.0、段环占空 0.72 等）属工程定值，
   * 留在着色器内注释，不收编
   */
  pad: {
    /** 整体透明度封顶（最终 alpha × 本值；加色混合下 alpha ≡ 亮度）——明暗总闸 */
    opacity: 0.7,
    /** 基环亮度 / 环带半宽 */
    baseAlpha: 1,
    baseWidth: 0.013,
    /** 八向轮辐亮度 */
    spokeAlpha: 0.8,
    /** 内微环亮度 / 环带半宽 */
    innerAlpha: 0.55,
    innerWidth: 0.009,
    /** 刻度亮度 / 环带半宽 */
    tickAlpha: 0.55,
    tickWidth: 0.05,
    /** 中心点亮度 / 半径 */
    coreAlpha: 1,
    coreRadius: 0.06,
    /** 链路锁定增亮增量（锁定时亮度 ×(1 + 本值)） */
    linkedBoost: 0.15,
    /** 扫描段环：旋转速度（rad/s）/ 亮度 / 环带半宽 */
    scanSpeed: 0.9,
    scanAlpha: 0.65,
    scanWidth: 0.013,
    /** 雷达扫掠：速度（rad/s）/ 拖尾亮度 */
    sweepSpeed: 1.15,
    sweepAlpha: 0.22,
  },
  /** 核心呼吸辉光世界尺寸 */
  coreSize: 0.1,
  /** 3D 天线装配体（立起的抛物面天线，替代平面贴片 sprite） */
  assembly: {
    /** 碟面俯仰（rad，约 26° 微倾指向天际，避免齐刷刷朝天） */
    dishTilt: 0.45,
    /** 慢速扫描摆幅（rad，绕自身方位正弦摆动，模拟跟踪目标） */
    slewAmplitude: 0.55,
    /** 慢速扫描角速度（rad/s） */
    slewSpeed: 0.35,
    /** 过境链路瞄准平滑系数（每帧偏航 lerp 比例，越小越沉稳） */
    aimLerp: 0.08,
  },
  /** 配色（十六进制数值色，供 THREE.Color / canvas 派生） */
  colors: {
    /** 全息色：感知层 — 陀螺环 / 线框 / 雷达扫掠 / HUD 框线 */
    holo: 0x5ee7ff,
    /** 能量色：基环 / 状态菱形 / 碟面反光 */
    amber: 0xffb65c,
    /** 能量高亮：信号弧 / ping / 光束 */
    amberHot: 0xffd9a0,
    /** 结构色：设施金属高光 */
    ice: 0xcfe6f5,
    /** 结构中间调：桅杆基座 / 轭架等次级金属件 */
    steel: 0x4a6a88,
    /** 结构暗色：碟面内腔 */
    deepNavy: 0x0d1f33,
  },
} as const

/**
 * 卫星默认轨道高度（km）：satelliteGroup 的 orbitHeight 为空或 <1 时兜底
 * （后端配置未返回前的基线值，取典型 LEO 轨道高度）
 */
export const SAT_DEFAULT_ORBIT_HEIGHT_KM = 470

/**
 * 卫星高度视觉放大系数：显示半径 = 地球半径 + 配置高度 × 本系数。
 * 470km 仅为地球半径 7.4%，真值渲染会贴死球面（大气辉光外层已达 1.05）；
 * ×3 后 LEO 显示轨道半径 ≈1.22，明显悬浮于辉光层之外。
 * 仅作用于显示层，不改变配置高度的 km 语义（后端返回真实高度同样适用）。
 */
export const SAT_ALTITUDE_SCALE = 1

/** 卫星轨道与点位颜色（原 handleCzml 将 path 颜色改为 rgba(137,198,215,240)） */
export const SAT_ORBIT_COLOR = 0x89c6d7
// 旧 Cesium path alpha 为 240/255≈0.94；按视觉要求将轨道线减淡约 60%，
// 使轨道线退到次要层级、卫星点/名称标签更突出（仅作用于轨道线，不影响点与标签）
export const SAT_ORBIT_OPACITY = 0.2

/** 卫星标记：美观图标点 + 中文名称标签 */
export const SAT_MARKER = {
  /** 卫星图标世界尺寸（正方形 sprite 边长，单位球尺度） */
  iconSize: 0.07,
  /** 名称标签字号（px，中文规范 16px） */
  labelFontSize: 12,
  /** 标签径向偏移系数（乘卫星位置向量，避让图标本体） */
  labelOffset: 1.05,
}

/**
 * 卫星视场（FOV）可视化（appStore.satelliteGroup → fovConfig 驱动）
 * RECTANGULAR = 矩形四棱锥、CIRCLE 降级为等半角方锥。
 *
 * 保真与可读性的权衡：真实半视场角极小（如垂直 1.165° / 水平 0.25°），
 * 全球尺度下足迹仅亚像素，故足迹尺寸 ×exaggeration 放大渲染，
 * 但**严格保持垂直/水平半角比例**（形状保真：推扫式窄缝 vs 方形一目了然）；
 * 放大仅作用于足迹平面径向，棱锥顶点恒锚定卫星本体；
 * 足迹半边长双向钳制 [minFootprintHalf, maxFootprintHalf]：
 * 下限保亚像素真足迹可读，上限抑宽视场配置（如垂直半角 20°）过度放大成
 * 半球形足迹（宽弦面必陷球面、视觉失真），钳制后球面细分面恒贴地表。
 * 配色取 holo 青感知层（呼应 STATION 双色温叙事：感知=青 / 能量=琥珀）。
 * 四层 shader 驱动活性结构（扫描光带 / 能量虚流 / 雷达 ping 环 / 角点星芒）
 * 拒绝"静态透明锥"模板味；全部动效共享单一 uTime uniform，
 * uPhase 逐星随机错拍，reduced-motion 下冻结。
 */
export const SAT_FOV = {
  /** 足迹球面抬升系数（×地球半径，微浮于界线层之上避免 z-fighting） */
  groundLift: 1.002,
  /** 足迹视觉放大系数（足迹径向尺寸 ×本值，保持纵横比）；
   *  按中等视场（≈1° 半角）大屏可读性定标，宽视场溢出由 maxFootprintHalf 钳制接管 */
  exaggeration: 30,
  /** 足迹最小可视半边长（世界单位；放大后仍小于此值时等比补足，保比例） */
  minFootprintHalf: 0.014,
  /** 足迹最大可视半边长（世界单位；放大后超出此值时等比压缩，保比例）≈5.7° 中心角 */
  maxFootprintHalf: 0.08,
  /** 半视场角钳制上限（度）：防 tan 在极端配置下发散 */
  maxHalfAngleDeg: 60,
  /**
   * 默认视场配置：satelliteGroup 未返回 fovConfig 的卫星统一兜底。
   * 取后端基线样例值（推扫式窄缝：垂直 1.165° / 水平 0.25°）；
   * 显式配置非法（半角≤0/未知 sensorType）不回退本值，仍按"无视场"降级。
   */
  defaultConfig: {
    sensorType: 'RECTANGULAR',
    maxYawAngle: 0,
    verticalHalfAngle: 0,
    horizontalHalfAngle: 0,
  },
  /** 侧膜：顶点亮端透明度 / 足迹暗端透明度（渐变两端） */
  faceApex: 0.34,
  faceBase: 0.05,
  /** 扫描光带：顶点→足迹循环扫掠单程周期（毫秒，非整秒避免机械同步） */
  scanPeriod: 2600,
  /** 扫描光带半宽（占 vT 全量程 0..1 比例） */
  scanWidth: 0.07,
  /** 扫描光带亮度提升（白热偏移） */
  scanBoost: 1.5,
  /** 脊线能量虚流：沿脊线虚流周期数 / 流速（脊线长/秒，顶点→足迹下行） */
  dashFreq: 2.6,
  dashSpeed: 0.8,
  /** 脊线基础透明度（虚流间隙的稳态底色） */
  edgeBase: 0.22,
  /** 虚流亮度振幅（能量虚头峰值） */
  edgeDashAmp: 0.6,
  /** 足迹边线：基础透明度 + 慢呼吸（Hz / 振幅） */
  rimBase: 0.5,
  rimBreathFreq: 0.45,
  rimBreathAmp: 0.18,
  /** 足迹矩形雷达 ping 环：扩散周期毫秒 / 环半宽（占 m 0..1）/ 基础填充 / 环亮提升 */
  pingPeriod: 3200,
  pingRingWidth: 0.09,
  pingBase: 0.06,
  pingBoost: 0.85,
  /** 角点星芒尺寸（屏幕 px，× devicePixelRatio） */
  glintSize: 5,
  colors: {
    /** 棱锥顶点（白热青：感知源最亮端，向足迹渐隐） */
    apex: 0xbffbff,
    /** 脊线与足迹边线 = STATION.colors.holo（感知层主色） */
    edge: 0x5ee7ff,
    /** 侧面基色（向顶点色渐变出体积感） */
    face: 0x2fc9e8,
    /** 地面足迹填充色 */
    patch: 0x5ee7ff,
    /** 扫描光带白热色 */
    scanHot: 0xeaffff,
    /** ping 环前沿白热色 */
    ringHot: 0xcffcff,
    /** 角点星芒色 */
    glint: 0x9ff5ff,
  },
} as const

/**
 * 过境信号链路（卫星↔地面站交互特效，风格 2 反 AI 味设计）
 * 双色握手叙事：站端琥珀（能量）× 星端 holo 青（感知），沿用 STATION 色板；
 * 弧线 + 虚线载流 + 离散数据包 + 天线追星四层结构，拒绝"一条发光直线"模板味
 */
export const TRANSIT_LINK = {
  /** 弧线贝塞尔采样点数（顶点数 = arcSegments + 1） */
  arcSegments: 64,
  /** 控制点抬升基础量（球半径倍数，贴球端起拱） */
  arcLiftBase: 0.12,
  /** 控制点抬升随角距（rad）增量（远距过境弧更高） */
  arcLiftPerAngle: 0.35,
  /** 弧线峰值透明度（克制原则：≤0.5） */
  arcOpacity: 0.42,
  /** 每链数据包数（克制原则：≤2） */
  packetCount: 2,
  /** 单包 星→站 全程毫秒 */
  packetDuration: 2600,
  /** 包 sprite 世界尺寸 */
  packetSize: 0.045,
  /** 链路显现动画时长（毫秒；减少动态偏好下瞬时） */
  revealMs: 900,
  /** 链路淡出时长（毫秒） */
  fadeMs: 500,
  /** 过境卫星辉光世界尺寸（≈2.3× SAT_MARKER.iconSize） */
  haloSize: 0.16,
  /**
   * Ribbon 弧线视觉参数（T23-T27）：1px 曲线 → GPU 宽度能量 ribbon。
   * 尺寸锚：SAT_MARKER.iconSize ≈0.07（haloSize ÷ 2.3 反推），地球半径 = 1。
   */
  ribbon: {
    /** 总宽度（世界单位）≈0.43× 卫星图标(0.07)：光束感，不吞端点 */
    width: 0.03,
    /** 芯 SDF 衰减 exp(−side²·k)：可见芯 |side|<0.32 ≈ 34% 带宽 */
    coreFalloff: 22,
    /** 晕 SDF 衰减：带缘残留 exp(−3.2)≈0.04 → 软截止免硬边 */
    haloFalloff: 3.2,
    /** 晕/芯强度比（中心线稳态 α ≈ 0.42×(1+此值)×dash 峰 ≈ 0.51） */
    haloRatio: 0.35,
    /** 端部锥形范围（占弧长，两端各） */
    taperRange: 0.12,
    /** 端部最小宽度比例（端点 ≈ 发丝触垫/触标） */
    taperMin: 0.12,
    /** 虚线载流 站→星（收编 T21 片元硬编码 42/1.4/0.65/0.35） */
    dashFreq: 42,
    dashSpeed: 1.4,
    dashBase: 0.65,
    dashAmp: 0.35,
    /** 高斯脉冲 星→站（下行遥测）：1900ms 与数据包 2600ms 错拍（比 .73 非整数） */
    pulseCount: 2,
    pulseDuration: 1900,
    /** 脉冲高斯 σ（占弧长）：单脉冲占 ~18% 弧 */
    pulseWidth: 0.09,
    /** 脉冲强度振幅（瞬时中心线峰 ≈0.58，仅峰点、横向速衰） */
    pulseAmp: 0.45,
    /** 脉冲白热偏移比（mix→白） */
    pulseHeat: 0.25,
    /** 端部衰减范围（收编 T21 硬编码 0.08） */
    endFadeRange: 0.08,
    /** 揭示彗星：以 revealMs 900 揭示速度定标——拖尾 10% 弧、宽膨 ×1.9、增亮 +1.5 */
    cometTrail: 0.1,
    cometWidthBoost: 0.9,
    cometBoost: 1.5,
  },
  colors: {
    /** 站端（能量握手端）= STATION.colors.amberHot */
    stationEnd: 0xffd9a0,
    /** 星端（感知端）= STATION.colors.holo */
    satelliteEnd: 0x5ee7ff,
    /** 数据包心（白热偏移） */
    packet: 0xffe6bb,
    /** 过境卫星辉光 = STATION.colors.amber */
    halo: 0xffb65c,
  },
} as const

/** 深圳闪烁点（原 addBlinkingPoint 位置与颜色） */
export const BLINK_POINT = {
  lng: 113.934969,
  lat: 22.528265,
  color: '#6dffe9',
}

/** 地理数据文件（相对 import.meta.env.BASE_URL，即 vite base '/sf-sat/'） */
export const WORLD_DATA_URL = 'countries-110m.json'
export const CHINA_DATA_URL = 'china-provinces.json'
