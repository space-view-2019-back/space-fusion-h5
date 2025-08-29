<template>
  <el-dialog
    v-model="visible"
    class="join-flow-dialog"
    :destroy-on-close="true"
    fullscreen
  >
    <div class="flex h-[calc(100vh-48px)] flex-col overflow-hidden">
      <div class="flex h-[64px] items-center gap-2">
        <span>型号</span>
        <el-cascader
          v-model="queryParams.style"
          :options="modelOptions"
          :show-all-levels="false"
          style="width: 240px"
        />
        <span class="ml-4">专业组</span>
        <el-select
          style="width: 240px"
          v-model="queryParams.techGroup"
          :options="proGroupOptions"
        />
        <span class="ml-4">状态</span>
        <el-select
          style="width: 240px"
          v-model="queryParams.status"
          :options="statusOptions"
        />
        <el-input
          style="width: 240px; margin-left: 64px"
          v-model.lazy="queryParams.name"
          :suffix-icon="Search"
          placeholder="搜索流程名称"
          clearable
        />
      </div>
      <div class="flex-1 overflow-hidden" ref="tableContainerRef">
        <vxe-table
          stripe
          border="inner"
          show-overflow
          show-header-overflow
          ref="xTable"
          :height="height"
          :row-config="{
            isCurrent: true,
            isHover: true,
            useKey: true,
            height: 50,
          }"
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
                type="primary"
                @click="handleFlow(row)"
                :loading="row.handleLoading"
              >
                查看
              </el-button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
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

const tableContainerRef = ref<HTMLElement>()
const { height } = useElementSize(tableContainerRef)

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
</script>

<style lang="scss" scoped></style>
