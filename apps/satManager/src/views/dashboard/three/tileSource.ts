/**
 * 地图瓦片源层：双阶梯区域路由 + 逐源熔断降级
 *
 * 问题与裁决（2026-08-03 海外补齐调研）：高德海外返回 200 空白瓦片
 * （实测巴黎/首尔 z10 = 179B 纯白占位；同级北京 = 19.8KB 真实数据）——
 * "成功空白"永不触发熔断，兜底永不启用，海外放大全白。根治 = 逐瓦片
 * 区域路由：z ≥ regionRouteMinZoom 且瓦片中心落中国省多边形内 → 高德阶梯，
 * 否则全球阶梯。z ≤ 8 直连高德（实测海外 z≤8 有真实瓦片：巴黎 z8 8.8KB——
 * 路由仅深缩级有意义，同时规避高德/Carto 低缩放级样式跳变）。
 *
 * 区域判定三级过滤（调度层逐节点调用一次并缓存）：
 * ① 级门控（z < regionRouteMinZoom → china）
 * ② 粗框预筛（瓦片 bbox 出 chinaBounds → global，零点入多边形开销）
 * ③ 点多边形（瓦片中心 vs china-provinces.json 省轮廓，与界线层共用
 *    CHINA_DATA_URL 无新增资产；异步加载——未就绪退化为"框内即中国"
 *    启发式，就绪后触发精化回调，调度层迁移误路由节点）
 *
 * 源选定依据（全部 CORS 实测于用户开发机）：
 * - 高德 webrd style=8：200 + ACAO:*，免 key，单层自带中文路名/POI 注记
 *   → 中国阶梯首选（2026-07-31 首测；2026-08-03 海外空白实测复证）
 * - Carto Voyager 栅格：200 + ACAO:*，z20 全球满覆盖，当地语言注记
 *   → 全球阶梯首选（2026-08-03 实测；归属条款 © OSM contributors © CARTO）
 * - Esri World_Street_Map：200 + ACAO:*（z19 稳）→ 备用候选
 * - Google mt：200 + ACAO:* 但违反 Google ToS + 国内网络稳定性风险 → 剔除
 * - 天地图 vec_w：403 且无 ACAO 头 → canvas 纹理 tainted 无法上传 WebGL
 *   （texImage2D 的 CORS 校验与 key 无关）→ 剔除（2026-07-31）
 * - OSM：200 + ACAO:* → 双阶梯各自末级兜底（使用政策限低频，大屏兜底合规）
 *
 * 熔断语义：源连续失败达 GLOBE_TILES.circuitBreakThreshold → 会话级永久降级
 * （阶梯后移，warn 一次）；不做逐瓦片重试风暴（失败瓦片由调度层跳过，
 * 下次访问自然重试）。成功一次即清零连续失败计数（瞬态抖动不误熔）。
 * 双阶梯 OSM 兜底为独立实例——一阶梯坏瓦片不误熔另一阶梯。
 */
import { CHINA_DATA_URL, GLOBE_TILES } from './constants'

/** Web Mercator XYZ 瓦片坐标（z=0 全球单瓦片，zn = 2^z × 2^z） */
export interface TileCoord {
  z: number
  x: number
  y: number
}

/** 瓦片路由区域：china = 高德数据域（中文注记）；global = 全球源数据域 */
export type TileRegion = 'china' | 'global'

/** Web Mercator 归一化 y（0=北缘）→ 纬度（度） */
export const mercYToLat = (yNorm: number): number =>
  (Math.atan(Math.sinh(Math.PI * (1 - 2 * yNorm))) * 180) / Math.PI

export interface TileSource {
  /** 展示名（归属条/熔断日志用） */
  readonly name: string
  /** 源最大缩放级（调度层钳制细分上限） */
  readonly maxZoom: number
  /** 归属文本（高德/OSM/CARTO 条款，归属条常驻展示） */
  readonly attribution: string
  /** 是否已熔断 */
  broken(): boolean
  buildUrl(c: TileCoord): string
  /** 上报加载结果驱动熔断（true=成功清零计数；false=累计） */
  report(ok: boolean): void
}

/** 逐源熔断器闭包（计数 + 旗标 + 一次性 warn，零外部状态） */
const createBreaker = (name: string) => {
  let consecutiveFails = 0
  let isBroken = false
  return {
    broken: () => isBroken,
    report: (ok: boolean) => {
      if (ok) {
        consecutiveFails = 0
        return
      }
      consecutiveFails++
      if (!isBroken && consecutiveFails >= GLOBE_TILES.circuitBreakThreshold) {
        isBroken = true
        console.warn(
          `[tileSource] ${name} 连续 ${consecutiveFails} 次失败，降级至下一源（会话级，刷新恢复）`
        )
      }
    },
  }
}

/**
 * 高德 webrd（style=8 路网+中文注记单层）。
 * 子域 webrd01-04 按坐标和轮转，分摊并发连接限制（浏览器单域 6 连接）
 */
const createAmapSource = (): TileSource => {
  const breaker = createBreaker('高德地图')
  return {
    name: '高德地图',
    maxZoom: 20,
    attribution: '© 高德地图',
    broken: breaker.broken,
    buildUrl: ({ x, y, z }) =>
      `https://webrd0${((x + y + z) % 4) + 1}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`,
    report: breaker.report,
  }
}

/**
 * Carto Voyager 栅格（全球满覆盖，当地语言注记）。
 * 子域 a-d 轮转同高德语义；归属条款要求 OSM 贡献者 + CARTO 并列
 */
const createCartoSource = (): TileSource => {
  const breaker = createBreaker('Carto')
  const subdomains = 'abcd'
  return {
    name: 'Carto',
    maxZoom: 20,
    attribution: '© OpenStreetMap contributors © CARTO',
    broken: breaker.broken,
    buildUrl: ({ x, y, z }) =>
      `https://${subdomains[(x + y + z) % 4]}.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}.png`,
    report: breaker.report,
  }
}

/** OSM 标准图层（英文注记，双阶梯各自末级兜底） */
const createOsmSource = (): TileSource => {
  const breaker = createBreaker('OpenStreetMap')
  return {
    name: 'OpenStreetMap',
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
    broken: breaker.broken,
    buildUrl: ({ x, y, z }) =>
      `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    report: breaker.report,
  }
}

/** 省轮廓形状：外环 + bbox（点入多边形前 bbox 预筛，避开全量环遍历） */
interface ProvinceShape {
  lonMin: number
  lonMax: number
  latMin: number
  latMax: number
  outer: number[][]
}

/** 射线法点入环判定（奇偶规则；环 = [lon, lat] 顶点序列，首尾闭合与否皆可） */
const pointInRing = (lon: number, lat: number, ring: number[][]): boolean => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0]
    const yi = ring[i][1]
    const xj = ring[j][0]
    const yj = ring[j][1]
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside
    }
  }
  return inside
}

/**
 * 解析 GeoJSON FeatureCollection（与界线层共用文件）为省外环 + bbox。
 * 仅取外环（省内飞地孔洞对路由无实义——孔洞内点判中国属保守近似）；
 * 形状容忍：缺 geometry/坐标点数不足的多边形静默跳过
 */
const parseProvinces = (geo: unknown): ProvinceShape[] => {
  const features = (geo as { features?: unknown[] })?.features
  if (!Array.isArray(features)) return []
  const shapes: ProvinceShape[] = []
  for (const feature of features) {
    const geom = (
      feature as {
        geometry?: { type?: string; coordinates?: unknown }
      }
    )?.geometry
    if (!geom) continue
    // Polygon → coordinates = 单多边形的环列表；MultiPolygon → 多边形列表
    const polys: number[][][][] =
      geom.type === 'Polygon'
        ? [geom.coordinates as number[][][]]
        : geom.type === 'MultiPolygon'
          ? (geom.coordinates as number[][][][])
          : []
    for (const poly of polys) {
      const outer = poly?.[0]
      if (!Array.isArray(outer) || outer.length < 3) continue
      let lonMin = Infinity
      let lonMax = -Infinity
      let latMin = Infinity
      let latMax = -Infinity
      for (const [lon, lat] of outer) {
        if (lon < lonMin) lonMin = lon
        if (lon > lonMax) lonMax = lon
        if (lat < latMin) latMin = lat
        if (lat > latMax) latMax = lat
      }
      shapes.push({ lonMin, lonMax, latMin, latMax, outer })
    }
  }
  return shapes
}

export interface TileLadder {
  /**
   * 瓦片路由区域（确定性：同坐标恒返同区域——多边形就绪后不再漂移，
   * 调度层按节点缓存安全；唯一漂移窗 = 加载期启发式→精化的一次性迁移）
   */
  region(c: TileCoord): TileRegion
  /**
   * 区域当前活动源：该阶梯首个未熔断者；全熔断时兜底末尾源
   * （保留最后尝试通道）
   */
  active(region: TileRegion): TileSource
  /** 双阶梯活动源归属并集（去重，' · ' 连接；条款要求归属条常驻展示） */
  attribution(): string
  /**
   * 注册省多边形精化回调（路由从"框内即中国"启发式升级为点多边形）：
   * 调度层借此迁移误路由节点（重算区域，翻转瓦片按新源重载）
   */
  onRegionRefine(cb: () => void): void
}

export const createTileLadder = (): TileLadder => {
  const ladders: Record<TileRegion, readonly TileSource[]> = {
    china: [createAmapSource(), createOsmSource()],
    global: [createCartoSource(), createOsmSource()],
  }
  const active = (region: TileRegion): TileSource => {
    const ladder = ladders[region]
    return ladder.find((s) => !s.broken()) ?? ladder[ladder.length - 1]
  }

  /** 省外环集（空数组 = 未就绪，区域判定退化为粗框启发式） */
  let provinces: ProvinceShape[] = []
  let refineCb: (() => void) | null = null

  // 与界线层共用 CHINA_DATA_URL（浏览器缓存命中，无二次网络开销）；
  // 失败/解析空 → warn 一次，会话级保持粗框启发式（刷新恢复重试）
  fetch(import.meta.env.BASE_URL + CHINA_DATA_URL)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json()
    })
    .then((geo: unknown) => {
      const parsed = parseProvinces(geo)
      if (!parsed.length) throw new Error('无可解析省多边形')
      provinces = parsed
      refineCb?.()
    })
    .catch((e: unknown) => {
      console.warn(
        `[tileSource] 中国省多边形加载失败（${String(e)}），区域路由退化为粗框启发式（框内即中国）`
      )
    })

  const region = (c: TileCoord): TileRegion => {
    // 级门控：低缩级高德海外概览有内容（实测 z≤8），全球路由仅深缩级介入
    if (c.z < GLOBE_TILES.regionRouteMinZoom) return 'china'
    const span = 2 ** c.z
    const lon0 = (c.x / span) * 360 - 180
    const lon1 = ((c.x + 1) / span) * 360 - 180
    const latNorth = mercYToLat(c.y / span)
    const latSouth = mercYToLat((c.y + 1) / span)
    const b = GLOBE_TILES.chinaBounds
    // 粗框预筛：框外必非中国（零点入多边形开销）
    if (
      lon1 < b.lonMin ||
      lon0 > b.lonMax ||
      latSouth > b.latMax ||
      latNorth < b.latMin
    ) {
      return 'global'
    }
    // 多边形未就绪：启发式"框内即中国"（就绪后精化回调一次性迁移）
    if (!provinces.length) return 'china'
    // 点多边形取瓦片中心（深缩级瓦片足够小，中心可代表；边境瓦片误路由
    // 幅度 ≤ 半瓦片宽，设计内取舍——缝合线两侧双源均有数据，仅样式差）
    const lonMid = ((c.x + 0.5) / span) * 360 - 180
    const latMid = mercYToLat((c.y + 0.5) / span)
    for (const p of provinces) {
      if (
        lonMid < p.lonMin ||
        lonMid > p.lonMax ||
        latMid < p.latMin ||
        latMid > p.latMax
      ) {
        continue
      }
      if (pointInRing(lonMid, latMid, p.outer)) return 'china'
    }
    return 'global'
  }

  return {
    region,
    active,
    attribution: () => {
      const parts: string[] = []
      for (const r of ['china', 'global'] as const) {
        const text = active(r).attribution
        if (!parts.includes(text)) parts.push(text)
      }
      return parts.join(' · ')
    },
    onRegionRefine: (cb) => {
      refineCb = cb
    },
  }
}
