import * as THREE from 'three'

import { onBeforeUnmount } from 'vue'

import eventbus from '@/utils/eventbus'

import { STATION, TRANSIT_LINK } from '../three/constants'
import { lngLatToVector3 } from '../three/geoSegments'
import { ASSEMBLY_DISH_CENTER_Y, createGlowTexture } from '../three/stationIcon'
import { matchStation, type TransitActiveItem } from './transitStation'

/** stationSelectChange 载荷项的最小结构（BStation 子集） */
interface StationLike {
  id?: string
  name?: string | null
  longitude?: number
  latitude?: number
}

/**
 * 地面站目录项：id + 站端锚点（地球组局部坐标）
 * position 取碟面中心而非地垫：沿球面法线抬升 ASSEMBLY_DISH_CENTER_Y × iconSize，
 * 弧线/数据包落于锅盖正中（与 useBaseStations 装配体同尺度，几何真相源 stationIcon）
 */
interface CatalogEntry {
  id: string
  name: string
  position: THREE.Vector3
}

/** 单条过境链路渲染物：弧线（in-place 填充）+ 数据包 ×2（共享辉光纹理） */
interface LinkRenderable {
  transitId: string
  satelliteId: string
  stationId: string
  /** 站端位置（目录快照，静态；地球组局部坐标） */
  stationPos: THREE.Vector3
  /** Ribbon 弧线载体（三角带 Mesh，DoubleSide + 加色混合） */
  arc: THREE.Mesh
  arcGeometry: THREE.BufferGeometry
  /** 弧中心点缓冲引用，逐帧 in-place 填充（零几何重建） */
  arcAttr: THREE.BufferAttribute
  arcArr: Float32Array
  /** 切线缓冲引用，逐帧 in-place 填充（中心差分 + 端点单侧 + 径向回退） */
  tangentAttr: THREE.BufferAttribute
  tangentArr: Float32Array
  arcMaterial: THREE.ShaderMaterial
  packets: THREE.Sprite[]
  packetMaterials: THREE.SpriteMaterial[]
  /** 创建时刻（elapsedMs），显现动画起点 */
  bornMs: number
  /** 淡出态：过境结束 / 卫星被反选 */
  dying: boolean
  dieStartMs: number
  /** 随机相位：错开各链路虚线流动、脉冲与包节奏（创建期一次性写入 uPhase） */
  phase: number
}

/** 过境卫星辉光：按 satelliteId 去重共享（同星多链引用计数） */
interface HaloRenderable {
  sprite: THREE.Sprite
  material: THREE.SpriteMaterial
  refs: number
}

/** 尊重系统"减少动态"偏好（与 useBaseStations 同一机制） */
const MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ? 0
  : 1

/** 弧线顶点着色器：直通 aT 弧长参数供片元使用 */
const linkVertexShader = `
  attribute vec3 aTangent;
  attribute float aT;
  attribute float aSide;
  /** x 总宽 / y 锥形范围 / z 锥形最小比例 */
  uniform vec3 uRibbon;
  /** x 彗星拖尾长 / y 彗星宽度膨胀系数 */
  uniform vec2 uCometW;
  /** 弧长揭示进度 0..1 */
  uniform float uReveal;
  varying float vT;
  varying float vSide;

  void main() {
    vT = aT;
    vSide = aSide;
    // 经 modelMatrix 入世界系（earthGroup 旋转自动跟随）
    vec3 world = (modelMatrix * vec4(position, 1.0)).xyz;
    vec3 viewDir = normalize(cameraPosition - world);
    vec3 sideDir = cross(normalize(aTangent), viewDir);
    float sideLen = length(sideDir);
    // 数值 ε 1e-4：视线 ∥ 切线退化 → 回退径向（工程常数，非视觉参数）
    sideDir = sideLen > 1e-4 ? sideDir / sideLen : normalize(world);
    // 锥形：两端收窄中间鼓
    float taper = mix(
      uRibbon.z,
      1.0,
      smoothstep(0.0, uRibbon.y, aT) * smoothstep(1.0, 1.0 - uRibbon.y, aT)
    );
    // 揭示彗星头：uReveal 附近宽度膨胀（揭示完成即归零）
    float headWin = (1.0 - step(1.0, uReveal))
                  * smoothstep(uReveal - uCometW.x, uReveal, aT);
    float width = uRibbon.x * taper * (1.0 + uCometW.y * headWin);
    vec3 p = world + sideDir * (aSide * width * 0.5);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`

/**
 * 弧线片元着色器——"双色握手"叙事：
 * 站端琥珀（能量）渐变至星端 holo 青（感知）；虚线载流沿站→星方向流动；
 * 两端衰减保持场景克制；显现期头端亮点（弧长揭示动画）
 */
const linkFragmentShader = `
  uniform vec3 uStationColor;
  uniform vec3 uSatColor;
  /** x 芯衰减 / y 晕衰减 / z 晕强度比 / w 端衰范围 */
  uniform vec4 uProfile;
  /** x 频率 / y 流速 / z 基底 / w 振幅（虚线 站→星） */
  uniform vec4 uDash;
  /** x 数量 / y 高斯 σ / z 周期秒 / w 振幅（脉冲 星→站） */
  uniform vec4 uPulse;
  /** 脉冲白热偏移比（mix→白） */
  uniform float uPulseHeat;
  /** x 拖尾长 / y 增亮系数 */
  uniform vec2 uCometF;
  uniform float uTime;
  /** 弧长揭示进度 0..1（vT > uReveal 部分丢弃） */
  uniform float uReveal;
  /** 整体透明度（淡出包络 × arcOpacity） */
  uniform float uOpacity;
  uniform float uMotion;
  /** 链路随机相位（创建期一次性写入，错开各链脉冲节奏） */
  uniform float uPhase;
  varying float vT;
  varying float vSide;

  void main() {
    if (vT > uReveal) discard;
    // ── 横向双 SDF 剖面：明芯 + 宽晕 ──
    float s2 = vSide * vSide;
    float core = exp(-s2 * uProfile.x);
    float halo = exp(-s2 * uProfile.y) * uProfile.z;
    float profile = core + halo;
    // ── 端部衰减（站端 vT=0 / 星端 vT=1）──
    float endFade = smoothstep(0.0, uProfile.w, vT)
                  * smoothstep(1.0, 1.0 - uProfile.w, vT);
    // ── 纵向层①：虚线载流 站→星（π 为数学常数）──
    float dash = uDash.z
               + uDash.w * sin((vT * uDash.x - uTime * uDash.y * uMotion) * 3.14159);
    // ── 纵向层②：高斯脉冲 星→站（下行遥测，与数据包错拍）──
    float pulse = 0.0;
    // 常量上界 3 + break 适配 uPulse.x（GLSL ES 常量循环约束）
    for (int i = 0; i < 3; i++) {
      if (float(i) >= uPulse.x) break;
      // uMotion=0 → 静态等距（对齐 T21 数据包降级）
      float pp = uMotion > 0.5
        ? 1.0 - fract(uTime / uPulse.z + float(i) / uPulse.x + uPhase)
        : 1.0 - fract((float(i) + 0.5) / uPulse.x);
      float d = (vT - pp) / uPulse.y;
      pulse += exp(-d * d);
    }
    pulse *= uPulse.w;
    // ── 纵向层③：揭示彗星头（亮度项；宽度膨胀在顶点着色器）──
    float head = (1.0 - step(1.0, uReveal))
               * smoothstep(uReveal - uCometF.x, uReveal, vT);
    // ── 合成 ──
    vec3 col = mix(uStationColor, uSatColor, vT);
    col = mix(col, vec3(1.0), pulse * uPulseHeat);
    float energy = dash + pulse;
    // 剖面亮度配平系数 0.5/0.8/0.6：芯/晕/彗星（spec §3.3，调定须回写）
    float alpha = (profile * energy * endFade
                 + head * uCometF.y * (core + 0.5)) * uOpacity;
    gl_FragColor = vec4(col * (core + halo * 0.8 + head * 0.6), alpha);
  }
`

/**
 * 过境信号链路（卫星 ↔ 地面站交互特效）
 *
 * 数据链：Right.vue 轮询派生活跃圈次 → eventbus 'transitActiveChange' →
 * 每条圈次一条链路（站端取 stationInfo 反查地面站目录，星端取
 * useTleSatellites 活位置）；同时驱动 useBaseStations 的链路关联态
 * （ping 提速 / 光束增强 / 碟体瞄准追星）。
 *
 * 建链需站目录 + 卫星位置双就绪；页面初始化时站点列表 / TLE 均异步加载，
 * 事件可能先于就绪到达而被跳过——帧循环对未建链圈次每秒重试 reconcile
 * 自愈（不依赖事件时序）；Nav.vue 侧同时把过境绑定站自动并入选择补齐目录。
 *
 * 在 setup 上下文调用（内部注册 onBeforeUnmount 自动清理）。
 */
export const useTransitLink = (deps: {
  getEarthGroup: () => THREE.Group
  onFrame: (cb: (elapsedMs: number) => void) => () => void
  /** 卫星当前地固系位置（活引用语义：每次调用取最新，勿缓存返回值） */
  getSatellitePosition: (id: string) => THREE.Vector3 | null
  setStationLinked: (stationId: string, linked: boolean) => void
  setStationAim: (stationId: string, target: THREE.Vector3 | null) => void
}) => {
  /** 地面站目录：stationId → 位置快照（stationSelectChange 重建） */
  const catalog = new Map<string, CatalogEntry>()
  /** 活跃过境集合（transitActiveChange 为唯一真相源） */
  let activeItems: TransitActiveItem[] = []
  /** 链路表：transitId → 渲染物 */
  const links = new Map<string, LinkRenderable>()
  /** 卫星辉光表：satelliteId → 渲染物（引用计数） */
  const halos = new Map<string, HaloRenderable>()
  /** 已置链路关联态的站（差集复位用） */
  let linkedStations = new Set<string>()
  /** 瞄准归属：stationId → transitId（圈次列表顺序 = 服务器排序，首条优先） */
  const aimOwners = new Map<string, string>()

  /** 包/弧共享辉光纹理（首个使用者创建，卸载时统一释放） */
  let glowTexture: THREE.Texture | undefined
  /** 最近一帧的 elapsedMs（事件回调中作为生命周期时间基准） */
  let lastElapsed = 0
  /** reconcile 自愈重试间隔：存在未建链圈次时帧循环每秒重试（TLE / 站目录异步就绪窗口） */
  const RECONCILE_RETRY_MS = 1000
  let lastReconcileMs = 0

  // 逐帧复用对象（零分配）
  const ctrl = new THREE.Vector3()
  const pktTmp = new THREE.Vector3()

  /** 二次贝塞尔采样点：B(u) = (1-u)²P0 + 2(1-u)u·C + u²P1 */
  const bezierPoint = (
    u: number,
    p0: THREE.Vector3,
    c: THREE.Vector3,
    p1: THREE.Vector3,
    out: THREE.Vector3
  ) => {
    const iu = 1 - u
    const w0 = iu * iu
    const w1 = 2 * iu * u
    const w2 = u * u
    out.set(
      w0 * p0.x + w1 * c.x + w2 * p1.x,
      w0 * p0.y + w1 * c.y + w2 * p1.y,
      w0 * p0.z + w1 * c.z + w2 * p1.z
    )
  }

  const acquireHalo = (satelliteId: string) => {
    const existing = halos.get(satelliteId)
    if (existing) {
      existing.refs++
      return
    }
    glowTexture ??= createGlowTexture()
    const material = new THREE.SpriteMaterial({
      map: glowTexture,
      color: TRANSIT_LINK.colors.halo,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.45,
    })
    const sprite = new THREE.Sprite(material)
    sprite.scale.setScalar(TRANSIT_LINK.haloSize)
    deps.getEarthGroup().add(sprite)
    halos.set(satelliteId, { sprite, material, refs: 1 })
  }

  const releaseHalo = (satelliteId: string) => {
    const h = halos.get(satelliteId)
    if (!h) return
    h.refs--
    if (h.refs > 0) return
    deps.getEarthGroup().remove(h.sprite)
    h.material.dispose()
    halos.delete(satelliteId)
  }

  const createLink = (
    item: TransitActiveItem,
    station: CatalogEntry
  ): LinkRenderable => {
    const group = deps.getEarthGroup()

    // Ribbon 弧线：position/aTangent 逐帧 in-place 填充；aT/aSide/索引静态
    const phase = Math.random()
    const count = TRANSIT_LINK.arcSegments + 1
    const arcArr = new Float32Array(count * 2 * 3) // 每采样点一对侧顶点
    const tangentArr = new Float32Array(count * 2 * 3)
    const tArr = new Float32Array(count * 2)
    const sideArr = new Float32Array(count * 2)
    for (let k = 0; k < count; k++) {
      const at = k / TRANSIT_LINK.arcSegments
      tArr[k * 2] = at
      tArr[k * 2 + 1] = at
      sideArr[k * 2] = -1
      sideArr[k * 2 + 1] = 1
    }
    // 静态索引缓冲（arcSegments 个 quad，每 quad 2 三角形），创建期一次写入
    const indexArr = new Uint16Array(TRANSIT_LINK.arcSegments * 6)
    for (let k = 0; k < TRANSIT_LINK.arcSegments; k++) {
      const a = k * 2
      indexArr[k * 6] = a
      indexArr[k * 6 + 1] = a + 1
      indexArr[k * 6 + 2] = a + 2
      indexArr[k * 6 + 3] = a + 1
      indexArr[k * 6 + 4] = a + 3
      indexArr[k * 6 + 5] = a + 2
    }
    const arcGeometry = new THREE.BufferGeometry()
    const arcAttr = new THREE.BufferAttribute(arcArr, 3)
    arcAttr.setUsage(THREE.DynamicDrawUsage)
    const tangentAttr = new THREE.BufferAttribute(tangentArr, 3)
    tangentAttr.setUsage(THREE.DynamicDrawUsage)
    arcGeometry.setAttribute('position', arcAttr)
    arcGeometry.setAttribute('aTangent', tangentAttr)
    arcGeometry.setAttribute('aT', new THREE.BufferAttribute(tArr, 1))
    arcGeometry.setAttribute('aSide', new THREE.BufferAttribute(sideArr, 1))
    arcGeometry.setIndex(new THREE.BufferAttribute(indexArr, 1))
    const { ribbon } = TRANSIT_LINK
    const arcMaterial = new THREE.ShaderMaterial({
      vertexShader: linkVertexShader,
      fragmentShader: linkFragmentShader,
      uniforms: {
        uStationColor: {
          value: new THREE.Color(TRANSIT_LINK.colors.stationEnd),
        },
        uSatColor: { value: new THREE.Color(TRANSIT_LINK.colors.satelliteEnd) },
        uTime: { value: 0 },
        uReveal: { value: MOTION ? 0 : 1 },
        uOpacity: { value: TRANSIT_LINK.arcOpacity },
        uMotion: { value: MOTION },
        // ribbon 视觉参数（单一来源：constants.ts TRANSIT_LINK.ribbon）
        uRibbon: {
          value: new THREE.Vector3(
            ribbon.width,
            ribbon.taperRange,
            ribbon.taperMin
          ),
        },
        uCometW: {
          value: new THREE.Vector2(ribbon.cometTrail, ribbon.cometWidthBoost),
        },
        uProfile: {
          value: new THREE.Vector4(
            ribbon.coreFalloff,
            ribbon.haloFalloff,
            ribbon.haloRatio,
            ribbon.endFadeRange
          ),
        },
        uDash: {
          value: new THREE.Vector4(
            ribbon.dashFreq,
            ribbon.dashSpeed,
            ribbon.dashBase,
            ribbon.dashAmp
          ),
        },
        uPulse: {
          value: new THREE.Vector4(
            ribbon.pulseCount,
            ribbon.pulseWidth,
            ribbon.pulseDuration / 1000,
            ribbon.pulseAmp
          ),
        },
        uPulseHeat: { value: ribbon.pulseHeat },
        uCometF: {
          value: new THREE.Vector2(ribbon.cometTrail, ribbon.cometBoost),
        },
        uPhase: { value: phase },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
    const arc = new THREE.Mesh(arcGeometry, arcMaterial)
    // 动态几何包围球不逐帧重算 → 关视锥剔除免误剔（地球恒居视域中心叙事不变）
    arc.frustumCulled = false
    group.add(arc)

    // 数据包：共享辉光纹理（克制原则：每链 ≤2 包）
    glowTexture ??= createGlowTexture()
    const packets: THREE.Sprite[] = []
    const packetMaterials: THREE.SpriteMaterial[] = []
    for (let i = 0; i < TRANSIT_LINK.packetCount; i++) {
      const material = new THREE.SpriteMaterial({
        map: glowTexture,
        color: TRANSIT_LINK.colors.packet,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
      })
      const sprite = new THREE.Sprite(material)
      sprite.scale.setScalar(TRANSIT_LINK.packetSize)
      packets.push(sprite)
      packetMaterials.push(material)
      group.add(sprite)
    }

    return {
      transitId: item.id,
      satelliteId: item.satelliteId,
      stationId: station.id,
      stationPos: station.position,
      arc,
      arcGeometry,
      arcAttr,
      arcArr,
      tangentAttr,
      tangentArr,
      arcMaterial,
      packets,
      packetMaterials,
      bornMs: lastElapsed,
      dying: false,
      dieStartMs: 0,
      phase,
    }
  }

  const disposeLink = (r: LinkRenderable) => {
    const group = deps.getEarthGroup()
    group.remove(r.arc, ...r.packets)
    r.arcGeometry.dispose()
    r.arcMaterial.dispose()
    r.packetMaterials.forEach((m) => m.dispose())
  }

  /**
   * 站星联动态同步（每次协调后调用）：
   * 活跃链路 → setStationLinked(true) 全量幂等下发（晚渲染的站也能补上）；
   * 上轮有本轮无 → 关 linked + 清瞄准；瞄准归属按圈次列表顺序（服务器排序）首条优先
   */
  const syncStationStates = () => {
    const nextLinked = new Set<string>()
    aimOwners.clear()
    activeItems.forEach((item) => {
      const r = links.get(item.id)
      if (!r || r.dying) return
      nextLinked.add(r.stationId)
      if (!aimOwners.has(r.stationId)) aimOwners.set(r.stationId, item.id)
    })
    linkedStations.forEach((id) => {
      if (!nextLinked.has(id)) {
        deps.setStationLinked(id, false)
        deps.setStationAim(id, null)
      }
    })
    nextLinked.forEach((id) => deps.setStationLinked(id, true))
    linkedStations = nextLinked
  }

  /**
   * 差集协调（三个事件的统一入口）：
   * 消失圈次 → 淡出；活跃未建链 → 尝试建（站/星缺失则等下一轮事件重试）；
   * 卫星被反选 → 直接移除（无锚点无法呈现）
   */
  const reconcile = () => {
    const nextIds = new Set(activeItems.map((i) => i.id))

    // 消失的圈次 → 置淡出（弧形状沿用最后帧，500ms 内收束）
    links.forEach((r, id) => {
      if (!nextIds.has(id) && !r.dying) {
        r.dying = true
        r.dieStartMs = lastElapsed
      }
    })

    // 活跃圈次 → 建链（站目录 + 卫星位置双就绪才建；否则天然等待下一轮事件）
    activeItems.forEach((item) => {
      if (links.has(item.id)) return
      const station = matchStation(item.stationInfo, catalog.values())
      if (!station) return
      if (!deps.getSatellitePosition(item.satelliteId)) return
      links.set(item.id, createLink(item, station))
      acquireHalo(item.satelliteId)
    })

    // 卫星被反选 → 活跃链路直接移除
    const orphaned: LinkRenderable[] = []
    links.forEach((r) => {
      if (!r.dying && !deps.getSatellitePosition(r.satelliteId)) {
        orphaned.push(r)
      }
    })
    orphaned.forEach((r) => {
      links.delete(r.transitId)
      disposeLink(r)
      releaseHalo(r.satelliteId)
    })

    syncStationStates()
  }

  // ── 事件订阅 ──────────────────────────────────────────────

  const onTransitActiveChange = (items: TransitActiveItem[]) => {
    activeItems = Array.isArray(items) ? items : []
    reconcile()
  }

  const onStationSelectChange = (stationList: StationLike[]) => {
    catalog.clear()
    ;(stationList || []).forEach((s) => {
      if (
        s?.id &&
        typeof s.longitude === 'number' &&
        typeof s.latitude === 'number'
      ) {
        catalog.set(s.id, {
          id: s.id,
          name: s.name ?? '',
          // 站端锚点 = 地垫球面(1.001) + 碟面中心抬升（装配体局部高 × 缩放）
          position: lngLatToVector3(
            s.longitude,
            s.latitude,
            1.001 + ASSEMBLY_DISH_CENTER_Y * STATION.iconSize
          ),
        })
      }
    })
    reconcile()
  }

  const onSatelliteSelectChange = () => {
    reconcile()
  }

  // ── 帧循环：生命周期包络 + 弧/包/晕逐帧更新 + 瞄准下发 ─────

  const unregisterFrame = deps.onFrame((elapsedMs) => {
    lastElapsed = elapsedMs
    // 初始化事件时序不保证（过境事件可能先于 TLE / 站目录就绪到达）：
    // 存在未建链圈次时每秒重试一次 reconcile，双就绪后自然停摆
    if (
      activeItems.some((i) => !links.has(i.id)) &&
      elapsedMs - lastReconcileMs >= RECONCILE_RETRY_MS
    ) {
      lastReconcileMs = elapsedMs
      reconcile()
    }
    const t = elapsedMs / 1000
    const packetDurS = TRANSIT_LINK.packetDuration / 1000

    const finished: LinkRenderable[] = []

    links.forEach((r) => {
      // 生命周期包络
      let lifeAlpha = 1
      if (r.dying) {
        const k = (elapsedMs - r.dieStartMs) / TRANSIT_LINK.fadeMs
        if (k >= 1) {
          finished.push(r)
          return
        }
        lifeAlpha = 1 - k
      }
      const reveal = MOTION
        ? Math.min(
            Math.max((elapsedMs - r.bornMs) / TRANSIT_LINK.revealMs, 0),
            1
          )
        : 1

      r.arcMaterial.uniforms.uTime.value = t
      r.arcMaterial.uniforms.uReveal.value = reveal
      r.arcMaterial.uniforms.uOpacity.value =
        TRANSIT_LINK.arcOpacity * lifeAlpha

      // 卫星位置活取（TLE 刷新会重建渲染物，缓存旧引用会冻结）
      const satPos = deps.getSatellitePosition(r.satelliteId)
      if (satPos) {
        // 控制点：中点归一化 ×（1 + 基础抬升 + 角距抬升）——远距过境弧更高
        ctrl.copy(r.stationPos).add(satPos).multiplyScalar(0.5)
        const angle = r.stationPos.angleTo(satPos)
        ctrl
          .normalize()
          .multiplyScalar(
            1 + TRANSIT_LINK.arcLiftBase + TRANSIT_LINK.arcLiftPerAngle * angle
          )

        // Ribbon 弧 in-place 填充（零几何重建）：中心点对重复写入对顶点
        const arr = r.arcArr
        const tanArr = r.tangentArr
        const segs = TRANSIT_LINK.arcSegments
        const p0 = r.stationPos
        for (let k = 0; k <= segs; k++) {
          const u = k / segs
          const iu = 1 - u
          const w0 = iu * iu
          const w1 = 2 * iu * u
          const w2 = u * u
          const cx = w0 * p0.x + w1 * ctrl.x + w2 * satPos.x
          const cy = w0 * p0.y + w1 * ctrl.y + w2 * satPos.y
          const cz = w0 * p0.z + w1 * ctrl.z + w2 * satPos.z
          const o = k * 6
          arr[o] = cx
          arr[o + 1] = cy
          arr[o + 2] = cz
          arr[o + 3] = cx
          arr[o + 4] = cy
          arr[o + 5] = cz
        }
        // 切线第二遍：中心差分（端点单侧）；退化 → 径向单位向量回退
        // （数值 ε 1e-8 为工程常数，非视觉参数）
        for (let k = 0; k <= segs; k++) {
          const prev = k > 0 ? k - 1 : 0
          const next = k < segs ? k + 1 : segs
          let dx = arr[next * 6] - arr[prev * 6]
          let dy = arr[next * 6 + 1] - arr[prev * 6 + 1]
          let dz = arr[next * 6 + 2] - arr[prev * 6 + 2]
          let lenSq = dx * dx + dy * dy + dz * dz
          if (lenSq < 1e-8) {
            // 径向（球面法向）恒不平行贴球面曲线切线，叉乘有效
            dx = arr[k * 6]
            dy = arr[k * 6 + 1]
            dz = arr[k * 6 + 2]
            lenSq = dx * dx + dy * dy + dz * dz
          }
          const inv = 1 / Math.sqrt(lenSq)
          const o = k * 6
          tanArr[o] = dx * inv
          tanArr[o + 1] = dy * inv
          tanArr[o + 2] = dz * inv
          tanArr[o + 3] = dx * inv
          tanArr[o + 4] = dy * inv
          tanArr[o + 5] = dz * inv
        }
        r.arcAttr.needsUpdate = true
        r.tangentAttr.needsUpdate = true

        // 数据包：显现完成后沿同一贝塞尔 星→站 运动（减少动态 → 静态等距定位）
        const revealed = reveal >= 1
        r.packets.forEach((pkt, i) => {
          const mat = r.packetMaterials[i]
          if (!revealed) {
            mat.opacity = 0
            return
          }
          const u = MOTION
            ? (t / packetDurS + i / TRANSIT_LINK.packetCount + r.phase) % 1
            : (i + 0.5) / TRANSIT_LINK.packetCount
          bezierPoint(1 - u, r.stationPos, ctrl, satPos, pktTmp)
          pkt.position.copy(pktTmp)
          const env = Math.sin(Math.PI * u)
          mat.opacity = env * 0.9 * lifeAlpha
          const size = TRANSIT_LINK.packetSize * (0.6 + 0.4 * env)
          pkt.scale.set(size, size, 1)
        })
      }
    })

    if (finished.length > 0) {
      finished.forEach((r) => {
        links.delete(r.transitId)
        disposeLink(r)
        releaseHalo(r.satelliteId)
      })
      syncStationStates()
    }

    // 过境卫星辉光：跟随活位置 + 呼吸脉冲（同星多链共享）
    halos.forEach((h, satelliteId) => {
      const pos = deps.getSatellitePosition(satelliteId)
      if (!pos) return
      h.sprite.position.copy(pos)
      h.material.opacity = MOTION ? 0.4 + 0.2 * Math.sin(t * 2.4) : 0.45
      const s =
        TRANSIT_LINK.haloSize * (MOTION ? 0.9 + 0.1 * Math.sin(t * 2.4) : 1)
      h.sprite.scale.set(s, s, 1)
    })

    // 瞄准下发：活位置逐帧传给 useBaseStations（碟体平滑追踪过境卫星）
    aimOwners.forEach((transitId, stationId) => {
      const r = links.get(transitId)
      if (!r) return
      const pos = deps.getSatellitePosition(r.satelliteId)
      if (pos) deps.setStationAim(stationId, pos)
    })
  })

  // ── 注册与清理 ────────────────────────────────────────────

  eventbus.$on('transitActiveChange', onTransitActiveChange)
  eventbus.$on('stationSelectChange', onStationSelectChange)
  eventbus.$on('satelliteSelectChange', onSatelliteSelectChange)

  onBeforeUnmount(() => {
    // 自研 Bus 的 $off 按事件名整体移除（与 Right.vue 等既有先例一致；
    // Nav/EarthView 同页面共生命周期，订阅方互相清场无副作用）
    eventbus.$off('transitActiveChange')
    eventbus.$off('stationSelectChange')
    eventbus.$off('satelliteSelectChange')
    unregisterFrame()

    links.forEach((r) => disposeLink(r))
    links.clear()
    halos.forEach((h) => {
      deps.getEarthGroup().remove(h.sprite)
      h.material.dispose()
    })
    halos.clear()

    // 复位地面站联动态（避免页面销毁后残留锁定/瞄准）
    linkedStations.forEach((id) => {
      deps.setStationLinked(id, false)
      deps.setStationAim(id, null)
    })
    linkedStations = new Set()
    aimOwners.clear()

    glowTexture?.dispose()
    glowTexture = undefined
  })
}
