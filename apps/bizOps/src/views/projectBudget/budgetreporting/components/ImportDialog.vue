<template>
  <Dialog
    v-model:visible="visible"
    width="1720"
    title="导入项目预算完成分析表"
    :close-on-click-modal="false"
    destroy-on-close
    @close="handleClose"
  >
    <div class="import-body">
      <div class="import-body__left">
        <p class="tip-text">
          只处理「预研项目 / 型号项目」两块，只导本年；部门费 /
          归口费用整块跳过。
        </p>

        <Form
          :model="form"
          label-width="96px"
          label-position="left"
          class="upload-form"
        >
          <div class="form-grid">
            <FormItem label="预算年度">
              <InputNumber
                v-model="form.budgetYear"
                :min="2000"
                :max="2100"
                :controls="true"
                placeholder="不传则取表内 C2 年度"
                style="width: 100%"
              />
            </FormItem>
            <FormItem label="导入模式">
              <SelectV2
                v-model="form.importMode"
                :options="importModeOptions"
                style="width: 100%"
              />
            </FormItem>
            <FormItem label="分析表文件" class="form-grid__full">
              <UploadList
                v-model:file-list="fileList"
                tip="支持 .xlsx / .xls"
                :types="['.xlsx', '.xls']"
                :limit="1"
                :single="true"
              />
            </FormItem>
          </div>
        </Form>
      </div>

      <div class="import-body__right">
        <div class="preview-panel__title">预览结果</div>

        <template v-if="preview">
          <el-alert
            v-if="preview.duplicateFile && preview.duplicateMessage"
            :title="preview.duplicateMessage"
            type="info"
            show-icon
            :closable="false"
            class="mb-3"
          />

          <div class="stat-grid">
            <div class="stat-item">
              <span class="stat-item__label">年度</span>
              <span class="stat-item__value">
                {{ preview.budgetYear || '-' }}
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-item__label">部门</span>
              <span class="stat-item__value">
                {{ preview.deptName || '-' }}
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-item__label">总行 / 可写 / 跳过</span>
              <span class="stat-item__value">
                {{ preview.totalRows ?? 0 }} / {{ preview.matchedRows ?? 0 }} /
                {{ preview.skippedRows ?? 0 }}
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-item__label">项目数</span>
              <span class="stat-item__value">
                {{ preview.projectCount ?? 0 }}
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-item__label">预算 / 完成合计</span>
              <span class="stat-item__value">
                {{ formatMoney(preview.totalAmount) }} /
                {{ formatMoney(preview.totalExecAmount) }}
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-item__label">新增 / 变更 / 删除</span>
              <span class="stat-item__value">
                {{ preview.newRows ?? 0 }} / {{ preview.updateRows ?? 0 }} /
                {{ preview.deleteRows ?? 0 }}
              </span>
            </div>
          </div>

          <div v-if="preview.unmatchedProjects?.length" class="warn-block">
            <div class="warn-block__title">未匹配项目（需先新建项目）</div>
            <div class="warn-block__list">
              {{ preview.unmatchedProjects.join('、') }}
            </div>
          </div>
          <div v-if="preview.unmatchedSubjects?.length" class="warn-block">
            <div class="warn-block__title">未匹配科目（已忽略）</div>
            <div class="warn-block__list">
              {{ preview.unmatchedSubjects.join('、') }}
            </div>
          </div>
          <div v-if="preview.warnings?.length" class="warn-block">
            <div class="warn-block__title">警告</div>
            <ul class="warn-block__ul">
              <li v-for="(w, i) in preview.warnings" :key="i">{{ w }}</li>
            </ul>
          </div>
          <div v-if="preview.errors?.length" class="warn-block is-error">
            <div class="warn-block__title">错误</div>
            <ul class="warn-block__ul">
              <li v-for="(e, i) in preview.errors" :key="i">{{ e }}</li>
            </ul>
          </div>
        </template>

        <div v-else class="preview-empty">预览匹配后在此展示结果</div>
      </div>
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button :loading="previewLoading" @click="handlePreview">预览匹配</Button>
      <Button
        type="primary"
        :loading="importLoading"
        :disabled="!preview?.canImport"
        @click="handleImport"
      >
        确认导入
      </Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  BudgetImportModeEnum,
  BudgetImportPreviewVO,
  BudgetImportStatusEnum,
  importBudgetImportApi,
  previewBudgetImportApi,
} from '@bizOps/api/budget-import'

import { reactive, ref } from 'vue'

import { ElMessage, type UploadUserFile } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  InputNumber,
  SelectV2,
  UploadList,
} from '@monorepo/ui'

const emit = defineEmits<{
  (e: 'success'): void
}>()

const visible = ref(false)
const previewLoading = ref(false)
const importLoading = ref(false)
const fileList = ref<UploadUserFile[]>([])
const preview = ref<BudgetImportPreviewVO | null>(null)

const form = reactive({
  budgetYear: new Date().getFullYear() as number | undefined,
  importMode: BudgetImportModeEnum.FULL,
})

const importModeOptions = [
  { label: '整单覆盖', value: BudgetImportModeEnum.FULL },
  { label: '仅覆盖 Excel 中出现的科目', value: BudgetImportModeEnum.PARTIAL },
]

const formatMoney = (val?: number) => {
  if (val == null || Number.isNaN(Number(val))) return '-'
  return Number(val).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

const resetState = () => {
  fileList.value = []
  preview.value = null
  form.budgetYear = new Date().getFullYear()
  form.importMode = BudgetImportModeEnum.FULL
}

const open = () => {
  resetState()
  visible.value = true
}

const handleClose = () => {
  visible.value = false
  resetState()
}

const getRawFile = () => {
  const file = fileList.value[0]?.raw
  if (!file) {
    ElMessage.warning('请上传预算完成分析表')
    return null
  }
  return file
}

const handlePreview = async () => {
  const file = getRawFile()
  if (!file) return

  previewLoading.value = true
  try {
    const { status, info } = await previewBudgetImportApi(file, {
      budgetYear: form.budgetYear,
      importMode: form.importMode,
    })
    if (status) {
      preview.value = info || null
      if (info?.message) {
        ElMessage[info.canImport ? 'success' : 'warning'](info.message)
      }
    }
  } catch (error) {
    console.error('导入预览失败:', error)
  } finally {
    previewLoading.value = false
  }
}

const handleImport = async () => {
  const file = getRawFile()
  if (!file) return
  if (!preview.value?.canImport) {
    ElMessage.warning('当前预览结果不可导入，请先处理未匹配项')
    return
  }

  importLoading.value = true
  try {
    const { status, info } = await importBudgetImportApi(file, {
      budgetYear: form.budgetYear,
      importMode: form.importMode,
    })
    if (!status || !info) return

    if (info.status === BudgetImportStatusEnum.SUCCESS) {
      ElMessage.success(info.message || '导入成功')
      handleClose()
      emit('success')
    } else if (info.status === BudgetImportStatusEnum.PARTIAL) {
      ElMessage.warning(info.message || '部分成功')
      emit('success')
    } else {
      ElMessage.error(info.message || '导入失败')
    }
  } catch (error) {
    console.error('执行导入失败:', error)
  } finally {
    importLoading.value = false
  }
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
@use '../../../../styles/formGrid.scss';

@use '../../../../styles/formLabelAlign.scss';

.import-body {
  display: flex;
  gap: 16px;
  max-height: min(80vh, 1280px);
  min-height: 720px;
  overflow: hidden;
  padding: 4px 4px 8px;
}

.import-body__left,
.import-body__right {
  flex: 1;
  min-width: 0;
  overflow: auto;
}

.import-body__right {
  padding-left: 16px;
  border-left: 1px solid var(--border-dark);
}

.tip-text {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-regular);
}

.upload-form {
  width: 100%;
}

.preview-panel__title {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.preview-empty {
  padding: 24px 12px;
  font-size: 13px;
  color: var(--text-regular);
  text-align: center;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--fill-dark);
}

.stat-item__label {
  font-size: 12px;
  color: var(--text-regular);
}

.stat-item__value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.warn-block {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 6px;
  background: color-mix(in oklab, var(--warning-color) 12%, transparent);
  color: var(--text-primary);

  &.is-error {
    background: color-mix(in oklab, var(--error-color) 12%, transparent);
  }
}

.warn-block__title {
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--warning-color);

  .is-error & {
    color: var(--error-color);
  }
}

.warn-block__list,
.warn-block__ul {
  margin: 0;
  padding: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-regular);
}

.warn-block__ul {
  padding-left: 18px;
}

.mb-3 {
  margin-bottom: 12px;
}
</style>
