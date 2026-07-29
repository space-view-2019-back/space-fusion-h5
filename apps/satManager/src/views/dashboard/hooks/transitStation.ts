/**
 * 过境圈次 ↔ 地面站 反查纯模块
 *
 * 业务铁律：一个圈次条目 = 一颗卫星 + 一个服务器指定地面站
 * （planList 项的 stationInfo 即指定站描述串，禁用客户端仰角全扫路线）。
 * Nav 自动并选与 useTransitLink 共用本模块，保证两侧匹配行为恒等（DRY 单一来源）。
 */

/** 过境活跃项（eventbus 'transitActiveChange' 载荷项） */
export interface TransitActiveItem {
  /** 圈次 id（链路唯一键） */
  id: string
  satelliteId: string
  satelliteName: string
  /** 地面站描述串（服务器计划指定，反查输入） */
  stationInfo: string
}

interface TransitTimeLike {
  actualStartTime?: string | null
  actualEndTime?: string | null
}

/**
 * 过境判定（业务口径与 Right.vue findTargetTransitIndex /
 * TransitInformation.vue getTimeDesc 一致）：已实际开始且未实际结束
 */
export const isActiveTransit = (t: TransitTimeLike): boolean =>
  !!t.actualStartTime && !t.actualEndTime

/** 宽松归一：去首尾空白、内部空白压缩、转小写（保留括号后缀，供精确同一判定） */
export const normalizeLoose = (s: string): string =>
  s.trim().replace(/\s+/g, '').toLowerCase()

/**
 * 强归一：宽松归一 + 去全/半角括号后缀（仅限模糊兜底级使用——
 * 精确级禁用，否则 '精河站-7.5(2号)' 与 '精河站-7.5' 撞键互串）
 * 例：'三亚站（18米） ' → '三亚站'
 */
export const normalizeStationName = (s: string): string =>
  normalizeLoose(s).replace(/\s*[（(][^（）()]*[）)]\s*$/g, '')

/** stationInfo 常见多站并列分隔符 */
const STATION_INFO_SEPARATORS = /[,，、/;；|]+/

/**
 * 反查地面站（三级匹配，首个命中级即返回）：
 * ① 原文精确（整体 → 分段；不剥括号后缀，全同站名绝对优先）
 * ② 强归一精确（剥尾括号后缀桥接，如 '三亚站（18米）' → '三亚站'）
 * ③ 双向 includes 兜底：按重合比择优（最具体站名胜出，修复
 *    '精河站-7.5_2号' 被短名前缀 '精河站-7.5' 按列表序抢占的误配）
 */
export const matchStation = <T extends { name?: string | null }>(
  stationInfo: string | null | undefined,
  stations: Iterable<T>
): T | null => {
  if (!stationInfo) return null
  const list = Array.isArray(stations) ? stations : Array.from(stations)

  // 匹配键序列：整体优先、分段随后（无分隔符时整体与首段去重同一）
  const keys = [
    ...new Set(
      [stationInfo, ...stationInfo.split(STATION_INFO_SEPARATORS)]
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ]

  const findExact = (norm: (s: string) => string, key: string) =>
    list.find((s) => norm(s.name ?? '') === key)

  // ① 原文精确
  for (const key of keys) {
    const hit = findExact(normalizeLoose, normalizeLoose(key))
    if (hit) return hit
  }

  // ② 强归一精确
  for (const key of keys) {
    const normKey = normalizeStationName(key)
    if (!normKey) continue
    const hit = findExact(normalizeStationName, normKey)
    if (hit) return hit
  }

  // ③ 双向 includes 兜底（重合比 = 短串长 / 长串长，最高者胜出）
  let best: T | null = null
  let bestRatio = 0
  for (const key of keys) {
    const part = normalizeStationName(key)
    if (!part) continue
    for (const s of list) {
      const n = normalizeStationName(s.name ?? '')
      if (!n || !(n.includes(part) || part.includes(n))) continue
      const ratio =
        Math.min(n.length, part.length) / Math.max(n.length, part.length)
      if (ratio > bestRatio) {
        bestRatio = ratio
        best = s
      }
    }
  }
  return best
}

/** 自动并选引用计数表：stationId → 绑定圈次 id 集（Nav 跨事件持有，程序并入站的唯一账本） */
export type AutoSelectRefs = Map<string, Set<string>>

/**
 * 自动并选差集协调（Nav.vue 专用，transitActiveChange 以活跃圈次集为唯一真相源调用）：
 * ① 修剪非活跃圈次的引用（过境结束/卫星反选即出账）；
 * ② 活跃圈次加引用：站未选 → 程序首次并入（建账 + 返回并入路径）；
 *    已选且已追踪 → 仅加引用（同站多圈次引用计数）；
 *    已选未追踪 → 用户手动勾选，不建账（程序绝不减选用户手选站）；
 * ③ 引用归零的追踪站（绑定圈次全部结束）→ 返回减选 id 并销账。
 * 返回增/减指令，级联选择与事件发射由调用方施加。
 */
export const reconcileStationAutoSelect = <
  T extends { id?: string; providerId?: string; name?: string | null },
>(opts: {
  selectedIds: Iterable<string>
  activeItems: readonly TransitActiveItem[]
  stations: Iterable<T>
  refs: AutoSelectRefs
}): { addPaths: [string, string][]; removeIds: string[] } => {
  const { selectedIds, activeItems, stations, refs } = opts
  const selected = new Set(selectedIds)
  const addPaths: [string, string][] = []

  // ① 修剪：清除已不活跃的圈次引用
  const activeIds = new Set(activeItems.map((i) => i.id))
  refs.forEach((transits) => {
    transits.forEach((tid) => {
      if (!activeIds.has(tid)) transits.delete(tid)
    })
  })

  // ② 加引用 + 并入（matchStation 与 useTransitLink 侧同源，匹配行为恒等）
  const list = Array.isArray(stations) ? stations : Array.from(stations)
  activeItems.forEach((item) => {
    const st = matchStation(item.stationInfo, list)
    if (!st?.id || !st.providerId) return
    const tracked = refs.get(st.id)
    if (tracked) {
      tracked.add(item.id)
    } else if (!selected.has(st.id)) {
      refs.set(st.id, new Set([item.id]))
      selected.add(st.id)
      addPaths.push([st.providerId, st.id])
    }
  })

  // ③ 归零追踪站 → 减选销账
  const removeIds: string[] = []
  refs.forEach((transits, stationId) => {
    if (transits.size > 0) return
    refs.delete(stationId)
    if (selected.has(stationId)) removeIds.push(stationId)
  })

  return { addPaths, removeIds }
}
