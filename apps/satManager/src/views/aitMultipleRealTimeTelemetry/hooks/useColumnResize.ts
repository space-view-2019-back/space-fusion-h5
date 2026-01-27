import { h, onUnmounted, ref } from 'vue'

/**
 * 列宽调整 Hook
 */
export const useColumnResize = () => {
  // 列宽存储
  const columnWidths = ref<{ [key: string]: number }>({
    'column-n-1': 50,
    code: 80,
    name: 200,
  })

  // 列宽拖动状态
  const resizing = ref<{
    columnKey: string
    startX: number
    startWidth: number
  } | null>(null)

  // 开始拖动
  const startResize = (
    e: MouseEvent,
    columnKey: string,
    currentWidth: number
  ) => {
    e.preventDefault()
    e.stopPropagation()
    resizing.value = {
      columnKey,
      startX: e.clientX,
      startWidth: currentWidth,
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', stopResize)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }

  // 拖动中
  const handleMouseMove = (e: MouseEvent) => {
    if (!resizing.value) return

    const diff = e.clientX - resizing.value.startX
    const newWidth = Math.max(50, resizing.value.startWidth + diff) // 最小宽度50px

    columnWidths.value[resizing.value.columnKey] = newWidth
  }

  // 停止拖动
  const stopResize = () => {
    resizing.value = null
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', stopResize)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  // 创建可拖动的表头渲染器
  const createResizableHeader = (
    title: string | any,
    columnKey: string,
    isCustom = false
  ) => {
    return () => {
      console.log('🔧 创建表头:', columnKey)
      // 如果是自定义渲染函数，需要调用它；否则创建简单的 span 元素
      const headerContent =
        typeof title === 'function' ? title() : h('span', {}, title)
      const resizeHandle = h('div', {
        class: 'column-resize-handle',
        onMousedown: (e: MouseEvent) =>
          startResize(e, columnKey, columnWidths.value[columnKey]),
      })

      const wrapper = h(
        'div',
        {
          class: 'resizable-header-wrapper',
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            width: '100%',
            height: '100%',
          },
        },
        [headerContent, resizeHandle]
      )

      console.log('✅ 包装器已创建:', wrapper)
      return wrapper
    }
  }

  // 初始化卫星列的宽度
  const initSatelliteColumnWidth = (satelliteId: string) => {
    const key = `satelliteId_${satelliteId}`
    if (!columnWidths.value[key]) {
      columnWidths.value[key] = 160
    }
  }

  // 组件卸载时清理事件监听器
  onUnmounted(() => {
    if (resizing.value) {
      stopResize()
    }
  })

  return {
    columnWidths,
    createResizableHeader,
    initSatelliteColumnWidth,
  }
}
