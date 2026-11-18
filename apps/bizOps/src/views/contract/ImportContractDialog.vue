<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="560"
    title="导入合同"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="import-body">
      <p class="tip-text">请上传需要导入的合同文件</p>
      <UploadList
        v-model:file-list="fileList"
        tip="支持 xlsx、xls、csv 格式"
        :types="['.xlsx', '.xls', '.csv']"
        :limit="1"
        :single="true"
      />
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" :loading="loading" @click="handleConfirm">
        确定
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { importContractApi } from '@bizOps/api/contract'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import { Button, Dialog, UploadList } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

const dialogVisible = ref(false)
const loading = ref(false)
const fileList = ref<UploadUserFile[]>([])

const handleClose = () => {
  dialogVisible.value = false
  fileList.value = []
}

const handleConfirm = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请上传文件')
    return
  }

  const file = fileList.value[0]?.raw
  if (!file) {
    ElMessage.warning('请重新选择文件')
    return
  }

  loading.value = true
  try {
    const { status } = await importContractApi(file)
    if (status) {
      ElMessage.success('导入成功')
      handleClose()
      eventbus.$emit('queryTable')
    }
  } catch (error) {
    console.error('导入合同失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  eventbus.$on('openImportContractDialog', () => {
    dialogVisible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openImportContractDialog')
})
</script>

<style lang="scss" scoped>
.import-body {
  padding: 8px 4px 4px;
}

.tip-text {
  margin: 0 0 12px;
  color: var(--text-regular);
  font-size: 13px;
}
</style>
