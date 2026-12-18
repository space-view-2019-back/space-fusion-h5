<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="80%"
    title="发票开具申请单"
    :close-on-click-modal="false"
    destroy-on-close
    append-to-body
    align-center
    modal-class="invoice-application-overlay"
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
          <span class="label">累计开具</span>
          <span class="value amount">
            {{ formatAmount(summary.accumulated) }} 元
          </span>
        </div>
        <div class="context-item">
          <span class="label">剩余可开具</span>
          <span class="value amount remain">
            {{ formatAmount(summary.remaining) }} 元
          </span>
        </div>
      </div>

      <div class="toolbar">
        <Button type="primary" @click="openForm()">新增开具发票申请</Button>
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
          <vxe-column field="invoiceAmount" title="开具金额（元）" width="140">
            <template #default="{ row }">
              {{ formatAmount(row.invoiceAmount) }}
            </template>
          </vxe-column>
          <vxe-column
            field="invoiceType"
            title="发票种类"
            min-width="150"
            show-overflow
          >
            <template #default="{ row }">
              {{ formatInvoiceType(row) }}
            </template>
          </vxe-column>
          <vxe-column field="taxRate" title="税率（%）" width="110">
            <template #default="{ row }">
              {{ formatAmount(row.taxRate) }}
            </template>
          </vxe-column>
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
    :title="formMode === 'create' ? '新增开具发票申请' : '编辑开具申请'"
    width="560"
    :close-on-click-modal="false"
    destroy-on-close
    append-to-body
  >
    <div class="form-body">
      <div class="form-hint" v-if="formMode === 'create'">
        剩余可开具
        <span class="hint-amount">{{ formatAmount(summary.remaining) }}</span>
        元
      </div>
      <Form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="left"
      >
        <div class="form-grid">
          <FormItem label="开具金额" prop="invoiceAmount">
            <InputNumber
              v-model="form.invoiceAmount"
              :min="0"
              :precision="2"
              placeholder="请输入本次开具金额"
              style="width: 100%"
            >
              <template #prefix>
                <span>￥</span>
              </template>
              <template #suffix>元</template>
            </InputNumber>
          </FormItem>
          <FormItem label="发票种类" prop="invoiceType">
            <SelectV2
              v-model="form.invoiceType"
              :options="invoiceTypeOptions"
              placeholder="请选择发票种类"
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
  deleteInvoiceApplicationApi,
  getInvoiceApplicationDetailApi,
  getInvoiceApplicationPageApi,
  InvoiceApplicationSaveDTOInvoiceTypeEnum,
  InvoiceApplicationVO,
  saveInvoiceApplicationApi,
} from '@bizOps/api/invoiceApplication'
import { useCustomDictStore } from '@bizOps/store/modules/customDict'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, reactive, ref, watch } from 'vue'

import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  InputNumber,
  Pagination,
  SelectV2,
} from '@monorepo/ui'

/** 自定义字典标签（与拨款请示一致，用于税率回填） */
const INVOICE_TYPE_DICT_LABEL = 'InvoiceType'

const INVOICE_TYPE_LABEL_MAP: Record<string, string> = {
  [InvoiceApplicationSaveDTOInvoiceTypeEnum.SERVICE]: '服务业',
  [InvoiceApplicationSaveDTOInvoiceTypeEnum.CONSTRUCTION]: '建筑业',
  [InvoiceApplicationSaveDTOInvoiceTypeEnum.VAT_SPECIAL]: '增值税专用发票',
  [InvoiceApplicationSaveDTOInvoiceTypeEnum.VAT_ORDINARY]: '增值税普通发票',
}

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
const tableData = ref<InvoiceApplicationVO[]>([])

const summary = reactive({
  accumulated: 0,
  remaining: 0,
})

const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const editingId = ref<string>()
const formRef = ref<FormInstance>()

const baseForm = {
  invoiceAmount: undefined as number | undefined,
  invoiceType: '' as string,
  taxRate: undefined as number | undefined,
}

const form = ref(cloneDeep(baseForm))

/** 发票种类：优先接口枚举；字典有同名 value 时可回填税率 */
const invoiceTypeOptions = computed(() => {
  const dictOptions = customDictStore.getDictOptions(INVOICE_TYPE_DICT_LABEL)
  return Object.entries(INVOICE_TYPE_LABEL_MAP).map(([value, label]) => {
    const matched = dictOptions.find(
      (item) => String(item.value) === String(value)
    )
    return {
      label: matched?.label || label,
      value,
      taxRate: matched?.taxRate,
    }
  })
})

const rules = reactive<FormRules>({
  invoiceAmount: [
    {
      required: true,
      message: '请输入开具金额',
      trigger: ['blur', 'change'],
    },
    {
      type: 'number',
      min: 0.01,
      message: '开具金额须大于 0',
      trigger: ['blur', 'change'],
    },
  ],
  invoiceType: [
    {
      required: true,
      message: '请选择发票种类',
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

const formatInvoiceType = (row: InvoiceApplicationVO) => {
  if (row.invoiceTypeDesc) return row.invoiceTypeDesc
  const value = row.invoiceType
  if (value === undefined || value === null || value === '') return '-'
  return (
    INVOICE_TYPE_LABEL_MAP[String(value)] ||
    customDictStore.getDictLabel(INVOICE_TYPE_DICT_LABEL, value) ||
    String(value)
  )
}

/** 节点金额为万元，开具金额为元 */
const nodeAmountInYuan = () => Number(props.context.taxNodeAmount ?? 0) * 10000

const updateSummaryFromRows = (rows: InvoiceApplicationVO[]) => {
  if (rows.length > 0) {
    const first = rows[0]
    summary.accumulated = Number(first.nodeInvoiceAmount ?? 0)
    summary.remaining = Math.max(0, nodeAmountInYuan() - summary.accumulated)
    return
  }
  summary.accumulated = 0
  summary.remaining = nodeAmountInYuan()
}

const fetchList = async () => {
  if (!props.context.contractNodeId) return
  loading.value = true
  try {
    const { status, info } = await getInvoiceApplicationPageApi({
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

const openForm = async (row?: InvoiceApplicationVO) => {
  resetForm()
  await ensureInvoiceTypeDict()
  if (row?.id) {
    formMode.value = 'edit'
    editingId.value = row.id
    formVisible.value = true
    try {
      const { status, info } = await getInvoiceApplicationDetailApi(row.id)
      if (status && info) {
        form.value = {
          invoiceAmount: info.invoiceAmount,
          invoiceType: info.invoiceType || '',
          taxRate: info.taxRate,
        }
        summary.accumulated = Number(info.nodeInvoiceAmount ?? 0)
        summary.remaining = Math.max(
          0,
          nodeAmountInYuan() - summary.accumulated
        )
      }
    } catch (error) {
      console.error('获取发票开具申请单详情失败:', error)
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
      invoiceAmount: form.value.invoiceAmount!,
      invoiceType: form.value
        .invoiceType as (typeof InvoiceApplicationSaveDTOInvoiceTypeEnum)[keyof typeof InvoiceApplicationSaveDTOInvoiceTypeEnum],
      taxRate: form.value.taxRate!,
    }
    const { status } = await saveInvoiceApplicationApi(payload)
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
    console.error('保存发票开具申请单失败:', error)
  } finally {
    saving.value = false
  }
}

const handleDelete = async (row: InvoiceApplicationVO) => {
  if (!row.id) return
  try {
    await ElMessageBox.confirm(
      `确定删除该开具申请（${formatAmount(row.invoiceAmount)} 元）吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      }
    )
    const { status } = await deleteInvoiceApplicationApi(row.id)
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
      summary.remaining = nodeAmountInYuan()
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
.invoice-application-overlay {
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
