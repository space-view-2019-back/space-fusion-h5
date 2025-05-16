<template>
  <div>
    <BaseDialog
      width="50%"
      v-model:visible="_visible"
      :showFullScreen="true"
      :isFullScreen="false"
      customClass="upload-file-dialog "
      @confirm="handleUploadFile"
      @close="handleClose"
    >
      <template #right-header>
        <div class="flex-1">
          <div class="text-xl font-bold text-(--text-primary)">
            知识库文件上传
          </div>
        </div>
      </template>

      <div :class="{ 'vx-loading': uploadLoading }">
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
import { computed, defineEmits, onMounted, ref, watch } from 'vue'

import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import { BaseDialog, Form, FormItem, UploadList } from '@monorepo/ui'

import {
  regDatasetFile,
  uploadLegacyFile,
  uploadRegDatasetFile,
} from '@/api/reg-dataset'
import eventbus from '@/utils/eventbus'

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
  if (!uploadFileRef.value || !props.datasetOutId) return
  uploadFileRef.value.validate(async (valid: boolean) => {
    if (valid) {
      uploadLoading.value = true

      const formData = new FormData()
      form.value.fileList.forEach(async (file: any) => {
        formData.append('files', file.raw)
      })
      const res = await uploadLegacyFile(props.datasetOutId as string, formData)
      console.log(res, 'res')
      if (res.status) {
        ElMessage.success('上传成功')
        eventbus.$emit('autoAnalysis', res.info)
        eventbus.$emit('getRegDatasetList')
        form.value.fileList = []
        uploadLoading.value = false
        _visible.value = false
      }
    }
  })
}

const handleClose = () => {
  form.value.fileList = []
}
</script>

<style scoped lang="scss">
:deep(.custom-dialog) {
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px 64px;

    background: var(--form-label);
  }
  .left-container {
    display: none;
  }
}

:deep(.btns) {
  button {
    margin-left: 0;
  }
}

:deep(.upload-file-dialog) {
  width: 50%;
  height: 70%;
  right: auto;
  bottom: auto;
  transform: translate(50%, 20%);
  background: var(--fill-dark);

  .right-container,
  .el-dialog,
  .el-overlay-dialog,
  .el-dialog__body {
    width: 100% !important;
    height: 100% !important;
  }

  &.custom-dialog-full-screen {
    width: 100% !important;
    height: 100% !important;
    right: 0;
    bottom: 0;
    transform: translate(0, 0);
  }
  &.custom-dialog {
    .right-footer {
      display: flex !important;

      button {
        margin-right: 0 !important;
        background: var(--fill-base) !important;
      }
    }
  }
}
:deep(.el-overlay-dialog) {
  height: 100%;
  right: auto;
  bottom: auto;
}
</style>
