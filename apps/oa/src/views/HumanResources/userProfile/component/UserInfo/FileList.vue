<template>
  <div class="h-[70vh]" ref="fileListRef">
    <div class="mt-[20px] px-[20px]">
      <div
        class="header flex items-center justify-between rounded-[12px] bg-(--fill-dark) p-[12px]"
      >
        <div class="flex items-center">
          <div class="mr-[16px]">文件名称</div>
          <Input
            v-model="search"
            placeholder="请输入文件名称"
            clearable
            style="width: 200px"
          />
        </div>
        <div>
          <CustomTag
            size="small"
            customType="info"
            class="mr-[8px] !h-[24px] cursor-pointer"
            :padding="8"
            @click="handleUpload"
          >
            <span class="ml-[5px]">上传附件</span>
          </CustomTag>
        </div>
      </div>

      <div
        class="user-select-none mt-[8px] overflow-hidden rounded-[12px] border border-(--border-dark)"
      >
        <vxe-table
          :data="fileList"
          align="center"
          border="none"
          show-overflow
          :height="height - 40"
          :scroll-y="{ enabled: true, gt: 10 }"
          :row-config="{ isHover: true }"
        >
          <vxe-column field="name" title="名称" align="left">
            <template #default="{ row }">
              <div class="flex items-center">
                <SvgIcon
                  icon-class="file-icon"
                  size="16"
                  color="var(--primary-color)"
                />
                <span class="ml-[8px]">{{ getFileName(row.url) || '-' }}</span>
              </div>
            </template>
          </vxe-column>
          <vxe-column field="createTime" title="创建时间" width="100">
            <template #default="{ row }">
              <div class="text-center">
                {{ row.createTime || '-' }}
              </div>
            </template>
          </vxe-column>
          <vxe-column field="updateTime" title="更新时间" width="100">
            <template #default="{ row }">
              <div class="text-center">
                {{ row.updateTime || '-' }}
              </div>
            </template>
          </vxe-column>
          <vxe-column field="updateUser" title="更新用户" width="100">
            <template #default="{ row }">
              <div class="text-center">
                {{ row.updateUser || '-' }}
              </div>
            </template>
          </vxe-column>
          <vxe-column field="operation" title="操作" width="150">
            <template #default="{ row }">
              <div class="operation flex items-center justify-center gap-[8px]">
                <div
                  class="flex items-center rounded-[4px] border border-(--border-dark) px-[6px] py-[2px]"
                  @click="handlePreview(row.url)"
                  :class="
                    getIcon(row.url)
                      ? 'btn cursor-pointer'
                      : 'cursor-not-allowed'
                  "
                >
                  <el-icon
                    size="16"
                    :color="
                      getIcon(row.url)
                        ? 'var(--icon-primary)'
                        : 'var(--icon-disabled)'
                    "
                  >
                    <View />
                  </el-icon>
                </div>

                <div
                  class="btn flex cursor-pointer items-center rounded-[4px] border border-(--border-dark) p-[4px] px-[8px]"
                  @click="handleDownload(row)"
                >
                  <SvgIcon
                    icon-class="down"
                    size="12"
                    color="var(--text-primary)"
                  />
                </div>

                <!-- <div
                  class="btn remove flex cursor-pointer items-center rounded-[4px] border border-(--border-dark) px-[5px] py-[1px]"
                  @click="handleDelete(row)"
                >
                  <svg-icon
                    icon-class="remove"
                    size="18"
                    color="var(--text-primary)"
                  />
                </div> -->
              </div>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 预览 -->
    <Preview
      v-model:visible="previewVisible"
      :previewData="previewUrl"
      :defaultType="previewType"
      :title="previewTitle"
    />

    <UploadFileDialog
      v-model:visible="uploadFileVisible"
      @complete="handleUploadComplete"
    />

    <!-- <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.title}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteFile"
      :loading="deleteLoading"
      append-to-body
    /> -->
  </div>
</template>

<script setup lang="ts">
import { View } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import PinyinMatch from 'pinyin-match'

import {
  computed,
  defineEmits,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, CustomFormItem, Input, UploadList } from '@monorepo/ui'

import CustomTag from '@oa/components/CustomTag.vue'

import { useAppStore } from '@oa/store'
import Preview from '@oa/views/documentManage/components/Preview.vue'
import { getIcon } from '@oa/views/knowledgeBase/utils'

import UploadFileDialog from '../UploadFileDialog.vue'

const props = defineProps<{
  currentUser: {
    attachmentList: any[]
    id?: string
  }
  honorList: any[]
  certificateList: any[]
}>()

const emit = defineEmits<{
  (e: 'complete', resList: any[]): void
}>()

const search = ref('')
const fileListRef = ref<HTMLElement | null>(null)
const { height } = useElementSize(fileListRef)

const handleRemove = (item: any) => {
  props.currentUser.attachmentList = props.currentUser.attachmentList.filter(
    (i: any) => i !== item
  )
}

const handleUpload = () => {
  console.log('handleUpload')
  uploadFileVisible.value = true
}

const uploadFileVisible = ref(false)
const handleUploadComplete = (resList: any[]) => {
  emit('complete', resList)
}

const tableData = ref<any[]>([])

watch(
  [() => props.currentUser, () => props.honorList, () => props.certificateList],
  () => {
    if (props.currentUser) {
      // 用户文件
      const userFileList = props.currentUser.attachmentList.map((i: any) => {
        return {
          url: i,
          fileType: 'userInfo',
        }
      })

      // 荣誉档案
      let honorFileList: any[] = []
      props.honorList.forEach((i: any) => {
        const attachments = i.attachments ? JSON.parse(i.attachments) : []
        attachments.forEach((j: any) => {
          honorFileList.push({
            url: j,
            fileType: 'honor',
          })
        })
      })

      let certificateFileList: any[] = []
      props.certificateList.forEach((i: any) => {
        const attachments = i.attachments ? JSON.parse(i.attachments) : []
        attachments.forEach((j: any) => {
          certificateFileList.push({
            url: j,
            fileType: 'certificate',
          })
        })
      })

      tableData.value = [
        ...userFileList,
        ...honorFileList,
        ...certificateFileList,
      ]

      console.log(tableData.value, '---1---tableData.value--')
    }
  },
  {
    immediate: true,
    deep: true,
  }
)

const appStore = useAppStore()
const handleChange = async (file: any) => {
  // const res = await uploadFileApi(appStore.systemId, file.raw)
  // if (res.status) {
  //   // @ts-ignore
  //   props.currentUser.attachmentList.push(res.info)
  //   // 上传一个后，清空文件列表
  //   fileList.value = []
  // }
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

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (url: string) => {
  console.log(url)

  const type = getIcon(url)
  if (!type) {
    ElMessage.info('该类型文件暂不支持预览')
    return
  }

  previewUrl.value = url
  previewVisible.value = true

  previewType.value = type
  previewTitle.value = getFileName(url)
}

const confirmDialogVisible = ref(false)
const deleteData = ref<any>({})
const deleteLoading = ref(false)
const handleDelete = (row: any) => {
  confirmDialogVisible.value = true
  deleteData.value = row
}

const deleteFile = async () => {
  // deleteLoading.value = true
  // const res = await deleteExamTaskApi(deleteData.value.id)
  // if (res.status) {
  //   ElMessage.success('删除成功')
  //   confirmDialogVisible.value = false
  // }
  // deleteLoading.value = false
}

const fileList = computed(() => {
  if (!search.value || !tableData.value.length) {
    return tableData.value
  }

  return tableData.value.filter((i: any) => {
    return PinyinMatch.match(getFileName(i.url), search.value)
  })
})
</script>

<style scoped lang="scss">
.operation {
  .btn {
    &:hover {
      background-color: var(--el-color-primary);
    }
  }
  .remove {
    &:hover {
      background-color: var(--color-error);
    }
  }
}

:deep(.file-alert) {
  .el-alert__content {
    width: 100%;
  }
}
:deep(.vxe-table--render-wrapper) {
  background-color: var(--bg-page);
  color: var(--text-primary);

  .vxe-header--row {
    .vxe-header--column {
      background-color: var(--bg-page) !important;
      border: none !important;
    }
  }
  .vxe-filter--btn {
    font-size: 12px !important;
  }
  .vxe-table--header-wrapper {
    background-color: transparent !important;
  }
  .vxe-header--column {
    background-color: transparent !important;
    border-bottom: 1px solid var(--border-dark);
  }
  .vxe-table--header-inner-wrapper {
    background-color: transparent !important;
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--bg-page);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body {
    background-color: var(--bg-page);
  }

  .row--hover {
    background: var(--fill-light);
  }

  .merged-row-hover {
    background: var(--fill-light) !important;
  }
}
</style>
