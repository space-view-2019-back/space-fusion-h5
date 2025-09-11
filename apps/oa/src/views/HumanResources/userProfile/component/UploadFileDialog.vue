<template>
  <div>
    <BaseDialog
      width="50%"
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      customClass="upload-file-dialog"
      append-to-body
      :submitLoading="uploadLoading"
      @confirm="handleUploadFile"
      @close="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            用户附件上传
          </div>
        </div>
      </template>

      <div>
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
              tip="请上传docx/excel/pdf文件"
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

import { uploadFileApi } from '@common/api/sat-basic/file'
import { useAppStore } from '@oa/store'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'complete', resList: any[]): void
}>()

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

const appStore = useAppStore()

const uploadFileRef = ref<FormInstance>()
const uploadLoading = ref(false)
const handleUploadFile = () => {
  if (!uploadFileRef.value) return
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

        const reqList = form.value.fileList.map(async (file: any) => {
          return uploadFileApi(appStore.systemId, file.raw)
        })

        const resList = await Promise.all(reqList)
        if (resList.every((res) => res.status)) {
          emit(
            'complete',
            resList.map((res) => res.info)
          )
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
      display: none;
    }
  }
}
</style>
