<template>
  <div class="table-container" ref="tableContainer">
    <vxe-grid ref="xTable" v-bind="gridOptions">
      <template #expand_content="{ row }">
        <div class="expand-content">
          <div class="expand-header">
            <h4>合同标的及节点详情</h4>
          </div>
          <div class="subjects-container">
            <div
              v-if="!row.subjectList || row.subjectList.length === 0"
              class="no-subjects"
            >
              <span>暂无合同标的信息</span>
            </div>
            <div
              v-else
              v-for="(subject, subjectIndex) in row.subjectList"
              :key="subject.id || subjectIndex"
              class="subject-item"
            >
              <div class="subject-info">
                <h5 class="subject-title">
                  合同标的 {{ Number(subjectIndex) + 1 }}
                  <span class="subject-desc" v-if="subject.subjectContent">
                    - {{ subject.subjectContent }}
                  </span>
                </h5>
                <div class="subject-details">
                  <div class="detail-item">
                    <span class="label">项目名称：</span>
                    <span class="value">{{ subject.projectName || '-' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">含税单价：</span>
                    <span class="value">{{ subject.taxAmount || 0 }} 万</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">税率：</span>
                    <span class="value">{{ subject.taxRate || 0 }}%</span>
                  </div>
                  <div class="detail-item" v-if="subject.quantity">
                    <span class="label">数量：</span>
                    <span class="value">{{ subject.quantity }}</span>
                  </div>
                </div>
              </div>
              <div class="nodes-table-container">
                <div class="nodes-header">
                  <h5>
                    {{
                      row.contractNature === ContractNatureEnum.RECEIVABLE
                        ? '收款节点'
                        : '付款节点'
                    }}
                  </h5>
                  <Button
                    type="success"
                    plain
                    size="small"
                    @click="handleAddNode(row, subject)"
                  >
                    添加节点
                  </Button>
                </div>
                <vxe-table
                  v-if="
                    subject.subjectNodeList &&
                    subject.subjectNodeList.length > 0
                  "
                  :data="subject.subjectNodeList"
                  border="full"
                  :column-config="{ resizable: true }"
                  :row-config="{ isHover: true }"
                  align="center"
                  size="small"
                  :row-class-name="getNodeRowClassName"
                >
                  <vxe-column field="nodeName" title="节点名称" min-width="220">
                    <template #default="{ row: node }">
                      {{ node.nodeName }}
                      <span
                        v-if="node.nodeStatus === 'INCOMPLETE'"
                        class="overdue-tag"
                      >
                        (已逾期)
                      </span>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="plannedDate"
                    title="计划时间"
                    min-width="120"
                    sortable
                  />
                  <vxe-column
                    field="taxNodeAmount"
                    title="节点含税金额（万）"
                    min-width="120"
                    sortable
                  >
                    <template #default="{ row: node }">
                      <span class="amount">
                        {{ node.taxNodeAmount }}
                      </span>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="actualCompletionDate"
                    title="实际完成日期"
                    min-width="120"
                    sortable
                  />
                  <vxe-column
                    field="invoiceTotal"
                    title="发票金额（万）"
                    min-width="120"
                    sortable
                    v-if="row.contractNature === ContractNatureEnum.RECEIVABLE"
                  >
                    <template #default="{ row: node }">
                      <span class="amount">
                        {{ node.invoiceTotal }}
                      </span>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="completeNodeInvoice"
                    :title="
                      row.contractNature === ContractNatureEnum.RECEIVABLE
                        ? '开具足额发票'
                        : '收到足额发票'
                    "
                    min-width="120"
                  >
                    <template #default="{ row: node }">
                      <Tag
                        :type="node.completeNodeInvoice ? 'success' : 'danger'"
                        size="small"
                      >
                        {{ node.completeNodeInvoice ? '是' : '否' }}
                      </Tag>
                    </template>
                  </vxe-column>
                  <vxe-column title="收支信息" min-width="260">
                    <template #header>
                      <div class="flex flex-col gap-4">
                        <div>收支信息</div>
                        <div class="flex">
                          <div class="w-[120px]">时间</div>
                          <div class="flex-1">金额（万）</div>
                        </div>
                      </div>
                    </template>
                    <template #default="{ row: node }">
                      <div
                        v-if="
                          !node.paymentInfos || node.paymentInfos.length === 0
                        "
                      >
                        <span>暂无收支信息</span>
                      </div>
                      <vxe-table
                        v-else
                        :data="node.paymentInfos || []"
                        border="inner"
                        align="center"
                        size="small"
                        :show-header="false"
                      >
                        <vxe-column field="date" title="时间" width="120" />
                        <vxe-column
                          field="amount"
                          title="金额（万）"
                          min-width="160"
                        />
                      </vxe-table>
                    </template>
                  </vxe-column>
                  <vxe-column
                    field="taxValidNodeAmount"
                    title="收入总额"
                    min-width="120"
                    sortable
                    v-if="row.contractNature === ContractNatureEnum.RECEIVABLE"
                  >
                    <template #default="{ row: node }">
                      <span class="amount">
                        {{ node.taxValidNodeAmount }}
                      </span>
                    </template>
                  </vxe-column>

                  <vxe-column
                    field="updatedAt"
                    title="更新时间"
                    min-width="150"
                    sortable
                  />
                  <vxe-column title="节点确认人" width="110" sortable>
                    <template #default="{ row: node }">
                      <Tag type="primary" effect="plain">
                        {{ getHandlerName(node.confirmUserId) }}
                      </Tag>
                    </template>
                  </vxe-column>
                  <vxe-column field="nodeStatus" title="节点状态" width="120">
                    <template #default="{ row: node }">
                      <Tag
                        :type="getNodeStatusType(node.nodeStatus)"
                        size="small"
                      >
                        {{ getNodeStatusName(node.nodeStatus) }}
                      </Tag>
                    </template>
                  </vxe-column>
                  <vxe-column title="操作" min-width="150" fixed="right">
                    <template #default="{ row: node }">
                      <div class="node-actions">
                        <Button
                          v-if="
                            row.contractNature === ContractNatureEnum.RECEIVABLE
                          "
                          type="primary"
                          link
                          size="small"
                          @click="openInvoiceApplicationDialog(node, row)"
                        >
                          发票开具申请单
                        </Button>
                        <Button
                          v-if="
                            row.contractNature ===
                            ContractNatureEnum.EXPENDITURE
                          "
                          type="success"
                          link
                          size="small"
                          @click="openAppropriationRequestDialog(node, row)"
                        >
                          合同拨款请示
                        </Button>
                        <!-- 通过row里边的某个状态变化 -->
                        <Button
                          type="primary"
                          link
                          size="small"
                          @click="openFundsResultDialog(node, row)"
                          v-if="
                            row.contractNature ===
                            ContractNatureEnum.EXPENDITURE
                          "
                        >
                          拨款结果填写
                        </Button>
                        <Button
                          type="primary"
                          link
                          size="small"
                          @click="openReceiptNoticeDialog(node, row)"
                          v-if="
                            row.contractNature === ContractNatureEnum.RECEIVABLE
                          "
                        >
                          到款通知单
                        </Button>
                        <Button
                          type="primary"
                          link
                          size="small"
                          @click="handleCompleteNodeInvoice(row, node)"
                          v-if="
                            row.contractNature ===
                            ContractNatureEnum.EXPENDITURE
                          "
                        >
                          {{
                            node.completeNodeInvoice ? '未' : '已'
                          }}收到足额发票
                        </Button>
                        <Button
                          type="primary"
                          link
                          size="small"
                          @click="handleEditNode(row, node, subject)"
                        >
                          编辑
                        </Button>
                        <Button
                          type="danger"
                          link
                          size="small"
                          @click="handleDeleteNode(row, node, subject)"
                        >
                          删除
                        </Button>
                      </div>
                    </template>
                  </vxe-column>
                </vxe-table>
                <div v-else class="no-nodes">
                  <span>该合同标的暂无节点信息</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #totalAmountIncludingTax="{ row }">
        <span class="amount">
          {{ row.taxTotalAmount || row.totalAmountIncludingTax || 0 }}
        </span>
      </template>

      <template #taxRates="{ row }">
        <span>
          {{
            row.taxRates && Array.isArray(row.taxRates)
              ? row.taxRates.map((r: number) => `${r}%`).join('; ')
              : row.taxRate || '-'
          }}
        </span>
      </template>

      <template #projectNames="{ row }">
        <span>
          {{ (row.projectNames && row.projectNames.join('; ')) || '-' }}
        </span>
      </template>
      <template #departments="{ row }">
        <span>{{ getDepartmentNames(row.deptIdList) }}</span>
      </template>

      <template #projectNumbers="{ row }">
        <span>
          {{ row.projectNumbers }}
        </span>
      </template>

      <template #contractNature="{ row }">
        <Tag :type="getContractNatureType(row.contractNature)">
          {{ getContractNatureName(row.contractNature) }}
        </Tag>
      </template>

      <template #contractHandlerId="{ row }">
        <Tag type="primary" effect="plain">
          {{ getHandlerName(row.contractHandlerId) }}
        </Tag>
      </template>

      <template #taxValidNodeAmount="{ row }">
        <span class="amount">{{ row.taxValidNodeAmount }}</span>
      </template>

      <template #accumulatedRatio="{ row }">
        <span>{{ row.accumulatedRatio }}</span>
      </template>

      <template #systemNode="{ row }">
        <Tag :type="row.systemNode ? 'primary' : 'info'" effect="plain">
          {{ row.systemNode ? '是' : '否' }}
        </Tag>
      </template>

      <template #action="{ row }">
        <Button
          type="primary"
          link
          @click="handleEdit(row)"
          :loading="row.editLoading"
        >
          编辑
        </Button>
        <Button
          type="danger"
          link
          @click="handleDelete(row)"
          :loading="row.deleteLoading"
        >
          删除
        </Button>
      </template>
    </vxe-grid>
  </div>
  <div class="pagination-container">
    <Pagination
      v-model:current-page="current"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 30]"
      @change="updateTable"
    />
  </div>

  <!-- 合同节点编辑弹窗 -->
  <ContractNodeDialog
    v-model="nodeDialogVisible"
    :node-data="currentNodeData"
    :mode="nodeDialogMode"
    :systemNode="systemNode"
    :projectId="projectId"
    :contract-nature="currentContractNature"
    @success="handleNodeSuccess"
    :contract-id="currentContractId"
    :current-subject-id="currentSubjectId"
  />

  <!-- 拨款结果填写弹窗 -->
  <FundsResultDialog
    v-model="fundsResultDialogVisible"
    :node-data="currentNodeData"
    @success="handleFundsResultSuccess"
  />

  <!-- 到款通知单弹窗 -->
  <ReceiptNoticeDialog
    v-model="receiptNoticeDialogVisible"
    :context="receiptNoticeContext"
    @success="handleReceiptNoticeSuccess"
  />

  <!-- 发票开具申请单弹窗 -->
  <InvoiceApplicationDialog
    v-model="invoiceApplicationDialogVisible"
    :context="invoiceApplicationContext"
    @success="handleInvoiceApplicationSuccess"
  />

  <!-- 合同经费拨款请示弹窗 -->
  <AppropriationRequestDialog
    v-model="appropriationRequestDialogVisible"
    :context="appropriationRequestContext"
    @success="handleAppropriationRequestSuccess"
  />
</template>

<script lang="ts" setup>
import {
  ContractListItem,
  ContractListRequest,
  ContractNatureEnum,
  ContractNode,
  deleteContractApi,
  deleteContractNodeApi,
  getContractDetailApi,
  getContractListApi,
  NodeStatusEnum,
  receiveInvoiceApi,
} from '@bizOps/api/contract'
import { VxeGridInstance, VxeGridProps } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import AppropriationRequestDialog from './AppropriationRequestDialog.vue'
import ContractNodeDialog from './ContractNodeDialog.vue'
import FundsResultDialog from './FundsResultDialog.vue'
import InvoiceApplicationDialog from './InvoiceApplicationDialog.vue'
import ReceiptNoticeDialog from './ReceiptNoticeDialog.vue'

const userStore = useUserStore()
const xTable = ref<VxeGridInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const searchParams = ref<Partial<ContractListRequest>>({})

// 节点操作相关状态
const nodeDialogVisible = ref(false)
const nodeDialogMode = ref<'create' | 'edit'>('create')
const currentContractId = ref<string>('')
const currentNodeData = ref<ContractNode>()
const currentSubjectId = ref<string>('') // 当前操作的标的ID
const currentContractNature = ref<ContractNatureEnum>(
  ContractNatureEnum.RECEIVABLE
)

const systemNode = ref(false)
const projectId = ref('')
// 拨款结果填写相关状态
const fundsResultDialogVisible = ref(false)

// 到款通知单相关状态
const receiptNoticeDialogVisible = ref(false)
const receiptNoticeContext = ref({
  contractId: '',
  contractNodeId: '',
  contractName: '',
  nodeName: '',
  taxNodeAmount: 0,
  counterpartyUnit: '',
})

// 发票开具申请单相关状态
const invoiceApplicationDialogVisible = ref(false)
const invoiceApplicationContext = ref({
  contractId: '',
  contractNodeId: '',
  contractName: '',
  nodeName: '',
  taxNodeAmount: 0,
})

// 合同经费拨款请示相关状态
const appropriationRequestDialogVisible = ref(false)
const appropriationRequestContext = ref({
  contractId: '',
  contractNodeId: '',
  contractName: '',
  nodeName: '',
  taxNodeAmount: 0,
})

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    currentContractId.value = ''
    currentNodeData.value = undefined
    current.value = 1
    pageSize.value = 10
    await updateTable()
  })
  eventbus.$on(
    'searchContract',
    async (params: Partial<ContractListRequest>) => {
      searchParams.value = params
      current.value = 1
      await updateTable()
    }
  )
  eventbus.$on('refreshContractDetails', refreshContractDetails)
  await updateTable()
})
/**
 * 只刷新currentContractId
 */
const refreshContractDetails = async () => {
  const contractId = currentContractId.value
  if (!contractId) {
    return
  }
  const { status, info } = await getContractDetailApi(contractId)
  if (status) {
    tableData.value.forEach((item: ContractListItem) => {
      if (item.id === contractId) {
        // 合并新数据，保留原有结构
        Object.assign(item, {
          ...info,
          // 确保 subjectList 存在
          subjectList: info.subjectList || item.subjectList || [],
        })
      }
    })
  }
}

onUnmounted(() => {
  eventbus.$off('queryTable')
  eventbus.$off('searchContract')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<ContractListItem[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getContractListApi({
      page: current.value,
      size: pageSize.value,
      ...searchParams.value,
    } as ContractListRequest)
    if (status) {
      tableData.value = info.records
      total.value = info.total
    }
  } catch (error) {
    console.error('获取合同列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

/**
 * 编辑合同
 */
const handleEdit = async (row: ContractListItem) => {
  try {
    row.editLoading = true
    const info = await loadContractDetail(row.id)
    eventbus.$emit('openCreateContractDialog', {
      row: info,
      mode: 'edit',
    })
  } finally {
    row.editLoading = false
  }
}

/**
 * 加载合同详情
 */
const loadContractDetail = async (id: string) => {
  try {
    const { status, info } = await getContractDetailApi(id)
    if (status) {
      return info
    }
  } catch (error) {
    console.error('加载合同详情失败:', error)
  }
}

/**
 * 删除合同
 */
const handleDelete = async (row: ContractListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除合同【${row.contractName}】吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    row.deleteLoading = true
    const { status } = await deleteContractApi(row.id)
    if (status) {
      ElMessage.success('删除成功')
      await updateTable()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除合同失败:', error)
    }
  } finally {
    row.deleteLoading = false
  }
}

/**
 * 获取经办人姓名
 */
const getHandlerName = (handlerId: number) => {
  return userStore.idNicknameMap[handlerId] || '未知'
}

const getDepartmentNames = (deptIdList?: string[]) => {
  if (!Array.isArray(deptIdList) || deptIdList.length === 0) {
    return '-'
  }

  return (
    deptIdList
      .map((deptId) => userStore.idNicknameMap[deptId] || deptId)
      .filter(Boolean)
      .join(' / ') || '-'
  )
}

/**
 * 获取项目合同类型名称
 */
const getContractNatureName = (nature: ContractNatureEnum) => {
  const natureMap: Record<ContractNatureEnum, string> = {
    [ContractNatureEnum.RECEIVABLE]: '项目收款合同',
    [ContractNatureEnum.EXPENDITURE]: '项目付款合同',
  }
  return natureMap[nature] || '未知'
}

/**
 * 获取项目合同类型标签类型
 */
const getContractNatureType = (
  nature: ContractNatureEnum
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const typeMap: Record<
    ContractNatureEnum,
    'primary' | 'success' | 'warning' | 'info' | 'danger'
  > = {
    [ContractNatureEnum.RECEIVABLE]: 'primary',
    [ContractNatureEnum.EXPENDITURE]: 'success',
  }
  return typeMap[nature] || 'info'
}

/**
 * 获取节点状态标签类型
 */
const getNodeStatusType = (
  nodeStatus: NodeStatusEnum
): 'primary' | 'success' | 'warning' | 'info' | 'danger' => {
  const statusMap: Record<
    NodeStatusEnum,
    'primary' | 'success' | 'warning' | 'info' | 'danger'
  > = {
    [NodeStatusEnum.ADVANCE_RECEIVED]: 'primary',
    [NodeStatusEnum.SETTLED]: 'success',
    [NodeStatusEnum.INCOMPLETE]: 'warning',
    [NodeStatusEnum.PENDING_RECEIVABLE]: 'info',
    [NodeStatusEnum.PENDING_INVOICE]: 'danger',
    [NodeStatusEnum.PENDING_INVOICE_ADVANCE_RECEIVED]: 'danger',
    [NodeStatusEnum.ADVANCE_PAYMENT]: 'danger',
    [NodeStatusEnum.PENDING_PAYMENT]: 'danger',
    [NodeStatusEnum.PENDING_RECEIPT]: 'danger',
  }
  return statusMap[nodeStatus] || 'info'
}

/**
 * 获取节点状态名称
 */
const getNodeStatusName = (nodeStatus: NodeStatusEnum) => {
  const statusMap: Record<NodeStatusEnum, string> = {
    [NodeStatusEnum.INCOMPLETE]: '未完成',
    [NodeStatusEnum.ADVANCE_RECEIVED]: '预收款',
    [NodeStatusEnum.SETTLED]: '已结清',
    [NodeStatusEnum.PENDING_RECEIVABLE]: '待收回',
    [NodeStatusEnum.PENDING_INVOICE]: '待开票',
    [NodeStatusEnum.PENDING_INVOICE_ADVANCE_RECEIVED]: '待开票、预收款',
    [NodeStatusEnum.ADVANCE_PAYMENT]: '预付款',
    [NodeStatusEnum.PENDING_PAYMENT]: '待付款',
    [NodeStatusEnum.PENDING_RECEIPT]: '待收票',
  }
  return statusMap[nodeStatus] || '未知'
}

/**
 * 获取节点行类名（用于标红逾期节点）
 */
const getNodeRowClassName = ({ row }: { row: ContractNode }) => {
  return row.nodeStatus === 'INCOMPLETE' ? 'overdue-row' : ''
}

/**
 * 添加节点
 */
const handleAddNode = (row: ContractListItem, subject?: any) => {
  currentContractId.value = row.id
  currentNodeData.value = undefined
  currentContractNature.value =
    row.contractNature || ContractNatureEnum.RECEIVABLE
  nodeDialogMode.value = 'create'
  nodeDialogVisible.value = true
  systemNode.value = row.systemNode || false
  // 如果提供了标的，使用标的的项目ID；否则使用第一个标的或合同的项目ID
  if (subject) {
    projectId.value = (subject as any).projectId || ''
    currentSubjectId.value = (subject as any).id || ''
  } else if (row.subjectList && row.subjectList.length > 0) {
    const firstSubject = row.subjectList[0] as any
    projectId.value = firstSubject.projectId || ''
    currentSubjectId.value = firstSubject.id || ''
  } else {
    projectId.value = row.projectId || ''
    currentSubjectId.value = ''
  }
}

/**
 * 关联钉钉流程
 */

const openDingProcessDialog = (
  node: ContractNode,
  row: ContractListItem,
  processType: '发票开具申请单' | '合同经费拨款请示' | '到款通知单'
) => {
  currentContractId.value = row.id
  const { id: contractNodeId } = node
  eventbus.$emit('openDingProcessDialog', {
    contractNodeId,
    processType,
  })
}

const handleCompleteNodeInvoice = async (
  row: ContractListItem,
  node: ContractNode
) => {
  currentContractId.value = row.id
  currentNodeData.value = node
  const { status } = await receiveInvoiceApi(
    node.id!,
    !node.completeNodeInvoice
  )
  if (status) {
    ElMessage.success('设置成功')
    await refreshContractDetails()
  }
}

/**
 * 编辑节点
 */
const handleEditNode = async (
  row: ContractListItem,
  node: ContractNode,
  subject?: any
) => {
  currentContractId.value = row.id
  currentContractNature.value =
    row.contractNature || ContractNatureEnum.RECEIVABLE
  // 映射字段：将 taxNodeAmount 映射到 nodeAmountIncludingTax（兼容对话框）
  const nodeData = {
    ...node,
    nodeAmountIncludingTax:
      node.taxNodeAmount || node.nodeAmountIncludingTax || 0,
  }
  currentNodeData.value = nodeData as ContractNode
  currentSubjectId.value = (subject as any)?.id || ''
  nodeDialogMode.value = 'edit'
  nodeDialogVisible.value = true
  systemNode.value = row.systemNode || false
  // 使用标的的项目ID，如果没有则使用合同的项目ID
  projectId.value = (subject as any)?.projectId || row.projectId || ''
}

/**
 * 拨款结果填写
 */
const openFundsResultDialog = (node: ContractNode, row: ContractListItem) => {
  currentContractId.value = row.id
  currentNodeData.value = node
  fundsResultDialogVisible.value = true
}

/**
 * 到款通知单
 */
const openReceiptNoticeDialog = (node: ContractNode, row: ContractListItem) => {
  if (!node.id) {
    ElMessage.error('节点ID不能为空')
    return
  }
  currentContractId.value = row.id
  receiptNoticeContext.value = {
    contractId: row.id,
    contractNodeId: node.id,
    contractName: row.contractName || '',
    nodeName: node.nodeName || '',
    taxNodeAmount: Number(node.taxNodeAmount ?? 0),
    counterpartyUnit: row.counterpartyUnit || '',
  }
  receiptNoticeDialogVisible.value = true
}

/**
 * 发票开具申请单
 */
const openInvoiceApplicationDialog = (
  node: ContractNode,
  row: ContractListItem
) => {
  if (!node.id) {
    ElMessage.error('节点ID不能为空')
    return
  }
  currentContractId.value = row.id
  invoiceApplicationContext.value = {
    contractId: row.id,
    contractNodeId: node.id,
    contractName: row.contractName || '',
    nodeName: node.nodeName || '',
    taxNodeAmount: Number(node.taxNodeAmount ?? 0),
  }
  invoiceApplicationDialogVisible.value = true
}

/**
 * 合同经费拨款请示
 */
const openAppropriationRequestDialog = (
  node: ContractNode,
  row: ContractListItem
) => {
  if (!node.id) {
    ElMessage.error('节点ID不能为空')
    return
  }
  currentContractId.value = row.id
  appropriationRequestContext.value = {
    contractId: row.id,
    contractNodeId: node.id,
    contractName: row.contractName || '',
    nodeName: node.nodeName || '',
    taxNodeAmount: Number(node.taxNodeAmount ?? 0),
  }
  appropriationRequestDialogVisible.value = true
}

/**
 * 删除节点
 */
const handleDeleteNode = async (
  row: ContractListItem,
  node: ContractNode,
  subject?: any
) => {
  if (!node.id) {
    ElMessage.error('节点ID不能为空')
    return
  }
  // 检查该标的下是否至少保留一个节点
  if (subject?.subjectNodeList?.length === 1) {
    ElMessage.error('该合同标的至少保留一个节点')
    return
  }
  // 如果没有标的信息，检查所有标的的节点总数
  if (!subject && row.subjectList) {
    const totalNodes = row.subjectList.reduce(
      (sum, s) => sum + (s.subjectNodeList?.length || 0),
      0
    )
    if (totalNodes === 1) {
      ElMessage.error('至少保留一个节点')
      return
    }
  }
  try {
    await ElMessageBox.confirm(
      `确定要删除节点【${node.nodeName}】吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    currentContractId.value = row.id
    currentSubjectId.value = (subject as any)?.id || ''

    const { status } = await deleteContractNodeApi(node.id)
    if (status) {
      ElMessage.success('删除节点成功')
      await refreshContractDetails()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除节点失败:', error)
      ElMessage.error('删除节点失败')
    }
  }
}

/**
 * 节点操作成功回调
 */
const handleNodeSuccess = async () => {
  await refreshContractDetails()
}

/**
 * 拨款结果填写成功回调
 */
const handleFundsResultSuccess = async () => {
  await refreshContractDetails()
}

/**
 * 到款通知单成功回调
 */
const handleReceiptNoticeSuccess = async () => {
  await refreshContractDetails()
}

/**
 * 发票开具申请单成功回调
 */
const handleInvoiceApplicationSuccess = async () => {
  await refreshContractDetails()
}

/**
 * 合同经费拨款请示成功回调
 */
const handleAppropriationRequestSuccess = async () => {
  await refreshContractDetails()
}

/**
 * Grid 配置选项
 */
const gridOptions = computed<VxeGridProps>(() => ({
  border: 'inner',
  showOverflow: false,
  showHeaderOverflow: false,
  height: '100%',
  data: tableData.value,
  rowConfig: { useKey: true, height: 60 },
  columnConfig: { resizable: true },
  loading: tableLoading.value,
  sortConfig: { trigger: 'cell' },
  expandConfig: {
    trigger: 'cell',
  },
  align: 'center',
  columns: [
    {
      type: 'expand',
      width: 50,
      fixed: 'left',
      slots: { content: 'expand_content' },
    },
    { type: 'seq', width: 70, title: '序号' },
    {
      field: 'projectNames',
      title: '项目名称',
      minWidth: 200,
      slots: { default: 'projectNames' },
    },
    {
      field: 'deptldList',
      title: '所属部门',
      minWidth: 160,
      slots: { default: 'departments' },
    },
    {
      field: 'projectNumbers',
      title: '项目编号',
      minWidth: 160,
      slots: { default: 'projectNumbers' },
    },
    { field: 'contractName', title: '合同名称', minWidth: 200 },
    { field: 'contractNumber', title: '合同编号', minWidth: 150 },
    { field: 'counterpartyUnit', title: '对方单位', minWidth: 150 },
    {
      field: 'taxTotalAmount',
      title: '总含税金额(万)',
      minWidth: 130,
      slots: { default: 'totalAmountIncludingTax' },
    },
    {
      field: 'taxRates',
      title: '税率',
      minWidth: 110,
      slots: { default: 'taxRates' },
    },

    {
      field: 'contractNature',
      title: '项目合同类型',
      minWidth: 100,
      slots: { default: 'contractNature' },
    },
    { field: 'signingDate', title: '签约日期', minWidth: 120 },
    {
      field: 'contractHandlerId',
      title: '合同经办人',
      minWidth: 120,
      slots: { default: 'contractHandlerId' },
    },
    { field: 'procurementMethod', title: '采购方式', minWidth: 120 },
    {
      field: 'taxValidNodeAmount',
      title: '合同累计收/付金额',
      minWidth: 120,
      slots: { default: 'taxValidNodeAmount' },
    },
    {
      field: 'accumulatedRatio',
      title: '合同累计比例',
      minWidth: 120,
      slots: { default: 'accumulatedRatio' },
    },
    //是否读取科研生产计划
    {
      field: 'systemNode',
      title: '读取科研生产计划',
      minWidth: 100,
      slots: { default: 'systemNode' },
    },
    {
      title: '操作',
      minWidth: 150,
      slots: { default: 'action' },
    },
  ],
}))
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  margin-top: 8px;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 8px;
  background-color: var(--fill-dark);
}
:deep(.amount) {
  font-weight: 600;
  color: var(--primary-color);
}

.expand-content {
  padding: 8px 16px;
  background-color: var(--fill-light);
  border-radius: 8px;
  margin: 8px 16px;

  .expand-header {
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h4 {
      margin: 0;
      color: var(--text-primary);
      font-size: 14px;
      font-weight: 600;
    }
  }

  .subjects-container {
    .subject-item {
      margin-bottom: 8px;
      padding: 8px 16px;
      background-color: var(--fill-blank);
      border-radius: 8px;
      border: 1px solid var(--form-border);

      &:last-child {
        margin-bottom: 0;
      }

      .subject-info {
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--form-border);

        .subject-title {
          margin: 0 0 12px 0;
          font-size: 14px;
          font-weight: 600;
          color: var(--primary-color);

          .subject-desc {
            color: var(--text-primary);
            font-weight: 400;
          }
        }

        .subject-details {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;

          .detail-item {
            display: flex;
            align-items: center;
            font-size: 13px;

            .label {
              margin-right: 4px;
            }

            .value {
              color: var(--text-primary);
              font-weight: 500;
            }
          }
        }
      }
    }

    .no-subjects {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 32px;
      color: var(--text-placeholder);
      font-size: 14px;
      background-color: var(--fill-blank);
      border-radius: 8px;
      border: 1px solid var(--fill-light);
    }
  }

  .nodes-table-container {
    .nodes-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      h5 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: var(--text-primary);
      }
    }

    .node-name {
      font-weight: 500;
      color: var(--text-primary);
    }

    :deep(.amount) {
      font-weight: 600;
      color: var(--primary-color);
    }

    .node-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
    }

    // vxe-table 样式覆盖
    :deep(.vxe-table) {
      .vxe-table--body-wrapper {
        min-height: 40px !important;
      }

      // 逾期行标红样式
      .overdue-row {
        background-color: rgba(255, 77, 79, 0.08) !important;

        td {
          color: #ff4d4f !important;
        }
      }
    }

    // 逾期标签样式
    .overdue-tag {
      color: #ff4d4f;
      font-weight: 600;
      margin-left: 4px;
    }

    --vxe-table-body-background-color: transparent !important;
  }

  .no-nodes {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 32px;
    color: var(--text-placeholder);
    font-size: 14px;
    background-color: var(--fill-blank);
    border-radius: 8px;
    border: 1px solid var(--fill-light);
  }
}
</style>
