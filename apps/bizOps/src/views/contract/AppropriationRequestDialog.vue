<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="80%"
    title="合同经费拨款请示"
    :close-on-click-modal="false"
    destroy-on-close
    append-to-body
    align-center
    modal-class="appropriation-request-overlay"
  >
    <div class="receipt-dialog">
      <div class="context-bar">
        <div class="context-item">
          <span class="label">合同</span>
          <span class="value" :title="context.contractName">
            {{ context.contractName || '-' }}
          </span>
        </div>
        <div class="context-item">
          <span class="label">节点</span>
          <span class="value" :title="context.nodeName">
            {{ context.nodeName || '-' }}
          </span>
        </div>
        <div class="context-item">
          <span class="label">节点金额</span>
          <span class="value amount">
            {{ formatAmount(context.taxNodeAmount) }} 万
          </span>
        </div>
        <div class="context-item">
          <span class="label">累计拨款</span>
          <span class="value amount">
            {{ formatAmount(summary.accumulated) }} 万
          </span>
        </div>
        <div class="context-item">
          <span class="label">剩余可拨款</span>
          <span class="value amount remain">
            {{ formatAmount(summary.remaining) }} 万
          </span>
        </div>
      </div>

      <div class="toolbar">
        <Button type="primary" @click="openForm()">新增拨款请示</Button>
      </div>

      <div class="table-wrap">
        <vxe-table
          :data="tableData"
          :loading="loading"
          border
          stripe
          align="center"
          show-overflow
          height="100%"
          row-id="id"
        >
          <vxe-column type="seq" title="序号" width="60" />
          <vxe-column
            field="appropriationAmount"
            title="拨款金额（万）"
            width="130"
          >
            <template #default="{ row }">
              {{ formatAmount(row.appropriationAmount) }}
            </template>
          </vxe-column>
          <vxe-column
            field="invoiceType"
            title="发票类型"
            min-width="140"
            show-overflow
          >
            <template #default="{ row }">
              {{ formatInvoiceType(row.invoiceType) }}
            </template>
          </vxe-column>
          <vxe-column field="taxRate" title="税率（%）" width="110">
            <template #default="{ row }">
              {{ formatAmount(row.taxRate) }}
            </template>
          </vxe-column>
          <vxe-column
            field="appropriationDescription"
            title="拨款描述"
            min-width="180"
            show-overflow
          />
          <vxe-column field="createdAt" title="创建时间" width="170" />
          <vxe-column title="操作" width="130" fixed="right">
            <template #default="{ row }">
              <Button type="primary" link @click="openForm(row)">编辑</Button>
              <Button type="danger" link @click="handleDelete(row)">
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>

      <div class="pagination-container">
        <Pagination
          v-model:current-page="current"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30]"
          @change="fetchList"
        />
      </div>
    </div>

    <template #footer>
      <Button @click="dialogVisible = false">关闭</Button>
    </template>
  </Dialog>

  <Dialog
    v-model:visible="formVisible"
    :title="formMode === 'create' ? '新增拨款请示' : '编辑拨款请示'"
    width="560"
    :close-on-click-modal="false"
    destroy-on-close
    append-to-body
  >
    <div class="form-body">
      <div class="form-hint" v-if="formMode === 'create'">
        剩余可拨款
        <span class="hint-amount">{{ formatAmount(summary.remaining) }}</span>
        万
      </div>
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="left"
      >
        <div class="form-grid">
          <FormItem label="拨款金额" prop="appropriationAmount">
            <InputNumber
              v-model="form.appropriationAmount"
              :min="0"
              :precision="6"
              placeholder="请输入本次拨款金额"
              style="width: 100%"
            >
              <template #prefix>
                <span>￥</span>
              </template>
              <template #suffix>万</template>
            </InputNumber>
          </FormItem>
          <FormItem label="发票类型" prop="invoiceType">
            <SelectV2
              v-model="form.invoiceType"
              :options="invoiceTypeOptions"
              placeholder="请选择发票类型"
              clearable
              filterable
              style="width: 100%"
              @change="handleInvoiceTypeChange"
            />
          </FormItem>
          <FormItem label="税率" prop="taxRate">
            <InputNumber
              v-model="form.taxRate"
              :min="0"
              :max="100"
              :precision="2"
              placeholder="请输入税率"
              style="width: 100%"
            >
              <template #suffix>%</template>
            </InputNumber>
          </FormItem>
          <FormItem
            label="拨款描述"
            prop="appropriationDescription"
            class="form-grid__full"
          >
            <Input
              v-model="form.appropriationDescription"
              type="textarea"
              :rows="3"
              placeholder="选填，最多1000字"
              maxlength="1000"
              show-word-limit
            />
          </FormItem>
        </div>
      </Form>
    </div>
    <template #footer>
      <Button @click="formVisible = false">取消</Button>
      <Button type="primary" :loading="saving" @click="handleSave">确定</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  AppropriationRequestVO,
  deleteAppropriationRequestApi,
  getAppropriationRequestDetailApi,
  getAppropriationRequestPageApi,
  saveAppropriationRequestApi,
} from '@bizOps/api/appropriationRequest'
import { useCustomDictStore } from '@bizOps/store/modules/customDict'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, reactive, ref, watch } from 'vue'

import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  Pagination,
  SelectV2,
} from '@monorepo/ui'

/** 自定义字典标签（与项目管理异步下拉一致） */
const INVOICE_TYPE_DICT_LABEL = 'InvoiceType'

interface ContextInfo {
  contractId: string
  contractNodeId: string
  contractName: string
  nodeName: string
  taxNodeAmount?: number
}

interface Props {
  modelValue: boolean
  context: ContextInfo
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const customDictStore = useCustomDictStore()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const loading = ref(false)
const saving = ref(false)
const current = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableData = ref<AppropriationRequestVO[]>([])

const summary = reactive({
  accumulated: 0,
  remaining: 0,
})

const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const editingId = ref<string>()
const formRef = ref<FormInstance>()

const baseForm = {
  appropriationAmount: undefined as number | undefined,
  invoiceType: '' as string | number,
  taxRate: undefined as number | undefined,
  appropriationDescription: '',
}

const form = ref(cloneDeep(baseForm))

/**
 * 发票类型下拉：异步字典 InvoiceType
 * 保留原始 value / taxRate，便于提交与税率回填
 */
const invoiceTypeOptions = computed(() =>
  customDictStore.getDictOptions(INVOICE_TYPE_DICT_LABEL).map((item) => ({
    label: item.label,
    value: item.value,
    taxRate: item.taxRate,
  }))
)

const rules = reactive<FormRules>({
  appropriationAmount: [
    {
      required: true,
      message: '请输入拨款金额',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0.000001,
      message: '拨款金额须大于 0',
      trigger: ['blur', 'change'],
    },
  ],
  invoiceType: [
    {
      required: true,
      message: '请选择发票类型',
      trigger: ['blur', 'change'],
    },
  ],
  taxRate: [
    {
      required: true,
      message: '请输入税率',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0,
      message: '税率不能小于 0',
      trigger: ['blur', 'change'],
    },
  ],
})

const formatAmount = (value?: number | null) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) {
    return '0'
  }
  return Number(value).toLocaleString('zh-CN', {
    maximumFractionDigits: 6,
  })
}

const formatInvoiceType = (value?: string | number | null) => {
  if (value === undefined || value === null || value === '') return '-'
  return (
    customDictStore.getDictLabel(INVOICE_TYPE_DICT_LABEL, value) ||
    String(value)
  )
}

const updateSummaryFromRows = (rows: AppropriationRequestVO[]) => {
  if (rows.length > 0) {
    const first = rows[0]
    summary.accumulated = Number(first.nodeAccumulatedAmount ?? 0)
    summary.remaining = Number(first.nodeRemainingAmount ?? 0)
    return
  }
  const tax = Number(props.context.taxNodeAmount ?? 0)
  summary.accumulated = 0
  summary.remaining = tax
}

const fetchList = async () => {
  if (!props.context.contractNodeId) return
  loading.value = true
  try {
    const { status, info } = await getAppropriationRequestPageApi({
      current: String(current.value),
      size: String(pageSize.value),
      contractId: props.context.contractId,
      contractNodeId: props.context.contractNodeId,
    })
    if (status) {
      tableData.value = info?.records || []
      total.value = Number(info?.total || 0)
      updateSummaryFromRows(tableData.value)
    }
  } finally {
    loading.value = false
  }
}

const ensureInvoiceTypeDict = async () => {
  await customDictStore.loadCustomDictList([INVOICE_TYPE_DICT_LABEL])
}

const handleInvoiceTypeChange = (value: string | number | boolean | object) => {
  const matched = invoiceTypeOptions.value.find(
    (item) => String(item.value) === String(value ?? '')
  )
  if (
    matched &&
    matched.taxRate !== undefined &&
    matched.taxRate !== null &&
    matched.taxRate !== ''
  ) {
    const rate = Number(matched.taxRate)
    if (!Number.isNaN(rate)) {
      form.value.taxRate = rate
    }
  }
}

const resetForm = () => {
  form.value = cloneDeep(baseForm)
  editingId.value = undefined
}

const openForm = async (row?: AppropriationRequestVO) => {
  resetForm()
  await ensureInvoiceTypeDict()
  if (row?.id) {
    formMode.value = 'edit'
    editingId.value = row.id
    formVisible.value = true
    try {
      const { status, info } = await getAppropriationRequestDetailApi(row.id)
      if (status && info) {
        const matchedInvoice = invoiceTypeOptions.value.find(
          (item) => String(item.value) === String(info.invoiceType ?? '')
        )
        form.value = {
          appropriationAmount: info.appropriationAmount,
          invoiceType: matchedInvoice?.value ?? info.invoiceType ?? '',
          taxRate: info.taxRate,
          appropriationDescription: info.appropriationDescription || '',
        }
        summary.accumulated = Number(info.nodeAccumulatedAmount ?? 0)
        summary.remaining = Number(info.nodeRemainingAmount ?? 0)
      }
    } catch (error) {
      console.error('获取合同经费拨款请示详情失败:', error)
    }
  } else {
    formMode.value = 'create'
    formVisible.value = true
  }
  nextTick(() => formRef.value?.clearValidate())
}

const handleSave = async () => {
  if (!formRef.value) return
  try {
    const valid = await formRef.value.validate()
    if (!valid) return

    saving.value = true
    const payload = {
      ...(editingId.value ? { id: editingId.value } : {}),
      contractId: props.context.contractId,
      contractNodeId: props.context.contractNodeId,
      appropriationAmount: form.value.appropriationAmount!,
      invoiceType: String(form.value.invoiceType ?? ''),
      taxRate: form.value.taxRate!,
      appropriationDescription:
        form.value.appropriationDescription?.trim() || undefined,
    }
    const { status } = await saveAppropriationRequestApi(payload)
    if (status) {
      ElMessage.success(formMode.value === 'create' ? '新增成功' : '修改成功')
      formVisible.value = false
      if (formMode.value === 'create') {
        current.value = 1
      }
      await fetchList()
      emit('success')
    }
  } catch (error) {
    console.error('保存合同经费拨款请示失败:', error)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (row: AppropriationRequestVO) => {
  if (!row.id) return
  try {
    await ElMessageBox.confirm(
      `确定删除该拨款请示（${formatAmount(row.appropriationAmount)} 万）吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      }
    )
    const { status } = await deleteAppropriationRequestApi(row.id)
    if (status) {
      ElMessage.success('删除成功')
      if (tableData.value.length === 1 && current.value > 1) {
        current.value -= 1
      }
      await fetchList()
      emit('success')
    }
  } catch (error) {
    // 取消不处理
  }
}

watch(
  () => props.modelValue,
  async (visible) => {
    if (visible) {
      current.value = 1
      pageSize.value = 10
      summary.accumulated = 0
      summary.remaining = Number(props.context.taxNodeAmount ?? 0)
      await ensureInvoiceTypeDict()
      fetchList()
    }
  }
)
</script>

<style scoped lang="scss">
@use '../../styles/formGrid.scss';

@use '../../styles/formLabelAlign.scss';

.receipt-dialog {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  min-height: 0;
}

.context-bar {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  background: var(--fill-light);
  border: 1px solid var(--border-lighter);
  flex-shrink: 0;
}

.context-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.label {
  font-size: 12px;
  color: var(--text-regular);
  line-height: 1.2;
}

.value {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.amount {
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.remain {
  color: var(--el-color-primary);
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}

.table-wrap {
  flex: 1;
  min-height: 0;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 2px;
  flex-shrink: 0;
}

.form-body {
  padding: 8px 8px 0;
}

.form-hint {
  margin: 0 0 16px;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--primary-color-9);
  color: var(--text-regular);
  font-size: 13px;
}

.hint-amount {
  margin: 0 4px;
  color: var(--el-color-primary);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>

<!-- append-to-body 后 scoped :deep 无法稳定命中弹层，用 modal-class 强制居中 -->
<style lang="scss">
.appropriation-request-overlay {
  .el-overlay-dialog {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  .el-dialog {
    width: 80%;
    height: 80%;
    margin: auto !important;
    display: flex;
    flex-direction: column;
  }

  .el-dialog__body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .el-dialog__footer {
    flex-shrink: 0;
  }
}
</style>
