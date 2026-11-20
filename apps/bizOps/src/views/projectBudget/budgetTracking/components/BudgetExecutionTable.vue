<template>
  <div class="table-wrap">
    <div class="table-toolbar">
      <div class="table-toolbar__title">
        预算项目执行明细
        <span class="table-toolbar__count">共 {{ projectCount }} 个项目</span>
      </div>
    </div>
    <div ref="tableContainer" class="table-container">
      <vxe-table
        ref="xTable"
        stripe
        border="none"
        height="100%"
        :data="data"
        :row-config="{ keyField: 'code', isCurrent: true, isHover: true }"
        :column-config="{ resizable: true }"
        :scroll-y="{ enabled: true, gt: 0 }"
        :sort-config="{ trigger: 'cell' }"
        align="left"
        header-align="left"
        size="mini"
      >
        <template #empty>
          <div class="table-empty">没有符合筛选条件的预算项目</div>
        </template>
        <vxe-column type="seq" width="64" fixed="left" title="序号" />
        <vxe-column field="name" title="项目名称" min-width="200">
          <template #default="{ row }">
            <span class="subject-name" :title="row.name">{{ row.name }}</span>
          </template>
        </vxe-column>
        <vxe-column field="year" title="年份" width="84" />
        <vxe-column field="displayName" title="项目全称" min-width="240">
          <template #default="{ row }">
            <span class="subject-name" :title="row.fullName">
              {{ row.displayName }}
            </span>
          </template>
        </vxe-column>
        <vxe-column field="budget" title="预算数(万元)" width="130">
          <template #default="{ row }">
            <span class="amount">{{ formatAmount(row.budget) }}</span>
          </template>
        </vxe-column>
        <vxe-column field="executed" title="已执行(万元)" width="130">
          <template #default="{ row }">
            <span class="amount">{{ formatAmount(row.executed) }}</span>
          </template>
        </vxe-column>
        <vxe-column field="variance" title="结余(万元)" width="130">
          <template #default="{ row }">
            <span class="amount">{{ formatAmount(row.variance) }}</span>
          </template>
        </vxe-column>
        <vxe-column field="rate" title="完成率" width="180">
          <template #default="{ row }">
            <div class="rate-cell">
              <Progress
                class="rate-cell__bar"
                :percentage="ratePercent(row.rate)"
                :stroke-width="6"
                :show-text="false"
                :color="budgetStatusColor(row.budgetStatus)"
              />
              <span class="rate-cell__text">{{ formatRate(row.rate) }}</span>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="budgetStatus" title="经费执行状态" width="120">
          <template #default="{ row }">
            <Tag
              :type="budgetStatusTagType(row.budgetStatus)"
              effect="plain"
              size="small"
            >
              {{ budgetStatusLabel(row.budgetStatus) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="runStatus" title="项目运行状态" width="120">
          <template #default="{ row }">
            <Tag
              v-if="row.runStatus"
              :type="runStatusTagType(row.runStatus)"
              effect="plain"
              size="small"
            >
              {{ runStatusLabel(row.runStatus) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="90" fixed="right">
          <template #default="{ row }">
            <Button
              type="primary"
              link
              size="small"
              @click="emit('viewDetail', row)"
            >
              明细
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Button, Progress, Tag } from '@monorepo/ui'

import type { ProjectRow } from '../types'
import {
  budgetStatusColor,
  budgetStatusLabel,
  budgetStatusTagType,
  formatAmount,
  formatRate,
  ratePercent,
  runStatusLabel,
  runStatusTagType,
} from '../utils/format'

defineProps<{
  data: ProjectRow[]
  projectCount: number
}>()

const emit = defineEmits<{
  viewDetail: [row: ProjectRow]
}>()
</script>

<style lang="scss" scoped>
.table-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 12px 14px;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 4px 8px;
}

.table-toolbar__title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.table-toolbar__count {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-placeholder);
}

.table-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--fill-dark);
  --vxe-ui-layout-background-color: var(--fill-dark);
  --vxe-ui-table-header-background-color: var(--fill-dark);
  --vxe-ui-table-row-striped-background-color: var(--fill-dark);
  --vxe-ui-table-row-hover-background-color: var(--fill-light);
  --vxe-ui-table-row-hover-striped-background-color: var(--fill-light);
  --vxe-ui-table-row-current-background-color: var(--fill-light);
  --vxe-ui-table-row-hover-current-background-color: var(--fill-darker);
}

.amount {
  font-variant-numeric: tabular-nums;
}

.subject-name {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rate-cell__bar {
  flex: 1;
  min-width: 60px;
}

.rate-cell__text {
  flex: none;
  width: 52px;
  text-align: right;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--text-regular);
}

.table-empty {
  padding: 32px 0;
  color: var(--text-placeholder);
  font-size: 13px;
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
  background-color: var(--fill-dark) !important;
}

:deep(.vxe-table--header-wrapper),
:deep(.vxe-table--header) {
  background-color: var(--fill-dark) !important;
}

:deep(.vxe-table) {
  font-size: 13px;
  color: var(--text-primary);
  background-color: var(--fill-dark);
}

:deep(.vxe-header--column) {
  font-weight: 600;
  color: var(--text-regular);
  background: var(--fill-dark) !important;
}

:deep(.vxe-body--row) {
  cursor: default;
  background-color: var(--fill-dark);
  color: var(--text-primary);
}

:deep(.vxe-table--stripe .vxe-body--row.row--stripe) {
  background-color: var(--fill-dark);
}

:deep(.vxe-body--row.row--hover),
:deep(.vxe-body--row.row--current) {
  background-color: var(--fill-light) !important;
}
</style>
