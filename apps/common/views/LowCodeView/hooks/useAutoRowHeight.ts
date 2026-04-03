import type { Ref } from 'vue'
import { nextTick, onUnmounted } from 'vue'

/**
 * vxe-table 自动行高同步 Hook
 * 解决自动行高时 fixed 列不对齐问题
 *
 * @param gridRef - vxe-grid 组件引用
 */
export function useAutoRowHeight(gridRef: Ref<any>) {
  // ResizeObserver 实例
  let resizeObserver: ResizeObserver | null = null

  /**
   * 同步固定列行高
   * 当主表格行高自动撑开后，调用此方法强制同步 fixed 列高度
   */
  const syncFixedRowHeight = () => {
    nextTick(() => {
      if (gridRef.value) {
        // 强制刷新列布局，同步 fixed 列高度
        if (typeof gridRef.value.refreshColumn === 'function') {
          gridRef.value.refreshColumn()
        }
        // 重新计算布局（部分版本可能没有此方法）
        if (typeof gridRef.value.syncUpdate === 'function') {
          gridRef.value.syncUpdate()
        }
      }
    })
  }

  /**
   * 初始化 ResizeObserver 监听表格行高变化
   * 自动监听所有单元格高度变化，实时同步 fixed 列
   */
  const initResizeObserver = () => {
    if (!gridRef.value) return

    const tableBody = gridRef.value.$el?.querySelector(
      '.vxe-table--body-wrapper'
    )
    if (!tableBody) return

    // 如果已存在，先清理再重新监听
    if (resizeObserver) {
      resizeObserver.disconnect()
    } else {
      resizeObserver = new ResizeObserver(() => {
        syncFixedRowHeight()
      })
    }

    // 监听每个单元格的高度变化
    const cells = tableBody.querySelectorAll('.vxe-body--column')
    cells.forEach((cell: Element) => {
      resizeObserver!.observe(cell)
    })
  }

  /**
   * 停止监听并清理资源
   */
  const stopResizeObserver = () => {
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
  }

  // 组件卸载时自动清理
  onUnmounted(() => {
    stopResizeObserver()
  })

  return {
    syncFixedRowHeight,
    initResizeObserver,
    stopResizeObserver,
  }
}