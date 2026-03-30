<template>
  <div class="list" ref="tableRef">
    <vxe-table
      align="center"
      :data="tableData"
      :height="height"
      :loading="loading"
      ref="Table"
      show-overflow
      :export-config="{ data: exportData }"
      border="none"
      :row-config="{ isHover: true }"
      :scroll-y="{ enabled: true, gt: 10 }"
      :scroll-x="{ enabled: true, gt: 10 }"
      :auto-resize="false"
    >
      <vxe-column type="seq" width="50" title="序号" fixed="left" />
      <vxe-column
        field="planContent"
        title="计划内容"
        min-width="300"
        fixed="left"
        align="left"
      />
      <vxe-column
        field="projectInfo"
        title="所属项目"
        min-width="200"
      ></vxe-column>
      <vxe-column
        field="planLabel"
        title="计划标签"
        min-width="100"
        :filters="planLabelFilters"
        :filter-method="planLabelFilterMethod"
      >
        <template #default="{ row }">
          <CustomTag
            :customType="row.planLabel == '考核' ? 'primary' : 'warning'"
            :padding="10"
          >
            {{ row.planLabel }}
          </CustomTag>
        </template>
      </vxe-column>

      <vxe-column title="完成形式" field="completionFormat" min-width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              :customType="getCompletionFormatTag(row.completionFormat).type"
              size="small"
            >
              {{ row.completionFormat || '-' }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="responsibleDepartmentId" title="责任部门" width="120">
        <template #default="{ row }">
          <CustomTag effect="plain" size="small" :padding="10">
            {{ Base.deptListMap[row.responsibleDepartmentId]?.deptName || '-' }}
          </CustomTag>
        </template>
      </vxe-column>
      <vxe-column field="responsiblePersonId" title="责任人" width="120">
        <template #default="{ row }">
          <CustomTag
            :custom-type="getTagUserList([row.responsiblePersonId])[0].type"
          >
            {{ Base.userListAllMap[row.responsiblePersonId]?.nickname || '-' }}
          </CustomTag>
        </template>
      </vxe-column>

      <vxe-column field="applyInfoList" title="完成校对人" width="120">
        <template #default="{ row }">
          <CustomTag
            :custom-type="getTagUserList([row.completionApproveId])[0].type"
          >
            {{ Base.userListAllMap[row.completionApproveId]?.nickname || '-' }}
          </CustomTag>
        </template>
      </vxe-column>

      <vxe-column field="startDate" title="计划开始时间" min-width="180" />

      <vxe-column field="createdBy" title="创建人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag :custom-type="getTagUserList([row.createdBy])[0].type">
              {{ Base.userListAllMap[row.createdBy]?.nickname || '-' }}
            </CustomTag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="createdAt" sortable title="创建时间" width="180" />

      <vxe-column
        field="endDate"
        title="计划结束时间"
        width="100"
        fixed="right"
      />

      <!-- <vxe-column field="completeStartDate" title="实际开始时间" width="140">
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

      <vxe-column field="status" title="计划状态" width="80" fixed="right">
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

      <vxe-column field="processType" title="操作类型" width="80" fixed="right">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <CustomTag
              effect="plain"
              size="small"
              :type="ProcessTypeTag(row.processType).type"
            >
              {{
                ProcessTypeMap[
                  row.processType as keyof typeof ProcessTypeMap
                ] || '-'
              }}
            </CustomTag>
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

      <vxe-column field="operate" title="操作" min-width="340" fixed="right">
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
              完成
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
              编辑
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
      :planType="PlanTypeNode.AEROSPACE"
      @refresh="getTableData"
    />

    <!-- 调整 -->
    <AdjustDialog
      v-model:visible="showAdjustDialog"
      :planType="PlanTypeNode.AEROSPACE"
      @refresh="getTableData"
    />

    <!-- 文件列表 -->
    <UploadList
      v-model:visible="showUploadListDialog"
      :planType="PlanTypeNode.AEROSPACE"
    />

    <!-- 月度计划 -->
    <ContractDialog
      v-model:visible="showContractDialog"
      showType="add"
      :formComponent="CapacityConstructForm"
      :planType="PlanTypeNode.AEROSPACE"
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
import { getPlanListApi, GetPlanListApiData } from '@planManage/api/contract'
import { Record } from '@planManage/api/contract/types'
import { showApplyDetailApi } from '@planManage/api/model/index'
import AdjustDialog from '@planManage/components/AdjustDialog.vue'
import CompleteDialog from '@planManage/components/CompleteDialog.vue'
import CustomTag from '@planManage/components/CustomTag.vue'
import UploadList from '@planManage/components/UploadList.vue'
import WorkProgress from '@planManage/components/WorkProgress.vue'
import {
  CompletionFormat,
  CompletionFormatTag,
  DelayReasonOptionsMap,
  getCompletionFormatTag,
  PlanStatusEnum,
  PlanTypeNode,
  ProcessStatus,
  ProcessTypeMap,
  ProcessTypeTag,
} from '@planManage/enums'
import { getProcessStatusTag, getTagUserList } from '@planManage/hooks'
import { formatOverTime } from '@planManage/hooks'
import { useAppStore, useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'
import ContractDialog from '@planManage/views/plan/contract/components/ContractDialog.vue'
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

import CapacityConstructForm from './CapacityConstructForm.vue'

const emit = defineEmits(['showInfo'])

const planLabelFilters = [
  { label: '考核', value: '考核' },
  { label: '调度', value: '调度' },
]

const planLabelFilterMethod: any = ({ value, row }: any) => {
  return row.planLabel === value
}
const loading = ref(false)
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const showCompleteDialog = ref(false)
const showContractDialog = ref(false)
const showAdjustDialog = ref(false)
const showUploadListDialog = ref(false)
const showWorkProgressDialog = ref(false)
const Base = useBaseStore()
const route = useRoute()

/**
 * 表格
 */
const Table = ref<VxeTableInstance>()
const appStore = useAppStore()
watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    Table.value?.recalculate(true)
  }, 100)
)
/**
 * 获取高度
 */

/**
 * 展示详情
 */
const showInfo = async (row: Record) => {
  eventbus.$emit('showInfoDialog', {
    ...row,
    disabled:
      row.processStatus == ProcessStatus.IN_PROGRESS ||
      row.status == PlanStatusEnum.COMPLETED_ON_TIME ||
      row.status == PlanStatusEnum.COMPLETE_IN_ADVANCE ||
      row.status == PlanStatusEnum.COMPLETED_LATE,
  })
}

const showAdjust = (row: any) => {
  showAdjustDialog.value = true
  eventbus.$emit('showAdjustDialog', row)
}

const showWorkProgress = (row: Record) => {
  eventbus.$emit('showWorkProgress', row)
}

const getTableData = async (type: string = 'normal') => {
  if (type != 'interval') {
    loading.value = true
  }
  const res = await getPlanListApi({
    ...searchModel.value,
  })

  if (res.status) {
    tableData.value = res.info.records
  } else {
    tableData.value = []
  }
  loading.value = false
}

let timer: any = null
onMounted(() => {
  timer = setInterval(() => {
    getTableData('interval')
  }, 1000 * 10)
})

/**
 * 表格数据
 */
const tableData = ref<Record[]>([])

const searchModel = ref<any>({})
eventbus.$on('searchModel', (data: any) => {
  searchModel.value = data
  getTableData()
})

const showComplete = (row: Record) => {
  showCompleteDialog.value = true
  eventbus.$emit('showCompleteDialog', row)
}

const getOverTime = (row: Record) => {
  if (row.overdueMinute) {
    return formatOverTime(Number(row.overdueMinute) * 60)
  }
  return ''
}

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

const showProcess = async (row: Record) => {
  const res = await getSendDetailApi(row.processId)
  eventbus.$emit('showExamineProcess', {
    ...res.info,
    processId: row.processId,
    processStatus: row.processStatus,
  })
}

// 附件
const showUploadList = (row: Record) => {
  eventbus.$emit('showUploadList', row)
}

onMounted(() => {
  if (Base.previewPlan.obj) {
    eventbus.$emit('showExamineProcess', Base.previewPlan)
    setTimeout(() => {
      Base.setPreviewPlan({})
    }, 100)
  }
})

const exportData = ref<Record[]>([])
eventbus.$on('exportPlan', () => {
  const $table = Table.value
  if ($table) {
    loading.value = true
    exportData.value = exportPlanSetData(tableData.value)
    nextTick(() => {
      $table.openExport()
      loading.value = false
    })
  }
})

/**
 * 表格loading
 */
eventbus.$on('loading', (flag: boolean) => (loading.value = flag))
onBeforeUnmount(() => {
  eventbus.$off('loading')
  eventbus.$off('searchModel')
  eventbus.$off('exportPlan')
  clearInterval(timer)
})

const {
  deleteDialogVisible,
  deleteData,
  deleteLoading,
  deletePlan,
  deleteConfirm,
} = useDeletePlan(PlanTypeNode.AEROSPACE, getTableData)
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;
  height: calc(100% - 20px);
  padding: 0 16px;
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  :deep(.vxe-table--border-line) {
    border: none;
  }
}

:deep(.vxe-table--fixed-right-wrapper) {
  .vxe-table--body-inner-wrapper {
    // scrollbar-width: thin !important;
    overflow-x: hidden;
  }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  .vxe-table--header-wrapper {
    margin: 0 auto;
    border-top-left-radius: 12px !important;
    border-top-right-radius: 12px !important;
  }
  .vxe-header--column {
    background-color: var(--fill-dark);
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

/* 显示所有vxe-table的滚动条 */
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
</style>
