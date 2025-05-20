<template>
  <div class="flex h-full items-center">
    <DataBaseTree class="p-[8px]" @check-nodes="handleCheckNodes" />
    <div class="flex h-full flex-1 px-[8px]">
      <div
        class="h-full w-full rounded-[12px] border border-(--border-dark) bg-(--fill-dark) p-[8px]"
      >
        <div class="m-auto h-full w-full">
          <div
            class="send-bar relative mx-auto flex w-[70%] items-center space-x-2"
          >
            <Input
              v-model="input"
              @keydown="handleKeyUp"
              type="textarea"
              show-word-limit
              :autosize="{ minRows: 1, maxRows: 10 }"
              placeholder="用户输入内容..."
              size="large"
              class="flex-1 rounded-lg"
            />

            <Button
              class="absolute top-1/2 right-[60px] -translate-y-1/2 rounded-lg text-center"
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
              class="absolute top-1/2 right-[20px] -translate-y-1/2 rounded-lg text-center"
              @click="handleSearch"
              circle
              :disabled="!dataBaseList.length"
            >
              <svg-icon
                icon-class="search-2"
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
            class="mt-[10px] max-h-[calc(100%-85px)] overflow-y-auto"
            v-if="searchList"
          >
            <div
              v-for="item in searchList.chunks"
              :key="item.id"
              class="mx-auto mb-[12px] w-[70%] rounded-[8px] bg-(--fill-light) p-[16px]"
            >
              <div>
                <Popover
                  popper-class="content-item-popover"
                  trigger="hover"
                  placement="top"
                >
                  <div
                    v-html="getContent(item.content)"
                    class="text-sm text-(--text-primary)"
                    style="white-space: pre-wrap"
                  ></div>
                  <template #reference>
                    <div
                      class="content-item line-clamp-2 inline-block overflow-hidden text-sm text-ellipsis text-(--text-primary)"
                      v-html="item.highlight"
                    ></div>
                  </template>
                </Popover>
              </div>

              <div
                class="mt-[10px] inline-flex cursor-pointer items-center rounded-[8px] bg-(--fill-dark) p-[12px] text-gray-500"
                @click="handlePreview(item)"
              >
                <svg-icon
                  :icon-class="getIcon(item.document_keyword)"
                  size="16"
                  color="var(--icon-primary)"
                />
                <div class="ml-[12px]">
                  <div class="text-sm text-(--text-primary)">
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
            </div>

            <div
              class="mt-[10px] flex justify-center"
              v-if="!searchList.chunks.length && !loading"
            >
              <span class="text-sm text-(--text-primary)">
                没有找到相关内容，请重新输入或选择其他知识库
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 预览 -->
    <Preview
      v-model:visible="previewVisible"
      :previewData="previewUrl"
      :defaultType="previewType"
      :title="previewTitle"
    />
  </div>
</template>

<script setup lang="ts">
import { Close, Download, Loading } from '@element-plus/icons-vue'
import { marked } from 'marked'

import { computed, defineEmits, defineExpose, nextTick, ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Input, Popover } from '@monorepo/ui'

import { downloadRegDatasetFile, searchRegDatasetFile } from '@/api/reg-dataset'
import { searchRegDatasetFileRES } from '@/api/reg-dataset/types'
import { useDataBaseStore } from '@/store/modules/DataBase'

import Preview from '../../documentManage/components/Preview.vue'
import DataBaseTree from './DataBaseTree.vue'

const DataBaseStore = useDataBaseStore()

const input = ref('')

const handleClear = () => {
  input.value = ''
}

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
  const ids = checkedNodes.value.map((item) => item.datasetOutId)
  return DataBaseStore.dataBaseList.filter((item) =>
    ids.includes(item.datasetOutId)
  )
})

const loading = ref(false)
const searchList = ref<searchRegDatasetFileRES>()
const handleSearch = async () => {
  if (loading.value) return
  try {
    const content = input.value.trim()
    if (!content || !checkedNodes.value.length) return

    if (!dataBaseList.value.length) return

    loading.value = true
    const res = await searchRegDatasetFile({
      question: content,
      dataset_ids: dataBaseList.value.map((item) => item.datasetOutId),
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

const getIcon = (type: string) => {
  if (type.includes('.pdf')) {
    return 'pdf'
  }

  if (type.includes('.docx')) {
    return 'docx'
  }

  if (type.includes('.xlsx')) {
    return 'excel'
  }

  return 'pdf'
}

const previewUrl = ref('')
const previewVisible = ref(false)
const previewType = ref('pdf')
const previewTitle = ref('')
const handlePreview = async (item: any) => {
  const res: any = await downloadRegDatasetFile({
    fileOutId: item.document_id,
  })
  // @ts-ignore
  const url = window.URL.createObjectURL(new Blob([res.data]))
  previewUrl.value = url
  previewVisible.value = true

  const type = getIcon(item.document_keyword)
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
    padding: 15px;
    min-height: 50px !important;
    padding-left: 35px;
    box-shadow: none !important;
    border: 1px solid var(--border-dark);
  }
}

:deep(.content-item) {
  em {
    color: var(--error-color);
    font-style: normal;
  }
}
</style>

<style>
.content-item-popover {
  max-width: 30% !important;
  width: auto !important;
  max-height: 40% !important;
  overflow-y: auto !important;
}
</style>
