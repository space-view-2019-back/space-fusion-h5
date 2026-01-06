<template>
  <div>
    <Dialog
      v-model:visible="_visible"
      title="上传文件"
      destroy-on-close
      append-to-body
      class="file-to-data-dialog"
    >
      <div class="mt-[12px] flex h-full flex-col" ref="container">
        <div class="flex items-center justify-between">
          <!-- <FormItem
            label="上传文件"
            prop="fileList"
            show-type="dialog"
            class="upload-file w-full"
            id="upload-file"
          >
            <div class="w-full flex justify-end">
              <Upload v-model:file-list="fileList" />
            </div>
          </FormItem> -->
          <UploadList v-model:file-list="fileList" />
        </div>

        <div class="mt-[12px] flex-1" ref="tableContainer">
          <!-- <vxe-table
            :data="tableData"
            border="none"
            show-overflow
            :height="height"
          >
            <vxe-column type="seq" width="70"></vxe-column>
            <vxe-column field="name" title="Name"></vxe-column>
            <vxe-column field="sex" title="Sex"></vxe-column>
            <vxe-column field="age" title="Age"></vxe-column>
          </vxe-table> -->
        </div>
      </div>

      <template #footer>
        <div class="footer-buttons">
          <Button size="small" @click="close">关闭</Button>
          <Button type="primary" size="small" @click="handleStartConvert">
            确定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { ref, watch } from 'vue'

import { Button, Dialog, FormItem, Upload, UploadList } from '@monorepo/ui'

const container = ref<HTMLDivElement>()
const fileList = ref<any[]>([])
const tableContainer = ref<HTMLDivElement>()
const { height } = useElementSize(tableContainer)

const props = withDefaults(
  defineProps<{
    visible?: boolean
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

const open = () => {
  _visible.value = true
}

const close = () => {
  _visible.value = false
}

const handleStartConvert = () => {
  console.log('开始转换')
}

const tableData = ref<any[]>([
  {
    id: 10001,
    name: 'Test1',
    role: 'Develop',
    sex: 'Man',
    age: 28,
    address: 'test abc',
  },
  {
    id: 10002,
    name: 'Test2',
    role: 'Test',
    sex: 'Women',
    age: 22,
    address: 'Guangzhou',
  },
  {
    id: 10003,
    name: 'Test3',
    role: 'PM',
    sex: 'Man',
    age: 32,
    address: 'Shanghai',
  },
  {
    id: 10004,
    name: 'Test4',
    role: 'Designer',
    sex: 'Women',
    age: 24,
    address: 'Shanghai',
  },
])

defineExpose({
  open,
  close,
})
</script>

<style scoped lang="scss">
.footer-buttons {
  margin-top: 12px;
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

<style lang="scss">
.file-to-data-dialog {
//   height: 70vh;

  .el-dialog__body {
    height: calc(100% - 100px);
  }
}
</style>
