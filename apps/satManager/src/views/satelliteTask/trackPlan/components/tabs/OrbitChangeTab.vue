<template>
  <div class="orbit-change-tab" ref="tabContainer">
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
      <FormLabel label="时间" pickerLabelClass="mr-[16px]">
        <DatePicker
          v-model="searchForm.timeRange"
          size="small"
          type="datetimerange"
          :default-time="defaultTimeRange"
          :shortcuts="frontAndBackShortcuts"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="w-[360px]"
        />
      </FormLabel>
      <Button
        class="ml-auto"
        type="primary"
        size="small"
        plain
        :icon="Download"
        @click="exportEvent"
      >
        数据导出
      </Button>
    </div>

    <div class="flex-1 overflow-hidden" ref="tableContainer">
      <vxe-table
        ref="tableRef"
        :height="height"
        :data="tableData"
        :row-config="{ useKey: true, keyField: 'id', isHover: true }"
        :scroll-x="{ enabled: true }"
        :loading="loading"
        align="center"
        class="orbit-table"
      >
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
              row.satelliteName ||
              '-'
            }}
          </template>
        </vxe-column>
        <vxe-column field="generateAt" title="生成时间" min-width="160" />

        <vxe-column
          field="lastOrbitHeight"
          title="上一圈轨道高度(km)"
          min-width="150"
          sortable
        >
          <template #default="{ row }">
            {{ formatNum(row.lastOrbitHeight) }}
          </template>
        </vxe-column>
        <vxe-column
          field="currentOrbitHeight"
          title="当前轨道高度(km)"
          min-width="140"
          sortable
        >
          <template #default="{ row }">
            {{ formatNum(row.currentOrbitHeight) }}
          </template>
        </vxe-column>
        <vxe-column
          field="orbitHeightChange"
          title="轨道高度变化量(km)"
          min-width="150"
          sortable
        >
          <template #default="{ row }">
            <span :class="getSignedValueClass(row.orbitHeightChange)">
              {{ formatNum(row.orbitHeightChange) }}
            </span>
          </template>
        </vxe-column>
        <vxe-column
          field="perigeeHeight"
          title="近地点高度(km)"
          min-width="130"
          sortable
        >
          <template #default="{ row }">
            {{ formatNum(row.perigeeHeight) }}
          </template>
        </vxe-column>
        <vxe-column
          field="apogeeHeight"
          title="远地点高度(km)"
          min-width="130"
          sortable
        >
          <template #default="{ row }">
            {{ formatNum(row.apogeeHeight) }}
          </template>
        </vxe-column>
        <vxe-column
          field="apogeePerigeeDiff"
          title="远近地点高度差(km)"
          min-width="130"
          sortable
        >
          <template #default="{ row }">
            <span :class="getSignedValueClass(row.apogeePerigeeDiff)">
              {{ formatNum(row.apogeePerigeeDiff) }}
            </span>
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
        :page-sizes="[10, 20, 30, 100]"
        @change="fetchTableData"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Download } from '@element-plus/icons-vue'
import { frontAndBackShortcuts } from '@satManager/utils/dateUtils'
import { useElementSize } from '@vueuse/core'
import type { VxeTableInstance } from 'vxe-table'

import { onMounted, reactive, ref, watch } from 'vue'

import {
  Button,
  DatePicker,
  FormLabel,
  Pagination,
  SelectV2,
} from '@monorepo/ui'

import type {
  BAlnesOrbitChange,
  QueryOrbitChangeDTO,
} from '@/api/generated/sat-space-dynamics'
import { orbitControlStore } from '@/store/modules/orbitControl'
import {
  AlnesOrbitCalcApi,
  satelliteFormationParamApi,
} from '@/utils/generatedRequest'

interface Props {
  active?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
})

interface SatelliteOption {
  label: string
  value: string
}

const orbitStore = orbitControlStore()

const tableContainer = ref<HTMLElement>()
const tableRef = ref<VxeTableInstance<BAlnesOrbitChange>>()
const { height } = useElementSize(tableContainer)

const loading = ref(false)
const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const tableData = ref<BAlnesOrbitChange[]>([])

const searchForm = reactive({
  satelliteIdList: [] as string[],
  timeRange: [] as string[],
})

const satelliteOptions = ref<SatelliteOption[]>([])

const defaultTimeRange = [
  new Date(2000, 0, 1, 0, 0, 0),
  new Date(2000, 0, 1, 23, 59, 59),
]

const formatNum = (val: number | undefined | null, digits = 4): string => {
  if (val === undefined || val === null) return '-'
  const num = Number(val)
  return Number.isNaN(num) ? '-' : num.toFixed(digits)
}

/** 正负值着色：正红、负绿、零/空默认 */
const getSignedValueClass = (val: number | undefined | null): string => {
  if (val === undefined || val === null) return ''
  const num = Number(val)
  if (Number.isNaN(num) || num === 0) return ''
  return num > 0 ? 'signed-value--positive' : 'signed-value--negative'
}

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

/** 文件名中的时间：-、:、空格均转为 _，如 2026_10_21_17_31_21 */
const sanitizeFileTime = (time?: string) =>
  (time || '').replace(/[-:\s]/g, '_') || '未知'

/** 导出当前表格数据（生成时间按文本写入，保留到秒） */
const exportEvent = async () => {
  if (!tableData.value.length) return

  const XLSX = await import('xlsx')
  const headers = [
    '序号',
    '卫星名称',
    '生成时间',
    '上一圈轨道高度(km)',
    '当前轨道高度(km)',
    '轨道高度变化量(km)',
    '近地点高度(km)',
    '远地点高度(km)',
    '远近地点高度差(km)',
  ]
  const rows = tableData.value.map((row, index) => ({
    序号: index + 1,
    卫星名称:
      orbitStore.satelliteIdToNameMap[row.satelliteId!] ||
      row.satelliteName ||
      '-',
    生成时间: row.generateAt ?? '',
    '上一圈轨道高度(km)': formatNum(row.lastOrbitHeight),
    '当前轨道高度(km)': formatNum(row.currentOrbitHeight),
    '轨道高度变化量(km)': formatNum(row.orbitHeightChange),
    '近地点高度(km)': formatNum(row.perigeeHeight),
    '远地点高度(km)': formatNum(row.apogeeHeight),
    '远近地点高度差(km)': formatNum(row.apogeePerigeeDiff),
  }))

  // raw: true 避免 SheetJS 把时间字符串解析成日期丢失秒
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers, raw: true })
  // 强制「生成时间」列为文本格式
  const generateAtCol = headers.indexOf('生成时间')
  for (let R = 1; R <= rows.length; R++) {
    const cell = ws[XLSX.utils.encode_cell({ r: R, c: generateAtCol })]
    if (cell) {
      cell.t = 's'
      cell.z = '@'
    }
  }
  // 列宽：序号 40px，其余 125px
  ws['!cols'] = headers.map((_, index) => ({
    wpx: index === 0 ? 40 : 125,
  }))

  const firstTime = sanitizeFileTime(tableData.value[0]?.generateAt)
  const lastTime = sanitizeFileTime(
    tableData.value[tableData.value.length - 1]?.generateAt
  )
  const filename = `轨道变化量_${firstTime}-${lastTime}.xlsx`

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '轨道变化量')
  XLSX.writeFile(wb, filename)
}

const fetchTableData = async () => {
  loading.value = true
  try {
    const params: QueryOrbitChangeDTO = {
      current: String(current.value),
      size: String(pageSize.value),
    }
    if (searchForm.satelliteIdList?.length) {
      params.satelliteIdList = searchForm.satelliteIdList
    }
    if (searchForm.timeRange && searchForm.timeRange.length === 2) {
      params.startTime = searchForm.timeRange[0]
      params.endTime = searchForm.timeRange[1]
    }

    const { data } =
      await AlnesOrbitCalcApi.alnesOrbitCalcControllerOrbitChangeListPage(
        params
      )
    if (data?.status && data.info) {
      tableData.value = data.info.records || []
      total.value = Number(data.info.total) || 0
    }
  } catch (error) {
    console.error('获取轨道变化量失败:', error)
  } finally {
    loading.value = false
  }
}

watch(
  () => ({
    satelliteIdList: searchForm.satelliteIdList,
    timeRange: searchForm.timeRange,
  }),
  () => {
    if (!props.active) return
    current.value = 1
    fetchTableData()
  },
  { deep: true }
)

watch(
  () => props.active,
  (active) => {
    if (active) {
      fetchTableData()
    }
  },
  { immediate: true }
)

onMounted(() => {
  fetchSatelliteList()
})

defineExpose({
  updateHeight: () => {},
})
</script>

<style lang="scss" scoped>
.orbit-change-tab {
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

    .signed-value--positive {
      color: var(--error-color);
    }

    .signed-value--negative {
      color: var(--success-color);
    }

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
