<template>
  <el-dialog
    v-model="visible"
    class="join-flow-dialog"
    :destroy-on-close="true"
  >
    <div class="dialog-header-container">
      <div class="left">
        <span class="left-title">查询条件：</span>
        <span>型号</span>
        <el-cascader
          v-model="queryParams.style"
          :options="modelOptions"
          :show-all-levels="false"
        />
        <span>专业组</span>
        <el-select v-model="queryParams.techGroup" :options="proGroupOptions" />
        <span>状态</span>
        <el-select v-model="queryParams.status" :options="statusOptions" />
      </div>
      <div class="right">
        <el-input
          v-model.lazy="queryParams.name"
          :suffix-icon="Search"
          placeholder="搜索流程名称"
          clearable
        />
      </div>
    </div>
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      :height="tableHeight"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 50 }"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      align="center"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="styleName" title="型号" width="130" />
      <vxe-column field="techGroup" title="专业组" width="130" />
      <vxe-column field="name" title="流程名称" min-width="200" />
      <vxe-column field="startTime" title="计划开始时间" min-width="130" />
      <vxe-column field="endTime" title="计划结束时间" min-width="130" />
      <vxe-column title="状态" width="130">
        <template #default="{ row }">
          {{ getStatus(row.status) }}
        </template>
      </vxe-column>
      <vxe-column title="创建流程人" min-width="130">
        <template #default="{ row }">
          {{ getNickname(row.createUserId) }}
        </template>
      </vxe-column>
      <vxe-column title="默认审核人" min-width="130">
        <template #default="{ row }">
          {{ getNickname(row.defApplyUserId) }}
        </template>
      </vxe-column>
      <vxe-column title="操作" min-width="200">
        <template #default="{ row }">
          <el-button
            link
            style="color: #0c419a"
            @click="handleFlow(row)"
            :loading="row.handleLoading"
          >
            查看
          </el-button>
        </template>
      </vxe-column>
    </vxe-table>
  </el-dialog>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { VxeTableInstance } from 'vxe-table'

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from 'vue'

import { useRoute } from 'vue-router'

import { getNodeListApi } from '@/api/node'
import { getListPageApi, getProcessTimeApi } from '@/api/process'
import { SaveOrUpdateResult } from '@/api/process/types'
import { useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useMaps } from '../hooks'
import { StatusEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const route = useRoute()

const modelOptions = computed(() => workFlowStore.styleList)
const proGroupOptions = computed(() => workFlowStore.userGroupList)
const processId = computed(() => workFlowStore.defaultConfig?.id)
const statusOptions = computed(() => [
  { label: '未启动', value: 1 },
  { label: '已启动', value: 2 },
  { label: '已完成', value: 4 },
])

const visible = ref(false)
// 创建子流程

onMounted(() => {
  eventbus.$on('joinFlowDialog', async () => {
    visible.value = true
    await updateTable()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('joinFlowDialog')
})

const updateTable = async () => {
  tableLoading.value = true
  const { status, info } = await getListPageApi({
    styleId: formatStyle(queryParams.style),
    techGroup: queryParams.techGroup || null,
    name: queryParams.name || null,
    status: queryParams.status || null,
    holidayCfg: workFlowStore.getConfig.holidayCfg,
  })
  if (status && xTable.value) {
    xTable.value.reloadData(
      info.records.filter((item: any) => item.id !== processId.value)
    )
  }
  tableLoading.value = false
}

function formatStyle(style: string[] | null) {
  if (style) {
    return queryParams.style[queryParams.style.length - 1]
  }
  return null
}

const queryParams = reactive({
  style: [],
  techGroup: '',
  name: '',
  status: '',
})
watch(queryParams, () => {
  nextTick(() => {
    updateTable()
  })
})

/**
 * 表格数据获取
 */
const tableLoading = ref(false)
const xTable = ref<VxeTableInstance>()

/**
 * 获取状态描述
 */
const { statusLabelMaps } = useMaps()
const getStatus = computed(() => (status: StatusEnum) => {
  return statusLabelMaps[status]
})

/**
 * 获取创建者名字
 */
const getNickname = (userId: string) => {
  return workFlowStore.userIdInfoMaps[userId]?.label
}

/**
 * 查看流程
 */
const handleFlow = async (row: SaveOrUpdateResult) => {
  row.handleLoading = true
  try {
    const { status, info } = await getNodeListApi(row.id as string)
    if (status) {
      eventbus.$emit('closeDrawer')
      console.log(info)
      visible.value = false
      workFlowStore.setCurrentFlow('FlowNodeData')
      workFlowStore.setDefaultConfig(row)
      workFlowStore.setFlowMainData(info)
      const statusInfo = `${workFlowStore.defaultConfig?.name} / ${workFlowStore.defaultChildConfig?.name} （请在流程中选择关联节点）`
      workFlowStore.setStatusInfo(statusInfo)
      setProcessInfo(row.id!)
      // workFlowStore.setInitState()
      // workFlowStore.setFlowMainData(info)
      // eventbus.$emit('goWorkFlow', row)
      // appStore.setStatusInfo(workFlowStore.getConfig.name)
    }
  } finally {
    row.handleLoading = false
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 表格高度
 */
const tableHeight = ref(0)
const getHeight = () => {
  const appMain = document.querySelector('.join-flow-dialog')?.clientHeight || 0
  if (appMain > 0) {
    tableHeight.value = appMain - 16 * 2 - 16 - 64
  } else {
    setTimeout(() => {
      getHeight()
    }, 300)
  }
}
onMounted(() => {
  getHeight()
  window.onresize = () => {
    getHeight()
  }
})
</script>

<style lang="scss" scoped></style>
<style lang="scss">
.join-flow-dialog {
  width: calc(100vw - 9 * 2px) !important;
  height: calc(100vh - 168px - 9 * 2px);
  margin-top: calc(168px + 9px);
  margin-bottom: 9px;

  .el-dialog__body {
    height: calc(100% - 16px);
    overflow: hidden;

    .dialog-header-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;

      .left {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: flex-start;

        .left-title {
          font-size: 14px;
          font-weight: 600;
          color: #000;
        }

        .custom-select {
          width: 200px;
          margin-right: 18px;

          .el-cascader {
            width: 100%;
          }
        }
      }

      .right {
        display: inline-flex;
        align-items: center;

        .el-input {
          width: 240px;
          margin-right: 32px;
        }
      }
    }
  }
}
</style>
