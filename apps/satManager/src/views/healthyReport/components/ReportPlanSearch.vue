<template>
  <div class="report-plan-search">
    <div class="flex flex-1 items-center">
      <FormLabel label="卫星" pickerLabelClass="mr-[32px]  inline-block">
        <el-cascader
          v-model="searchForm.satelliteId"
          placeholder="请选择卫星"
          clearable
          filterable
          collapse-tags
          collapse-tags-tooltip
          style="width: 300px"
          :show-all-levels="false"
          :options="satelliteOptions"
          :props="cascaderProps"
        />
      </FormLabel>
      <FormLabel
        label="报表名称"
        pickerLabelClass="mr-[32px] !w-[260px] inline-block"
      >
        <Input
          v-model="searchForm.reportName"
          placeholder="请输入报表名称"
          clearable
          style="width: 200px"
        />
      </FormLabel>
    </div>
    <Button type="" @click="openGenerateDialog">报表生成计划</Button>
  </div>
  <ReportGenerateDialog v-model:visible="generateDialogVisible" />
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

import { Button, FormLabel, Input } from '@monorepo/ui'

import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'

import type { ReportPlanSearchParams } from '../types'
import ReportGenerateDialog from './ReportGenerateDialog.vue'

const emit = defineEmits<{
  search: [params: ReportPlanSearchParams]
}>()

const app = useAppStore()

const cascaderProps = { emitPath: false, multiple: true }

const satelliteOptions = computed(() =>
  app.satelliteGroupCascader.map((group) => ({
    value: group.value,
    label: group.label,
    children: group.children.map((sat) => ({
      ...sat,
      value: sat.id,
    })),
  }))
)

const searchForm = reactive<{
  satelliteId: string[]
  reportName: string
}>({
  satelliteId: [],
  reportName: '',
})

const generateDialogVisible = ref(false)

const openGenerateDialog = () => {
  eventbus.$emit('reportPlanListRequestPause', true)
  generateDialogVisible.value = true
}

watch(generateDialogVisible, (visible) => {
  if (!visible) {
    eventbus.$emit('reportPlanListRequestPause', false)
  }
})

watch(
  () => [searchForm.satelliteId, searchForm.reportName],
  () => {
    emit('search', {
      satelliteId: searchForm.satelliteId,
      reportName: searchForm.reportName,
    })
  },
  { deep: true }
)

const handleReset = () => {
  searchForm.satelliteId = []
  searchForm.reportName = ''
  emit('search', {
    satelliteId: [],
    reportName: undefined,
  })
}
</script>

<style scoped lang="scss">
.report-plan-search {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border: 1px solid var(--border-dark);
  background-color: var(--fill-dark);
  height: 55px;
  padding: 0 16px;
  flex-shrink: 0;
  border-radius: 8px;
}
</style>
