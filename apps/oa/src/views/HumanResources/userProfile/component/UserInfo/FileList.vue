<template>
  <div>
    <div class="mt-[20px] px-[20px]">
      <UploadList
        class="!p-[0px]"
        v-model:fileList="fileList"
        :showList="false"
        tip="支持xlsx、xls、csv格式"
        @change="handleChange"
      />

      <div
        class="upload-list mt-[10px] max-h-[55vh] min-h-[30px] overflow-y-auto"
      >
        <div
          v-for="(i, index) in currentUser.attachmentList"
          :key="index"
          class="mb-[10px]"
        >
          <el-alert
            title=""
            effect="dark"
            type="info"
            class="file-alert"
            :closable="false"
          >
            <div class="flex items-center justify-between">
              <div class="flex-1 text-sm">
                {{ getFileName(i) }}
              </div>

              <div>
                <Button
                  type="info"
                  size="small"
                  text
                  class="!ml-[5px] !p-[6px]"
                  @click="handleDownload(i)"
                >
                  <svg-icon
                    icon-class="down"
                    size="14"
                    color="var(--icon-primary)"
                  />
                </Button>

                <Button
                  type="danger"
                  size="small"
                  text
                  class="!ml-[5px] !p-[6px]"
                  @click="handleRemove(i)"
                >
                  <svg-icon
                    icon-class="remove"
                    size="18"
                    color="var(--error-color)"
                  />
                </Button>
              </div>
            </div>
          </el-alert>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import type { FormInstance } from 'element-plus'

import { Button, CustomFormItem, UploadList } from '@monorepo/ui'

import { uploadFileApi } from '@/api/sat-basic/file'
import { useAppStore } from '@/store'

const props = defineProps<{
  currentUser: {
    attachmentList: any[]
    id?: string
  }
}>()

const handleRemove = (item: any) => {
  props.currentUser.attachmentList = props.currentUser.attachmentList.filter(
    (i: any) => i !== item
  )
}

const appStore = useAppStore()
const fileList = ref<any[]>([])
const handleChange = async (file: any) => {
  const res = await uploadFileApi(appStore.systemId, file.raw)
  if (res.status) {
    // @ts-ignore
    props.currentUser.attachmentList.push(res.info)
    // 上传一个后，清空文件列表
    fileList.value = []
  }
}

const getFileName = (item: any) => {
  return item?.split('_')[1]
}

const handleDownload = (item: any) => {
  const a = document.createElement('a')
  a.href = item.url
  a.download = item.name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    document.body.removeChild(a)
  }, 100)
}
</script>

<style scoped lang="scss">
:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
</style>
