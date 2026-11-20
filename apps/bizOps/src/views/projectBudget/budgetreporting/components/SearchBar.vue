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
      <FormLabel
        label="预算年度"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[200px] inline-block"
      >
        <InputNumber
          v-model="searchForm.budgetYear"
          :min="2000"
          :max="2100"
          :controls="false"
          clearable
          placeholder="年度"
          style="width: 100%"
        />
      </FormLabel>
    </div>
    <div class="flex shrink-0 items-center gap-[8px]">
      <Button type="primary" :icon="Plus" @click="createBudgetReporting">
        创建预算计划
      </Button>

      <Button :icon="Upload" @click="openImportDialog">
        <span class="ml-[4px]">导入</span>
      </Button>
    </div>
    <ImportDialog ref="importDialogRef" @success="handleImportSuccess" />
  </div>
</template>

<script setup lang="ts">
import {
  BudgetTemplateOption,
  getBudgetTemplateOptionsApi,
} from '@bizOps/api/budget-template'
import { Plus, Upload } from '@element-plus/icons-vue'

import { onMounted, reactive, ref, watch } from 'vue'

import { Button, FormLabel, Input, InputNumber, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import ImportDialog from './ImportDialog.vue'

interface SearchForm {
  schemeName?: string
  budgetTemplateId?: number | string | null
  budgetYear?: number | null
}

const searchForm = reactive<SearchForm>({
  schemeName: '',
  budgetTemplateId: null,
  budgetYear: null,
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
  if (searchForm.budgetYear != null && searchForm.budgetYear !== ('' as any)) {
    params.budgetYear = searchForm.budgetYear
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

const importDialogRef = ref<InstanceType<typeof ImportDialog>>()

const openImportDialog = () => {
  importDialogRef.value?.open()
}

const handleImportSuccess = () => {
  eventbus.$emit('searchBudgetReporting')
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
