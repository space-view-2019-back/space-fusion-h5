import { useElementSize } from '@vueuse/core'

import type { Ref } from 'vue'
import { onBeforeUnmount, ref } from 'vue'

const pad = (n: number) => String(n).padStart(2, '0')

/** 北京时间相对 UTC 的固定偏移（ms） */
const UTC8_MS = 8 * 3600 * 1000

/** 主刻度目标间距（px），实际间距恒等于该值，间隔随之自适应 */
const MAJOR_SPACING = 110

/** 每主刻度内的次刻度等分数 */
const SUBS_PER_MAJOR = 5

/** 最小可视时间窗口（min）：宽屏不放大间隔，保证刻度密度下限 */
const MIN_WINDOW_MINUTES = 45

/** 主刻度候选间隔（min）：5min ~ 1d，均能整除一天，保证整刻度对齐 */
const INTERVAL_MINUTES = [5, 10, 15, 30, 60, 120, 180, 360, 720, 1440]

/** 单帧最大刻度数兜底，防御异常宽度下的刻度爆炸 */
const MAX_TICKS = 240

/** 时间轴刻度（只读滚动刻度尺，指针恒居中标示"现在"） */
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
 * 时间轴刻度尺（替代 Cesium timeline 的刻度层，只读不可拖拽）
 *
 * - 主刻度间隔按容器宽度自适应（MAJOR_SPACING px 一档），
 *   在北京时间帧内对齐整数间隔，主刻度恒落在整点/整分
 * - 零点主刻度输出 MM-DD 日期标签（对应 Cesium 的跨日刻度行为）
 * - 每帧随 currentTime 重算，刻度从指针下方向左滚出；
 *   暂停时时间冻结则跳过重算（resize 仍由下一帧拾取新宽度）
 */
export const useTimelineScale = (deps: TimelineScaleDeps) => {
  /** 绑定到时间轴容器，useElementSize 提供响应式宽度 */
  const el = ref<HTMLElement | null>(null)
  const { width } = useElementSize(el)

  const ticks = ref<TimelineTick[]>([])

  /** 上一帧参数：时间/宽度均未变化时跳过重算，暂停态零开销 */
  let lastTime = -1
  let lastWidth = -1
  /** 当前刻度密度（px/ms），refresh 时更新，timeAtX 命中测试复用 */
  let pxPerMs = 0

  const refresh = () => {
    const w = width.value
    const now = deps.currentTime.value
    if (w === lastWidth && now === lastTime) return
    if (w <= 0) {
      ticks.value = []
      return
    }
    lastWidth = w
    lastTime = now

    const half = w / 2
    const majors = Math.max(2, Math.floor(w / MAJOR_SPACING))
    // 取满足最小可视窗口的最小候选间隔（min → ms）
    const intervalMin =
      INTERVAL_MINUTES.find((m) => majors * m >= MIN_WINDOW_MINUTES) ??
      INTERVAL_MINUTES[INTERVAL_MINUTES.length - 1]
    const interval = intervalMin * 60 * 1000
    const sub = interval / SUBS_PER_MAJOR
    pxPerMs = MAJOR_SPACING / interval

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

  const unsubTick = deps.onTick(refresh)
  onBeforeUnmount(unsubTick)

  return { el, ticks, timeAtX }
}
