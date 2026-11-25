<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="appStore.isMobile ? false : true"
      :isFullScreen="appStore.isMobile ? true : false"
      destroy-on-close
      :customClass="
        appStore.isMobile
          ? 'classify-dialog-mobile classify-dialog'
          : 'classify-dialog'
      "
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">附件列表</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div ref="uploadListRef">
          <div
            class="header flex items-center justify-between rounded-[12px] bg-(--fill-dark) p-[12px]"
          >
            <div class="flex items-center">
              <div class="mr-[16px]" v-if="!appStore.isMobile">文件名称</div>
              <Input
                v-model="search"
                placeholder="请输入文件名称"
                clearable
                style="width: 200px"
              />
            </div>
            <div>
              <el-upload
                :show-file-list="false"
                v-model:file-list="uploadList"
                :auto-upload="false"
                :on-change="handleUpload"
                :multiple="true"
              >
                <template #trigger>
                  <CustomTag
                    size="small"
                    customType="info"
                    class="mr-[8px] !h-[24px] cursor-pointer"
                    :padding="8"
                  >
                    <span class="ml-[5px]">上传附件</span>
                  </CustomTag>
                </template>
              </el-upload>
            </div>
          </div>
        </div>

        <div class="mt-[12px]">
          <vxe-table
            :data="fileList"
            :scroll-y="{ enabled: true, gt: 0 }"
            show-overflow
            ref="TableRef"
            :height="height - uploadListHeight"
            align="center"
            :loading="loading"
            border="none"
            :row-config="{ isHover: true }"
            :auto-resize="false"
          >
            <vxe-column type="seq" width="50" title="序号" fixed="left" />
            <vxe-column field="fileName" title="文件名" min-width="200" />
            <vxe-column field="createTime" title="上传时间" width="160" />
            <vxe-column field="user" title="上传人" width="100">
              <template #default="{ row }">
                <div>
                  <Tag
                    v-for="item in getTagUserList([row.createId])"
                    :key="item.id"
                    :type="item.type"
                    effect="plain"
                    size="small"
                  >
                    {{ item.name }}
                  </Tag>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="url" title="操作" width="150">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-[8px]">
                  <div>
                    <div
                      class="flex items-center rounded-[4px] border border-(--border-dark) px-[6px] py-[2px]"
                      @click="handlePreview(row)"
                      :class="
                        getIcon(row.filePath)
                          ? 'btn cursor-pointer'
                          : 'cursor-not-allowed'
                      "
                    >
                      <el-icon
                        size="16"
                        :color="
                          getIcon(row.filePath)
                            ? 'var(--icon-primary)'
                            : 'var(--form-border)'
                        "
                      >
                        <View />
                      </el-icon>
                    </div>
                  </div>

                  <div
                    class="btn flex cursor-pointer items-center rounded-[4px] border border-(--border-dark) p-[4px] px-[8px]"
                    @click="handleDownload(row)"
                  >
                    <SvgIcon
                      icon-class="down"
                      size="12"
                      color="var(--text-primary)"
                    />
                  </div>

                  <div
                    class="btn remove flex cursor-pointer items-center rounded-[4px] border border-(--border-dark) px-[5px] py-[1px]"
                    @click="handleDelete(row)"
                  >
                    <svg-icon
                      icon-class="remove"
                      size="18"
                      color="var(--color-error)"
                    />
                  </div>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </BaseDialog>

    <!-- 预览 -->
    <Preview
      v-model:visible="previewVisible"
      :previewData="previewUrl"
      :defaultType="previewType"
      :title="previewTitle"
    />

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定删除【${confirmDialogRow?.fileName}】吗？`"
      confirm-text="确定"
      :confirm-type="`danger`"
      :loading="confirmDialogLoading"
      @confirm="handleDeleteConfirm"
      :width="appStore.isMobile ? '90%' : '30%'"
    />
  </div>
</template>

<script setup lang="ts">
import { View } from '@element-plus/icons-vue'
import Preview from '@oa/views/documentManage/components/Preview.vue'
import { getIcon } from '@oa/views/knowledgeBase/utils'
import {
  addRemoteFileApi,
  deleteFileApi,
  getFileListApi,
} from '@planManage/api/contract'
import CustomTag from '@planManage/components/CustomTag.vue'
import { getTagUserList } from '@planManage/hooks'
import { useAppStore, useBaseStore } from '@planManage/store'
import Bus from '@planManage/utils/eventbus'
import eventbus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  ConfirmDialog,
  Input,
  Tag,
  Upload,
  UploadList,
} from '@monorepo/ui'

const base = useBaseStore()
const appStore = useAppStore()

const container = ref<HTMLDivElement>()
const uploadListRef = ref<HTMLDivElement>()
const { height, width } = useElementSize(container)
const { height: uploadListHeight } = useElementSize(uploadListRef)

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

const uploadList = ref([]) // 附件列表

const plan = ref<any>()
Bus.$on('showUploadList', (data: any) => {
  plan.value = data
  _visible.value = true
  getFileList()
})

onBeforeUnmount(() => {
  Bus.$off('showUploadList')
})

const search = ref('')
const loading = ref(false)

const tableData = ref<any[]>([])
const getFileList = async () => {
  loading.value = true
  const res = await getFileListApi(plan.value.id)
  tableData.value = res.info || []
  loading.value = false
}

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (row: any) => {
  const type = getIcon(row.filePath)
  if (!type) {
    ElMessage.info('该类型文件暂不支持预览')
    return
  }

  previewUrl.value = row.filePath
  previewVisible.value = true

  previewType.value = type
  previewTitle.value = row.fileName
}

const fileList = computed(() => {
  if (!search.value || !tableData.value.length) {
    return tableData.value
  }

  return tableData.value.filter((i: any) => {
    return PinyinMatch.match(i.fileName, search.value)
  })
})

let timer: any
const handleUpload = async (uploadFile: any, uploadFiles: any) => {
  clearTimeout(timer)

  // 校验文件大小
  if (uploadFile.size && uploadFile.size > 50 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过50MB')
    return
  }

  timer = setTimeout(() => {
    uploadList.value = uploadFiles
    loading.value = true
    uploadConfirm()
  }, 300)
}

const uploadConfirm = async () => {
  const promiseList = uploadList.value.map((item: any) => {
    return addRemoteFileApi(plan.value.id, item.raw)
  })
  const res = await Promise.all(promiseList)
  if (res.length > 0) {
    getFileList()
    ElMessage.success('上传成功')
    uploadList.value = []
  }
  loading.value = false
}

const handleDownload = (row: any) => {
  // 使用a标签下载
  const a = document.createElement('a')
  a.href = row.url
  a.download = row.fileName
  a.click()
}

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)
const confirmDialogRow = ref<any>()
const handleDelete = async (row: any) => {
  confirmDialogVisible.value = true
  confirmDialogRow.value = row
}
const handleDeleteConfirm = async () => {
  confirmDialogLoading.value = true
  const res = await deleteFileApi(confirmDialogRow.value.id)
  if (res.status) {
    confirmDialogVisible.value = false
    confirmDialogLoading.value = false
    getFileList()
    ElMessage.success('删除成功')
  }
  confirmDialogLoading.value = false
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
    padding: 31px;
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

:deep(.classify-dialog) {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }
  }

  &.classify-dialog-mobile {
    .right-container {
      padding: 10px 20px !important;

      .right-footer {
        button {
          width: auto !important;
          font-size: 12px !important;
          padding: 5px 11px !important;
          height: 28px !important;
        }
      }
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

:deep(.vxe-table--render-wrapper) {
  .vxe-header--column {
    background-color: var(--fill-light) !important;
  }
  .vxe-table--header-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }
}
</style>
