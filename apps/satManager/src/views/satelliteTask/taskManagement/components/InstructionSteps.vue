<template>
  <el-steps
    align-center
    :active="currentActive"
    finish-status="success"
    :process-status="processStatus"
  >
    <el-step
      v-for="step in stepInfos"
      :key="step.title"
      :title="step.title"
      :description="step.description"
    />
  </el-steps>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const props = defineProps<{
  instruction: any
}>()

const currentActive = ref(0)
const processStatus = ref<'wait' | 'process' | 'success' | 'error'>('success')
const stepInfos = ref([
  {
    title: '等待处理',
    description: '',
    initDescription: '指令等待上注中',
  },
  {
    title: '指令前判',
    description: '',
    initDescription: '判断指令是否符合上注条件',
  },
  {
    title: '指令发送',
    description: '',
    initDescription: '发送指令到地面站',
  },
  {
    title: '指令后判',
    description: '',
    initDescription: '判断指令星上是否反应正确',
  },
  {
    title: '上注成功',
    description: '',
    initDescription: '',
  },
])

const updateStepInfos = () => {
  const sendStatus = props.instruction?.sendStatus
  if (!sendStatus) {
    return
  }

  const sendStatusStr = String(sendStatus)
  let currentActiveValue = Number(sendStatusStr.substr(0, 1))
  const currentStatusValue = Number(sendStatusStr.substr(1, 2))

  const statusMap: Record<number, 'wait' | 'process' | 'success' | 'error'> = {
    1: 'wait',
    2: 'process',
    3: 'success',
    4: 'error',
  }
  processStatus.value = statusMap[currentStatusValue] || 'success'

  /* 对41 51 52 53发送状态特殊处理 */
  if (sendStatus === 41) {
    processStatus.value = 'success'
  }
  if ([51, 52, 53].includes(sendStatus)) {
    currentActiveValue = currentActiveValue - 1
    stepInfos.value[currentActiveValue].title = '上注失败'
    processStatus.value = 'error'
  }
  currentActive.value = currentActiveValue
  stepInfos.value[currentActiveValue].description =
    props.instruction?.sendDesc || ''

  /* 当前进行到哪一步这一步之前的所有步骤都设置为成功 */
  for (let i = 0; i < currentActiveValue; i++) {
    stepInfos.value[i].description = stepInfos.value[i].initDescription
  }
}

onMounted(() => {
  updateStepInfos()
})
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
:deep(.el-step__icon) {
  width: 24px;
  height: 24px;
}

:deep(.el-step__title) {
  font-size: 13px;
}

:deep(.el-step__description) {
  font-size: 10px;
}
</style>
