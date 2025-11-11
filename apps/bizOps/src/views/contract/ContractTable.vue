<template>
  <div class="table-container" ref="tableContainer">
    <vxe-grid ref="xTable" v-bind="gridOptions">
      <template #expand_content="{ row }">
        <div class="expand-content">
          <div class="expand-header">
            <h4>合同节点详情</h4>
            <Button
              type="success"
              plain
              size="small"
              @click="handleAddNode(row)"
            >
              添加节点
            </Button>
          </div>
          <div class="nodes-table-container">
            <vxe-table
              v-if="row.contractNodes && row.contractNodes.length > 0"
              :data="row.contractNodes"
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
                field="nodeAmountIncludingTax"
                title="节点含税金额（万）"
                min-width="120"
                sortable
              >
                <template #default="{ row: node }">
                  <span class="amount">
                    {{ node.nodeAmountIncludingTax }}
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
                    v-if="!node.paymentInfos || node.paymentInfos.length === 0"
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
                field="validNodeAmountIncludingTax"
                title="收入总额"
                min-width="120"
                sortable
                v-if="row.contractNature === ContractNatureEnum.RECEIVABLE"
              >
                <template #default="{ row: node }">
                  <span class="amount">
                    {{ node.validNodeAmountIncludingTax }}
                  </span>
                </template>
              </vxe-column>

              <vxe-column
                field="createdAt"
                title="创建时间"
                min-width="150"
                sortable
              >
                <template #default="{ row: node }">
                  {{ formatDateTime(node.createdAt) }}
                </template>
              </vxe-column>
              <vxe-column
                field="updatedAt"
                title="更新时间"
                min-width="150"
                sortable
              >
                <template #default="{ row: node }">
                  {{ formatDateTime(node.updatedAt) }}
                </template>
              </vxe-column>
              <vxe-column field="nodeStatus" title="节点状态" width="120">
                <template #default="{ row: node }">
                  <Tag :type="getNodeStatusType(node.nodeStatus)" size="small">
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
                      @click="
                        openDingProcessDialog(node, row, '发票开具申请单')
                      "
                    >
                      <span>发票开具申请单</span>
                      <span v-if="node.dingCountMap?.['发票开具申请单']">
                        ({{ node.dingCountMap?.['发票开具申请单'] }})
                      </span>
                    </Button>
                    <Button
                      v-else-if="
                        row.contractNature === ContractNatureEnum.EXPENDITURE
                      "
                      type="success"
                      link
                      size="small"
                      @click="
                        openDingProcessDialog(node, row, '合同经费拨款请示')
                      "
                    >
                      <span>合同拨款请示</span>
                      <span v-if="node.dingCountMap?.['合同经费拨款请示']">
                        ({{ node.dingCountMap?.['合同经费拨款请示'] }})
                      </span>
                    </Button>
                    <!-- 通过row里边的某个状态变化 -->
                    <Button
                      type="primary"
                      link
                      size="small"
                      @click="openFundsResultDialog(node, row)"
                      v-if="node.dingCountMap?.['合同经费拨款请示']"
                    >
                      拨款结果填写
                    </Button>
                    <Button
                      type="primary"
                      link
                      size="small"
                      @click="openDingProcessDialog(node, row, '到款通知单')"
                      v-if="
                        row.contractNature === ContractNatureEnum.RECEIVABLE
                      "
                    >
                      <span>到款通知单</span>
                      <span v-if="node.dingCountMap?.['到款通知单']">
                        ({{ node.dingCountMap?.['到款通知单'] }})
                      </span>
                    </Button>
                    <Button
                      type="primary"
                      link
                      size="small"
                      @click="handleCompleteNodeInvoice(row, node)"
                      v-if="
                        row.contractNature === ContractNatureEnum.EXPENDITURE
                      "
                    >
                      {{ node.completeNodeInvoice ? '未' : '已' }}收到足额发票
                    </Button>
                    <Button
                      type="primary"
                      link
                      size="small"
                      @click="handleEditNode(row, node)"
                    >
                      编辑
                    </Button>
                    <Button
                      type="danger"
                      link
                      size="small"
                      @click="handleDeleteNode(row, node)"
                    >
                      删除
                    </Button>
                  </div>
                </template>
              </vxe-column>
            </vxe-table>
            <div v-else class="no-nodes">
              <span>暂无合同节点信息</span>
            </div>
          </div>
        </div>
      </template>
      <template #totalAmountIncludingTax="{ row }">
        <span class="amount">
          {{ row.totalAmountIncludingTax }}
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

      <template #accumulatedAmount="{ row }">
        <span class="amount">{{ row.accumulatedAmount }}</span>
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
        <!-- <Button
          type="primary"
          link
          @click="handleEdit(row)"
          :loading="row.editLoading"
        >
          编辑
        </Button> -->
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
    @success="handleNodeSuccess"
    :contract-id="currentContractId"
  />

  <!-- 拨款结果填写弹窗 -->
  <FundsResultDialog
    v-model="fundsResultDialogVisible"
    :node-data="currentNodeData"
    @success="handleFundsResultSuccess"
  />
</template>

<script lang="ts" setup>
import { VxeGridInstance, VxeGridProps } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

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
} from '@/api/contract'
import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import ContractNodeDialog from './ContractNodeDialog.vue'
import FundsResultDialog from './FundsResultDialog.vue'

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

const systemNode = ref(false)
const projectId = ref('')
// 拨款结果填写相关状态
const fundsResultDialogVisible = ref(false)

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
        Object.assign(item, info)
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
    if (info.systemNode) {
      info.projectName = JSON.parse(info.projectName as string).map(
        (item: any) => item.value
      )
    } else {
      info.projectName = JSON.parse(info.projectName as string)
    }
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

/**
 * 获取合同性质名称
 */
const getContractNatureName = (nature: ContractNatureEnum) => {
  const natureMap: Record<ContractNatureEnum, string> = {
    [ContractNatureEnum.RECEIVABLE]: '收款',
    [ContractNatureEnum.EXPENDITURE]: '支出',
  }
  return natureMap[nature] || '未知'
}

/**
 * 获取合同性质标签类型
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
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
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
const handleAddNode = (row: ContractListItem) => {
  currentContractId.value = row.id
  currentNodeData.value = undefined
  nodeDialogMode.value = 'create'
  nodeDialogVisible.value = true
  systemNode.value = row.systemNode || false
  projectId.value = row.projectId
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
const handleEditNode = async (row: ContractListItem, node: ContractNode) => {
  currentContractId.value = row.id
  currentNodeData.value = node
  nodeDialogMode.value = 'edit'
  nodeDialogVisible.value = true
  systemNode.value = row.systemNode || false
  projectId.value = row.projectId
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
 * 删除节点
 */
const handleDeleteNode = async (row: ContractListItem, node: ContractNode) => {
  if (!node.id) {
    ElMessage.error('节点ID不能为空')
    return
  }
  // 至少保留一个节点
  if (row.contractNodes?.length === 1) {
    ElMessage.error('至少保留一个节点')
    return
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
 * Grid 配置选项
 */
const gridOptions = computed<VxeGridProps>(() => ({
  border: 'inner',
  showOverflow: true,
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
    { type: 'seq', width: 70, fixed: 'left', title: '序号' },
    { field: 'projectName', title: '项目名称', minWidth: 200 },
    { field: 'contractName', title: '合同名称', minWidth: 200 },
    { field: 'contractNumber', title: '合同编号', minWidth: 150 },
    { field: 'counterpartyUnit', title: '对方单位', minWidth: 150 },
    {
      field: 'totalAmountIncludingTax',
      title: '总含税金额(万)',
      minWidth: 130,
      slots: { default: 'totalAmountIncludingTax' },
    },
    {
      field: 'taxRate',
      title: '税率',
      minWidth: 110,
    },
    { field: 'contractSubject', title: '合同标的', minWidth: 150 },
    {
      field: 'contractNature',
      title: '合同性质',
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
      field: 'accumulatedAmount',
      title: '合同累计收/付金额',
      minWidth: 120,
      slots: { default: 'accumulatedAmount' },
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
      minWidth: 190,
      fixed: 'right',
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
    margin-bottom: 8px;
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

  .nodes-table-container {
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
