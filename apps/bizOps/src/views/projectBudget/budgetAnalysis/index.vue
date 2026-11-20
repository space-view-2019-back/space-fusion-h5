<template>
  <div class="budget-analysis-page">
    <div class="search-bar">
      <div class="flex flex-1 items-center gap-[24px]">
        <FormLabel
          label="预算年度"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="!w-[200px] inline-block"
        >
          <InputNumber
            v-model="query.budgetYear"
            :min="2000"
            :max="2100"
            :controls="true"
            style="width: 100%"
          />
        </FormLabel>
        <FormLabel
          label="项目类型"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="!w-[220px] inline-block"
        >
          <SelectV2
            v-model="query.projectType"
            :options="projectTypeOptions"
            clearable
            placeholder="全部"
            style="width: 100%"
          />
        </FormLabel>
        <FormLabel
          label="项目"
          pickerLabelTextClass="w-[50px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="!w-[280px] inline-block"
        >
          <SelectV2
            v-model="query.projectId"
            :options="projectOptions"
            clearable
            filterable
            placeholder="全部项目"
            style="width: 100%"
          />
        </FormLabel>
      </div>
      <Button type="primary" :loading="loading" @click="loadTable">查询</Button>
    </div>

    <div class="table-panel" v-loading="loading">
      <div v-if="!rows.length && !loading" class="empty">
        暂无数据。只有导过或保存过预算的项目才会出现。
      </div>
      <vxe-table
        v-else
        ref="tableRef"
        :data="rows"
        border
        stripe
        height="100%"
        :tree-config="{
          children: 'children',
          expandAll: false,
          rowField: 'rowId',
        }"
        :row-config="{ keyField: 'rowId', isHover: true }"
        show-overflow
        align="center"
      >
        <vxe-column
          field="name"
          title="项目/预算科目"
          tree-node
          min-width="280"
          align="left"
        >
          <template #default="{ row }">
            <span :class="`level-${row.level || 1}`">{{ row.name }}</span>
          </template>
        </vxe-column>

        <vxe-colgroup title="上年">
          <vxe-column field="lastAmount" title="预算数" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.lastAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="lastExecAmount" title="完成数" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.lastExecAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="lastDiffAmount" title="差额" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.lastDiffAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="lastRate" title="完成率" min-width="100">
            <template #default="{ row }">
              {{ formatRate(row.lastRate) }}
            </template>
          </vxe-column>
        </vxe-colgroup>

        <vxe-colgroup title="本年">
          <vxe-column field="amount" title="预算数" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.amount) }}
            </template>
          </vxe-column>
          <vxe-column field="execAmount" title="完成数" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.execAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="diffAmount" title="差额" min-width="120">
            <template #default="{ row }">
              {{ formatAmount(row.diffAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="rate" title="完成率" min-width="100">
            <template #default="{ row }">
              {{ formatRate(row.rate) }}
            </template>
          </vxe-column>
        </vxe-colgroup>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  BudgetAnalysisRowVO,
  getBudgetAnalysisTableApi,
} from '@bizOps/api/budget-analysis'
import { getPlanSelectApi } from '@bizOps/api/project'
import { VueSelectVO } from '@bizOps/api/model'
import {
  BudgetTemplateProjectTypeEnum,
} from '@bizOps/api/budget-template'

import { nextTick, onMounted, reactive, ref } from 'vue'

import { Button, FormLabel, InputNumber, SelectV2 } from '@monorepo/ui'

const query = reactive<{
  budgetYear: number
  projectType: number | null
  projectId: string | number | null
}>({
  budgetYear: new Date().getFullYear(),
  projectType: null,
  projectId: null,
})

const projectTypeOptions = [
  { label: '开拓项目', value: BudgetTemplateProjectTypeEnum.EXPLORE },
  { label: '立项项目', value: BudgetTemplateProjectTypeEnum.ESTABLISH },
]

const projectOptions = ref<VueSelectVO[]>([])
const loading = ref(false)
const rows = ref<BudgetAnalysisRowVO[]>([])
const tableRef = ref()

const formatAmount = (val?: number | null) => {
  if (val === null || val === undefined || val === ('' as any)) return ''
  const num = Number(val)
  if (Number.isNaN(num)) return ''
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** rate 为小数；空/null 显示空，不显示 0 */
const formatRate = (val?: number | null) => {
  if (val === null || val === undefined || val === ('' as any)) return ''
  const num = Number(val)
  if (Number.isNaN(num)) return ''
  return `${(num * 100).toFixed(2)}%`
}

const loadProjects = async () => {
  try {
    const { status, info } = await getPlanSelectApi()
    if (status) {
      projectOptions.value = info || []
    }
  } catch (error) {
    console.error('获取项目下拉失败:', error)
  }
}

const loadTable = async () => {
  if (!query.budgetYear) return
  loading.value = true
  try {
    const { status, info } = await getBudgetAnalysisTableApi({
      budgetYear: query.budgetYear,
      projectType: query.projectType ?? undefined,
      projectId: query.projectId || undefined,
    })
    if (status) {
      const list = info?.rows || []
      if (info?.totals) {
        rows.value = [
          { ...info.totals, children: list, name: info.totals.name || '合计' },
        ]
      } else {
        rows.value = list
      }
      await nextTick()
      tableRef.value?.setAllTreeExpand?.(true)
    }
  } catch (error) {
    console.error('获取完成分析表失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadProjects()
  await loadTable()
})
</script>

<style lang="scss" scoped>
.budget-analysis-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 50px;
  padding: 0 16px;
  border-radius: 8px;
  background: var(--fill-dark);
}

.table-panel {
  flex: 1;
  min-height: 0;
  padding: 8px;
  border-radius: 8px;
  background: var(--fill-dark);
  overflow: hidden;
}

.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
  font-size: 13px;
}

.level-1 {
  font-weight: 700;
  font-size: 14px;
}
.level-2 {
  font-weight: 600;
}
.level-3 {
  font-weight: 500;
}
.level-4 {
  color: var(--text-regular);
}
</style>
