<template>
  <div class="condition-bar flex h-full items-center rounded-[3px] p-[10px]">
    <div class="flex flex-1 items-center">
      <FormLabel label="任务模板" class="mr-[12px]">
        <Select
          v-model="condition.templateId"
          placeholder="请选择任务模板"
          size="small"
          style="width: 300px"
          clearable
          @change="handleTemplateChange"
        >
          <SelectOption
            v-for="item in instructionTemplates"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </Select>
      </FormLabel>

      <FormLabel label="任务时间" class="mr-[12px]">
        <div class="instruction-generator-condition-bar flex items-center">
          <Select
            v-model="condition.timeType"
            size="small"
            style="width: 110px"
            class="time-type-select"
          >
            <SelectOption label="任务时长" :value="1" />
            <SelectOption label="结束时间" :value="2" />
          </Select>

          <DatePicker
            v-model="condition.startTime"
            type="datetime"
            placeholder="开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
            size="small"
            :editable="true"
            style="width: 220px"
            class="time-start-date-picker"
          />

          <DatePicker
            v-if="condition.timeType === 2"
            v-model="condition.endTime"
            type="datetime"
            placeholder="结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            format="YYYY-MM-DD HH:mm:ss"
            :editable="true"
            size="small"
            style="width: 220px"
            class="time-end-date-picker"
          />

          <Input
            v-if="condition.timeType === 1"
            v-model="condition.timeDuration"
            placeholder="任务时长(秒)"
            size="small"
            style="width: 200px"
          />
        </div>
      </FormLabel>

      <Button
        type="primary"
        size="small"
        @click="handleGenerateClick"
        v-auth="['生成指令', route, app.satellite?.id]"
      >
        生成指令
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useInstructionGeneratorStore } from '@satManager/store/modules/instructionGenerator'

import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { useAppStore } from '@common/store/index'
import {
  Button,
  DatePicker,
  FormLabel,
  Input,
  Select,
  SelectOption,
} from '@monorepo/ui'

import { useInstructionGenerator } from '../hooks/useInstructionGenerator'

const route = useRoute()
const app = useAppStore()
const emit = defineEmits(['generate'])

const { getInstructionTemplates, setTemplateDetail } = useInstructionGenerator()
const instructionGeneratorStore = useInstructionGeneratorStore()
const { condition, instructionTemplates, satellite } = toRefs(
  instructionGeneratorStore
)

// 添加调试日志，检查 store 对象
console.log('ConditionBar - initialized at:', new Date().toISOString())
console.log(
  'ConditionBar - instructionGeneratorStore:',
  instructionGeneratorStore
)
console.log(
  'ConditionBar - instructionGeneratorStore.templateDetail:',
  instructionGeneratorStore.templateDetail
)

// 监听 instructionTemplates 的变化
watch(
  instructionTemplates,
  (newVal) => {
    console.log(
      'ConditionBar - instructionTemplates changed at:',
      new Date().toISOString()
    )
    console.log('ConditionBar - instructionTemplates:', newVal)
  },
  { immediate: true, deep: true }
)

const handleTemplateChange = (val: any) => {
  console.log('handleTemplateChange called at:', new Date().toISOString())
  console.log('instructionTemplates.value:', instructionTemplates.value)

  const template = instructionTemplates.value.find(
    (item: any) => item.id === val
  )

  console.log('template', template)
  console.log('val', val)

  // 使用 nextTick 确保 DOM 更新完成
  nextTick(() => {
    setTemplateDetail(template)
  })
}

const handleGenerateClick = () => {
  if (!condition.value.startTime) {
    ElMessage.error('请选择开始时间')
    return
  }

  if (condition.value.timeType === 1) {
    if (!condition.value.timeDuration) {
      // Optional: warn if duration is empty but maybe it's allowed? Old code didn't strictly block but logic implies it.
    }
    const start = new Date(condition.value.startTime).getTime()
    const duration = Number(condition.value.timeDuration) || 0
    const end = start + duration * 1000

    const endDate = new Date(end)
    const pad = (n: number) => (n < 10 ? '0' + n : n)
    const Y = endDate.getFullYear()
    const M = pad(endDate.getMonth() + 1)
    const D = pad(endDate.getDate())
    const h = pad(endDate.getHours())
    const m = pad(endDate.getMinutes())
    const s = pad(endDate.getSeconds())
    condition.value.endTime = `${Y}-${M}-${D} ${h}:${m}:${s}`
  }

  emit('generate')
}

onMounted(() => {
  getInstructionTemplates()
})

watch(
  () => satellite.value,
  () => {
    condition.value.templateId = ''
    getInstructionTemplates()
  }
)

onBeforeUnmount(() => {
  // 清空选择器中的值
  condition.value.templateId = ''
  condition.value.startTime = ''
  condition.value.endTime = ''
  condition.value.timeDuration = null
})
</script>

<style scoped lang="scss">
.condition-bar {
  background-color: var(--fill-base);
  border-color: var(--border-lighter);

  :deep(.el-select),
  :deep(.el-input__wrapper),
  :deep(.el-input) {
    border-radius: 0 !important;
    height: 26px;
    .el-input {
      height: 26px;
    }
  }

  .time-type-select {
    :deep(.el-select__wrapper) {
      border-radius: 0 !important;
      border-right: 0px !important;
    }
  }

  .instruction-generator-condition-bar {
    :deep(.time-end-date-picker) {
      border-right: 0px !important;
    }
    :deep(.time-start-date-picker) {
      .el-input__wrapper {
        border-right: 0px !important;
      }
    }
  }
}

.label-container {
  background-color: var(--fill-light);
}

.label-text {
  color: var(--text-regular);
}
</style>
