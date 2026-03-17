<template>
  <div class="flex-1 overflow-hidden" ref="tableContainer">
    <vxe-table
      stripe
      border="inner"
      show-overflow
      show-header-overflow
      ref="xTable"
      :height="height"
      :auto-resize="false"
      :row-config="{ isCurrent: true, isHover: true, useKey: true, height: 60 }"
      :column-config="{ resizable: true }"
      :virtual-y-config="{ enabled: true, gt: 0 }"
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
          <Button
            type="primary"
            link
            @click="copyFlow(row)"
            v-auth="['创建、编辑、复制流程', route]"
          >
            复制
          </Button>
          <Button
            type="primary"
            link
            @click="handleFlow(row)"
            :loading="row.handleLoading"
          >
            查看
          </Button>
          <Button
            type="success"
            link
            @click="handleEdit(row)"
            v-auth="['创建、编辑、复制流程', route]"
          >
            编辑
          </Button>
          <Popconfirm
            :title="`是否确认${row.status === 2 ? '终止' : '启动'}流程？`"
            @confirm="changeProcessStatus(row)"
          >
            <template #reference>
              <Button
                v-auth="['启动、终止流程', route]"
                link
                :type="row.status === 2 ? 'danger' : 'success'"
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
import { cloneDeep, debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-table'

import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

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
import { useAppStore, useUserStore, useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { createFlowMainData, useMaps } from '../hooks/index'
import { StatusEnum } from '../types'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()
const route = useRoute()
const app = useAppStore()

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

  const { status, info } = await getListPageApi({
    ...query,
    // @ts-ignore
    styleId: query.styleId || query.style,
  })

  if (status && workFlowStore.gotoFlowInfo?.processId) {
    const target = info.records.find(
      (item: any) => item.id === workFlowStore.gotoFlowInfo?.processId
    )

    if (target) {
      handleFlow(target)
      tableLoading.value = false
      return
    } else if (workFlowStore.gotoFlowInfo?.processId) {
      // 这是一个子流程
      const { status, info } = await getProcessById(
        workFlowStore.gotoFlowInfo?.processId
      )
      if (status) {
        handleFlow(info)
      }
      return
    }
  }

  if (status && xTable.value) {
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
    const { status, info } = await getNodeListApi(row.id as string)
    if (status) {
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
  const { status, info } = await getProcessTimeApi(processId)
  if (status) {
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
  const _status =
    row.status === StatusEnum.START ? StatusEnum.STOP : StatusEnum.START
  const { status } = await changeStatusApi(row.id!, _status)
  if (status) {
    ElMessage.success('操作成功')
    await updateTable(queryParams.value)
  }
}

watch(
  [() => app.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>
<style lang="scss" scoped></style>
