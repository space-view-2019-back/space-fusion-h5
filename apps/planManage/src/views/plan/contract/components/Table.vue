<template>
  <div class="list" ref="tableRef">
    <vxe-table
      :align="allAlign"
      border="inner"
      :data="tableData"
      :height="height"
      :loading="loading"
      ref="modelInfoTable"
      :column-config="{ resizable: true }"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" />

      <vxe-column field="planContent" title="计划内容" min-width="120" />
      <vxe-column
        title="完成形式"
        field="completionFormat"
        min-width="100"
      ></vxe-column>
      <vxe-column field="createdBy" title="创建人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              v-for="item in getTagUserList([row.createdBy])"
              :key="item.id"
              :type="item.type"
              effect="plain"
              size="small"
            >
              {{ item.name }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="responsiblePersonId" title="责任人" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              v-for="item in getTagUserList([row.responsiblePersonId])"
              :key="item.id"
              :type="item.type"
              effect="plain"
            >
              {{ item.name }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="status" title="计划状态" width="100">
        <template #default="scope">
          <div class="flex items-center justify-center">
            <Tag
              :type="
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .type
              "
            >
              {{
                CompletionFormatTag[scope.row.status as keyof CompletionFormat]
                  .text
              }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="startDate" sortable title="计划开始时间" width="140" />
      <vxe-column
        field="endDate"
        title="计划结束时间"
        width="140"
        fixed="right"
      ></vxe-column>

      <vxe-column
        field="applyInfoList"
        title="完成校对人"
        width="220"
        fixed="right"
      >
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              v-for="item in getTagUserList([row.completionApproveId])"
              :key="item.id"
              :type="item.type"
              effect="plain"
              size="small"
            >
              {{ item.name }}
            </Tag>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="operate" title="操作" width="180" fixed="right">
        <template #default="{ row }">
          <div>
            <Button type="primary" link @click="showInfo(row)">详情</Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <CompleteDialog v-model:visible="showCompleteDialog" />
    <ContractDialog
      v-model:visible="showContractDialog"
      showType="add"
      :FormComponent="ContractForm"
      :planType="PlanTypeNode.CONTRACT"
    ></ContractDialog>
  </div>
</template>

<script lang="ts" setup>
import eventbus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { VxeTablePropTypes } from 'vxe-table'
import { VxeTableInstance, VxeToolbarInstance } from 'vxe-table'

import { onBeforeUnmount, ref } from 'vue'

import {
  Button,
  Cascader,
  Checkbox,
  ConfirmDialog,
  CustomFormItem,
  DatePicker,
  FormLabel,
  Input,
  SelectV2,
  Tag,
  TreeSelect,
  UserSelect,
} from '@monorepo/ui'

import CompleteDialog from '@/components/CompleteDialog.vue'
import ScrollBox from '@/components/ScrollBox.vue'

import { getPlanListApi, GetPlanListApiData } from '@/api/contract'
import { showApplyDetailApi } from '@/api/model/index'
import { getTagUserList } from '@/hooks'
import { useBaseData } from '@/store/modules/base'
import EventBus from '@/utils/eventbus'

import { CompletionFormat, CompletionFormatTag, PlanTypeNode } from '../../enum'
import ContractDialog from './ContractDialog.vue'
import ContractForm from './ContractForm.vue'

const emit = defineEmits(['showInfo'])
const { options } = useBaseData()
const loading = ref(false)
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const showCompleteDialog = ref(false)
const showContractDialog = ref(false)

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

  tableData.value = res.info.records as any[]

  console.log(tableData.value, 'tableData')
}

const showInfo = (row: any) => {
  console.log(row, 'row')
  eventbus.$emit('showContractInfo', row)
}

const searchModel = ref<GetPlanListApiData>({})
EventBus.$on('searchModel', (data: GetPlanListApiData) => {
  searchModel.value = data
  getTableData()
})
onBeforeUnmount(() => {
  EventBus.$off('searchModel')
  EventBus.$off('modelList')
})
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;
  padding: 0 16px;
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  :deep(.vxe-table--border-line) {
    border: none;
  }

  //   :deep(.vxe-header--row) {
  //     .vxe-header--gutter {
  //       border: 1px solid #e8eaec !important;
  //       border-left: 0 !important;
  //     }

  //     .vxe-header--column {
  //       border-top: 1px solid #e8eaec !important;
  //       border-right: 1px solid #e8eaec !important;
  //       &:nth-child(1) {
  //         border-left: 1px solid #e8eaec !important;
  //       }
  //     }

  //     .col--last {
  //       border-right: 0 !important;
  //     }
  //   }

  //   :deep(.vxe-table--fixed-right-wrapper) {
  //     .vxe-header--column {
  //       border-top: 0 !important;
  //     }
  //   }

  //   :deep(.userList) {
  //     display: flex;
  //     justify-content: center;
  //     .el-tag {
  //       border: 0;
  //     }
  //   }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  .vxe-table--header-wrapper {
    margin: 0 auto;
    // width: calc(100% - 32px);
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
}
</style>
