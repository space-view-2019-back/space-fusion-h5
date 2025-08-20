<template>
  <div class="list" ref="tableRef">
    <vxe-table
      :align="allAlign"
      border="inner"
      :data="tableData"
      :height="height"
      :loading="loading"
      ref="modelInfoTable"
      :row-config="{ isHover: true }"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" />

      <vxe-column field="modelName" title="所属型号" min-width="120">
        <template #default="{ row }">
          <div
            class="flex items-center justify-center"
            v-if="Base && Base.modelListMap"
          >
            <Tag type="success" size="small" class="model-code">
              {{ Base.modelListMap[row.modelId] }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="planContent" title="计划内容" min-width="500" />
      <vxe-column title="完成形式" field="completionFormat" min-width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              :type="getCompletionFormatTag(row.completionFormat).type"
              effect="plain"
              size="small"
            >
              {{ row.completionFormat }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="createdBy" title="创建人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div
              v-for="item in getTagUserList([row.createdBy])"
              :key="item.id"
              :type="item.type"
              effect="plain"
              size="small"
            >
              {{ item.name }}
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="responsiblePersonId" title="责任人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div
              v-for="item in getTagUserList([row.responsiblePersonId])"
              :key="item.id"
              :type="item.type"
              effect="plain"
              size="small"
            >
              {{ item.name }}
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="responsibleDepartmentId" title="责任部门" width="160">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div effect="plain" size="small">
              {{ Base.deptListMap[row.responsibleDepartmentId]?.deptName }}
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="applyInfoList" title="完成校对人" width="220">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div
              v-for="item in getTagUserList([row.completionApproveId])"
              :key="item.id"
              :type="item.type"
              effect="plain"
              size="small"
            >
              {{ item.name }}
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="startDate" sortable title="计划开始时间" width="140" />
      <vxe-column field="endDate" title="计划结束时间" width="140" />

      <vxe-column field="status" title="计划状态" width="100" fixed="right">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <Tag
              size="small"
              effect="plain"
              :type="
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .type
              "
              :class="[
                getCustomTagClass(
                  CompletionFormatTag[
                    scope.row.status as keyof CompletionFormat
                  ].type
                ),
              ]"
            >
              {{
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .text
              }}
            </Tag>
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
        width="100"
        fixed="right"
      >
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              :type="getProcessStatusTag(row.processStatus).type"
              effect="plain"
              size="small"
            >
              {{ getProcessStatusTag(row.processStatus).name }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column field="operate" title="操作" width="260" fixed="right">
        <template #default="{ row }">
          <div>
            <Button
              v-if="isOperateRow(row)"
              type="success"
              link
              size="small"
              @click="showComplete(row)"
            >
              完成
            </Button>
            <Button
              v-if="isOperateRow(row)"
              type="warning"
              link
              size="small"
              @click="showAdjust(row)"
            >
              调整
            </Button>
            <Button
              v-if="row.processId"
              type="warning"
              link
              @click="showProcess(row)"
            >
              审批详情
            </Button>
            <Button type="primary" link @click="showInfo(row)" size="small">
              详情
            </Button>
            <Button
              type="primary"
              link
              @click="showUploadList(row)"
              size="small"
            >
              附件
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
      :FormComponent="ContractForm"
      :planType="PlanTypeNode.CONTRACT"
      @apply-node-success="getTableData"
      @refresh-model-list="getTableData"
    />
  </div>
</template>

<script lang="ts" setup>
import { getSendDetailApi } from '@oa/api/space-cloud-office-platform/documentManage'
import { getPlanListApi, GetPlanListApiData } from '@planManage/api/contract'
import AdjustDialog from '@planManage/components/AdjustDialog.vue'
import CompleteDialog from '@planManage/components/CompleteDialog.vue'
import UploadList from '@planManage/components/UploadList.vue'
import {
  getCompletionFormatTag,
  PlanStatusEnum,
  ProcessStatus,
} from '@planManage/enums'
import {
  CompletionFormat,
  CompletionFormatTag,
  PlanTypeNode,
  ProcessTypeTag,
} from '@planManage/enums'
import {
  getCustomTagClass,
  getProcessStatusTag,
  getTagUserList,
} from '@planManage/hooks'
import { useBaseData, useBaseStore } from '@planManage/store'
import eventbus from '@planManage/utils/eventbus'
import EventBus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { VxeTablePropTypes } from 'vxe-table'
import { VxeTableInstance } from 'vxe-table'

import { onBeforeUnmount, onMounted, ref } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import ContractDialog from './ContractDialog.vue'
import ContractForm from './ContractForm.vue'

const emit = defineEmits(['showInfo'])
const { options } = useBaseData()
const loading = ref(false)
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const showCompleteDialog = ref(false)
const showContractDialog = ref(false)
const showAdjustDialog = ref(false)
const showUploadListDialog = ref(false)
const Base = useBaseStore()

interface RowVO {
  id: number
  code: string
  name: string
  numb: string
  age: number
  area: string
  applyInfoList: any
}

/**
 * 表格对齐方式
 */
const allAlign = ref<VxeTablePropTypes.Align>('center')

/**
 * 表格
 */
const modelInfoTable = ref<VxeTableInstance>()

/**
 * 表格数据
 */
const tableData = ref<any[]>([])
EventBus.$on('modelList', async (data: RowVO[]) => {
  tableData.value = data
})

const getTableData = async () => {
  const res = await getPlanListApi(searchModel.value)

  if (res.status) {
    tableData.value = res.info.records as any[]
  } else {
    tableData.value = []
  }
}

const showInfo = (row: any) => {
  eventbus.$emit('showInfoDialog', {
    ...row,
    disabled:
      row.processStatus == ProcessStatus.IN_PROGRESS ||
      row.processStatus == ProcessStatus.COMPLETED,
  })
}

const showComplete = (row: any) => {
  showCompleteDialog.value = true
  eventbus.$emit('showCompleteDialog', row)
}

const showAdjust = (row: any) => {
  showAdjustDialog.value = true
  eventbus.$emit('showAdjustDialog', row)
}

const showProcess = async (row: any) => {
  const res = await getSendDetailApi(row.processId)
  eventbus.$emit('showExamineProcess', {
    ...res.info,
    processId: row.processId,
  })
}

const searchModel = ref<GetPlanListApiData>({})
EventBus.$on('searchModel', (data: GetPlanListApiData) => {
  searchModel.value = data
  getTableData()
})

let timer: any = null
onMounted(() => {
  timer = setInterval(() => {
    getTableData()
  }, 1000 * 60)
})

onBeforeUnmount(() => {
  EventBus.$off('searchModel')
  EventBus.$off('modelList')
  clearInterval(timer)
})

// 是否可以操作
const isOperateRow = (row: any): boolean => {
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
    row.status != PlanStatusEnum.STOP
  ) {
    return true
  }

  return false
}

// 附件
const showUploadList = (row: any) => {
  eventbus.$emit('showUploadList', row)
}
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
