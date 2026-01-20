import { useVirtualizer } from '@tanstack/vue-virtual'
import { computed, type ComputedRef, type Ref } from 'vue'

/**
 * 虚拟列表 Hook
 * @param scrollContainer 滚动容器 ref
 * @param list 列表数据（可以是 ref 或 computed）
 * @param itemSize 每个项目的高度（像素）
 * @param overscan 预渲染的项目数量，默认为 2
 * @returns 虚拟列表相关的响应式对象和方法
 */
export const useVirtualList = <T>(
  scrollContainer: Ref<HTMLElement | null | undefined>,
  list: Ref<T[]> | ComputedRef<T[]>,
  itemSize: number = 38,
  overscan: number = 2
) => {
  // 创建虚拟滚动器
  const virtualizer = useVirtualizer({
    get count() {
      return list.value.length
    },
    getScrollElement: () => scrollContainer.value || null,
    estimateSize: () => itemSize,
    overscan,
  })

  // 获取虚拟项目
  const virtualItems = computed(() => {
    return virtualizer.value.getVirtualItems()
  })

  // 获取总高度
  const totalSize = computed(() => {
    return virtualizer.value.getTotalSize()
  })

  return {
    virtualizer,
    virtualItems,
    totalSize,
  }
}

