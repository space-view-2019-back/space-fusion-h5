<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="false"
      :isFullScreen="true"
      destroy-on-close
      :customClass="
        AppStore.isMobile
          ? 'data-base-file-list-dialog-mobile data-base-file-list-dialog'
          : 'data-base-file-list-dialog'
      "
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ `${dataBase?.name}-数据集管理` }}
          </div>
        </div>
      </template>
      <div class="h-full" ref="container">
        <!-- Tabs 容器 -->
        <Tabs v-model="activeTab" class="h-full">
          <!-- 文件列表 Tab -->
          <TabPane label="文档数据" name="fileList" class="h-full">
            <div class="flex h-full flex-col">
              <div class="pt-[10px] text-(--text-regular)">
                上传并管理知识库的数据集，解析成功后才能进行问答
              </div>

              <!-- 搜索栏 -->
              <div class="mt-[14px] flex items-center justify-between">
                <div class="flex h-[28px] w-[480px]">
                  <div class="mr-[20px] w-[240px]">
                    <FormLabel label="筛选范围">
                      <SelectV2
                        v-model="searchRange"
                        placeholder="请选择筛选范围"
                        :options="[
                          {
                            label: '当前目录',
                            value: 'current',
                          },
                          {
                            label: '全部目录',
                            value: 'all',
                          },
                        ]"
                      />
                    </FormLabel>
                  </div>
                  <FormLabel label="文件名称">
                    <Input v-model="name" size="small" />
                  </FormLabel>
                </div>

                <div>
                  <!-- <Button type="primary" size="small" @click="batchDownloadFiles">
                    批量下载
                  </Button> -->
                  <span v-if="dataBase.canEdit" class="ml-[10px]">
                    <Button
                      type="danger"
                      size="small"
                      @click="batchDeleteFiles"
                    >
                      批量删除
                    </Button>
                    <Button
                      type="info"
                      class="!border-none !bg-(--border-dark)"
                      size="small"
                      @click="handleUploadFile"
                    >
                      <span class="text-(--text-primary)">上传文件</span>
                    </Button>
                  </span>
                </div>
              </div>

              <!-- 表格 -->
              <div class="text-(-text-primary) mt-[30px] h-[calc(100%-100px)]">
                <FileTable
                  :dataBase="dataBase"
                  :name="name"
                  :visible="visible"
                  :searchRange="searchRange"
                  @handle-upload="handleUploadFile"
                  @handle-preview="handlePreview"
                  @handle-delete="handleDelete"
                  @handle-download="handleDownload"
                  @handle-save-name="handleSaveName"
                  @handle-edit="handleEdit"
                  @handle-analyze="handleAnalyze"
                />
              </div>
            </div>
          </TabPane>

          <!-- 审批列表 Tab -->
          <TabPane label="审批列表" name="approvalList" class="h-full">
            <ApprovalList :dataBase="dataBase" :visible="visible" />
          </TabPane>
        </Tabs>
      </div>
      <!-- 文件上传 -->
      <UploadFileDialog
        v-model:visible="uploadFileVisible"
        :dataset-out-id="dataBase?.datasetOutId"
      />

      <ConfirmDialog
        v-model:visible="deleteDialogVisible"
        :title="`确定删除【${deleteFile?._name}】吗？`"
        :confirm-text="`确定`"
        :confirm-type="`danger`"
        @confirm="deleteFileConfirm"
        :loading="deleteLoading"
        append-to-body
      />

      <!-- 预览 -->
      <Preview
        v-if="isDataBase"
        v-model:visible="previewVisible"
        :previewData="previewUrl"
        :defaultType="previewType"
        :title="previewTitle"
        show-watermark
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import {
  accessRegDatasetFile,
  deleteRegDatasetFile,
  downloadRegDatasetFile,
  getFileIdByFileOutId,
  getRegDatasetFileList,
  parseRegDatasetFile,
  updateRegDatasetFileName,
} from '@oa/api/reg-dataset'
import { deleteFolderApi } from '@oa/api/reg-dataset/folderFiler'
import { Doc } from '@oa/api/reg-dataset/types'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  ConfirmDialog,
  EditableText,
  FormLabel,
  Input,
  SelectV2,
  TabPane,
  Tabs,
} from '@monorepo/ui'
import { BaseDialog } from '@monorepo/ui'

import Preview from '../../documentManage/components/Preview.vue'
import { getIcon } from '../utils'
import ApprovalList from './ApprovalList.vue'
import FileTable from './FileTable.vue'
import UploadFileDialog from './UploadFileDialog.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)
const AppStore = useAppStore()
const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!_visible.value) {
    searchRange.value = 'current'
    name.value = ''
    eventbus.$emit('getRegDatasetList')
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const name = ref('')

const searchRange = ref('current')

const activeTab = ref('fileList')

watch(activeTab, (val) => {
  if (val === 'approvalList') {
    eventbus.$emit('getApprovalList')
  }
})

const dataBase = ref({
  id: '',
  name: '',
  datasetOutId: '',
  canEdit: false,
})
onMounted(() => {
  eventbus.$on('knowledgeBaseFileListDialog', (data: any) => {
    _visible.value = true
    dataBase.value = data
  })
})

onBeforeUnmount(() => {
  eventbus.$off('knowledgeBaseFileListDialog')
  eventbus.$off('autoAnalysis')
})

const uploadFileVisible = ref(false)

const handleUploadFile = () => {
  uploadFileVisible.value = true
}

const deleteDialogVisible = ref(false)
const deleteLoading = ref(false)
const deleteFile = ref<Doc>()
const handleDelete = async (row: Doc) => {
  deleteDialogVisible.value = true
  deleteFile.value = row
}
const deleteFileConfirm = async () => {
  if (deleteLoading.value) {
    return
  }
  deleteLoading.value = true

  let res: any
  if (deleteFile.value?.type === 'file') {
    res = await deleteRegDatasetFile({
      datasetOutId: dataBase.value.datasetOutId,
      fileOutId: deleteFile.value?.fileOutId || '',
    })
  } else {
    res = await deleteFolderApi({
      folderId: deleteFile.value?.id || '',
      // @ts-ignore
      datasetId: deleteFile.value?.datasetId || '',
    })
  }
  if (res.status) {
    eventbus.$emit('autoAnalysis')
    eventbus.$emit('getRegDatasetList')
    eventbus.$emit('updateDataBaseList')
    ElMessage.success('删除成功')
  }
  deleteDialogVisible.value = false
  deleteLoading.value = false
}

// 解析
const handleAnalyze = async (row: Doc) => {
  row.progress = 0.01
  Analyze([row.id])
}

const Analyze = async (ids: string[]) => {
  const res = await parseRegDatasetFile({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutIds: ids,
  })
}

const handleDownload = async (row: Doc) => {
  const res = await downloadRegDatasetFile({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutId: row.fileOutId,
  })
  if (res) {
    // @ts-ignore
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.style.display = 'none'
    link.href = url
    link.setAttribute('download', row.fileName)
    document.body.appendChild(link)
    link.click()
  }
}

const handleSaveName = async ({ name, row }: { name: string; row: Doc }) => {
  // @ts-ignore
  await updateRegDatasetFileName({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutId: row.id,
    name: name + '.' + row.name?.split('.')[1],
  })
}

const editMap = ref<Record<string, boolean>>({})
const handleEdit = (row: Doc) => {
  editMap.value[row.id] = !editMap.value[row.id]
}

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (item: any) => {
  const type = getIcon(item.fileName)
  if (!type) {
    ElMessage.info('该类型文件暂不支持预览')
    return
  }

  const fileIdRes: any = await getFileIdByFileOutId(item.fileOutId)
  const fileId = fileIdRes?.info
  if (!fileId) {
    ElMessage.warning('获取文件标识失败')
    return
  }

  // 使用预览接口，请求头添加 X-Access-Mode: view
  const res: any = await accessRegDatasetFile(fileId)
  // @ts-ignore
  const url = window.URL.createObjectURL(new Blob([res.data]))
  previewUrl.value = url
  previewVisible.value = true

  previewType.value = type
  previewTitle.value = item.fileName
}
const isDataBase = ref(true)
onMounted(() => {
  eventbus.$on('tab-change', (tab: string) => {
    if (tab === 'knowledgeBase') {
      isDataBase.value = true
    } else {
      isDataBase.value = false
    }
  })
})

const batchDeleteFiles = () => {
  eventbus.$emit('batchDeleteFiles')
}

const batchDownloadFiles = () => {
  eventbus.$emit('batchDownloadFiles')
}
</script>

<style scoped lang="scss">
.picker-label {
  height: 32px;
}
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
    background-color: var(--bg-page) !important;
    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--bg-page) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

:deep(.data-base-file-list-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.data-base-file-list-dialog-mobile {
    .right-container {
      padding: 10px !important;
    }
  }
}

:deep(.vxe-table--scroll-x-handle) {
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--form-border) !important;
    border-radius: 10px;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.data-base-file-name) {
  .el-input__wrapper {
    border: 0 !important;
    box-shadow: none !important;
  }
}
</style>
