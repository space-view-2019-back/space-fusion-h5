import { onMounted } from 'vue'

import { useParamQueryHook } from '@/store'

const PQStore = useParamQueryHook()

/**
 * 通过文本赛选元素 类名要精准
 */
export const getElementByText = (
  selector: string,
  text: string
): HTMLElement | null => {
  const elements = document.querySelectorAll(selector)
  for (let i = 0; i < elements.length; i++) {
    if (elements[i].textContent === text) {
      return elements[i] as HTMLElement
    }
  }
  return null
}

// 循环获取 高度
let time = -1
export const deepGetHeight = (domId: string, init: boolean = true) => {
  if (!PQStore.setContentHeight) return
  let expandTimer: any = 0
  if (init) {
    cancelAnimationFrame(expandTimer)
    time = new Date().getTime()
  }
  const height = document.getElementById(domId)?.clientHeight || 0

  PQStore.setContentHeight(height)
  if (time + 5000 < new Date().getTime()) {
    cancelAnimationFrame(expandTimer)
    return
  }
  expandTimer = requestAnimationFrame(deepGetHeight.bind(null, domId, false))

  // 获取当前时间
  time = new Date().getTime()
  cancelAnimationFrame(expandTimer)
  // 启动动画
  expandTimer = requestAnimationFrame(deepGetHeight.bind(null, domId, false))
}

// 循环获取宽度
export const deepGetWidth = (domId: string, init: boolean = true) => {
  if (!PQStore.setContentWidth) return
  let expandTimer: any = 0
  if (init) {
    cancelAnimationFrame(expandTimer)
    time = new Date().getTime()
  }
  const width = document.getElementById(domId)?.clientWidth || 0

  PQStore.setContentWidth(width)

  if (time + 3000 < new Date().getTime()) {
    cancelAnimationFrame(expandTimer)
    return
  }
  expandTimer = requestAnimationFrame(deepGetWidth.bind(null, domId, false))

  onMounted(() => {
    // 获取当前时间
    time = new Date().getTime()
    cancelAnimationFrame(expandTimer)
    // 启动动画
    expandTimer = requestAnimationFrame(deepGetWidth.bind(null, domId, false))
  })
}
