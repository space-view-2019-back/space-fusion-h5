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
      align="center"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="schemeName" title="方案名称" min-width="150" />
      <vxe-column field="templateName" title="预算模板" min-width="140">
        <template #default="{ row }">
          <Tag type="primary" effect="plain">
            {{ row.templateName || '-' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="projectId" title="项目名称" min-width="180">
        <template #default="{ row }">
          {{ projectMap[row.projectId!] }}
        </template>
      </vxe-column>
      <vxe-column field="budgetYear" title="预算年度" min-width="100">
        <template #default="{ row }">
          {{ row.budgetYear || '-' }}
        </template>
      </vxe-column>
      <!-- <vxe-column field="processStatus" title="流程状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="getStatusType(row.processStatus)">
            {{ getStatus(row.processStatus) }}
          </Tag>
        </template>
      </vxe-column> -->
      <vxe-column field="updatedBy" title="更新人" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain" size="small">
            {{ getLeaderName(row.updatedBy) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="versionId" title="版本号" min-width="180" />
      <vxe-column field="updatedAt" title="更新时间" min-width="180" />
      <vxe-column title="操作" min-width="220" fixed="right">
        <template #default="{ row }">
          <!-- <Button
            type="success"
            link
            size="small"
            @click="handleApprovalDetail(row)"
            :loading="row.approvalDetailLoading"
          >
            审批详情
          </Button> -->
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
          <Button type="primary" link size="small" @click="handleEdit(row)">
            编辑
          </Button>

          <Button type="success" link size="small">预算调整申请</Button>

          <Button type="primary" link size="small" @click="handleView(row)">
            查看
          </Button>

          <Button
            type="danger"
            link
            size="small"
            @click="handleDelete(row)"
            :loading="row.deleteLoading"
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
      @change="updateTable(true)"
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

  <BudgetApprovalDetailDialog />
  <VersionListDialog />
</template>

<script lang="ts" setup>
import { BudgetScheme, getBudgetSchemeListApi } from '@bizOps/api/budget-scheme'
import { removeBudgetSchemeApi } from '@bizOps/api/budget-scheme'
import {
  getDataVersionListApi,
  VersionTypeEnum,
} from '@bizOps/api/data-version'
import { VueSelectVO } from '@bizOps/api/model'
import { getProcessDetailApi } from '@bizOps/api/process'
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { NodeType, ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'
import { onBeforeUnmount } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  Pagination,
  Tag,
  UserSelectSearch,
} from '@monorepo/ui'

import { useAppStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import {
  getMockBudgetProcessDetail,
  mapTemplateConfigToFormList,
  MOCK_BUDGET_APPROVAL_TEMPLATE,
} from '../mock/approvalMock'
import BudgetApprovalDetailDialog from './BudgetApprovalDetailDialog.vue'
import VersionListDialog from './VersionListDialog.vue'

const props = defineProps<{
  projectList: VueSelectVO[]
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const searchParams = ref<any>({})
const refreshTimer = ref<number | null>(null)

const projectMap = computed(() => {
  return props.projectList.reduce(
    (acc: Record<string, string>, item: VueSelectVO) => {
      acc[item.value!] = item.label!
      return acc
    },
    {} as Record<string, string>
  )
})

onMounted(async () => {
  eventbus.$on('queryBudgetreportingTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchBudgetReporting', async (params: any) => {
    searchParams.value = params
    current.value = 1
    await updateTable()
  })
  await updateTable()

  // 启动定时刷新，每30秒刷新一次
  refreshTimer.value = setInterval(() => {
    updateTable(false)
  }, 10 * 1000)
})

onBeforeUnmount(() => {
  eventbus.$off('queryBudgetreportingTable')
  eventbus.$off('searchBudgetReporting')

  // 清除定时器
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<BudgetScheme[]>([])
const updateTable = async (hasLoading = true) => {
  if (hasLoading) {
    tableLoading.value = true
  }
  try {
    const { status, info } = await getBudgetSchemeListApi({
      current: current.value,
      size: pageSize.value,
      ...searchParams.value,
    } as any)
    if (status) {
      tableData.value = info.records || []
      total.value = info.total || 0
    }
  } catch (error) {
    console.error('获取预算方案列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const handleApprovalDetail = async (row: BudgetScheme) => {
  row.approvalDetailLoading = true
  try {
    if (row.processId) {
      const { status, info } = await getProcessDetailApi(row.processId)
      if (status) {
        eventbus.$emit('openBudgetApprovalDetailDialog', {
          processInfo: {
            processId: row.processId,
            ...info,
          },
          schemeName: row.schemeName,
        })
        return
      }
    }

    // 无流程或接口失败：用模拟审批详情（对齐合同 demo 时间线）
    ElMessage.info('暂无真实审批流程，已展示模拟审批详情')
    const mockDetail = getMockBudgetProcessDetail({
      schemeName: row.schemeName,
      schemeJson: row.schemeJson,
      projectId: row.projectId,
      budgetTemplateId: (row as any).budgetTemplateId,
      templateName: (row as any).templateName,
      starterId: userStore.userInfo?.userId,
      starterName: userStore.userInfo?.userId
        ? userStore.idNicknameMap?.[userStore.userInfo.userId] || '当前用户'
        : '当前用户',
    })
    eventbus.$emit('openBudgetApprovalDetailDialog', {
      processInfo: {
        processId: row.processId || 'demo-process',
        ...mockDetail,
      },
      schemeName: row.schemeName,
    })
  } catch (error) {
    console.error('获取审批详情失败:', error)
    ElMessage.info('审批详情获取失败，已展示模拟数据')
    const mockDetail = getMockBudgetProcessDetail({
      schemeName: row.schemeName,
      schemeJson: row.schemeJson,
      projectId: row.projectId,
      budgetTemplateId: (row as any).budgetTemplateId,
      templateName: (row as any).templateName,
    })
    eventbus.$emit('openBudgetApprovalDetailDialog', {
      processInfo: {
        processId: row.processId || 'demo-process',
        ...mockDetail,
      },
      schemeName: row.schemeName,
    })
  } finally {
    row.approvalDetailLoading = false
  }
}

const handleVersionList = async (
  row: BudgetScheme | any,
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
 * 编辑预算方案
 */
const handleEdit = async (row: BudgetScheme) => {
  eventbus.$emit('openCreateBudgetReportingDialog', {
    row: cloneDeep(row),
    mode: 'edit',
  })
}

const handleView = async (row: BudgetScheme) => {
  console.log(JSON.parse(row.schemeJson!), 'row.schemeJson')
  eventbus.$emit('openCreateBudgetReportingDialog', {
    row: cloneDeep(row),
    mode: 'view',
  })
}

/**
 * 删除预算方案
 */
const deleteRowData = ref<BudgetScheme | null>(null)
const handleDelete = async (row: BudgetScheme) => {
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
 * 审批信息对话框相关
 */
const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const approvalInfoFormRef = ref()

const getTemplateConfigData = async () => {
  try {
    const { status, info } = await getTemplateConfigApi({
      templateType: 5,
      subTemplateType: 504,
      // 部门预算已移除，审批模板统一走原项目预算分组
      groupKey: 0,
      systemId: appStore.systemId,
      loginId: userStore.userInfo!.userId,
    })
    if (status && Array.isArray(info) && info.length > 0) {
      configList.value = mapTemplateConfigToFormList(info)
      return
    }
  } catch (error) {
    console.warn('获取预算审批配置失败，使用模拟数据:', error)
  }
  ElMessage.info('当前未配置审批模板，已使用模拟审批信息')
  configList.value = mapTemplateConfigToFormList(MOCK_BUDGET_APPROVAL_TEMPLATE)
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
        dataId: deleteRowData.value!.id!,
        nodeVos: configList.value,
      }

      const { status } = await removeBudgetSchemeApi(deleteParams)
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
