import { useAppStore } from '@common/store'

import { onBeforeUnmount, onMounted } from 'vue'

export const useSystemTime = () => {
  const app = useAppStore()

  let systemTimeTimer: any = null

  const getSystemTime = async () => {
    const res = await app.getSystemTime()
    if (!res) {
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
    if (systemTimeTimer) {
      clearTimeout(systemTimeTimer)
      systemTimeTimer = null
    }
  })
}
