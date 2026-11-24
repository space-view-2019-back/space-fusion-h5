<template>
  <div class="page">
    <section class="page-card filters">
      <div class="head">
        <div class="head-main">
          <span class="accent"></span>
          <div>
            <h2 class="title">工时导入</h2>
            <p class="desc">
              统一由市场部导入各部门工时，上传后先校验数据并列出问题，确认无误再入库
            </p>
          </div>
        </div>
        <div class="actions">
          <el-button @click="openTemplate">
            <el-icon class="btn-icon"><Download /></el-icon>
            下载导入模板
          </el-button>
          <el-button type="primary" :loading="parsing" @click="openPicker">
            <el-icon class="btn-icon"><UploadFilled /></el-icon>
            选择工时表文件导入
          </el-button>
        </div>
      </div>
    </section>

    <div class="table-area">
      <section class="table-panel">
        <div class="panel-head">
          <div class="panel-title">
            解析结果
            <span v-if="fileName" class="panel-file">
              {{ fileName }}
              <template v-if="selectedPeriod">
                · 工时上报时间 {{ selectedPeriod }}
              </template>
            </span>
          </div>
          <div class="panel-actions">
            <el-checkbox v-if="errorCount > 0" v-model="skipInvalidRows">
              跳过存在错误的行，仅导入正确数据
            </el-checkbox>
            <el-button
              type="primary"
              size="small"
              :loading="importing"
              :disabled="!canImport"
              @click="handleSubmit"
            >
              提交审批
            </el-button>
          </div>
        </div>

        <div v-if="parseResult" class="result-body">
          <div class="stat-row">
            <span class="stat">
              <b>{{ parseResult.sheets.length }}</b>
              工作表
            </span>
            <span class="stat">
              <b>{{ rowCount }}</b>
              人员行
            </span>
            <span class="stat">
              <b class="danger">{{ errorCount }}</b>
              错误
            </span>
            <span class="stat">
              <b class="warning">{{ warningCount }}</b>
              警告
            </span>
            <span class="sheet-info">{{ sheetSummary }}</span>
            <span v-if="errorCount > 0" class="hint">
              存在错误的数据不会入库，请修正源文件后重新导入，或勾选「跳过错误行」
            </span>
          </div>
          <IssueList :issues="parseResult.issues" />
        </div>

        <div v-else class="result-body">
          <Empty
            description="请选择《项目工时表》文件，系统会先校验数据并列出问题"
          />
        </div>
      </section>

      <section class="table-panel history-panel">
        <div class="panel-head">
          <span class="panel-title">导入历史</span>
          <el-button size="small" @click="loadBatches">刷新</el-button>
        </div>
        <div class="table-container">
          <vxe-table
            :data="batches"
            :loading="batchLoading"
            height="100%"
            border="none"
            show-overflow
          >
            <vxe-column type="seq" width="6%" title="序号" />
            <vxe-column field="fileName" title="文件名" width="26%" />
            <vxe-column field="periodsText" title="工时上报时间" width="14%" />
            <vxe-column field="rowCount" title="人员行" width="9%" />
            <vxe-column field="errorCount" title="错误" width="8%">
              <template #default="{ row }">
                <span :class="row.errorCount > 0 ? 'danger' : ''">
                  {{ row.errorCount }}
                </span>
              </template>
            </vxe-column>
            <vxe-column field="warningCount" title="警告" width="8%" />
            <vxe-column field="importedAt" title="导入时间" width="20%" />
            <vxe-column field="operate" title="操作" width="9%">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleRemove(row)">
                  删除
                </el-button>
              </template>
            </vxe-column>
          </vxe-table>
        </div>
      </section>
    </div>

    <ImportPickerDialog ref="pickerRef" @confirm="handlePickerConfirm" />
    <TemplatePickerDialog ref="templateRef" />
  </div>
</template>

<script setup lang="ts">
import { Download, UploadFilled } from '@element-plus/icons-vue'

import { computed, onMounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Empty } from '@monorepo/ui'

import { parseWorkHoursFile } from '../excel/parse'
import { listBatches, removeBatch, saveImport } from '../repository'
import type { WorkHoursBatch, WorkHoursParseResult } from '../types'
import ImportPickerDialog from './components/ImportPickerDialog.vue'
import IssueList from './components/IssueList.vue'
import TemplatePickerDialog from './components/TemplatePickerDialog.vue'

const fileName = ref('')
const selectedPeriod = ref('')
const parseResult = ref<WorkHoursParseResult | null>(null)
const importing = ref(false)
const parsing = ref(false)
const skipInvalidRows = ref(false)
const pickerRef = ref<InstanceType<typeof ImportPickerDialog>>()
const templateRef = ref<InstanceType<typeof TemplatePickerDialog>>()

const batches = ref<(WorkHoursBatch & { periodsText: string })[]>([])
const batchLoading = ref(false)

const errorCount = computed(
  () => parseResult.value?.issues.filter((i) => i.level === 'error').length ?? 0
)
const warningCount = computed(
  () =>
    parseResult.value?.issues.filter((i) => i.level === 'warning').length ?? 0
)
const rowCount = computed(
  () =>
    parseResult.value?.sheets.reduce((acc, s) => acc + s.rows.length, 0) ?? 0
)
/** 工作表概览：只展示表名与行列规模，周期以标识形式记录在导入历史里 */
const sheetSummary = computed(
  () =>
    parseResult.value?.sheets
      .map(
        (sheet) =>
          `${sheet.sheetName}（人员 ${sheet.rows.length} 行 · 列 ${sheet.columns.length} 个）`
      )
      .join('；') ?? ''
)
const canImport = computed(
  () =>
    !!parseResult.value &&
    parseResult.value.sheets.length > 0 &&
    (errorCount.value === 0 || skipInvalidRows.value)
)

const invalidRowKeys = computed(() => {
  const keys = new Set<string>()
  parseResult.value?.issues
    .filter((issue) => issue.level === 'error' && issue.rowNo > 0)
    .forEach((issue) => keys.add(`${issue.sheetName}-${issue.rowNo}`))
  return keys
})

const openPicker = () => {
  pickerRef.value?.open()
}

const openTemplate = () => {
  templateRef.value?.open()
}

const parseUploadedFile = async (raw: File, period: string) => {
  parseResult.value = null
  skipInvalidRows.value = false
  selectedPeriod.value = period
  if (!/\.(xlsx)$/i.test(raw.name)) {
    ElMessage.warning('仅支持 .xlsx 格式的工时统计表')
    return
  }
  parsing.value = true
  try {
    const result = await parseWorkHoursFile(raw, { period })
    parseResult.value = result
    if (result.fatal) {
      ElMessage.error(result.fatal)
      return
    }
    if (errorCount.value > 0) {
      ElMessage.warning(
        `解析完成，发现 ${errorCount.value} 处错误，请查看下方问题清单`
      )
    } else {
      ElMessage.success(`解析完成，共 ${result.sheets.length} 个工作表`)
    }
  } catch (error) {
    console.error('解析工时表失败:', error)
    ElMessage.error('文件解析失败，请确认文件格式是否正确')
  } finally {
    parsing.value = false
  }
}

const handlePickerConfirm = async (payload: { period: string; file: File }) => {
  fileName.value = payload.file.name
  await parseUploadedFile(payload.file, payload.period)
}

const handleSubmit = async () => {
  if (!parseResult.value) return
  const sheets = parseResult.value.sheets
  const invalidKeys = invalidRowKeys.value
  const targetSheets = invalidKeys.size
    ? sheets.map((sheet) => ({
        ...sheet,
        rows: sheet.rows.filter(
          (row) => !invalidKeys.has(`${sheet.sheetName}-${row.rowNo}`)
        ),
      }))
    : sheets

  const importedRows = targetSheets.reduce(
    (acc, sheet) => acc + sheet.rows.length,
    0
  )
  if (!importedRows) {
    ElMessage.warning('没有可导入的数据行')
    return
  }

  importing.value = true
  try {
    const batch: WorkHoursBatch = {
      id: `${Date.now()}`,
      fileName: fileName.value || '工时表.xlsx',
      importedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      periods: targetSheets.map((sheet) => sheet.period),
      sheetNames: targetSheets.map((sheet) => sheet.sheetName),
      rowCount: importedRows,
      errorCount: errorCount.value,
      warningCount: warningCount.value,
    }
    const ok = saveImport(targetSheets, batch)
    if (!ok) {
      ElMessage.error('导入失败：本地存储空间不足，请清理浏览器数据后重试')
      return
    }
    ElMessage.success(
      `导入成功，共写入 ${importedRows} 条人员工时记录${
        invalidKeys.size ? `（已跳过 ${invalidKeys.size} 个错误行）` : ''
      }`
    )
    parseResult.value = null
    fileName.value = ''
    await loadBatches()
  } finally {
    importing.value = false
  }
}

const loadBatches = async () => {
  batchLoading.value = true
  try {
    batches.value = listBatches().map((batch) => ({
      ...batch,
      periodsText: batch.periods.join('、'),
    }))
  } finally {
    batchLoading.value = false
  }
}

const handleRemove = async (row: WorkHoursBatch) => {
  try {
    await ElMessageBox.confirm(
      `确定删除「${row.fileName}」导入的数据吗？该工时上报时间的数据将一并移除。`,
      '删除确认',
      {
        type: 'warning',
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
      }
    )
  } catch {
    return
  }
  removeBatch(row.id)
  await loadBatches()
  ElMessage.success('已删除')
}

onMounted(loadBatches)
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  padding: 14px 18px 16px;
  flex-shrink: 0;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 0;
}

.head-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.accent {
  width: 3px;
  height: 28px;
  border-radius: 2px;
  background: var(--primary-color);
  flex-shrink: 0;
}

.title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0.04em;
  color: var(--text-primary);
  line-height: 1.3;
}

.desc {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.3;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.btn-icon {
  margin-right: 4px;
}

.table-area {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.table-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
}

.history-panel {
  flex: 0 0 240px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-dark);
  flex-shrink: 0;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.panel-file {
  margin-left: 10px;
  font-size: 12px;
  font-weight: 400;
  color: var(--text-regular);
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.result-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 12px;
  overflow: hidden;
}

.stat-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 16px;
  padding-bottom: 10px;
  flex-shrink: 0;
}

.stat {
  font-size: 12px;
  color: var(--text-regular);
}

.stat b {
  margin-right: 4px;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.stat b.danger {
  color: var(--error-color);
}

.stat b.warning {
  color: var(--warning-color);
}

.sheet-info {
  font-size: 12px;
  color: var(--text-regular);
}

.hint {
  font-size: 12px;
  color: var(--text-regular);
}

.table-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 2px 6px 0;
  background: transparent;
}

.danger {
  color: var(--error-color);
}

:deep(.vxe-header--column) {
  font-weight: 600;
  color: var(--text-regular);
  background: transparent !important;
}

:deep(.vxe-body--row) {
  cursor: default;
  background-color: transparent;
  color: var(--text-primary);
}

:deep(.vxe-table--stripe .vxe-body--row.row--stripe) {
  background-color: transparent;
}

:deep(.vxe-body--row.row--hover) {
  background: var(--fill-light) !important;
}

:deep(.vxe-table--render-default .vxe-body--column) {
  padding: 0 8px !important;
  border-bottom-color: var(--border-lighter) !important;
}

:deep(.vxe-table--render-default .vxe-header--column) {
  padding: 0 8px !important;
  border-bottom-color: var(--border-dark) !important;
}

:deep(.vxe-table--border-line),
:deep(.vxe-table--header-border-line) {
  border-color: var(--border-dark) !important;
}
</style>
