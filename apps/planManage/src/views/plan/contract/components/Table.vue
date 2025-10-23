<template>
  <div class="list" ref="tableRef">
    <vxe-table
      ref="Table"
      :align="allAlign"
      border="none"
      :data="tableData"
      :height="height"
      :loading="loading"
      :row-config="{ isHover: true }"
      :export-config="{ data: exportData }"
      :scroll-y="{ enabled: true, gt: 0 }"
      :auto-resize="false"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column
        field="modelName"
        title="所属型号"
        fixed="left"
        min-width="120"
      >
        <template #default="{ row }">
          <div
            class="flex items-center justify-center"
            v-if="Base && Base.modelListMap"
          >
            <CustomTag
              customType="success"
              size="small"
              class="model-code"
              :padding="10"
            >
              {{ Base.modelListMap[row.modelId] }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="planContent"
        title="计划内容"
        min-width="250"
        fixed="left"
        align="left"
      />

      <vxe-column title="完成形式" field="completionFormat" min-width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              :customType="getCompletionFormatTag(row.completionFormat).type"
              size="small"
            >
              {{ row.completionFormat }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="responsibleDepartmentId" title="责任部门" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag effect="plain" size="small">
              {{ Base.deptListMap[row.responsibleDepartmentId]?.deptName }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="responsiblePersonId" title="责任人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              :custom-type="getTagUserList([row.responsiblePersonId])[0].type"
            >
              {{
                Base.userListAllMap[row.responsiblePersonId]?.nickname || '-'
              }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="createdBy" title="创建人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag :custom-type="getTagUserList([row.createdBy])[0].type">
              {{ Base.userListAllMap[row.createdBy]?.nickname || '-' }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="startDate" sortable title="计划开始时间" width="140" />

      <vxe-column field="createdAt" sortable title="创建时间" width="180" />

      <vxe-column field="applyInfoList" title="完成校对人" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              :custom-type="getTagUserList([row.completionApproveId])[0].type"
            >
              {{
                Base.userListAllMap[row.completionApproveId]?.nickname || '-'
              }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="delayType" title="推迟原因分类" width="180">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            {{ DelayReasonOptionsMap[row.delayType] }}
          </div>
        </template>
      </vxe-column>

      <vxe-column field="delayDesc" title="推迟原因的具体描述" width="180" />

      <vxe-column field="lastLog" title="最近日志" width="250">
        <template #default="{ row }">
          <div
            v-html="row.lastLog"
            class="!w-[240px] overflow-hidden text-ellipsis"
          ></div>
        </template>
      </vxe-column>

      <vxe-column
        field="endDate"
        title="计划结束时间"
        fixed="right"
        width="120"
      />

      <!--   <vxe-column field="completeStartDate" title="实际开始时间" width="140">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div>
              {{ row.completeStartDate || '-' }}
            </div>
          </div>
        </template>
      </vxe-column> -->

      <vxe-column field="completeEndDate" title="实际结束时间" width="140">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div>
              {{ row.completeEndDate || '-' }}
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="status" title="计划状态" width="100" fixed="right">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <CustomTag
              :padding="10"
              :customType="
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .type
              "
            >
              {{
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .text
              }}

              <span
                v-if="
                  (scope.row.status == 'OVERDUE' ||
                    scope.row.status == 'COMPLETED_LATE' ||
                    scope.row.status == 'COMPLETE_IN_ADVANCE') &&
                  scope.row.overdueMinute
                "
              >
                ({{ getOverTime(scope.row) }})
              </span>
            </CustomTag>
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="processType"
        title="操作类型"
        width="100"
        fixed="right"
      >
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              :type="ProcessTypeTag(row.processType).type"
              effect="plain"
              size="small"
            >
              {{ ProcessTypeTag(row.processType).text }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column
        field="processStatus"
        title="审批状态"
        width="80"
        fixed="right"
      >
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              :padding="10"
              :customType="getProcessStatusTag(row.processStatus).type"
            >
              {{ getProcessStatusTag(row.processStatus).name }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="operate" title="操作" width="340" fixed="right">
        <template #default="{ row }">
          <div>
            <Button
              v-if="isOperateRow(row)"
              size="small"
              type="primary"
              class="!border-(--color-success-9) !bg-(--color-success) !p-[5px] !text-[#fff]"
              @click="showComplete(row)"
              v-auth="['完成', route]"
            >
              <span class="text-xs">完成</span>
            </Button>

            <Button
              v-if="isOperateRow(row)"
              type="warning"
              link
              size="small"
              class="!border-(--border-dark) !p-[5px] !text-(--text-regular)"
              color="var(--bg-page)"
              @click="showAdjust(row)"
              v-auth="['调整', route]"
            >
              调整
            </Button>
            <Button
              v-if="row.processId"
              size="small"
              type="warning"
              class="!border-(--color-warning-9) !bg-(--color-warning) !p-[5px] !text-(--info-color)"
              @click="showProcess(row)"
            >
              审批详情
            </Button>

            <Button
              size="small"
              type="primary"
              class="!p-[5px]"
              @click="showInfo(row)"
              v-auth="['添加编辑', route]"
            >
              <span class="text-xs">编辑</span>
            </Button>

            <Button
              type="warning"
              link
              size="small"
              class="!border-(--border-dark) !p-[5px] !text-(--text-regular)"
              color="var(--bg-page)"
              @click="showUploadList(row)"
              v-auth="['附件', route]"
            >
              附件
            </Button>

            <Button
              size="small"
              type="primary"
              class="!p-[5px]"
              @click="showWorkProgress(row)"
            >
              工作进展
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <!-- 完成 -->
    <CompleteDialog
      v-model:visible="showCompleteDialog"
      :planType="PlanTypeNode.CONTRACT"
      @refresh="getTableData"
    />

    <!-- 调整 -->
    <AdjustDialog
      v-model:visible="showAdjustDialog"
      :planType="PlanTypeNode.CONTRACT"
      @refresh="getTableData"
    />

    <!-- 文件列表 -->
    <UploadList
      v-model:visible="showUploadListDialog"
      :planType="PlanTypeNode.CONTRACT"
    />

    <!-- 计划合同 -->
    <ContractDialog
      v-model:visible="showContractDialog"
      showType="add"
      :formComponent="ContractForm"
      :planType="PlanTypeNode.CONTRACT"
      @apply-node-success="getTableData"
      @refresh-model-list="getTableData"
    />

    <!-- 工作进展 -->
    <WorkProgress v-model:visible="showWorkProgressDialog" />

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.planContent}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteConfirm"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script lang="ts" setup>
import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
import {
  deletePlanApi,
  getPlanListApi,
  GetPlanListApiData,
  getProcessNodeApi,
} from '@planManage/api/contract'
import { Record } from '@planManage/api/contract/types'
import AdjustDialog from '@planManage/components/AdjustDialog.vue'
import CompleteDialog from '@planManage/components/CompleteDialog.vue'
import CustomTag from '@planManage/components/CustomTag.vue'
import UploadList from '@planManage/components/UploadList.vue'
import WorkProgress from '@planManage/components/WorkProgress.vue'
import {
  getCompletionFormatTag,
  PlanStatusEnum,
  ProcessStatus,
} from '@planManage/enums'
import {
  CompletionFormat,
  CompletionFormatTag,
  DelayReasonOptionsMap,
  PlanTypeNode,
  ProcessTypeTag,
} from '@planManage/enums'
import {
  getCustomTagClass,
  getProcessStatusTag,
  getTagUserList,
} from '@planManage/hooks'
import { formatOverTime } from '@planManage/hooks'
import { useAppStore, useBaseData, useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'
import EventBus from '@planManage/utils/eventbus'
import {
  exportPlanSetData,
  useDeletePlan,
} from '@planManage/views/plan/hooks/index'
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTablePropTypes } from 'vxe-table'
import { VxeTableInstance } from 'vxe-table'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, ConfirmDialog, Tag } from '@monorepo/ui'

import ContractDialog from './ContractDialog.vue'
import ContractForm from './ContractForm.vue'

const route = useRoute()
const appStore = useAppStore()

const emit = defineEmits(['showInfo'])
const { options } = useBaseData()
const loading = ref(false)
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const showCompleteDialog = ref(false)
const showContractDialog = ref(false)
const showAdjustDialog = ref(false)
const showUploadListDialog = ref(false)
const showWorkProgressDialog = ref(false)
const Base = useBaseStore()

/**
 * 表格对齐方式
 */
const allAlign = ref<VxeTablePropTypes.Align>('center')

/**
 * 表格数据
 */
const tableData = ref<Record[]>([])
EventBus.$on('modelList', async (data: Record[]) => {
  tableData.value = data
})

const Table = ref<VxeTableInstance>()
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)

const getTableData = async (type: string = 'normal') => {
  if (type != 'interval') {
    loading.value = true
  }
  const res = await getPlanListApi(searchModel.value)

  if (res.status) {
    tableData.value = res.info.records as any[]
  } else {
    tableData.value = []
  }
  loading.value = false
}

const showWorkProgress = (row: Record) => {
  eventbus.$emit('showWorkProgress', row)
}

const showInfo = (row: Record) => {
  eventbus.$emit('showInfoDialog', {
    ...row,
    disabled:
      row.processStatus == ProcessStatus.IN_PROGRESS ||
      row.status == PlanStatusEnum.COMPLETED_ON_TIME ||
      row.status == PlanStatusEnum.COMPLETED_LATE ||
      row.status == PlanStatusEnum.COMPLETE_IN_ADVANCE,
  })
}

const showComplete = (row: Record) => {
  showCompleteDialog.value = true
  eventbus.$emit('showCompleteDialog', row)
}

const showAdjust = (row: Record) => {
  showAdjustDialog.value = true
  eventbus.$emit('showAdjustDialog', row)
}

const showProcess = async (row: Record) => {
  const res = await getSendDetailApi(row.processId)
  eventbus.$emit('showExamineProcess', {
    ...res.info,
    processId: row.processId,
    processStatus: row.processStatus,
  })
}

onMounted(() => {
  if (Base.previewPlan.obj) {
    eventbus.$emit('showExamineProcess', Base.previewPlan)
    setTimeout(() => {
      Base.setPreviewPlan({})
    }, 100)
  }
})

const getOverTime = (row: Record) => {
  if (row.overdueMinute) {
    return formatOverTime(Number(row.overdueMinute) * 60)
  }
  return ''
}

const searchModel = ref<GetPlanListApiData>({})
EventBus.$on('searchModel', (data: GetPlanListApiData) => {
  searchModel.value = data
  getTableData()
})

let timer: any = null
onMounted(() => {
  timer = setInterval(() => {
    getTableData('interval')
  }, 1000 * 10)
})

const exportData = ref<Record[]>([])
EventBus.$on('exportPlan', () => {
  const $table = Table.value
  if ($table) {
    loading.value = true
    exportData.value = exportPlanSetData(tableData.value) as Record[]
    nextTick(() => {
      $table.openExport()
      loading.value = false
    })
  }
})

onBeforeUnmount(() => {
  EventBus.$off('searchModel')
  EventBus.$off('modelList')
  EventBus.$off('exportPlan')
  clearInterval(timer)
})

// 是否可以操作
const isOperateRow = (row: Record): boolean => {
  // data_lock  数据锁定后，才进行数据下发，可以完成和调整
  if (!row.dataLock) {
    return false
  }

  // process_lock  流程状态锁定，进行流程锁定中，未审批完成，不能做其他操作，只允许撤销
  if (row.processLock) {
    return false
  }

  // status 计划状态  【已终止，按时完成，逾期完成】下只允许查看
  if (
    row.status != PlanStatusEnum.COMPLETED_ON_TIME &&
    row.status != PlanStatusEnum.COMPLETED_LATE &&
    row.status != PlanStatusEnum.STOP &&
    row.status != PlanStatusEnum.COMPLETE_IN_ADVANCE
  ) {
    if (row.processStatus == ProcessStatus.IN_PROGRESS) {
      return false
    }
    return true
  }

  return false
}

// 附件
const showUploadList = (row: Record) => {
  eventbus.$emit('showUploadList', row)
}

const {
  deleteDialogVisible,
  deleteData,
  deleteLoading,
  deletePlan,
  deleteConfirm,
} = useDeletePlan(PlanTypeNode.CONTRACT, getTableData)
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;
  padding: 0 16px;
  height: calc(100% - 20px);
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  :deep(.vxe-table--border-line) {
    border: none;
  }
}

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: var(--fill-dark) !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--fill-darker) !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
    // -webkit-box-shadow: inset 0 0 5px #f5f5f5 !important;
  }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  .vxe-table--header-wrapper {
    margin: 0 auto;
    // width: calc(100% - 32px);
    background: none !important;
    border-top-left-radius: 12px !important;
    border-top-right-radius: 12px !important;
  }
  .vxe-header--column {
    background: none !important;
    background-color: var(--fill-dark) !important;
  }
  .vxe-table--header-inner-wrapper {
    border-radius: 12px !important;
    background-color: var(--fill-dark);
  }
  .vxe-table--body-inner-wrapper {
    background-color: var(--fill-dark);
  }
  .vxe-table--scroll-y-virtual {
    display: none;
  }

  .vxe-table--body-wrapper {
    color: var(--text-primary);
  }
}
</style>
