<template>
  <div class="table-wrap">
    <div class="table-panel">
      <div class="table-container">
        <vxe-table
          ref="xTable"
          stripe
          border="none"
          show-overflow
          show-header-overflow
          height="100%"
          :data="pageRows"
          :row-config="{
            isCurrent: true,
            isHover: true,
            useKey: true,
            keyField: 'id',
            height: 40,
          }"
          :column-config="{ resizable: true }"
          :scroll-y="{ enabled: true, gt: 0 }"
          @checkbox-change="handleSelectionChange"
          @checkbox-all="handleSelectionChange"
          align="left"
          header-align="left"
          size="mini"
        >
          <vxe-column type="checkbox" width="50" fixed="left" />
          <vxe-column field="projectName" title="项目名称" min-width="200" />
          <vxe-column field="userName" title="用户" min-width="160" />
          <vxe-column field="projectNumber" title="项目代号" min-width="150" />
          <vxe-column field="dept" title="责任部门" min-width="140" />
          <vxe-column field="owner" title="责任人" min-width="110" />
          <vxe-column
            field="contractAmount"
            title="合同金额（万元）"
            min-width="150"
          >
            <template #default="{ row }">
              {{ formatAmount(row.contractAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="performance" title="履约进展" min-width="220" />
          <vxe-column field="deliveryDate" title="交付时间" min-width="140" />
          <vxe-column
            field="receivedAmount"
            title="已收款（万元）"
            min-width="140"
          >
            <template #default="{ row }">
              {{ formatAmount(row.receivedAmount) }}
            </template>
          </vxe-column>
          <vxe-column
            field="overdueAmount"
            title="到期未收款（万元）"
            min-width="150"
          >
            <template #default="{ row }">
              {{ formatAmount(row.overdueAmount) }}
            </template>
          </vxe-column>
          <vxe-column
            field="directCost"
            title="直接成本支出(万元)"
            min-width="150"
          >
            <template #default="{ row }">
              {{ formatAmount(row.directCost) }}
            </template>
          </vxe-column>
          <vxe-column field="laborCost" title="人工支出(万元)" min-width="140">
            <template #default="{ row }">
              {{ formatAmount(row.laborCost) }}
            </template>
          </vxe-column>
          <vxe-column
            field="indirectCost"
            title="间接分摊支出(万元)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ formatAmount(row.indirectCost) }}
            </template>
          </vxe-column>
          <vxe-column field="approvalStatus" title="立项审批" min-width="110" />
          <vxe-column title="操作" width="100" fixed="right" align="left">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="emit('edit', row)"
              >
                编辑
              </el-button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <div class="pagination-container">
        <Pagination
          v-model:current-page="current"
          v-model:page-size="pageSize"
          :total="rows.length"
          :page-sizes="[10, 20, 30, 50]"
          @change="updatePage"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { VxeTableInstance } from 'vxe-table'

import { computed, ref, watch } from 'vue'

import { Pagination } from '@monorepo/ui'

import { formatAmount } from '@/utils/project'

import type { ActiveProjectItem } from './mock'

const props = defineProps<{
  rows: ActiveProjectItem[]
}>()

const emit = defineEmits<{
  /** 表格中勾选的项目 */
  'selection-change': [rows: ActiveProjectItem[]]
  /** 点击行内「编辑」 */
  edit: [row: ActiveProjectItem]
}>()

const xTable = ref<VxeTableInstance>()

const current = ref(1)
const pageSize = ref(50)

const pageRows = computed(() => {
  const start = (current.value - 1) * pageSize.value
  return props.rows.slice(start, start + pageSize.value)
})

const updatePage = () => {
  current.value = Math.min(
    current.value,
    Math.max(1, Math.ceil(props.rows.length / pageSize.value))
  )
}

watch(
  () => props.rows,
  () => {
    current.value = 1
  }
)

/** 筛选或翻页后可见数据已变，勾选状态一并清空 */
watch([() => props.rows, current, pageSize], () => {
  xTable.value?.clearCheckboxRow()
  emit('selection-change', [])
})

const handleSelectionChange = () => {
  emit(
    'selection-change',
    (xTable.value?.getCheckboxRecords() ?? []) as ActiveProjectItem[]
  )
}
</script>

<style lang="scss" scoped>
.table-wrap {
  flex: 1;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
}

.table-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  height: 100%;
  background: transparent;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  padding: 8px 14px;
  border-top: 1px solid var(--border-dark);
  background: transparent;
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
  background-color: transparent !important;
}

:deep(.vxe-table--header-wrapper),
:deep(.vxe-table--header) {
  background-color: transparent !important;
}

:deep(.vxe-table) {
  font-size: 13px;
  color: var(--text-primary);
  background-color: transparent;
}

:deep(.vxe-header--column) {
  font-weight: 600;
  color: var(--text-regular);
  background: transparent !important;
}

:deep(.vxe-body--row) {
  cursor: default;
  background-color: transparent;
  color: var(--text-primary);
}

:deep(.vxe-table--stripe .vxe-body--row.row--stripe) {
  background-color: transparent;
}

:deep(.vxe-body--row.row--hover),
:deep(.vxe-body--row.row--current) {
  background-color: var(--fill-light) !important;
}

:deep(.vxe-table--render-default .vxe-body--column) {
  padding: 0 8px !important;
  border-bottom-color: var(--border-lighter) !important;
}

:deep(.vxe-table--render-default .vxe-header--column) {
  padding: 0 8px !important;
  border-bottom-color: var(--border-dark) !important;
}

:deep(.vxe-table--border-line),
:deep(.vxe-table--header-border-line) {
  border-color: var(--border-dark) !important;
}
</style>
