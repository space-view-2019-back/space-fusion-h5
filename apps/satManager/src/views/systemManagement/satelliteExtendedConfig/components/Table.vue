<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="xTable"
      class="sat-ext-table"
      align="left"
      :height="tableHeight"
      :auto-resize="false"
      :data="tableData"
      :loading="loading"
      :row-config="{ isHover: true, keyField: 'id' }"
      :checkbox-config="{ trigger: 'row' }"
      @checkbox-change="handleSelectionChange"
      @checkbox-all="handleSelectionChange"
    >
      <vxe-column type="checkbox" width="55" fixed="left" />

      <vxe-column type="seq" width="64" title="序号" align="center" />

      <vxe-column field="satelliteId" title="卫星" min-width="140">
        <template #default="{ row }">
          {{ getSatelliteName(row.satelliteId) }}
        </template>
      </vxe-column>

      <vxe-column field="type" title="配置类型" min-width="160">
        <template #default="{ row }">
          <Tag type="primary" size="small" effect="light">
            {{ getTypeLabel(row.type) }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="description" title="描述" min-width="200">
        <template #default="{ row }">
          <span :title="row.description || '-'">
            {{ row.description || '-' }}
          </span>
        </template>
      </vxe-column>

      <vxe-column field="valueJson" title="配置值" min-width="300">
        <template #default="{ row }">
          <div class="value-json-preview" :title="row.valueJson">
            {{ truncateJson(row.valueJson) }}
          </div>
        </template>
      </vxe-column>

      <vxe-column field="createAt" title="创建时间" width="170">
        <template #default="{ row }">
          {{ row.createAt || '-' }}
        </template>
      </vxe-column>

      <vxe-column
        title="操作"
        width="140"
        field="action"
        fixed="right"
        align="center"
      >
        <template #default="{ row }">
          <div class="action-group">
            <Button
              link
              type="primary"
              @click.stop="emit('edit', row)"
              v-auth="['新增', route]"
            >
              编辑
            </Button>
            <Button
              link
              type="danger"
              v-auth="['删除', route]"
              @click.stop="handleDelete(row)"
            >
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-pc-ui/types/components/table'

import { ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Tag } from '@monorepo/ui'

import type { BSatelliteExt } from '@/api/generated/sat-basic'

const route = useRoute()
const props = defineProps<{
  tableData: BSatelliteExt[]
  loading: boolean
}>()

const emit = defineEmits(['edit', 'selectionChange', 'delete'])

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()
const appStore = useAppStore()

const { height: tableHeight } = useElementSize(tableContainer)

const typeLabelMap: Record<string, string> = {
  SUN_SENSOR_MATRIX: '太阳敏感器矩阵',
}

const getSatelliteName = (satelliteId?: string) => {
  if (!satelliteId) return '-'
  return appStore.satelliteIdNameMap[satelliteId]?.cnName || '-'
}

const getTypeLabel = (type?: string) => {
  if (!type) return '-'
  return typeLabelMap[type] || type
}

const truncateJson = (json?: string) => {
  if (!json) return '-'
  return json.length > 80 ? `${json.slice(0, 80)}...` : json
}

const handleSelectionChange = () => {
  const records = xTable.value?.getCheckboxRecords()
  emit('selectionChange', records || [])
}

const handleDelete = (row: BSatelliteExt) => {
  emit('delete', row)
}

defineExpose({
  getSelection: () => {
    return xTable.value?.getCheckboxRecords()
  },
})

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss">
:deep(.sat-ext-table) {
  .vxe-table--header-wrapper {
    background: var(--fill-dark);
  }

  .vxe-header--column {
    height: 42px;
    color: var(--el-text-color-secondary);
    font-weight: 600;
    border-right: none !important;
  }

  .vxe-body--column {
    padding: 10px 0;
    border-right: none !important;
    vertical-align: middle;
  }

  .vxe-body--row {
    transition: background-color 0.2s ease;
  }

  .vxe-cell {
    line-height: 1.4;
  }
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}

.value-json-preview {
  overflow: hidden;
  color: var(--el-text-color-regular);
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.action-group {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
</style>
