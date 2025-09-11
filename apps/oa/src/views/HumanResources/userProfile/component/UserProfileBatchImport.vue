<template>
  <div>
    <BaseDialog
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      destroy-on-close
      customClass="classify-dialog"
      @confirm="handleConfirm"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            批量导入员工信息
          </div>
        </div>
      </template>
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="flex items-center justify-between"></div>

        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            label-width="150px"
            label-position="left"
            v-auto-animate
            :autoItemWidth="true"
            require-asterisk-position="left"
            class="h-full pl-[20px]"
          >
            <CustomFormItem
              v-model="form.fileBase"
              showType="dialog"
              prop="fileBase"
              form-type=""
              label="下载批量上传模版"
            >
              <Button
                type="primary"
                size="small"
                @click="handleDownloadTemplate"
              >
                下载批量上传模版
              </Button>
            </CustomFormItem>
          </Form>

          <div
            class="mt-[10px] ml-[20px] border-t border-(--border-dark) pt-[10px]"
          >
            <UploadList
              v-model:fileList="fileList"
              tip="支持xlsx、xls、csv格式"
            />
          </div>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { defineEmits, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  CustomFormItem,
  Form,
  UploadList,
} from '@monorepo/ui'

import {
  userProfileBatchImportApi,
  userProfileBatchImportTemplateApi,
} from '@oa/api/userProfile'
import eventbus from '@oa/utils/eventbus'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

const fileList = ref<any[]>([])

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const form = ref({
  fileBase: '',
})

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
  if (!newVal) {
    fileList.value = []
  }
})

watch([() => props.visible], () => {
  _visible.value = props.visible
})

onMounted(() => {
  eventbus.$on('batchImportUserProfile', () => {
    _visible.value = true
  })
})

onBeforeUnmount(() => {
  eventbus.$off('batchImportUserProfile')
})

const handleConfirm = async () => {
  if (!fileList.value.length) {
    ElMessage.warning('请上传文件')
    return
  }

  const res = await userProfileBatchImportApi(fileList.value[0].raw)
  if (res.status) {
    ElMessage.success('导入成功')
    _visible.value = false
    emit('refresh')
  } else {
    ElMessage.error(res.message)
  }
}

const handleDownloadTemplate = async () => {
  const res = await userProfileBatchImportTemplateApi()
  if (res.status) {
    const a = document.createElement('a')
    a.href = res.info
    a.download = '员工信息批量导入模版.xlsx'
    a.click()
    a.remove()
    ElMessage.success('下载成功')
  }
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .vxe-table--scroll-y-top-corner {
    display: none !important;
  }
  .right-footer {
    button {
      margin-right: 0 !important;
    }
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
