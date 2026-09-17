<template>
  <Dialog
    v-model:visible="visible"
    :fullscreen="true"
    :close-on-click-modal="false"
    destroy-on-close
    class="data-trans-verify-dialog"
    body-class="data-trans-verify-dialog-body"
    @close="handleClose"
  >
    <template #header>
      <div class="verify-dialog-header">
        <span class="verify-dialog-header__title">数传圈次核对</span>
        <Button
          size="small"
          class="mapping-config-btn"
          @click="openMappingConfig"
        >
          <el-icon class="mapping-config-btn__icon"><Setting /></el-icon>
          映射配置
        </Button>
      </div>
    </template>

    <div class="verify-body">
      <div class="panel">
        <div class="config-card">
          <div class="form-row form-row--upload">
            <span class="row-label required">Excel 文件</span>
            <div class="row-content">
              <el-upload
                v-if="!selectedFile"
                class="excel-upload"
                drag
                action="/"
                :auto-upload="false"
                :limit="1"
                accept=".xlsx,.xls"
                :show-file-list="false"
                :on-change="handleFileChange"
                :before-upload="beforeExcelUpload"
              >
                <div class="excel-upload__inner">
                  <div class="excel-upload__title">
                    将文件拖到此处，或
                    <em>点击上传</em>
                  </div>
                  <div class="excel-upload__tip">仅支持 .xlsx / .xls</div>
                </div>
              </el-upload>

              <div v-else class="file-status">
                <div class="file-status__info">
                  <span class="file-status__name">{{ selectedFile.name }}</span>
                  <span class="file-status__size">
                    {{ formatFileSize(selectedFile.size) }}
                  </span>
                </div>
                <Button
                  link
                  type="danger"
                  size="small"
                  @click="handleFileRemove"
                >
                  清除
                </Button>
              </div>
            </div>
          </div>

          <div class="form-row">
            <span class="row-label">时间范围</span>
            <div class="row-content range-row">
              <div class="range-group">
                <DatePicker
                  v-model="processForm.startDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  placeholder="开始日期"
                  size="small"
                  class="range-date"
                />
                <Select
                  v-model="processForm.startTime"
                  size="small"
                  class="range-time"
                >
                  <SelectOption
                    v-for="t in timeOptions"
                    :key="`s-${t}`"
                    :label="t"
                    :value="t"
                  />
                </Select>
              </div>
              <span class="range-sep">至</span>
              <div class="range-group">
                <DatePicker
                  v-model="processForm.endDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  placeholder="结束日期"
                  size="small"
                  class="range-date"
                />
                <Select
                  v-model="processForm.endTime"
                  size="small"
                  class="range-time"
                >
                  <SelectOption
                    v-for="t in timeOptions"
                    :key="`e-${t}`"
                    :label="t"
                    :value="t"
                  />
                </Select>
              </div>
            </div>
          </div>

          <div class="form-row form-row--actions">
            <span class="row-label" />
            <div class="row-content action-row">
              <Button
                type="primary"
                size="small"
                :loading="processLoading"
                @click="handleProcess"
              >
                核对数据
              </Button>
            </div>
          </div>
        </div>

        <div class="status-bar" :class="processStatusClass">
          {{ processResult.status }}
        </div>

        <div class="result-list">
          <div class="result-card">
            <div class="result-card__title">
              <div class="result-card__title-left">
                <span class="result-card__dot" />
                结果摘要
              </div>
              <Button
                link
                type="primary"
                size="small"
                :disabled="!processResult.summary"
                @click="handleCopy(processResult.summary, '结果摘要')"
              >
                <el-icon><DocumentCopy /></el-icon>
                复制
              </Button>
            </div>
            <pre class="result-card__body">{{
              processResult.summary || '暂无'
            }}</pre>
          </div>
          <div class="result-card">
            <div class="result-card__title">
              <div class="result-card__title-left">
                <span class="result-card__dot is-warn" />
                不匹配
              </div>
              <Button
                link
                type="primary"
                size="small"
                :disabled="!canCopyText(processResult.mismatch)"
                @click="handleCopy(processResult.mismatch, '不匹配')"
              >
                <el-icon><DocumentCopy /></el-icon>
                复制
              </Button>
            </div>
            <pre class="result-card__body">{{
              processResult.mismatch || '暂无'
            }}</pre>
          </div>
          <div class="result-card">
            <div class="result-card__title">
              <div class="result-card__title-left">
                <span class="result-card__dot is-miss" />
                未找到
              </div>
              <Button
                link
                type="primary"
                size="small"
                :disabled="!canCopyText(processResult.notFound)"
                @click="handleCopy(processResult.notFound, '未找到')"
              >
                <el-icon><DocumentCopy /></el-icon>
                复制
              </Button>
            </div>
            <pre class="result-card__body">{{
              processResult.notFound || '暂无'
            }}</pre>
          </div>
          <div class="result-card">
            <div class="result-card__title">
              <div class="result-card__title-left">
                <span class="result-card__dot is-extra" />
                库内额外
              </div>
              <Button
                link
                type="primary"
                size="small"
                :disabled="!canCopyText(processResult.extraDb)"
                @click="handleCopy(processResult.extraDb, '库内额外')"
              >
                <el-icon><DocumentCopy /></el-icon>
                复制
              </Button>
            </div>
            <pre class="result-card__body">{{
              processResult.extraDb || '暂无'
            }}</pre>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="verify-dialog-footer">
        <Button size="small" @click="handleClose">关闭</Button>
      </div>
    </template>
  </Dialog>

  <MappingConfigDialog ref="mappingConfigDialogRef" />
</template>

<script setup lang="ts">
import { DocumentCopy, Setting } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { computed, reactive, ref } from 'vue'

import type { UploadFile, UploadUserFile } from 'element-plus'
import { ElMessage } from 'element-plus'

import { Button, DatePicker, Dialog, Select, SelectOption } from '@monorepo/ui'

import DataTransTaskVerifyModel from '@/api/sat-basic/DataTransTaskVerifyModel'

import MappingConfigDialog from './MappingConfigDialog.vue'

const TIME_OPTIONS = [
  '00:00:00',
  '01:00:00',
  '02:00:00',
  '03:00:00',
  '04:00:00',
  '05:00:00',
  '06:00:00',
  '07:00:00',
  '08:00:00',
  '09:00:00',
  '10:00:00',
  '11:00:00',
  '12:00:00',
  '13:00:00',
  '14:00:00',
  '15:00:00',
  '16:00:00',
  '17:00:00',
  '18:00:00',
  '19:00:00',
  '20:00:00',
  '21:00:00',
  '22:00:00',
  '23:00:00',
  '23:59:59',
]

const visible = ref(false)
const timeOptions = TIME_OPTIONS
const fileList = ref<UploadUserFile[]>([])
const selectedFile = ref<File | null>(null)
const mappingConfigDialogRef = ref<InstanceType<typeof MappingConfigDialog>>()

const processLoading = ref(false)

const processForm = reactive({
  startDate: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
  endDate: dayjs().format('YYYY-MM-DD'),
  startTime: '00:00:00',
  endTime: '23:59:59',
})

const processResult = reactive({
  status: '请上传文件并设置时间范围',
  summary: '',
  mismatch: '',
  notFound: '',
  extraDb: '',
})

const processStatusClass = computed(() => {
  const s = processResult.status
  if (s.includes('失败')) return 'is-error'
  if (s.includes('完成') || s.includes('成功')) return 'is-success'
  if (s.includes('正在')) return 'is-loading'
  return 'is-idle'
})

const handleFileChange = (file: UploadFile) => {
  const raw = file.raw as File | undefined
  if (!raw) return
  if (!beforeExcelUpload(raw)) {
    handleFileRemove()
    return
  }
  selectedFile.value = raw
  fileList.value = [file]
}

const handleFileRemove = () => {
  selectedFile.value = null
  fileList.value = []
}

const beforeExcelUpload = (file: File) => {
  const name = file.name.toLowerCase()
  const ok = name.endsWith('.xlsx') || name.endsWith('.xls')
  if (!ok) {
    ElMessage.warning('仅支持 .xlsx / .xls 文件')
  }
  return ok
}

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

const formatVerifyFromBackend = (info: {
  summary?: string
  excelTotal?: number
  dbTotal?: number
  satelliteStats?: Array<{
    satelliteName?: string
    excelCount?: number
    dbCount?: number
  }>
  notFoundRecords?: string[]
  extraDbRecords?: string[]
}) => {
  const mismatchLines =
    info.satelliteStats
      ?.filter((s) => (s.excelCount ?? 0) !== (s.dbCount ?? 0))
      .map(
        (s) =>
          `${s.satelliteName ?? '-'}: Excel=${s.excelCount ?? 0}, DB=${s.dbCount ?? 0}`
      ) ?? []

  processResult.status = '核对完成'
  processResult.summary =
    info.summary ||
    `Excel总数: ${info.excelTotal ?? 0}\n数据库总数: ${info.dbTotal ?? 0}`
  processResult.mismatch = mismatchLines.join('\n') || '无'
  processResult.notFound = (info.notFoundRecords ?? []).join('\n') || '无'
  processResult.extraDb = (info.extraDbRecords ?? []).join('\n') || '无'
}

const handleProcess = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请先上传Excel文件')
    return
  }
  if (!processForm.startDate || !processForm.endDate) {
    ElMessage.warning('请设置开始/结束日期')
    return
  }

  processLoading.value = true
  processResult.status = '正在核对数据...'
  try {
    const startTime = `${processForm.startDate} ${processForm.startTime}`
    const endTime = `${processForm.endDate} ${processForm.endTime}`
    const res = await DataTransTaskVerifyModel.verify({
      file: selectedFile.value,
      startTime,
      endTime,
    })
    if (!res?.status && res?.info == null) {
      throw new Error(res?.msg || '核对失败')
    }
    formatVerifyFromBackend(res.info || {})
    ElMessage.success('核对完成')
  } catch (e: any) {
    processResult.status = `核对失败: ${e?.message || e}`
    ElMessage.error(e?.message || '核对失败')
  } finally {
    processLoading.value = false
  }
}

const canCopyText = (text?: string) => {
  const value = text?.trim()
  return !!value && value !== '无'
}

const handleCopy = async (text: string, label: string) => {
  if (!canCopyText(text)) {
    ElMessage.warning(`${label}暂无内容可复制`)
    return
  }
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (!ok) throw new Error('execCommand copy failed')
    }
    ElMessage.success(`${label}已复制`)
  } catch {
    ElMessage.error(`${label}复制失败`)
  }
}

const resetState = () => {
  selectedFile.value = null
  fileList.value = []
  processResult.status = '请上传文件并设置时间范围'
  processResult.summary = ''
  processResult.mismatch = ''
  processResult.notFound = ''
  processResult.extraDb = ''
}

const handleClose = () => {
  visible.value = false
  resetState()
}

const open = () => {
  resetState()
  processForm.startDate = dayjs().subtract(2, 'day').format('YYYY-MM-DD')
  processForm.endDate = dayjs().format('YYYY-MM-DD')
  visible.value = true
}

const openMappingConfig = () => {
  mappingConfigDialogRef.value?.open()
}

defineExpose({ open })
</script>

<style scoped lang="scss">
.verify-dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.verify-dialog-header__title {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 24px;
}

.mapping-config-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &__icon {
    margin-right: 2px;
    font-size: 14px;
  }
}

.verify-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.config-card,
.status-bar {
  flex-shrink: 0;
}

.config-card {
  padding: 16px 18px;
  border-radius: 6px;
  border: 1px solid var(--border-lighter);
  background: var(--fill-dark);
}

.form-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 32px;

  & + & {
    margin-top: 14px;
  }

  &--upload {
    align-items: flex-start;

    .row-label {
      line-height: 20px;
      padding-top: 18px;
    }
  }

  &--actions {
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid var(--border-lighter);
  }
}

.row-label {
  flex: 0 0 72px;
  font-size: 13px;
  color: var(--text-secondary);
  text-align: right;
  line-height: 32px;

  &.required::before {
    content: '*';
    margin-right: 4px;
    color: var(--el-color-danger);
  }
}

.row-content {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.excel-upload {
  width: 100%;

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    height: auto;
    padding: 16px 12px;
    border-radius: 6px;
    border: 1px dashed var(--border-lighter);
    background: var(--fill-darker);
    transition:
      border-color 0.2s ease,
      background 0.2s ease;

    &:hover {
      border-color: var(--el-color-primary);
    }
  }

  &__inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  &__title {
    font-size: 13px;
    color: var(--text-regular);

    em {
      font-style: normal;
      color: var(--el-color-primary);
    }
  }

  &__tip {
    font-size: 12px;
    color: var(--text-secondary);
  }
}

.file-status {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid var(--border-lighter);
  background: var(--fill-darker);
}

.file-status__info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-status__name {
  font-size: 13px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-status__size {
  font-size: 12px;
  color: var(--text-secondary);
}

.range-row {
  flex-wrap: nowrap;
  gap: 10px;
}

.range-group {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
}

.range-date {
  width: 148px !important;
  flex: 0 0 148px;

  :deep(.el-input),
  :deep(.el-date-editor) {
    width: 148px !important;
  }
}

.range-time {
  width: 118px !important;
  flex: 0 0 118px;

  :deep(.el-select),
  :deep(.el-select__wrapper) {
    width: 118px !important;
  }
}

.range-sep {
  flex: 0 0 auto;
  padding: 0 4px;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 32px;
}

.action-row {
  justify-content: flex-end;
  gap: 16px;
}

.verify-dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.status-bar {
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.5;
  border: 1px solid transparent;

  &.is-idle {
    color: var(--text-secondary);
    background: var(--fill-darker);
    border-color: var(--border-lighter);
  }

  &.is-loading {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 12%, transparent);
    border-color: color-mix(in srgb, var(--el-color-primary) 35%, transparent);
  }

  &.is-success {
    color: var(--el-color-success);
    background: color-mix(in srgb, var(--el-color-success) 12%, transparent);
    border-color: color-mix(in srgb, var(--el-color-success) 35%, transparent);
  }

  &.is-error {
    color: var(--el-color-danger);
    background: color-mix(in srgb, var(--el-color-danger) 12%, transparent);
    border-color: color-mix(in srgb, var(--el-color-danger) 35%, transparent);
  }
}

.result-list {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 10px;
}

.result-card {
  min-width: 0;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 6px;
  border: 1px solid var(--border-lighter);
  background: var(--fill-dark);
  overflow: hidden;

  &__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
    padding: 10px 12px 0;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.02em;
    color: var(--text-primary);
  }

  &__title-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--el-color-primary);
    flex-shrink: 0;

    &.is-warn {
      background: var(--el-color-warning);
    }

    &.is-miss {
      background: var(--el-color-danger);
    }

    &.is-extra {
      background: var(--el-color-info);
    }
  }

  &__body {
    flex: 1;
    min-height: 0;
    margin: 0;
    padding: 8px 12px 12px;
    overflow: auto;
    font-size: 12px;
    line-height: 1.55;
    white-space: pre-wrap;
    word-break: break-word;
    color: var(--text-regular);
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    scrollbar-width: thin;
    scrollbar-color: var(--fill-darker) var(--fill-light);

    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
    }

    &::-webkit-scrollbar-track {
      background: var(--fill-light);
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(
        135deg,
        var(--fill-darker) 0%,
        var(--border-dark) 100%
      );
      border-radius: 4px;

      &:hover {
        background: linear-gradient(
          135deg,
          var(--border-dark) 0%,
          var(--text-secondary) 100%
        );
      }
    }
  }
}

@media (max-width: 900px) {
  .form-row {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }

  .row-label {
    text-align: left;
    line-height: 1.2;
  }

  .result-list {
    grid-template-columns: 1fr;
  }
}
</style>

<style lang="scss">
/* 全屏弹窗禁止外层滚动，高度由 flex 分配 */
.el-dialog.is-fullscreen:has(.data-trans-verify-dialog-body) {
  display: flex !important;
  flex-direction: column;
  overflow: hidden !important;
}

.el-dialog.is-fullscreen:has(.data-trans-verify-dialog-body)
  > .el-dialog__header {
  flex-shrink: 0;

  .el-dialog__headerbtn {
    top: 50%;
    transform: translateY(-50%);
  }
}

.el-dialog.is-fullscreen:has(.data-trans-verify-dialog-body)
  > .el-dialog__header
  .el-dialog__title,
.el-dialog.is-fullscreen:has(.data-trans-verify-dialog-body)
  > .el-dialog__header
  > :not(.el-dialog__headerbtn) {
  width: 100%;
}

.el-dialog.is-fullscreen:has(.data-trans-verify-dialog-body)
  > .el-dialog__footer {
  flex-shrink: 0;
}

.data-trans-verify-dialog-body {
  flex: 1 !important;
  min-height: 0 !important;
  height: auto !important;
  max-height: none !important;
  padding: 12px 20px 16px !important;
  background: var(--bg-page);
  overflow: hidden !important;
  display: flex !important;
  flex-direction: column !important;
}
</style>
