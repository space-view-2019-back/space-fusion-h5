<template>
  <div class="table-container" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      height="100%"
      :data="tableData"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :column-config="{ resizable: true }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      :expand-config="expandConfig"
      align="center"
    >
      <vxe-column type="expand" width="60">
        <template #content="{ row }">
          <div class="expand-content">
            <div class="expand-header">
              <h4>节点详情</h4>
            </div>
            <div class="nodes-table-container">
              <vxe-table
                v-if="row.contractNodes && row.contractNodes.length > 0"
                :data="row.contractNodes"
                border="full"
                :column-config="{ resizable: true }"
                align="center"
                size="small"
              >
                <vxe-column field="nodeName" title="节点名称" min-width="180" />
                <vxe-column
                  field="plannedDate"
                  title="计划日期"
                  min-width="120"
                  sortable
                >
                  <template #default="{ row: node }">
                    {{ node.plannedDate || '-' }}
                  </template>
                </vxe-column>
                <vxe-column
                  field="completeEndDate"
                  title="完成时间"
                  min-width="120"
                  sortable
                >
                  <template #default="{ row: node }">
                    {{ node.completeEndDate || '-' }}
                  </template>
                </vxe-column>
                <vxe-column
                  field="nodeAmount"
                  title="节点金额（万元）"
                  min-width="140"
                  sortable
                >
                  <template #default="{ row: node }">
                    <span class="amount">
                      {{ node.nodeAmount }}
                    </span>
                  </template>
                </vxe-column>
                <vxe-column
                  field="responsiblePersonUser"
                  title="责任人"
                  min-width="120"
                >
                  <template #default="{ row: node }">
                    <Tag type="primary" effect="plain" size="small">
                      {{ node.responsiblePersonUser || '未知' }}
                    </Tag>
                  </template>
                </vxe-column>
                <vxe-column field="versionId" title="版本号" min-width="180" />
                <vxe-column title="操作" min-width="150" fixed="right">
                  <template #default="{ row: node }">
                    <div class="node-actions">
                      <Button
                        type="primary"
                        link
                        size="small"
                        @click="
                          handleVersionList(
                            node,
                            VersionTypeEnum.RECEIVABLE_PLAN_NODE
                          )
                        "
                        :loading="node.versionDetailLoading"
                      >
                        版本列表
                      </Button>
                      <Button
                        type="primary"
                        link
                        size="small"
                        @click="handleEditNode(row)"
                        :disabled="row.processLock"
                      >
                        编辑
                      </Button>
                      <Button
                        type="danger"
                        link
                        size="small"
                        @click="handleDeleteNode(row, node)"
                        :disabled="row.processLock"
                      >
                        删除
                      </Button>
                    </div>
                  </template>
                </vxe-column>
              </vxe-table>
              <div v-else class="no-nodes">
                <span>暂无节点信息</span>
              </div>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="schemeName" title="方案名称" min-width="150" />
      <vxe-column field="schemeStartDate" title="开始日期" min-width="120" />
      <vxe-column field="schemeEndDate" title="结束日期" min-width="120" />
      <vxe-column field="projectName" title="所属项目" min-width="100" />
      <vxe-column field="processStatus" title="流程状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="getStatusType(row.processStatus)">
            {{ getStatus(row.processStatus) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="processLock" title="流程锁定" min-width="100">
        <template #default="{ row }">
          <Tag :type="row.processLock ? 'danger' : 'success'">
            {{ row.processLock ? '已锁定' : '未锁定' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="createdBy" title="创建人" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain" size="small">
            {{ getLeaderName(row.createdBy) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="versionId" title="版本号" min-width="180" />
      <vxe-column field="createdAt" title="创建时间" min-width="180" />

      <vxe-column title="操作" min-width="190" fixed="right">
        <template #default="{ row }">
          <Button
            type="success"
            link
            size="small"
            @click="handleApprovalDetail(row)"
            :loading="row.approvalDetailLoading"
          >
            审批详情
          </Button>
          <Button
            type="primary"
            link
            size="small"
            @click="
              handleVersionList(row, VersionTypeEnum.RECEIVABLE_PLAN_MAIN)
            "
            :loading="row.versionDetailLoading"
          >
            版本列表
          </Button>
          <Button
            type="primary"
            link
            @click="handleEdit(row)"
            :loading="row.editLoading"
            :disabled="row.processLock"
          >
            编辑
          </Button>
          <Button
            type="danger"
            link
            @click="handleDelete(row)"
            :loading="row.deleteLoading"
            :disabled="row.processLock"
          >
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
      @change="updateTable"
    />
  </div>

  <!-- 审批信息对话框 -->
  <Dialog
    v-model:visible="approvalInfoDialogVisible"
    :title="`审批信息（${deleteRowData?.schemeName}）`"
    width="800px"
    class="approval-info-dialog"
    :close-on-click-modal="false"
  >
    <div class="max-h-[calc(60vh)] overflow-y-auto pl-6">
      <Form ref="approvalInfoFormRef" :model="configList">
        <template v-for="(item, index) in configList" :key="item.id">
          <CustomFormItem
            showType="dialog"
            form-type=""
            :prop="item.required ? `${index}.value` : ''"
            :label="item.nodeName"
            :rules="
              item.required
                ? [
                    {
                      required: true,
                      message: '请选择',
                      validator: getValidator(item),
                    },
                  ]
                : []
            "
          >
            <UserSelectSearch
              :disabled="
                !(
                  item.nodeType == NodeType.APPROVER_SINGLE ||
                  item.nodeType == NodeType.APPROVER_MULTIPLE ||
                  item.nodeType == NodeType.CC_USER
                )
              "
              v-model="item.value"
              :options="userStore.userList"
              :inputFull="true"
              :userDialogTitle="item.nodeName"
              :Base="{ userNicknameMap: userStore.idNicknameMap }"
              @update:model-value="validateField(item, index)"
            />
          </CustomFormItem>
        </template>
      </Form>
    </div>
    <template #footer>
      <Button @click="approvalInfoDialogVisible = false" type="primary" link>
        取消
      </Button>
      <Button type="primary" @click="handleConfirmApprovalInfo">确定</Button>
    </template>
  </Dialog>

  <ApprovalDetailDialog />
  <VersionListDialog />
</template>

<script lang="ts" setup>
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance, VxeTablePropTypes } from 'vxe-table'

import { onMounted, onUnmounted, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  Pagination,
  Tag,
  UserSelectSearch,
} from '@monorepo/ui'

import { getDataVersionListApi, VersionTypeEnum } from '@/api/data-version'
import { getProcessDetailApi } from '@/api/process'
import {
  deleteRevenueSchemeApi,
  getRevenueSchemeDetailApi,
  getRevenueSchemeListApi,
} from '@/api/revenueScheme'
import { useAppStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import ApprovalDetailDialog from './ApprovalDetailDialog.vue'
import VersionListDialog from './VersionListDialog.vue'

interface RevenueSchemeItem {
  id: string
  schemeName: string
  schemeStartDate: string
  schemeEndDate: string
  createdAt: string
  createdBy: string
  projectIds: string
  versionId?: string
  processStatus: number
  processLock: boolean
  editLoading?: boolean
  deleteLoading?: boolean
  processId: string
  [key: string]: any
}

enum NodeType {
  // 0 - 提交  表示节点类型为提交者，通常是流程的发起人。者
  SUBMITTER = 0,

  // 1 - 审批人（单选）表示节点类型为单选审批人，流程中只有一个审批人。
  APPROVER_SINGLE = 1,

  // 2 - 审批人（多选）表示节点类型为多选审批人，流程中有多个审批人。
  APPROVER_MULTIPLE = 2,

  // 3 - 审批人（默认单）表示节点类型为默认单个审批人，系统根据默认规则自动选择一个审批人。
  APPROVER_DEFAULT_SINGLE = 3,
  // 4- 抄送人（多选）表示节点类型为抄送人，无实际意义，不参与审批,追加在流程最后面
  CC_USER = 4,
}

const appStore = useAppStore()
const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const searchParams = ref<any>({})

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchPlanningTracking', async (params: any) => {
    searchParams.value = params
    current.value = 1
    await updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryTable')
  eventbus.$off('searchPlanningTracking')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<RevenueSchemeItem[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getRevenueSchemeListApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    } as any)
    if (status) {
      tableData.value = info.records
      total.value = info.total
    }
  } catch (error) {
    console.error('获取收入方案列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const handleApprovalDetail = async (row: RevenueSchemeItem) => {
  row.approvalDetailLoading = true
  try {
    const { status, info } = await getProcessDetailApi(row.processId)
    if (status) {
      eventbus.$emit('openApprovalDetailDialog', {
        processInfo: {
          processId: row.processId,
          ...info,
        },
        schemeName: row.schemeName,
      })
    }
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    row.approvalDetailLoading = false
  }
}

const handleVersionList = async (
  row: RevenueSchemeItem | any,
  versionType: VersionTypeEnum
) => {
  row.versionDetailLoading = true
  try {
    const { status, info } = await getDataVersionListApi({
      dataId: row.id,
      current: 1,
      size: 10,
    })
    if (status) {
      eventbus.$emit('openVersionListDialog', {
        id: row.id,
        info: info,
        versionType,
      })
    }
  } catch (error) {
    console.error('获取版本详情失败:', error)
  } finally {
    row.versionDetailLoading = false
  }
}

/**
 * 编辑收入方案
 */
const handleEdit = async (row: RevenueSchemeItem) => {
  try {
    row.editLoading = true
    // 加载详情数据
    const { status, info } = await getRevenueSchemeDetailApi(row.id)
    if (status) {
      // 将节点数据加入到row中
      const editData = {
        ...row,
        contractNodes: info,
      }
      eventbus.$emit('openCreatePlanningTrackingDialog', {
        row: cloneDeep(editData),
        mode: 'edit',
      })
    }
  } finally {
    row.editLoading = false
  }
}

/**
 * 编辑节点（实际是编辑整个方案）
 */
const handleEditNode = async (row: RevenueSchemeItem) => {
  if (row.processLock) {
    ElMessage.warning('流程已锁定，无法编辑')
    return
  }
  // 触发编辑方案
  await handleEdit(row)
}

/**
 * 删除节点（实际是编辑方案并移除指定节点）
 */
const handleDeleteNode = async (row: RevenueSchemeItem, node: any) => {
  if (row.processLock) {
    ElMessage.warning('流程已锁定，无法删除')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除节点【${node.nodeName}】吗？删除后需要保存方案才会生效。`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    // 执行编辑方案操作，但移除当前节点
    row.editLoading = true
    try {
      // 加载完整的方案详情
      const { status, info } = await getRevenueSchemeDetailApi(row.id)
      if (status) {
        // 过滤掉要删除的节点
        const filteredNodes = info.filter((n: any) => n.nodeId !== node.nodeId)

        // 打开编辑对话框，传入移除节点后的数据
        const editData = {
          ...row,
          contractNodes: filteredNodes,
        }

        eventbus.$emit('openCreatePlanningTrackingDialog', {
          row: cloneDeep(editData),
          mode: 'edit',
          isDeleteNode: true,
        })

        ElMessage.info('请在编辑对话框中确认保存以完成删除')
      }
    } finally {
      row.editLoading = false
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除节点失败:', error)
    }
  }
}

/**
 * 删除收入方案
 */
const deleteRowData = ref<RevenueSchemeItem | null>(null)
const handleDelete = async (row: RevenueSchemeItem) => {
  try {
    deleteRowData.value = row
    row.deleteLoading = true
    try {
      // 获取审批信息配置
      approvalInfoDialogVisible.value = true
      await getTemplateConfigData()
    } catch (error) {
      console.error('获取审批信息失败:', error)
    } finally {
      row.deleteLoading = false
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除收入方案失败:', error)
    }
  }
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

/**
 * 获取流程状态文本
 */
const getStatus = (status: ProcessStatus): string => {
  return ProcessStatusMap[status] || String(status)
}

const getStatusType = (status: ProcessStatus): TagType => {
  const statusTypeMap: Record<ProcessStatus, TagType> = {
    [ProcessStatus.COMPLETED]: 'success',
    [ProcessStatus.REJECTED]: 'danger',
    [ProcessStatus.IN_PROGRESS]: 'primary',
    [ProcessStatus.UN_START]: 'info',
    [ProcessStatus.REVOKED]: 'warning',
  }
  return statusTypeMap[status] || 'warning'
}
/**
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: string | number) => {
  return userStore.idNicknameMap[leaderId] || '未知'
}

/**
 * 展开配置
 */

const expandConfig = ref<VxeTablePropTypes.ExpandConfig<any>>({
  lazy: true,
  loadMethod({ row }) {
    // 调用接口
    return getRevenueSchemeDetailApi(row.id).then(({ status, info }) => {
      if (status) {
        row.contractNodes = info
      }
    })
  },
})

/**
 * 审批信息对话框相关
 */
const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const approvalInfoFormRef = ref()

const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 501,
    systemId: appStore.systemId,
    loginId: userStore.userInfo!.userId,
  })
  if (status) {
    configList.value = info.map((item: any) => {
      const isMultiple =
        item.nodeType === NodeType.APPROVER_MULTIPLE ||
        item.nodeType === NodeType.CC_USER
      const newItem = {
        ...item,
        value: isMultiple ? [] : '',
      }
      if (item.handleInfos.length > 0) {
        const _handleInfos = item.handleInfos.map((e: any) => e.id)
        newItem.value =
          _handleInfos.length > 1
            ? _handleInfos
            : isMultiple
              ? _handleInfos
              : _handleInfos[0]
      }
      return newItem
    })
  }
}

const getValidator = (item: any) => {
  return (rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    if (
      item.nodeType === NodeType.APPROVER_MULTIPLE ||
      item.nodeType === NodeType.CC_USER
    ) {
      if (Array.isArray(item.value) && item.value?.length) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    } else {
      if (item.value) {
        callback()
      } else {
        callback(new Error('请选择'))
      }
    }
  }
}

const validateField = (item: any, index: number) => {
  setTimeout(() => {
    approvalInfoFormRef.value?.validateField(
      item.required ? `${index}.value` : ''
    )
  }, 50)
}

/**
 * 确认审批信息并删除
 */
const handleConfirmApprovalInfo = async () => {
  if (!approvalInfoFormRef.value) return
  if (!deleteRowData.value) return

  approvalInfoFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      configList.value.forEach((item: any) => {
        item.handleInfos = Array.isArray(item.value)
          ? item.value.map((e: string) => {
              return {
                id: e,
              }
            })
          : [{ id: item.value }]
      })

      const deleteParams = {
        dataId: deleteRowData.value!.id,
        nodeVos: configList.value,
      }

      const { status } = await deleteRevenueSchemeApi(deleteParams)
      if (status) {
        ElMessage.success('删除成功')
        approvalInfoDialogVisible.value = false
        deleteRowData.value = null
        // 刷新表格
        await updateTable()
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.table-container {
  flex: 1;
  overflow: hidden;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-top: 8px;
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
    }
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

.approval-info-dialog {
  :deep(.el-dialog__body) {
    height: auto;
    max-height: calc(60vh - 120px);
    min-height: 300px;
    overflow-y: auto;
    padding: 20px;
  }
}
</style>
