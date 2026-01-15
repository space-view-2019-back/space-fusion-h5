<template>
  <Dialog
    v-model:visible="visible"
    :title="dialogTitle"
    :close-on-click-modal="false"
    :fullscreen="true"
    destroy-on-close
    @close="handleCancel"
  >
    <div class="dialog-content h-full w-full overflow-y-auto">
      <div
        class="mx-auto h-full"
        :style="{
          width: dialogWidth,
        }"
      >
        <!-- 测控任务表单 -->
        <TelemetryPlanForm
          ref="telemetryPlanFormRef"
          v-if="type === 1"
          :data="data"
          :show-type="showType"
          :satellite-list="satelliteList"
          @success="handleSuccess"
          @cancel="handleCancel"
        />

        <!-- 数传任务表单 -->
        <DataTransmissionTaskForm
          ref="dataTransmissionTaskFormRef"
          v-else-if="type === 2"
          :data="data"
          :show-type="showType"
          :satellite-list="satelliteList"
          @success="handleSuccess"
          @cancel="handleCancel"
        />

        <!-- 成像任务表单 -->
        <ImagingTaskForm
          ref="imagingTaskFormRef"
          v-else-if="type === 3"
          :data="data"
          :show-type="showType"
          :satellite-list="satelliteList"
          @success="handleSuccess"
          @cancel="handleCancel"
        />
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end">
        <Button @click="handleCancel" size="small">取消</Button>
        <Button
          type="primary"
          @click="handleSubmit"
          size="small"
          :loading="loading"
        >
          确定
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'

import { computed, ref } from 'vue'

import { Button, Dialog } from '@monorepo/ui'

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
const instructionGeneratorStore = useInstructionGeneratorStore()

const telemetryPlanFormRef = ref<InstanceType<typeof TelemetryPlanForm>>()
const dataTransmissionTaskFormRef =
  ref<InstanceType<typeof DataTransmissionTaskForm>>()
const imagingTaskFormRef = ref<InstanceType<typeof ImagingTaskForm>>()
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
  return `${actionMap[props.showType]}${typeMap[props.type]} ${props.data?.code ? `- ${props.data?.code}` : ''}`
})

const dialogWidth = computed(() => {
  if (app.isMobile) {
    return '100%'
  }
  return '930px'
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

const loading = ref(false)

const handleSubmit = () => {
  loading.value = true
  try {
    if (props.type === 1) {
      telemetryPlanFormRef.value?.handleSubmit(() => {
        loading.value = false
      })
    } else if (props.type === 2) {
      dataTransmissionTaskFormRef.value?.handleSubmit(() => {
        loading.value = false
      })
    } else if (props.type === 3) {
      imagingTaskFormRef.value?.handleSubmit(() => {
        loading.value = false
      })
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSuccess = () => {
  emit('success')
  visible.value = false
}

const handleCancel = () => {
  visible.value = false
  instructionGeneratorStore.setTemplateDetail(null)
}
</script>

<style scoped lang="scss">
.dialog-content {
  scrollbar-width: thin;
  scrollbar-color: var(--fill-darker) var(--fill-light);

  &::-webkit-scrollbar {
    width: 8px !important;
    height: 8px !important;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light) !important;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(
      135deg,
      var(--fill-darker) 0%,
      var(--border-dark) 100%
    ) !important;
    border-radius: 4px;
    transition: background 0.3s ease;

    &:hover {
      background: linear-gradient(
        135deg,
        var(--text-regular) 0%,
        var(--fill-darker) 100%
      ) !important;
    }
  }
}

:deep(.el-dialog__body) {
  height: calc(100% - 80px);
  .dialog-form-item {
    padding-top: 0 !important;
  }
}
</style>
