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
  BUDGET_AMOUNT_COLUMN_COUNT,
  ConfigTypeEnum,
  DataTypeEnum,
} from '@bizOps/api/budgetConfig'
import { useElementSize } from '@vueuse/core'
import type { VxeGridInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, ref } from 'vue'

const props = defineProps({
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

const getSubjectColumnCount = (list: any[]) =>
  Math.max((list?.length || 0) - BUDGET_AMOUNT_COLUMN_COUNT, 0)

// 生成列配置（按 titleList[].columnId 动态渲染）
const generateColumns = (list: any[]) => {
  const subjectColumnCount = getSubjectColumnCount(list)
  return list.map((title, index) => {
    const column: any = {
      field: `col_${title.columnId}`,
      title: title.name,
      minWidth: 190,
      dataType: title.dataType,
      align: 'center' as const,
    }

    if (index < subjectColumnCount) {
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

const calculateMergeCellsV2 = (data: any[], list: any[]): any[] => {
  const merges: any[] = []
  if (!data || data.length === 0) return merges

  const subjectColumnCount = getSubjectColumnCount(list)

  list.forEach((title, colIndex) => {
    const columnId = title.columnId
    const columnLevel = parseInt(String(columnId))

    if (colIndex >= subjectColumnCount) {
      return
    }

    let i = 0
    while (i < data.length) {
      const row = data[i]
      const cellValue = row[`col_${columnId}`]

      if (!cellValue) {
        i++
        continue
      }

      let rowspan = 1
      let j = i + 1

      while (j < data.length) {
        const nextRow = data[j]
        const nextCellValue = nextRow[`col_${columnId}`]

        if (nextCellValue !== cellValue) {
          break
        }

        let sameParent = true
        for (let prevColLevel = 1; prevColLevel < columnLevel; prevColLevel++) {
          const prevColId = prevColLevel.toString()
          if (row[`col_${prevColId}`] !== nextRow[`col_${prevColId}`]) {
            sameParent = false
            break
          }
        }

        if (!sameParent) {
          break
        }

        rowspan++
        j++
      }

      if (rowspan > 1) {
        merges.push({
          row: i,
          col: colIndex,
          rowspan: rowspan,
          colspan: 1,
        })
      }

      i = j
    }
  })

  return merges
}

const mergeCells = computed(() => {
  if (!titleList.value || tableData.value.length === 0) {
    return []
  }
  return calculateMergeCellsV2(tableData.value, titleList.value)
})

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
