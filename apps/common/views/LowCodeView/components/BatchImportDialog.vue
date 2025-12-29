<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      width="800px"
      title="批量导入数据"
      destroy-on-close
      :close-on-click-modal="false"
      append-to-body
    >
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <Form
            ref="formRef"
            :model="form"
            label-width="150px"
            label-position="left"
          >
            <CustomFormItem label="模版" form-type="">
              <div class="flex w-full items-center justify-end">
                <Button size="small" @click="handleDownloadTemplate">
                  下载批量导入模版
                </Button>
              </div>
            </CustomFormItem>
          </Form>

          <div class="mt-[10px] ml-[20px] pt-[10px]">
            <UploadList
              v-model:fileList="fileList"
              tip="支持xlsx、xls、csv格式"
              :limit="1"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <Button plain @click="_visible = false" size="small">取消</Button>
        <Button type="primary" @click="handleConfirm" size="small">确定</Button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { exportTemplateApi, importFormDataApi } from '@common/api/low-code'
import { useLowCode } from '@common/store/modules/lowCode'

import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, CustomFormItem, Dialog, Form, UploadList } from '@monorepo/ui'

import { useExportOrUpload } from '../hooks/exportOrUpload'

const lowCodeStore = useLowCode()
const { handleDownloadFormTemplate, handleExportTemplate } = useExportOrUpload()

const props = withDefaults(
  defineProps<{
    visible?: boolean
  }>(),
  {}
)

const form = ref({
  fileBase: '',
})
const fileList = ref<any[]>([])

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'success'): void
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

const handleConfirm = async () => {
  try {
    handleDownloadFormTemplate(fileList.value[0].raw, () => {
      _visible.value = false
      fileList.value = []
    })
  } catch (error) {
    console.error(error)
    ElMessage.error('导入失败')
  }
}

const handleDownloadTemplate = async () => {
  handleExportTemplate()
}
</script>

<style scoped lang="scss"></style>
