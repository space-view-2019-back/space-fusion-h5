<template>
  <div
    ref="scrollContainer"
    class="virtual-scroller"
    :style="{ height: containerHeight + 'px' }"
    @scroll="handleScroll"
  >
    <!-- 占位元素，用于撑开总高度 -->
    <div :style="{ height: totalHeight + 'px', position: 'relative' }">
      <!-- 可视区域内的元素 -->
      <div
        v-for="item in visibleItems"
        :key="item.index"
        :ref="(el) => setItemRef(el, item.index)"
        :style="{
          position: 'absolute',
          top: item.top + 'px',
          left: 0,
          right: 0,
          zIndex: 1,
        }"
      >
        <slot :item="item.data" :index="item.index"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  watch,
} from 'vue'

import eventbus from '@/utils/eventbus'

interface Props {
  items: any[]
  estimatedItemHeight?: number
  containerHeight: number
  overscan?: number
}

const props = withDefaults(defineProps<Props>(), {
  estimatedItemHeight: 100,
  overscan: 5,
})

const scrollContainer = ref<HTMLElement>()
const scrollTop = ref(0)
const itemHeights = ref<Map<number, number>>(new Map())
const itemOffsets = ref<number[]>([])
const itemRefs = ref<Map<number, HTMLElement>>(new Map())

// 计算每个项目的偏移量
const calculateOffsets = () => {
  const offsets: number[] = []
  let offset = 0

  for (let i = 0; i < props.items.length; i++) {
    offsets[i] = offset
    const height = itemHeights.value.get(i) || props.estimatedItemHeight
    offset += height
  }

  itemOffsets.value = offsets
}

// 总高度
const totalHeight = computed(() => {
  const lastIndex = props.items.length - 1
  if (lastIndex < 0) return 0

  const lastOffset = itemOffsets.value[lastIndex] || 0
  const lastHeight =
    itemHeights.value.get(lastIndex) || props.estimatedItemHeight
  return lastOffset + lastHeight
})

// 找到可视区域的起始索引
const getStartIndex = () => {
  let low = 0
  let high = props.items.length - 1

  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const offset = itemOffsets.value[mid] || 0

    if (offset <= scrollTop.value) {
      low = mid + 1
    } else {
      high = mid - 1
    }
  }

  return Math.max(0, high - props.overscan)
}

// 找到可视区域的结束索引
const getEndIndex = (startIndex: number) => {
  let endIndex = startIndex
  let currentOffset = itemOffsets.value[startIndex] || 0

  while (
    endIndex < props.items.length &&
    currentOffset < scrollTop.value + props.containerHeight
  ) {
    const height = itemHeights.value.get(endIndex) || props.estimatedItemHeight
    currentOffset += height
    endIndex++
  }

  return Math.min(props.items.length - 1, endIndex + props.overscan)
}

// 可视区域内的项目
const visibleItems = computed(() => {
  if (!props.items.length) return []

  const startIndex = getStartIndex()
  const endIndex = getEndIndex(startIndex)

  const items = []
  for (let i = startIndex; i <= endIndex; i++) {
    items.push({
      index: i,
      data: props.items[i],
      top: itemOffsets.value[i] || 0,
    })
  }

  return items
})

// 处理滚动事件
const handleScroll = (e: Event) => {
  const target = e.target as HTMLElement
  scrollTop.value = target.scrollTop
}

// 设置项目元素引用
const setItemRef = (el: HTMLElement | null, index: number) => {
  if (el) {
    itemRefs.value.set(index, el)
  } else {
    itemRefs.value.delete(index)
  }
}

// 测量元素高度
const measureItemHeights = async () => {
  await nextTick()

  let hasChanged = false

  // 强制触发响应式更新，确保visibleItems重新计算
  scrollTop.value = scrollContainer.value?.scrollTop || 0

  await nextTick()

  itemRefs.value.forEach((el, index) => {
    if (el) {
      const height = el.offsetHeight
      const oldHeight = itemHeights.value.get(index)

      if (oldHeight !== height) {
        itemHeights.value.set(index, height)
        hasChanged = true
      }
    }
  })

  if (hasChanged) {
    calculateOffsets()
  }

  return hasChanged
}

// 预加载目标区域的元素
const preloadTargetArea = async (targetIndex: number) => {
  if (!scrollContainer.value) return

  // 临时调整scrollTop以确保目标区域被渲染
  const estimatedOffset = targetIndex * props.estimatedItemHeight
  const originalScrollTop = scrollContainer.value.scrollTop

  // 先滚动到大概位置，让目标元素进入渲染范围
  scrollTop.value = estimatedOffset

  await nextTick()

  // 测量新渲染的元素
  await measureItemHeights()

  // 恢复原始滚动位置
  scrollTop.value = originalScrollTop

  await nextTick()
}

// 滚动到指定项目
const scrollToItem = async (
  index: number,
  behavior: ScrollBehavior = 'smooth',
  maxRetries: number = 3
) => {
  if (!scrollContainer.value || index < 0 || index >= props.items.length) return

  // 预加载目标区域
  await preloadTargetArea(index)

  // 递归滚动函数，确保一次到位
  const performScroll = async (attempt: number = 0): Promise<void> => {
    // 强制更新偏移量计算
    calculateOffsets()

    const targetOffset = itemOffsets.value[index] || 0
    const currentScrollTop = scrollContainer.value!.scrollTop

    // 滚动到目标位置
    scrollContainer.value!.scrollTo({ top: targetOffset })

    // 等待DOM更新和滚动完成
    await nextTick()
    await new Promise((resolve) => {
      if (behavior === 'smooth' && attempt === 0) {
        // 平滑滚动需要等待动画完成
        setTimeout(resolve, 10)
      } else {
        setTimeout(resolve, 10)
      }
    })

    // 测量新渲染的元素高度
    const heightsChanged = await measureItemHeights()

    // 重新计算偏移量
    if (heightsChanged) {
      calculateOffsets()
    }

    const newTargetOffset = itemOffsets.value[index] || 0
    const actualScrollTop = scrollContainer.value!.scrollTop
    const tolerance = 10 // 容差值

    // 检查是否需要重新滚动
    const isCloseEnough =
      Math.abs(actualScrollTop - newTargetOffset) <= tolerance
    const hasSignificantChange =
      Math.abs(newTargetOffset - targetOffset) > tolerance

    if (!isCloseEnough && hasSignificantChange && attempt < maxRetries) {
      // 如果位置不准确且偏移量有显著变化，则重试
      await performScroll(attempt + 1)
    } else {
      console.log('滚动完成')
      eventbus.$emit('scroll-end')
    }
  }

  await performScroll()
}

// 暴露方法给父组件
defineExpose({
  scrollToItem,
})

// 监听数据变化
watch(
  () => props.items,
  () => {
    itemHeights.value.clear()
    calculateOffsets()
  },
  { immediate: true }
)

// 组件更新后测量高度
onUpdated(() => {
  measureItemHeights()
})

onMounted(() => {
  calculateOffsets()
  measureItemHeights()
})
onBeforeUnmount(() => {
  eventbus.$off('scroll-end')
})
</script>

<style scoped>
.virtual-scroller {
  overflow-y: auto;
  overflow-x: hidden;
}

.virtual-scroller::-webkit-scrollbar {
  width: 8px;
}

.virtual-scroller::-webkit-scrollbar-track {
  background: var(--fill-light);
  border-radius: 4px;
}

.virtual-scroller::-webkit-scrollbar-thumb {
  background: var(--text-placeholder);
  border-radius: 4px;
}

.virtual-scroller::-webkit-scrollbar-thumb:hover {
  background: var(--text-placeholder);
}
</style>
