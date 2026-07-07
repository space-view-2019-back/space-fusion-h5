<template>
  <div class="table-container" ref="tableContainerRef">
    <vxe-grid
      ref="gridRef"
      v-bind="gridOptions"
      :height="height - 10"
      :export-config="{
        data: exportData,
      }"
      :loading="tableLoading"
      @cell-click="handleCellClick"
    >
      <!-- 数据来源 -->
      <template #data_source="{ row }">
        <Button
          :type="DATA_SOURCE_MAP[row.data_source]?.type"
          size="small"
          link
        >
          {{ DATA_SOURCE_MAP[row.data_source]?.label }}
        </Button>
      </template>

      <!-- 复选框列 -->
      <template #checkbox="{ row, column, rowIndex }">
        <div class="checkbox-cell">
          <div
            v-if="getColumnCheckboxLabel(row, column, rowIndex).length > 0"
            class="w-full"
          >
            <Tag
              v-for="item in getColumnCheckboxLabel(row, column, rowIndex)"
              :key="item"
              size="small"
              style="margin-right: 4px"
            >
              {{ item }}
            </Tag>
          </div>
          <span v-else class="text-gray-400">-</span>
        </div>
      </template>

      <!-- 日期选择列 -->
      <template #datePicker="{ row, column, rowIndex }">
        <div class="date-picker-cell">
          <span v-if="formatTableDateCellValue(row, column, rowIndex)">
            {{ formatTableDateCellValue(row, column, rowIndex) }}
          </span>
          <span v-else class="text-gray-400">-</span>
        </div>
      </template>

      <!-- 下拉选择列 -->
      <template #select="{ row, column, rowIndex }">
        <div class="select-cell">
          <span v-if="formatTableSelectCellValue(row, column, rowIndex)">
            {{ formatTableSelectCellValue(row, column, rowIndex) }}
          </span>
          <span v-else class="text-gray-400">-</span>
        </div>
      </template>

      <!-- 用户选择器列 -->
      <template #userSelectSearch="{ row, column, rowIndex }">
        <div class="user-select-cell">
          <span v-if="formatTableUserSelectCellValue(row, column, rowIndex)">
            {{ formatTableUserSelectCellValue(row, column, rowIndex) }}
          </span>
          <span
            v-else-if="
              !column.params?.isCustomTable &&
              formatUserSelectSearchValue(row[column.field])
            "
          >
            {{ formatUserSelectSearchValue(row[column.field]) }}
          </span>
          <span v-else class="text-gray-400">-</span>
        </div>
      </template>

      <!-- 图片列自定义插槽 -->
      <template #image="{ row, column }">
        <div v-if="row[column.field]" class="image-cell">
          <img
            :src="getImageUrl(row[column.field])"
            :alt="column.title"
            class="table-image"
            @click="handleImagePreview(row[column.field])"
          />
        </div>
        <span v-else class="text-gray-400">无图片</span>
      </template>

      <!-- 审批状态 -->
      <template #processStatus="{ row }">
        <Tag :type="getProcessStatusTag(row.processStatus).type" size="small">
          {{ getProcessStatusTag(row.processStatus).name }}
        </Tag>
      </template>

      <!-- 创建人 -->
      <template #createBy="{ row }">
        <div>
          {{ lowCode.userNicknameMap[row.createBy] }}
        </div>
      </template>

      <!-- 发起时间 -->
      <template #processStartTime="{ row }">
        <div>
          {{ row.processStartTime }}
        </div>
      </template>

      <!-- 操作 -->
      <template #operate="{ row }">
        <div>
          <Button
            type="primary"
            size="small"
            v-if="row.processId"
            @click="openLowCodeDetailsDialog(row)"
          >
            审批详情
          </Button>
          <Button
            v-if="!row.processId"
            type="primary"
            size="small"
            @click="handleEdit(row)"
          >
            详情
          </Button>
          <!-- <Button type="danger" size="small" @click="handleDelete(row)">
            删除
          </Button> -->
        </div>
      </template>
    </vxe-grid>

    <LowCodeDetailsDialog ref="lowCodeDetailsDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, nextTick, onBeforeUnmount, ref } from 'vue'

import { Button, Tag } from '../../../../../packages/ui'
import { useLowCode } from '../../../store/modules/lowCode'
import eventbus from '../../../utils/eventbus'
import { DATA_SOURCE_MAP } from '../config'
import { useTable } from '../hooks'
import { useTableExport } from '../hooks/useTableExport'
import {
  formatTableDateCellValue,
  formatTableSelectCellValue,
  formatTableUserSelectCellValue,
  formatUserSelectSearchValue,
  getCheckboxOptions,
  getProcessStatusTag,
  parseCheckboxValue,
} from '../utils/formatCellValue'
import LowCodeDetailsDialog from './LowCodeDetailsDialog.vue'

// 使用 search hook 获取表格配置
const {
  createTable,
  tableData,
  handleEdit,
  handleDelete,
  tableLoading,
  getApproval,
} = useTable()

// 导出表格
const { setExportData, exportData } = useTableExport()

const lowCode = useLowCode()

// 表格数据
const gridRef = ref()
const tableContainerRef = ref()

const { height } = useElementSize(tableContainerRef)

// 表格配置
const gridOptions = computed(() => {
  const tableConfig = createTable.value
  console.log(tableConfig, 'tableConfig ---')

  return {
    ...tableConfig,
    border: true,
    data: tableData.value,
    // 可以在这里添加更多配置
    exportConfig: {
      filename: '数据导出',
      sheetName: '数据表',
    },
  }
})

// 处理单元格点击
const handleCellClick = ({ row, column }: any) => {
  console.log('点击单元格:', { row, column })
}

const getCheckboxDisplayValues = (row: any, column: any, rowIndex: number) => {
  if (!row.customTableData) {
    return [1]
  }

  const tableData = row.customTableData[column?.params?.tableName]
  if (!tableData) {
    return [2]
  }
  if (tableData && tableData.length > 0) {
    return parseCheckboxValue(tableData[rowIndex][column?.field]) || ' - '
  }
}

const getColumnCheckboxLabel = (row: any, column: any, rowIndex: number) => {
  const data = getCheckboxDisplayValues(row, column, rowIndex)
  if (data && data.length > 0) {
    const option =
      column.params?.options || getCheckboxOptions(column.params) || []
    return option
      .filter((item: any) => data.includes(item.value))
      .map((item: any) => item.label)
  }

  return []
}

// 获取图片URL
const getImageUrl = (imageData: any) => {
  if (!imageData) return ''
  try {
    const images = JSON.parse(imageData)
    if (Array.isArray(images) && images.length > 0) {
      return images[0].url || images[0]
    }
    return imageData
  } catch (e) {
    return imageData
  }
}

// 处理图片预览
const handleImagePreview = (imageData: any) => {
  console.log('预览图片:', imageData)
  // 可以在这里实现图片预览功能
}

// 打开审批详情
const lowCodeDetailsDialogRef = ref()
const openLowCodeDetailsDialog = (row: any) => {
  if (lowCodeDetailsDialogRef.value) {
    lowCodeDetailsDialogRef.value.getApproval(row)
  }
}

eventbus.$on('exportLowCodeData', async () => {
  await setExportData(gridOptions.value.data)
  nextTick(() => {
    gridRef.value.openExport()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('exportLowCodeData')
})

// 暴露方法给父组件
defineExpose({
  gridRef,
  tableData,
  tableLoading,
})
</script>

<style scoped lang="scss">
.table-container {
  height: 100%;
  margin-top: 10px;
  border-radius: 8px;
}

.image-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.checkbox-cell {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  :deep(.checkbox-container) {
    justify-content: center;
  }
}

.date-picker-cell {
  display: flex;
  justify-content: center;
  align-items: center;

  :deep(.date-picker-container) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    background: transparent !important;
  }
}

.select-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.user-select-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.table-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }
}

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: var(--fill-dark) !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--fill-darker) !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
}

:deep(.vxe-table) {
  .vxe-table--body-wrapper {
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--border-color);
      border-radius: 4px;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-color);
    }
  }
}
</style>
