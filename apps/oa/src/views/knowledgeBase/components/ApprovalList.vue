<template>
  <div class="approval-list h-full pt-[8px]" ref="TableContainerRef">
    <!-- 搜索栏 -->
    <div class="mt-[14px] flex items-center justify-between">
      <div class="flex h-[28px]">
        <div class="mr-[20px] w-[240px]">
          <FormLabel label="审批状态">
            <SelectV2
              v-model="form.approvalStatus"
              placeholder="请选择审批状态"
              :options="[
                { label: '待审批', value: '0' },
                { label: '已通过', value: '1' },
                { label: '已拒绝', value: '2' },
                { label: '已取消', value: '3' },
              ]"
              clearable
              @change="getList"
            />
          </FormLabel>
        </div>
        <FormLabel label="文件搜索">
          <Input
            v-model="form.fileNameKeyword"
            placeholder="输入文件名搜索"
            clearable
            class="search-file-name"
            @input="handleFileSearch"
          />
        </FormLabel>
      </div>
      <Button @click="handleReset" class="p-[10px]!">
        <svg-icon icon-class="refresh" size="12" color="var(--icon-primary)" />
      </Button>
    </div>

    <div class="table-container">
      <vxe-table
        :data="tableData"
        :loading="loading"
        show-overflow
        ref="TableRef"
        :height="_height"
        align="center"
        border="none"
        :row-config="{ isHover: true }"
        :auto-resize="false"
      >
        <vxe-column type="seq" width="70" />
        <vxe-column title="申请文件" min-width="200">
          <template #default="{ row }">
            <div class="file-list-wrapper">
              <div
                v-for="(file, idx) in row.fileList"
                :key="file.fileId"
                class="file-item"
              >
                <!-- <span class="file-index">{{ Number(idx) + 1 }}</span> -->
                <svg-icon
                  :icon-class="getFileIcon(file.fileName)"
                  size="16"
                  :color="getFileIconColor(file.fileName)"
                  class="file-icon shrink-0"
                />
                <span
                  class="file-name"
                  :title="file.fileName"
                  :class="{
                    'active-name':
                      row.applyStatus === ApplyStatus.APPROVED &&
                      file.remainingAttempts &&
                      file.remainingAttempts > 0,
                    'is-exhausted':
                      row.applyStatus === ApplyStatus.APPROVED &&
                      (!file.remainingAttempts || file.remainingAttempts <= 0),
                  }"
                >
                  {{ file.fileName }}
                </span>
                <span
                  v-if="row.applyStatus === ApplyStatus.APPROVED"
                  class="remaining-count"
                  :class="{
                    'is-exhausted':
                      !file.remainingAttempts || file.remainingAttempts <= 0,
                  }"
                >
                  剩余次数: {{ file.remainingAttempts ?? 0 }}
                </span>
                <Button
                  v-if="row.applyStatus === ApplyStatus.APPROVED"
                  :link="true"
                  size="small"
                  type="primary"
                  class="download-btn"
                  :disabled="
                    !file.remainingAttempts ||
                    file.remainingAttempts <= 0 ||
                    !isWithinAccessTime(file)
                  "
                  @click.stop="handleDownload(file)"
                >
                  下载
                </Button>
              </div>
              <div v-if="!row.fileList?.length" class="empty-tip">
                共 {{ row.fileIdList?.length || 0 }} 个文件
              </div>
            </div>
          </template>
        </vxe-column>

        <vxe-column
          v-if="!props.isGlobalView"
          title="申请原因"
          width="300"
          field="applyReason"
        ></vxe-column>

        <vxe-column
          v-if="props.isGlobalView"
          field="datasetName"
          title="知识库"
          width="220"
        />

        <vxe-column title="下载时间段" width="250">
          <template #default="{ row }">
            <div
              v-if="row.applyStatus === ApplyStatus.APPROVED"
              class="access-time-cell"
            >
              <span
                v-if="getAccessTimeRange(row)"
                :class="{ 'is-expired': !isRowAccessTimeValid(row) }"
              >
                {{ getAccessTimeRange(row) }}
              </span>
              <span v-else class="text-placeholder">-</span>
            </div>
            <span v-else class="text-placeholder">-</span>
          </template>
        </vxe-column>

        <vxe-column title="状态" width="100">
          <template #default="{ row }">
            <Tag :type="getApplyStatusType(row.applyStatus)" effect="plain">
              {{ getApplyStatus(row.applyStatus) }}
            </Tag>
          </template>
        </vxe-column>

        <vxe-column field="userId" title="发起人" width="80">
          <template #default="{ row }">
            {{ DBStore.userNicknameMap[row.userId] || '-' }}
          </template>
        </vxe-column>
        <vxe-column field="createTime" title="创建时间" width="150" />

        <vxe-column title="操作" fixed="right" width="80">
          <template #default="{ row }">
            <Button
              v-if="
                form.type === '1' && row.applyStatus === ApplyStatus.PENDING
              "
              :link="true"
              @click="handleApprove(row)"
              type="success"
            >
              审批
            </Button>
            <Button
              v-else
              :link="true"
              @click="handleDetail(row)"
              type="primary"
            >
              详情
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <div class="pagination-container justify-center">
      <Pagination
        v-model:current-page="form.current"
        v-model:page-size="form.size"
        :total="total"
        size="small"
        :page-sizes="pageSizes"
        class="justify-center"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 审批详情弹窗 -->
    <ApprovalDetailDialog
      v-model:visible="examineProcessVisible"
      :processInfo="processInfo"
      :rowData="currentRowData"
      @apply-node-success="getList"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  accessRegDatasetFile,
  getDatasetFileApprovalDetail,
  getDatasetFileApprovalList,
} from '@oa/api/reg-dataset'
import { useAppStore, useDataBaseStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import PinyinMatch from 'pinyin-match'
import type { VxeTableProps } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import {
  Button,
  FormLabel,
  Input,
  Pagination,
  SelectV2,
  Tag,
} from '@monorepo/ui'

import { getIcon } from '../utils'
import ApprovalDetailDialog from './ApprovalDetailDialog.vue'

// 根据文件名获取图标
const getFileIcon = (fileName: string): string => {
  const icon = getIcon(fileName)
  if (icon) return icon
  // 默认根据后缀名判断
  if (!fileName) return '文件'
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'pdf':
      return 'pdf'
    case 'doc':
    case 'docx':
      return 'docx'
    case 'xls':
    case 'xlsx':
      return 'excel'
    case 'txt':
      return 'txt'
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
      return 'image'
    default:
      return '文件'
  }
}

// 根据文件名获取图标颜色
const getFileIconColor = (fileName: string): string => {
  if (!fileName) return '#66A4FB'
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'pdf':
      return '#E53935'
    case 'doc':
    case 'docx':
      return '#2196F3'
    case 'xls':
    case 'xlsx':
      return '#43A047'
    case 'txt':
      return '#757575'
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
      return '#FF7043'
    default:
      return '#66A4FB'
  }
}

// 检查当前时间是否在有效期内
const isWithinAccessTime = (file: any): boolean => {
  if (!file.accessStartTime || !file.accessEndTime) return true
  const now = new Date()
  const startTime = new Date(file.accessStartTime)
  const endTime = new Date(file.accessEndTime)
  return now >= startTime && now <= endTime
}

// 格式化时间段显示（只显示日期和时间部分，去掉秒）
const formatAccessTime = (time: string): string => {
  if (!time) return ''
  // 格式: "2026-04-13 20:30:52" -> "2026-04-13 20:30"
  return time.replace(/:\d{2}$/, '')
}

// 获取行的下载时间段范围（从 fileList 中取第一个文件的时间段）
const getAccessTimeRange = (row: any): string => {
  if (!row.fileList || !row.fileList.length) return ''
  const firstFile = row.fileList[0]
  if (!row.accessStartTime || !row.accessEndTime) return ''
  return `${formatAccessTime(row.accessStartTime)} ~ ${formatAccessTime(row.accessEndTime)}`
}

// 检查行的下载时间段是否有效（检查第一个文件）
const isRowAccessTimeValid = (row: any): boolean => {
  if (!row.fileList || !row.fileList.length) return true
  const firstFile = row.fileList[0]
  return isWithinAccessTime(firstFile)
}

// 申请状态枚举
enum ApplyStatus {
  PENDING = 0, // 待审批
  APPROVED = 1, // 已通过
  REJECTED = 2, // 已拒绝
  CANCELLED = 3, // 已取消
}

const ApplyStatusMap: Record<number, string> = {
  [ApplyStatus.PENDING]: '审批中',
  [ApplyStatus.APPROVED]: '审批通过',
  [ApplyStatus.REJECTED]: '审批拒绝',
  [ApplyStatus.CANCELLED]: '已撤销',
}

const ApplyStatusTypeMap: Record<
  number,
  'warning' | 'success' | 'danger' | 'info'
> = {
  [ApplyStatus.PENDING]: 'warning',
  [ApplyStatus.APPROVED]: 'success',
  [ApplyStatus.REJECTED]: 'danger',
  [ApplyStatus.CANCELLED]: 'info',
}

const getApplyStatus = (status: number) => {
  return ApplyStatusMap[status] || '未知'
}

const getApplyStatusType = (
  status: number
): 'warning' | 'success' | 'danger' | 'info' => {
  return ApplyStatusTypeMap[status] || 'info'
}

const TableContainerRef = ref<HTMLElement>()
const TableRef = ref<VxeTableProps>()
const { height } = useElementSize(TableContainerRef)

const _height = computed(() => {
  if (!height.value) {
    return 300
  }
  return height.value - 100
})

const props = withDefaults(
  defineProps<{
    dataBase?: any
    visible: boolean
    isGlobalView?: boolean
  }>(),
  {
    dataBase: () => ({}),
    isGlobalView: false,
  }
)

const emit = defineEmits(['handle-detail'])

const app = useAppStore()
const DBStore = useDataBaseStore()
const route = useRoute()
const router = useRouter()

const form = ref({
  type: '1' as '1' | '2' | '4',
  approvalStatus: '' as '' | '0' | '1' | '2' | '3',
  dataKey: '',
  fileNameKeyword: '',
  current: 1,
  size: 10,
})

// 自动刷新定时器
let refreshTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  getList()
  eventbus.$on('getApprovalList', getList)
  // 每分钟自动刷新列表
  refreshTimer = setInterval(() => {
    getList()
  }, 60000)
})

onUnmounted(() => {
  // 销毁定时器
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
  // 移除事件监听
  eventbus.$off('getApprovalList')
})

watch(
  () => props.visible,
  (val) => {
    if (val) {
      getList()
    }
  }
)

const loading = ref(false)
const rawTableData = ref<any[]>([]) // 原始数据
const total = ref(0)

// 文件搜索过滤后的数据
const tableData = computed(() => {
  const keyword = form.value.fileNameKeyword.trim()
  if (!keyword) return rawTableData.value

  return rawTableData.value.filter((row) => {
    if (!row.fileList || !row.fileList.length) return false
    return row.fileList.some((file: any) => {
      const fileName = file.fileName || ''
      // 使用 pinyin-match 进行拼音匹配
      return PinyinMatch.match(fileName, keyword)
    })
  })
})

const getList = debounce(async () => {
  loading.value = true
  try {
    const res = await getDatasetFileApprovalList({
      current: form.value.current,
      size: form.value.size,
      systemId: app.systemId || '',
      type: form.value.type,
      dataKey: form.value.dataKey,
      datasetId: props.dataBase.id,
      applyStatus: form.value.approvalStatus || undefined,
      ...(DBStore.taskId ? { id: DBStore.taskId } : {}),
    })
    if (res.status) {
      rawTableData.value = (res.info as any)?.records || []
      total.value = (res.info as any)?.total || 0
    }
  } finally {
    loading.value = false
  }
}, 300)

// 文件搜索处理
const handleFileSearch = () => {
  // 前端过滤，不需要调用 API
}

const handleReset = async () => {
  DBStore.setTaskId('')
  getList()
}
const pageSizes = ref([10, 20, 30, 40])
const handleSizeChange = (size: number) => {
  form.value.size = size
  form.value.current = 1
  getList()
}

const handleCurrentChange = (current: number) => {
  form.value.current = current
  getList()
}

// 获取文件名列表
const getFileNames = (row: any) => {
  if (!row.obj?.fileIdList) return '-'
  // 如果有文件名信息，展示文件名
  if (row.obj.fileNames) {
    return row.obj.fileNames
  }
  return `${row.obj.fileIdList.length} 个文件`
}

// 详情/审批弹窗相关
const examineProcessVisible = ref(false)
const processInfo = ref<any>({ obj: {}, processNodeList: [] })
const nodeId = ref<string | number>('')
const currentRowData = ref<any>({}) // 当前操作的行数据

// 详情
const handleDetail = async (row: any) => {
  nodeId.value = row.id
  currentRowData.value = row // 保存行数据
  const res = await getDatasetFileApprovalDetail(row.id)
  if (res.status) {
    processInfo.value = res.info
    examineProcessVisible.value = true
  }
}

// 直接审批（从列表操作）
const handleApprove = async (row: any) => {
  nodeId.value = row.id
  currentRowData.value = row // 保存行数据
  try {
    const res = await getDatasetFileApprovalDetail(row.id)
    if (res.status) {
      processInfo.value = res.info
      examineProcessVisible.value = true
    }
  } catch {
    // 获取失败静默处理
  }
}

// 下载文件
const handleDownload = async (file: any) => {
  if (!file.fileId) return

  // 检查剩余次数
  if (!file.remainingAttempts || file.remainingAttempts <= 0) {
    ElMessage.warning('下载次数已用尽，无法下载')
    return
  }

  try {
    const res = await accessRegDatasetFile(
      file.fileId,
      'down',
      file.accessApplyId
    )
    if (res && res.data) {
      // 创建下载链接
      const blob = res.data
      // @ts-ignore
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = file.fileName || '未知文件'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      ElMessage.success('下载成功')
      // 刷新列表更新剩余次数
      getList()
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '下载失败')
  }
}
</script>

<style lang="scss" scoped>
.approval-list {
  .table-container {
    margin-top: 30px;
    overflow: hidden;
    height: calc(100% - 100px);
  }

  .picker-label {
    height: 32px;
  }

  :deep(.vxe-table--column) {
    .vxe-cell {
      height: auto !important;
      overflow: visible !important;
    }
  }

  :deep(.file-list-wrapper) {
    .file-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 4px;
      font-size: 13px;
      color: var(--text-primary);
      transition: background-color 0.15s;
      margin-bottom: 7px;

      &:last-child {
        margin-bottom: 0;
      }

      background-color: var(--fill-darker);

      .file-index {
        min-width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: var(--text-placeholder);
        background-color: var(--fill-dark);
        border-radius: 4px;
        flex-shrink: 0;
      }

      .file-icon {
        flex-shrink: 0;
      }

      .file-name {
        max-width: 500px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        line-height: 1.4;
        color: var(--text-primary);
      }

      .active-name {
        color: var(--el-color-primary);
      }
      .is-exhausted {
        color: var(--text-placeholder);
      }

      .remaining-count {
        font-size: 12px;
        color: var(--text-placeholder);
        margin-left: 8px;
        flex-shrink: 0;

        &.is-exhausted {
          color: var(--color-danger, #f56c6c);
        }
      }

      .access-time {
        font-size: 12px;
        color: var(--text-placeholder);
        margin-left: 8px;
        flex-shrink: 0;

        &.is-expired {
          color: var(--color-danger, #f56c6c);
        }
      }

      .download-btn {
        margin-left: auto;
        flex-shrink: 0;

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }

    .empty-tip {
      text-align: center;
      color: var(--text-placeholder);
      padding: 12px 0;
      font-size: 13px;
    }
  }

  .access-time-cell {
    font-size: 13px;
    color: var(--text-primary);

    .is-expired {
      color: var(--color-danger, #f56c6c);
    }
  }

  .text-placeholder {
    color: var(--text-placeholder);
  }
}
</style>
