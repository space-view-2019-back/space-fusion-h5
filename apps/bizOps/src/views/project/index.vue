<template>
  <div class="page">
    <SearchBar />

    <div class="summary">
      <div class="s-item">
        <b>{{ summary.count }}</b>
        <span>项目数</span>
      </div>
      <div class="s-item">
        <b>{{ formatMoney(summary.budget) }}</b>
        <span>经费概算合计(万)</span>
      </div>
      <div class="s-item">
        <b>{{ formatMoney(summary.cost) }}</b>
        <span>预计总成本合计(万)</span>
      </div>
    </div>

    <div class="table-area">
      <ProjectTable />
    </div>
    <CreateProjectDialog />
    <ProjectDraftDialog />
    <ImportProjectDialog />
  </div>
</template>

<script setup lang="ts">
import { PROJECT_DICT_LABELS } from '@bizOps/constants/projectEnums'
import { useUserStore } from '@common/store'

import { onMounted, onUnmounted, reactive } from 'vue'

import { useCustomDictStore } from '@/store'
import eventbus from '@/utils/eventbus'

import CreateProjectDialog from './CreateProjectDialog.vue'
import ImportProjectDialog from './ImportProjectDialog.vue'
import ProjectDraftDialog from './ProjectDraftDialog.vue'
import ProjectTable from './ProjectTable.vue'
import SearchBar from './SearchBar.vue'

const userStore = useUserStore()
const customDictStore = useCustomDictStore()

const summary = reactive({
  count: 0,
  budget: 0,
  cost: 0,
})

/** 金额千分位展示，如 1,234.5；整数不带小数 */
const formatMoney = (val: number) => {
  const num = Number(val || 0)
  const hasDecimal = !Number.isInteger(num)
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: hasDecimal ? 1 : 0,
    maximumFractionDigits: 1,
  })
}

const onSummary = (val: Partial<typeof summary>) => {
  Object.assign(summary, val)
}

onMounted(() => {
  userStore.getUserListAndMap()
  customDictStore.loadCustomDictList(PROJECT_DICT_LABELS)
  eventbus.$on('projectListSummary', onSummary)
})

onUnmounted(() => {
  eventbus.$off('projectListSummary')
})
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
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.table-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
  flex-shrink: 0;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 650;
  color: var(--text-primary);
}

.muted {
  margin: 0;
  color: var(--text-regular);
  font-size: 12px;
}

.summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  flex-shrink: 0;
}

.s-item {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 12px 14px;
  color: var(--text-primary);
}

.s-item b {
  display: block;
  margin-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text-primary);
}

.s-item span {
  color: var(--text-regular);
  font-size: 12px;
}
</style>
