import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted } from 'vue'

import Emits from '@/utils/eventbus'

export const useSystemTime = () => {
  const app = useAppStore()

  let systemTimeTimer: any = null
  let isUnmounted = false
  let isPaused = false

  const getSystemTime = async () => {
    if (isUnmounted || isPaused) return
    const res = await app.getSystemTime()
    if (!res || isUnmounted || isPaused) {
      return
    }

    systemTimeTimer = setTimeout(() => {
      getSystemTime()
    }, 1000)
  }

  const pause = () => {
    isPaused = true
    if (systemTimeTimer) {
      clearTimeout(systemTimeTimer)
      systemTimeTimer = null
    }
  }

  const resume = () => {
    if (isUnmounted) return
    isPaused = false
    getSystemTime()
  }

  // 监听暂停/恢复事件
  Emits.$on('pauseSystemTime', pause)
  Emits.$on('resumeSystemTime', resume)

  onMounted(() => {
    getSystemTime()
  })

  onBeforeUnmount(() => {
    isUnmounted = true
    Emits.$off('pauseSystemTime')
    Emits.$off('resumeSystemTime')
    if (systemTimeTimer) {
      clearTimeout(systemTimeTimer)
      systemTimeTimer = null
    }
  })
}
