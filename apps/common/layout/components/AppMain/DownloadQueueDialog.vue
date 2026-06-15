<template>
  <BaseDialog
    :visible="visible"
    @update:visible="emit('update:visible', $event)"
    :showFullScreen="true"
    width="1100px"
    top="5vh"
    class="download-queue-dialog"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">下载中心</div>
      </div>
    </template>

    <div class="tabs-wrapper">
      <Tabs v-if="tabList.length" v-model="activeTab" class="h-full">
        <TabPane
          v-for="tab in tabList"
          :key="tab.path"
          :label="tab.name"
          :name="tab.path"
          class="h-full"
        >
          <div v-if="activeTab === tab.path" class="table-wrapper h-full">
            <vxe-table
              border
              align="center"
              :data="taskList"
              height="100%"
              :loading="listLoading"
              :row-config="{ useKey: true, keyField: 'taskId', isHover: true }"
              :scroll-y="{ enabled: true, gt: 0 }"
            >
              <vxe-column type="seq" title="序号" width="56" fixed="left" />
              <vxe-column
                field="taskId"
                title="任务ID"
                width="180"
                show-overflow
              />
              <vxe-column
                field="fileName"
                title="文件名称"
                min-width="160"
                show-overflow
              >
                <template #default="{ row }">
                  {{ row.fileName || '-' }}
                </template>
              </vxe-column>
              <vxe-column field="createTime" title="创建时间" width="170" />
              <vxe-column title="创建人" width="100" show-overflow>
                <template #default="{ row }">
                  {{ getCreatorName(row.userId) }}
                </template>
              </vxe-column>
              <vxe-column field="status" title="状态" width="90">
                <template #default="{ row }">
                  <Tag :type="getStatusTagType(row.status)" effect="plain">
                    {{ getStatusLabel(row.status) }}
                  </Tag>
                </template>
              </vxe-column>

              <vxe-column title="操作" width="90" fixed="right">
                <template #default="{ row }">
                  <Button
                    v-if="row.obsUrl"
                    type="primary"
                    link
                    size="small"
                    @click="handleDownload(row)"
                  >
                    下载
                  </Button>
                  <span v-else class="text-muted">-</span>
                </template>
              </vxe-column>

              <template #empty>
                <span class="table-empty-text">暂无下载任务</span>
              </template>
            </vxe-table>
          </div>
        </TabPane>
      </Tabs>
      <div v-else-if="!tabLoading" class="table-empty-text">暂无下载分类</div>
    </div>

    <template #footer>
      <div class="mt-[10px] flex items-center justify-end">
        <Button size="small" @click="closeDialog">关闭</Button>
      </div>
    </template>
  </BaseDialog>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, ref, watch } from 'vue'

import { BaseDialog, Button, TabPane, Tabs, Tag } from '@monorepo/ui'

import type { DownloadTaskBO } from '../../../api/sat-basic/downloadTask'
import {
  getBatchDownloadListByPath,
  getBatchDownloadPathList,
} from '../../../api/sat-basic/file'
import type { BatchDownloadPathItem } from '../../../api/sat-basic/file'
import { useUserStore } from '../../../store'

const props = defineProps<{ visible: boolean }>()
const emit = defineEmits<{ (e: 'update:visible', value: boolean): void }>()

const userStore = useUserStore()

const tabLoading = ref(false)
const listLoading = ref(false)
const tabList = ref<BatchDownloadPathItem[]>([])
const activeTab = ref('')
const taskList = ref<DownloadTaskBO[]>([])

const REFRESH_INTERVAL = 10000
let refreshTimer: ReturnType<typeof setInterval> | null = null
let listAbortController: AbortController | null = null

const isRequestAborted = (error: unknown, signal: AbortSignal) => {
  if (signal.aborted) return true
  if (error && typeof error === 'object') {
    const err = error as { code?: string; name?: string }
    return err.code === 'ERR_CANCELED' || err.name === 'CanceledError'
  }
  return false
}

const stopTaskListPolling = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
  listAbortController?.abort()
  listAbortController = null
}

const startTaskListPolling = () => {
  stopTaskListPolling()
  refreshTimer = setInterval(() => {
    if (props.visible && activeTab.value) {
      fetchTaskList(true)
    }
  }, REFRESH_INTERVAL)
}

const getCreatorName = (userId?: string) => {
  if (!userId) return '-'
  return userStore.idNicknameMap[userId] || userId
}

const STATUS_LABEL_MAP: Record<string, string> = {
  PENDING: '等待中',
  PROCESSING: '处理中',
  DONE: '已完成',
  FAILED: '失败',
}

const STATUS_TAG_MAP: Record<
  string,
  'primary' | 'success' | 'warning' | 'info' | 'danger'
> = {
  PENDING: 'info',
  PROCESSING: 'primary',
  DONE: 'success',
  FAILED: 'danger',
}

const getStatusLabel = (status?: string) => {
  if (!status) return '-'
  return STATUS_LABEL_MAP[status.toUpperCase()] ?? status
}

const getStatusTagType = (
  status?: string
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  if (!status) return 'info'
  return STATUS_TAG_MAP[status.toUpperCase()] ?? 'info'
}

const fetchTabList = async () => {
  tabLoading.value = true
  try {
    const res = await getBatchDownloadPathList()
    const list = Array.isArray(res) ? res : (res.info ?? [])
    tabList.value = list
    if (list.length) {
      activeTab.value = list[0].path
    } else {
      activeTab.value = ''
      taskList.value = []
    }
  } catch (error) {
    console.error('获取下载分类失败:', error)
    tabList.value = []
    activeTab.value = ''
    taskList.value = []
  } finally {
    tabLoading.value = false
  }
}

const fetchTaskList = async (silent = false) => {
  if (!activeTab.value) {
    taskList.value = []
    return
  }

  listAbortController?.abort()
  listAbortController = new AbortController()
  const { signal } = listAbortController

  if (!silent) {
    listLoading.value = true
  }
  try {
    const res = await getBatchDownloadListByPath(activeTab.value, { signal })
    if (signal.aborted) return
    taskList.value = Array.isArray(res) ? res : (res.info ?? [])
  } catch (error) {
    if (isRequestAborted(error, signal)) return
    console.error('获取下载任务列表失败:', error)
    if (!silent) {
      taskList.value = []
    }
  } finally {
    if (!signal.aborted && !silent) {
      listLoading.value = false
    }
  }
}

const handleDownload = (row: DownloadTaskBO) => {
  if (!row.obsUrl) return
  window.open(row.obsUrl, '_blank')
}

watch(
  () => props.visible,
  async (val) => {
    if (val) {
      await userStore.getUserListAndMap()
      await fetchTabList()
      if (activeTab.value) {
        await fetchTaskList()
      }
      startTaskListPolling()
      return
    }
    stopTaskListPolling()
  }
)

watch(activeTab, (val, oldVal) => {
  if (val && val !== oldVal && props.visible) {
    fetchTaskList()
  }
})

const closeDialog = () => {
  emit('update:visible', false)
}

onBeforeUnmount(() => {
  stopTaskListPolling()
})
</script>

<style lang="scss" scoped>
:deep(.download-queue-dialog) {
  .right-header {
    background: var(--fill-dark) !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    display: flex;
    flex-direction: column;
    padding: 16px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;

    .right-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      scrollbar-width: thin !important;
    }

    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-body--column {
      vertical-align: middle;
    }

    .vxe-header--column {
      background-color: var(--bg-page) !important;
      font-weight: 600;
      color: var(--text-primary) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-dark) !important;
    }
  }
  .left-container {
    display: none !important;
  }
}

.tabs-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

:deep(.el-tabs) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

:deep(.el-tabs__nav-scroll) {
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);
  border: 1px solid var(--border-dark);
  border-bottom: 0;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
  flex: 1;
  min-height: 0;
}

:deep(.el-tab-pane) {
  height: 100%;
}

.table-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;

  :deep(.vxe-table) {
    flex: 1;
    min-height: 0;
  }
}

.table-empty-text {
  color: var(--text-regular);
  font-size: 13px;
}

.error-msg {
  color: var(--danger-color);
}

.text-muted {
  color: var(--text-regular);
  font-size: 12px;
}
</style>
