<template>
  <Dialog
    v-model:visible="visible"
    :title="title"
    width="760"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <vxe-table
      :data="rows"
      height="380"
      border="none"
      show-overflow
      :row-config="{ isHover: true }"
    >
      <template v-if="mode === 'person'">
        <vxe-column type="seq" width="60" title="序号" />
        <vxe-column field="itemType" title="工时类型" width="110">
          <template #default="{ row }">
            {{ row.itemType === 'project' ? '项目工时' : '非项目工时' }}
          </template>
        </vxe-column>
        <vxe-column field="itemName" title="项目" min-width="220" />
        <vxe-column field="itemDesc" title="说明" min-width="200">
          <template #default="{ row }">{{ row.itemDesc || '-' }}</template>
        </vxe-column>
        <vxe-column field="hours" title="工时(h)" width="120">
          <template #default="{ row }">{{ formatHours(row.hours) }}</template>
        </vxe-column>
      </template>

      <template v-else>
        <vxe-column type="seq" width="60" title="序号" />
        <vxe-column field="name" title="姓名" width="140" />
        <vxe-column field="totalHours" title="工时合计(h)" width="140">
          <template #default="{ row }">
            {{ formatHours(row.totalHours) }}
          </template>
        </vxe-column>
        <vxe-column field="projectHours" title="项目工时(h)" width="140">
          <template #default="{ row }">
            {{ formatHours(row.projectHours) }}
          </template>
        </vxe-column>
        <vxe-column field="categoryHours" title="非项目工时(h)" width="140">
          <template #default="{ row }">
            {{ formatHours(row.categoryHours) }}
          </template>
        </vxe-column>
        <vxe-column field="projectCount" title="参与项目" width="120" />
      </template>
    </vxe-table>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import { Dialog } from '@monorepo/ui'

import type { WorkHoursEntry, WorkHoursGroupBy } from '../../types'
import { formatHours } from '../../utils'

interface PersonRow {
  itemType: string
  itemName: string
  itemDesc?: string
  hours: number
}

interface DeptRow {
  name: string
  totalHours: number
  projectHours: number
  categoryHours: number
  projectCount: number
}

const props = defineProps<{
  mode: WorkHoursGroupBy
  title: string
  entries: WorkHoursEntry[]
}>()

const visible = ref(false)

const rows = computed<(PersonRow | DeptRow)[]>(() => {
  if (props.mode === 'person') {
    return props.entries.map((entry) => ({
      itemType: entry.itemType,
      itemName: entry.itemName,
      itemDesc: entry.itemDesc,
      hours: entry.hours,
    }))
  }
  const map = new Map<string, DeptRow>()
  const projects = new Map<string, Set<string>>()
  props.entries.forEach((entry) => {
    if (!map.has(entry.name)) {
      map.set(entry.name, {
        name: entry.name,
        totalHours: 0,
        projectHours: 0,
        categoryHours: 0,
        projectCount: 0,
      })
      projects.set(entry.name, new Set())
    }
    const row = map.get(entry.name) as DeptRow
    row.totalHours += entry.hours
    if (entry.itemType === 'project') {
      row.projectHours += entry.hours
      if (entry.projectCode) projects.get(entry.name)?.add(entry.projectCode)
    } else {
      row.categoryHours += entry.hours
    }
  })
  return Array.from(map.values())
    .map((row) => ({
      ...row,
      totalHours: Math.round(row.totalHours * 100) / 100,
      projectHours: Math.round(row.projectHours * 100) / 100,
      categoryHours: Math.round(row.categoryHours * 100) / 100,
      projectCount: projects.get(row.name)?.size ?? 0,
    }))
    .sort((a, b) => b.totalHours - a.totalHours)
})

const handleClose = () => {
  visible.value = false
}

const open = () => {
  visible.value = true
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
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
