<template>
  <div class="process-chart" v-loading="loading">
    <ProcessDefinitionNav @get-process-definition-list="detailByBus" />
    <flowChart />

    <FlowDrawer />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeMount, onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  createProcessDefinitionApi,
  createProcessVersionApi,
  detailByBusApi,
  getProcessDefinitionListApi,
  processSaveApi,
  updateProcessVersionApi,
} from '../../api/code-wave-process/process'
import { useLowCode } from '../../store/modules/lowCode'
import eventbus from '../../utils/eventbus'
import FlowDrawer from './drawer/index.vue'
import flowChart from './flowChart/index.vue'
import { createStartNode } from './hooks'
import ProcessDefinitionNav from './ProcessDefinitionNav.vue'

const loading = ref(false)
const lowCode = useLowCode()

onBeforeMount(async () => {
  loading.value = true
  try {
    await detailByBus()
  } finally {
    loading.value = false
  }
})

const detailByBus = async () => {
  const busId = lowCode.formDesign.id
  const busType = '0'
  const { status, info } = await detailByBusApi(busId, busType)
  if (status) {
    if (info) {
      await getProcessDefinitionList(info.id)
    } else {
      /* 不存在流程定义，需要：1.先创建流程定义；2.创建流程版本 */
      const info = await createProcessDefinition()
      if (info) {
        await detailByBus()
      }
    }
  }
}

/**
 * 1.先创建流程定义
 */
const createProcessDefinition = async () => {
  const { status, info } = await createProcessDefinitionApi({
    busId: lowCode.formDesign.id,
    busType: '0',
    processName: lowCode.formDesign.id,
    description: '',
  })
  if (status) {
    return info
  }
  return null
}

const getProcessDefinitionList = async (processDefinitionId: string) => {
  const { status, info } =
    await getProcessDefinitionListApi(processDefinitionId)
  if (status) {
    if (info.length > 0) {
      lowCode.setProcessDefinitionList(info)
    } else {
      /* 创建流程版本 */
      const info = await createProcessVersion(processDefinitionId)
      if (info) {
        await getProcessDefinitionList(processDefinitionId)
      }
    }
  }
}

const createProcessVersion = async (processDefinitionId: string) => {
  const { status, info } = await createProcessVersionApi({
    processDefinitionId: processDefinitionId,
    processJson: createStartNode(),
    published: false,
  })
  if (status) {
    return info
  }
  return null
}

/**
 * 根据已知的processDefinition复制一个
 */
const copyProcessDefinition = async () => {
  await detailByBus()

  const findNoPublished = lowCode.processDefinitionList.find(
    (e: any) => !e.published
  )
  /* 更新草稿 */
  if (findNoPublished) {
    const { processJson } = lowCode.processDefinition
    console.log('updateProcessVersionApi', processJson)
    const { status } = await updateProcessVersionApi({
      versionId: findNoPublished.id,
      processJson: processJson,
    })
    if (status) {
      await detailByBus()
    }
    return
  }

  if (!findNoPublished) {
    // 新建草稿
    const { processDefinitionId, processJson } = lowCode.processDefinition
    console.log('updateProcessVersionApi', processJson)
    const { status } = await createProcessVersionApi({
      processDefinitionId,
      processJson,
      published: false,
    })
    if (status) {
      await detailByBus()
    }
  }
}

onMounted(() => {
  eventbus.$on('copyProcessDefinition', copyProcessDefinition)
})

onBeforeUnmount(() => {
  eventbus.$off('copyProcessDefinition')
})

/**
 * 更新流程版本（仅限草稿版本published为false）
 */
const saveProcess = async () => {
  if (lowCode.processDefinition.published) {
    return
  }
  console.log(
    lowCode.processDefinition.processJson,
    '---lowCode.processDefinition.processJson---'
  )

  const { status } = await updateProcessVersionApi({
    versionId: lowCode.processDefinition.id,
    processJson: lowCode.processDefinition.processJson,
  })
  if (status) {
    await detailByBus()
  }
}

onMounted(() => {
  eventbus.$on('saveProcess', saveProcess)
})
onBeforeUnmount(() => {
  eventbus.$off('saveProcess')
})
</script>
<style lang="scss" scoped>
.process-chart {
  display: flex;
  flex-direction: column;
  position: relative;
  gap: 8px;
  width: 100%;
  height: 100%;
  overflow: auto;
}
</style>
