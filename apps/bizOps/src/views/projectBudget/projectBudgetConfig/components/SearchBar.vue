<template>
  <div class="search-bar">
    <div class="flex items-center gap-[48px]">
      <Switch
        v-model="budgetType"
        :active-value="BudgetTypeEnum.PROJECT"
        :inactive-value="BudgetTypeEnum.DEPARTMENT"
        active-text="项目预算"
        inactive-text="部门及归口预算"
      />
      <FormLabel
        label="配置名称"
        pickerLabelTextClass="w-[70px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input v-model="searchText" clearable placeholder="输入配置名称" />
      </FormLabel>
    </div>
    <Button type="primary" @click="addEvent" :icon="Plus" class="ml-auto">
      <span class="ml-[4px]">新增配置</span>
    </Button>
  </div>
</template>

<script setup lang="ts">
import { BudgetTypeEnum } from '@bizOps/api/budgetConfig'
import { Plus } from '@element-plus/icons-vue'

import { computed } from 'vue'

import { Button, FormLabel, Input, Switch } from '@monorepo/ui'

const props = defineProps<{
  searchText: string
  budgetType: BudgetTypeEnum
}>()

const emit = defineEmits<{
  (e: 'update:searchText', value: string): void
  (e: 'update:budgetType', value: BudgetTypeEnum): void
  (e: 'add'): void
}>()

const searchText = computed({
  get: () => props.searchText,
  set: (val) => {
    emit('update:searchText', val)
  },
})
const budgetType = computed({
  get: () => props.budgetType,
  set: (val) => {
    emit('update:budgetType', val)
  },
})

const addEvent = () => {
  emit('add')
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 8px 16px;
  gap: 8px;
  border-radius: 8px;
  background-color: var(--fill-dark);
}
</style>
