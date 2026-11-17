<template>
  <div class="report-plan-table">
    <vxe-table
      ref="tableRef"
      v-loading="loading"
      :data="tableData"
      :height="tableHeight"
      :scroll-y="{ enabled: true, gt: 0 }"
      :column-config="{ resizable: true }"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 56 }"
      stripe
      border="inner"
      align="center"
    >
      <vxe-column type="seq" width="60" title="序号" fixed="left" />

      <vxe-column field="id" title="报表id" width="180" show-overflow />
      <vxe-column
        field="reportName"
        title="报表名称"
        min-width="160"
        show-overflow
      />

      <vxe-column
        field="reportDesc"
        title="报表摘要"
        min-width="160"
        show-overflow
      />
      <vxe-column
        field="satelliteId"
        title="卫星名称"
        min-width="100"
        show-overflow
      >
        <template #default="{ row }">
          {{
            app.satelliteIdNameMap[row.satelliteId]?.cnName || row.satelliteId
          }}
        </template>
      </vxe-column>
      <vxe-column
        field="createdUser"
        title="创建人"
        width="100"
        show-overflow
      />
      <vxe-column
        field="createdAt"
        title="创建时间"
        width="180"
        sortable
        show-overflow
      />
      <vxe-column field="status" title="生成状态" width="100">
        <template #default="{ row }">
          <div
            class="status-tag"
            :class="`status-tag--${getStatusTagType(STATUS_MAP[String(row.status)])}`"
          >
            {{ getStatusLabel(STATUS_MAP[String(row.status)]) }}
          </div>
        </template>
      </vxe-column>
      <vxe-column field="progressPercent" title="生成进度" width="160">
        <template #default="{ row }">
          <div class="progress-cell">
            <el-progress
              :percentage="row.progressPercent || 0"
              :status="getProgressStatus(STATUS_MAP[String(row.status)])"
              :stroke-width="6"
              :show-text="false"
            />
            <span class="progress-text">{{ row.progressPercent || 0 }}%</span>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="sharedUsers" title="分享人" width="140" show-overflow>
        <template #default="{ row }">
          {{ getSharedNames(row) }}
        </template>
      </vxe-column>

      <vxe-column title="操作" width="260" fixed="right">
        <template #default="{ row }">
          <Button type="primary" link size="small" @click="handleView(row)">
            报表查看
          </Button>
          <Button type="success" link size="small" @click="handleShare(row)">
            报表分享
          </Button>
          <Button
            type="warning"
            link
            size="small"
            @click="handleReusePlan(row)"
          >
            报表复用
          </Button>
          <el-popconfirm
            v-if="canDeleteReport(row)"
            title="确认删除该报表？"
            @confirm="handleDelete(row)"
          >
            <template #reference>
              <Button type="danger" link size="small">删除</Button>
            </template>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        background
        size="small"
        layout="total, sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        @size-change="handlePageSizeChange"
        @current-change="handlePageCurrentChange"
      />
    </div>

    <ShareDialog
      v-model:visible="shareDialogVisible"
      :report="activeShareReport"
      @confirm="handleShareConfirm"
    />

    <ReportViewDialog
      v-model:visible="viewDialogVisible"
      :report="activeViewReport"
      :parsed-condition="parsedQueryCondition"
    />
  </div>
</template>

<script setup lang="ts">
import type { PackParam } from '@common/api/sat-basic/constellation'
import type { ParamReportDetailVO } from '@satManager/api/generated/sat-basic/models/param-report-detail-vo'
import type { ParamReportQueueDTO } from '@satManager/api/generated/sat-basic/models/param-report-queue-dto'
import { debounce } from 'lodash-es'
import type { VxeTableInstance } from 'vxe-table'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button } from '@monorepo/ui'

import { useAppStore, useHealthyReportStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { paramReoirtApi } from '@/utils/generatedRequest'

import { REPORT_STATUS_OPTIONS, TOTAL_TYPE_OPTIONS } from '../types'
import type {
  ParsedQueryCondition,
  QueryConditionParamDetail,
  ReportPlanSearchParams,
} from '../types'
import ReportViewDialog from './ReportViewDialog.vue'
import ShareDialog from './ShareDialog.vue'

const props = defineProps<{
  searchParams: ReportPlanSearchParams
}>()

const emit = defineEmits<{
  view: [row: ParamReportDetailVO]
}>()

const app = useAppStore()
const userStore = useUserStore()
const healthyReportStore = useHealthyReportStore()
const tableRef = ref<VxeTableInstance>()
const loading = ref(false)
const tableData = ref<ParamReportDetailVO[]>([])
const pagination = ref({
  current: 1,
  size: 10,
  total: 0,
})

const shareDialogVisible = ref(false)
const activeShareReport = ref<ParamReportDetailVO | null>(null)
/** 计划复用条件预览数据，后续业务使用 */
const reusePlanPreviewData = ref<ParamReportQueueDTO | null>(null)
const viewDialogVisible = ref(false)
const activeViewReport = ref<ParamReportDetailVO | null>(null)
const parsedQueryCondition = ref<ParsedQueryCondition | null>(null)

const tableHeight = computed(() => app.containerSize.height - 47 - 16 - 36)

/** 后端状态枚举 → 前端状态值 */
const STATUS_MAP: Record<string, string> = {
  '0': 'pending',
  '1': 'running',
  '2': 'completed',
  '3': 'failed',
  '4': 'cancelled',
}

const getStatusLabel = (value: string) => {
  return REPORT_STATUS_OPTIONS.find((o) => o.value === value)?.label || value
}

const getStatusTagType = (value: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    running: 'primary',
    completed: 'success',
    failed: 'danger',
    cancelled: 'info',
  }
  return map[value] || 'info'
}

const getProgressStatus = (status: string) => {
  if (status === 'completed') return 'success'
  if (status === 'failed') return 'exception'
  return ''
}

/** 解析 queryCondition JSON 字符串，将参数 ID 映射为名称 */
const parseQueryCondition = (
  qcStr: string | undefined
): ParsedQueryCondition | null => {
  if (!qcStr) return null
  try {
    const qc = JSON.parse(qcStr)
    const satParamList = healthyReportStore.satelliteParamList
    const params: QueryConditionParamDetail[] = []

    if (qc.paramReportDtls?.length && satParamList?.length) {
      for (const dtl of qc.paramReportDtls) {
        if (dtl.type !== '1' && dtl.type !== '2' && dtl.type !== '3') continue
        const [packageId, paramId] = dtl.keys || []
        const pack = satParamList.find((p) => p.v === packageId)
        if (!pack) continue
        const param = pack.c.find((p: PackParam) => p.v === paramId)
        if (!param) continue

        const totalTypeNum = Number(dtl.type)
        const totalTypeLabel =
          TOTAL_TYPE_OPTIONS.find((o) => o.value === totalTypeNum)?.label ||
          String(dtl.type)

        // 解析关联参数
        const relatedParams = (dtl.joinParamList || []).map((j: any) => {
          const [rPkgId, rParamId] = j.keys || []
          const rPack = satParamList.find((p) => p.v === rPkgId)
          const rParam = rPack?.c.find((p: PackParam) => p.v === rParamId)
          return {
            paramId: rParamId,
            paramName: rParam?.l || rParamId,
            paramCode: rParam?.k || '',
          }
        })

        params.push({
          paramId: param.v,
          paramName: param.l,
          paramCode: param.k,
          packageName: pack.l,
          totalType: dtl.type,
          totalTypeLabel,
          min: dtl.rang?.min ?? '',
          max: dtl.rang?.max ?? '',
          relatedParams,
        })
      }
    }

    return {
      reportName: qc.reportName || '',
      reportDesc: qc.reportDesc || '',
      reportType: qc.reportType || '',
      satelliteId: qc.satelliteId || '',
      timeRange: qc.timeRange || { startTime: '', endTime: '' },
      timeRanges: qc.timeRanges || [],
      params,
    }
  } catch {
    return null
  }
}

let pollingTimer: ReturnType<typeof setInterval> | null = null
let isUnmounted = false
const isRequestPaused = ref(false)

const fetchData = async (silent = false) => {
  if (isUnmounted || isRequestPaused.value) return
  if (!silent) loading.value = true
  try {
    const res = await paramReoirtApi.paramReportControllerReportListPage({
      satelliteIds: props.searchParams.satelliteId || [],
      reportName: props.searchParams.reportName,
      current: String(pagination.value.current),
      size: String(pagination.value.size),
    })
    // 页面关闭后异步回调可能仍返回，避免继续写状态/触发后续逻辑
    if (isUnmounted) return
    if (res.data?.status && res.data?.info) {
      tableData.value = res.data.info.records || []
      pagination.value.total = Number(res.data.info.total || 0)
      if (res.data.info.current) {
        pagination.value.current = Number(res.data.info.current)
      }
      if (res.data.info.size) {
        pagination.value.size = Number(res.data.info.size)
      }
    } else {
      tableData.value = []
      pagination.value.total = 0
    }
  } catch (error) {
    console.error('获取报表列表失败:', error)
    if (!silent && !isUnmounted) {
      tableData.value = []
      pagination.value.total = 0
    }
  } finally {
    if (!silent && !isUnmounted) loading.value = false
  }
}

const handlePageCurrentChange = (current: number) => {
  pagination.value.current = current
  fetchData()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.size = size
  pagination.value.current = 1
  fetchData()
}

const startPolling = () => {
  if (isUnmounted || isRequestPaused.value) return
  stopPolling()
  pollingTimer = setInterval(() => {
    fetchData(true)
  }, 3000)
}

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

const handleRequestPauseChange = (paused: boolean) => {
  if (isUnmounted) return
  isRequestPaused.value = paused
  if (paused) {
    stopPolling()
    loading.value = false
    return
  }
  fetchData()
  startPolling()
}

const handleView = (row: ParamReportDetailVO) => {
  activeViewReport.value = row
  parsedQueryCondition.value = parseQueryCondition((row as any).queryCondition)
  viewDialogVisible.value = true
}

const handleShare = async (row: ParamReportDetailVO) => {
  if (!userStore.userList.length) {
    await userStore.getUserListAndMap()
  }
  const sharedUsers = (row as any).sharedUsers
  activeShareReport.value = {
    ...row,
    sharedUserList: Array.isArray(sharedUsers)
      ? [...sharedUsers]
      : [...(row.sharedUserList || [])],
  } as ParamReportDetailVO
  shareDialogVisible.value = true
}

const handleReusePlan = async (row: ParamReportDetailVO) => {
  if (!row.id) {
    ElMessage.warning('报表信息不完整，无法复用计划')
    return
  }

  try {
    const res = await paramReoirtApi.paramReportControllerConditionPreview({
      reportId: row.id,
    })
    if (res.data?.status && res.data?.info) {
      reusePlanPreviewData.value = res.data.info
      eventbus.$emit('openReportGenerateDialog', reusePlanPreviewData.value)
    } else {
      reusePlanPreviewData.value = null
    }
  } catch (error) {
    console.error('获取计划复用条件失败:', error)
    ElMessage.error('获取计划复用条件失败')
  }
}

const handleShareConfirm = async (shared: string[]) => {
  if (!activeShareReport.value) return
  const row = tableData.value.find((r) => r.id === activeShareReport.value!.id)
  if (row) {
    row.sharedUserList = shared
    row.updatedAt = formatNow()
  }
  await fetchData(true)
}

const getSharedNames = (row: ParamReportDetailVO) => {
  if (!row.sharedUserList?.length) return '--'
  return row.sharedUserList
    .map((id: string) => userStore.idNicknameMap[id] || id)
    .filter(Boolean)
    .join('、')
}

const canDeleteReport = (row: ParamReportDetailVO) => {
  if (userStore.isSubSystemAdmin) return true
  const currentUser = userStore.userInfo
  if (!currentUser) return false

  const createdUser = String(row.createdUser || '').trim()
  if (!createdUser) return false

  return (
    createdUser === currentUser.userId || createdUser === currentUser.username
  )
}

const handleDelete = async (row: ParamReportDetailVO) => {
  if (!row.id) {
    ElMessage.warning('报表信息不完整，无法删除')
    return
  }

  try {
    await paramReoirtApi.paramReportControllerDeleteReport({
      reportIds: [row.id],
    })
    tableData.value = tableData.value.filter((item) => item.id !== row.id)
    pagination.value.total = Math.max(0, pagination.value.total - 1)
    ElMessage.success('报表已删除')
  } catch (error) {
    console.error('删除报表失败:', error)
    ElMessage.error('删除失败')
  }
}

const formatNow = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

watch(
  () => props.searchParams,
  () => {
    if (isUnmounted || isRequestPaused.value) return
    pagination.value.current = 1
    fetchData()
    startPolling()
  },
  { deep: true }
)

watch(
  () => app.containerSize.width,
  debounce(() => {
    if (isUnmounted) return
    tableRef.value?.recalculate(true)
  }, 100)
)

onMounted(async () => {
  if (!userStore.userList.length) {
    await userStore.getUserListAndMap()
  }
  if (isUnmounted) return
  await fetchData()
  if (isUnmounted) return
  startPolling()
  eventbus.$on('refreshReportList', fetchData)
  eventbus.$on('reportPlanListRequestPause', handleRequestPauseChange)
})

onBeforeUnmount(() => {
  isUnmounted = true
  stopPolling()
  eventbus.$off('refreshReportList')
  eventbus.$off('reportPlanListRequestPause')
})
</script>

<style scoped lang="scss">
.report-plan-table {
  flex: 1;
  overflow: hidden;
  margin-top: 8px;
  border-radius: 8px;

  .status-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
    line-height: 18px;
    border: 1px solid transparent;
    white-space: nowrap;
    user-select: none;
  }

  .status-tag--primary {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-color: var(--el-color-primary-light-7);
  }

  .status-tag--success {
    color: var(--el-color-success);
    background: var(--el-color-success-light-9);
    border-color: var(--el-color-success-light-7);
  }

  .status-tag--warning {
    color: var(--el-color-warning);
    background: var(--el-color-warning-light-9);
    border-color: var(--el-color-warning-light-7);
  }

  .status-tag--danger {
    color: var(--el-color-danger);
    background: var(--el-color-danger-light-9);
    border-color: var(--el-color-danger-light-7);
  }

  .status-tag--info {
    color: var(--el-text-color-regular);
    background: var(--el-fill-color-light);
    border-color: var(--el-border-color-lighter);
  }

  .progress-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .el-progress {
      flex: 1;
    }

    .progress-text {
      font-size: 13px;
      color: var(--el-text-color-regular);
      white-space: nowrap;
    }
  }

  :deep(.vxe-table) {
    border-radius: 8px;
  }

  :deep(.vxe-table--main-wrapper) {
    border-radius: 8px;
  }

  :deep(.vxe-table--body-wrapper) {
    scrollbar-width: thin !important;
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    padding-top: 10px;
  }
}
</style>
