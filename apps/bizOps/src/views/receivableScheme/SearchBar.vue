<template>
  <div class="search-bar">
    <el-radio-group v-model="tab" size="small" @change="onTabChange">
      <el-radio-button value="all">全部</el-radio-button>
      <el-radio-button value="RECEIVABLE">收款</el-radio-button>
      <el-radio-button value="EXPENDITURE">付款</el-radio-button>
    </el-radio-group>

    <div class="row">
      <div class="flex flex-1 items-center">
        <FormLabel
          label="方案名称"
          pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
          pickerLabelClass="mr-[32px] !w-[260px] inline-block"
        >
          <Input
            v-model="searchForm.schemeName"
            clearable
            placeholder="请输入方案名称"
          />
        </FormLabel>

        <Button @click="handleReset">重置</Button>
      </div>
      <Button type="primary" :icon="Plus" @click="createReceivableScheme">
        增加收付款计划
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

import { reactive, ref, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

import { ContractNatureEnum } from '@bizOps/api/contract'
import eventbus from '@/utils/eventbus'

const emit = defineEmits(['search'])

interface SearchForm {
  schemeName?: string
  contractNature?: ContractNatureEnum | null
}

const tab = ref<string>('all')

const searchForm = reactive<SearchForm>({
  schemeName: '',
  contractNature: null,
})

const handleSearch = () => {
  const params: Record<string, any> = {}

  if (searchForm.schemeName) {
    params.schemeName = searchForm.schemeName
  }
  if (searchForm.contractNature) {
    params.contractNature = searchForm.contractNature
  }

  emit('search', params)
}

const onTabChange = (val: string | number | boolean | undefined) => {
  if (val === 'all' || val === undefined) {
    searchForm.contractNature = null
  } else {
    searchForm.contractNature = val as ContractNatureEnum
  }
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

const handleReset = () => {
  tab.value = 'all'
  searchForm.schemeName = ''
  searchForm.contractNature = null
  emit('search', {})
}

const createReceivableScheme = () => {
  eventbus.$emit('openCreateReceivableSchemeDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
