<template>
  <div class="search-bar">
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
    <Button type="primary" :icon="Plus" @click="createPlanningTracking">
      全周期及年度收入确认计划编制
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'

import { reactive, watch } from 'vue'

import {
  Button,
  CustomFormItem,
  Form,
  FormItem,
  FormLabel,
  Input,
} from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const emit = defineEmits(['search'])

interface SearchForm {
  schemeName?: string
}

const searchForm = reactive<SearchForm>({
  schemeName: '',
})

const handleSearch = () => {
  const params: any = {}

  if (searchForm.schemeName) {
    params.schemeName = searchForm.schemeName
  }

  emit('search', params)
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
  searchForm.schemeName = ''
  emit('search', {})
}

const createPlanningTracking = () => {
  eventbus.$emit('openCreatePlanningTrackingDialog', { mode: 'create' })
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
