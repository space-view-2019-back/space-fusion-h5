<template>
  <div class="list" ref="tableRef">
    <vxe-table
      align="center"
      border="none"
      :data="tableData"
      :height="height"
      :loading="loading"
      ref="modelInfoTable"
      :row-config="{ isHover: true }"
      show-overflow
    >
      <vxe-column type="seq" width="50" title="序号" />
      <vxe-column field="code" title="型号代号">
        <template #default="{ row }">
          <Tag type="success" size="small" class="model-code">
            {{ row.code }}
          </Tag>
        </template>
      </vxe-column>
      <vxe-column field="name" title="型号名称" />
      <vxe-column field="type" title="型号类别" width="100" />
      <vxe-column field="useAccount" title="用户名" />
      <vxe-column field="useAccount" title="项目负责人" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div
              v-for="item in getTagUserList([row.useAccount])"
              :key="item.name"
              :type="item.type"
              effect="plain"
            >
              {{ item.name }}
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="projectUserId" title="项目经理" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <div
              v-for="item in getTagUserList([row.projectUserId])"
              :key="item.name"
              :type="item.type"
              effect="plain"
            >
              {{ item.name }}
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="satelliteCount" title="卫星数量" sortable width="100" />
      <vxe-column field="spaceWeight" title="空间重量(kg)" sortable width="140" />
      <vxe-column field="runDate" title="启动日期" width="120" />
      <vxe-column field="outFactoryDate" title="出厂日期" width="120" />
      <vxe-column field="operation" title="操作" width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Button
              type="primary"
              size="small"
              @click="showInfo(row)"
              class="!px-[7px]"
              v-auth="['添加编辑', route]"
            >
              编辑
            </Button>
            <Button
              type="danger"
              size="small"
              @click="deleteRow(row)"
              class="!px-[7px]"
              v-auth="['删除', route]"
            >
              删除
            </Button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <ConfirmDialog
      v-model:visible="deleteDialogVisible"
      :confirm-text="`确定`"
      :title="`确定删除【${deleteData?.name}】吗？`"
      :confirm-type="`danger`"
      @confirm="deleteConfirm"
      :loading="deleteLoading"
      append-to-body
    />
  </div>
</template>

<script lang="ts" setup>
import { removeModelApi } from '@planManage/api/model/index2'
import {
  getModelListApi,
  GetModelListApiData,
  getModelListApiRES,
} from '@planManage/api/model/index2'
import ScrollBox from '@planManage/components/ScrollBox.vue'
import { getTagUserList } from '@planManage/hooks/index'
import { useBaseStore } from '@planManage/store'
import eventBus from '@planManage/utils/eventbus'
import { useElementSize } from '@vueuse/core'
import { VxeTablePropTypes } from 'vxe-table'
import { VxeTableInstance, VxeToolbarInstance } from 'vxe-table'

import { onBeforeUnmount, ref } from 'vue'

import { useRoute } from 'vue-router'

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

const route = useRoute()
const emit = defineEmits(['showInfo'])
const tableRef = ref<HTMLElement>()
const { height } = useElementSize(tableRef)
const deleteDialogVisible = ref(false)
const Base = useBaseStore()

/**
 * 表格
 */
const modelInfoTable = ref<VxeTableInstance>()

/**
 * 表格数据
 */
const tableData = ref<getModelListApiRES[]>([])

const loading = ref(false)
const getList = async (search: GetModelListApiData) => {
  loading.value = true
  try {
    const res = await getModelListApi(search)
    if (res.status) {
      tableData.value = res.info || []
    }
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const query = ref<GetModelListApiData>({})
eventBus.$on('searchModel', async (search: GetModelListApiData) => {
  query.value = search
  getList(search)
})

eventBus.$on('refreshModelList', async () => {
  getList(query.value)
})

/**
 * 表格loading
 */
onBeforeUnmount(() => {
  eventBus.$off('searchModel')
})

const deleteData = ref<getModelListApiRES>()
const deleteRow = (row: getModelListApiRES) => {
  deleteDialogVisible.value = true
  deleteData.value = row
}

const deleteLoading = ref(false)
const deleteConfirm = async () => {
  if (!deleteData.value?.id) return
  try {
    deleteLoading.value = true
    const res = await removeModelApi(deleteData.value?.id)
    if (res.status) {
      getList(query.value)
      deleteDialogVisible.value = false
    }
  } catch (error) {
    console.log(error)
  } finally {
    deleteLoading.value = false
  }
}

const showInfo = (row: getModelListApiRES) => {
  console.log(row, 'row----')
  eventBus.$emit('baseInfoDialog', { ...row })
}
onBeforeUnmount(() => {
  eventBus.$off('showAddBaseInfoDialog')
  eventBus.$off('refreshModelList')
})
</script>

<style scoped lang="scss">
.list {
  margin-top: 15px;
  padding: 0 16px;
  border-radius: 12px !important;
  border: 1px solid var(--border-dark);
  background-color: var(--fill-dark);

  :deep(.vxe-table--border-line) {
    border: none;
  }

  :deep(.model-code) {
    border: 1px solid var(--tag-bg-success-8);
    color: var(--success);
    background-color: var(--tag-bg-success-9);
  }
}

:deep(.vxe-table--render-wrapper) {
  border-radius: 12px !important;
  background-color: var(--fill-dark);

  .vxe-table--header-wrapper {
    margin: 0 auto;
    border-top-left-radius: 12px !important;
    border-top-right-radius: 12px !important;
    background: var(--fill-dark);
    border-bottom: 1px solid var(--border-dark);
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
</style>
