<template>
  <div>
    <BaseDialog
      width="50%"
      v-model:visible="_visible"
      :showFullScreen="!AppStore.isMobile"
      :isFullScreen="AppStore.isMobile"
      :customClass="
        AppStore.isMobile ? 'upload-file-dialog-mobile upload-file-dialog' : 'upload-file-dialog'
      "
      append-to-body
      :submitLoading="uploadLoading"
      @confirm="handleUploadFile"
      @close="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            数据集文件上传
          </div>
        </div>
      </template>

      <div>
        <div class="mb-[15px] text-(--text-regular)">上传知识库的数据集</div>
        <Form
          :model="form"
          :rules="rules"
          label-width="auto"
          label-position="left"
          ref="uploadFileRef"
        >
          <FormItem
            label="附 件"
            prop="fileList"
            show-type="dialog"
            class="upload-file"
            id="upload-file"
          >
            <UploadList
              v-model:file-list="form.fileList"
              tip="请上传docx/excel/pdf文件，支持拖拽文件夹上传"
              allow-folder
              :max-height="300"
            />
          </FormItem>
        </Form>
      </div>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

import { ElMessage, type FormInstance } from 'element-plus'
import { ElLoading } from 'element-plus'

import { BaseDialog, Form, FormItem, UploadList } from '@monorepo/ui'

import { uploadLegacyFile } from '@oa/api/reg-dataset'
import { useAppStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'

const props = withDefaults(
  defineProps<{
    visible: boolean
    datasetOutId: string | number | undefined
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'autoAnalysis', fileList: any[]): void
}>()

const AppStore = useAppStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})
watch([() => props.visible], () => {
  _visible.value = props.visible
})

const form = ref({
  fileList: [],
})

const rules = ref({
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
})

const uploadFileRef = ref<FormInstance>()
const uploadLoading = ref(false)
const handleUploadFile = () => {
  if (!uploadFileRef.value || !props.datasetOutId || uploadLoading.value) return
  uploadFileRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const loadingInstance = ElLoading.service({
        target: '.upload-file-dialog .el-dialog__body',
        lock: true,
        text: '上传中...',
        background: 'rgba(0, 0, 0, 0.7)',
      })
      try {
        uploadLoading.value = true

        const formData = new FormData()
        form.value.fileList.forEach((file: any) => {
          // 创建新的 File 对象，去掉 webkitRelativePath 路径信息
          const newFile = new File([file.raw], file.raw.name, { type: file.raw.type })
          formData.append('files', newFile)
        })
        const res = await uploadLegacyFile(
          props.datasetOutId as string,
          currentFolderId.value,
          formData
        )
        if (res.status) {
          ElMessage.success('上传成功')
          eventbus.$emit('autoAnalysis', res.info)
          eventbus.$emit('updateDataBaseList')
          form.value.fileList = []
          uploadLoading.value = false
          _visible.value = false
        }
      } catch (error) {
        console.log(error)
      } finally {
        uploadLoading.value = false
        loadingInstance?.close()
      }
    }
  })
}

const handleClose = () => {
  form.value.fileList = []
}

const currentFolderId = ref('')
eventbus.$on('handleCurrentFolderId', (folderId: string) => {
  currentFolderId.value = folderId
})
</script>

<style lang="scss">
.upload-file-dialog {
  &.custom-dialog-full-screen {
    .el-dialog {
      border-radius: 0 !important;
    }

    .upload-list {
      max-height: 50vh;
    }
  }
  &.custom-dialog {
    .upload-list {
      max-height: 30vh;
    }
    .right-footer {
      // display: none !important;
      button {
        margin-right: 0 !important;
        background-color: var(--info-color) !important;
        &:hover {
          background-color: var(--form-border) !important;
          color: var(--text-primary) !important;
          span {
            color: var(--text-primary) !important;
          }
        }
      }
    }
    .right-container {
      padding: 31px 64px;
      background-color: var(--fill-dark) !important;
    }
    .left-container {
      display: none !important;
    }
  }

  &.upload-file-dialog-mobile {
    .right-container {
      padding: 10px !important;
    }
  }
}
</style>
