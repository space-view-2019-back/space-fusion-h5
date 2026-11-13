<template>
  <div class="search-bar">
    <div class="search-bar__filters">
      <FormLabel
        label="字典名称"
        pickerLabelTextClass="w-[64px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="!w-[220px] inline-block"
      >
        <Input
          v-model="searchForm.name"
          clearable
          placeholder="请输入字典名称"
        />
      </FormLabel>

      <FormLabel
        label="标签"
        pickerLabelTextClass="w-[40px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="!w-[200px] inline-block"
      >
        <Input v-model="searchForm.label" clearable placeholder="请输入标签" />
      </FormLabel>

      <FormLabel
        label="值"
        pickerLabelTextClass="w-[28px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="!w-[200px] inline-block"
      >
        <Input v-model="searchForm.value" clearable placeholder="请输入值" />
      </FormLabel>

      <FormLabel
        label="类型"
        pickerLabelTextClass="w-[40px] !bg-(--text-white) !text-(--text-secondary)"
        pickerLabelClass="!w-[180px] inline-block"
      >
        <SelectV2
          v-model="searchForm.type"
          clearable
          placeholder="全部类型"
          :options="CustomDictTypeOptions"
          style="width: 100%"
        />
      </FormLabel>

      <Button @click="handleReset">重置</Button>
    </div>

    <div class="search-bar__actions">
      <Button type="primary" :icon="Plus" @click="handleCreate">
        新增字典
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CustomDictTypeOptions,
  QueryCustomDictDTO,
} from '@bizOps/api/customDict'
import { Plus } from '@element-plus/icons-vue'

import { reactive, watch } from 'vue'

import { Button, FormLabel, Input, SelectV2 } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

interface SearchForm {
  name: string
  label: string
  value: string
  type: string
}

const searchForm = reactive<SearchForm>({
  name: '',
  label: '',
  value: '',
  type: '',
})

const buildParams = (): QueryCustomDictDTO => {
  const params: QueryCustomDictDTO = {}
  if (searchForm.name) params.name = searchForm.name
  if (searchForm.label) params.label = searchForm.label
  if (searchForm.value) params.value = searchForm.value
  if (searchForm.type) params.type = searchForm.type
  return params
}

const handleSearch = () => {
  eventbus.$emit('searchCustomDict', buildParams())
}

watch(
  () => ({ ...searchForm }),
  () => {
    handleSearch()
  },
  { deep: true }
)

const handleReset = () => {
  searchForm.name = ''
  searchForm.label = ''
  searchForm.value = ''
  searchForm.type = ''
  eventbus.$emit('searchCustomDict', {})
}

const handleCreate = () => {
  eventbus.$emit('openCustomDictDialog', { mode: 'create' })
}
</script>

<style lang="scss" scoped>
.search-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--fill-base, #fff);
}

.search-bar__filters {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  min-width: 0;
}

.search-bar__actions {
  flex-shrink: 0;
  padding-top: 2px;
}
</style>
