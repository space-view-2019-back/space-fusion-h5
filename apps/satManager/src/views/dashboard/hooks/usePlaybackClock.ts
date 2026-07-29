import { computed, type ComputedRef, onBeforeUnmount, ref, type Ref } from 'vue'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * 自定义播放时钟（替代 Cesium clockViewModel）
 *
 * 独立 rAF 循环推进模拟时间：currentTime += delta × multiplier。
 * Animation.vue 的交互事件（updateMultiplier/resetTime/pauseAnimation）
 * 由 EarthView 换绑到本时钟的 setMultiplier/reset/pause/resume。
 *
 * 卫星传播、基站扩散动画等订阅 onTick / 消费 currentTime。
 * 负倍率 = 时间倒流，不做守卫（与原 Cesium 版行为一致）。
 */
export const usePlaybackClock = (): {
  /** 模拟时间（ms 时间戳） */
  currentTime: Ref<number>
  /** 播放倍率，初始 1 */
  multiplier: Ref<number>
  /** 是否播放中，初始 true */
  shouldAnimate: Ref<boolean>
  /** ['YYYY-MM-DD', 'HH:mm:ss'] 北京时间，1Hz 节流更新 */
  dateTimeStrings: ComputedRef<[string, string]>
  /** 订阅每帧时间推进，返回反订阅函数 */
  onTick: (cb: (timeMs: number) => void) => () => void
  setMultiplier: (m: number) => void
  /** 直接跳转模拟时间（时间轴拖拽 scrub 用），不影响倍率与播放态 */
  seek: (timeMs: number) => void
  /** 拖拽 scrub 期间冻结自动推进，tick 照常分发（卫星跟随 scrub 时间） */
  setScrubbing: (active: boolean) => void
  pause: () => void
  resume: () => void
  reset: () => void
  dispose: () => void
} => {
  const currentTime = ref(Date.now())
  const multiplier = ref(1)
  const shouldAnimate = ref(true)
  /** 拖拽 scrub 标记：为 true 时 loop 不推进时间，由 seek 接管 */
  const scrubbing = ref(false)

  /** 秒级节流：仅整秒变化时刷新显示字符串 */
  const dateStr = ref('')
  const timeStr = ref('')
  let lastSecond = -1

  let rafId = 0
  let lastFrame = performance.now()
  let disposed = false

  const tickCallbacks: Array<(timeMs: number) => void> = []

  /** 格式化为北京时间（UTC+8），与原 Cesium 版 JulianDate.addHours(+8) 语义一致 */
  const refreshDateTimeStrings = () => {
    const sec = Math.floor(currentTime.value / 1000)
    if (sec === lastSecond) return
    lastSecond = sec
    const utc8 = new Date(currentTime.value + 8 * 3600 * 1000)
    dateStr.value = `${utc8.getUTCFullYear()}-${pad(utc8.getUTCMonth() + 1)}-${pad(utc8.getUTCDate())}`
    timeStr.value = `${pad(utc8.getUTCHours())}:${pad(utc8.getUTCMinutes())}:${pad(utc8.getUTCSeconds())}`
  }

  const loop = () => {
    if (disposed) return
    rafId = requestAnimationFrame(loop)
    const now = performance.now()
    const delta = now - lastFrame
    // 暂停/scrub 时冻结模拟时间，但持续跟踪 lastFrame，恢复时不跳变
    lastFrame = now
    if (shouldAnimate.value && !scrubbing.value) {
      currentTime.value += delta * multiplier.value
    }
    refreshDateTimeStrings()
    for (let i = 0; i < tickCallbacks.length; i++) {
      tickCallbacks[i](currentTime.value)
    }
  }

  const dateTimeStrings = computed<[string, string]>(() => [
    dateStr.value,
    timeStr.value,
  ])

  const onTick = (cb: (timeMs: number) => void) => {
    tickCallbacks.push(cb)
    return () => {
      const idx = tickCallbacks.indexOf(cb)
      if (idx > -1) tickCallbacks.splice(idx, 1)
    }
  }

  const setMultiplier = (m: number) => {
    multiplier.value = m
  }

  const seek = (timeMs: number) => {
    currentTime.value = timeMs
  }

  const setScrubbing = (active: boolean) => {
    scrubbing.value = active
  }

  const pause = () => {
    shouldAnimate.value = false
  }

  const resume = () => {
    shouldAnimate.value = true
  }

  /** 重置：模拟时间回到系统当前时间，倍率回 1，恢复播放 */
  const reset = () => {
    currentTime.value = Date.now()
    multiplier.value = 1
    shouldAnimate.value = true
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(rafId)
    tickCallbacks.length = 0
  }

  refreshDateTimeStrings()
  loop()

  onBeforeUnmount(dispose)

  return {
    currentTime,
    multiplier,
    shouldAnimate,
    dateTimeStrings,
    onTick,
    setMultiplier,
    seek,
    setScrubbing,
    pause,
    resume,
    reset,
    dispose,
  }
}
