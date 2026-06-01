<template>
  <Dialog
    title="下载任务列表"
    v-model:visible="visible"
    width="1100px"
    destroy-on-close
    class="download-task-list-dialog"
  >
    <div class="download-task-list-dialog__body">
      <vxe-table
        border
        align="center"
        :data="taskList"
        height="480"
        :loading="loading"
        :row-config="{ useKey: true, keyField: 'taskId', isHover: true }"
        :scroll-y="{ enabled: true, gt: 0 }"
        class="download-task-table"
      >
        <vxe-column type="seq" title="序号" width="56" fixed="left" />
        <vxe-column
          field="taskId"
          title="任务ID"
          min-width="180"
          show-overflow
        />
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
        <vxe-column
          field="obsFileName"
          title="文件名称"
          min-width="160"
          show-overflow
        >
          <template #default="{ row }">
            {{ row.obsFileName || '-' }}
          </template>
        </vxe-column>

        <vxe-column
          field="errorMsg"
          title="错误信息"
          min-width="160"
          show-overflow
        >
          <template #default="{ row }">
            <span class="error-msg">{{ row.errorMsg || '-' }}</span>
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

    <template #footer>
      <Button size="small" @click="visible = false">关闭</Button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'

import { Button, Dialog, Tag } from '@monorepo/ui'

import type { OrbitDownloadTaskBO } from '@/api/generated/sat-space-dynamics'
import { useUserStore } from '@/store'
import { AlnesOrbitCalcApi } from '@/utils/generatedRequest'

const visible = defineModel<boolean>({ default: false })
const userStore = useUserStore()

const loading = ref(false)
const taskList = ref<OrbitDownloadTaskBO[]>([])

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

const fetchTaskList = async () => {
  loading.value = true
  try {
    const { data } =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerBatchDownloadList()
    if (data?.status && data.info) {
      taskList.value = data.info
    } else {
      taskList.value = []
    }
  } catch (error) {
    console.error('获取下载任务列表失败:', error)
    taskList.value = []
  } finally {
    loading.value = false
  }
}

const handleDownload = (row: OrbitDownloadTaskBO) => {
  if (!row.obsUrl) return
  window.open(row.obsUrl, '_blank')
}

watch(visible, async (val) => {
  if (val) {
    await userStore.getUserListAndMap()
    fetchTaskList()
  }
})
</script>

<style lang="scss" scoped>
.download-task-list-dialog {
  &__body {
    display: flex;
    flex-direction: column;
  }
}

.download-task-table {
  :deep(.vxe-table--header) {
    .vxe-header--column {
      background-color: var(--fill-light);
      font-weight: 600;
      color: var(--text-primary);
    }
  }

  :deep(.vxe-body--column) {
    vertical-align: middle;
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
