import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted } from 'vue'

export const useSystemTime = () => {
  const app = useAppStore()

  let systemTimeTimer: any = null
  let isUnmounted = false

  const getSystemTime = async () => {
    if (isUnmounted) return
    const res = await app.getSystemTime()
    if (!res || isUnmounted) {
      return
    }

    systemTimeTimer = setTimeout(() => {
      getSystemTime()
    }, 1000)
  }

  onMounted(() => {
    getSystemTime()
  })

  onBeforeUnmount(() => {
    isUnmounted = true
    if (systemTimeTimer) {
      clearTimeout(systemTimeTimer)
      systemTimeTimer = null
    }
  })
}
