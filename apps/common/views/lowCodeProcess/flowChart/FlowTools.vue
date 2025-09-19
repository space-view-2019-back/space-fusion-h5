<template>
  <!-- 透视功能切换 -->
  <div class="flow-tools-top-left">
    <div class="tool-title">
      {{ processStore.processInfo?.name }}
    </div>
  </div>
  <div class="flow-tools-top-right">
    <Button type="primary" plain @click="handleSave" :loading="saveLoading">
      保存
    </Button>
    <Button type="primary" @click="handlePublish" :loading="publishLoading">
      发布
    </Button>
  </div>
  <div class="flow-tools-corner-buttons">
    <Button
      type="primary"
      plain
      :icon="Refresh"
      @click="refreshProcess"
      :loading="refreshLoading"
    >
      刷新流程
    </Button>
    <Button
      type="primary"
      plain
      @click="handleBack"
      :loading="loading"
      :icon="ArrowLeft"
    >
      返回
    </Button>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Refresh } from '@element-plus/icons-vue'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button } from '../../../../../packages/ui'
import { sleep } from '../../../../../utils'
import {
  byBusinessApi,
  processSaveApi,
  processUpdateApi,
} from '../../../api/code-wave-process/process'
import { useProcessStore } from '../../../store'
import eventbus from '../../../utils/eventbus'
import { createStartNode } from '../hooks'

const processStore = useProcessStore()

const emit = defineEmits(['goFlowHome'])

onMounted(() => {
  eventbus.$on('goFlowHome', () => {
    emit('goFlowHome')
  })
})
onBeforeUnmount(() => {
  eventbus.$off('goFlowHome')
})

const loading = ref(false)
const handleBack = async () => {
  emit('goFlowHome')
}

/**
 * 刷新流程
 */
const refreshLoading = ref(false)
const refreshProcess = async () => {
  refreshLoading.value = true
  try {
    const status = await updateProcessInfo()
    if (status) {
      ElMessage.success('流程刷新成功')
    }
  } finally {
    refreshLoading.value = false
  }
}

/**
 * 保存
 */
const saveLoading = ref(false)
const handleSave = async () => {
  saveLoading.value = true
  try {
    if (processStore.hasProcessJson) {
      const { status } = await processUpdateApi(processStore.processInfo)
      if (status) {
        ElMessage.success('保存成功')
        await updateProcessInfo()
      }
    } else {
      const { status } = await processSaveApi(
        processStore.processInfo.id,
        processStore.processInfo.processJson
      )
      if (status) {
        ElMessage.success('保存成功')
        await updateProcessInfo()
      }
    }
  } finally {
    saveLoading.value = false
  }
}

const updateProcessInfo = async () => {
  const { status, info } = await byBusinessApi(processStore.processInfo.busId)
  if (status) {
    if (info.processJson) {
      info.processJson = JSON.parse(info.processJson)
      processStore.setHasProcessJson(true)
    } else {
      info.processJson = createStartNode()
      processStore.setHasProcessJson(false)
    }
    processStore.setProcessInfo(info)
    return true
  }
}

/**
 * 发布
 */
const publishLoading = ref(false)
const handlePublish = async () => {
  publishLoading.value = true
  try {
    await sleep(1000)
    ElMessage.success('发布成功')
  } finally {
    publishLoading.value = false
  }
}
</script>
<style lang="scss" scoped>
.flow-tools-top-left {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 9;
  width: 240px;

  .tool-title {
    color: var(--primary-color);
    margin-bottom: 4px;
  }
}
.flow-tools-top-right {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 9;
}

/* 返回到模板页面 */
.flow-tools-corner-buttons {
  position: absolute;
  right: 80px;
  bottom: 80px;
  z-index: 999;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  :deep(.el-button) {
    width: 96px;
    margin: 0;
  }
}
</style>
