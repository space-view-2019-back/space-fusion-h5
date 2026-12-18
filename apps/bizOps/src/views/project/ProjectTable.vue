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
          <vxe-column field="projectName" title="项目名称" min-width="200" />
          <vxe-column field="userName" title="用户" min-width="160" />
          <vxe-column field="projectNumber" title="项目代号" min-width="150" />
          <vxe-column
            field="responsibleDeptName"
            title="责任部门"
            min-width="140"
          >
            <template #default="{ row }">
              {{
                row.responsibleDeptName ||
                row.responsibleDept ||
                getDeptName(row.responsibleDeptId) ||
                '—'
              }}
            </template>
          </vxe-column>
          <vxe-column field="projectLeaderName" title="责任人" min-width="120">
            <template #default="{ row }">
              {{ getLeaderName(row.projectLeaderId) || '—' }}
            </template>
          </vxe-column>
          <vxe-column field="projectStatus" title="进展状态" min-width="120">
            <template #default="{ row }">
              {{ formatProjectStatus(row.projectStatus) }}
            </template>
          </vxe-column>
          <vxe-column field="nextPlan" title="后续工作计划" min-width="200">
            <template #default="{ row }">
              {{ textOrDash(row.nextPlan) }}
            </template>
          </vxe-column>
          <vxe-column
            field="orderAmount"
            title="转订单合同金额(万元)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ formatAmountOrDash(row.orderAmount) }}
            </template>
          </vxe-column>
          <vxe-column field="currentProgress" title="当期主要进展" min-width="200">
            <template #default="{ row }">
              {{ textOrDash(row.currentProgress) }}
            </template>
          </vxe-column>
          <vxe-column
            field="directCost"
            title="直接成本支出(万元)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ formatAmountOrDash(row.directCost) }}
            </template>
          </vxe-column>
          <vxe-column field="laborCost" title="人工支出(万元)" min-width="160">
            <template #default="{ row }">
              {{ formatAmountOrDash(row.laborCost) }}
            </template>
          </vxe-column>
          <vxe-column
            field="indirectCost"
            title="间接分摊支出(万元)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ formatAmountOrDash(row.indirectCost) }}
            </template>
          </vxe-column>
          <vxe-column
            field="totalCost"
            title="实际支出总额(万元)"
            min-width="160"
          >
            <template #default="{ row }">
              {{ formatAmountOrDash(totalCost(row)) }}
            </template>
          </vxe-column>
          <vxe-column title="操作" width="320" fixed="right" align="center">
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
                v-if="isDevelopmentProject(row)"
                type="warning"
                link
                size="small"
                @click="handleApplyEstablished(row)"
              >
                转立项
              </el-button>
              <el-dropdown
                v-if="isInProgress(row)"
                trigger="click"
                @command="(command) => handleRowCommand(command, row)"
              >
                <el-button type="primary" link size="small">更多</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="progress">
                      填报进展
                    </el-dropdown-item>
                    <el-dropdown-item command="order">转订单</el-dropdown-item>
                    <el-dropdown-item command="close">关闭</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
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

      <div class="pagination-container">
        <Pagination
          v-model:current-page="current"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[20, 50, 100]"
          @change="updateTable"
        />
      </div>
    </div>

    <ProjectDetailDialog
      v-model:visible="detailDialogVisible"
      :project-id="detailProjectId"
      :preview="detailPreview"
    />
    <CloseProjectDialog
      v-model:visible="closeDialogVisible"
      :project-id="closeTarget.id"
      :project-name="closeTarget.name"
      :close-type="closeTarget.closeType"
      @success="updateTable"
    />
    <ProjectProgressDialog
      v-model:visible="progressDialogVisible"
      :project-id="progressTarget.id"
      :project-name="progressTarget.name"
      @success="updateTable"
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
  ProjectCloseType,
  ProjectListItem,
} from '@bizOps/api/project'
import { ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { VxeTableInstance } from 'vxe-table'

import { onMounted, onUnmounted, reactive, ref } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

import { Pagination } from '@monorepo/ui'

import { useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { formatAmountOrDash, textOrDash } from '@/utils/project'

import ApprovalDetailDialog from './ApprovalDetailDialog.vue'
import CloseProjectDialog from './CloseProjectDialog.vue'
import ProjectDetailDialog from './ProjectDetailDialog.vue'
import { formatProjectStatus } from './projectFieldDisplay'
import ProjectProgressDialog from './ProjectProgressDialog.vue'
import { useDeptOptions } from './utils/deptOptions'
import { useProjectMenu } from './utils/useProjectMenu'
import VersionListDialog from './VersionListDialog.vue'

const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

/** 分页：默认每页 50 条 */
const current = ref(1)
const pageSize = ref(50)
const total = ref(0)

const projectMenu = useProjectMenu()

const searchParams = reactive({
  projectQuery: '',
  projectType: projectMenu.value?.projectType ?? null,
  projectCategory: null as number | null,
  projectStatus: null as number | null,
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
      searchParams.projectCategory = val.projectCategory ?? null
      searchParams.projectStatus = val.projectStatus ?? null
      searchParams.projectLeaderId = val.projectLeaderId ?? null
      current.value = 1
    } else if (typeof val === 'string') {
      searchParams.projectQuery = val
      current.value = 1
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
      current: current.value,
      size: pageSize.value,
      projectQuery: searchParams.projectQuery || undefined,
      projectType: searchParams.projectType ?? undefined,
      projectCategory: searchParams.projectCategory ?? undefined,
      projectStatus: searchParams.projectStatus ?? undefined,
      projectLeaderId: searchParams.projectLeaderId ?? undefined,
    })
    if (status) {
      tableData.value = info.records || []
      total.value = info.total ?? tableData.value.length
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
  } finally {
    tableLoading.value = false
  }
}

/** 实际支出总额：优先取后端值，否则按直接成本 + 人工支出 + 间接分摊支出汇总 */
const totalCost = (row: any): number | undefined => {
  if (
    row.totalCost !== undefined &&
    row.totalCost !== null &&
    row.totalCost !== ''
  ) {
    return Number(row.totalCost)
  }
  const sum = [row.directCost, row.laborCost, row.indirectCost].reduce(
    (acc: number, value: any) => acc + (Number(value) || 0),
    0
  )
  return sum > 0 ? sum : undefined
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

/** 开拓项目（projectType=1）才允许转立项 */
const isDevelopmentProject = (row: ProjectListItem) => {
  return Number(row.projectType) === 1
}

/** 推进中（projectStatus=1）的项目才允许填报进展 / 转订单 / 关闭 */
const isInProgress = (row: ProjectListItem) => {
  return Number(row.projectStatus) === 1
}

/** 关闭项目（转订单 / 关闭）弹窗 */
const closeDialogVisible = ref(false)
const closeTarget = reactive({
  id: '' as string | number,
  name: '',
  closeType: 3 as ProjectCloseType,
})

const handleClose = (row: ProjectListItem, closeType: ProjectCloseType) => {
  closeTarget.id = row.id
  closeTarget.name = row.projectName || ''
  closeTarget.closeType = closeType
  closeDialogVisible.value = true
}

/** 项目进展填报弹窗 */
const progressDialogVisible = ref(false)
const progressTarget = reactive({
  id: '' as string | number,
  name: '',
})

const handleReportProgress = (row: ProjectListItem) => {
  progressTarget.id = row.id
  progressTarget.name = row.projectName || ''
  progressDialogVisible.value = true
}

/** 「更多」下拉命令分发 */
const handleRowCommand = (command: string, row: ProjectListItem) => {
  if (command === 'progress') {
    handleReportProgress(row)
    return
  }
  if (command === 'order') {
    handleClose(row, 2)
    return
  }
  if (command === 'close') {
    handleClose(row, 3)
  }
}

/**
 * 开拓转立项
 */
const handleApplyEstablished = async (row: ProjectListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定将项目【${row.projectName}】转为立项项目吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '同意',
        cancelButtonText: '取消',
      }
    )
    const { status } = await applyEstablishedProjectApi(row.id)
    if (status) {
      ElMessage.success('转立项成功')
      await updateTable()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('转立项失败:', error)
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
const handleDelete = async (row: ProjectListItem) => {
  try {
    await ElMessageBox.confirm(
      `确定删除项目【${row.projectName}】吗？`,
      '提示',
      {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      }
    )
    row.deleteLoading = true
    const { status } = await deleteProjectApi({ dataId: row.id })
    if (status) {
      ElMessage.success('删除成功')
      // 刷新表格
      await updateTable()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除项目失败:', error)
    }
  } finally {
    row.deleteLoading = false
  }
}

/**
 * 获取负责人姓名
 */
const getLeaderName = (leaderId: string | number) => {
  return userStore.idNicknameMap[leaderId]
}

/** 责任部门名称（后端未返回名称时按部门ID回查） */
const { getDeptName } = useDeptOptions()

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

.pagination-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 8px;
  flex-shrink: 0;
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
</style>
