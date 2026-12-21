<template>
  <div class="table-wrap">
    <div class="table-panel">
      <div class="table-container" ref="tableContainer">
        <vxe-grid ref="xTable" v-bind="gridOptions">
          <template #expand_seq="{ rowIndex }">
            <span class="expand-seq">{{ rowIndex + 1 }}</span>
          </template>
          <template #expand_content="{ row }">
            <div class="expand-content">
              <div class="expand-header">
                <span class="expand-badge">条款明细</span>
                <h4>合同标的及收付节点</h4>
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
                    <div class="subject-title-row">
                      <span class="subject-index">
                        {{ String(Number(subjectIndex) + 1).padStart(2, '0') }}
                      </span>
                      <h5 class="subject-title">
                        标的
                        <span
                          class="subject-desc"
                          v-if="subject.subjectContent"
                        >
                          {{ subject.subjectContent }}
                        </span>
                        <span class="subject-desc" v-else>未命名标的</span>
                      </h5>
                    </div>
                    <div class="subject-details">
                      <div class="detail-item">
                        <span class="label">所属项目</span>
                        <span class="value">
                          {{ subject.projectName || '-' }}
                        </span>
                      </div>
                      <div class="detail-item">
                        <span class="label">含税单价</span>
                        <span class="value amount">
                          {{ subject.taxAmount || 0 }}
                          <em>万</em>
                        </span>
                      </div>
                      <div class="detail-item">
                        <span class="label">税率</span>
                        <span class="value">{{ subject.taxRate || 0 }}%</span>
                      </div>
                      <div class="detail-item" v-if="subject.quantity">
                        <span class="label">数量</span>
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
                      <el-button
                        type="primary"
                        plain
                        size="small"
                        @click="handleAddNode(row, subject)"
                      >
                        添加节点
                      </el-button>
                    </div>
                    <vxe-table
                      v-if="
                        subject.subjectNodeList &&
                        subject.subjectNodeList.length > 0
                      "
                      :data="subject.subjectNodeList"
                      border="none"
                      stripe
                      :column-config="{ resizable: true }"
                      :row-config="{ isHover: true }"
                      align="left"
                      header-align="left"
                      size="mini"
                      :row-class-name="getNodeRowClassName"
                    >
                      <vxe-column
                        field="nodeName"
                        title="节点名称"
                        min-width="220"
                      >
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
                        v-if="
                          row.contractNature === ContractNatureEnum.RECEIVABLE
                        "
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
                            :type="
                              node.completeNodeInvoice ? 'success' : 'danger'
                            "
                            size="small"
                          >
                            {{ node.completeNodeInvoice ? '是' : '否' }}
                          </Tag>
                        </template>
                      </vxe-column>
                      <vxe-column title="收支信息" min-width="240">
                        <template #header>
                          <div class="payment-info-header">
                            <span class="w-[120px]">时间</span>
                            <span class="flex-1">金额（万）</span>
                          </div>
                        </template>
                        <template #default="{ row: node }">
                          <div
                            v-if="
                              !node.paymentInfos ||
                              node.paymentInfos.length === 0
                            "
                            class="payment-empty"
                          >
                            —
                          </div>
                          <div v-else class="payment-list">
                            <div
                              v-for="(item, idx) in node.paymentInfos"
                              :key="idx"
                              class="payment-row"
                            >
                              <span class="payment-date">{{ item.date }}</span>
                              <span class="payment-amount amount">
                                {{ item.amount }}
                              </span>
                            </div>
                          </div>
                        </template>
                      </vxe-column>
                      <vxe-column
                        field="taxValidNodeAmount"
                        title="收入总额"
                        min-width="120"
                        sortable
                        v-if="
                          row.contractNature === ContractNatureEnum.RECEIVABLE
                        "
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
                      <vxe-column
                        field="nodeStatus"
                        title="节点状态"
                        width="120"
                      >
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
                                row.contractNature ===
                                ContractNatureEnum.RECEIVABLE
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
                                row.contractNature ===
                                ContractNatureEnum.RECEIVABLE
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
            <span class="mono-text">
              {{ row.projectNumbers }}
            </span>
          </template>

          <template #contractNumber="{ row }">
            <span class="mono-text">{{ row.contractNumber || '—' }}</span>
          </template>

          <template #contractName="{ row }">
            <span class="contract-name">{{ row.contractName || '—' }}</span>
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

          <template #favorite="{ row }">
            <el-tooltip
              v-if="isFavorite(row.id)"
              content="已收藏"
              placement="top"
            >
              <span class="favorite-star is-favorited">
                <el-icon :size="16">
                  <StarFilled />
                </el-icon>
              </span>
            </el-tooltip>
          </template>

          <template #action="{ row }">
            <el-button
              class="favorite-btn"
              :class="{ 'is-favorited': isFavorite(row.id) }"
              :type="isFavorite(row.id) ? 'warning' : 'primary'"
              link
              size="small"
              :loading="favoriteLoadingIds.has(row.id)"
              @click.stop="handleToggleFavorite(row)"
            >
              {{ isFavorite(row.id) ? '取消收藏' : '收藏' }}
            </el-button>
            <el-button
              type="primary"
              link
              size="small"
              @click="handleView(row)"
            >
              查看
            </el-button>
            <el-button
              type="primary"
              link
              size="small"
              @click="handleEdit(row)"
              :loading="row.editLoading"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
              :loading="row.deleteLoading"
            >
              删除
            </el-button>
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
    </div>

    <div class="dialog-host">
      <!-- 合同详情弹窗 -->
      <ContractDetailDialog
        v-model:visible="detailDialogVisible"
        :contract-id="detailContractId"
        :preview="detailPreview"
      />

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
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  cancelContractFavoriteApi,
  collectContractFavoriteApi,
  ContractFavoriteItem,
  ContractListItem,
  ContractListRequest,
  ContractNatureEnum,
  ContractNode,
  deleteContractApi,
  deleteContractNodeApi,
  getContractDetailApi,
  getContractFavoritePageApi,
  getContractListApi,
  NodeStatusEnum,
  receiveInvoiceApi,
} from '@bizOps/api/contract'
import { StarFilled } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import { VxeGridInstance, VxeGridProps } from 'vxe-table'

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Pagination, Tag } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import AppropriationRequestDialog from './AppropriationRequestDialog.vue'
import ContractDetailDialog from './ContractDetailDialog.vue'
import ContractNodeDialog from './ContractNodeDialog.vue'
import FundsResultDialog from './FundsResultDialog.vue'
import InvoiceApplicationDialog from './InvoiceApplicationDialog.vue'
import ReceiptNoticeDialog from './ReceiptNoticeDialog.vue'

const userStore = useUserStore()
const xTable = ref<VxeGridInstance>()
const tableContainer = ref<HTMLElement>()
const { height: tableContainerHeight } = useElementSize(tableContainer)
const gridHeight = computed(() =>
  Math.max(Math.floor(tableContainerHeight.value || 0), 200)
)

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const searchParams = ref<
  Partial<ContractListRequest> & { onlyFavorite?: boolean }
>({})

/** 当前用户已收藏的合同 ID 集合 */
const favoriteContractIds = ref<Set<string>>(new Set())
/** 收藏操作 loading 中的合同 ID */
const favoriteLoadingIds = reactive(new Set<string>())
/** 是否仅展示收藏列表 */
const onlyFavorite = computed(() => Boolean(searchParams.value.onlyFavorite))

const isFavorite = (contractId?: string) => {
  if (!contractId) return false
  return favoriteContractIds.value.has(String(contractId))
}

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

// 合同详情弹窗
const detailDialogVisible = ref(false)
const detailContractId = ref('')
const detailPreview = ref<ContractListItem | null>(null)

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    currentContractId.value = ''
    currentNodeData.value = undefined
    current.value = 1
    pageSize.value = 10
    await Promise.all([loadFavoriteIds(), updateTable()])
  })
  eventbus.$on(
    'searchContract',
    async (
      params: Partial<ContractListRequest> & { onlyFavorite?: boolean }
    ) => {
      searchParams.value = params
      current.value = 1
      await updateTable()
    }
  )
  eventbus.$on('refreshContractDetails', refreshContractDetails)
  await Promise.all([loadFavoriteIds(), updateTable()])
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

/**
 * 拉取全部收藏合同 ID（用于列表高亮与星标状态）
 * @author luoyt
 */
const loadFavoriteIds = async () => {
  try {
    const ids = new Set<string>()
    let page = 1
    const size = 200
    let totalCount = Infinity

    while (ids.size < totalCount) {
      const { status, info } = await getContractFavoritePageApi({
        current: page,
        size,
      })
      if (!status || !info) break

      const records = info.records || []
      totalCount = Number(info.total || 0)
      records.forEach((item: ContractFavoriteItem) => {
        if (item.contractId) {
          ids.add(String(item.contractId))
        }
      })

      if (records.length === 0 || records.length < size) break
      page += 1
      // 安全上限，避免异常分页死循环
      if (page > 50) break
    }

    favoriteContractIds.value = ids
  } catch (error) {
    console.error('获取合同收藏列表失败:', error)
  }
}

/**
 * 将收藏 VO 映射为合同列表行结构
 * @author luoyt
 */
const mapFavoriteToListItem = (
  item: ContractFavoriteItem
): ContractListItem => {
  return {
    id: String(item.contractId || ''),
    contractName: item.contractName || '',
    contractNumber: item.contractNumber || '',
    counterpartyUnit: item.counterpartyUnit || '',
    totalAmountIncludingTax: 0,
    taxRate: 0,
    contractNature: item.contractNature as any,
    signingDate: item.signingDate || '',
    procurementMethod: item.procurementMethod || '',
    projectName: '',
    contractHandlerId: item.contractHandlerId || '',
    createTime: item.favoritedAt || '',
    updateTime: item.favoritedAt || '',
    favoritedAt: item.favoritedAt,
    favoriteId: item.favoriteId,
    isFavorite: true,
  }
}

const updateTable = async () => {
  tableLoading.value = true
  try {
    if (onlyFavorite.value) {
      const { status, info } = await getContractFavoritePageApi({
        current: current.value,
        size: pageSize.value,
        contractNumber: searchParams.value.contractNumber,
      })
      if (status && info) {
        const records = (info.records || []).map(mapFavoriteToListItem)
        tableData.value = records
        total.value = Number(info.total || 0)
        // 同步当前页收藏状态
        const nextIds = new Set(favoriteContractIds.value)
        records.forEach((row) => {
          if (row.id) nextIds.add(String(row.id))
        })
        favoriteContractIds.value = nextIds
      }
      return
    }

    const { onlyFavorite: _onlyFavorite, ...listParams } = searchParams.value
    const { status, info } = await getContractListApi({
      page: current.value,
      size: pageSize.value,
      ...listParams,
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
 * 收藏 / 取消收藏
 * @author luoyt
 */
const handleToggleFavorite = async (row: ContractListItem) => {
  const contractId = String(row.id || '')
  if (!contractId) {
    ElMessage.error('合同ID不能为空')
    return
  }
  if (favoriteLoadingIds.has(contractId)) return

  const favorited = isFavorite(contractId)
  favoriteLoadingIds.add(contractId)
  try {
    const { status } = favorited
      ? await cancelContractFavoriteApi(contractId)
      : await collectContractFavoriteApi(contractId)

    if (!status) return

    const nextIds = new Set(favoriteContractIds.value)
    if (favorited) {
      nextIds.delete(contractId)
      ElMessage.success('已取消收藏')
      // 仅看收藏时，取消后从当前列表移除
      if (onlyFavorite.value) {
        tableData.value = tableData.value.filter(
          (item) => String(item.id) !== contractId
        )
        total.value = Math.max(0, total.value - 1)
      }
    } else {
      nextIds.add(contractId)
      ElMessage.success('收藏成功')
    }
    favoriteContractIds.value = nextIds
  } catch (error) {
    console.error('切换合同收藏失败:', error)
    ElMessage.error(favorited ? '取消收藏失败' : '收藏失败')
  } finally {
    favoriteLoadingIds.delete(contractId)
  }
}

/**
 * 查看合同详情
 */
const handleView = (row: ContractListItem) => {
  detailPreview.value = row
  detailContractId.value = row.id
  detailDialogVisible.value = true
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
const gridOptions = computed<VxeGridProps>(() => {
  // 读取收藏集合，确保星标变化后行高亮同步刷新
  const favoriteIds = favoriteContractIds.value

  return {
    border: 'none',
    stripe: true,
    showOverflow: true,
    showHeaderOverflow: true,
    height: gridHeight.value,
    autoResize: true,
    data: tableData.value,
    rowConfig: {
      isCurrent: true,
      isHover: true,
      useKey: true,
      height: 40,
    },
    rowClassName: ({ row }: { row: ContractListItem }) =>
      favoriteIds.has(String(row.id)) ? 'favorite-row' : '',
    columnConfig: { resizable: true },
    scrollY: { enabled: true, gt: 0 },
    loading: tableLoading.value,
    sortConfig: { trigger: 'cell' },
    expandConfig: onlyFavorite.value
      ? {
          trigger: 'cell' as const,
          lazy: true,
          loadMethod: async ({ row }: { row: ContractListItem }) => {
            // 收藏列表字段较少，展开时补拉合同详情以展示标的与节点
            if (row.subjectList && row.subjectList.length > 0) return
            if (!row.id) return
            try {
              const { status, info } = await getContractDetailApi(row.id)
              if (status && info) {
                Object.assign(row, {
                  ...info,
                  subjectList: info.subjectList || [],
                })
              }
            } catch (error) {
              console.error('展开收藏合同详情失败:', error)
            }
          },
        }
      : {
          trigger: 'cell' as const,
        },
    align: 'left',
    headerAlign: 'left',
    size: 'mini',
    columns: [
      {
        type: 'expand',
        title: '序号',
        width: 80,
        fixed: 'left',
        slots: { content: 'expand_content', default: 'expand_seq' },
      },
      {
        field: 'favorite',
        title: '',
        width: 44,
        fixed: 'left',
        align: 'center',
        slots: { default: 'favorite' },
      },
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
      {
        field: 'contractName',
        title: '合同名称',
        minWidth: 200,
        slots: { default: 'contractName' },
      },
      {
        field: 'contractNumber',
        title: '合同编号',
        minWidth: 150,
        slots: { default: 'contractNumber' },
      },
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
        minWidth: 80,
        slots: { default: 'taxRates' },
      },
      {
        field: 'contractNature',
        title: '合同类型',
        minWidth: 110,
        slots: { default: 'contractNature' },
      },
      { field: 'signingDate', title: '签约日期', minWidth: 120 },
      {
        field: 'contractHandlerId',
        title: '经办人',
        minWidth: 100,
        slots: { default: 'contractHandlerId' },
      },
      { field: 'procurementMethod', title: '采购方式', minWidth: 110 },
      {
        field: 'taxValidNodeAmount',
        title: '累计收/付(万)',
        minWidth: 120,
        slots: { default: 'taxValidNodeAmount' },
      },
      {
        field: 'accumulatedRatio',
        title: '累计比例',
        minWidth: 100,
        slots: { default: 'accumulatedRatio' },
      },
      {
        field: 'systemNode',
        title: '读取计划',
        minWidth: 90,
        slots: { default: 'systemNode' },
      },
      {
        title: '操作',
        width: 220,
        fixed: 'right',
        align: 'left',
        slots: { default: 'action' },
      },
    ],
  }
})
</script>

<style lang="scss" scoped>
.table-wrap {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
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

.table-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding: 2px 6px 0;
  background: transparent;
}

.dialog-host {
  position: fixed;
  width: 0;
  height: 0;
  overflow: visible;
  z-index: 2000;
}

.expand-seq {
  display: inline-block;
  min-width: 1.2em;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--text-regular);
}

.mono-text {
  font-family: 'Consolas', 'SF Mono', 'Cascadia Mono', monospace;
  font-size: 12px;
  letter-spacing: 0.02em;
  color: var(--text-regular);
}

.contract-name {
  font-weight: 600;
  color: var(--text-primary);
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
  background-color: transparent !important;
}

:deep(.vxe-table--header-wrapper),
:deep(.vxe-table--header) {
  background-color: transparent !important;
}

:deep(.vxe-table) {
  font-size: 13px;
  color: var(--text-primary);
  background-color: transparent;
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

:deep(.vxe-body--row.row--hover),
:deep(.vxe-body--row.row--current) {
  background-color: var(--fill-light) !important;
}

/*
 * 收藏行底色：写在单元格上，并覆盖左右固定列区域。
 * 固定列是独立层，行级渐变会被其默认底色挡住，故改用统一半透明色。
 */
:deep(.vxe-body--row.favorite-row),
:deep(.vxe-table--fixed-left-wrapper .vxe-body--row.favorite-row),
:deep(.vxe-table--fixed-right-wrapper .vxe-body--row.favorite-row) {
  background-color: transparent !important;
}

:deep(.vxe-body--row.favorite-row > .vxe-body--column),
:deep(.vxe-body--row.favorite-row > .vxe-body--column.col--fixed),
:deep(
  .vxe-table--fixed-left-wrapper .vxe-body--row.favorite-row > .vxe-body--column
),
:deep(
  .vxe-table--fixed-right-wrapper
    .vxe-body--row.favorite-row
    > .vxe-body--column
) {
  background-color: rgba(251, 191, 36, 0.12) !important;
}

:deep(
  .vxe-table--fixed-left-wrapper
    .vxe-body--row.favorite-row
    > .vxe-body--column:first-child
) {
  box-shadow: inset 3px 0 0 #f59e0b;
}

:deep(
  .vxe-table--stripe .vxe-body--row.favorite-row.row--stripe > .vxe-body--column
),
:deep(
  .vxe-table--fixed-left-wrapper
    .vxe-body--row.favorite-row.row--stripe
    > .vxe-body--column
),
:deep(
  .vxe-table--fixed-right-wrapper
    .vxe-body--row.favorite-row.row--stripe
    > .vxe-body--column
) {
  background-color: rgba(251, 191, 36, 0.14) !important;
}

:deep(.vxe-body--row.favorite-row.row--hover > .vxe-body--column),
:deep(.vxe-body--row.favorite-row.row--current > .vxe-body--column),
:deep(
  .vxe-table--fixed-left-wrapper
    .vxe-body--row.favorite-row.row--hover
    > .vxe-body--column
),
:deep(
  .vxe-table--fixed-left-wrapper
    .vxe-body--row.favorite-row.row--current
    > .vxe-body--column
),
:deep(
  .vxe-table--fixed-right-wrapper
    .vxe-body--row.favorite-row.row--hover
    > .vxe-body--column
),
:deep(
  .vxe-table--fixed-right-wrapper
    .vxe-body--row.favorite-row.row--current
    > .vxe-body--column
) {
  background-color: rgba(251, 191, 36, 0.2) !important;
}

.favorite-star.is-favorited {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #f59e0b;
  line-height: 1;
}

.favorite-btn.is-favorited {
  font-weight: 600;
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

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  padding: 8px 14px;
  border-top: 1px solid var(--border-dark);
  background: transparent;
}

.amount {
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--primary-color);

  em {
    margin-left: 2px;
    font-style: normal;
    font-weight: 400;
    font-size: 11px;
    color: var(--text-regular);
  }
}

.payment-info-header {
  display: flex;
  align-items: center;
  width: 100%;
  font-size: 12px;
  color: var(--text-regular);
  white-space: nowrap;
}

.payment-empty {
  color: var(--text-placeholder);
}

.payment-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.payment-row {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.4;
}

.payment-date {
  width: 120px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--text-regular);
  font-variant-numeric: tabular-nums;
}

.payment-amount {
  flex: 1;
  font-size: 12px;
}

.expand-content {
  margin: 6px 10px 10px;
  padding: 12px 14px 14px;
  background: var(--fill-light);
  border: 1px solid var(--border-dark);
  border-left: 3px solid var(--primary-color);
  border-radius: 0 8px 8px 0;

  .expand-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;

    h4 {
      margin: 0;
      color: var(--text-primary);
      font-size: 13px;
      font-weight: 650;
      letter-spacing: 0.06em;
    }
  }

  .expand-badge {
    display: inline-flex;
    align-items: center;
    padding: 1px 6px;
    border: 1px solid var(--border-dark);
    border-radius: 3px;
    font-size: 11px;
    line-height: 1.4;
    color: var(--text-regular);
    background: var(--fill-dark);
    letter-spacing: 0.04em;
  }

  .subjects-container {
    display: flex;
    flex-direction: column;
    gap: 10px;

    .subject-item {
      padding: 12px 14px;
      background: var(--fill-dark);
      border-radius: 6px;
      border: 1px solid var(--border-dark);

      .subject-info {
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border-lighter, var(--border-dark));
      }

      .subject-title-row {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 10px;
      }

      .subject-index {
        font-family: 'Consolas', 'SF Mono', 'Cascadia Mono', monospace;
        font-size: 12px;
        font-weight: 700;
        color: var(--primary-color);
        letter-spacing: 0.04em;
      }

      .subject-title {
        margin: 0;
        font-size: 13px;
        font-weight: 650;
        color: var(--text-primary);
        letter-spacing: 0.04em;

        .subject-desc {
          margin-left: 6px;
          color: var(--text-regular);
          font-weight: 400;
          letter-spacing: 0;
        }
      }

      .subject-details {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 24px;

        .detail-item {
          display: flex;
          align-items: baseline;
          gap: 8px;
          font-size: 12px;
          line-height: 1.4;

          .label {
            color: var(--text-regular);
            flex-shrink: 0;
          }

          .value {
            color: var(--text-primary);
            font-weight: 500;
          }
        }
      }
    }

    .no-subjects {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 24px 16px;
      color: var(--text-placeholder);
      font-size: 13px;
      background: var(--fill-dark);
      border-radius: 6px;
      border: 1px dashed var(--border-dark);
    }
  }

  .nodes-table-container {
    .nodes-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      h5 {
        margin: 0;
        font-size: 12px;
        font-weight: 650;
        color: var(--text-regular);
        letter-spacing: 0.04em;
      }
    }

    .node-actions {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-start;
    }

    :deep(.vxe-table) {
      font-size: 12px;

      .vxe-table--body-wrapper {
        min-height: 40px !important;
      }

      .overdue-row {
        background-color: color-mix(
          in srgb,
          var(--el-color-danger) 8%,
          transparent
        ) !important;

        td {
          color: var(--el-color-danger) !important;
        }
      }
    }

    .overdue-tag {
      color: var(--el-color-danger);
      font-weight: 600;
      margin-left: 4px;
    }

    --vxe-table-body-background-color: transparent !important;
  }

  .no-nodes {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px 16px;
    color: var(--text-placeholder);
    font-size: 13px;
    border-radius: 6px;
    border: 1px dashed var(--border-dark);
  }
}
</style>
