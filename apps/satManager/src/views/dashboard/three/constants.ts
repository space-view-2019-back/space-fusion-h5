/**
 * 线条地球视觉参数单一来源
 * 全部数值提取自参考实现 deepseek_html_20260723_cc1156.html（three@0.163）
 * 实现代码禁止出现裸魔法数字，统一引用本文件
 */
import type { SatFovConfig } from '@common/api/sat-basic/types/UserModelTypes'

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
  /** 近裁面上限（= 俯瞰默认值；动态 near 的远端钳制，d≥2 时逐位不变） */
  near: 0.1,
  far: 100,
  position: [0, 2.0075, 2.867] as const,
  /**
   * 动态近裁面系数：loop 内 near = clamp((视距−1)×nearRatio, nearFloor, near)。
   * 贴脸时相机海拔 h = 视距−1，near 必须 < h 否则近裁面切入球面（贴脸黑屏）；
   * 俯瞰端钳回 near(0.1) 保证既有视觉逐位不变。视距 <1.0 深缩段公式退化为
   * nearFloor 钳制——可见地面为 0.999 瓦片面，地板距表面 3e-5 ≥ 3×nearFloor，
   * 仍不切地（详见 CONTROLS.minDistance 注）
   */
  nearRatio: 0.1,
  /** 动态近裁面下限（far/near ≤ 1e7，24 位深度缓冲精度可用） */
  nearFloor: 1e-5,
}

/** 轨道控制器 */
export const CONTROLS = {
  dampingFactor: 0.02,
  /**
   * 拖拽惯性恢复完成视距（世界单位，用户调参通道）。
   * 惯性按视距截断（2026-07-31 裁决"瓦片层显现 ≤1.8 起松手即停"，
   * 2026-08-03 需求复确认"放大后的地图取消惯性、缩回一定高度恢复"）：
   * 近距地图模式（视距 ≤ GLOBE_TILES.revealDistance）dampingFactor ↑1——
   * 拖拽 1:1 跟手、松手零滑行即停；缩小越过 revealDistance 后线性插值回
   * 本.dampingFactor 的远距长滑行，达本值完全恢复。
   * 为何连续插值而非硬切 enableDamping：OrbitControls 内部 sphericalDelta
   * 为闭包私有量、无公开清零接口，松手滑行途中硬切会把残量旋转角一帧全量
   * 倾倒（可见跳变）；插值使残量在跨阈前随阻尼逐帧平滑收敛——同源根治晃动
   */
  inertiaRestoreDistance: 2.6,
  enablePan: false,
  autoRotate: false,
  /** 基准旋转速度（视距 = 基准视距时的拖拽灵敏度，OrbitControls 默认值） */
  rotateSpeed: 1,
  /**
   * 最小视距（相机到原点距离下限）= 0.99903 ≈ 瓦片表面上空 191m，
   * 即物理最大放大（数据 + 近裁面双边界，2026-08-03 用户裁决"放到最大"；
   * 2026-08-05 因贴脸极限现空白再抬 1 滚轮刻度——海拔对数步进单格因子
   * e^(100×zoomWheelStep)≈1.49：128m→191m，见 zoomWheelStep 注）。
   * ⚠ 海拔零点 = GLOBE_TILES.tileRadius(0.999) 贴片表面，而非 R=1.0：
   * 可见地面由 0.999 瓦片承载（底衬球 0.995 / 界线 1.0 / 站垫 1.0 各居其层）。
   * 旧地板 1.0002/1.00002 按 R=1.0 锚定，实际悬在瓦片上空 6.5km（SSD 仅细分
   * 至约 z14）——"放大被卡住"的根因。
   * 物理边界：① 数据界——高德源封顶 z20（地面分辨率 ≈0.12m/px），191m 处
   * 需求不超数据上限；② 近裁面界——CAMERA.nearFloor=1e-5（≈64m），贴脸动态
   * near 钳至 nearFloor，near ≥ 相机至瓦片面距离即近裁面切地黑屏，
   * 191m = 3× 余量。
   * 贴脸近裁面由 CAMERA 动态 near 配套兜底（无动态 near 时 near=0.1=637km
   * 会近裁球面黑屏）；街道内容由 GLOBE_TILES 瓦片层承载，与俯瞰线框经 lineFade 交接。
   * 深于此后唯一路径 = DIVE 街景潜航（2026-07-31 裁决禁用）——无新裁决不得重启。
   * 联动改动（改本值必查）：onWheel 海拔零点同为 tileRadius（否则滚轮推不进
   * R=1.0 以下）；globeTiles projectedPx dist 钳制 1e-5（否则贴脸正下方 z19
   * 投影被低估永不细分至 z20）；loop gripRatio 同以 tileRadius 为锚（否则
   * 深缩段拖拽灵敏度退化为常数下限，见 minRotateSpeedRatio 注）
   */
  minDistance: 0.99903,
  /**
   * 近距拖拽灵敏度衰减下限（rotateSpeed 倍率钳制，仅防浮点退化的安全地板）。
   * 贴地式衰减：灵敏度 ∝ (视距−tileRadius)/(基准视距−tileRadius)（高德地图
   * 跟手范式：1px 拖拽对应地面位移 ∝ 当前海拔）。锚点必须是贴片表面
   * tileRadius(0.999) 而非 R=1.0：深缩地板 0.99903 已低于 1.0，旧锚点使
   * 深缩段（视距<1.0，海拔 6.4km→128m 全段）比值 ≤0 恒钳到本下限——
   * 灵敏度与海拔脱钩、跨 R=1.0 突变（与 minDistance 联动的第 4 处）。
   * OrbitControls 旋转角/像素与视距无关，贴脸后同等旋转角对应的地面位移
   * 急剧放大：标定 贴脸海拔1.3km 时 1px ≈ 地面 0.7m，而旧下限 0.02 使
   * 1px = 740m（快 ~760×）→ 用户反馈"拖拽晃得非常厉害"。取消实质下限后
   * 贴脸全屏拖拽 ≈ 平移 400m（10px ≈ 4m），缩放越深拖拽越细（同缩放模型），
   * 阻尼滑行幅度随输入速度同比缩小——晃动同源根治
   */
  minRotateSpeedRatio: 1e-5,
  /** 最远视距（缩小上限：地球保持在画面内不过小；星场半径 ≥40 不受影响） */
  maxDistance: 8,
  /**
   * 滚轮缩放接管（地图式平缓缩放，"暴缩暴放"根治）：
   * OrbitControls 原生滚轮缩放按**事件个数**定步长（固定比例/事件，与 deltaY
   * 大小无关）——滚轮自由旋/触控板惯性一次甩出几十个小事件 → (1/0.95)^n
   * 指数叠加进单帧 = 轻轻一动产能几十倍缩放（用户反馈"跟切屏了一样"）；
   * 且按视距比例步进使贴脸单格 ≈ 1000km 海拔跳变。
   * 接管后（enableZoom=false）：在**海拔**对数空间步进——海拔零点 =
   * GLOBE_TILES.tileRadius 贴片表面（可见地面 R=0.999；旧零点 R=1.0 在
   * 视距 <1.0 时公式退化，滚轮推不到深缩地板）——目标海拔 =
   * 当前海拔 × exp(deltaY × zoomWheelStep)：单步绝对量随当前海拔缩放
   * （越贴近地面步长越细：贴脸地板 191m 单格外出 ≈ 285m 微调、向内钳止于地板；
   * 远端步长同比放大保缩小效率，任意海拔单格 ≈ 海拔 ×1.49），目标半径 =
   * tileRadius + 海拔 后钳制在
   * [minDistance, maxDistance]，loop 内 zoomSmoothing 逐帧滑行逼近——
   * deltaY 成比例（甩 1 下与甩 30 下结果天壤之别），任何输入设备都整形为平缓滑行
   */
  zoomWheelStep: 0.004,
  /**
   * 缩放目标每帧逼近比例（60Hz 基准下的等效值；loop 内按
   * 1−(1−本值)^(60·dt) 折算为时间归一化衰减——任意刷新率滑动手感与 60Hz
   * 一致。旧实现按字面帧比例衰减：144Hz τ≈0.06s 发冲、30Hz τ≈0.28s 发粘，
   * 手感随显示器漂移。指数滑行：差距大时快、临近收敛减速，天然平滑无跳变）
   */
  zoomSmoothing: 0.12,
  /**
   * 缩放滑行收敛阈值（绝对 epsilon，世界单位；1e-6 ≈ 海拔 6m）。
   * 必须绝对值而非半径相对：深缩单步差距（191m↔285m ≈1.5e-5）小于任何
   * 半径相对阈值（旧 1e-4×target≈640m）——否则滑行首帧即判"已到位"，
   * 深退缩化为瞬时跳变，"快到极限不丝滑"的根因。1e-6 在任何海拔都远低
   * 于 float32 视觉分辨率；满程滑行（gap≈7）约 2s 收敛入阈，尾段运动
   * 视觉不可察（零分配，仅多一帧算术）
   */
  zoomSettleEpsilon: 1e-6,
  /**
   * 定位飞行转向速率（指数衰减率 λ，单位 1/s）：每帧转角 = 剩余角 ×
   * (1 − exp(−dt·λ))——帧率无关、ease-out 手感（起步快、临近收敛减速）。
   * λ=6 时 95% 转角约 0.5s 完成。复用缩放滑行范式（指数逼近 + 绝对收敛阈）
   */
  flyTurnRate: 6,
  /** 定位飞行收敛阈值（剩余夹角 rad；5e-4 ≈ 0.03°，视觉不可察即判到位） */
  flySettleAngle: 5e-4,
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
  /**
   * 深缩淡变（"放大后地面站挡住地图"根治，2026-08-04 用户反馈）：
   * 视距 ≤ start 起五层复合体整体线性减淡，end 处降至 minOpacity 保持
   * （> start 的俯瞰端逐位不变）。start 与 GLOBE_TILES.revealDistance(1.8)
   * 同值联动——街道瓦片显现即站点退隐，为街道图让出视觉通道；
   * 两常量分属 STATION / GLOBE_TILES 块（模块定义顺序所限不跨块引用，调参须同步）
   */
  fade: { start: 1.8, end: 1.3, minOpacity: 0.05 },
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
  /**
   * 定位聚焦环保持时长（ms）：⌖ 定位设置聚焦后到时自动清除
   * （定位是瞬态"找到这颗星"意图）。重复定位重启计时；到期时聚焦
   * 已变更（期间 3D 点击重聚焦）则不擦除。3D 手动聚焦不受本值影响——
   * FOV 姿态面板依赖持久聚焦持续操作
   */
  focusHoldMs: 3000,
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
  /** 足迹球面抬升远端值（×地球半径，微浮于界线层 R=1.0 之上避免遮挡冲突）；
   *  近端由 groundLiftNear 接管（视距联动 lineFade，见 satFov.update 注） */
  groundLift: 1.002,
  /** 足迹贴地球面半径近端值：可见地面 = 瓦片贴片 0.999（深缩时界线已全隐），
   *  足迹 depthWrite=false 须保持在贴片之上过深度测试，取 0.9995 双向留余量。
   *  ⚠ 本值高于相机最小视距 minDistance(0.99903)——极限放大时相机下潜至
   *  足迹壳层下方，仅靠本值足迹会藏到相机背后消失，由下方两根护栏兜底 */
  groundLiftNear: 0.9995,
  /** 深缩贴地护栏·相机净空：足迹须保持在相机前方 ≥ 本距离（世界单位 ≈190m；
   *  近裁面下限 nearFloor≈64m 的 3× 余量）——update 内随视距动态钳制，
   *  相机下潜时足迹平滑下沉，极限放大恒在相机前方可见（"放大后视场消失"根治） */
  fovCamClearance: 3e-5,
  /** 深缩贴地护栏·瓦片净空：足迹相对瓦片贴片的最小浮高（≈32m）——
   *  贴地下限，保持深度在贴片之上（防 z-fighting / 被瓦片遮挡） */
  fovTileEps: 5e-6,
  /** 足迹视觉放大系数（足迹径向尺寸 ×本值，保持纵横比）；
   *  按中等视场（≈1° 半角）大屏可读性定标，宽视场溢出由 maxFootprintHalf 钳制接管 */
  exaggeration: 1,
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
  // 显式 SatFovConfig 标注：收窄 sensorType 字面量，避免拓宽为 string 后
  // `?? SAT_FOV.defaultConfig` 联合类型不可赋给 BuiltSatellite.fovConfig
  defaultConfig: {
    sensorType: 'RECTANGULAR',
    maxYawAngle: 0,
    verticalHalfAngle: 0,
    horizontalHalfAngle: 0,
  } as SatFovConfig,
  /** 侧摆兜底极限（度）：后端 fovConfig.maxYawAngle 缺失/≤0 时启用
   *  （姿态面板量程与侧摆扇弧共用，useTleSatellites.getFovLimits 同规则） */
  defaultMaxYaw: 25,
  /** 俯仰兜底极限（度）：后端暂无对应字段，预留替换点 */
  defaultMaxPitch: 20,
  /** 侧摆极限扇弧：采样段数（段数+1 个足迹中心采样点） */
  guideSegments: 16,
  /** 侧摆极限扇弧：线透明度（低透青色，不喧宾夺主） */
  guideOpacity: 0.28,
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
  /**
   * 白天模式加深参数（瓦片地图模式）：视距 < GLOBE_TILES.revealDistance 时瓦片为
   * 明亮白天影像，加色混合的青色系被"洗白"→ 对上方 7 个初始色派生"加深色板"
   * 并切普通混合 + 提透明度。派生算法（satFov dayOf）：**加深 ≠ 加黑**——
   * 色相不动、饱和度拉至 sat（防灰）、亮度自初始区间线性压入鲜艳区间
   * [lLo, lHi]（最亮初始色→lHi、最暗→lLo，亮度层级原序保留）。
   * ⚠ 禁用 offsetHSL 负亮度方案（= 混黑，用户 2026-08-03 验收否决"好丑"）。
   * 用户裁决链：琥珀色板否决 → "用初始化的颜色加深" → 加深不得发黑。
   */
  daylightShift: { sat: 1, lLo: 0.85, lHi: 0.8 },
  /** 白天模式触发提前量（世界单位视距；用户 2026-08-03 裁决"触发高度再提高一点"）：
   *  触发点 = GLOBE_TILES.revealDistance + 本值（相机还在更高处即开始切换），
   *  配合 daylightFadeBand，淡变区间 [触发点, 触发点−带宽]；
   *  与 revealDistance 相加而非独立阈值——瓦片阈值调整时切换点自动跟随 */
  daylightLeadDistance: 0.3,
  /** 白天模式淡变带宽（世界单位视距）：自触发点起向近端过渡 */
  daylightFadeBand: 0.25,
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

/**
 * 街道瓦片叠加系统（连续缩放：俯瞰线框 → 贴脸街道图）。
 * 2026-07-30 废弃版教训沉淀（用户裁决"放大一直闪"/"效果不好"的根治项）：
 * ① 细分滞回双阈值 splitHysteresis = 闪烁主因根治；② 父瓦片保持至子瓦片全就绪
 * （不做透明度淡变，免透明排序）；③ 底衬球恒 opaque（未加载区显深色球不露星空）；
 * ④ 界线随视距淡出 lineFade（界线 R=1.0 与贴片 tileRadius 的掠射深度差 shimmer）；
 * ⑤ 源区域路由（2026-08-03 海外补齐）：z≥regionRouteMinZoom 且瓦片中心落中国
 * 省多边形内 → 高德阶梯（高德→OSM），否则全球阶梯（Carto Voyager→OSM）——
 * 高德海外 200 空白瓦片（"成功空白"不触发熔断）的根治；CORS 实测高德/OSM
 * 07-31、Carto 08-03 均 ACAO:*；天地图 403 无 ACAO（canvas 纹理 tainted）剔除。
 */
export const GLOBE_TILES = {
  /** 贴片球面半径：> 底衬球(0.995)、< 界线(R=1.0)，掠射深度冲突由贴片 polygonOffset 兜底 */
  tileRadius: 0.999,
  /** 细分阈值（CSS px）：瓦片屏幕投影超此值才细分子级（SSD 屏幕空间误差驱动） */
  maxTilePx: 400,
  /** 细分滞回比：锁定期投影跌破 maxTilePx × 本值才并回父级（阻尼漂移跨阈值每帧互换 → 闪的根治） */
  splitHysteresis: 0.7,
  /** 同时可见瓦片预算（优先正对点，远粗近细） */
  tileBudget: 240,
  /** 瓦片层显隐视距（世界单位）：> 本值整体隐藏零开销（俯瞰远端只见线框球） */
  revealDistance: 1.8,
  /** 纹理 LRU 容量（须 > 深潜工作集 ~300，否则淘汰-重载循环闪） */
  lruCapacity: 512,
  /** 加载并发上限 */
  concurrency: 8,
  /** 源熔断阈值：连续失败达此数 → 该源永久降级（会话级，刷新恢复；逐源 warn 一次） */
  circuitBreakThreshold: 10,
  /**
   * 区域路由起始级：低于此级全部瓦片走高德阶梯（实测高德海外 z≤8 有真实瓦片——
   * 巴黎 z8 8.8KB；z9+ 退化为 179B 空白，路由仅深缩级介入，同时规避高德/Carto
   * 低缩放级样式跳变）
   */
  regionRouteMinZoom: 9,
  /**
   * 中国粗框（经纬度）：区域路由快速预筛（框外 → 全球阶梯，零点入多边形开销）。
   * 粗围大陆 + 海南；南界以南海域岛屿归全球阶梯（高德岛礁数据本就稀疏，
   * 全球源反而补齐）。框内判定权移交省多边形（tileSource 精化）
   */
  chinaBounds: { lonMin: 73, lonMax: 135.5, latMin: 15, latMax: 55.5 },
  /** 贴片经纬向细分数（16×16 网格贴球面，防平面贴片在大尺度上陷球/翘离） */
  patchSegments: 16,
  /** 界线淡出视距带（世界单位）：start 起线性减淡至 end 处全透（底衬球/星场不参与） */
  lineFade: { start: 1.35, end: 1.05 },
  /** 归属条静态前缀（动态追加源名；高德/OSM 条款要求常驻展示） */
  attributionPrefix: '地图数据 ',
} as const

/**
 * 街景潜航子系统（Street 3D View）：Cesium Ion 实景瓦片 + GlobeControls 米制导航。
 * 以下全部为基线值（用户调参通道），实现文件禁止出现裸阈值数字。
 * 调参关系：enterDistance(1.32) > CONTROLS.minDistance(1.25)——俯瞰滚轮推到底时
 * 先于 OrbitControls 硬视距下限触发潜航，二者量纲同源（世界单位）天然错开；
 * entryAltitude(1.5km 入场) / exitAltitude(5e4m 退出) 为 WGS84 米制高程双门限 +
 * 滞回帧防抖。exitAltitude 定案依据：纯建筑单层在任何高空 LOD 均无视觉内容，
 * 原基线 1.5e7m 需 ≈40 次滚轮缩小（GlobeControls 近/远控切换）且全程零视觉反馈
 * ——用户验收实测"缩不回去，只能点回家按钮"的陷阱；前移至城市轮廓消失量级。
 */

/** Cesium Ion 数据源（资产 ID / 解码器路径 / SSE 目标单一来源） */
export const ION = {
  /**
   * ion 资产 ID：buildings = OSM Buildings（3D Tiles，b3dm）。
   * terrain/imagery 经 T0 探测为非 3D Tiles 格式（quantized-mesh / Bing key），
   * 0.3.46 无消费插件，此处保留作扩展位（换源或升级库后启用）
   */
  assets: { buildings: '96188', terrain: '1', imagery: '2' },
  /** 相对路径，代码侧拼 import.meta.env.BASE_URL（base '/sf-sat/'） */
  dracoPath: 'draco/gltf/',
  /** SSE 目标（官方示例基线，gmaps-ex.js:324） */
  errorTarget: 40,
}

export const DIVE = {
  /**
   * 子系统总开关：false = 禁用街景潜航（2026-07-31 用户验收裁决：放大必须停留在
   * 线框地球、最近至 CONTROLS.minDistance 贴脸视角，"放大后地球消失"不可接受）。
   * 关闭态：tick OVERVIEW 直接返回——不创建瓦片渲染器、不发 ion 请求、零运行开销；
   * 置 true 即恢复视距阈值自动潜航（下方稀疏降级/退出阈值等全部调参继续生效）
   */
  enabled: false,
  /** 入口视距（世界单位，相机到原点）；> CONTROLS.minDistance(1.25) 保证先于硬下限触发 */
  enterDistance: 1.32,
  /**
   * 入口相机大地高（米，WGS84），同时为潜航高度钳制上限（见 useDiveView
   * clampDiveAltitude）。⚠ 单层建筑瓦片（无影像/地形层）在任何高空 LOD 均为空壳
   * （root.b3dm 258B 空根，几何仅城市级以下出现）——入口必须落在建筑可视高度，
   * 否则画面全黑；且 GlobeControls 初始缩放基准为整球包围球，首帧阻尼会把相机
   * 弹至数百 km 高空（实测 912km），必须逐帧钳回本值以下。
   * 基线二调：5km 时 30m 建筑仅约 10px——验收实测 18672 三角形在渲染却被肉眼
   * 判为黑屏 → 1.5km 街区级俯视，开场即满屏立体建筑（原基线 1.2e7 仅适用于
   * 含全域影像的资产如 Google Photorealistic）
   */
  entryAltitude: 1.5e3,
  /**
   * 潜航高度钳制下限（米；对齐库内 GlobeControls MIN_ELEVATION=400 语义）。
   * 恒生效：防控制器瞬态把相机拽入椭球内部（首轮验收实测 -2371km 地下黑屏）
   */
  minAltitude: 400,
  /**
   * 高度钳制稳定窗（帧，60fps≈2s）：入场初期控制器 pivot 建立/归一化可能把
   * 相机弹至高空（实测 912km），窗内钳上限至 entryAltitude 保建筑常驻可见；
   * 窗过解除上限，缩回高空仍可触达 exitAltitude 自动退出
   */
  settleFrames: 120,
  /**
   * 退出行程阈值（米）：≥ 本值连续 hysteresisFrames 帧触发退出。
   * 50km ≈ 城市轮廓消失量级（纯建筑层高空无视觉内容，再高毫无意义）；
   * 自入场 1.5km 至此约一次连续缩小手势可达，缩回即回地球（原 1.5e7m 陷阱已废弃）
   */
  exitAltitude: 5e4,
  /**
   * 退出后俯瞰相机径向推离倍率（×enterDistance 为推离目标视距）。
   * 潜航期间俯瞰相机冻结于触发瞬间（视距 ≤ enterDistance），不复位则返回
   * OVERVIEW 下一帧立即再触进入口形成 潜航⇄退出 死循环；蒙版遮屏下推离不可见
   */
  reentryGuardRatio: 1.2,
  /** 退出滞回帧数（60fps ≈0.5s） */
  hysteresisFrames: 30,
  /** 蒙版单程淡变（毫秒；reduced-motion 下 0） */
  veilMs: 400,
  /** 潜航相机（米制空间，官方示例同量级 gmaps-ex.js:111） */
  camera: { fov: 60, near: 1, far: 1.6e8 },
  /** 归属条静态前缀（动态部分来自 getAttribution） */
  attributionPrefix: 'Cesium Ion · OSM Buildings',
  /** 归属条写入节流（毫秒；ion 条款要求 DIVE 态常驻展示，写入节流防频写 DOM） */
  attributionIntervalMs: 500,
  /** 蒙版 transitionend 兜底容忍（毫秒；一次性兜底定时器 = veilMs + 本值，失事件时保底迁移） */
  veilFallbackPadMs: 50,
  /**
   * 稀疏数据落点提示（优雅降级，用户调参通道）：asset 96188 为纯建筑单层
   * （无地形/影像层），山野/荒漠/农村区建筑几何极疏——潜航后画面几乎全是
   * 深空背景，肉眼判为"地球消失"黑屏（实测甘肃景泰山区 7690 三角形在渲染
   * 却视觉全黑）。入场后建筑三角形于 [graceMs, graceMs+windowMs] 持续低于
   * minTriangles → HUD 提示（不自动退出：GlobeControls 仍可自由飞行搜寻城市；
   * 飞入密集区三角形回升后提示自动隐藏并永久停评）。
   * 时基依据：ion 流式链路（endpoint→tileset→refine 至 1.5km）通常 2-5s 收敛，
   * 3.5s 起评 + 2.5s 观察窗避开加载期误报。
   * 调参语义：minTriangles 调高 → 小县城误报率升；graceMs 调短 → 流式未收敛误报
   */
  sparse: {
    /** 起评宽限（毫秒，自 DIVE 切入时刻计） */
    graceMs: 3500,
    /** 宽限后观察窗（毫秒）：区间内三角形持续低于阈值 → 出提示 */
    windowMs: 2500,
    /** 建筑三角形阈值（renderer.info.render.triangles；潜航态俯瞰层已隐藏 ≡ 纯瓦片几何） */
    minTriangles: 20000,
    /** 命中稀疏即程序化退出潜航（蒙版遮屏返回俯瞰，提示于俯瞰态保留引导）；false = 仅提示不退出 */
    autoExit: true,
    /** 提示文案（HUD 徽章式样，琥珀警示框） */
    hintText: '该区域建筑数据稀疏 · 对准大城市放大可获得最佳街景体验',
  },
}
