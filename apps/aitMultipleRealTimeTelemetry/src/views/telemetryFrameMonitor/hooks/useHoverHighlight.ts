import { onUnmounted, ref } from 'vue'

import { getUUID } from '@monorepo/utils'

/**
 * 表格悬停高亮 Hook
 * 行列联动高亮，使用直接 DOM 操作保证高列数场景性能。
 */
export const useHoverHighlight = () => {
  const hoveringRow = ref<number>(-1)
  const hoveringCol = ref<number>(-1)

  const uniqueId = `frame-table-${getUUID()}`
  const rootClass = uniqueId

  let currentHoveredCells: HTMLElement[] = []
  let pendingCol = -1
  let pendingRow = -1
  let rafId: number | null = null

  const applyHoverStyle = (columnIndex: number, rowIndex: number) => {
    currentHoveredCells.forEach((cell) => {
      cell.classList.remove('cell-hover')
    })
    currentHoveredCells = []

    if (columnIndex < 0 || rowIndex < 0) return

    const colCells = document.querySelectorAll(
      `#${uniqueId} [data-col="${columnIndex}"]`
    ) as NodeListOf<HTMLElement>
    const rowCells = document.querySelectorAll(
      `#${uniqueId} [data-row="${rowIndex}"]`
    ) as NodeListOf<HTMLElement>

    colCells.forEach((cell) => {
      cell.classList.add('cell-hover')
      currentHoveredCells.push(cell)
    })

    rowCells.forEach((cell) => {
      cell.classList.add('cell-hover')
      currentHoveredCells.push(cell)
    })
  }

  const updateHoverStyle = (columnIndex: number, rowIndex: number) => {
    pendingCol = columnIndex
    pendingRow = rowIndex

    if (rafId !== null) return

    rafId = requestAnimationFrame(() => {
      if (hoveringCol.value !== pendingCol || hoveringRow.value !== pendingRow) {
        hoveringCol.value = pendingCol
        hoveringRow.value = pendingRow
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
  }) => ({
    ['data-col']: columnIndex,
    ['data-row']: rowIndex,
    onMouseenter: () => {
      updateHoverStyle(columnIndex, rowIndex)
    },
    onMouseleave: () => {
      updateHoverStyle(-1, -1)
    },
  })

  onUnmounted(() => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }
    currentHoveredCells.forEach((cell) => {
      cell?.classList.remove('cell-hover')
    })
    currentHoveredCells = []
  })

  return {
    rootClass,
    uniqueId,
    cellProps,
  }
}
