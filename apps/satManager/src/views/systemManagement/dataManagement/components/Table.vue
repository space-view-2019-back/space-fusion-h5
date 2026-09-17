<template>
  <div class="h-[calc(100%-28px)]" ref="tableRef">
    <vxe-table
      ref="xTable"
      show-overflow
      :height="height - 10"
      :data="tableData"
      :loading="loading"
      :row-config="{ useKey: true, keyField: 'id', isHover: true, height: 48 }"
      :row-style="rowStyle"
      :tree-config="{
        transform: true,
        rowField: 'id',
        parentField: 'parentId',
        children: 'childrenData',
        showLine: true,
      }"
      align="center"
      class="custom-table"
      @cell-click="expandOpenEvent"
    >
      <vxe-column title="序号" type="seq" width="100" align="left" tree-node />

      <vxe-column title="数据类型" min-width="100" align="left">
        <template #default="{ row }">
          <el-tag effect="plain" :type="row.type === 1 ? 'primary' : 'info'">
            {{ dataTypeMap.get(row.type) || row.type }}
          </el-tag>
        </template>
      </vxe-column>

      <vxe-column title="数据名称" min-width="400" align="left">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-icon
              class="mr-2 text-lg text-yellow-500"
              v-if="row.childrenData && row.childrenData.length > 0"
            >
              <Folder />
            </el-icon>
            <el-icon class="mr-2 text-lg text-blue-400" v-else>
              <Document />
            </el-icon>
            <span>{{ row.name }}</span>
          </div>
        </template>
      </vxe-column>

      <vxe-column title="数据大小" min-width="100">
        <template #default="{ row }">
          {{ convertFileSize(row.size) }}
        </template>
      </vxe-column>

      <vxe-column title="处理状态" min-width="80">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <span
              class="mr-2 h-2 w-2 rounded-full"
              :style="{ backgroundColor: getHandleStatusColor(row.status) }"
            ></span>
            <span>{{ getHandleStatusLabel(row.status) }}</span>
          </div>
        </template>
      </vxe-column>

      <vxe-column title="任务类型" min-width="80">
        <template #default="{ row }">
          <el-tag effect="light" type="success">
            {{ getTaskTypeLabel(row.taskType) }}
          </el-tag>
        </template>
      </vxe-column>

      <vxe-column title="任务代号" min-width="140">
        <template #default="{ row }">
          <div
            v-if="
              !row.parentId &&
              row.taskType === TaskTypeEnum.TELEMETRY_PLAN.value
            "
          >
            <el-button link type="primary">
              {{ row.telemetryPlan ? row.telemetryPlan.code : '-' }}
            </el-button>
          </div>
          <div
            v-if="
              !row.parentId &&
              row.taskType === TaskTypeEnum.DATA_TRANSMISSION_TASK.value
            "
          >
            <el-button link type="primary">
              {{
                row.dataTransmissionTask ? row.dataTransmissionTask.code : '-'
              }}
            </el-button>
          </div>
        </template>
      </vxe-column>

      <vxe-column title="入库时间" field="insertTime" min-width="120" />
      <vxe-column title="更新时间" field="updateTime" min-width="120" />

      <vxe-column title="操作" width="160" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <!-- <Button link type="primary" @click="emit('handle', row)">
              处理
            </Button> -->
            <!-- <el-divider direction="vertical" /> -->
            <Button link type="primary" @click="emit('detail', row)">
              详情
            </Button>
            <Button
              v-if="Number(row.pathType) === FilePathEnum.OBS.value"
              link
              type="primary"
              :loading="downloadingId === row.id"
              @click.stop="onDownload(row)"
            >
              下载
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { Document, Folder } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import type { VxeTablePropTypes } from 'vxe-table'

import { ref } from 'vue'

import { ElIcon, ElMessage, ElTag } from 'element-plus'

import { Button } from '@monorepo/ui'

import { taskDataApi } from '@/utils/generatedRequest'

import {
  FilePathEnum,
  getHandleStatusColor,
  getHandleStatusLabel,
  getTaskTypeLabel,
  TaskTypeEnum,
} from '../constants'

defineProps<{
  tableData: any[]
  loading: boolean
  dataTypeMap: Map<number, string>
}>()

const emit = defineEmits(['handle', 'detail'])

const downloadingId = ref<string>()

const getDownloadFileName = (res: any, fallback: string) => {
  const headerName = res.headers?.['file-name']
  if (headerName) return decodeURIComponent(headerName)

  const contentDisposition = res.headers?.['content-disposition']
  if (contentDisposition) {
    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)
    if (utf8Match?.[1]) return decodeURIComponent(utf8Match[1])

    const match = contentDisposition.match(
      /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
    )
    if (match?.[1]) {
      return decodeURIComponent(match[1].replace(/['"]/g, ''))
    }
  }

  return fallback || 'download'
}

const onDownload = async (row: any) => {
  if (!row?.id || !row?.satelliteId) {
    ElMessage.warning('缺少下载参数')
    return
  }
  if (downloadingId.value) return

  downloadingId.value = row.id
  try {
    const res = await taskDataApi.taskDataControllerFileDownload(
      {
        satelliteId: String(row.satelliteId),
        dataId: String(row.id),
      },
      { responseType: 'blob' }
    )

    const blobData = res.data as unknown as Blob
    if (!blobData || res.status !== 200) {
      ElMessage.error('下载失败')
      return
    }

    // 接口异常时可能仍以 blob 返回 JSON，需兼容解析
    if (
      blobData.type?.includes('application/json') ||
      blobData.type?.includes('text/json')
    ) {
      const text = await blobData.text()
      try {
        const json = JSON.parse(text)
        ElMessage.error(json.msg || '下载失败')
      } catch {
        ElMessage.error('下载失败')
      }
      return
    }

    const fileName = getDownloadFileName(res, row.name || 'download')
    const blob = new Blob([blobData], {
      type: blobData.type || 'application/octet-stream',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('下载成功')
  } catch (error) {
    console.error('下载失败:', error)
    ElMessage.error('下载失败')
  } finally {
    downloadingId.value = undefined
  }
}

const convertFileSize = (size: number) => {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index++
  }

  if (typeof size !== 'number') {
    return '0 B'
  }

  return size.toFixed(2) + ' ' + units[index]
}

const tableRef = ref<HTMLDivElement>()
const xTable = ref<any>()
const { height } = useElementSize(tableRef)

const expandOpenEvent = ({ row }: { row: any }) => {
  const $table = xTable.value
  if ($table) {
    $table.toggleTreeExpand(row)
  }
}

const rowStyle: VxeTablePropTypes.RowStyle<any> = (data: any) => {
  if (data.row.parentId) {
    return {
      backgroundColor: 'var(--border-dark)',
    }
  }
}
</script>

<style scoped lang="scss">
/* Custom scrollbar */
:deep(.vxe-table--body-wrapper) {
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

.custom-table {
  :deep(.vxe-body--row) {
    cursor: pointer;
  }
}
</style>
