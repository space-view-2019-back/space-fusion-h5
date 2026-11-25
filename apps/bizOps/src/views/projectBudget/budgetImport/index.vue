<template>
  <div class="budget-import-page">
    <section class="budget-import-page__upload panel">
      <div class="panel__title">上传项目预算完成分析表</div>
      <p class="panel__tip">
        只处理「预研项目 / 型号项目」两块，只导本年；部门费 / 归口费用整块跳过。
      </p>
      <Form
        :model="form"
        label-width="96px"
        label-position="left"
        class="upload-form"
      >
        <FormItem label="预算年度">
          <InputNumber
            v-model="form.budgetYear"
            :min="2000"
            :max="2100"
            :controls="true"
            placeholder="不传则取表内 C2 年度"
            style="width: 220px"
          />
        </FormItem>
        <FormItem label="导入模式">
          <SelectV2
            v-model="form.importMode"
            :options="importModeOptions"
            style="width: 280px"
          />
        </FormItem>
        <FormItem label="分析表文件">
          <UploadList
            v-model:file-list="fileList"
            tip="支持 .xlsx / .xls"
            :types="['.xlsx', '.xls']"
            :limit="1"
            :single="true"
          />
        </FormItem>
      </Form>
      <div class="panel__actions">
        <Button :loading="previewLoading" @click="handlePreview">
          预览匹配
        </Button>
        <Button
          type="primary"
          :loading="importLoading"
          :disabled="!preview?.canImport"
          @click="handleImport"
        >
          确认导入
        </Button>
      </div>
    </section>

    <section v-if="preview" class="budget-import-page__preview panel">
      <div class="panel__title">预览结果</div>

      <div class="stat-grid">
        <div class="stat-item">
          <span class="stat-item__label">年度</span>
          <span class="stat-item__value">{{ preview.budgetYear || '-' }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-item__label">部门</span>
          <span class="stat-item__value">{{ preview.deptName || '-' }}</span>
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
          <span class="stat-item__value">{{ preview.projectCount ?? 0 }}</span>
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
    </section>

    <section class="budget-import-page__history panel">
      <div class="panel__header">
        <div class="panel__title">导入历史</div>
        <div class="panel__header-right">
          <InputNumber
            v-model="batchYear"
            :min="2000"
            :max="2100"
            :controls="false"
            placeholder="按年度筛选"
            style="width: 120px"
          />
          <Button @click="loadBatches">刷新</Button>
        </div>
      </div>
      <vxe-table
        :data="batchList"
        :loading="batchLoading"
        border="inner"
        stripe
        height="320"
        align="center"
      >
        <vxe-column type="seq" width="60" title="序号" />
        <vxe-column field="budgetYear" title="年度" width="90" />
        <vxe-column field="versionNo" title="版本" width="80" />
        <vxe-column field="fileName" title="文件名" min-width="180" />
        <vxe-column field="deptName" title="部门" min-width="120" />
        <vxe-column field="importModeName" title="模式" width="120" />
        <vxe-column field="statusName" title="状态" width="100">
          <template #default="{ row }">
            <Tag :type="statusTagType(row.status)" effect="plain">
              {{ row.statusName || '-' }}
            </Tag>
          </template>
        </vxe-column>
        <vxe-column field="matchedRows" title="写入行" width="90" />
        <vxe-column field="skippedRows" title="跳过" width="80" />
        <vxe-column field="projectCount" title="项目数" width="90" />
        <vxe-column field="createdAt" title="导入时间" min-width="160" />
      </vxe-table>
      <div class="pagination-row">
        <Pagination
          v-model:current-page="batchPage.current"
          v-model:page-size="batchPage.size"
          :total="batchPage.total"
          :page-sizes="[10, 20, 50]"
          @change="loadBatches"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  BudgetImportBatchVO,
  BudgetImportModeEnum,
  BudgetImportPreviewVO,
  BudgetImportStatusEnum,
  getBudgetImportBatchesApi,
  importBudgetImportApi,
  previewBudgetImportApi,
} from '@bizOps/api/budget-import'

import { onMounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox, type UploadUserFile } from 'element-plus'

import {
  Button,
  Form,
  FormItem,
  InputNumber,
  Pagination,
  SelectV2,
  Tag,
  UploadList,
} from '@monorepo/ui'

const form = reactive({
  budgetYear: new Date().getFullYear() as number | undefined,
  importMode: BudgetImportModeEnum.FULL,
})

const importModeOptions = [
  { label: '整单覆盖', value: BudgetImportModeEnum.FULL },
  { label: '仅覆盖 Excel 中出现的科目', value: BudgetImportModeEnum.PARTIAL },
]

const fileList = ref<UploadUserFile[]>([])
const previewLoading = ref(false)
const importLoading = ref(false)
const preview = ref<BudgetImportPreviewVO | null>(null)

const batchYear = ref<number | undefined>(new Date().getFullYear())
const batchLoading = ref(false)
const batchList = ref<BudgetImportBatchVO[]>([])
const batchPage = reactive({
  current: 1,
  size: 10,
  total: 0,
})

const formatMoney = (val?: number) => {
  if (val == null || Number.isNaN(Number(val))) return '-'
  return Number(val).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

const statusTagType = (status?: number) => {
  if (status === BudgetImportStatusEnum.SUCCESS) return 'success'
  if (status === BudgetImportStatusEnum.PARTIAL) return 'warning'
  if (status === BudgetImportStatusEnum.FAILED) return 'danger'
  return 'info'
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
    } else if (info.status === BudgetImportStatusEnum.PARTIAL) {
      const projects = (info.unmatchedProjects || []).join('、')
      await ElMessageBox.alert(
        `${info.message || '部分成功'}${
          projects
            ? `\n\n未匹配项目：${projects}\n请先去项目页新建后再重新导入同一文件。`
            : ''
        }`,
        '部分成功',
        { type: 'warning', confirmButtonText: '知道了' }
      )
    } else {
      ElMessage.error(info.message || '导入失败')
    }
    await loadBatches()
  } catch (error) {
    console.error('执行导入失败:', error)
  } finally {
    importLoading.value = false
  }
}

const loadBatches = async () => {
  batchLoading.value = true
  try {
    const { status, info } = await getBudgetImportBatchesApi({
      current: batchPage.current,
      size: batchPage.size,
      budgetYear: batchYear.value,
    })
    if (status) {
      batchList.value = info?.records || []
      batchPage.total = info?.total || 0
    }
  } catch (error) {
    console.error('获取导入历史失败:', error)
  } finally {
    batchLoading.value = false
  }
}

onMounted(() => {
  loadBatches()
})
</script>

<style lang="scss" scoped>
.budget-import-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  min-height: 0;
  overflow: auto;
}

.panel {
  padding: 16px;
  border-radius: 8px;
  background: var(--fill-dark);
}

.panel__title {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.panel__tip {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--text-secondary);
}

.panel__actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.panel__header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.upload-form {
  max-width: 720px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--fill-base);
}

.stat-item__label {
  font-size: 12px;
  color: var(--text-secondary);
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
  background: color-mix(in oklab, var(--el-color-warning) 10%, transparent);

  &.is-error {
    background: color-mix(in oklab, var(--el-color-danger) 10%, transparent);
  }
}

.warn-block__title {
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: 600;
}

.warn-block__list,
.warn-block__ul {
  margin: 0;
  padding: 0;
  font-size: 13px;
  color: var(--text-regular);
  line-height: 1.6;
}

.warn-block__ul {
  padding-left: 18px;
}

.pagination-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.mb-3 {
  margin-bottom: 12px;
}
</style>
