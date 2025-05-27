<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="true"
      customClass="data-base-file-list-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            {{ `${dataBase?.name}-数据集管理` }}
          </div>
        </div>
      </template>
      <div class="h-full" ref="container">
        <div class="text-(--text-regular)">
          上传并管理知识库的数据集，解析成功后才能进行问答
        </div>

        <!-- 搜索栏 -->
        <div class="mt-[14px] flex items-center justify-between">
          <div class="h-[28px] w-[230px]">
            <FormLabel label="文件名称">
              <Input v-model="name" size="small" />
            </FormLabel>
          </div>
          <div v-if="dataBase.canEdit">
            <!-- <Button type="info" size="small">批量操作</Button> -->
            <Button
              type="info"
              class="!border-none !bg-(--border-dark)"
              size="small"
              @click="handleUploadFile"
            >
              <span class="text-(--text-primary)">上传文件</span>
            </Button>
          </div>
        </div>

        <!-- 表格 -->
        <div class="mt-[30px] text-(-text-primary)">
          <vxe-table
            :data="tableData"
            :checkbox-config="{ trigger: 'cell' }"
            :scroll-y="{ enabled: true, gt: 100 }"
            :scroll-x="{ enabled: true, gt: 100 }"
            border="none"
            align="center"
            :height="height - 100"
            show-overflow
            ref="Table"
            :row-config="{ useKey: true, keyField: 'id' }"
          >
            <vxe-column field="name" title="名称" min-width="200">
              <template #default="{ row }">
                <div
                  class="data-base-file-name flex items-center justify-center"
                >
                  <Tag type="success" size="small" effect="plain">
                    <div
                      class="max-w-[calc(15vw-40px)] overflow-hidden leading-[19px] text-ellipsis whitespace-nowrap"
                    >
                      <EditableText
                        v-if="dataBase.canEdit"
                        :model-value="row._name"
                        :is-edit="row.isEdit"
                        @save="handleSaveName($event, row)"
                      >
                        <span class="text-sm">
                          {{ row._name }}
                        </span>
                      </EditableText>
                      <span v-else class="text-sm">
                        {{ row._name }}
                      </span>
                    </div>
                  </Tag>
                  <Button
                    v-if="dataBase.canEdit"
                    type="info"
                    size="small"
                    text
                    class="ml-[5px] !p-[5px] !px-0"
                    @click="row.isEdit = !row.isEdit"
                  >
                    <svg-icon
                      icon-class="edit"
                      size="26"
                      color="var(--icon-primary)"
                      class="translate-y-[1px] cursor-pointer"
                    />
                  </Button>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="chunk_count" title="分块数" width="100">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ row.chunk_count }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="create_time" title="上传时间" min-width="200">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ formatTime(row.create_time) }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="chunk_method" title="切片方法" width="150">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ row.chunk_method }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="progress" title="解析状态" width="150">
              <template #default="{ row }">
                <div class="flex items-center justify-center">
                  <div v-if="row.progress == 1">
                    <Tag type="success" size="small" effect="plain">
                      解析成功
                    </Tag>
                    <Button
                      v-if="dataBase.canEdit"
                      type="info"
                      size="small"
                      text
                      class="ml-[5px] !p-[5px]"
                      @click="handleAnalyze(row)"
                    >
                      <svg-icon
                        icon-class="refresh"
                        size="20"
                        color="var(--success-color)"
                      />
                    </Button>
                  </div>
                  <Tag
                    type="primary"
                    size="small"
                    effect="plain"
                    v-if="row.progress == 0"
                    @click="handleAnalyze(row)"
                  >
                    <div class="flex cursor-pointer items-center">
                      待解析
                      <svg-icon
                        v-if="dataBase.canEdit"
                        icon-class="分析"
                        size="14"
                        color="var(--primary-color)"
                        class="ml-[8px]"
                      />
                    </div>
                  </Tag>
                  <div
                    v-if="row.progress > 0 && row.progress < 1"
                    class="flex-1"
                  >
                    <el-progress
                      :text-inside="true"
                      :stroke-width="26"
                      :percentage="Number(row.progress * 100).toFixed(2)"
                    />
                  </div>
                  <div v-if="row.progress < 0">
                    <Tag type="danger" size="small" effect="plain">
                      解析失败
                    </Tag>

                    <Button
                      v-if="dataBase.canEdit"
                      type="info"
                      size="small"
                      text
                      class="ml-[5px] !p-[5px]"
                      @click="handleAnalyze(row)"
                    >
                      <svg-icon
                        icon-class="refresh"
                        size="16"
                        color="var(--success-color)"
                      />
                    </Button>
                  </div>
                </div>
              </template>
            </vxe-column>

            <!-- 创建用户 -->
            <vxe-column field="create_user" title="上传用户" min-width="100">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{
                    DataBaseStore.userMap[row.createUserId]?.label ||
                    row.create_user
                  }}
                </div>
              </template>
            </vxe-column>

            <vxe-column
              field="operation"
              title="操作"
              width="150"
              fixed="right"
            >
              <template #default="{ row }">
                <div class="btns flex items-center justify-center">
                  <Button
                    type="info"
                    size="small"
                    text
                    @click="handleDelete(row)"
                    class="!p-[5px]"
                    v-if="dataBase.canEdit"
                  >
                    <svg-icon
                      icon-class="remove"
                      size="20"
                      color="var(--error-color)"
                    />
                  </Button>

                  <Button
                    type="info"
                    size="small"
                    text
                    class="!ml-[10px] !p-[5px]"
                    @click="handleDownload(row)"
                  >
                    <svg-icon
                      icon-class="down"
                      size="15"
                      color="var(--icon-primary)"
                    />
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
      <!-- 文件上传 -->
      <UploadFileDialog
        v-model:visible="uploadFileVisible"
        :dataset-out-id="dataBase?.datasetOutId"
      />

      <ConfirmDialog
        v-model:visible="deleteDialogVisible"
        :title="`确定删除【${deleteFile?.name}】吗？`"
        :confirm-text="`确定`"
        :confirm-type="`danger`"
        @confirm="deleteFileConfirm"
        :loading="deleteLoading"
        append-to-body
      />
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { debounce } from 'lodash-es'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  ConfirmDialog,
  EditableText,
  FormLabel,
  Input,
  Pagination,
  Switch,
  Tag,
} from '@monorepo/ui'
import { BaseDialog } from '@monorepo/ui'

import {
  deleteRegDatasetFile,
  downloadRegDatasetFile,
  getRegDatasetFileList,
  parseRegDatasetFile,
  updateRegDatasetFileName,
} from '@/api/reg-dataset'
import { Doc } from '@/api/reg-dataset/types'
import { useDataBaseStore } from '@/store/modules/DataBase'
import eventbus from '@/utils/eventbus'

import UploadFileDialog from './UploadFileDialog.vue'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const DataBaseStore = useDataBaseStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

const timer = ref()
watch([() => props.visible], (newVal) => {
  _visible.value = props.visible
  if (_visible.value) {
    getFileList()
    timer.value = setInterval(() => {
      getFileList()
    }, 3000)
  } else {
    clearInterval(timer.value)
  }
})

const container = ref<HTMLElement>()
const { width, height } = useElementSize(container)

const Table = ref()
watch(
  [() => width.value],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const name = ref('')
const total = ref(10)
const pageSizes = ref([10, 20, 30, 40])
const form = ref({
  page: 1,
  pageSize: 10000,
})
const handleSizeChange = (size: number) => {
  form.value.pageSize = size
  form.value.page = 1
  getFileList()
}

// 分页
const handleCurrentChange = (current: number) => {
  form.value.page = current
  getFileList()
}

watch(
  [() => name.value],
  debounce(() => {
    getFileList()
  }, 100)
)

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
  eventbus.$on('autoAnalysis', (fileList: Doc[]) => {
    Analyze(fileList.map((item) => item.id))
  })
})

onBeforeUnmount(() => {
  eventbus.$off('knowledgeBaseFileListDialog')
  eventbus.$off('autoAnalysis')
})

const tableData = ref<Doc[]>([])

const loading = ref(false)
const getFileList = async () => {
  loading.value = true
  try {
    const res = await getRegDatasetFileList({
      datasetOutId: dataBase.value.datasetOutId,
      keywords: name.value,
      page: form.value.page,
      pageSize: form.value.pageSize,
    })
    console.log(res)
    if (res.status) {
      tableData.value = res.info.records.map((i) => ({
        ...i,
        isEdit: false,
        // @ts-ignore
        _name: i.name?.split('.')[0],
      }))
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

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
  deleteLoading.value = true
  const res = await deleteRegDatasetFile({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutId: deleteFile.value?.id || '',
  })
  if (res.status) {
    getFileList()
    eventbus.$emit('getRegDatasetList')
    eventbus.$emit('updateDataBaseList')
  }
  deleteDialogVisible.value = false
  deleteLoading.value = false
}

// 返回时间
const formatTime = (time: string) => {
  return dayjs(Number(time)).format('YYYY-MM-DD HH:mm:ss')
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
  if (res.status) {
    getFileList()
  }
}

const handleDownload = async (row: Doc) => {
  const res = await downloadRegDatasetFile({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutId: row.id,
  })
  if (res) {
    // @ts-ignore
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.style.display = 'none'
    link.href = url
    link.setAttribute('download', row.name)
    document.body.appendChild(link)
    link.click()
  }
}

const handleSaveName = async (txt: string, row: Doc) => {
  // @ts-ignore
  row._name = txt
  await updateRegDatasetFileName({
    datasetOutId: dataBase.value.datasetOutId,
    fileOutId: row.id,
    name: txt + '.' + row.name?.split('.')[1],
  })
}
</script>

<style scoped lang="scss">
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
    display: none;
  }
}

:deep(.data-base-file-list-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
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
