<template>
  <div class="budget-reporting-container" ref="containerRef">
    <vxe-grid
      ref="gridRef"
      v-bind="gridOptions"
      border
      stripe
      show-overflow
      :height="height"
    >
      <!-- 统一的单元格插槽 -->
      <template #cellSlot="{ row, column }">
        <span>{{ row[column.field] }}</span>
      </template>

      <!-- 编辑插槽 -->
      <template #editSlot="{ row, column }">
        <span>
          {{
            getColumnDataType(column.field) === DataTypeEnum.BIG_DECIMAL
              ? Number(row[column.field]).toFixed(6)
              : row[column.field]
          }}
        </span>
      </template>

      <!-- 列头插槽 -->
      <template #headerSlot="{ column }">
        <span>{{ column.title }}</span>
      </template>
    </vxe-grid>
  </div>
</template>

<script setup lang="ts">
import {
  BudgetTypeEnum,
  ConfigTypeEnum,
  DataTypeEnum,
} from '@bizOps/api/budgetConfig'
import { useElementSize } from '@vueuse/core'
import type { VxeGridInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, PropType, ref } from 'vue'

const props = defineProps({
  budgetType: {
    type: Number as PropType<BudgetTypeEnum>,
    required: true,
  },
  schemeJson: {
    type: String,
    required: true,
  },
})

const containerRef = ref<HTMLDivElement>()
const gridRef = ref<VxeGridInstance>()

const { height } = useElementSize(containerRef)

const titleList = ref<any[]>([])
const tableData = ref<any[]>([])

// 前4列需要特殊渲染
const specialColumnsCount = computed(() =>
  props.budgetType === BudgetTypeEnum.PROJECT ? 4 : 3
)

// 生成列配置
const generateColumns = (titleList: any[]) => {
  return titleList.map((title, index) => {
    const column: any = {
      field: `col_${title.columnId}`,
      title: title.name,
      minWidth: 190,
      dataType: title.dataType,
      align: 'center' as const,
    }

    // 前4列使用统一的插槽
    if (index < specialColumnsCount.value) {
      column.slots = { default: 'cellSlot' }
    } else {
      column.slots = { default: 'editSlot' }
    }

    if (title.configType === ConfigTypeEnum.COPY) {
      column.slots = {
        ...column.slots,
        header: 'headerSlot',
      }
    }

    return column
  })
}

// 计算合并单元格
const calculateMergeCellsV2 = (tableData: any[], titleList: any[]): any[] => {
  const merges: any[] = []
  if (!tableData || tableData.length === 0) return merges

  // 只对前4列（树形结构列）进行合并
  titleList.forEach((title) => {
    const columnId = title.columnId
    const colIndex = titleList.findIndex((t) => t.columnId === columnId)
    const columnLevel = parseInt(columnId)

    // 第5列及之后不合并
    if (columnLevel > 4) {
      return
    }

    // 按行遍历，查找连续相同值的行进行合并
    let i = 0
    while (i < tableData.length) {
      const row = tableData[i]
      const cellValue = row[`col_${columnId}`]

      // 如果值为空，跳过
      if (!cellValue) {
        i++
        continue
      }

      let rowspan = 1
      let j = i + 1

      // 向下查找连续相同值的行
      while (j < tableData.length) {
        const nextRow = tableData[j]
        const nextCellValue = nextRow[`col_${columnId}`]

        // 如果值不同，停止合并
        if (nextCellValue !== cellValue) {
          break
        }

        // 检查前面所有列的值是否也相同（保证在同一个父节点下）
        let sameParent = true
        for (let prevColLevel = 1; prevColLevel < columnLevel; prevColLevel++) {
          const prevColId = prevColLevel.toString()
          if (row[`col_${prevColId}`] !== nextRow[`col_${prevColId}`]) {
            sameParent = false
            break
          }
        }

        // 如果不在同一个父节点下，停止合并
        if (!sameParent) {
          break
        }

        // 继续合并
        rowspan++
        j++
      }

      // 如果合并的行数大于1，添加合并配置
      if (rowspan > 1) {
        merges.push({
          row: i,
          col: colIndex,
          rowspan: rowspan,
          colspan: 1,
        })
      }

      // 跳到下一个不同值的位置
      i = j
    }
  })

  return merges
}

// 合并单元格配置
const mergeCells = computed(() => {
  if (!titleList.value || tableData.value.length === 0) {
    return []
  }
  return calculateMergeCellsV2(tableData.value, titleList.value)
})

// Grid 配置
const gridOptions = computed(() => {
  if (!titleList.value) {
    return {
      data: [],
      columns: [],
      mergeCells: [],
    }
  }

  return {
    data: tableData.value,
    columns: generateColumns(titleList.value),
    mergeCells: mergeCells.value,
    border: true,
    stripe: true,
    align: 'center' as const,
    rowConfig: {
      useKey: true,
      keyField: '_uniqueId',
    },
    columnConfig: {
      resizable: true,
    },
    scrollY: {
      enabled: true,
    },
    cellStyle: cellStyle,
  }
})

const cellStyle: VxeTablePropTypes.CellStyle<any> = ({ row, column }) => {
  if (row[`${column.field}_isNew`]) {
    return {
      backgroundColor: '#04d86a11',
    }
  }
  return null
}

const loadTableData = () => {
  if (props.schemeJson) {
    try {
      const info = JSON.parse(props.schemeJson)
      titleList.value = info.titleList || []
      tableData.value = info.tableData || []
    } catch (error) {
      console.error('解析 schemeJson 失败:', error)
      titleList.value = []
      tableData.value = []
    }
  }
}

onMounted(loadTableData)

// 根据列的 field 获取对应的 dataType
const getColumnDataType = (field: string): DataTypeEnum | undefined => {
  const columnConfig = gridOptions.value.columns.find(
    (col: any) => col.field === field
  )
  return columnConfig?.dataType
}
</script>

<style lang="scss" scoped>
.budget-reporting-container {
  min-height: 300px;
  height: calc(100vh - 650px);
  overflow: hidden;
  border-radius: 8px;
  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin !important;
  }
}
</style>
