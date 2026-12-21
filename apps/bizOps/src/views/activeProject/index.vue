<template>
  <div class="page">
    <SearchBar
      :selected-count="selectedRows.length"
      @search="handleSearch"
      @create="openCreate"
      @action="handleBulkAction"
    />

    <div class="stat-cards">
      <div v-for="card in statCards" :key="card.label" class="stat-card">
        <b>{{ card.value }}</b>
        <span>{{ card.label }}</span>
      </div>
    </div>

    <div class="table-area">
      <ProjectTable
        :rows="filteredRows"
        @selection-change="selectedRows = $event"
        @edit="openEdit"
      />
    </div>

    <CreateProjectDialog v-model:visible="createVisible" :row="editingRow" />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { formatAmount } from '@/utils/project'

import type { BulkAction } from './bulkActions'
import CreateProjectDialog from './CreateProjectDialog.vue'
import { activeProjects } from './mock'
import type { ActiveProjectItem } from './mock'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

export interface ActiveProjectQuery {
  keyword: string
  dept: string
  status: number | null
}

const createVisible = ref(false)

const selectedRows = ref<ActiveProjectItem[]>([])

const editingRow = ref<ActiveProjectItem | null>(null)

const openCreate = () => {
  editingRow.value = null
  createVisible.value = true
}

const openEdit = (row: ActiveProjectItem) => {
  editingRow.value = row
  createVisible.value = true
}

const handleBulkAction = (action: BulkAction) => {
  if (!selectedRows.value.length) return
  const names = selectedRows.value.map((item) => item.projectName)
  const shown = names.slice(0, 3).join('、')
  const suffix = names.length > 3 ? ` 等 ${names.length} 个项目` : ''
  ElMessage.info(`${action}：${shown}${suffix}（功能建设中）`)
}

const query = reactive<ActiveProjectQuery>({
  keyword: '',
  dept: '',
  status: null,
})

const handleSearch = (params: ActiveProjectQuery) => {
  Object.assign(query, params)
}

const filteredRows = computed<ActiveProjectItem[]>(() =>
  activeProjects.filter((item) => {
    const keyword = query.keyword.trim()
    if (keyword) {
      const matched = [
        item.projectName,
        item.userName,
        item.projectNumber,
        item.owner,
      ].some((value) => value.includes(keyword))
      if (!matched) return false
    }
    if (query.dept && item.dept !== query.dept) return false
    if (query.status && item.status !== query.status) return false
    return true
  })
)

const statCards = computed(() => {
  const rows = filteredRows.value
  const sum = (pick: (item: ActiveProjectItem) => number) =>
    rows.reduce((total, item) => total + pick(item), 0)

  return [
    {
      label: '合同总金额(万元)',
      value: formatAmount(sum((i) => i.contractAmount)),
    },
    {
      label: '年度计划回款(万元)',
      value: formatAmount(sum((i) => i.planAmount)),
    },
    {
      label: '已回款(万元)',
      value: formatAmount(sum((i) => i.receivedAmount)),
    },
    {
      label: '到期应收款(万元)',
      value: formatAmount(sum((i) => i.overdueAmount)),
    },
  ]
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

.stat-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
  flex-shrink: 0;
}

.stat-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 12px 14px;
}

.stat-card b {
  display: block;
  margin-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-primary);
}

.stat-card span {
  color: var(--text-regular);
  font-size: 12px;
}

.table-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
