<template>
  <div class="flex-1 overflow-hidden" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      :height="height"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :column-config="{ resizable: true }"
      :export-config="{}"
      :loading="tableLoading"
      :sort-config="{ trigger: 'cell' }"
      align="center"
    >
      <vxe-column type="seq" width="70" fixed="left" title="序号" />
      <vxe-column field="styleName" title="型号" width="130" />
      <vxe-column field="techGroup" title="专业组" width="130" />
      <vxe-column field="name" title="流程名称" min-width="200">
        <template #default="{ row }">
          <div @click="handleFlow(row)">
            <Button link type="primary">{{ row.name }}</Button>
          </div>
        </template>
      </vxe-column>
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
      <vxe-column title="操作" min-width="190">
        <template #default="{ row }">
          <Button link @click="copyFlow(row)">复制</Button>
          <Button link @click="handleFlow(row)" :loading="row.handleLoading">
            查看
          </Button>
          <Button link @click="handleEdit(row)">编辑</Button>
          <Popconfirm
            :title="`是否确认${row.status === 2 ? '终止' : '启动'}流程？`"
            @confirm="changeProcessStatus(row)"
          >
            <template #reference>
              <Button
                link
                :primary="{ color: row.status === 2 ? 'danger' : 'success' }"
                v-auth="['aa', useRoute()]"
              >
                {{ row.status === 2 ? '终止' : '启动' }}
              </Button>
            </template>
          </Popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Popconfirm } from '@monorepo/ui'

import { getNodeListApi } from '@/api/node'
import {
  changeStatusApi,
  getListPageApi,
  getProcessById,
  getProcessTimeApi,
} from '@/api/process'
import { QueryParams, SaveOrUpdateResult } from '@/api/process/types'
import { useUserStore, useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useMaps } from '../hooks/index'
import { StatusEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)

onMounted(async () => {
  eventbus.$on('queryTable', async (params: QueryParams | null) => {
    await updateTable(params || queryParams.value)
  })
  await updateTable(queryParams.value)
})
onUnmounted(() => {
  eventbus.$off('queryTable')
})

/**
 * 获取创建者名字
 */
const getNickname = (userId: string) => {
  return user.idNicknameMap[userId]
}

/**
 * 获取状态描述
 */
const { statusLabelMaps } = useMaps()
const getStatus = computed(() => (status: StatusEnum) => {
  return statusLabelMaps[status]
})

/**
 * 更新表格数据
 */
const tableLoading = ref(false)
const queryParams = ref<QueryParams>({
  style: null,
  techGroup: null,
  name: null,
  status: null,
})
const updateTable = async (params: QueryParams | null) => {
  tableLoading.value = true
  params && (queryParams.value = { ...params })
  const query = params || queryParams.value
  // const { success, info } = await getListPageApi({
  //   ...query,
  //   // @ts-ignore
  //   styleId: query.styleId || query.style,
  // })
  const { success, info } = {
    success: true,
    info: {
      records: [
        {
          id: '1',
          styleName: 'XX-001',
          name: '主结构设计流程',
          startTime: '2024-01-15 08:30:00',
          endTime: '2024-02-15 18:00:00',
          status: 2, // StatusEnum.START
          createUserId: 'user001',
          createTime: '2024-01-10 10:00:00',
          updateUserId: 'user001',
          updateTime: '2024-01-12 14:30:00',
          defApplyUserId: 'user002',
          styleId: 'style001',
          techGroup: 'star' as any, // TechGroupTypeEnum.STAR
          starDesc: '表示由本专业组设计师负责的工作项目',
          squareDesc: '表示由项目办产保助理直接负责的产保工作项目',
          triangleDesc: '表示跨专业组、跨部门的工作项目',
          holidayCfg: [0, 1], // HolidayEnum
          joinUseNodeId: '',
          systemGroup: '结构系统',
        },
        {
          id: '2',
          styleName: 'XX-002',
          name: '电气系统集成流程',
          startTime: '2024-01-20 09:00:00',
          endTime: '2024-03-01 17:30:00',
          status: 7, // StatusEnum.STOP
          createUserId: 'user003',
          createTime: '2024-01-15 09:15:00',
          updateUserId: 'user003',
          updateTime: '2024-01-18 16:45:00',
          defApplyUserId: 'user004',
          styleId: 'style002',
          techGroup: 'square' as any, // TechGroupTypeEnum.SQUARE
          starDesc: '表示由本专业组设计师负责的工作项目',
          squareDesc: '表示由项目办产保助理直接负责的产保工作项目',
          triangleDesc: '表示跨专业组、跨部门的工作项目',
          holidayCfg: [0],
          joinUseNodeId: '',
          systemGroup: '电气系统',
        },
        {
          id: '3',
          styleName: 'XX-003',
          name: '软件开发测试流程',
          startTime: '2024-02-01 08:00:00',
          endTime: '2024-04-01 18:00:00',
          status: 2,
          createUserId: 'user005',
          createTime: '2024-01-25 11:30:00',
          updateUserId: 'user005',
          updateTime: '2024-01-28 13:20:00',
          defApplyUserId: 'user006',
          styleId: 'style003',
          techGroup: 'triangle' as any, // TechGroupTypeEnum.TRIANGLE
          starDesc: '表示由本专业组设计师负责的工作项目',
          squareDesc: '表示由项目办产保助理直接负责的产保工作项目',
          triangleDesc: '表示跨专业组、跨部门的工作项目',
          holidayCfg: [0, 2],
          joinUseNodeId: '',
          systemGroup: '软件系统',
        },
        {
          id: '4',
          styleName: 'XX-004',
          name: '热控系统验证流程',
          startTime: '2024-01-25 08:30:00',
          endTime: '2024-03-15 17:00:00',
          status: 7,
          createUserId: 'user007',
          createTime: '2024-01-20 15:45:00',
          updateUserId: 'user007',
          updateTime: '2024-01-23 09:30:00',
          defApplyUserId: 'user008',
          styleId: 'style004',
          techGroup: '热控专业组',
          starDesc: '表示由本专业组设计师负责的工作项目',
          squareDesc: '表示由项目办产保助理直接负责的产保工作项目',
          triangleDesc: '表示跨专业组、跨部门的工作项目',
          holidayCfg: [0, 1, 2],
          joinUseNodeId: '',
          systemGroup: '热控系统',
        },
        {
          id: '5',
          styleName: 'XX-005',
          name: '机械装配工艺流程',
          startTime: '2024-02-10 09:00:00',
          endTime: '2024-04-10 18:30:00',
          status: 2,
          createUserId: 'user009',
          createTime: '2024-02-05 08:15:00',
          updateUserId: 'user009',
          updateTime: '2024-02-08 17:40:00',
          defApplyUserId: 'user010',
          styleId: 'style005',
          techGroup: '机械专业组',
          starDesc: '表示由本专业组设计师负责的工作项目',
          squareDesc: '表示由项目办产保助理直接负责的产保工作项目',
          triangleDesc: '表示跨专业组、跨部门的工作项目',
          holidayCfg: [0],
          joinUseNodeId: '',
          systemGroup: '机械系统',
        },
      ],
    },
  }
  if (success && workFlowStore.gotoFlowInfo?.processId) {
    const target = info.records.find(
      (item: any) => item.id === workFlowStore.gotoFlowInfo?.processId
    )

    if (target) {
      handleFlow(target)
      tableLoading.value = false
      return
    } else if (workFlowStore.gotoFlowInfo?.processId) {
      // 这是一个子流程
      const { success, info } = await getProcessById(
        workFlowStore.gotoFlowInfo?.processId
      )
      if (success) {
        handleFlow(info)
      }
      return
    }
  }

  if (success && xTable.value) {
    xTable.value.reloadData(info.records)
  }

  tableLoading.value = false
}

/**
 * 复制流程
 */
const copyFlow = (row: SaveOrUpdateResult) => {
  eventbus.$emit('openCreateFlowDialog', { row: cloneDeep(row), mode: 'copy' })
}
/**
 * 查看流程
 */
const handleFlow = async (row: SaveOrUpdateResult) => {
  row.handleLoading = true
  try {
    const { success, info } = await getNodeListApi(row.id as string)
    if (success) {
      workFlowStore.setCurrentFlow('flowMainData')
      workFlowStore.setInitState()
      workFlowStore.setFlowMainData(info)
      eventbus.$emit('goWorkFlow', row)
      workFlowStore.setStatusInfo(workFlowStore.getConfig.name)
      await setProcessInfo(row.id!)
    }
  } finally {
    row.handleLoading = false
  }
}

/**
 * 获取和设置流程的更新时间
 */
async function setProcessInfo(processId: string) {
  const { success, info } = await getProcessTimeApi(processId)
  if (success) {
    workFlowStore.setProcessInfo(info)
  }
}

/**
 * 编辑流程
 */
const handleEdit = (row: SaveOrUpdateResult) => {
  eventbus.$emit('openCreateFlowDialog', { row, mode: 'modify' })
}

/**
 * 流程暂停和启动
 */
const changeProcessStatus = async (row: SaveOrUpdateResult) => {
  const status =
    row.status === StatusEnum.START ? StatusEnum.STOP : StatusEnum.START
  const { success } = await changeStatusApi(row.id!, status)
  if (success) {
    ElMessage.success('操作成功')
    await updateTable(queryParams.value)
  }
}
</script>
<style lang="scss" scoped></style>
