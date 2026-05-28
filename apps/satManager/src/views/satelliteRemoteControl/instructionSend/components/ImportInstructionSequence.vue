<template>
  <Dialog v-model:visible="dialogVisible" title="快速序列" width="50%">
    <div class="import-sequence-container flex flex-col gap-4 px-2">
      <!-- Header Actions -->
      <div class="flex items-center justify-between">
        <span class="header-tip text-sm">支持 .xlsx 格式文件导入</span>
        <Button
          type="primary"
          link
          :loading="exportLoading"
          @click="exportFile"
        >
          <i class="el-icon-download mr-1"></i>
          下载导入模板
        </Button>
      </div>

      <!-- Upload Section -->
      <div>
        <Upload
          v-if="!uploadList.length"
          class="upload-dragger-custom w-full"
          drag
          action="/"
          :auto-upload="false"
          @change="changeUploadFile"
          :show-file-list="false"
        >
          <div
            class="upload-placeholder flex flex-col items-center justify-center py-8"
          >
            <i class="el-icon-upload mb-2 text-4xl"></i>
            <div class="text-sm">点击上传 / 拖拽文件到此区域</div>
          </div>
        </Upload>

        <!-- File Status (Compact) -->
        <div
          v-else
          class="file-status-card flex items-center justify-between rounded p-3"
        >
          <div class="flex items-center gap-3 overflow-hidden">
            <div
              class="file-icon-box flex h-10 w-10 items-center justify-center rounded border"
            >
              <svg
                viewBox="0 0 1024 1024"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
              >
                <path
                  fill="currentColor"
                  d="M854.6 288.7c0.4 1 0.7 2.1 0.9 3.1l0.2 1.4v571.5c0 38.6-31.4 70-70 70H238.3c-38.6 0-70-31.4-70-70V159.3c0-38.6 31.4-70 70-70h396.6c1.1 0 2.2 0.3 3.3 0.9l1.3 0.2c0.9 0.2 1.9 0.6 2.8 1l1.1 0.6 211.2 196.7zM608 162.3v174.4h174.4L608 162.3z m176.6 244.4H568V162.3H238.3v702.4h546.3V406.7z"
                />
              </svg>
            </div>
            <div class="flex flex-col overflow-hidden">
              <span
                class="file-name truncate text-sm font-medium"
                :title="uploadList[0].name"
              >
                {{ uploadList[0].name }}
              </span>
              <div class="mt-1 flex items-center text-xs">
                <span
                  v-if="uploadLoading"
                  class="status-text loading flex items-center"
                >
                  <i class="el-icon-loading mr-1"></i>
                  解析中...
                </span>
                <span v-else class="status-text success flex items-center">
                  <i class="el-icon-success mr-1"></i>
                  解析成功
                  <Button
                    type="primary"
                    link
                    class="ml-2"
                    size="small"
                    @click="restUpload"
                  >
                    重新上传
                  </Button>
                </span>
              </div>
            </div>
          </div>
          <Button
            type="danger"
            link
            @click="restUpload"
            :disabled="uploadLoading"
          >
            <i class="el-icon-delete text-lg"></i>
          </Button>
        </div>
      </div>

      <!-- Sequence Content -->
      <div class="flex flex-col gap-2">
        <div class="content-title text-sm font-medium">序列内容</div>
        <div class="data-container min-h-[300px] rounded border p-2">
          <template
            v-if="sequenceList.dataList && sequenceList.dataList.length"
          >
            <el-tabs
              v-model="sequenceIndex"
              type="card"
              class="custom-tabs mb-2 w-full"
            >
              <el-tab-pane
                v-for="(item, index) in sequenceList.dataList"
                :key="index"
                :label="item.groupName"
                :name="`${index}`"
              />
            </el-tabs>

            <vxe-table
              :data="seqList"
              empty-text="暂无数据..."
              size="small"
              border="inner"
              :row-config="{ height: 40, isHover: true }"
              :height="300"
              show-overflow="tooltip"
              class="custom-table"
            >
              <vxe-column type="seq" title="序号" align="center" width="50" />
              <vxe-column
                field="insType"
                title="指令类型"
                align="center"
                width="90"
              />
              <vxe-column
                field="fileCode"
                title="星上代号"
                align="center"
                min-width="100"
              />
              <vxe-column
                field="insCode"
                title="指令代号"
                align="center"
                min-width="100"
              />
              <vxe-column
                field="insName"
                title="指令名称"
                align="center"
                min-width="120"
              />
              <vxe-column
                field="insContent"
                title="指令数据"
                align="center"
                min-width="120"
              />
            </vxe-table>
          </template>

          <div
            v-else
            class="empty-state flex h-[280px] flex-col items-center justify-center"
          >
            <i class="el-icon-document-remove mb-2 text-3xl"></i>
            <span>暂无数据</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <Button @click="dialogVisible = false" size="small">取 消</Button>
        <Button
          type="primary"
          @click="saveInsSequence"
          :loading="saveLoading"
          size="small"
        >
          保存序列
        </Button>
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { uploadFileApi } from '@common/api/sat-basic/file'
import { useAppStore } from '@common/store'

import { computed, ref, watch } from 'vue'

import { ElMessage, ElNotification } from 'element-plus'

import { Button, Dialog, Upload } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { userSequenceApi } from '@/utils/generatedRequest'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const appStore = useAppStore()
const satellite = computed(() => appStore.satellite)

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const exportLoading = ref(false)
const uploadLoading = ref(false)
const saveLoading = ref(false)
const uploadList = ref<any[]>([])
const sequenceIndex = ref('0')
const sequenceList = ref<any>({
  dataList: [],
})

const seqList = computed(() => {
  if (!sequenceIndex.value) {
    return []
  }
  return (
    sequenceList.value?.dataList[Number(sequenceIndex.value)]?.seqList || []
  )
})

const exportFile = async () => {
  exportLoading.value = true
  try {
    const res =
      await userSequenceApi.userSequenceControllerGetInstructionSeqTemplate()
    // TODO: 确认 res.data 类型和下载处理
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '批量导入模板.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('下载模板失败:', error)
    ElMessage.error('下载模板失败')
  } finally {
    exportLoading.value = false
  }
}

const changeUploadFile = (uploadFile: any) => {
  console.log(uploadFile, '--uploadFile--')

  if (uploadFile.size / 1024 / 1024 > 100) {
    ElMessage.error('上传文件不能超过100MB')
    return false
  }
  uploadList.value.push(uploadFile.raw)
  if (!uploadLoading.value) {
    upload()
  }
}

const upload = async () => {
  if (!satellite.value?.id) {
    ElMessage.error('未选择卫星')
    restUpload()
    return
  }

  uploadLoading.value = true
  try {
    const res = await uploadFileApi(appStore.systemId, uploadList.value[0])
    if (res.status) {
      ElMessage.success('文件上传成功')
      sequenceList.value = res.info
    } else {
      ElMessage.error(res.msg || '上传失败')
      restUpload()
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败')
    restUpload()
  } finally {
    uploadLoading.value = false
  }
}

const restUpload = () => {
  uploadList.value = []
  sequenceList.value = {
    dataList: [],
  }
}

const saveInsSequence = async () => {
  saveLoading.value = true
  let html = ''
  const pattern = /[\u4E00-\u9FFF\u3400-\u4DFF]+/

  sequenceList.value.dataList.forEach((item: any) => {
    item.seqList.forEach((i: any) => {
      if (pattern.test(i.insContent)) {
        html += `<b>${item.groupName} - ${i.insName}: </b> 指令数据不允许输入汉字 <br/>`
      }

      if (i.insType === '间接指令' && i.insContent.length > 8) {
        html += `<b>${item.groupName} - ${i.insName}: </b> 指令数据长度超8位 <br/>`
      }
    })
  })

  if (html) {
    ElNotification({
      title: '存在数据错误',
      type: 'warning',
      duration: 10000,
      dangerouslyUseHTMLString: true,
      message: html,
      customClass: 'saveInsSequenceWarning',
    })
    saveLoading.value = false
    return
  }

  try {
    const res = await userSequenceApi.userSequenceControllerBatchSave(
      sequenceList.value
    )
    if (res.data.status) {
      ElMessage.success('保存成功!')
      eventbus.$emit('batchSaveInsSequence')
      restUpload()
      sequenceIndex.value = '0'
      dialogVisible.value = false
    } else {
      ElMessage.error(res.data.msg || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saveLoading.value = false
  }
}

watch(
  () => dialogVisible.value,
  (val) => {
    if (!val) {
      restUpload()
    }
  }
)
</script>

<style scoped lang="scss">
.saveInsSequenceWarning {
  width: 400px !important;
  b {
    font-weight: bold;
  }
}

.import-sequence-container {
  .header-tip {
    color: var(--text-regular);
  }

  .upload-dragger-custom {
    :deep(.el-upload-dragger) {
      width: 100%;
      height: auto;
      background-color: var(--fill-light);
      border-color: var(--border-lighter);

      &:hover {
        border-color: var(--primary-color);
        background-color: var(--fill-base);
      }
    }
  }

  .upload-placeholder {
    color: var(--text-placeholder);
    i {
      color: var(--text-placeholder);
    }
    &:hover {
      color: var(--primary-color);
      i {
        color: var(--primary-color);
      }
    }
  }

  .file-status-card {
    background-color: var(--fill-light);
    border: 1px solid var(--border-lighter);
  }

  .file-icon-box {
    background-color: var(--fill-base);
    border-color: var(--border-lighter);
    color: var(--text-placeholder);
  }

  .file-name {
    color: var(--text-primary);
  }

  .status-text {
    &.loading {
      color: var(--primary-color);
    }
    &.success {
      color: var(--success-color);
    }
  }

  .content-title {
    color: var(--text-primary);
  }

  .data-container {
    background-color: var(--fill-base);
    border-color: var(--border-lighter);
  }

  .empty-state {
    color: var(--text-placeholder);
  }
}

// Ensure table header background matches theme if needed, usually vxe-table handles it but we can force it
:deep(.vxe-table--header-wrapper) {
  background-color: var(--fill-light);
}
</style>
