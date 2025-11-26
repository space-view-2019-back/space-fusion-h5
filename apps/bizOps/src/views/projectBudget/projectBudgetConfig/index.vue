<template>
  <div class="flex h-full flex-col gap-[8px]">
    <SearchBar
      v-model:searchText="searchText"
      v-model:budgetType="budgetType"
      @add="handleAdd"
    />
    <TableList
      ref="tableListRef"
      :budgetType="budgetType"
      :searchText="searchText"
    />
  </div>
</template>

<script setup lang="ts">
import { BudgetTypeEnum } from '@bizOps/api/budgetConfig'

import { ref } from 'vue'

import SearchBar from './components/SearchBar.vue'
import TableList from './components/TableList.vue'

const searchText = ref('')
const budgetType = ref<BudgetTypeEnum>(BudgetTypeEnum.PROJECT)
const tableListRef = ref<InstanceType<typeof TableList>>()

const handleAdd = () => {
  tableListRef.value?.addEvent()
}
</script>

<style lang="css" scoped></style>
