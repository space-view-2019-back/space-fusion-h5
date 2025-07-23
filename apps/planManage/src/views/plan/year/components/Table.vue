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

      <vxe-column field="code" title="型号代号" sortable min-width="160">
        <template #default="scope">
          <span>{{ scope.row.code }}</span>
        </template>
      </vxe-column>
      <vxe-column field="name" title="型号名称" sortable min-width="160">
        <template #default="scope">
          <span>{{ scope.row.name }}</span>
        </template>
      </vxe-column>
      <vxe-column field="useAccount" title="计划内容" min-width="120" />
      <vxe-column title="完成形式" min-width="120"></vxe-column>
      <vxe-column
        field="launchOutFactoryTime"
        title="责任人"
        sortable
        min-width="180"
      />
      <vxe-column
        field="launchPlanTime"
        sortable
        title="计划开始时间"
        min-width="180"
      />
      <vxe-column
        field="applyStatus"
        title="计划结束时间"
        min-width="100"
        fixed="right"
      ></vxe-column>
      <vxe-column
        field="applyInfoList"
        title="完成校对人"
        min-width="220"
        fixed="right"
      >
        <template #default="{ row }"></template>
      </vxe-column>
      <vxe-column field="operate" title="操作" min-width="100" fixed="right">
        <template #default="{ row }">
          <div>
            <el-button type="primary" link @click="showInfo(row)">
              <b>详情</b>
            </el-button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <CompleteDialog v-model:visible="showCompleteDialog" />
    <ContractDialog
      v-model:visible="showContractDialog"
      showType="add"
      :FormComponent="YearForm"
      :planType="PlanTypeNode.ANNUAL"
    ></ContractDialog>
  </div>
</template>

<script lang="ts" setup>
import { showApplyDetailApi } from '@planManage/api/model/index'
import CompleteDialog from '@planManage/components/CompleteDialog.vue'
import ScrollBox from '@planManage/components/ScrollBox.vue'
import { useBaseData } from '@planManage/store/modules/base'
import EventBus from '@planManage/utils/eventbus'
import ContractDialog from '@planManage/views/plan/contract/components/ContractDialog.vue'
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

import { PlanTypeNode } from '../../enum'
import YearForm from './YearForm.vue'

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
 * 获取高度
 */

/**
 * 展示详情
 */
const showInfo = async (row: RowVO) => {
  const res = await showApplyDetailApi(String(row.id))
  if (res.success) {
    // Object.keys(res.info).forEach((key: string) => {
    //   res.info[key] = res.info[key]
    // })
    //   if (row.applyInfoList) {
    //     emit('showInfo', {
    //       ...row,
    //       applyInfoList: res.info,
    //       modelApplyList: row.applyInfoList,
    //       applyCode: row.applyInfoList[0]?.applyCode,
    //       handleApplyStatus: row.applyInfoList[0]?.handleApplyStatus,
    //     })
    //     return
    //   }
    //   emit('showInfo', {
    //     ...row,
    //     applyInfoList: res.info,
    //   })
  }
}

/**
 * 表格数据
 */
const tableData = ref<RowVO[]>([])
EventBus.$on('modelList', async (data: RowVO[]) => {
  tableData.value = data
})

/**
 * 表格loading
 */
EventBus.$on('loading', (flag: boolean) => (loading.value = flag))
onBeforeUnmount(() => {
  EventBus.$off('modelList')
  EventBus.$off('loading')
})
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;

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
    width: calc(100% - 32px);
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
