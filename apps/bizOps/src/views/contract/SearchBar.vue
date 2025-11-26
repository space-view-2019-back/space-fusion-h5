<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center">
      <FormLabel
        label="合同名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.contractName"
          placeholder="请输入合同名称"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <FormLabel
        label="合同编号"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.contractNumber"
          placeholder="请输入合同编号"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <FormLabel
        label="对方单位"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.counterpartyUnit"
          placeholder="请输入对方单位"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <FormLabel
        label="项目名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.projectName"
          placeholder="请输入项目名称"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <Button @click="handleReset">重置</Button>
    </div>
    <Button type="primary" :icon="Plus" @click="createContract">
      创建合同
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ContractListRequest } from '@bizOps/api/contract'
import { Plus } from '@element-plus/icons-vue'

import { reactive } from 'vue'
import { watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const emit = defineEmits(['search'])

const searchForm = reactive<Partial<ContractListRequest>>({
  contractName: '',
  contractNumber: '',
  counterpartyUnit: '',
  projectName: '',
})

const handleSearch = () => {
  emit('search', { ...searchForm })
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
  searchForm.contractName = ''
  searchForm.contractNumber = ''
  searchForm.counterpartyUnit = ''
  searchForm.projectName = ''
  emit('search', {})
}

const createContract = () => {
  eventbus.$emit('openCreateContractDialog', { mode: 'create' })
}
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
