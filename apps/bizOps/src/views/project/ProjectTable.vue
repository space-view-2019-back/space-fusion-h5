<template>
  <div class="table-wrap">
    <div class="table-panel">
      <div class="table-container" ref="tableContainer">
        <vxe-table
          stripe
          border="none"
          show-overflow
          show-header-overflow
          ref="xTable"
          height="100%"
          :data="tableData"
          :row-config="{
            isCurrent: true,
            isHover: true,
            useKey: true,
            keyField: 'id',
            height: 40,
          }"
          :column-config="{ resizable: true }"
          :scroll-y="{ enabled: true, gt: 0 }"
          :loading="tableLoading"
          :sort-config="{ trigger: 'cell' }"
          align="left"
          header-align="left"
          size="mini"
        >
          <vxe-column type="seq" width="70" fixed="left" title="序号" />
          <vxe-column field="id" title="系统编号" min-width="180" />
          <vxe-column field="projectName" title="项目全称" min-width="200" />
          <vxe-column field="projectNumber" title="项目名称" min-width="150" />
          <vxe-column field="projectType" title="项目类型" min-width="120">
            <template #default="{ row }">
              {{ formatProjectType(row.projectType) }}
            </template>
          </vxe-column>
          <vxe-column field="businessType" title="业务类型" min-width="160">
            <template #default="{ row }">
              {{ formatBusinessType(row.businessType) }}
            </template>
          </vxe-column>
          <vxe-column field="projectTypeAttr" title="类型属性" min-width="100">
            <template #default="{ row }">
              {{ formatProjectTypeAttr(row.projectTypeAttr) }}
            </template>
          </vxe-column>
          <vxe-column field="projectCategory" title="项目类别" min-width="120">
            <template #default="{ row }">
              {{ formatProjectCategory(row.projectCategory) }}
            </template>
          </vxe-column>
          <vxe-column
            field="undertakingUnit"
            title="承研单位"
            min-width="160"
          />
          <vxe-column field="fundingChannel" title="经费渠道" min-width="120" />
          <vxe-column
            field="budgetEstimate"
            title="经费概算(万元)"
            min-width="130"
          />
          <vxe-column
            field="estimatedTotalCost"
            title="预计总成本(万元)"
            min-width="140"
          />
          <vxe-column field="taskSourceList" title="任务来源" min-width="160">
            <template #default="{ row }">
              {{
                Array.isArray(row.taskSourceList)
                  ? row.taskSourceList.join('、')
                  : row.taskSourceList || '--'
              }}
            </template>
          </vxe-column>
          <vxe-column
            field="projectLeaderId"
            title="项目负责人"
            min-width="120"
          >
            <template #default="{ row }">
              {{ getLeaderName(row.projectLeaderId) || '—' }}
            </template>
          </vxe-column>
          <vxe-column field="devStartDate" title="研制开始" min-width="120" />
          <vxe-column field="devEndDate" title="研制结束" min-width="120" />
          <vxe-column
            field="devDurationDays"
            title="时长(天)"
            min-width="100"
          />
          <vxe-column field="startTime" title="启动时间" min-width="120" />
          <vxe-column field="creationDate" title="创建日期" min-width="120" />
          <vxe-column field="versionId" title="版本号" min-width="180" />
          <vxe-column field="updatedAt" title="更新时间" min-width="180" />
          <vxe-column title="操作" width="280" fixed="right" align="center">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="handleView(row)"
              >
                查看
              </el-button>
              <el-button
                type="success"
                link
                size="small"
                @click="handleApprovalDetail(row)"
                :loading="row.approvalDetailLoading"
                v-if="row.processId"
              >
                审批详情
              </el-button>
              <el-button
                type="primary"
                link
                size="small"
                @click="handleVersionList(row, VersionTypeEnum.PROJECT_INFO)"
                :loading="row.versionDetailLoading"
              >
                版本列表
              </el-button>
              <el-button
                v-if="isMarketExpansionProject(row)"
                type="warning"
                link
                size="small"
                @click="handleConvertToOrder(row)"
              >
                签约转化
              </el-button>
              <el-button
                type="primary"
                link
                size="small"
                @click="handleEdit(row)"
                :disabled="row.processLock"
              >
                编辑
              </el-button>
              <el-button
                type="danger"
                link
                size="small"
                @click="handleDelete(row)"
                :loading="row.deleteLoading"
                :disabled="row.processLock"
              >
                删除
              </el-button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 审批信息对话框 -->
    <Dialog
      v-model:visible="approvalInfoDialogVisible"
      :title="`审批信息（${deleteRowData?.projectName}）`"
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
        <el-button @click="approvalInfoDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmApprovalInfo">
          确定
        </el-button>
      </template>
    </Dialog>

    <ProjectDetailDialog
      v-model:visible="detailDialogVisible"
      :project-id="detailProjectId"
      :preview="detailPreview"
    />
    <ApprovalDetailDialog />
    <VersionListDialog />
  </div>
</template>

<script lang="ts" setup>
import {
  getDataVersionListApi,
  VersionTypeEnum,
} from '@bizOps/api/data-version'
import { getProcessDetailApi } from '@bizOps/api/process'
import {
  applyEstablishedProjectApi,
  deleteProjectApi,
  getProjectListApi,
  ProjectListItem,
} from '@bizOps/api/project'
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { NodeType, ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { CustomFormItem, Dialog, Form, UserSelectSearch } from '@monorepo/ui'

import { useAppStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import ApprovalDetailDialog from './ApprovalDetailDialog.vue'
import ProjectDetailDialog from './ProjectDetailDialog.vue'
import {
  formatBusinessType,
  formatProjectCategory,
  formatProjectType,
  formatProjectTypeAttr,
} from './projectFieldDisplay'
import VersionListDialog from './VersionListDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

/** 一次拉取上限，配合虚拟滚动 */
const LIST_PAGE_SIZE = 10000
const total = ref(0)
const searchParams = reactive({
  projectQuery: '',
  projectType: null as number | null,
  businessType: null as number | null,
  projectTypeAttr: null as number | null,
  projectCategory: null as number | null,
  fundingChannel: '',
  projectLeaderId: null as string | number | null,
})

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchProject', async (val?: any) => {
    if (val && typeof val === 'object') {
      searchParams.projectQuery = val.projectQuery || ''
      searchParams.projectType = val.projectType ?? null
      searchParams.businessType = val.businessType ?? null
      searchParams.projectTypeAttr = val.projectTypeAttr ?? null
      searchParams.projectCategory = val.projectCategory ?? null
      searchParams.fundingChannel = val.fundingChannel || ''
      searchParams.projectLeaderId = val.projectLeaderId ?? null
    } else if (typeof val === 'string') {
      searchParams.projectQuery = val
    }
    await updateTable()
  })
  await updateTable()
})

onUnmounted(() => {
  eventbus.$off('queryTable')
  eventbus.$off('searchProject')
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const tableData = ref<ProjectListItem[]>([])
const updateTable = async () => {
  tableLoading.value = true
  try {
    const { status, info } = await getProjectListApi({
      current: 1,
      size: LIST_PAGE_SIZE,
      projectQuery: searchParams.projectQuery || undefined,
      projectType: searchParams.projectType ?? undefined,
      businessType: searchParams.businessType ?? undefined,
      projectTypeAttr: searchParams.projectTypeAttr ?? undefined,
      projectCategory: searchParams.projectCategory ?? undefined,
      fundingChannel: searchParams.fundingChannel || undefined,
      projectLeaderId: searchParams.projectLeaderId ?? undefined,
    })
    if (status) {
      tableData.value = info.records || []
      total.value = info.total ?? tableData.value.length
      emitSummary()
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

const emitSummary = () => {
  const rows = tableData.value || []
  const budget = rows.reduce(
    (sum, row) => sum + (Number(row.budgetEstimate) || 0),
    0
  )
  const cost = rows.reduce(
    (sum, row) => sum + (Number(row.estimatedTotalCost) || 0),
    0
  )
  eventbus.$emit('projectListSummary', {
    count: total.value,
    budget: Math.round(budget * 10) / 10,
    cost: Math.round(cost * 10) / 10,
  })
}

const handleApprovalDetail = async (row: any) => {
  row.approvalDetailLoading = true
  try {
    const { status, info } = await getProcessDetailApi(row.processId)
    if (status) {
      eventbus.$emit('openApprovalDetailDialog', {
        processInfo: {
          processId: row.processId,
          ...info,
        },
        projectName: row.projectName,
      })
    }
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    row.approvalDetailLoading = false
  }
}

const handleVersionList = async (
  row: ProjectListItem | any,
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

/** 项目类型 label 为「市场开拓」时展示转订单 */
const isMarketExpansionProject = (row: ProjectListItem) => {
  return formatProjectType(row.projectType) === '市场开拓'
}

/**
 * 转订单研制
 */
const handleConvertToOrder = async (row: ProjectListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定将项目【${row.projectName}】转为订单研制吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '同意',
        cancelButtonText: '取消',
      }
    )
    const { status } = await applyEstablishedProjectApi(row.id)
    if (status) {
      ElMessage.success('转订单成功')
      await updateTable()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('转订单失败:', error)
    }
  }
}

// 项目详情弹窗
const detailDialogVisible = ref(false)
const detailProjectId = ref<string | number>('')
const detailPreview = ref<ProjectListItem | null>(null)

/**
 * 查看项目详情
 */
const handleView = (row: ProjectListItem) => {
  detailPreview.value = row
  detailProjectId.value = row.id
  detailDialogVisible.value = true
}

/**
 * 编辑项目
 */
const handleEdit = async (row: ProjectListItem) => {
  eventbus.$emit('openCreateProjectDialog', {
    row,
    mode: 'edit',
  })
}

/**
 * 删除项目
 */
const deleteRowData = ref<ProjectListItem | null>(null)
const handleDelete = async (row: ProjectListItem) => {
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
      console.error('删除项目失败:', error)
    }
  }
}

/**
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: number) => {
  return userStore.idNicknameMap[leaderId]
}

type TagType = 'primary' | 'success' | 'warning' | 'info' | 'danger'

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
 * 获取流程状态文本
 */
const getStatus = (status: ProcessStatus): string => {
  return ProcessStatusMap[status] || String(status)
}

/**
 * 格式化日期时间
 */
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
}

/**
 * 审批信息对话框相关
 */
const approvalInfoDialogVisible = ref(false)
const configList = ref<any[]>([])
const approvalInfoFormRef = ref()

const getTemplateConfigData = async () => {
  const { status, info } = await getTemplateConfigApi({
    templateType: 5,
    subTemplateType: 502,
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

      const { status } = await deleteProjectApi(deleteParams as any)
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
.table-wrap {
  flex: 1;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: transparent;
  border-radius: 10px;
}

.table-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  height: 100%;
  background: transparent;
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
