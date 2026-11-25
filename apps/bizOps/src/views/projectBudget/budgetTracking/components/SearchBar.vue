<template>
  <div class="page-card filters">
    <div class="head">
      <RadioGroup v-model="categoryModel" size="small" @change="onCategoryChange">
        <RadioButton value="all">全部</RadioButton>
        <RadioButton
          v-for="item in categories"
          :key="item.value"
          :value="item.value"
        >
          {{ item.label }}
        </RadioButton>
      </RadioGroup>
      <div class="meta">
        <span>
          预算年度
          <b>{{ budgetYear }}</b>
        </span>
        <span>
          编制部门
          <b>{{ department }}</b>
        </span>
        <span>
          金额单位
          <b>{{ currencyUnit }}</b>
        </span>
      </div>
    </div>

    <div class="row">
      <div class="fields">
        <Input
          v-model="keywordModel"
          clearable
          placeholder="项目名称"
          style="width: 200px"
        />
        <SelectV2
          v-model="yearFilterModel"
          :options="yearOptions"
          placeholder="时间"
          style="width: 120px"
        />
        <SelectV2
          v-model="budgetStatusModel"
          :options="budgetStatusOptions"
          placeholder="经费执行状态"
          style="width: 150px"
        />
        <SelectV2
          v-model="runStatusModel"
          :options="runStatusOptions"
          placeholder="项目运行状态"
          style="width: 150px"
        />
      </div>
      <div class="actions">
        <Button @click="emit('reset')">重置</Button>
        <Button type="primary" @click="emit('export')">导出</Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import {
  Button,
  Input,
  RadioButton,
  RadioGroup,
  SelectV2,
} from '@monorepo/ui'

import type { SelectOption } from '../types'

const props = defineProps<{
  category: string
  keyword: string
  yearFilter: string | number
  budgetStatus: string
  runStatus: string
  categories: SelectOption[]
  yearOptions: SelectOption[]
  budgetStatusOptions: SelectOption[]
  runStatusOptions: SelectOption[]
  budgetYear: number
  department: string
  currencyUnit: string
}>()

const emit = defineEmits<{
  'update:category': [value: string]
  'update:keyword': [value: string]
  'update:yearFilter': [value: string | number]
  'update:budgetStatus': [value: string]
  'update:runStatus': [value: string]
  reset: []
  export: []
}>()

const categoryModel = computed({
  get: () => props.category,
  set: (val) => emit('update:category', String(val ?? 'all')),
})
const keywordModel = computed({
  get: () => props.keyword,
  set: (val) => emit('update:keyword', val),
})
const yearFilterModel = computed({
  get: () => props.yearFilter,
  set: (val) => emit('update:yearFilter', val),
})
const budgetStatusModel = computed({
  get: () => props.budgetStatus,
  set: (val) => emit('update:budgetStatus', String(val)),
})
const runStatusModel = computed({
  get: () => props.runStatus,
  set: (val) => emit('update:runStatus', String(val)),
})

const onCategoryChange = (val: string | number | boolean | undefined) => {
  emit('update:category', String(val ?? 'all'))
}
</script>

<style lang="scss" scoped>
.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
  flex-shrink: 0;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: var(--text-regular);

  b {
    font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  align-items: center;
  justify-content: space-between;
}

.fields {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}
</style>
