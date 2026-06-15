<template>
  <BaseDialog
    v-model:visible="dialogVisible"
    :showFullScreen="true"
    :isFullScreen="true"
    custom-class="report-view-dialog"
    width="70%"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="flex items-center">
          <div class="mr-4 text-xl font-bold text-(--text-primary)">
            {{ queryConditionParsed?.reportName }}
          </div>

          <div class="text-sm text-(--text-regular)">
            {{ queryConditionParsed?.timeRange?.startTime || '--' }}
            ~
            {{ queryConditionParsed?.timeRange?.endTime || '--' }}
          </div>
        </div>
      </div>
    </template>

    <div
      v-loading="queueLoading || exportLoading"
      element-loading-text="正在导出 Word..."
      class="report-view-content"
    >
      <!-- 报表总结 -->
      <template v-if="queryConditionParsed?.reportDesc">
        <div class="summary-section">
          <div class="summary-header">报表总结</div>
          <div class="summary-content">
            <Input
              v-model="editableReportDesc"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 6 }"
              placeholder="请输入内容摘要"
            />
          </div>
        </div>
      </template>

      <div
        ref="tableContainer"
        class="table-container"
        :style="{ width: tableContainerWidth }"
      >
        <vxe-toolbar ref="toolbarRef" custom class="table-vxe-toolbar" />
        <vxe-table
          ref="tableRef"
          :data="tableParamRows"
          border="inner"
          stripe
          align="center"
          :scroll-y="{ enabled: true, gt: 0 }"
          :row-config="{ height: TABLE_ROW_HEIGHT, useKey: true }"
          :height="tableHeight"
          :auto-resize="false"
          :span-method="mergeMethod"
        >
          <vxe-column field="customSeq" title="序号" min-width="260" width="80">
            <template #default="{ rowIndex }">
              {{ getRowSeq(rowIndex) }}
            </template>
          </vxe-column>

          <vxe-column field="paraCode" title="参数代号" width="100" />

          <vxe-column
            field="paramName"
            title="参数名称"
            width="150"
            class-name="param-name-col"
          >
            <template #default="{ row }">
              <div class="param-keys-cell">
                <div class="major-key">
                  <span class="major-key-tag">{{ row.paramName }}</span>
                </div>
                <div
                  v-if="row.joinParamList && row.joinParamList.length"
                  class="sub-keys"
                >
                  <span
                    v-for="item in row.joinParamList"
                    :key="item.paramId"
                    class="sub-key"
                  >
                    <span class="sub-key-name">{{ item.paraName }}</span>
                    <span
                      v-for="(label, labelIndex) in parseJoinParamStateLabels(
                        item.rang
                      )"
                      :key="labelIndex"
                      class="sub-key-state"
                    >
                      [{{ label }}]
                    </span>
                  </span>
                </div>
              </div>
            </template>
          </vxe-column>

          <vxe-column field="rangeDisplay" title="正常值范围" width="120">
            <template #default="{ row }">
              <div
                v-if="row.totalType === 1 && row.paramName"
                class="range-edit"
              >
                <div class="range-line">
                  <Input
                    size="small"
                    class="range-input"
                    :model-value="getRangeMin(row.paramId)"
                    placeholder="最小"
                    @update:model-value="
                      (val: string) => onRangeMinInput(row.paramId, val)
                    "
                  />
                </div>
                <span class="range-sep">-</span>
                <div class="range-line">
                  <Input
                    size="small"
                    class="range-input"
                    :model-value="getRangeMax(row.paramId)"
                    placeholder="最大"
                    @update:model-value="
                      (val: string) => onRangeMaxInput(row.paramId, val)
                    "
                  />
                </div>
              </div>
              <span v-else class="range-cell">{{ formatRange(row) }}</span>
            </template>
          </vxe-column>

          <vxe-column field="curve" title="曲线" min-width="400">
            <template #header>
              <span v-if="curveDataLoading && curveRequestTotal > 0">
                曲线加载中: {{ curveRequestDone }}/{{ curveRequestTotal }}
              </span>
              <span v-else>曲线</span>
            </template>
            <template #default="{ row, rowIndex }">
              <div
                v-if="row.paramId && getTableSparklineProps(rowIndex)"
                class="curve-clickable"
                @click="handleCurveClick(row, rowIndex)"
              >
                <StaticSparklineCell
                  v-bind="getTableSparklineProps(rowIndex)"
                />
              </div>
              <div
                v-else-if="row.paramId && curveDataLoading"
                class="curve-loading curve-clickable"
                @click="handleCurveLoadingClick"
              >
                <el-icon class="is-loading"><Loading /></el-icon>
                <span>加载中...</span>
              </div>
              <span v-else>--</span>
            </template>
          </vxe-column>
          <vxe-column
            field="statType"
            title="统计类型"
            width="110"
            show-overflow
          />

          <vxe-column
            v-for="month in monthLabels"
            :key="month"
            :field="'month_' + month"
            :title="month"
            width="110"
          >
            <template #default="{ row }">
              {{
                row.paramId
                  ? getCachedStatValue(
                      row.paramId,
                      month,
                      row.totalType,
                      row.statKey
                    )
                  : '--'
              }}
            </template>
          </vxe-column>

          <vxe-column
            v-for="rangeLabel in dynamicRangeLabels"
            :key="'range_' + rangeLabel"
            :field="'range_' + rangeLabel"
            :title="rangeLabel"
            width="180"
          >
            <template #default="{ row }">
              {{
                row.paramId
                  ? getCachedStatValue(
                      row.paramId,
                      rangeLabel,
                      row.totalType,
                      row.statKey
                    )
                  : '--'
              }}
            </template>
          </vxe-column>
          <vxe-column field="summary" title="结论" width="260" fixed="right">
            <template #default="{ row, rowIndex }">
              <Input
                v-if="row.paramName"
                :key="`summary-${rowIndex}`"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: row.totalType === 1 ? 3 : 2 }"
                :model-value="paramSummaries.get(rowIndex) || ''"
                placeholder="请输入该参数总结"
                @update:model-value="
                  (val: string) => onSummaryInput(rowIndex, val)
                "
              />
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-between px-4">
        <div class="toolbar-bar">
          <Button
            type="primary"
            plain
            size="small"
            :loading="exportLoading"
            @click="handleExportWord"
          >
            导出 Word
          </Button>
        </div>
        <div>
          <Button @click="dialogVisible = false">关闭</Button>
          <Button @click="handleSave" type="primary" :loading="saveLoading">
            保存
          </Button>
        </div>
      </div>
    </template>
  </BaseDialog>

  <!-- 曲线详情弹窗 -->
  <CurveDetailDialog
    v-model:visible="curveDetailVisible"
    :param-name="curveDetailParamName"
    :param-data-list="curveDetailDataList"
    :curve-color="curveDetailColor"
    :max-value="curveDetailMaxValue"
    :max-view-value="curveDetailMaxViewValue"
    :min-value="curveDetailMinValue"
    :min-view-value="curveDetailMinViewValue"
    :months="monthLabels"
    @update:max-value="onCurveDetailMaxUpdate"
    @update:min-value="onCurveDetailMinUpdate"
  />
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'
import type { ParamReportDetailVO } from '@satManager/api/generated/sat-basic/models/param-report-detail-vo'
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  HeightRule,
  ImageRun,
  Packer,
  Paragraph,
  SectionType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx'
import type { VxeTableInstance, VxeToolbarInstance } from 'vxe-table'

import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { BaseDialog, Button, Input } from '@monorepo/ui'

import { paramReoirtApi } from '@/utils/generatedRequest'

import { useReportCurveData } from '../hooks/useReportCurveData'
import type { ParsedQueryCondition } from '../types'
import {
  exportFullCurveToPngBytes,
  exportSparklineToPngBytes,
  svgMarkupToPngBytes,
} from '../utils/curveChartExport'
import { buildSparklineSvgMarkup } from '../utils/sparkline'
import CurveDetailDialog from './CurveDetailDialog.vue'
import StaticSparklineCell from './StaticSparklineCell.vue'

const props = defineProps<{
  visible: boolean
  report: ParamReportDetailVO | null
  parsedCondition: ParsedQueryCondition | null
}>()

const emit = defineEmits<{
  'update:visible': [val: boolean]
}>()

const dialogVisible = ref(props.visible)
const editableReportDesc = ref('')
const tableRef = ref<VxeTableInstance>()
const toolbarRef = ref<VxeToolbarInstance>()
const tableContainer = ref<HTMLElement>()
const tableHeight = ref<string | number>('auto')
const tableContainerWidth = ref<string>('auto')
const TABLE_ROW_HEIGHT = 48

let resizeObserver: ResizeObserver | null = null
let resizeTimer: ReturnType<typeof setTimeout> | null = null

/** 关联工具栏与表格，启用列显示/隐藏等自定义能力 */
const connectTableToolbar = () => {
  nextTick(() => {
    const $table = tableRef.value
    const $toolbar = toolbarRef.value
    if ($table && $toolbar) {
      $table.connect($toolbar)
    }
  })
}

const recalcTable = () => {
  if (!tableContainer.value || !tableRef.value) return
  const toolbarEl = toolbarRef.value?.$el as HTMLElement | undefined
  const toolbarH = toolbarEl?.offsetHeight ?? 0
  const h = tableContainer.value.clientHeight - toolbarH
  if (h > 0) tableHeight.value = h

  // 动态获取 el-dialog 的实际宽度，减去内边距（24px * 2）作为 table-container 宽度
  const dialogBody = tableContainer.value.closest('.report-view-dialog')
  const dialogEl = dialogBody?.querySelector('.el-dialog') as HTMLElement | null
  if (dialogEl) {
    const dialogWidth = dialogEl.clientWidth
    // 减去 report-view-content 的 padding (24px * 2 = 48px)
    tableContainerWidth.value = `${dialogWidth - 70}px`
  }

  // 延迟确保 DOM 尺寸已稳定后再重算列宽
  nextTick(() => {
    tableRef.value?.recalculate(true)
  })
}

const setupResizeObserver = () => {
  if (!tableContainer.value) return
  // 监听 el-dialog 元素的尺寸变化（全屏/窗口切换时触发）
  const dialogBody = tableContainer.value.closest('.report-view-dialog')
  const dialogEl = dialogBody?.querySelector('.el-dialog') as HTMLElement | null
  const target = dialogEl || tableContainer.value
  resizeObserver = new ResizeObserver(() => {
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(recalcTable, 150)
  })
  resizeObserver.observe(target)
}

const teardownResizeObserver = () => {
  if (resizeTimer) {
    clearTimeout(resizeTimer)
    resizeTimer = null
  }
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
}

const queueLoading = ref(false)
const queueData = ref<any[]>([])

/** 从接口返回的 condition 对象获取查询条件 */
const queryConditionParsed = computed(() => {
  return queueData.value[0]?.condition || null
})

/** 数据 Map（从接口返回的 dataMap 对象获取各参数统计值） */
const dataMap = computed<Record<string, string>>(() => {
  return queueData.value[0]?.dataMap || {}
})

/** 参数曲线数据（从历史遥测接口获取，每次最多 3 天） */
const {
  curveLoading: curveDataLoading,
  curveDataMap,
  sparklineDataMap,
  curveRequestTotal,
  curveRequestDone,
  stopCurveRequests,
} = useReportCurveData(queryConditionParsed)

/** totalType → 标签文本 */
const totalTypeLabelMap: Record<number, string> = {
  1: '区间类',
  2: '计数类',
  3: '状态类',
}

interface JoinParam {
  paramId: string
  paraName: string
  rang?: string
  type?: number
}

interface ParamRow {
  paramId: string
  paraCode: string
  paramName: string
  statType: string
  statKey: string
  totalType: number
  rang?: string
  joinParamList?: JoinParam[]
}

interface ParamBlock {
  start: number
  size: number
}

interface TableSparklineProps {
  values: number[]
  color: string
  minValue?: number
  maxValue?: number
}

/** 参数总结（按 rowIndex 存储，用户可编辑） */
const paramSummaries = reactive(new Map<number, string>())

interface RangeParts {
  min: string
  max: string
}

/** 区间类参数的正常值范围（按 paramId 存储，用户可编辑） */
const paramRanges = reactive(new Map<string, RangeParts>())

const parseRangToParts = (rang: string): RangeParts => {
  if (!rang || rang === '|') return { min: '', max: '' }
  const [min = '', max = ''] = String(rang).split('|')
  return { min, max }
}

const buildRangFromParts = (parts: RangeParts) => {
  const { min, max } = parts
  return min || max ? `${min}|${max}` : ''
}

const getRangForDtl = (dtl: {
  paramId?: string
  type?: number
  rang?: string
}) => {
  if (Number(dtl.type) === 1 && dtl.paramId) {
    const parts = paramRanges.get(dtl.paramId)
    if (parts) return buildRangFromParts(parts)
  }
  return dtl.rang || ''
}

const initParamRanges = () => {
  paramRanges.clear()
  const dtls = queryConditionParsed.value?.paramReportDtls || []
  for (const dtl of dtls) {
    if (Number(dtl.type) === 1 && dtl.paramId) {
      paramRanges.set(dtl.paramId, parseRangToParts(dtl.rang || ''))
    }
  }
}

const getRangeMin = (paramId: string) => paramRanges.get(paramId)?.min ?? ''

const getRangeMax = (paramId: string) => paramRanges.get(paramId)?.max ?? ''

/** 四舍五入保留两位小数 */
const roundTo2 = (value: number) => Math.round(value * 100) / 100

const rangePartToNum = (val: string): number | undefined => {
  const trimmed = val.trim()
  if (!trimmed || !/^-?\d+(\.\d+)?$/.test(trimmed)) return undefined
  const n = Number(trimmed)
  return Number.isFinite(n) ? roundTo2(n) : undefined
}

const formatRangeNumStr = (n: number) => {
  const rounded = roundTo2(n)
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2)
}

const syncParamRangeToCurveDetail = (paramId: string) => {
  if (!curveDetailVisible.value || curveDetailParamId.value !== paramId) return
  const parts = paramRanges.get(paramId)
  if (!parts) return
  const entry = curveDataMap.value[paramId]
  const rangeMin = rangePartToNum(parts.min)
  const rangeMax = rangePartToNum(parts.max)
  // 范围为空时同步为 undefined，避免仍显示遥测数据中的默认最大/最小值
  curveDetailMinValue.value = rangeMin
  curveDetailMaxValue.value = rangeMax
  const { viewMin, viewMax } = resolveCurveViewBounds(rangeMin, rangeMax, entry)
  curveDetailMinViewValue.value = viewMin
  curveDetailMaxViewValue.value = viewMax
}

const onRangeMinInput = (paramId: string, val: string) => {
  const parts = paramRanges.get(paramId) || { min: '', max: '' }
  paramRanges.set(paramId, { ...parts, min: val })
  syncParamRangeToCurveDetail(paramId)
}

const onRangeMaxInput = (paramId: string, val: string) => {
  const parts = paramRanges.get(paramId) || { min: '', max: '' }
  paramRanges.set(paramId, { ...parts, max: val })
  syncParamRangeToCurveDetail(paramId)
}

/** 格式化统计值（根据 totalType 区分展示方式）
 *  - 区间类(1)：rang 格式 "min|max"，显示 min ~ max
 *  - 计数类(2)：rang 格式 "min|max"，显示 min ~ max
 *  - 状态类(3)：rang 为 JSON 字符串 {"value":"1","label":"使能"}，显示 label
 */
const formatRange = (row: Pick<ParamRow, 'rang' | 'totalType'>) => {
  const { rang, totalType } = row
  if (rang === undefined || rang === null || rang === '') return '-'

  // 状态类：rang 是 JSON，取 label 展示
  if (totalType === 3) {
    try {
      const parsed = JSON.parse(rang)
      return parsed.label || parsed.value || '-'
    } catch {
      return String(rang)
    }
  }

  // 区间类 / 计数类：rang 格式 "min|max"
  if (rang === '|') return '-'
  const [minRaw, maxRaw] = String(rang).split('|')
  const minNum = minRaw ? rangePartToNum(minRaw) : undefined
  const maxNum = maxRaw ? rangePartToNum(maxRaw) : undefined
  const min = minNum !== undefined ? formatRangeNumStr(minNum) : minRaw
  const max = maxNum !== undefined ? formatRangeNumStr(maxNum) : maxRaw
  if (min && max) return `${min} ~ ${max}`
  if (min) return `≥ ${min}`
  if (max) return `≤ ${max}`
  return '-'
}

interface StateOptionItem {
  value: string
  label: string
}

const toStateOptionItem = (item: unknown): StateOptionItem | null => {
  if (
    !item ||
    typeof item !== 'object' ||
    !('value' in item) ||
    !('label' in item)
  ) {
    return null
  }
  return {
    value: String((item as StateOptionItem).value),
    label: String((item as StateOptionItem).label),
  }
}

/** 关联参数 rang 解析为状态 label 列表（支持单对象或数组 JSON） */
const parseJoinParamStateLabels = (rang?: string): string[] => {
  if (!rang) return []
  try {
    const parsed = JSON.parse(String(rang))
    if (Array.isArray(parsed)) {
      return parsed
        .map(toStateOptionItem)
        .filter((item): item is StateOptionItem => Boolean(item))
        .map((item) => item.label)
    }
    const single = toStateOptionItem(parsed)
    return single ? [single.label] : []
  } catch {
    return []
  }
}

/** 参数行数据（从 queryCondition.paramReportDtls 解析）
 *  区间类(totalType===1) 展开为 最大值/最小值 两行（不展示平均值行；dataMap 仍可有 avg）
 *  其他类型单行 */
const tableParamRows = computed<ParamRow[]>(() => {
  const qc = queryConditionParsed.value
  if (!qc?.paramReportDtls?.length) return []
  const rows: ParamRow[] = []
  for (const dtl of qc.paramReportDtls) {
    const paramId = dtl.paramId || ''
    const paramName = dtl.paraName || ''
    const paraCode = dtl.paraCode || ''
    const totalType = Number(dtl.type)
    const rang = dtl.rang || ''
    const joinParamList: JoinParam[] = (dtl.joinParamList || []).map(
      (item: any) => ({
        paramId: item.paramId || '',
        paraName: item.paraName || item.paramDesc || String(item),
        rang: item.rang || '',
        type: Number(item.type),
      })
    )
    if (totalType === 1) {
      // 区间类：展开为最大值/最小值两行，副键仅挂首行（合并行）
      // 不执行：表格中的平均值行（仍可回显 max/min；后端 dataMap 的 avg 仅不在表中展示）
      // rows.push({
      //   paramId,
      //   paraCode,
      //   paramName,
      //   statType: '平均值',
      //   statKey: 'avg',
      //   totalType,
      //   rang,
      //   joinParamList,
      // })
      rows.push({
        paramId,
        paraCode,
        paramName,
        statType: '最大值',
        statKey: 'max',
        totalType,
        rang,
        joinParamList,
      })
      rows.push({
        paramId,
        paraCode: '',
        paramName: '',
        statType: '最小值',
        statKey: 'min',
        totalType,
        rang,
      })
    } else if (totalType === 2) {
      // 计数类：单行，统计类型显示"计数"
      rows.push({
        paramId,
        paraCode,
        paramName,
        statType: '计数类',
        statKey: 'nom',
        totalType,
        rang,
        joinParamList,
      })
    } else if (totalType === 3) {
      // 状态类：单行，统计类型显示"状态"
      rows.push({
        paramId,
        paraCode,
        paramName,
        statType: '状态类',
        statKey: 'nom',
        totalType,
        rang,
        joinParamList,
      })
    } else {
      rows.push({
        paramId,
        paraCode,
        paramName,
        statType: '',
        statKey: 'nom',
        totalType,
        rang,
        joinParamList,
      })
    }
  }
  return rows
})

/** 月份列标签（从 queryCondition.timeRanges 提取 YYYY-MM） */
const monthLabels = computed(() => {
  const qc = queryConditionParsed.value
  if (!qc?.timeRanges?.length) return []
  return qc.timeRanges.map((tr: any) => {
    const start = tr.startTime || ''
    return start.substring(0, 7)
  })
})

/** 从 dataMap key 解析时间范围（格式：paramId_timeRange_totalType_statKey） */
const parseDataMapTimeRange = (key: string): string | null => {
  const parts = key.split('_')
  if (parts.length < 4) return null
  return parts[parts.length - 3] || null
}

/**
 * 动态合并区间列（如 2026-04至2026-05）
 * 从 dataMap 中提取含「至」的时间范围；若无则按首尾月份拼接
 */
const dynamicRangeLabels = computed(() => {
  const labels = new Set<string>()
  for (const key of Object.keys(dataMap.value)) {
    const timeRange = parseDataMapTimeRange(key)
    if (timeRange?.includes('至')) labels.add(timeRange)
  }
  const months = monthLabels.value
  if (!labels.size && months.length >= 2) {
    labels.add(`${months[0]}至${months[months.length - 1]}`)
  }
  return Array.from(labels).sort()
})

const getStatCacheKey = (
  paramId: string,
  label: string,
  type: number,
  statKey: string
) => `${paramId}_${label}_${type}_${statKey}`

const tableStatValueMap = computed(() => {
  const cache = new Map<string, string>()
  const labels = [...monthLabels.value, ...dynamicRangeLabels.value]
  if (!labels.length) return cache

  const data = dataMap.value
  for (const row of tableParamRows.value) {
    if (!row.paramId) continue
    for (const label of labels) {
      const cacheKey = getStatCacheKey(
        row.paramId,
        label,
        row.totalType,
        row.statKey
      )
      cache.set(cacheKey, formatStatValue(data[cacheKey] ?? ''))
    }
  }

  return cache
})

const getCachedStatValue = (
  paramId: string,
  label: string,
  type: number,
  statKey: string
) =>
  tableStatValueMap.value.get(getStatCacheKey(paramId, label, type, statKey)) ??
  '-'

/** 计算每个参数块（区间类 2 行：最大/最小，其他 1 行）的行偏移和块大小 */
const paramBlocks = computed<ParamBlock[]>(() => {
  const qc = queryConditionParsed.value
  if (!qc?.paramReportDtls?.length) return []
  const blocks: ParamBlock[] = []
  let offset = 0
  for (const dtl of qc.paramReportDtls) {
    const size = Number(dtl.type) === 1 ? 2 : 1
    blocks.push({ start: offset, size })
    offset += size
  }
  return blocks
})

const rowBlockMap = computed(() => {
  const map = new Map<number, ParamBlock>()
  for (const block of paramBlocks.value) {
    for (let i = 0; i < block.size; i++) {
      map.set(block.start + i, block)
    }
  }
  return map
})

/** 自定义序号：按参数块编号（一个参数一个序号） */
const rowSeqMap = computed(() => {
  const map = new Map<number, number>()
  paramBlocks.value.forEach((block, blockIndex) => {
    for (let i = 0; i < block.size; i++) {
      map.set(block.start + i, blockIndex + 1)
    }
  })
  return map
})

const buildTableSparklineProps = (
  row: ParamRow
): TableSparklineProps | undefined => {
  const sparklineEntry = sparklineDataMap.value[row.paramId]
  if (!sparklineEntry?.values?.length) return undefined

  const color = TABLE_CURVE_COLOR
  if (row.totalType === 1) {
    const parts =
      paramRanges.get(row.paramId) ?? parseRangToParts(row.rang || '')
    return {
      values: sparklineEntry.values,
      color,
      minValue: rangePartToNum(parts.min),
      maxValue: rangePartToNum(parts.max),
    }
  }

  const entry = curveDataMap.value[row.paramId]
  return {
    values: sparklineEntry.values,
    color,
    minValue: entry?.minValue,
    maxValue: entry?.maxValue,
  }
}

const tableSparklinePropsMap = computed(() => {
  const map = new Map<number, TableSparklineProps>()
  tableParamRows.value.forEach((row, rowIndex) => {
    const props = buildTableSparklineProps(row)
    if (props) map.set(rowIndex, props)
  })
  return map
})

const getTableSparklineProps = (rowIndex: number) =>
  tableSparklinePropsMap.value.get(rowIndex)

const getRowSeq = (rowIndex: number) =>
  rowSeqMap.value.get(rowIndex) ?? rowIndex + 1

/** 总结列输入时更新 Map */
const onSummaryInput = (rowIndex: number, val: string) => {
  if (val.trim()) {
    paramSummaries.set(rowIndex, val)
  } else {
    paramSummaries.delete(rowIndex)
  }
}

/** 行合并方法：区间类参数的 paramName、rangeDisplay、curve、summary 列合并 2 行 */
const mergeMethod = ({
  rowIndex,
  column,
}: {
  row: ParamRow
  rowIndex: number
  column: { property: string }
}) => {
  const property = column.property
  const block = rowBlockMap.value.get(rowIndex)
  if (!block || block.size === 1) return { rowspan: 1, colspan: 1 }

  // 区间类块（2 行）：paramName、paraCode、rangeDisplay、curve、summary 列合并
  if (
    property === 'customSeq' ||
    property === 'paramName' ||
    property === 'paraCode' ||
    property === 'rangeDisplay' ||
    property === 'curve' ||
    property === 'summary'
  ) {
    const posInBlock = rowIndex - block.start
    if (posInBlock === 0) return { rowspan: 2, colspan: 1 }
    return { rowspan: 0, colspan: 0 }
  }

  return { rowspan: 1, colspan: 1 }
}

// ── 曲线详情弹窗 ──────────────────────────────────────────────
const curveDetailVisible = ref(false)
const curveDetailParamId = ref('')
const curveDetailParamName = ref('')
const curveDetailDataList = ref<string[][]>([])
const curveDetailColor = ref('#409eff')
const curveDetailMaxValue = ref<number>()
const curveDetailMaxViewValue = ref<number>()
const curveDetailMinValue = ref<number>()
const curveDetailMinViewValue = ref<number>()

/** 计算曲线拖拽视图边界，需覆盖用户设置的正常值范围 */
const resolveCurveViewBounds = (
  rangeMin?: number,
  rangeMax?: number,
  entry?: {
    minViewValue?: number
    maxViewValue?: number
    minValue?: number
    maxValue?: number
  }
) => {
  const mins: number[] = []
  const maxs: number[] = []
  if (entry?.minViewValue !== undefined) mins.push(entry.minViewValue)
  if (entry?.minValue !== undefined) mins.push(entry.minValue)
  if (rangeMin !== undefined) mins.push(rangeMin)
  if (entry?.maxViewValue !== undefined) maxs.push(entry.maxViewValue)
  if (entry?.maxValue !== undefined) maxs.push(entry.maxValue)
  if (rangeMax !== undefined) maxs.push(rangeMax)

  let viewMin = mins.length ? Math.min(...mins) : undefined
  let viewMax = maxs.length ? Math.max(...maxs) : undefined

  if (viewMin !== undefined && viewMax !== undefined) {
    let span = viewMax - viewMin
    if (span <= 0) span = Math.max(Math.abs(viewMin), 1) * 0.1
    const pad = Math.max(span * 0.1, 0.01)
    viewMin -= pad
    viewMax += pad
  }

  return { viewMin, viewMax }
}

const applyParamRangeToCurveDetail = (
  paramId: string,
  entry: {
    minViewValue?: number
    maxViewValue?: number
    minValue?: number
    maxValue?: number
  }
) => {
  const parts = paramRanges.get(paramId)
  const rangeMin = rangePartToNum(parts?.min ?? '')
  const rangeMax = rangePartToNum(parts?.max ?? '')
  // 区间类仅以表格「正常值范围」为准，不回退遥测 entry 的 min/max
  curveDetailMaxValue.value = rangeMax
  curveDetailMinValue.value = rangeMin
  const { viewMin, viewMax } = resolveCurveViewBounds(rangeMin, rangeMax, entry)
  curveDetailMaxViewValue.value = viewMax
  curveDetailMinViewValue.value = viewMin
}

const onCurveDetailMaxUpdate = (val: number) => {
  const paramId = curveDetailParamId.value
  if (!paramId || !paramRanges.has(paramId)) return
  const rounded = roundTo2(val)
  curveDetailMaxValue.value = rounded
  const parts = paramRanges.get(paramId) || { min: '', max: '' }
  paramRanges.set(paramId, { ...parts, max: formatRangeNumStr(rounded) })
}

const onCurveDetailMinUpdate = (val: number) => {
  const paramId = curveDetailParamId.value
  if (!paramId || !paramRanges.has(paramId)) return
  const rounded = roundTo2(val)
  curveDetailMinValue.value = rounded
  const parts = paramRanges.get(paramId) || { min: '', max: '' }
  paramRanges.set(paramId, { ...parts, min: formatRangeNumStr(rounded) })
}

const TABLE_CURVE_COLOR = '#2f8cff'
const curveColors = ['#52b83f', '#2f8cff', '#2563eb', '#e6a23c', '#f56c6c']

/** 表格内嵌曲线：与详情弹窗一致的 max/min 与视图边界 */
const getTableCurveProps = (row: ParamRow, _rowIndex: number) => {
  const entry = curveDataMap.value[row.paramId]
  if (!entry?.paramDataList?.length) return {}
  const color = TABLE_CURVE_COLOR
  if (row.totalType === 1) {
    const parts =
      paramRanges.get(row.paramId) ?? parseRangToParts(row.rang || '')
    const rangeMin = rangePartToNum(parts.min)
    const rangeMax = rangePartToNum(parts.max)
    const { viewMin, viewMax } = resolveCurveViewBounds(
      rangeMin,
      rangeMax,
      entry
    )
    return {
      paramDataList: entry.paramDataList,
      maxValue: rangeMax,
      minValue: rangeMin,
      maxViewValue: viewMax,
      minViewValue: viewMin,
      color,
    }
  }
  return {
    paramDataList: entry.paramDataList,
    maxValue: entry.maxValue,
    minValue: entry.minValue,
    maxViewValue: entry.maxViewValue,
    minViewValue: entry.minViewValue,
    color,
  }
}

/** 曲线数据加载中时点击提示 */
const handleCurveLoadingClick = () => {
  ElMessage.warning('曲线数据加载中')
}

/** 曲线详情标题：参数代号 + 参数名称 */
const formatCurveDetailParamLabel = (row: ParamRow, rowIndex: number) => {
  const block = rowBlockMap.value.get(rowIndex)
  const source = block ? tableParamRows.value[block.start] : row
  const code = source.paraCode?.trim() || ''
  const name = source.paramName?.trim() || ''
  if (code && name) return `${code} ${name}`
  return code || name || ''
}

const handleCurveClick = (row: ParamRow, rowIndex: number) => {
  if (!row.paramId) return
  if (curveDataLoading.value) {
    handleCurveLoadingClick()
    return
  }
  const entry = curveDataMap.value[row.paramId]
  if (!entry?.paramDataList?.length) return
  curveDetailParamId.value = row.paramId
  curveDetailParamName.value = formatCurveDetailParamLabel(row, rowIndex)
  curveDetailDataList.value = entry.paramDataList.map((item) =>
    item.map(String)
  )
  curveDetailColor.value = curveColors[rowIndex % curveColors.length]
  if (row.totalType === 1) {
    if (!paramRanges.has(row.paramId)) {
      paramRanges.set(row.paramId, parseRangToParts(row.rang || ''))
    }
    applyParamRangeToCurveDetail(row.paramId, entry)
  } else {
    curveDetailMaxValue.value = entry.maxValue
    curveDetailMaxViewValue.value = entry.maxViewValue
    curveDetailMinValue.value = entry.minValue
    curveDetailMinViewValue.value = entry.minViewValue
  }
  curveDetailVisible.value = true
}

const syncCurveDetailWithLatestData = () => {
  const paramId = curveDetailParamId.value
  if (!curveDetailVisible.value || !paramId) return

  const entry = curveDataMap.value[paramId]
  if (!entry?.paramDataList?.length) return

  curveDetailDataList.value = entry.paramDataList.map((item) =>
    item.map(String)
  )

  const row = tableParamRows.value.find((item) => item.paramId === paramId)
  if (!row) return

  if (row.totalType === 1) {
    applyParamRangeToCurveDetail(paramId, entry)
  } else {
    curveDetailMaxValue.value = entry.maxValue
    curveDetailMaxViewValue.value = entry.maxViewValue
    curveDetailMinValue.value = entry.minValue
    curveDetailMinViewValue.value = entry.minViewValue
  }
}

const saveLoading = ref(false)
const exportLoading = ref(false)
const EXPORT_LOADING_MIN_MS = 5000

const handleSave = async () => {
  if (!props.report?.id) return
  const reportData = queueData.value[0]
  if (!reportData) return

  // 更新报表总结
  if (reportData.condition) {
    reportData.condition.reportDesc = editableReportDesc.value

    // 更新各参数的结论（summary）与区间类正常值范围（rang）
    const dtls = reportData.condition.paramReportDtls || []
    for (const [i, dtl] of dtls.entries()) {
      const block = paramBlocks.value[i]
      if (block) {
        dtl.summary = paramSummaries.get(block.start) || ''
      }
      if (Number(dtl.type) === 1 && dtl.paramId) {
        const parts = paramRanges.get(dtl.paramId)
        if (parts) {
          const minNum = rangePartToNum(parts.min)
          const maxNum = rangePartToNum(parts.max)
          dtl.rang = buildRangFromParts({
            min: minNum !== undefined ? formatRangeNumStr(minNum) : parts.min,
            max: maxNum !== undefined ? formatRangeNumStr(maxNum) : parts.max,
          })
        }
      }
    }
  }

  saveLoading.value = true
  try {
    await paramReoirtApi.paramReportControllerSaveReport({
      reportId: props.report.id,
      reportData,
    } as any)
    ElMessage.success('保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saveLoading.value = false
  }
}

const fetchQueueData = async () => {
  if (!props.report?.id) return
  queueLoading.value = true
  try {
    const res = await paramReoirtApi.paramReportControllerReportPreview({
      reportId: props.report.id,
    } as any)
    if (res.data?.status && res.data?.info) {
      queueData.value = [res.data.info]
    } else {
      queueData.value = []
    }
  } catch (error) {
    console.error('获取队列数据失败:', error)
    queueData.value = []
  } finally {
    queueLoading.value = false
  }
}

// ── Word 导出辅助函数 ──────────────────────────────────────────────

interface StatConfigItem {
  label: string
  key: string
}

/** 根据参数类型返回统计行配置 */
const getStatConfig = (type: number): StatConfigItem[] => {
  if (type === 1)
    return [
      { label: '最大值', key: 'max' },
      { label: '最小值', key: 'min' },
    ]
  if (type === 2) return [{ label: '计数统计', key: 'nom' }]
  if (type === 3) return [{ label: '状态统计', key: 'nom' }]
  return [{ label: '统计值', key: 'nom' }]
}

/** 从 dataMap 中读取某参数某月的统计值 */
const getDataMapValue = (
  paramId: string,
  month: string,
  type: number,
  statKey: string
): string => {
  const key = `${paramId}_${month}_${type}_${statKey}`
  return dataMap.value[key] ?? ''
}

/** 构建某参数各月的 avg 值数组（用于 sparkline） */
const buildSparklineValues = (
  paramId: string,
  type: number,
  months: string[]
): number[] => {
  const statKey = type === 1 ? 'avg' : 'nom'
  return months.map((m) => {
    const raw = getDataMapValue(paramId, m, type, statKey)
    const n = Number(raw)
    return Number.isFinite(n) ? n : 0
  })
}

/** 格式化 dataMap 中的统计值（保留两位小数，四舍五入） */
const formatStatValue = (raw: string): string => {
  if (raw === undefined || raw === null || raw === '') return '-'
  // const numeric = Number(raw)
  // if (Number.isNaN(numeric)) return raw

  return String(raw)
}

/** 下载 Blob */
const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const buildFileName = () => {
  const qc = queryConditionParsed.value
  const name = qc?.reportName || '健康报表'
  const start = qc?.timeRange?.startTime
  const end = qc?.timeRange?.endTime
  const rangeText =
    start && end ? `${start}至${end}` : new Date().toISOString().slice(0, 10)
  return `${name}_${rangeText}.docx`
}

/** 将报表参数明细转为表格行（用于复用 getTableCurveProps） */
const dtlToParamRow = (item: any): ParamRow => ({
  paramId: item.paramId,
  paraCode: item.paraCode || '',
  paramName: item.paraName || '',
  statType: '',
  statKey: '',
  totalType: Number(item.type),
  rang: getRangForDtl(item),
})

/** 使用 docx 库直接构建 Word 文档（含曲线图、真实数据、规范表格） */
const handleExportWord = async () => {
  const qc = queryConditionParsed.value
  if (!qc) {
    ElMessage.warning('暂无报表数据')
    return
  }

  if (curveDataLoading.value) {
    ElMessage.warning('曲线数据加载中，请稍后再导出')
    return
  }

  exportLoading.value = true
  const loadingStartedAt = Date.now()

  try {
    const reportName = qc.reportName || '健康报表'
    const timeStart = qc.timeRange?.startTime || '--'
    const timeEnd = qc.timeRange?.endTime || '--'
    const reportDesc = editableReportDesc.value || qc.reportDesc || ''
    const months = monthLabels.value
    const rangeLabels = dynamicRangeLabels.value
    const dtls = (qc as any).paramReportDtls || []
    const tableColumns = tableRef.value?.getColumns?.() || []
    const visibleFieldSet = new Set<string>()
    for (const col of tableColumns as Array<{
      field?: string
      visible?: boolean
    }>) {
      if (col?.field && col.visible !== false) {
        visibleFieldSet.add(col.field)
      }
    }
    const allVisibleFallback = visibleFieldSet.size === 0
    const isColumnVisible = (field: string) =>
      allVisibleFallback || visibleFieldSet.has(field)
    const visibleMonths = months.filter((month: string) =>
      isColumnVisible(`month_${month}`)
    )
    const visibleRangeLabels = rangeLabels.filter((range: string) =>
      isColumnVisible(`range_${range}`)
    )

    const cellBorder = {
      top: { style: BorderStyle.SINGLE, size: 1, color: 'D9DEE7' },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'D9DEE7' },
      left: { style: BorderStyle.SINGLE, size: 1, color: 'D9DEE7' },
      right: { style: BorderStyle.SINGLE, size: 1, color: 'D9DEE7' },
    }

    // 通用文本单元格
    const docCell = (
      text: string | number,
      options: {
        bold?: boolean
        align?: (typeof AlignmentType)[keyof typeof AlignmentType]
        shading?: string
        rowSpan?: number
        width?: number
        size?: number
      } = {}
    ) =>
      new TableCell({
        width: options.width
          ? { size: options.width, type: WidthType.DXA }
          : undefined,
        rowSpan: options.rowSpan,
        verticalAlign: VerticalAlign.CENTER,
        shading: options.shading ? { fill: options.shading } : undefined,
        borders: cellBorder,
        children: [
          new Paragraph({
            alignment: options.align || AlignmentType.CENTER,
            children: [
              new TextRun({
                text: String(text ?? ''),
                bold: !!options.bold,
                size: options.size || 18,
              }),
            ],
          }),
        ],
      })

    // 图片单元格
    const imageDocCell = (
      imageRun: InstanceType<typeof ImageRun> | null,
      options: { rowSpan?: number; width?: number } = {}
    ) =>
      new TableCell({
        width: options.width
          ? { size: options.width, type: WidthType.DXA }
          : undefined,
        rowSpan: options.rowSpan,
        verticalAlign: VerticalAlign.CENTER,
        borders: cellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: imageRun
              ? [imageRun]
              : [new TextRun({ text: '', size: 18 })],
          }),
        ],
      })

    // ── 表头行 ──
    const headerRow = new TableRow({
      children: [
        ...(isColumnVisible('customSeq')
          ? [docCell('序号', { bold: true, shading: 'F3F6FA', width: 700 })]
          : []),
        ...(isColumnVisible('paraCode')
          ? [
              docCell('参数代号', {
                bold: true,
                shading: 'F3F6FA',
                width: 1100,
              }),
            ]
          : []),
        ...(isColumnVisible('paramName')
          ? [
              docCell('参数名称', {
                bold: true,
                shading: 'F3F6FA',
                width: 1600,
              }),
            ]
          : []),
        ...(isColumnVisible('rangeDisplay')
          ? [
              docCell('正常值范围', {
                bold: true,
                shading: 'F3F6FA',
                width: 1200,
              }),
            ]
          : []),
        ...(isColumnVisible('curve')
          ? [
              docCell('参数曲线', {
                bold: true,
                shading: 'F3F6FA',
                width: 2400,
              }),
            ]
          : []),
        ...(isColumnVisible('statType')
          ? [
              docCell('统计类型', {
                bold: true,
                shading: 'F3F6FA',
                width: 900,
              }),
            ]
          : []),
        ...visibleMonths.map((month: string) =>
          docCell(month, { bold: true, shading: 'F3F6FA', width: 1000 })
        ),
        ...visibleRangeLabels.map((range: string) =>
          docCell(range, { bold: true, shading: 'F3F6FA', width: 1200 })
        ),
        ...(isColumnVisible('summary')
          ? [docCell('结论', { bold: true, shading: 'F3F6FA', width: 1000 })]
          : []),
      ],
    })

    // ── 数据行 ──
    const dataRows: TableRow[] = []

    for (const [paramIndex, item] of dtls.entries()) {
      const type = Number(item.type)
      const statConfig = getStatConfig(type)
      const rowSpan = statConfig.length

      // 曲线图：优先导出完整曲线图，其次降级为缩略图，最后再退回简易 SVG
      let curveImageRun: InstanceType<typeof ImageRun> | null = null
      const curveChartProps = getTableCurveProps(
        dtlToParamRow(item),
        paramIndex
      )
      try {
        let pngBytes: Uint8Array | null = null
        if (curveChartProps.paramDataList?.length) {
          pngBytes = await exportFullCurveToPngBytes({
            ...curveChartProps,
            paramName:
              (item as any).paraName || (item as any).paraCode || '数值',
          })
        }

        if (!pngBytes && curveChartProps.paramDataList?.length) {
          pngBytes = await exportSparklineToPngBytes({
            ...curveChartProps,
            paramName:
              (item as any).paraName || (item as any).paraCode || '数值',
          })
        }

        if (!pngBytes) {
          const sparkValues =
            sparklineDataMap.value[item.paramId]?.values ||
            buildSparklineValues(item.paramId, type, months)
          if (sparkValues.length > 1 && sparkValues.some((v) => v !== 0)) {
            pngBytes = await svgMarkupToPngBytes(
              buildSparklineSvgMarkup(sparkValues, {
                width: 170,
                height: 72,
                color: curveColors[paramIndex % curveColors.length],
              }),
              340,
              144
            )
          }
        }
        if (pngBytes) {
          curveImageRun = new ImageRun({
            type: 'png',
            data: pngBytes,
            transformation: { width: 120, height: 50 },
          })
        }
      } catch (error) {
        console.warn('曲线图片生成失败:', (item as any).paraCode, error)
      }

      // 查找该参数在 paramSummaries 中的总结（取首行 rowIndex）
      const block = paramBlocks.value[paramIndex]
      const summary = block ? paramSummaries.get(block.start) || '' : ''

      for (const [statIndex, statItem] of statConfig.entries()) {
        const isFirst = statIndex === 0
        const cells: TableCell[] = []

        if (isFirst) {
          if (isColumnVisible('customSeq')) {
            cells.push(docCell(paramIndex + 1, { bold: true, rowSpan }))
          }
          if (isColumnVisible('paraCode')) {
            cells.push(
              docCell((item as any).paraCode || '', {
                bold: true,
                rowSpan,
              })
            )
          }
          if (isColumnVisible('paramName')) {
            // 构建参数名称内容（含关联参数和状态标签，使用不同颜色）
            const paramNameChildren: InstanceType<typeof TextRun>[] = []
            // 主参数名称（蓝色）
            paramNameChildren.push(
              new TextRun({
                text: (item as any).paraName || '',
                size: 18,
              })
            )
            // 关联参数（绿色名称 + 橙色状态标签）
            const joinParamList: any[] = (item as any).joinParamList || []
            for (const jp of joinParamList) {
              paramNameChildren.push(new TextRun({ text: '', break: 1 }))
              // 关联参数名称（绿色）
              paramNameChildren.push(
                new TextRun({
                  text: jp.paraName || '',
                  size: 16,
                })
              )
              // 状态标签（橙色）
              const stateLabels = parseJoinParamStateLabels(jp.rang)
              for (const label of stateLabels) {
                paramNameChildren.push(
                  new TextRun({
                    text: ` [${label}]`,
                    size: 16,
                    color: 'E6A23C',
                  })
                )
              }
            }
            cells.push(
              new TableCell({
                rowSpan,
                verticalAlign: VerticalAlign.CENTER,
                borders: cellBorder,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.LEFT,
                    children: paramNameChildren,
                  }),
                ],
              })
            )
          }
          if (isColumnVisible('rangeDisplay')) {
            cells.push(
              docCell(
                formatRange({
                  rang: getRangForDtl(item),
                  totalType: Number(item.type),
                }),
                { rowSpan }
              )
            )
          }
          if (isColumnVisible('curve')) {
            cells.push(
              imageDocCell(curveImageRun, {
                width: 1700,
                rowSpan,
              })
            )
          }
        }

        // 统计类型
        if (isColumnVisible('statType')) {
          cells.push(docCell(statItem.label, { bold: true }))
        }

        // 各月数据（从 dataMap 读取真实值）
        for (const month of visibleMonths) {
          const raw = getDataMapValue(item.paramId, month, type, statItem.key)
          cells.push(docCell(formatStatValue(raw)))
        }

        // 合并区间数据
        for (const range of visibleRangeLabels) {
          const raw = getDataMapValue(item.paramId, range, type, statItem.key)
          cells.push(docCell(formatStatValue(raw)))
        }

        // 总结（首行合并）
        if (isFirst && isColumnVisible('summary')) {
          cells.push(docCell(summary, { align: AlignmentType.LEFT, rowSpan }))
        }

        dataRows.push(
          new TableRow({
            // 统一统计行高度，避免“最大值/最小值”因内容差异导致行高不一致
            height: { value: 280, rule: HeightRule.EXACT },
            children: cells,
          })
        )
      }
    }

    // ── 构建文档 ──
    const doc = new Document({
      sections: [
        {
          properties: {
            type: SectionType.CONTINUOUS,
            page: {
              size: { orientation: 'landscape' as const },
              margin: { top: 720, right: 360, bottom: 720, left: 360 },
            },
          },
          children: [
            new Paragraph({
              heading: HeadingLevel.TITLE,
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: reportName,
                  bold: true,
                  size: 32,
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 240 },
              children: [
                new TextRun({
                  text: `${timeStart} 至 ${timeEnd}`,
                  size: 20,
                }),
              ],
            }),
            new Paragraph({
              spacing: { after: 120 },
              children: [
                new TextRun({
                  text: '报表总结',
                  bold: true,
                  size: 22,
                }),
              ],
            }),
            new Paragraph({
              spacing: { after: 240 },
              children: [new TextRun({ text: reportDesc, size: 20 })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [headerRow, ...dataRows],
            }),
          ],
        },
      ],
    })

    const blob = await Packer.toBlob(doc)
    downloadBlob(blob, buildFileName())
    ElMessage.success('Word 导出成功')
  } catch (e) {
    console.error('Word 导出失败:', e)
    ElMessage.error('Word 导出失败')
  } finally {
    const remain = EXPORT_LOADING_MIN_MS - (Date.now() - loadingStartedAt)
    if (remain > 0) {
      await new Promise((resolve) => setTimeout(resolve, remain))
    }
    exportLoading.value = false
  }
}

watch(
  () => props.visible,
  async (val) => {
    dialogVisible.value = val
    if (val) {
      await fetchQueueData()
      // 用接口返回的摘要初始化可编辑字段
      editableReportDesc.value = queryConditionParsed.value?.reportDesc || ''
      initParamRanges()
      // 弹窗打开后设置 ResizeObserver 监听容器尺寸变化
      await nextTick()
      setupResizeObserver()
      connectTableToolbar()
      recalcTable()
    } else {
      stopCurveRequests()
      paramRanges.clear()
      curveDetailParamId.value = ''
      teardownResizeObserver()
    }
  }
)
watch(dialogVisible, (val) => {
  emit('update:visible', val)
})

watch(
  () => curveDataMap.value[curveDetailParamId.value]?.paramDataList?.length,
  () => {
    syncCurveDetailWithLatestData()
  }
)

watch([monthLabels, dynamicRangeLabels], () => {
  connectTableToolbar()
  recalcTable()
})

onBeforeUnmount(() => {
  stopCurveRequests()
  teardownResizeObserver()
})
</script>

<style lang="scss" scoped>
:deep(.vxe-body--row) {
  .vxe-cell {
    height: 100% !important;
    overflow: hidden !important;
  }

  .param-name-col .vxe-cell {
    white-space: normal !important;
  }
}

.range-cell {
  font-size: 13px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
}

.range-edit {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;

  .range-line {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    flex-wrap: nowrap; // 防止把 '-' 挤到下一行
  }

  .range-input {
    width: 72px;
  }

  .range-sep {
    flex-shrink: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    white-space: nowrap;
    line-height: 10px;
  }
}

:deep(.el-textarea) {
  .el-textarea__inner {
    font-size: 13px;
    line-height: 1.5;
    resize: none;
    box-shadow: none;
    border: 1px solid transparent;
    background: transparent;

    &:hover {
      border-color: var(--el-border-color-hover);
    }

    &:focus {
      border-color: var(--el-color-primary);
      background-color: var(--el-color-primary-light-9);
    }
  }
}
</style>

<style lang="scss">
.report-view-dialog {
  .report-view-content {
    padding: 0 24px 24px;
    height: 100%;
    display: flex;
    flex-direction: column;
    width: 100%;
    overflow: hidden;
  }

  .table-container {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .table-vxe-toolbar {
    flex-shrink: 0;
    padding: 4px 0 8px;
  }

  .left-container {
    display: none !important;
  }

  .summary-section {
    background: var(--el-fill-color-lighter, #f5f7fa);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 16px;

    .summary-header {
      font-size: 15px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin-bottom: 8px;
    }

    .summary-content {
      font-size: 13px;
      line-height: 1.6;
      color: var(--el-text-color-regular);
    }
  }

  .toolbar-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 0;
    margin-bottom: 12px;
  }

  .curve-clickable {
    cursor: pointer;
    transition:
      opacity 0.2s,
      transform 0.15s;
    border-radius: 4px;

    &:hover {
      opacity: 0.75;
      transform: scale(1.02);
    }
  }

  .curve-loading {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  // 参数名称列：主键 + 副键（joinParamList）
  .param-keys-cell {
    text-align: left;
    line-height: 1.6;
    padding: 4px 0;
    width: 100%;

    .major-key {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;

      .type-tag {
        flex-shrink: 0;
        font-size: 10px;
        line-height: 1.4;
      }

      .major-key-tag {
        display: inline-block;
        font-size: 12px;
        font-weight: 500;
        color: var(--el-color-primary);
        background: rgba(var(--el-color-primary-rgb), 0.08);
        padding: 4px 8px;
        border-radius: 3px;
        line-height: 1.5;
      }
    }

    .sub-keys {
      margin-top: 4px;
      padding-left: 2px;
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      width: 100%;
    }

    .sub-key {
      display: inline-block;
      font-size: 11px;
      line-height: 1.5;
      white-space: normal;
      word-break: break-word;
      color: var(--el-color-success);
      background: rgba(var(--el-color-success-rgb), 0.06);
      padding: 1px 6px;
      border-radius: 3px;
      max-width: 100%;
      vertical-align: top;
    }

    .sub-key-name {
      display: inline;
    }

    .sub-key-state {
      display: inline;
      margin-left: 4px;
      font-weight: 500;
      color: var(--el-color-warning);
    }
  }
}
</style>
