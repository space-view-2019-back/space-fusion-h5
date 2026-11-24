<template>
  <div class="table-wrap">
    <div class="table-panel">
      <div class="table-container">
        <vxe-table
          :data="pagedGroups"
          height="100%"
          border="none"
          show-overflow
          :row-config="{ isHover: true, keyField: 'id' }"
          :tree-config="{ childrenField: 'children', expandAll: true }"
          :filter-config="{ remote: true }"
          @cell-click="handleCellClick"
          @filter-change="handleFilterChange"
        >
          <vxe-column
            field="name"
            tree-node
            :title="groupBy === 'person' ? '姓名' : '部门/项目办'"
            :width="groupBy === 'person' ? '11%' : '18%'"
            :filters="groupFilters"
          />

          <vxe-column
            v-if="groupBy === 'person'"
            field="dept"
            title="部门/项目办"
            width="15%"
          />

          <vxe-column
            field="period"
            title="工时上报时间"
            :width="groupBy === 'person' ? '12%' : '13%'"
            :filters="periodFilters"
          />

          <vxe-column
            field="itemName"
            title="项目"
            :width="groupBy === 'person' ? '22%' : '26%'"
            :filters="itemFilters"
          />

          <vxe-column
            field="totalHours"
            title="工时(h)"
            :width="groupBy === 'person' ? '11%' : '12%'"
            sortable
            sort-type="number"
          >
            <template #default="{ row }">
              <span :class="row.isGroup ? 'hours' : ''">
                {{ formatHours(row.totalHours) }}
              </span>
            </template>
          </vxe-column>

          <vxe-column
            field="projectHours"
            title="项目工时(h)"
            :width="groupBy === 'person' ? '10%' : '11%'"
            sortable
            sort-type="number"
          >
            <template #default="{ row }">
              {{ formatHours(row.projectHours) }}
            </template>
          </vxe-column>

          <vxe-column
            field="categoryHours"
            title="非项目工时(h)"
            :width="groupBy === 'person' ? '10%' : '11%'"
            sortable
            sort-type="number"
          >
            <template #default="{ row }">
              {{ formatHours(row.categoryHours) }}
            </template>
          </vxe-column>

          <vxe-column field="ratio" title="占比" width="9%">
            <template #default="{ row }">
              {{ row.isGroup ? `${(row.ratio * 100).toFixed(1)}%` : '' }}
            </template>
          </vxe-column>
        </vxe-table>
      </div>
      <div class="hint-bar">
        点击左侧箭头展开{{ groupLabel }}的工时上报时间与项目明细
      </div>
      <div class="pagination-container">
        <Pagination
          v-model:current-page="current"
          v-model:page-size="pageSize"
          :total="groups.length"
          :page-sizes="[20, 50, 100]"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { Pagination } from '@monorepo/ui'

import type {
  WorkHoursEntry,
  WorkHoursGroupBy,
  WorkHoursGroupChild,
  WorkHoursGroupRow,
} from '../../types'
import { formatHours } from '../../utils'

const props = defineProps<{
  entries: WorkHoursEntry[]
  groupBy: WorkHoursGroupBy
}>()

const emit = defineEmits<{
  (e: 'detail', row: WorkHoursGroupRow): void
  (e: 'summary-change', count: number): void
}>()

const current = ref(1)
const pageSize = ref(20)
/** 表头筛选：作用于明细数据后再分组 */
const headerFilters = ref<Record<string, string[]>>({})

const groupLabel = computed(() =>
  props.groupBy === 'person' ? '人员' : '部门'
)

const distinct = (values: (string | undefined)[]) =>
  Array.from(new Set(values.filter(Boolean) as string[])).sort((a, b) =>
    a.localeCompare(b, 'zh-CN')
  )

const groupFilters = computed(() =>
  distinct(
    props.entries.map((entry) =>
      props.groupBy === 'person' ? entry.name : entry.dept
    )
  ).map((value) => ({
    label: value,
    value,
    checked: headerFilters.value.name?.includes(value) ?? false,
  }))
)
const periodFilters = computed(() =>
  distinct(props.entries.map((entry) => entry.period)).map((value) => ({
    label: value,
    value,
    checked: headerFilters.value.period?.includes(value) ?? false,
  }))
)
const itemFilters = computed(() =>
  distinct(props.entries.map((entry) => entry.itemName)).map((value) => ({
    label: value,
    value,
    checked: headerFilters.value.itemName?.includes(value) ?? false,
  }))
)

/** 表头筛选：作用于明细数据后再分组 */
const filteredEntries = computed(() => {
  const filters = headerFilters.value
  return props.entries.filter((entry) => {
    const group = props.groupBy === 'person' ? entry.name : entry.dept
    if (filters.name?.length && !filters.name.includes(group)) return false
    if (filters.period?.length && !filters.period.includes(entry.period))
      return false
    if (filters.itemName?.length && !filters.itemName.includes(entry.itemName))
      return false
    return true
  })
})

const groups = computed<WorkHoursGroupRow[]>(() => {
  const map = new Map<string, WorkHoursGroupRow>()
  const depts = new Map<string, Set<string>>()
  let total = 0

  filteredEntries.value.forEach((entry) => {
    const key = props.groupBy === 'person' ? entry.name : entry.dept
    if (!key) return
    if (!map.has(key)) {
      map.set(key, {
        id: `group-${key}`,
        isGroup: true,
        name: key,
        dept: props.groupBy === 'person' ? '' : key,
        totalHours: 0,
        projectHours: 0,
        categoryHours: 0,
        ratio: 0,
        children: [],
      })
      depts.set(key, new Set())
    }
    const row = map.get(key) as WorkHoursGroupRow
    row.totalHours += entry.hours
    if (entry.itemType === 'project') {
      row.projectHours += entry.hours
    } else {
      row.categoryHours += entry.hours
    }
    depts.get(key)?.add(entry.dept)
    row.children.push({
      id: `${key}-${entry.id}`,
      isGroup: false,
      period: entry.period,
      itemName: entry.itemName,
      totalHours: entry.hours,
      projectHours: entry.itemType === 'project' ? entry.hours : 0,
      categoryHours: entry.itemType === 'category' ? entry.hours : 0,
      ratio: 0,
    })
    total += entry.hours
  })

  return Array.from(map.values())
    .map((row) => {
      if (props.groupBy === 'person') {
        row.dept = Array.from(depts.get(row.name) ?? []).join('、')
      }
      row.totalHours = Math.round(row.totalHours * 100) / 100
      row.projectHours = Math.round(row.projectHours * 100) / 100
      row.categoryHours = Math.round(row.categoryHours * 100) / 100
      row.ratio = total ? row.totalHours / total : 0
      row.children.sort((a, b) => a.period.localeCompare(b.period))
      return row
    })
    .sort((a, b) => b.totalHours - a.totalHours)
})

const pagedGroups = computed(() => {
  const start = (current.value - 1) * pageSize.value
  return groups.value.slice(start, start + pageSize.value)
})

const handleCellClick = ({
  row,
}: {
  row: WorkHoursGroupRow | WorkHoursGroupChild
}) => {
  if (!row.isGroup) return
  emit('detail', row)
}

const handleFilterChange = ({
  field,
  values,
}: {
  field: string
  values: string[]
}) => {
  headerFilters.value = { ...headerFilters.value, [field]: values }
  current.value = 1
}

watch(
  () => props.entries,
  () => {
    headerFilters.value = {}
    current.value = 1
  }
)

watch(groups, (value) => emit('summary-change', value.length), {
  immediate: true,
})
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

.hint-bar {
  flex-shrink: 0;
  padding: 6px 14px;
  font-size: 12px;
  color: var(--text-regular);
}

.pagination-container {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 6px 14px 10px;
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
  cursor: pointer;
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
