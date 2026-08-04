import { useElementSize } from '@vueuse/core'

import type { Ref } from 'vue'
import { onBeforeUnmount, ref } from 'vue'

const pad = (n: number) => String(n).padStart(2, '0')

/** 北京时间相对 UTC 的固定偏移（ms） */
const UTC8_MS = 8 * 3600 * 1000

/** 主刻度间距下限（px）：间隔选取保证间距不低于该值，避免缩放后刻度稀疏难读 */
const MIN_MAJOR_SPACING = 90

/** 每主刻度内的次刻度等分数 */
const SUBS_PER_MAJOR = 5

/** 可视窗口档位（min）：滚轮缩放的步进序列，默认 45 沿用旧版基线，细至分钟级微调、粗至两日总览 */
const WINDOW_MINUTES = [5, 10, 15, 30, 45, 60, 120, 180, 360, 720, 1440, 2880]

/** 默认可视窗口档位索引（45min），对齐旧版 MIN_WINDOW_MINUTES 基线 */
const DEFAULT_WINDOW_INDEX = 4

/** 主刻度候选间隔（min）：1min ~ 1d，均能整除一天，保证整刻度对齐 */
const INTERVAL_MINUTES = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720, 1440]

/** 单帧最大刻度数兜底，防御异常宽度下的刻度爆炸 */
const MAX_TICKS = 240

/** 时间轴刻度（滚动刻度尺 + 滚轮缩放，指针恒居中标示"现在"） */
export interface TimelineTick {
  /** 刻度时间（北京帧毫秒戳），作为 v-for key 与整刻度判定依据 */
  t: number
  /** 距容器左缘的像素位置 */
  x: number
  /** 是否主刻度 */
  major: boolean
  /** 主刻度标签：MM-DD HH:mm（月日在前）；次刻度为空串 */
  label: string
  /** 是否零点日期刻度（跨日标记，高亮色） */
  isDate: boolean
}

interface TimelineScaleDeps {
  /** 模拟时间（ms 时间戳），来自 usePlaybackClock */
  currentTime: Ref<number>
  /** 每帧回调订阅器，来自 usePlaybackClock */
  onTick: (cb: (timeMs: number) => void) => () => void
}

/**
 * 时间轴刻度尺（替代 Cesium timeline 的刻度层；scrub 由 EarthView seek，
 * 本层只提供刻度渲染与像素↔时间换算）
 *
 * - 可视窗口按 WINDOW_MINUTES 档位缩放（Cesium Timeline "Wheel-spin — Zoom"），
 *   pxPerMs 由窗口档位直接决定，拖拽密度与 timeAtX 同源
 * - 主刻度取间距 ≥ MIN_MAJOR_SPACING 的最小候选间隔，在北京时间帧内
 *   对齐整数间隔，主刻度恒落在整点/整分
 * - 零点主刻度输出 MM-DD 日期标签（对应 Cesium 的跨日刻度行为）
 * - 每帧随 currentTime 重算，刻度从指针下方向左滚出；
 *   暂停时时间冻结则跳过重算（缩放/resize 主动触发重算）
 */
export const useTimelineScale = (deps: TimelineScaleDeps) => {
  /** 绑定到时间轴容器，useElementSize 提供响应式宽度 */
  const el = ref<HTMLElement | null>(null)
  const { width } = useElementSize(el)

  const ticks = ref<TimelineTick[]>([])

  /** 上一帧参数：时间/宽度/缩放档位均未变化时跳过重算，暂停态零开销 */
  let lastTime = -1
  let lastWidth = -1
  let lastWindowIndex = -1
  /** 当前缩放档位索引（WINDOW_MINUTES），滚轮缩放步进 */
  let windowIndex = DEFAULT_WINDOW_INDEX
  /** 当前刻度密度（px/ms），refresh 时更新，timeAtX 命中测试与拖拽换算共用 */
  let pxPerMs = 0

  const refresh = () => {
    const w = width.value
    const now = deps.currentTime.value
    if (w === lastWidth && now === lastTime && windowIndex === lastWindowIndex)
      return
    if (w <= 0) {
      ticks.value = []
      return
    }
    lastWidth = w
    lastTime = now
    lastWindowIndex = windowIndex

    const half = w / 2
    const windowMin = WINDOW_MINUTES[windowIndex]
    // 可视窗口 ≡ 容器宽度：缩放档位直接决定刻度密度
    pxPerMs = w / (windowMin * 60 * 1000)
    // 主刻度间隔：间距 ≥ 下限的最小候选（min → ms）
    const intervalMin =
      INTERVAL_MINUTES.find(
        (m) => m * 60 * 1000 * pxPerMs >= MIN_MAJOR_SPACING
      ) ?? INTERVAL_MINUTES[INTERVAL_MINUTES.length - 1]
    const interval = intervalMin * 60 * 1000
    const sub = interval / SUBS_PER_MAJOR

    // 北京时间帧内对齐整数间隔（UTC+8 偏移为整小时，整点/整分/零点判定不受影响）
    const localNow = now + UTC8_MS
    const first = Math.ceil((localNow - half / pxPerMs) / sub) * sub
    const last = localNow + half / pxPerMs

    const next: TimelineTick[] = []
    for (let t = first; t <= last && next.length < MAX_TICKS; t += sub) {
      const major = t % interval === 0
      const d = new Date(t)
      // 零点刻度保留跨日高亮标记（琥珀色），与常规刻度拉开层级
      const isDate = major && d.getUTCHours() === 0 && d.getUTCMinutes() === 0
      next.push({
        t,
        x: half + (t - localNow) * pxPerMs,
        major,
        label: major
          ? `${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
          : '',
        isDate,
      })
    }
    ticks.value = next
  }

  /**
   * 像素 → 模拟时间命中测试（拖拽 scrub 用）：
   * 指针恒居中，x 相对中心的偏移按当前刻度密度折算为时间偏移。
   * 刻度尚未就绪（pxPerMs 为 0）时回退当前时间，避免除零。
   */
  const timeAtX = (xLocalPx: number): number => {
    if (pxPerMs <= 0) return deps.currentTime.value
    return deps.currentTime.value + (xLocalPx - width.value / 2) / pxPerMs
  }

  /**
   * 滚轮缩放步进（Cesium Timeline "Wheel-spin — Zoom"）：
   * steps > 0 缩小（窗口变大、刻度变疏），steps < 0 放大，钳制在档位边界。
   * 暂停时时间冻结、onTick 的重算会被跳过，故此处主动 refresh
   */
  const zoom = (steps: number) => {
    const next = Math.min(
      WINDOW_MINUTES.length - 1,
      Math.max(0, windowIndex + steps)
    )
    if (next === windowIndex) return
    windowIndex = next
    refresh()
  }

  /** 恢复默认可视窗口（时间重置时联动） */
  const resetZoom = () => {
    if (windowIndex === DEFAULT_WINDOW_INDEX) return
    windowIndex = DEFAULT_WINDOW_INDEX
    refresh()
  }

  /** 每像素毫秒数（锚点式拖拽 scrub 换算用），刻度未就绪时为 0 */
  const msPerPx = () => (pxPerMs > 0 ? 1 / pxPerMs : 0)

  const unsubTick = deps.onTick(refresh)
  onBeforeUnmount(unsubTick)

  return { el, ticks, timeAtX, msPerPx, zoom, resetZoom }
}
