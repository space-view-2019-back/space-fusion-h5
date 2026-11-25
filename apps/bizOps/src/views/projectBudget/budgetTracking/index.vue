<template>
  <div v-loading="loading" class="page">
    <SearchBar
      v-model:category="category"
      v-model:keyword="keyword"
      v-model:year-filter="yearFilter"
      v-model:budget-status="budgetStatus"
      v-model:run-status="runStatus"
      :categories="categories"
      :year-options="yearOptions"
      :budget-status-options="budgetStatusOptions"
      :run-status-options="runStatusOptions"
      :budget-year="budgetYear"
      :department="department"
      :currency-unit="currencyUnit"
      @reset="reset"
      @export="handleExport"
    />

    <div class="summary">
      <div class="s-item">
        <b>{{ formatAmount(summary.budget) }}</b>
        <span>预算总额({{ currencyUnit }})</span>
      </div>
      <div class="s-item">
        <b>{{ formatAmount(summary.executed) }}</b>
        <span>已执行({{ currencyUnit }})</span>
      </div>
      <div class="s-item">
        <b>{{ formatAmount(summary.variance) }}</b>
        <span>结余({{ currencyUnit }})</span>
      </div>
      <div class="s-item">
        <b>{{ formatRate(summary.rate) }}</b>
        <span>整体执行率</span>
      </div>
    </div>

    <div class="table-area">
      <BudgetExecutionTable
        :data="projects"
        :project-count="summary.projectCount"
        @view-detail="openDetail"
      />
    </div>

    <ProjectDetailDialog v-model:visible="detailVisible" :row="detailRow" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import BudgetExecutionTable from './components/BudgetExecutionTable.vue'
import ProjectDetailDialog from './components/ProjectDetailDialog.vue'
import SearchBar from './components/SearchBar.vue'
import { useBudgetTracking } from './hooks/useBudgetTracking'
import type { ProjectRow } from './types'
import { formatAmount, formatRate } from './utils/format'

const {
  budgetYear,
  department,
  currencyUnit,
  loading,
  category,
  keyword,
  yearFilter,
  budgetStatus,
  runStatus,
  categories,
  yearOptions,
  budgetStatusOptions,
  runStatusOptions,
  projects,
  summary,
  reset,
  exportCsv,
} = useBudgetTracking()

const detailVisible = ref(false)
const detailRow = ref<ProjectRow | null>(null)

const openDetail = (row: ProjectRow) => {
  detailRow.value = row
  detailVisible.value = true
}

const handleExport = () => {
  if (!projects.value.length) {
    ElMessage.warning('当前筛选口径下没有可导出的项目')
    return
  }
  exportCsv()
  ElMessage.success('导出成功')
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
}

.summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  flex-shrink: 0;
}

.s-item {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 12px 14px;
  color: var(--text-primary);

  b {
    display: block;
    margin-bottom: 4px;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  span {
    color: var(--text-regular);
    font-size: 12px;
  }
}

.table-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
