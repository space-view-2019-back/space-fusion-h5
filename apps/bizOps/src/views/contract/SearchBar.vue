<template>
  <div class="search-bar">
    <div class="flex flex-1 items-center">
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
      <FormLabel
        label="所属部门"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <SelectV2
          v-model="selectedDeptId"
          :options="deptOptions"
          placeholder="请选择所属部门"
          clearable
          filterable
          @change="handleDepartmentChange"
          style="width: 200px"
        />
      </FormLabel>
      <FormLabel
        label="项目编号"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model.trim="searchForm.projectNumber"
          placeholder="请输入项目编号"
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
          v-model.trim="searchForm.contractNumber"
          placeholder="请输入合同编号"
          clearable
          style="width: 200px"
        />
      </FormLabel>
      <Button @click="handleReset">重置</Button>
    </div>
    <div class="actions">
      <Button type="primary" :icon="Plus" @click="createContract">
        创建合同
      </Button>
      <Button @click="openDraftDialog" class="p-[10px]!">
        <el-icon><Document /></el-icon>
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ContractListRequest } from '@bizOps/api/contract'
import { Document, Plus } from '@element-plus/icons-vue'

import { onMounted, reactive, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { useDepartmentFilter } from './hooks/useDepartmentFilter'

const emit = defineEmits(['search'])

const searchForm = reactive<Partial<ContractListRequest>>({
  projectName: '',
  department: '',
  deptId: '',
  memberIdList: [],
  projectNumber: '',
  contractNumber: '',
})

const {
  selectedDeptId,
  deptOptions,
  handleDepartmentChange,
  resetDepartmentFilter,
  initDepartmentFilter,
} = useDepartmentFilter(searchForm)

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
  resetDepartmentFilter()
  searchForm.projectName = ''
  searchForm.projectNumber = ''
  searchForm.contractNumber = ''
  emit('search', {})
}

onMounted(async () => {
  await initDepartmentFilter()
})

const createContract = () => {
  eventbus.$emit('openCreateContractDialog', { mode: 'create' })
}

const openDraftDialog = () => {
  eventbus.$emit('openContractDraftDialog')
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

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
