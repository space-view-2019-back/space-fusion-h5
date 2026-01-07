import { ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

/**
 * 表格滚动管理 Hook
 */
export const useTableScroll = (TableRef: any) => {
  const AITStore = aitMultipleRealTimeTelemetryStore()

  // 记录滚动位置
  const scrollTop = ref(0)

  // 滚动事件处理
  const scrollChange = (data: any) => {
    scrollTop.value = data.scrollTop
  }

  // 处理动态插槽缓存 + 虚拟滚动的数据展示异常
  const handleScrollToTop = () => {
    setTimeout(() => {
      if (TableRef.value) {
        TableRef.value.scrollToTop(scrollTop.value + 1)

        setTimeout(() => {
          TableRef.value.scrollToTop(scrollTop.value - 1)
        }, 1)
      } else {
        return handleScrollToTop()
      }
    }, 1)
  }

  // 监听刷新计数器
  watch(
    [() => AITStore.refreshCounter],
    () => {
      handleScrollToTop()
    },
    {
      deep: true,
      immediate: true,
    }
  )

  return {
    scrollTop,
    scrollChange,
    handleScrollToTop,
  }
}

