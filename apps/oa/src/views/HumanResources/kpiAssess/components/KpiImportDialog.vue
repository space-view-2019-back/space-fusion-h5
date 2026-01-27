<template>
  <BaseDialog
    width="50%"
    v-model:visible="_visible"
    :showFullScreen="!AppStore.isMobile"
    :isFullScreen="AppStore.isMobile"
    :customClass="
      AppStore.isMobile
        ? 'kpi-import-dialog-mobile kpi-import-dialog'
        : 'kpi-import-dialog'
    "
    append-to-body
    :submitLoading="uploadLoading"
    @confirm="handleImport"
    @close="handleClose"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">KPI 考核导入</div>
      </div>
    </template>

    <div>
      <div class="mb-[15px] text-(--text-regular)">
        请上传需要导入的考核记录文件
      </div>
      <Form
        :model="form"
        :rules="rules"
        label-width="auto"
        label-position="left"
        ref="importFormRef"
      >
        <FormItem
          label="附 件"
          prop="fileList"
          show-type="dialog"
          class="upload-file"
          id="upload-file"
          label-position="top"
        >
          <UploadList
            v-model:file-list="form.fileList"
            tip="请上传 excel 文件"
            :limit="1"
          />
        </FormItem>
      </Form>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import { importKpiRecordApi } from '@oa/api/kpiInd'
import { useAppStore } from '@oa/store'

import { ref, watch } from 'vue'

import { ElLoading, ElMessage, type FormInstance } from 'element-plus'

import { BaseDialog, Form, FormItem, UploadList } from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    visible: boolean
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'refresh'): void
}>()

const AppStore = useAppStore()

const _visible = ref(props.visible)
watch(_visible, (newVal) => {
  emit('update:visible', newVal)
})
watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
  }
)

const form = ref({
  fileList: [] as any[],
})

const rules = ref({
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
})

const importFormRef = ref<FormInstance>()
const uploadLoading = ref(false)

const handleImport = () => {
  if (!importFormRef.value || uploadLoading.value) return
  importFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      if (form.value.fileList.length === 0) {
        ElMessage.warning('请先上传文件')
        return
      }

      const loadingInstance = ElLoading.service({
        target: '.kpi-import-dialog .el-dialog__body',
        lock: true,
        text: '导入中...',
        background: 'rgba(0, 0, 0, 0.7)',
      })

      try {
        uploadLoading.value = true
        const file = form.value.fileList[0].raw
        const res = await importKpiRecordApi(file)
        if (res.status) {
          ElMessage.success('导入成功')
          emit('refresh')
          _visible.value = false
        }
      } catch (error) {
        console.error(error)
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
.kpi-import-dialog {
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
      padding: 31px !important;
      background-color: var(--fill-dark) !important;
    }
    .left-container {
      display: none !important;
    }
  }

  &.kpi-import-dialog-mobile {
    .right-container {
      padding: 10px !important;
    }
  }
}
</style>
