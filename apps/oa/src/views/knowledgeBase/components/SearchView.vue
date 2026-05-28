<template>
  <div class="flex h-full items-center">
    <DataBaseTree
      class="p-[8px]"
      @check-nodes="handleCheckNodes"
      v-if="!AppStore.isMobile"
    />

    <div
      v-else
      class="absolute top-[15px] left-[2px] flex h-[20px] w-[20px] -translate-y-[50%] items-center justify-center rounded-[8px] border border-(--border-dark) bg-(--fill-base)"
      @click="dataBaseDrawerVisible = true"
    >
      <el-icon><Tools /></el-icon>
    </div>

    <div
      class="ml-[12px] flex h-full max-w-[calc(100%-240px)] flex-1 px-[8px] pt-[12px]"
      :class="{ '!ml-0 !p-0 !w-full !max-w-full': AppStore.isMobile }"
    >
      <div
        class="h-full w-full rounded-[8px] border border-(--border-dark) bg-(--fill-dark) p-[8px] pt-[32px]"
        :class="{ '!px-0 !pt-[10px]': AppStore.isMobile }"
      >
        <div class="m-auto h-full w-full">
          <div
            class="send-bar relative mx-auto flex w-[70%] items-center space-x-2"
            :class="{ '!w-[96%]': AppStore.isMobile }"
          >
            <Input
              v-model="input"
              @keydown="handleKeyUp"
              type="textarea"
              show-word-limit
              :autosize="{ minRows: 1, maxRows: 10 }"
              placeholder="输入内容..."
              size="large"
              class="flex-1"
              :class="{ 'm-0': AppStore.isMobile }"
            />

            <Button
              class="!hover:bg-(--bg-page) absolute top-1/2 right-[60px] -translate-y-1/2 rounded-lg !border-none text-center transition"
              @click="handleClear"
              circle
            >
              <svg-icon
                icon-class="扫把"
                size="16"
                color="var(--icon-primary)"
              />
            </Button>

            <Button
              class="!hover:bg-(--bg-page) absolute top-1/2 right-[20px] -translate-y-1/2 rounded-lg !border-none !bg-(--bg-page) text-center transition"
              @click="handleSearch"
              circle
              :disabled="!dataBaseList.length"
            >
              <svg-icon
                icon-class="ArrowUpOutlined"
                size="16"
                :color="
                  !dataBaseList.length
                    ? 'var(--text-placeholder)'
                    : 'var(--icon-primary)'
                "
                v-if="!loading"
              />
              <el-icon class="animate-spin" v-else><Loading /></el-icon>
            </Button>
          </div>

          <div
            class="mt-[10px] max-h-[calc(100%-60px)] overflow-y-auto"
            v-if="searchList"
          >
            <div
              v-for="item in searchList.chunks"
              :key="item.id"
              class="mx-auto mb-[12px] w-[70%] rounded-[8px] bg-(--fill-light) p-[16px]"
              :class="{ '!w-[94%]': AppStore.isMobile }"
            >
              <div>
                <div
                  class="content-item  w-full  text-sm break-all text-ellipsis text-(--text-primary)"
                  v-html="item.content"
                ></div>
                <!-- <Popover
                  popper-class="content-item-popover chat-content search-content-popover"
                  trigger="hover"
                  placement="top"
                >
                  <div
                    v-html="getContent(item.content)"
                    class="text-sm text-(--text-regular)"
                    style="white-space: pre-wrap"
                  ></div>
                  <template #reference>
                 
                  </template>
                </Popover> -->
              </div>

              <!-- 当前不支持文件预览，先注释预览入口
              <div
                class="mt-[10px] inline-flex cursor-pointer items-center rounded-[8px] bg-(--fill-base) p-[12px] text-gray-500"
                @click="handlePreview(item)"
              >
                <svg-icon
                  :icon-class="getIcon(item.document_keyword) || 'file'"
                  size="16"
                  color="var(--el-color-primary)"
                />
                <div class="ml-[12px]">
                  <div
                    class="text-sm text-(--text-primary) hover:text-(--primary-color)"
                  >
                    {{ item.document_keyword }}
                  </div>
                </div>

                <div class="ml-[12px]">
                  <Button
                    class="rounded-lg text-center"
                    @click.stop="handleDownload(item)"
                    circle
                    text
                  >
                    <el-icon><Download /></el-icon>
                  </Button>
                </div>
              </div>
              -->
            </div>

            <div
              class="mt-[10px] flex justify-center"
              v-if="!searchList.chunks.length && !loading"
            >
              <span class="text-sm text-(--text-placeholder)">
                没有找到相关内容，请重新输入或选择其他知识库
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 预览 -->
    <Preview
      v-if="isSearch"
      v-model:visible="previewVisible"
      :previewData="previewUrl"
      :defaultType="previewType"
      :title="previewTitle"
    />

    <Drawer
      v-model="dataBaseDrawerVisible"
      direction="ltr"
      :modal="true"
      size="300px"
      :with-header="false"
    >
      <DataBaseTree
        class="p-[8px]"
        @check-nodes="handleCheckNodes"
        v-if="AppStore.isMobile"
      />
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { Close, Download, Loading, Tools } from '@element-plus/icons-vue'
import {
  accessRegDatasetFile,
  downloadRegDatasetFile,
  getFileIdByFileOutId,
  searchRegDatasetFile,
} from '@oa/api/reg-dataset'
import { searchRegDatasetFileRES } from '@oa/api/reg-dataset/types'
import { useAppStore } from '@oa/store'
import { useDataBaseStore } from '@oa/store/modules/DataBase'
import eventbus from '@oa/utils/eventbus'
import { marked } from 'marked'

import { computed, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Drawer, Input } from '@monorepo/ui'

import Preview from '../../documentManage/components/Preview.vue'
import DataBaseTree from './DataBaseTree.vue'

const DataBaseStore = useDataBaseStore()
const AppStore = useAppStore()

const input = ref('')

const handleClear = () => {
  input.value = ''
}

const dataBaseDrawerVisible = ref(false)

const isSearch = ref(true)
onMounted(() => {
  eventbus.$on('tab-change', (tab: string) => {
    console.log(tab, 'tab')
    if (tab === 'chat') {
      isSearch.value = false
    } else {
      isSearch.value = true
    }
  })
})

const checkedNodes = ref<any[]>([])
const handleCheckNodes = (nodes: any) => {
  console.log(nodes, 'nodes')

  checkedNodes.value = nodes
}

const getContent = (content: string) => {
  return marked(content)
}

function handleKeyUp(e: KeyboardEvent) {
  // Shift + Enter 换行
  if (e.key === 'Enter' && e.shiftKey) {
    e.preventDefault()
    input.value += '\n'
    return
  }
  // Enter 发送消息
  if (e.key === 'Enter') {
    e.preventDefault()
    handleSearch()
  }
}

const dataBaseList = computed(() => {
  const ids = checkedNodes.value.map((item) => item.id)
  return DataBaseStore.availableDataBaseList.filter((item) =>
    ids.includes(item.id)
  )
})

const loading = ref(false)
const searchList = ref<searchRegDatasetFileRES>()
const handleSearch = async () => {
  if (!dataBaseList.value.length) {
    ElMessage.warning('请先选择知识库')
    return
  }

  if (loading.value) return
  try {
    const content = input.value.trim()
    if (!content || !checkedNodes.value.length) return

    loading.value = true
    const res = await searchRegDatasetFile({
      question: content,
      dataset_ids: dataBaseList.value.map((item) => item.id),
      page: 1,
      page_size: 100,
    })
    if (res.status) {
      searchList.value = res.info
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const getIcon = (str: string) => {
  if (!str) return ''
  if (str.includes('.pdf')) {
    return 'pdf'
  }

  if (str.includes('.docx')) {
    return 'docx'
  }

  if (str.includes('.xlsx')) {
    return 'excel'
  }

  return ''
}

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (item: any) => {
  const type = getIcon(item.document_keyword)
  if (!type) {
    ElMessage.info('该类型文件暂不支持预览')
    // handleDownload(item)
    return
  }


  console.log(item, 'item')
  const fileIdRes: any = await getFileIdByFileOutId(item.document_id)
  const fileId = fileIdRes?.info
  if (!fileId) {
    ElMessage.warning('获取文件标识失败')
    return
  }
  const res: any = await accessRegDatasetFile(fileId)
  // @ts-ignore
  const url = window.URL.createObjectURL(new Blob([res.data]))
  previewUrl.value = url
  previewVisible.value = true

  previewType.value = type
  previewTitle.value = item.document_keyword
}

const handleDownload = async (item: any) => {
  const res: any = await downloadRegDatasetFile({
    fileOutId: item.document_id,
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = item.document_keyword
  a.click()
}
</script>

<style scoped lang="scss">
:deep(.send-bar) {
  .el-textarea__inner {
    padding: 12px;
    min-height: 50px !important;
    padding-left: 16px;
    padding-right: 100px;
    box-shadow: none !important;
    border: 1px solid var(--border-dark);
    border-radius: 8px;
    background-color: var(--fill-base);
  }
}

:deep(.content-item) {
  display: -webkit-box !important;
  -webkit-box-orient: vertical;
  text-overflow: ellipsis;
  word-break: break-all;
  width: 100%;
  em {
    color: var(--error-color);
    font-style: normal;
  }
}
</style>

<style>
.content-item-popover {
  max-width: 40% !important;
  width: auto !important;
  max-height: 40% !important;
  overflow-y: auto !important;
}

.search-content-popover {
  em {
    color: var(--error-color);
    font-style: normal !important;
  }
}
</style>
