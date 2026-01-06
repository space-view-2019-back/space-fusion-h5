<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      width="800px"
      title="批量导入型号分系统设备"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <div class="mt-[12px] h-[calc(100%-20px)]" ref="container">
        <div class="mt-[12px]">
          <!-- 下载批量导入模版 -->

          <Form
            ref="formRef"
            :model="form"
            label-width="150px"
            label-position="left"
          >
            <CustomFormItem label="模版" form-type="">
              <div class="flex w-full justify-end items-center">
                <Button
                  size="small"
                  @click="handleDownloadTemplate"
                >
                  下载批量导入模版
                </Button>
              </div>
            </CustomFormItem>
          </Form>

          <div class="mt-[10px] ml-[20px] pt-[10px]">
            <UploadList
              v-model:fileList="fileList"
              tip="支持xlsx、xls、csv格式"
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
import { Search } from '@element-plus/icons-vue'
import eventbus from '@quality/utils/eventbus'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import {
  BaseDialog,
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  UploadList,
  CustomFormItem,
} from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const { height } = useElementSize(container)

import { batchImportModelSubsystemDeviceApi } from '@/api/batchImport'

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
  if (!fileList.value.length) {
    ElMessage.warning('请上传文件')
    return
  }
  console.log(fileList.value)

  const res: any = await batchImportModelSubsystemDeviceApi(fileList.value[0].raw)
  if (res.status) {
    ElMessage.success(res.info)
    _visible.value = false
    eventbus.$emit('queryModelSubsystemDeviceTable')
  } else {
    ElMessage.error(res.message)
  }
}

const handleDownloadTemplate = async () => {

}

eventbus.$on('openBatchImportModelSubsystemDeviceDialog', () => {
  _visible.value = true
})

onBeforeUnmount(() => {
  eventbus.$off('openBatchImportModelSubsystemDeviceDialog')
})
</script>

<style scoped lang="scss"></style>

