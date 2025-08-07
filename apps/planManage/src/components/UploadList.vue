<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">附件列表</div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div ref="uploadListRef">
          <UploadList
            v-model:file-list="uploadList"
            @on-change="handleUpload"
            :showList="false"
          />
        </div>

        <div class="mt-[12px]">
          <vxe-table
            :data="tableData"
            :scroll-y="{ enabled: true, gt: 0 }"
            show-overflow
            ref="TableRef"
            :height="height - uploadListHeight"
            align="center"
            border="none"
            stripe
            :row-config="{ isHover: true }"
            :auto-resize="false"
          >
            <vxe-column field="fileName" title="文件名" />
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
            <vxe-column field="url" title="操作" width="120">
              <template #default="{ row }">
                <div>
                  <Button
                    type="primary"
                    link
                    size="small"
                    @click="handleDownload(row)"
                  >
                    下载
                  </Button>
                  <Button
                    type="danger"
                    link
                    size="small"
                    @click="handleDelete(row)"
                  >
                    删除
                  </Button>
                </div>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </div>
    </BaseDialog>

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
import { Search } from '@element-plus/icons-vue'
import { useAppStore } from '@planManage/store/modules/app'
import { useElementSize } from '@vueuse/core'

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
  UploadList,
} from '@monorepo/ui'

import { addRemoteFileApi, deleteFileApi, getFileListApi } from '@/api/contract'
import { getTagUserList } from '@/hooks'
import { useBaseStore } from '@/store/modules/baseManage'
import Bus from '@/utils/eventbus'
import eventbus from '@/utils/eventbus'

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

const tableData = ref<any[]>([])
const getFileList = async () => {
  const res = await getFileListApi(plan.value.id)
  tableData.value = res.info || []
}

const handleUpload = async () => {
  const promiseList = uploadList.value.map((item: any) => {
    return addRemoteFileApi(plan.value.id, item.raw)
  })
  const res = await Promise.all(promiseList)
  if (res.length > 0) {
    getFileList()
    ElMessage.success('上传成功')
    uploadList.value = []
  }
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
        color: var(--success) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none;
  }
}

:deep(.classify-dialog) {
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
