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
      <vxe-column field="satelliteCount" title="数量" sortable min-width="80" />
      <vxe-column field="useAccount" title="用户" min-width="120" />
      <vxe-column title="所属领域" min-width="120">
        <template #default="scope">
          <span>{{ getAreaName(scope.row.area) }}</span>
        </template>
      </vxe-column>
      <vxe-column
        field="launchOutFactoryTime"
        title="计划出厂时间"
        sortable
        min-width="180"
      />
      <vxe-column
        field="launchPlanTime"
        sortable
        title="发射时间"
        min-width="180"
      />
      <vxe-column
        field="applyStatus"
        title="校审状态"
        min-width="100"
        fixed="right"
      >
        <template #default="{ row }">
          <div>
            <Tag :label="getApplyStatus(row.applyStatus)" />
          </div>
        </template>
      </vxe-column>
      <vxe-column
        field="applyInfoList"
        title="校审责任人"
        min-width="220"
        fixed="right"
      >
        <template #default="{ row }">
          <ScrollBox
            center="center"
            v-if="row.applyInfoList && row.applyInfoList.length"
          >
            <Tag
              v-for="item in row.applyInfoList"
              :key="item.id"
              :label="getUserName(item.userId)"
              :color-value="item.handleApplyStatus"
              style="margin-bottom: 5px"
            />
          </ScrollBox>
          <div v-else style="width: 100%">-</div>
        </template>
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
  </div>
</template>

<script lang="ts" setup>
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

import ScrollBox from '@/components/ScrollBox.vue'

import { showApplyDetailApi } from '@/api/model/index'
import { useBaseData } from '@/store/modules/base'
import EventBus from '@/utils/eventbus'

const emit = defineEmits(['showInfo'])
const { options } = useBaseData()
const loading = ref(false)
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)

interface RowVO {
  id: number
  code: string
  name: string
  numb: string
  age: number
  area: string
  applyInfoList: any
}

const getApplyStatus = (status: number) => {
  return options.applyStatusOptions.find((item) => item.value == String(status))
    ?.label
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
 * 获取领域名称
 */
const getAreaName = (area: number) => {
  return options.areaOptions.find((item) => item.value == String(area))?.label
}

/**
 * 获取用户名称
 */
const getUserName = (userId: number) => {
  return options.userList.find((item) => item.value == String(userId))?.label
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
