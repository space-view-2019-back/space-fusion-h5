import { nextTick, onBeforeUnmount, onMounted, watch, type Ref } from 'vue'

export interface AutoScrollOptions {
  /** 每秒滚动像素，越大越快 */
  pxPerSec?: number
  /** 到边界后停顿毫秒 */
  pauseAtEndMs?: number
  /** 是否循环 */
  loop?: boolean
  /**
   * down: 列表内容视觉上向下移动（默认）
   * up: 列表内容视觉上向上移动
   */
  direction?: 'down' | 'up'
}

/**
 * 容器自动滚动；悬停暂停。
 * resolveEl 可返回实际滚动节点（如 el-table 的滚动层）。
 */
export function useAutoScroll(
  rootRef: Ref<HTMLElement | null | undefined>,
  options: AutoScrollOptions = {},
  resolveEl?: (root: HTMLElement) => HTMLElement | null,
) {
  const pxPerSec = options.pxPerSec ?? 16
  const pauseAtEndMs = options.pauseAtEndMs ?? 800
  const loop = options.loop ?? true
  const direction = options.direction ?? 'down'

  let raf = 0
  let paused = false
  let waiting = false
  let lastTs = 0
  let el: HTMLElement | null = null
  let bindTarget: HTMLElement | null = null
  let inited = false

  function getEl() {
    if (!rootRef.value) return null
    if (resolveEl) return resolveEl(rootRef.value)
    return rootRef.value
  }

  function onEnter() {
    paused = true
  }
  function onLeave() {
    paused = false
  }

  function ensureStartPosition(target: HTMLElement) {
    if (inited) return
    const max = target.scrollHeight - target.clientHeight
    if (max <= 2) return
    // 内容下移：从底部开始往回滚；内容上移：从顶部开始往下滚
    target.scrollTop = direction === 'down' ? max : 0
    inited = true
  }

  function tick(ts: number) {
    if (!lastTs) lastTs = ts
    const dt = Math.min(48, ts - lastTs)
    lastTs = ts

    el = getEl()
    if (el && !paused && !waiting) {
      const max = el.scrollHeight - el.clientHeight
      if (max > 2) {
        ensureStartPosition(el)
        const delta = (pxPerSec * dt) / 1000
        if (direction === 'down') {
          // scrollTop 减小 → 内容视觉向下
          el.scrollTop -= delta
          if (el.scrollTop <= 1) {
            if (loop) {
              waiting = true
              window.setTimeout(() => {
                const cur = getEl()
                if (cur) cur.scrollTop = cur.scrollHeight - cur.clientHeight
                waiting = false
                lastTs = 0
              }, pauseAtEndMs)
            }
          }
        } else {
          // scrollTop 增大 → 内容视觉向上
          el.scrollTop += delta
          if (el.scrollTop >= max - 1) {
            if (loop) {
              waiting = true
              window.setTimeout(() => {
                const cur = getEl()
                if (cur) cur.scrollTop = 0
                waiting = false
                lastTs = 0
              }, pauseAtEndMs)
            }
          }
        }
      }
    }
    raf = requestAnimationFrame(tick)
  }

  function bindHover(target: HTMLElement | null) {
    if (bindTarget) {
      bindTarget.removeEventListener('mouseenter', onEnter)
      bindTarget.removeEventListener('mouseleave', onLeave)
    }
    bindTarget = target
    bindTarget?.addEventListener('mouseenter', onEnter)
    bindTarget?.addEventListener('mouseleave', onLeave)
  }

  async function setup() {
    inited = false
    await nextTick()
    for (let i = 0; i < 12; i++) {
      el = getEl()
      if (el && el.scrollHeight > el.clientHeight + 2) {
        ensureStartPosition(el)
        break
      }
      await new Promise((r) => setTimeout(r, 80))
    }
    bindHover(rootRef.value || null)
  }

  onMounted(() => {
    setup()
    raf = requestAnimationFrame(tick)
  })

  watch(rootRef, () => {
    setup()
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    bindHover(null)
  })
}

/** 在根节点内查找 el-table 可滚动层 */
export function resolveTableScrollEl(root: HTMLElement): HTMLElement | null {
  return (
    (root.querySelector('.el-scrollbar__wrap') as HTMLElement) ||
    (root.querySelector('.el-table__body-wrapper .el-scrollbar__wrap') as HTMLElement) ||
    (root.querySelector('.el-table__body-wrapper') as HTMLElement) ||
    root
  )
}
