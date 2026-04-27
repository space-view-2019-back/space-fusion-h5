import { onUnmounted, ref } from 'vue'

import { getUUID } from '@monorepo/utils'

/**
 * 表格悬停高亮 Hook - 优化版
 * 使用直接 DOM 操作代替大量 CSS 规则，解决超过 100 列/行时的卡顿问题
 */
export const useHoverHighlight = () => {
  // 高亮显示鼠标悬停单元格
  const hoveringRow = ref<number>(-1)
  const hoveringCol = ref<number>(-1)

  // 创建唯一ID，确保每个窗口实例互不干扰
  const uniqueId = `window-content-${getUUID()}`
  const rootClass = uniqueId

  // 缓存当前高亮的元素，用于快速移除类名
  let currentHoveredCells: HTMLElement[] = []

  // 批量更新状态的变量
  let pendingCol = -1
  let pendingRow = -1
  let rafId: number | null = null

  /**
   * 直接操作 DOM 添加/移除高亮样式
   * 性能：O(n) 其中 n 是当前行/列的单元格数量，而不是所有可能的规则数量
   */
  const applyHoverStyle = (columnIndex: number, rowIndex: number) => {
    // 移除之前的高亮
    currentHoveredCells.forEach((cell) => {
      cell.classList.remove('cell-hover')
    })
    currentHoveredCells = []

    // 如果是有效的索引，添加新的高亮
    if (columnIndex >= 0 && rowIndex >= 0) {
      // 使用唯一ID选择器，只查找当前窗口的单元格
      const colCells = document.querySelectorAll(
        `#${uniqueId} [data-col="${columnIndex}"]`
      ) as NodeListOf<HTMLElement>

      // 查找并高亮当前行的所有单元格
      const rowCells = document.querySelectorAll(
        `#${uniqueId} [data-row="${rowIndex}"]`
      ) as NodeListOf<HTMLElement>

      // 批量添加类名
      colCells.forEach((cell) => {
        cell.classList.add('cell-hover')
        currentHoveredCells.push(cell)
      })

      rowCells.forEach((cell) => {
        cell.classList.add('cell-hover')
        currentHoveredCells.push(cell)
      })
    }
  }

  const updateHoverStyle = (columnIndex: number, rowIndex: number) => {
    // 直接更新待处理的值
    pendingCol = columnIndex
    pendingRow = rowIndex

    // 如果已经有待处理的更新，不再创建新的
    if (rafId !== null) {
      return
    }

    // 使用 requestAnimationFrame 批量处理
    rafId = requestAnimationFrame(() => {
      // 只有当值真的改变时才更新
      if (
        hoveringCol.value !== pendingCol ||
        hoveringRow.value !== pendingRow
      ) {
        hoveringCol.value = pendingCol
        hoveringRow.value = pendingRow

        // 直接操作 DOM 而不是依赖 CSS 规则
        applyHoverStyle(pendingCol, pendingRow)
      }
      rafId = null
    })
  }

  const cellProps = ({
    columnIndex,
    rowIndex,
  }: {
    columnIndex: number
    rowIndex: number
  }) => {
    return {
      ['data-col']: columnIndex,
      ['data-row']: rowIndex,
      onMouseenter: () => {
        updateHoverStyle(columnIndex, rowIndex)
      },
      onMouseleave: () => {
        updateHoverStyle(-1, -1)
      },
    }
  }

  onUnmounted(() => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }
    // 清理所有高亮
    currentHoveredCells.forEach((cell) => {
      cell?.classList.remove('cell-hover')
    })
    currentHoveredCells = []
  })

  return {
    hoveringRow,
    hoveringCol,
    rootClass,
    uniqueId,
    cellProps,
  }
}
