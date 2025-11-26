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
      <vxe-column title="数据来源" min-width="100">
        <template #default="{ row }">
          <Tag :type="row.fromSync ? 'success' : 'primary'" effect="plain">
            {{ row.fromSync ? '科研生产' : '本系统' }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="projectName" title="项目名称" min-width="200" />
      <vxe-column
        field="projectAbbreviation"
        title="项目简称"
        min-width="150"
      />
      <vxe-column field="projectNumber" title="项目编号" min-width="150" />
      <vxe-column field="customerName" title="客户名称" min-width="150" />
      <vxe-column field="fundingSource" title="资金来源" min-width="120" />
      <vxe-column field="projectLeaderId" title="项目负责人" min-width="120">
        <template #default="{ row }">
          <Tag type="primary" effect="plain">
            {{ getLeaderName(row.projectLeaderId) }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="processStatus" title="流程状态" min-width="100">
        <template #default="{ row }">
          <Tag :type="getStatusType(row.processStatus)" effect="plain">
            {{ getStatus(row.processStatus) }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column
        field="developmentCycle"
        title="预计研制周期"
        min-width="120"
      />
      <vxe-column field="startTime" title="开始时间" min-width="120" />
      <vxe-column field="creationDate" title="创建日期" min-width="120" />
      <vxe-column field="versionId" title="版本号" min-width="180" />
      <vxe-column field="createdAt" title="创建时间" min-width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createdAt) }}
        </template>
      </vxe-column>
      <vxe-column title="操作" min-width="220">
        <template #default="{ row }">
          <Button
            type="success"
            link
            size="small"
            @click="handleApprovalDetail(row)"
            :loading="row.approvalDetailLoading"
            v-if="row.processId"
          >
            审批详情
          </Button>
          <Button
            type="primary"
            link
            size="small"
            @click="handleVersionList(row, VersionTypeEnum.PROJECT_INFO)"
            :loading="row.versionDetailLoading"
          >
            版本列表
          </Button>
          <Button
            type="primary"
            link
            @click="handleEdit(row)"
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
import {
  getDataVersionListApi,
  VersionTypeEnum,
} from '@bizOps/api/data-version'
import { getProcessDetailApi } from '@bizOps/api/process'
import {
  deleteProjectApi,
  getProjectDetailApi,
  getProjectListApi,
  ProjectListItem,
  ProjectListRequest,
} from '@bizOps/api/project'
import { getTemplateConfigApi } from '@common/api/space-cloud-office-platform/documentManage'
import { NodeType, ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'
import { VxeTableInstance } from 'vxe-table'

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

import { useAppStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import ApprovalDetailDialog from './ApprovalDetailDialog.vue'
import VersionListDialog from './VersionListDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const current = ref(1)
const pageSize = ref(20)
const total = ref(0)
const projectQuery = ref<string>('')

onMounted(async () => {
  eventbus.$on('queryTable', async () => {
    await updateTable()
  })
  eventbus.$on('searchProject', async (val: string) => {
    projectQuery.value = val
    current.value = 1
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
      projectQuery: projectQuery.value,
    })
    if (status) {
      tableData.value = info.records
      total.value = info.total
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
  } finally {
    tableLoading.value = false
  }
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
.table-container {
  flex: 1;
  overflow: hidden;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-top: 8px;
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
