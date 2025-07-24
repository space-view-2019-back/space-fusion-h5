import { computed, nextTick, watch } from 'vue'

import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'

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

export const useTabs = () => {
  const RTTStore = useRealTimeTelemetryStore()
  // 已选参数
  const paramGroup = computed(() => {
    return RTTStore.packNodeItems
  })
  watch(
    [() => paramGroup.value, () => RTTStore.currentTab],

    () => {
      // 默认第一个
      if (paramGroup.value.length) {
        if (!RTTStore.currentTab || !RTTStore.packNodes[RTTStore.currentTab]) {
          if (!RTTStore.currentTab) {
            RTTStore.setCurrentTab(paramGroup.value[0].v)
            RTTStore.setPackType(paramGroup.value[0].type)
          }
        }
      }
    },
    { deep: true }
  )
}
