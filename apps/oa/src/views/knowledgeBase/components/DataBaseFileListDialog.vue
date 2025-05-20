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
            <Button type="info" size="small" @click="handleUploadFile">
              上传文件
            </Button>
          </div>
        </div>

        <!-- 表格 -->
        <div class="mt-[30px] text-(-text-primary)">
          <vxe-table
            :data="tableData"
            :checkbox-config="{ trigger: 'cell' }"
            border="none"
            align="center"
            :height="height - 130"
            ref="Table"
          >
            <!-- <vxe-column type="checkbox" width="60"></vxe-column> -->
            <vxe-column field="name" title="名称">
              <template #default="{ row }">
                <div>
                  <Tag type="success" size="small" effect="plain">
                    {{ row.name }}
                  </Tag>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="chunk_count" title="分块数">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ row.chunk_count }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="create_time" title="上传时间">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ formatTime(row.create_time) }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="chunk_method" title="切片方法">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{ row.chunk_method }}
                </div>
              </template>
            </vxe-column>
            <vxe-column field="progress" title="解析状态">
              <template #default="{ row }">
                <div>
                  <Tag
                    type="success"
                    size="small"
                    effect="plain"
                    v-if="row.progress == 1"
                  >
                    解析完成
                  </Tag>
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
                        icon-class="分析"
                        size="14"
                        color="var(--primary-color)"
                        class="ml-[8px]"
                      />
                    </div>
                  </Tag>
                  <div v-if="row.progress > 0 && row.progress < 1">
                    <el-progress
                      :text-inside="true"
                      :stroke-width="26"
                      :percentage="row.progress * 100"
                    />
                  </div>
                </div>
              </template>
            </vxe-column>

            <!-- 创建用户 -->
            <vxe-column field="create_user" title="上传用户">
              <template #default="{ row }">
                <div class="text-sm text-(--text-primary)">
                  {{
                    DataBaseStore.userMap[row.createUserId]?.label ||
                    row.create_user
                  }}
                </div>
              </template>
            </vxe-column>

            <vxe-column field="operation" title="操作">
              <template #default="{ row }">
                <div class="btns">
                  <!-- <Button type="info" size="small" text>
                    <svg-icon
                      icon-class="refresh"
                      size="16"
                      color="var(--success-color)"
                    />
                  </Button>
                  <Button type="info" size="small" text>
                    <svg-icon
                      icon-class="wrench"
                      size="16"
                      color="var(--icon-primary)"
                    />
                  </Button>
                  <Button type="info" size="small" text>
                    <svg-icon
                      icon-class="edit"
                      size="16"
                      color="var(--icon-primary)"
                    />
                  </Button> -->
                  <Button
                    type="info"
                    size="small"
                    text
                    @click="handleDelete(row)"
                    v-if="dataBase.canEdit"
                  >
                    <svg-icon
                      icon-class="remove"
                      size="16"
                      color="var(--error-color)"
                    />
                  </Button>

                  <Button
                    type="info"
                    size="small"
                    text
                    @click="handleDownload(row)"
                  >
                    <svg-icon
                      icon-class="down"
                      size="12"
                      color="var(--icon-primary)"
                    />
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>

        <div class="pagination-container mt-[10px] justify-center">
          <Pagination
            :total="total"
            :page-size="form.pageSize"
            :current-page="form.page"
            :page-sizes="pageSizes"
            class="justify-center"
            size="small"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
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
  pageSize: 10,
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
      tableData.value = res.info.records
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
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;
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

:deep(.btns) {
  button {
    margin-left: 0;
  }
}
</style>
