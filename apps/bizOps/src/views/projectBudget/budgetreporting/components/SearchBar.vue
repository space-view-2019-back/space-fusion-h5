<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center gap-[32px]">
      <FormLabel
        label="计划名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.schemeName"
          clearable
          placeholder="请输入计划名称"
        />
      </FormLabel>
      <FormLabel
        label="预算模板"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <SelectV2
          v-model="searchForm.budgetTemplateId"
          :options="templateOptions"
          clearable
          filterable
          placeholder="请选择预算模板"
          style="width: 100%"
        />
      </FormLabel>
    </div>
    <Button type="primary" :icon="Plus" @click="createBudgetReporting">
      创建预算计划
    </Button>
  </div>
</template>

<script setup lang="ts">
import {
  BudgetTemplateOption,
  getBudgetTemplateOptionsApi,
} from '@bizOps/api/budget-template'
import { Plus } from '@element-plus/icons-vue'

import { onMounted, reactive, ref, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

interface SearchForm {
  schemeName?: string
  budgetTemplateId?: number | string | null
}

const searchForm = reactive<SearchForm>({
  schemeName: '',
  budgetTemplateId: null,
})

const templateOptions = ref<BudgetTemplateOption[]>([])

const loadTemplateOptions = async () => {
  try {
    const { status, info } = await getBudgetTemplateOptionsApi()
    if (status) {
      templateOptions.value = info || []
    }
  } catch (error) {
    console.error('获取预算模板下拉失败:', error)
  }
}

const handleSearch = () => {
  const params: any = {}

  if (searchForm.schemeName) {
    params.schemeName = searchForm.schemeName
  }
  if (
    searchForm.budgetTemplateId !== undefined &&
    searchForm.budgetTemplateId !== null &&
    searchForm.budgetTemplateId !== ''
  ) {
    params.budgetTemplateId = searchForm.budgetTemplateId
  }
  eventbus.$emit('searchBudgetReporting', params)
}

watch(
  () => searchForm,
  () => {
    handleSearch()
  },
  {
    deep: true,
  }
)

const createBudgetReporting = () => {
  eventbus.$emit('openCreateBudgetReportingDialog', { mode: 'create' })
}

onMounted(() => {
  loadTemplateOptions()
})
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  padding: 0 16px;
  gap: 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
