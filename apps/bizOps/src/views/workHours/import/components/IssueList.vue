<template>
  <div class="issue-list">
    <div class="issue-list__table">
      <vxe-table
        :data="issues"
        height="100%"
        border="none"
        stripe
        show-overflow
      >
        <vxe-column type="seq" width="6%" title="序号" />
        <vxe-column field="level" title="级别" width="8%">
          <template #default="{ row }">
            <Tag
              :type="row.level === 'error' ? 'danger' : 'warning'"
              effect="plain"
              size="small"
            >
              {{ row.level === 'error' ? '错误' : '警告' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="sheetName" title="工作表" width="14%" />
        <vxe-column field="rowNo" title="行号" width="7%" />
        <vxe-column field="dept" title="部门/项目办" width="16%">
          <template #default="{ row }">{{ row.dept || '-' }}</template>
        </vxe-column>
        <vxe-column field="name" title="姓名" width="9%">
          <template #default="{ row }">{{ row.name || '-' }}</template>
        </vxe-column>
        <vxe-column field="message" title="问题描述" width="40%">
          <template #default="{ row }">
            <span class="issue-list__message">{{ row.message }}</span>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Tag } from '@monorepo/ui'

import type { WorkHoursIssue } from '../../types'

defineProps<{
  issues: WorkHoursIssue[]
}>()
</script>

<style lang="scss" scoped>
.issue-list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.issue-list__table {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.issue-list__message {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-regular);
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

:deep(.vxe-body--row.row--hover) {
  background: var(--fill-light) !important;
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
