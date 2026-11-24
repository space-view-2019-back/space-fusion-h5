<template>
  <div class="table-wrap">
    <div class="table-panel">
      <div class="table-container">
        <vxe-table
          :data="rows"
          height="100%"
          border="none"
          show-overflow
          :row-config="{ isHover: true }"
        >
          <vxe-column type="seq" width="6%" title="序号" />
          <vxe-column field="periodText" title="工时上报时间" width="18%" />
          <vxe-column field="itemName" title="项目" width="24%" />
          <vxe-column field="itemDesc" title="说明" width="20%">
            <template #default="{ row }">{{ row.itemDesc || '-' }}</template>
          </vxe-column>
          <vxe-column field="itemType" title="工时类型" width="12%">
            <template #default="{ row }">
              {{ row.itemType === 'project' ? '项目工时' : '非项目工时' }}
            </template>
          </vxe-column>
          <vxe-column
            field="totalHours"
            title="工时合计(h)"
            width="10%"
            sortable
            sort-type="number"
          >
            <template #default="{ row }">
              <span class="hours">{{ formatHours(row.totalHours) }}</span>
            </template>
          </vxe-column>
          <vxe-column field="ratio" title="占比" width="10%">
            <template #default="{ row }">
              {{ (row.ratio * 100).toFixed(1) }}%
            </template>
          </vxe-column>
        </vxe-table>
      </div>
      <div class="summary-bar">
        <span>
          项目工时合计
          <b>{{ formatHours(projectHours) }}</b>
          小时
        </span>
        <span>
          非项目工时合计
          <b>{{ formatHours(categoryHours) }}</b>
          小时
        </span>
        <span>
          工时总计
          <b>{{ formatHours(totalHours) }}</b>
          小时
        </span>
        <span class="summary-bar__hint">
          总览不区分个人与部门，按项目汇总统计范围内的工时
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import type { WorkHoursEntry } from '../../types'
import { formatHours } from '../../utils'

const props = defineProps<{
  entries: WorkHoursEntry[]
}>()

interface OverviewRow {
  key: string
  /** 涉及的上报时间 */
  periodText: string
  itemName: string
  itemDesc?: string
  itemType: 'project' | 'category'
  totalHours: number
  ratio: number
}

const rows = computed<OverviewRow[]>(() => {
  const map = new Map<string, OverviewRow>()
  const periods = new Map<string, Set<string>>()
  let total = 0
  props.entries.forEach((entry) => {
    const key = `${entry.itemType}-${entry.itemName}`
    if (!map.has(key)) {
      map.set(key, {
        key,
        periodText: '',
        itemName: entry.itemName,
        itemDesc: entry.itemDesc,
        itemType: entry.itemType,
        totalHours: 0,
        ratio: 0,
      })
      periods.set(key, new Set())
    }
    const row = map.get(key) as OverviewRow
    row.totalHours += entry.hours
    periods.get(key)?.add(entry.period)
    total += entry.hours
  })
  return Array.from(map.values())
    .map((row) => ({
      ...row,
      periodText: Array.from(periods.get(row.key) ?? [])
        .sort()
        .join('、'),
      totalHours: Math.round(row.totalHours * 100) / 100,
      ratio: total ? row.totalHours / total : 0,
    }))
    .sort((a, b) => b.totalHours - a.totalHours)
})

const projectHours = computed(() =>
  rows.value
    .filter((row) => row.itemType === 'project')
    .reduce((acc, row) => acc + row.totalHours, 0)
)
const categoryHours = computed(() =>
  rows.value
    .filter((row) => row.itemType === 'category')
    .reduce((acc, row) => acc + row.totalHours, 0)
)
const totalHours = computed(() => projectHours.value + categoryHours.value)
</script>

<style lang="scss" scoped>
.table-wrap {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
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
  padding: 2px 6px 0;
  background: transparent;
}

.summary-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 8px 14px;
  border-top: 1px solid var(--border-dark);
  font-size: 12px;
  color: var(--text-regular);
}

.summary-bar b {
  font-size: 14px;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.summary-bar__hint {
  margin-left: auto;
}

.hours {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--primary-color);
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
