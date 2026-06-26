<template>
  <div class="orbit-control-tab" ref="tabContainer">
    <!-- 工具栏 -->
    <div class="toolbar">
      <FormLabel label="卫星选择" pickerLabelClass="mr-[16px]">
        <SelectV2
          size="small"
          v-model="searchForm.satelliteIdList"
          :options="satelliteOptions"
          multiple
          clearable
          filterable
          collapse-tags
          placeholder="请选择卫星"
          class="w-[260px]!"
        />
      </FormLabel>
      <FormLabel label="时间范围" pickerLabelClass="mr-[16px]">
        <DatePicker
          v-model="searchForm.timeRange"
          size="small"
          type="datetimerange"
          :default-time="defaultTimeRange"
          :shortcuts="frontAndBackShortcuts"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="w-[360px]"
        />
      </FormLabel>
      <FormLabel label="规划状态" pickerLabelClass="mr-[16px]">
        <Select
          v-model="searchForm.statusList"
          size="small"
          multiple
          placeholder="请选择规划状态"
          clearable
          class="min-w-[200px]!"
        >
          <SelectOption label="规划中" :value="0" />
          <SelectOption label="规划成功" :value="1" />
          <SelectOption label="规划失败" :value="2" />
        </Select>
      </FormLabel>
      <FormLabel label="已选用策略" pickerLabelClass="mr-[16px]">
        <Select
          v-model="searchForm.useData"
          size="small"
          placeholder="请选择"
          clearable
          class="w-[80px]!"
        >
          <SelectOption label="是" :value="true" />
          <SelectOption label="否" :value="false" />
        </Select>
      </FormLabel>
      <Button
        type="primary"
        size="small"
        @click="handleManualPlan"
        v-auth="['手动规划', route]"
      >
        手动规划
      </Button>
      <div class="ml-auto flex items-center gap-2">
        <Button
          type="primary"
          size="small"
          plain
          :disabled="!selectedRows.length"
          v-auth="['下载', route]"
          @click="handleBatchDownload"
        >
          发起批量下载
        </Button>
        <Button
          type="primary"
          size="small"
          plain
          v-auth="['下载', route]"
          @click="handleDownloadTaskList"
        >
          下载任务列表
        </Button>
      </div>
    </div>

    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        ref="tableRef"
        :height="height"
        :data="tableData"
        :row-config="{ useKey: true, keyField: 'id', isHover: true }"
        :checkbox-config="{ checkMethod: checkSelectable }"
        :scroll-x="{ enabled: true }"
        :loading="loading"
        align="center"
        class="orbit-table"
        @checkbox-change="handleSelectionChange"
        @checkbox-all="handleSelectionChange"
      >
        <vxe-column type="checkbox" width="50" fixed="left" />
        <vxe-column type="seq" title="序号" width="60" fixed="left" />
        <vxe-column
          field="satelliteName"
          title="卫星名称"
          min-width="120"
          fixed="left"
        >
          <template #default="{ row }">
            {{
              orbitStore.satelliteIdToNameMap[row.satelliteId] ||
              row.satelliteName
            }}
          </template>
        </vxe-column>
        <vxe-column field="type" title="规划类型" width="100">
          <template #default="{ row }">
            <Tag :type="row.type === 0 ? 'primary' : 'success'">
              {{ getTypeLabel(row.type) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="status" title="规划状态" width="100">
          <template #default="{ row }">
            <Tag :type="getStatusTagType(row.status)" effect="plain">
              {{ getStatusLabel(row.status) }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column title="轨道历元（BJT）" min-width="160">
          <template #default="{ row }">
            {{ row.conditionDetail?.firstPlan?.localOrbit?.satelliteAt || '-' }}
          </template>
        </vxe-column>
        <vxe-column title="轨控首次启动时刻（BJT）" min-width="160">
          <template #default="{ row }">
            {{
              row.conditionDetail?.firstPlan?.fureq13OrbitControlResult
                ?.ignitionTimings?.[0]?.thrusterStartTime || '-'
            }}
          </template>
        </vxe-column>
        <vxe-column
          field="conditionDetail.firstPlan.fureq13OrbitControlResult.ignitionCount"
          title="首批次点火次数"
          width="80"
        />
        <vxe-column title="首批次预计变轨量（m）" min-width="80">
          <template #default="{ row }">
            {{
              formatNumInt(
                row.conditionDetail?.firstPlan?.fureq13OrbitControlResult
                  ?.plannedDeltaA
              )
            }}
          </template>
        </vxe-column>
        <vxe-column
          field="conditionDetail.firstPlan.fureq13OrbitControlResult.estimatedFuelConsumption"
          title="预估首批次变轨燃料消耗（g）"
          min-width="100"
        >
          <template #default="{ row }">
            {{
              row.conditionDetail?.firstPlan?.fureq13OrbitControlResult?.estimatedFuelConsumption?.toFixed(
                3
              ) || '-'
            }}
          </template>
        </vxe-column>
        <vxe-column field="createAt" title="创建信息" width="160">
          <template #default="{ row }">
            <div class="flex flex-col items-center">
              <div>{{ row.createBy }}</div>
              <div>{{ row.createAt }}</div>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="description" title="描述" min-width="180" />
        <vxe-column field="calcSec" title="耗时（s）" width="100" />
        <vxe-column title="使用策略" width="140">
          <template #default="{ row }">
            <Switch
              v-auth="['使用策略', route]"
              szie="default"
              v-model="row.useData"
              active-text="是"
              inactive-text="否"
              @change="() => changeUseData(row)"
              :disabled="row.status != '1'"
            />
          </template>
        </vxe-column>
        <vxe-column title="首批轨控" width="240" fixed="right">
          <template #default="{ row }">
            <Button
              v-if="row.status === 1"
              type="success"
              link
              size="small"
              v-auth="['下载', route]"
              @click="downloadOrbitTxt(row)"
              :loading="row.downloadOrbitTxtLoading"
            >
              星历文件下载
            </Button>
            <Button
              v-if="row.status === 1"
              type="success"
              link
              size="small"
              v-auth="['下载', route]"
              :loading="row.downloadOrbitListenExcelLoading"
              @click="downloadOrbitListenExcel(row)"
            >
              策略报表文件下载
            </Button>
            <Button
              v-if="row.status === 1"
              type="success"
              link
              size="small"
              v-auth="['下载', route]"
              :loading="row.downloadCtlFileLoading"
              @click="downloadCtlFile(row)"
            >
              轨控指令文件下载
            </Button>
          </template>
        </vxe-column>
        <vxe-column title="预报周期内" width="240" fixed="right">
          <template #default="{ row }">
            <Button
              v-if="row.status === 1"
              type="primary"
              link
              size="small"
              v-auth="['下载', route]"
              :loading="row.downloadOrbitTxtForecastDataLoading"
              @click="downloadOrbitTxt(row, true)"
            >
              星历文件下载
            </Button>
            <Button
              v-if="row.status === 1"
              type="primary"
              link
              size="small"
              v-auth="['下载', route]"
              :loading="row.downloadOrbitListenExcelForecastDataLoading"
              @click="downloadOrbitListenExcel(row, true)"
            >
              策略报表文件下载
            </Button>
            <Button
              v-if="row.status === 1"
              type="primary"
              link
              size="small"
              v-auth="['下载', route]"
              :loading="row.downloadCtlFileForecastDataLoading"
              @click="downloadCtlFile(row, true)"
            >
              轨控指令文件下载
            </Button>
          </template>
        </vxe-column>
        <vxe-column title="操作" width="80" fixed="right">
          <template #default="{ row }">
            <Button type="warning" link size="small" @click="handleDetail(row)">
              详情
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-center pt-2">
      <Pagination
        v-model:current-page="current"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 30]"
        @change="fetchTableData"
      />
    </div>

    <!-- 手动规划对话框 -->
    <PlanDialog v-model="planDialogVisible" @success="handlePlanSuccess" />

    <!-- 详情对话框 -->
    <OrbitDetailDialog
      v-model="detailDialogVisible"
      :detail-data="currentDetailData"
    />

    <!-- 批量下载对话框 -->
    <BatchDownloadDialog
      v-model="batchDownloadDialogVisible"
      :rows="selectedRows"
    />

    <!-- 下载任务列表对话框 -->
    <DownloadTaskListDialog v-model="downloadTaskListDialogVisible" />
  </div>
</template>

<script lang="ts" setup>
import { frontAndBackShortcuts } from '@satManager/utils/dateUtils'
import { useElementSize } from '@vueuse/core'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  Button,
  DatePicker,
  FormLabel,
  Pagination,
  Select,
  SelectOption,
  SelectV2,
  Switch,
  Tag,
} from '@monorepo/ui'

import type {
  BAlnesOrbitCtl,
  QueryOrbitalCtlDTO,
} from '@/api/generated/sat-space-dynamics'
import { orbitControlStore } from '@/store/modules/orbitControl'
import { exportFile } from '@/utils/exportFile'
import {
  AlnesOrbitCalcApi,
  satelliteFormationParamApi,
} from '@/utils/generatedRequest'

import BatchDownloadDialog from './BatchDownloadDialog.vue'
import DownloadTaskListDialog from './DownloadTaskListDialog.vue'
import OrbitDetailDialog from './OrbitDetailDialog.vue'
import PlanDialog from './PlanDialog.vue'

interface Props {
  active?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
})

// 卫星选项类型
interface SatelliteOption {
  label: string
  value: string
}

const route = useRoute()
const orbitStore = orbitControlStore()

const tableContainer = ref<HTMLElement>()
const tableRef = ref()
const { height } = useElementSize(tableContainer)

const loading = ref(false)
const selectedRows = ref<BAlnesOrbitCtl[]>([])
const batchDownloadDialogVisible = ref(false)
const downloadTaskListDialogVisible = ref(false)

// 详情对话框
const detailDialogVisible = ref(false)
const currentDetailData = ref<BAlnesOrbitCtl | null>(null)

// 分页数据
const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const tableData = ref<BAlnesOrbitCtl[]>([])

// 搜索表单
const searchForm = reactive({
  satelliteIdList: [] as string[],
  timeRange: [] as string[],
  statusList: [0, 1] as number[],
  useData: undefined,
})

// 卫星选项列表
const satelliteOptions = ref<SatelliteOption[]>([])

// 手动规划对话框
const planDialogVisible = ref(false)

const defaultTimeRange = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
]

// 定时刷新定时器
let refreshTimer: ReturnType<typeof setInterval> | null = null

// 获取卫星列表
const fetchSatelliteList = async () => {
  try {
    const response: any =
      await satelliteFormationParamApi.satelliteFormationParamControllerSatelliteList(
        {}
      )
    if (response.data.status && response.data.info) {
      satelliteOptions.value = response.data.info.map((e: any) => ({
        label: e.cnName!,
        value: e.id!,
      }))
      orbitStore.setSatelliteIdToNameMap(
        response.data.info.reduce(
          (map: Record<string, string>, e: any) => {
            map[e.id!] = e.cnName!
            return map
          },
          {} as Record<string, string>
        )
      )
    }
  } catch (error) {
    console.error('获取卫星列表失败:', error)
  }
}

// 规划类型枚举
/** 四舍五入为整数展示（与轨道规划详情首批次预计变轨量一致） */
const formatNumInt = (val: number | undefined | null): string => {
  if (val === undefined || val === null) return '-'
  const num = Number(val)
  return Number.isNaN(num) ? '-' : String(Math.round(num))
}

const getTypeLabel = (type: number): string => {
  const typeMap: Record<number, string> = {
    0: '自动规划',
    1: '手动规划',
  }
  return typeMap[type] ?? '-'
}

// 规划状态枚举
const getStatusLabel = (status: number): string => {
  const statusMap: Record<number, string> = {
    0: '规划中',
    1: '规划成功',
    2: '规划失败',
  }
  return statusMap[status] ?? '-'
}

// 规划状态标签类型
const getStatusTagType = (
  status: number
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<number, 'primary' | 'success' | 'warning' | 'danger'> =
    {
      0: 'primary',
      1: 'success',
      2: 'danger',
    }
  return typeMap[status] ?? 'info'
}

// 获取表格数据
const fetchTableData = async (options?: { silent?: boolean }) => {
  if (!options?.silent) {
    loading.value = true
  }
  try {
    const params: QueryOrbitalCtlDTO = {
      current: String(current.value),
      size: String(pageSize.value),
    }
    // 卫星选择
    if (searchForm.satelliteIdList?.length) {
      params.satelliteIdList = searchForm.satelliteIdList
    }
    // 规划状态
    if (searchForm.statusList?.length) {
      // @ts-ignore
      params.statusList = searchForm.statusList
    }
    // 是否使用该策略
    // @ts-ignore
    params.useData = searchForm.useData
    // 时间范围
    if (searchForm.timeRange && searchForm.timeRange.length === 2) {
      params.startTime = searchForm.timeRange[0]
      params.endTime = searchForm.timeRange[1]
    }

    const { data } =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerListPage(params)
    if (data?.status && data.info) {
      const info = data.info
      tableData.value = info.records || []
      total.value = Number(info.total) || 0
    }
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    if (!options?.silent) {
      loading.value = false
    }
  }
}

const checkSelectable = ({ row }: { row: BAlnesOrbitCtl }) => {
  return row.status == 1
}

const handleSelectionChange = () => {
  selectedRows.value = tableRef.value?.getCheckboxRecords() || []
}

const handleBatchDownload = () => {
  if (selectedRows.value.length === 0) return
  batchDownloadDialogVisible.value = true
}

const handleDownloadTaskList = () => {
  downloadTaskListDialogVisible.value = true
}

// 手动规划
const handleManualPlan = () => {
  planDialogVisible.value = true
}

// 规划成功回调
const handlePlanSuccess = () => {
  fetchTableData()
}

// 查看详情
const handleDetail = (row: BAlnesOrbitCtl) => {
  currentDetailData.value = row
  detailDialogVisible.value = true
}

const changeUseData = async (row: BAlnesOrbitCtl) => {
  if (row.status != 1) {
    return
  }
  try {
    const { data } = await AlnesOrbitCalcApi.alnesOrbitCalcControllerUseCtlData(
      {
        dataId: row.id!,
        // @ts-ignore
        useData: row.useData,
      }
    )
    if (data.status) {
      ElMessage.success('更新成功')
    } else {
      // @ts-ignore
      row.useData = !row.useData
    }
  } catch {
    // @ts-ignore
    row.useData = !row.useData
  }
}

const downloadOrbitListenExcel = async (
  row: BAlnesOrbitCtl & {
    downloadOrbitListenExcelLoading: boolean
    downloadOrbitListenExcelForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadOrbitListenExcelForecastDataLoading = true
  } else {
    row.downloadOrbitListenExcelLoading = true
  }
  try {
    const res =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerOrbitListenExcel(
        {
          dataId: row.id as string,
          forecastData,
        },
        { responseType: 'blob' }
      )
    exportFile(res, '轨控报送文件', 'excel')
  } finally {
    if (forecastData) {
      row.downloadOrbitListenExcelForecastDataLoading = false
    } else {
      row.downloadOrbitListenExcelLoading = false
    }
  }
}

const downloadOrbitTxt = async (
  row: BAlnesOrbitCtl & {
    downloadOrbitTxtLoading: boolean
    downloadOrbitTxtForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadOrbitTxtForecastDataLoading = true
  } else {
    row.downloadOrbitTxtLoading = true
  }
  try {
    const res =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerDownloadOrbitTxt({
        dataId: row.id as string,
        forecastData,
      })
    exportFile(res, '星历文件', 'txt')
  } finally {
    if (forecastData) {
      row.downloadOrbitTxtForecastDataLoading = false
    } else {
      row.downloadOrbitTxtLoading = false
    }
  }
}

const downloadCtlFile = async (
  row: BAlnesOrbitCtl & {
    downloadCtlFileLoading: boolean
    downloadCtlFileForecastDataLoading: boolean
  },
  forecastData?: boolean
) => {
  if (forecastData) {
    row.downloadCtlFileForecastDataLoading = true
  } else {
    row.downloadCtlFileLoading = true
  }
  try {
    const res = await AlnesOrbitCalcApi.alnesOrbitCalcControllerDownloadCtlFile(
      {
        dataId: row.id as string,
        forecastData,
      },
      { responseType: 'blob' }
    )
    exportFile(res, '轨控计划文件', 'zip')
  } finally {
    if (forecastData) {
      row.downloadCtlFileForecastDataLoading = false
    } else {
      row.downloadCtlFileLoading = false
    }
  }
}

// 启动定时刷新
const startAutoRefresh = () => {
  if (refreshTimer) return
  refreshTimer = setInterval(() => {
    fetchTableData({ silent: true })
  }, 10000) // 每10秒刷新一次
}

// 停止定时刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

// 监听 searchForm 变化，自动触发查询
watch(
  () => ({
    satelliteIdList: searchForm.satelliteIdList,
    timeRange: searchForm.timeRange,
    statusList: searchForm.statusList,
    useData: searchForm.useData,
  }),
  () => {
    current.value = 1
    fetchTableData()
  },
  { deep: true }
)

onMounted(() => {
  fetchSatelliteList()
  fetchTableData()
})

watch(
  () => props.active,
  (active) => {
    if (active) {
      startAutoRefresh()
      return
    }
    stopAutoRefresh()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  stopAutoRefresh()
  orbitStore.setSatelliteIdToNameMap({})
})

defineExpose({
  updateHeight: () => {},
})
</script>

<style lang="scss" scoped>
.orbit-control-tab {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding-bottom: 12px;

  .toolbar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 10px 0;
  }

  .orbit-table {
    flex: 1;
    overflow: hidden;

    :deep(.vxe-table--header) {
      .vxe-header--column {
        background-color: var(--fill-light);
        font-weight: 600;
      }

      .vxe-header--column.col--group {
        background-color: var(--primary-color-9);
        font-size: 14px;
        letter-spacing: 1px;
        border-bottom: 2px solid var(--border-lighter);
      }
    }

    :deep(.vxe-body--column) {
      vertical-align: middle;
    }

    :deep(.vxe-body--row) {
      background-color: var(--vxe-body-row);
    }
  }

  :deep(.vxe-table--render-wrapper) {
    .vxe-table--header-wrapper {
      background-color: var(--tb-bg-page) !important;
      .vxe-table--column {
        border-bottom: 1px solid var(--border-dark);
      }
    }

    // color: var(--text-primary);

    background-color: var(--tb-bg-page) !important;
    .vxe-header--column {
      background-color: var(--tb-bg-page) !important;
    }
    .vxe-table--header-inner-wrapper {
      background-color: var(--tb-bg-page) !important;
    }
    .vxe-table--body-inner-wrapper {
      background-color: var(--tb-bg-page) !important;
    }
    .vxe-table--scroll-y-virtual {
      display: none;
    }
    .vxe-table--column {
      background-color: var(--tb-bg-page) !important;
    }

    .vxe-table--body-wrapper {
      background-color: var(--tb-bg-page) !important;
    }

    .row--hover {
      .vxe-table--column {
        background-color: var(--primary-color-9) !important;
      }
    }
  }
}
</style>
