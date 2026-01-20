import { computed, reactive, ref, watch } from 'vue'

/**
 * 单元格合并 Hook
 * 用于在表格上实现手动选中单元格并进行合并的功能
 */
export function useCellMerge(options: {
  tableData: any
  tableColumns: any
  mergeCells?: any
  onMergeChange?: (mergeCells: any[]) => void
  getTableRef?: () => any // 获取表格实例的方法
}) {
  const { tableData, tableColumns, onMergeChange, getTableRef } = options

  // ==================== 状态管理 ====================

  // 是否开启合并模式
  const isMergeMode = ref(false)

  // 选中的单元格范围 { startRow, startCol, endRow, endCol }
  const selectedRange = reactive({
    startRow: -1,
    startCol: -1,
    endRow: -1,
    endCol: -1,
  })

  // 是否正在拖拽选择
  const isDragging = ref(false)

  // 当前的合并配置列表
  const mergeList = ref<any[]>([])

  // 监听外部传入的 mergeCells 变化
  watch(
    () => options.mergeCells?.value,
    (newVal) => {
      if (newVal && Array.isArray(newVal) && newVal.length > 0) {
        mergeList.value = [...newVal]
      } else {
        mergeList.value = []
      }
    },
    { immediate: true, deep: true }
  )

  // 初始化时也设置一次
  if (options.mergeCells?.value && Array.isArray(options.mergeCells.value)) {
    mergeList.value = [...options.mergeCells.value]
  }

  // ==================== 计算属性 ====================

  /**
   * 网格行数（排除序号列和操作列）
   */
  const gridRows = computed(() => {
    return tableData.value?.length || 0
  })

  /**
   * 网格列数（包含序号列，但排除操作列）
   */
  const gridCols = computed(() => {
    return tableColumns.value?.map((i: any) => i.field) || 0
  })

  /**
   * 获取实际列配置（包含序号列，但排除操作列）
   */
  const dataColumns = computed(() => {
    return tableColumns.value || []
  })

  /**
   * 获取列宽信息（包含序号列）
   */
  const getColumnWidths = () => {
    if (!getTableRef) return []

    const tableRef = getTableRef()
    if (!tableRef) return []

    try {
      // 获取表格所有列的实际宽度
      const columns = tableRef.getColumns()
      return columns.map((col: any) => ({
        field: col.field,
        width: col.renderWidth || col.width || 100,
      }))
    } catch (error) {
      console.error('获取列宽失败:', error)
      return []
    }
  }

  /**
   * 获取单元格的显示值
   */
  const getCellValue = (row: number, col: number) => {
    if (!tableData.value || !dataColumns.value) return ''

    const rowData = tableData.value[row]
    if (!rowData) return ''

    const column = dataColumns.value[col]
    if (!column) return ''

    return rowData[column.field] || ''
  }

  /**
   * 是否有选中的单元格
   */
  const hasSelection = computed(() => {
    return (
      selectedRange.startRow >= 0 &&
      selectedRange.startCol >= 0 &&
      selectedRange.endRow >= 0 &&
      selectedRange.endCol >= 0
    )
  })

  /**
   * 当前选中的单元格数量
   */
  const selectedCellCount = computed(() => {
    if (!hasSelection.value) return 0
    const rowCount = Math.abs(selectedRange.endRow - selectedRange.startRow) + 1
    const colCount = Math.abs(selectedRange.endCol - selectedRange.startCol) + 1
    return rowCount * colCount
  })

  /**
   * 标准化选中范围（确保 start <= end）
   */
  const normalizedRange = computed(() => {
    if (!hasSelection.value) return null

    return {
      startRow: Math.min(selectedRange.startRow, selectedRange.endRow),
      endRow: Math.max(selectedRange.startRow, selectedRange.endRow),
      startCol: Math.min(selectedRange.startCol, selectedRange.endCol),
      endCol: Math.max(selectedRange.startCol, selectedRange.endCol),
    }
  })

  // ==================== 选中相关方法 ====================

  /**
   * 检查某个单元格是否在选中范围内
   */
  const isCellSelected = (row: number, col: number) => {
    if (!normalizedRange.value) return false

    return (
      row >= normalizedRange.value.startRow &&
      row <= normalizedRange.value.endRow &&
      col >= normalizedRange.value.startCol &&
      col <= normalizedRange.value.endCol
    )
  }

  /**
   * 检查某个单元格是否是拖拽起点或合并配置的起始单元格
   */
  const isCellStartingPoint = (row: number, col: number) => {
    // 检查是否是当前拖拽的起点
    if (selectedRange.startRow === row && selectedRange.startCol === col) {
      return true
    }

    // 检查是否是合并配置的起始单元格
    return mergeList.value.some(
      (merge) => merge.row === row && merge.col === col
    )
  }

  /**
   * 检查某个单元格是否被合并（非起始单元格）
   * 起始单元格不在被合并范围内，允许用户从合并区域的起始点开始拖动
   */
  const isCellMerged = (row: number, col: number) => {
    return mergeList.value.some((merge) => {
      // 检查是否在合并范围内
      const inRowRange =
        row >= merge.row && row < merge.row + (merge.rowspan || 1)
      const inColRange =
        col >= merge.col && col < merge.col + (merge.colspan || 1)
      // 如果在范围内且不是起始单元格，则被合并
      const isStartCell = row === merge.row && col === merge.col
      return inRowRange && inColRange && !isStartCell
    })
  }

  /**
   * 获取单元格的合并信息
   */
  const getCellMergeInfo = (row: number, col: number) => {
    return mergeList.value.find(
      (merge) => merge.row === row && merge.col === col
    )
  }

  /**
   * 开始选择单元格
   */
  const startSelection = (row: number, col: number) => {
    if (!isMergeMode.value) return

    isDragging.value = true
    selectedRange.startRow = row
    selectedRange.startCol = col
    selectedRange.endRow = row
    selectedRange.endCol = col
  }

  /**
   * 更新选择范围
   */
  const updateSelection = (row: number, col: number) => {
    if (!isDragging.value || !isMergeMode.value) return

    selectedRange.endRow = row
    selectedRange.endCol = col
  }

  /**
   * 结束选择
   */
  const endSelection = () => {
    isDragging.value = false
  }

  /**
   * 清除选择
   */
  const clearSelection = () => {
    selectedRange.startRow = -1
    selectedRange.startCol = -1
    selectedRange.endRow = -1
    selectedRange.endCol = -1
  }

  // ==================== 合并操作方法 ====================

  /**
   * 执行合并
   */
  const mergeCells = () => {
    if (!normalizedRange.value || selectedCellCount.value < 2) {
      return
    }

    const range = normalizedRange.value
    const rowspan = range.endRow - range.startRow + 1
    const colspan = range.endCol - range.startCol + 1

    // 找到与当前选中区域重叠的合并单元格
    const overlappingMerges: any[] = []
    const nonOverlappingMerges: any[] = []

    mergeList.value.forEach((merge) => {
      const mergeEndRow = merge.row + (merge.rowspan || 1) - 1
      const mergeEndCol = merge.col + (merge.colspan || 1) - 1

      // 检查是否有重叠
      const hasOverlap = !(
        range.endRow < merge.row ||
        range.startRow > mergeEndRow ||
        range.endCol < merge.col ||
        range.startCol > mergeEndCol
      )

      if (hasOverlap) {
        overlappingMerges.push(merge)
      } else {
        nonOverlappingMerges.push(merge)
      }
    })

    // 如果有重叠的合并单元格
    if (overlappingMerges.length > 0) {
      // 检查是否所有重叠的合并单元格都是从同一个起点开始的
      const allFromSameStart = overlappingMerges.every(
        (merge) => merge.row === range.startRow && merge.col === range.startCol
      )

      // 检查选中区域是否完全包含所有重叠的合并单元格
      const allFullyContained = overlappingMerges.every((merge) => {
        const mergeEndRow = merge.row + (merge.rowspan || 1) - 1
        const mergeEndCol = merge.col + (merge.colspan || 1) - 1
        return (
          merge.row >= range.startRow &&
          mergeEndRow <= range.endRow &&
          merge.col >= range.startCol &&
          mergeEndCol <= range.endCol
        )
      })

      // 如果满足扩展条件（从同一起点或完全包含），则删除重叠的合并区域
      if (allFromSameStart || allFullyContained) {
        mergeList.value = nonOverlappingMerges
        console.log('扩展已有合并区域，删除原有合并:', overlappingMerges)
      } else {
        // 否则提示冲突
        console.warn('选中区域与现有合并单元格冲突，无法合并')
        return
      }
    }

    // 添加新的合并配置
    const newMerge = {
      row: range.startRow,
      col: range.startCol,
      rowspan,
      colspan,
    }

    mergeList.value.push(newMerge)
    clearSelection()

    // 触发回调
    onMergeChange?.(mergeList.value)
  }

  /**
   * 取消合并（取消选中区域内的所有合并）
   */
  const unMergeCells = () => {
    if (!normalizedRange.value) return

    const range = normalizedRange.value

    // 找到与选中区域重叠的合并单元格
    mergeList.value = mergeList.value.filter((merge) => {
      const mergeEndRow = merge.row + (merge.rowspan || 1) - 1
      const mergeEndCol = merge.col + (merge.colspan || 1) - 1

      // 检查是否有重叠
      const hasOverlap = !(
        range.endRow < merge.row ||
        range.startRow > mergeEndRow ||
        range.endCol < merge.col ||
        range.startCol > mergeEndCol
      )

      return !hasOverlap
    })

    clearSelection()

    // 触发回调
    onMergeChange?.(mergeList.value)
  }

  /**
   * 清除所有合并
   */
  const clearAllMerges = () => {
    mergeList.value = []
    clearSelection()
    onMergeChange?.(mergeList.value)
  }

  /**
   * 切换合并模式
   */
  const toggleMergeMode = () => {
    isMergeMode.value = !isMergeMode.value
    if (!isMergeMode.value) {
      clearSelection()
      isDragging.value = false
    }
  }

  // ==================== 导出 ====================

  return {
    // 状态
    isMergeMode,
    isDragging,
    selectedRange,
    mergeList,

    // 计算属性
    gridRows,
    gridCols,
    dataColumns,
    hasSelection,
    selectedCellCount,
    normalizedRange,

    // 方法
    isCellSelected,
    isCellStartingPoint,
    isCellMerged,
    getCellMergeInfo,
    getCellValue,
    getColumnWidths,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    mergeCells,
    unMergeCells,
    clearAllMerges,
    toggleMergeMode,
  }
}
