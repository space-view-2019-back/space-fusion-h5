<template>
  <Dialog
    v-model:visible="visibleModel"
    :title="dialogTitle"
    width="1300px"
    class="contract-detail-dialog"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div v-loading="loading" class="detail">
      <template v-if="detail">
        <div class="detail__layout">
          <!-- 左侧：合同基本信息 -->
          <aside class="detail__left">
            <div class="hero">
              <div class="hero__title">
                {{ displayText(detail.contractName) }}
              </div>
              <div class="hero__sub">
                <span class="mono">
                  {{ displayText(detail.contractNumber) }}
                </span>
                <Tag :type="natureType" effect="plain" size="small">
                  {{ natureName }}
                </Tag>
              </div>
            </div>

            <div class="amount-focus">
              <div class="amount-focus__main">
                <span class="amount-focus__label">总金额(含税)</span>
                <div class="amount-focus__value">
                  <b>￥{{ formatAmount(totalAmount) }}</b>
                  <em>万</em>
                </div>
              </div>
              <div class="amount-focus__side">
                <div>
                  <span>未税</span>
                  <b>￥{{ formatAmount(excludingTaxAmount) }}万</b>
                </div>
                <div>
                  <span>税率</span>
                  <b>{{ taxRatesText }}</b>
                </div>
                <div>
                  <span>累计收/付</span>
                  <b>
                    {{ formatAmount(detail.taxValidNodeAmount) }}万
                    <i>({{ formatRatio(detail.accumulatedRatio) }})</i>
                  </b>
                </div>
              </div>
            </div>

            <dl class="kv-list">
              <div class="kv">
                <dt>对方单位</dt>
                <dd>{{ displayText(detail.counterpartyUnit) }}</dd>
              </div>
              <div class="kv">
                <dt>所属项目</dt>
                <dd>{{ projectNamesText }}</dd>
              </div>
              <div class="kv">
                <dt>采购方式</dt>
                <dd>{{ displayText(detail.procurementMethod) }}</dd>
              </div>
              <div class="kv">
                <dt>签约日期</dt>
                <dd>{{ displayText(detail.signingDate) }}</dd>
              </div>
              <div class="kv">
                <dt>合同经办人</dt>
                <dd>{{ handlerName }}</dd>
              </div>
              <div class="kv">
                <dt>读取计划</dt>
                <dd>{{ detail.systemNode ? '是' : '否' }}</dd>
              </div>
            </dl>
          </aside>

          <!-- 右侧：标的列表 -->
          <section class="detail__right">
            <div class="panel-head">
              <h3>合同标的</h3>
              <span v-if="subjectList.length">{{ subjectList.length }} 项</span>
            </div>

            <div class="subject-scroll">
              <div v-if="!subjectList.length" class="empty">
                暂无合同标的信息
              </div>

              <div v-else class="subject-list">
                <article
                  v-for="(subject, index) in subjectList"
                  :key="subject.id || index"
                  class="subject"
                >
                  <header class="subject__head">
                    <div class="subject__name">
                      <span class="subject__no">{{ index + 1 }}</span>
                      <div>
                        <b>{{ subject.subjectContent || '未命名标的' }}</b>
                        <div class="subject__tags">
                          <span class="meta-tag meta-tag--qty">
                            数量
                            <em>{{ displayText(subject.quantity) }}</em>
                          </span>
                          <span class="meta-tag meta-tag--rate">
                            税率
                            <em>{{ subject.taxRate ?? 0 }}%</em>
                          </span>
                          <span
                            v-if="subject.projectName || subject.projectId"
                            class="meta-tag meta-tag--project"
                          >
                            项目
                            <em>
                              {{ subject.projectName || subject.projectId }}
                            </em>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div class="subject__price">
                      <span>含税单价</span>
                      <b>
                        ￥{{ formatAmount(subject.taxAmount) }}
                        <em>万</em>
                      </b>
                    </div>
                  </header>

                  <div class="subject__nodes">
                    <div class="subject__nodes-bar">
                      <span>
                        {{
                          detail.contractNature ===
                          ContractNatureEnum.RECEIVABLE
                            ? '收款节点'
                            : '付款节点'
                        }}
                      </span>
                      <span class="sum">
                        合计 ￥{{
                          formatAmount(getSubjectNodeTaxAmountSum(subject))
                        }}万
                      </span>
                    </div>

                    <div
                      v-if="
                        subject.subjectNodeList &&
                        subject.subjectNodeList.length > 0
                      "
                      class="nodes-table"
                    >
                      <vxe-table
                        :data="subject.subjectNodeList"
                        border="none"
                        :column-config="{ resizable: true }"
                        :row-config="{ isHover: true }"
                        align="left"
                        header-align="left"
                        size="mini"
                        max-height="220"
                      >
                        <vxe-column type="seq" width="50" title="#" />
                        <vxe-column
                          field="nodeName"
                          title="节点名称"
                          min-width="150"
                        >
                          <template #default="{ row: node }">
                            {{ node.nodeName || '—' }}
                            <span
                              v-if="node.nodeStatus === 'INCOMPLETE'"
                              class="overdue"
                            >
                              逾期
                            </span>
                          </template>
                        </vxe-column>
                        <vxe-column
                          field="plannedDate"
                          title="计划时间"
                          width="110"
                        >
                          <template #default="{ row: node }">
                            {{ node.plannedDate || '—' }}
                          </template>
                        </vxe-column>
                        <vxe-column
                          field="taxNodeAmount"
                          title="含税金额(万)"
                          width="110"
                        >
                          <template #default="{ row: node }">
                            <span class="amount">
                              {{ formatAmount(node.taxNodeAmount) }}
                            </span>
                          </template>
                        </vxe-column>
                        <vxe-column
                          field="actualCompletionDate"
                          title="实际完成"
                          width="110"
                        >
                          <template #default="{ row: node }">
                            {{ node.actualCompletionDate || '—' }}
                          </template>
                        </vxe-column>
                        <vxe-column
                          field="confirmUserId"
                          :title="nodeConfirmUserLabel"
                          width="100"
                        >
                          <template #default="{ row: node }">
                            {{ getUserName(node.confirmUserId) }}
                          </template>
                        </vxe-column>
                        <vxe-column title="收支" min-width="140">
                          <template #default="{ row: node }">
                            <template
                              v-if="
                                node.paymentInfos && node.paymentInfos.length
                              "
                            >
                              <div
                                v-for="(item, idx) in node.paymentInfos"
                                :key="idx"
                                class="pay"
                              >
                                <span>{{ item.date }}</span>
                                <b>{{ item.amount }}</b>
                              </div>
                            </template>
                            <span v-else class="muted">—</span>
                          </template>
                        </vxe-column>
                      </vxe-table>
                    </div>
                    <div v-else class="empty empty--sm">暂无节点</div>
                  </div>
                </article>
              </div>
            </div>
          </section>
        </div>
      </template>

      <div v-else-if="!loading" class="empty">暂无合同详情</div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  ContractDetail,
  ContractListItem,
  ContractNatureEnum,
  ContractSubject,
  getContractDetailApi,
} from '@bizOps/api/contract'

import { computed, ref, watch } from 'vue'

import { Dialog, Tag } from '@monorepo/ui'

import { useUserStore } from '@/store'

const props = defineProps<{
  visible: boolean
  contractId?: string
  preview?: ContractListItem | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const userStore = useUserStore()
const loading = ref(false)
const detail = ref<
  (ContractDetail & ContractListItem & Record<string, any>) | null
>(null)

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const dialogTitle = computed(() => {
  const name = detail.value?.contractName || props.preview?.contractName
  return name ? `合同详情 · ${name}` : '合同详情'
})

const natureName = computed(() => {
  const nature = detail.value?.contractNature
  if (nature === ContractNatureEnum.RECEIVABLE) return '项目收款合同'
  if (nature === ContractNatureEnum.EXPENDITURE) return '项目付款合同'
  return '未知类型'
})

const natureType = computed((): 'primary' | 'success' | 'info' => {
  const nature = detail.value?.contractNature
  if (nature === ContractNatureEnum.RECEIVABLE) return 'primary'
  if (nature === ContractNatureEnum.EXPENDITURE) return 'success'
  return 'info'
})

const nodeConfirmUserLabel = computed(() => {
  const nature = detail.value?.contractNature
  return nature === ContractNatureEnum.EXPENDITURE ? '付款确认人' : '收款确认人'
})

const totalAmount = computed(() => {
  const d = detail.value
  if (!d) return 0
  return d.taxTotalAmount ?? d.totalAmountIncludingTax ?? 0
})

const excludingTaxAmount = computed(() => {
  const d = detail.value
  if (!d) return 0
  if (
    d.totalAmountExcludingTax != null &&
    d.totalAmountExcludingTax !== '' &&
    !Number.isNaN(Number(d.totalAmountExcludingTax))
  ) {
    return Number(d.totalAmountExcludingTax)
  }

  const subjects = (d.subjectList || []) as ContractSubject[]
  if (!subjects.length) return 0

  let total = 0
  subjects.forEach((subject) => {
    const amount = Number(subject.taxAmount) || 0
    const quantity = Number(subject.quantity) || 1
    const taxRate = Number(subject.taxRate) || 0
    const including = amount * quantity
    total += taxRate > 0 ? including / (1 + taxRate / 100) : including
  })
  return Number(total.toFixed(6))
})

const taxRatesText = computed(() => {
  const d = detail.value
  if (!d) return '—'
  if (Array.isArray(d.taxRates) && d.taxRates.length) {
    const unique = [...new Set(d.taxRates)]
    if (unique.length === 1) return `${unique[0]}%`
    return d.taxRates.map((r: number) => `${r}%`).join(' / ')
  }
  if (d.taxRate != null && d.taxRate !== '') {
    const text = String(d.taxRate)
    return text.includes('%') ? text : `${text}%`
  }

  const subjects = (d.subjectList || []) as ContractSubject[]
  const rates = subjects
    .map((s) => s.taxRate)
    .filter((r) => r != null) as number[]
  if (!rates.length) return '—'
  const unique = [...new Set(rates)]
  if (unique.length === 1) return `${unique[0]}%`
  return rates.map((r) => `${r}%`).join(' / ')
})

const projectNamesText = computed(() => {
  const d = detail.value
  if (!d) return '—'
  if (Array.isArray(d.projectNames) && d.projectNames.length) {
    return d.projectNames.join('；')
  }
  if (Array.isArray(d.projectName)) return d.projectName.join('；') || '—'
  return d.projectName || '—'
})

const handlerName = computed(() => getUserName(detail.value?.contractHandlerId))

const subjectList = computed<(ContractSubject & Record<string, any>)[]>(() => {
  return (detail.value?.subjectList as any[]) || []
})

const displayText = (value: unknown) => {
  if (value == null || value === '') return '—'
  return String(value)
}

const formatAmount = (value: unknown) => {
  const num = Number(value)
  if (Number.isNaN(num)) return '0'
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  })
}

const formatRatio = (value: unknown) => {
  if (value == null || value === '') return '—'
  const text = String(value)
  return text.includes('%') ? text : `${text}%`
}

const getUserName = (id: unknown) => {
  if (id == null || id === '') return '—'
  return userStore.idNicknameMap[id as string | number] || '未知'
}

const getSubjectNodeTaxAmountSum = (
  subject: ContractSubject & Record<string, any>
) => {
  const nodes = subject.subjectNodeList || []
  return nodes.reduce(
    (sum: number, node: any) => sum + (Number(node.taxNodeAmount) || 0),
    0
  )
}

const loadDetail = async (id: string) => {
  loading.value = true
  try {
    const { status, info } = await getContractDetailApi(id)
    if (status && info) {
      detail.value = {
        ...(props.preview || {}),
        ...info,
        subjectList: info.subjectList || props.preview?.subjectList || [],
      } as any
    }
  } catch (error) {
    console.error('加载合同详情失败:', error)
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.visible, props.contractId] as const,
  ([visible, contractId]) => {
    if (!visible) {
      detail.value = null
      return
    }
    if (props.preview) {
      detail.value = { ...props.preview } as any
    }
    if (contractId) {
      loadDetail(contractId)
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.detail {
  min-height: 420px;
  height: min(72vh, 760px);
}

.detail__layout {
  display: grid;
  grid-template-columns: 440px minmax(0, 1fr);
  gap: 20px;
  height: 100%;
  min-height: 0;
}

.detail__left,
.detail__right {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.detail__left {
  gap: 18px;
  padding-right: 4px;
  overflow: auto;
  border-right: 1px solid var(--border-dark);
  padding-right: 20px;
}

.detail__right {
  min-width: 0;
}

/* —— 左侧：名称是第一眼 —— */
.hero__title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-primary);
  word-break: break-all;
}

.hero__sub {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-regular);
}

/* —— 金额是第二眼重点 —— */
.amount-focus {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 10px;
  background: color-mix(
    in srgb,
    var(--el-color-primary) 10%,
    var(--fill-light)
  );
  border: 1px solid
    color-mix(in srgb, var(--el-color-primary) 28%, var(--border-dark));
}

.amount-focus__label {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  color: var(--text-regular);
}

.amount-focus__value {
  display: flex;
  align-items: baseline;
  gap: 4px;

  b {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--el-color-primary);
    font-variant-numeric: tabular-nums;
  }

  em {
    font-style: normal;
    font-size: 13px;
    color: var(--text-regular);
  }
}

.amount-focus__side {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding-top: 10px;
  border-top: 1px dashed
    color-mix(in srgb, var(--el-color-primary) 25%, var(--border-dark));

  > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  span {
    font-size: 11px;
    color: var(--text-regular);
  }

  b {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    word-break: break-all;

    i {
      font-style: normal;
      font-weight: 400;
      color: var(--text-regular);
    }
  }
}

/* —— 字段：左标签右值，一条线扫完 —— */
.kv-list {
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.kv {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-lighter);
  align-items: start;

  &:last-child {
    border-bottom: none;
  }

  dt {
    margin: 0;
    font-size: 13px;
    color: var(--text-regular);
    line-height: 1.5;
  }

  dd {
    margin: 0;
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.5;
    word-break: break-all;
  }
}

.panel-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;

  h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  span {
    font-size: 12px;
    color: var(--text-regular);
  }
}

.subject-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding-right: 4px;
}

.subject-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* —— 标的：一条标题 + 金额，下面直接节点 —— */
.subject {
  border: 1px solid var(--border-dark);
  border-left: 3px solid var(--el-color-primary);
  border-radius: 8px;
  background: var(--fill-dark);
  overflow: hidden;
}

.subject__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  background: var(--fill-light);
}

.subject__name {
  display: flex;
  gap: 10px;
  min-width: 0;

  b {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.4;
    word-break: break-all;
  }
}

.subject__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  border: 1px solid transparent;

  em {
    font-style: normal;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  &--qty {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }

  &--rate {
    color: var(--el-color-warning);
    background: color-mix(in srgb, var(--el-color-warning) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-warning) 28%, transparent);
  }

  &--project {
    color: var(--el-color-success);
    background: color-mix(in srgb, var(--el-color-success) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-success) 28%, transparent);
  }
}

.subject__no {
  flex: none;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--el-color-primary);
  color: var(--text-white);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.subject__price {
  flex: none;
  text-align: right;

  span {
    display: block;
    font-size: 11px;
    color: var(--text-regular);
  }

  b {
    font-size: 18px;
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;

    em {
      margin-left: 2px;
      font-style: normal;
      font-size: 12px;
      font-weight: 400;
      color: var(--text-regular);
    }
  }
}

.subject__nodes {
  padding: 0 12px 12px;
}

.subject__nodes-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 4px 8px;
  font-size: 12px;
  color: var(--text-regular);

  .sum {
    color: var(--text-primary);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
}

.nodes-table {
  border: 1px solid var(--border-lighter);
  border-radius: 6px;
  overflow: hidden;
  --vxe-ui-layout-background-color: var(--fill-dark);
  --vxe-ui-table-header-background-color: var(--fill-light);
  --vxe-ui-table-row-hover-background-color: var(--fill-light);
}

.pay {
  display: flex;
  gap: 10px;
  font-size: 12px;

  span {
    color: var(--text-regular);
  }

  b {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
}

.empty {
  padding: 48px 12px;
  text-align: center;
  color: var(--text-regular);
  font-size: 13px;

  &--sm {
    padding: 16px;
    background: var(--fill-light);
    border-radius: 6px;
  }
}

.muted {
  color: var(--text-regular);
}

.amount {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

.mono {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.overdue {
  margin-left: 6px;
  padding: 0 4px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--el-color-danger) 16%, transparent);
  color: var(--el-color-danger);
  font-size: 11px;
}

:deep(.vxe-table) {
  font-size: 13px;
  color: var(--text-primary);
  background-color: var(--fill-dark);
}

:deep(.vxe-header--column) {
  font-weight: 600;
  color: var(--text-regular);
}

@media (max-width: 1100px) {
  .detail {
    height: auto;
    max-height: min(80vh, 860px);
    overflow: auto;
  }

  .detail__layout {
    grid-template-columns: 1fr;
    height: auto;
  }

  .detail__left {
    border-right: none;
    border-bottom: 1px solid var(--border-dark);
    padding-right: 0;
    padding-bottom: 16px;
  }

  .subject-scroll {
    max-height: 420px;
  }
}
</style>
