<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="800px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="dialog-content">
      <!-- 测控任务表单 -->
      <TelemetryPlanForm
        v-if="type === 1"
        :data="data"
        :show-type="showType"
        :satellite-list="satelliteList"
        @success="handleSuccess"
        @cancel="handleCancel"
      />

      <!-- 数传任务表单 -->
      <DataTransmissionTaskForm
        v-else-if="type === 2"
        :data="data"
        :show-type="showType"
        :satellite-list="satelliteList"
        @success="handleSuccess"
        @cancel="handleCancel"
      />

      <!-- 成像任务表单 -->
      <ImagingTaskForm
        v-else-if="type === 3"
        :data="data"
        :show-type="showType"
        :satellite-list="satelliteList"
        @success="handleSuccess"
        @cancel="handleCancel"
      />
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'

import { computed } from 'vue'

import DataTransmissionTaskForm from './forms/DataTransmissionTaskForm.vue'
import ImagingTaskForm from './forms/ImagingTaskForm.vue'
import TelemetryPlanForm from './forms/TelemetryPlanForm.vue'

const props = defineProps<{
  modelValue: boolean
  type: number // 1=测控任务, 2=数传任务, 3=成像任务
  data: any
  showType: 'add' | 'edit' | 'detail'
}>()

const app = useAppStore()

const emit = defineEmits(['update:modelValue', 'success'])

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const dialogTitle = computed(() => {
  const typeMap: Record<number, string> = {
    1: '测控任务',
    2: '数传任务',
    3: '成像任务',
  }

  const actionMap: Record<string, string> = {
    add: '新建',
    edit: '编辑',
    detail: '详情',
  }

  return `${actionMap[props.showType]}${typeMap[props.type]}`
})

const satelliteList = computed(() => {
  const result = Object.values(app.satelliteGroup)
    .map((group: any) => {
      return group.map((item: any) => {
        return {
          value: item.id,
          label: item.cnName,
        }
      })
    })
    .flat()
  return result
})

const handleSuccess = () => {
  emit('success')
  visible.value = false
}

const handleCancel = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
.dialog-content {
  max-height: 70vh;
  overflow-y: auto;
}
</style>
