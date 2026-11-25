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
      <template #cellSlot="{ row, column }">
        <span>{{ row[column.field] }}</span>
      </template>

      <template #editSlot="{ row, column }">
        <span>{{ formatCell(row, column.field) }}</span>
      </template>

      <template #headerSlot="{ column }">
        <span>{{ column.title }}</span>
      </template>
    </vxe-grid>
  </div>
</template>

<script setup lang="ts">
import { ConfigTypeEnum, DataTypeEnum } from '@bizOps/api/budgetConfig'
import { useElementSize } from '@vueuse/core'
import type { VxeGridInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, onMounted, ref } from 'vue'

import {
  getSubjectColumnCount,
  normalizeTableData,
  normalizeTitleList,
} from '../utils/schemeJson'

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

const findTitleByField = (field: string) => {
  const columnId = String(field || '').replace(/^col_/, '')
  return titleList.value.find((t) => String(t.columnId) === columnId)
}

const formatCell = (row: any, field: string) => {
  const title = findTitleByField(field)
  const value = row[field]
  if (value === '' || value === null || value === undefined) return ''
  if (title?.name === '完成率' || /完成率/.test(title?.name || '')) {
    const num = Number(value)
    if (Number.isNaN(num)) return ''
    return `${(num * 100).toFixed(2)}%`
  }
  if (title?.dataType === DataTypeEnum.BIG_DECIMAL) {
    const num = Number(value)
    if (Number.isNaN(num)) return value
    return num.toFixed(2)
  }
  return value
}

// 生成列配置：金额列按 groupName 做两级表头
const generateColumns = (list: any[]) => {
  const subjectColumnCount = getSubjectColumnCount(list)
  const subjectCols = list.slice(0, subjectColumnCount).map((title) => ({
    field: `col_${title.columnId}`,
    title: title.name,
    minWidth: 160,
    dataType: title.dataType,
    align: 'center' as const,
    slots: { default: 'cellSlot' },
  }))

  const amountTitles = list.slice(subjectColumnCount)
  const groups = new Map<string, any[]>()
  const ungrouped: any[] = []

  amountTitles.forEach((title) => {
    const leaf: any = {
      field: `col_${title.columnId}`,
      title: title.name,
      minWidth: 140,
      dataType: title.dataType,
      align: 'center' as const,
      slots: { default: 'editSlot' },
    }
    if (title.configType === ConfigTypeEnum.COPY) {
      leaf.slots = { ...leaf.slots, header: 'headerSlot' }
    }
    if (title.groupName) {
      if (!groups.has(title.groupName)) groups.set(title.groupName, [])
      groups.get(title.groupName)!.push(leaf)
    } else {
      ungrouped.push(leaf)
    }
  })

  const groupCols = Array.from(groups.entries()).map(
    ([groupName, children]) => ({
      title: groupName,
      align: 'center' as const,
      children,
    })
  )

  return [...subjectCols, ...groupCols, ...ungrouped]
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
      backgroundColor:
        'color-mix(in srgb, var(--el-color-success) 7%, transparent)',
    }
  }
  return null
}

const loadTableData = () => {
  if (props.schemeJson) {
    try {
      const info = JSON.parse(props.schemeJson)
      titleList.value = normalizeTitleList(info.titleList || [])
      tableData.value = normalizeTableData(
        info.tableData || [],
        titleList.value
      )
    } catch (error) {
      console.error('解析 schemeJson 失败:', error)
      titleList.value = []
      tableData.value = []
    }
  }
}

onMounted(loadTableData)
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
