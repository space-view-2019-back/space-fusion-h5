<template>
  <div class="page">
    <SearchBar
      :project-options="projectOptions"
      :dept-options="deptOptions"
      :summary-text="summaryText"
      :show-name="view === 'person'"
      @search="handleSearch"
      @export="handleOpenExport"
      @group-change="handleViewChange"
    />

    <div class="table-area">
      <OverviewTable v-if="view === 'overview'" :entries="entries" />
      <AggregateTable
        v-else
        :entries="entries"
        :group-by="view"
        @detail="handleDetail"
        @summary-change="handleGroupCountChange"
      />
    </div>

    <DetailDialog
      ref="detailRef"
      :mode="view === 'dept' ? 'dept' : 'person'"
      :title="detailTitle"
      :entries="detailEntries"
    />

    <ExportDialog ref="exportDialogRef" :project-options="projectOptions" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import { STORAGE_KEY_PREFIX } from '../constants'
import { listDepts, listProjects, queryEntries } from '../repository'
import type { WorkHoursEntry, WorkHoursGroupRow } from '../types'
import { formatHours, summarize } from '../utils'
import AggregateTable from './components/AggregateTable.vue'
import DetailDialog from './components/DetailDialog.vue'
import ExportDialog from './components/ExportDialog.vue'
import OverviewTable from './components/OverviewTable.vue'
import SearchBar from './components/SearchBar.vue'
import type {
  WorkHoursSearchForm,
  WorkHoursView,
} from './components/SearchBar.vue'

interface Dataset {
  projectOptions: { label: string; value: string }[]
  deptOptions: { label: string; value: string }[]
}

const entries = ref<WorkHoursEntry[]>([])
const exportDialogRef = ref<InstanceType<typeof ExportDialog>>()

const query = ref<WorkHoursSearchForm>({
  dateRange: null,
  projectCodes: [],
  depts: [],
  name: '',
})

const dataset = shallowRef<Dataset>({
  projectOptions: [],
  deptOptions: [],
})
const projectOptions = computed(() => dataset.value.projectOptions)
const deptOptions = computed(() => dataset.value.deptOptions)

const groupCount = ref(0)
const view = ref<WorkHoursView>('overview')
const detailRef = ref<InstanceType<typeof DetailDialog>>()
const detailEntries = ref<WorkHoursEntry[]>([])
const detailTitle = ref('')
const baseSummary = computed(() => summarize(entries.value))

/** 标题栏实时汇总，随筛选同步，不额外占用页面高度 */
const summaryText = computed(() => {
  const source = baseSummary.value
  const count = view.value === 'overview' ? source.count : groupCount.value
  const { totalHours, personCount, projectCount } = source
  const hours = `工时合计 ${formatHours(totalHours)} 小时`
  if (view.value === 'person') {
    return `共 ${count} 人 · ${hours} · ${projectCount} 个项目`
  }
  if (view.value === 'dept') {
    return `共 ${count} 个部门 · ${hours} · ${personCount} 人 · ${projectCount} 个项目`
  }
  return `共 ${count} 项 · ${hours} · ${personCount} 人 · ${projectCount} 个项目`
})

/** 分组视图只替换分组数量，工时合计等仍按筛选结果统计 */
const handleGroupCountChange = (count: number) => {
  groupCount.value = count
}

const handleViewChange = (value: WorkHoursView) => {
  view.value = value
}

const handleDetail = (row: WorkHoursGroupRow) => {
  detailEntries.value =
    view.value === 'person'
      ? entries.value.filter((entry) => entry.name === row.name)
      : entries.value.filter((entry) => entry.dept === row.name)
  detailTitle.value = `${row.name} 的工时明细`
  detailRef.value?.open()
}

const loadDataset = () => {
  dataset.value = {
    projectOptions: listProjects().map((item) => ({
      label: item.name ? `${item.code} ${item.name}` : item.code,
      value: item.code,
    })),
    deptOptions: listDepts().map((item) => ({ label: item, value: item })),
  }
}

const loadData = () => {
  entries.value = queryEntries({
    dateRange: query.value.dateRange || undefined,
    projectCodes: query.value.projectCodes,
    depts: query.value.depts,
    name: query.value.name,
  })
}

const refresh = () => {
  loadDataset()
  loadData()
}

const handleSearch = (form: WorkHoursSearchForm) => {
  query.value = form
  loadData()
}

const handleOpenExport = () => {
  exportDialogRef.value?.open()
}

/** 其他标签页导入数据后同步刷新 */
const handleStorageChange = (event: StorageEvent) => {
  if (!event.key || event.key.startsWith(STORAGE_KEY_PREFIX)) {
    refresh()
  }
}

onMounted(() => {
  refresh()
  window.addEventListener('storage', handleStorageChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', handleStorageChange)
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.table-area {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
