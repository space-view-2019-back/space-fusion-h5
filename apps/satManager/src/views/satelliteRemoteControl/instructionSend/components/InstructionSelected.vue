<template>
  <div class="h-[calc(100%-35px)] w-full" ref="insSelectedTableContainerRef">
    <div class="flex h-full flex-col">
      <!-- 已选指令 -->
      <vxe-table
        ref="insSelectedTableRef"
        :data="table.data"
        empty-text="暂无数据..."
        show-overflow="tooltip"
        border="none"
        :row-config="{
          height: 40,
          useKey: true,
          keyField: 'uuid',
          isHover: true,
        }"
        :height="insSelectedTableHeight - 40"
        :row-class-name="markFixedInstruction"
        :scroll-y="{ enabled: true, gt: 20 }"
        align="center"
      >
        <vxe-column type="seq" title="序号" align="center" width="45" />
        <vxe-column title="固定" align="center" width="45">
          <template #default="{ row }">
            <svg
              v-if="row.isFixed"
              @click="unfixedInstruction(row)"
              class="icon cursor-pointer"
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
            >
              <path
                d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                fill="#2c2c2c"
              />
            </svg>
            <svg
              v-else
              @click="fixedInstruction(row)"
              class="icon cursor-pointer"
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
            >
              <path
                d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
                fill="#bfbfbf"
              />
            </svg>
          </template>
        </vxe-column>
        <vxe-column field="code" title="代号" align="center" width="70" />
        <vxe-column
          field="name"
          title="指令名称"
          align="center"
          min-width="130"
        />
        <vxe-column
          v-if="canManage"
          field="content"
          title="指令数据"
          align="center"
          min-width="90"
        />
        <vxe-column title="前后判" align="center" width="65">
          <template #default="{ row }">
            <Switch
              v-model="row.instructionSendType"
              size="small"
              :active-value="enums.instructionSendType.AUTO_SEND.value"
              :inactive-value="enums.instructionSendType.MANUAL_SEND.value"
            />
          </template>
        </vxe-column>
        <vxe-column title="操作" align="center" width="130">
          <template #default="{ row }">
            <Button
              v-if="canSendDirectly"
              class="operation-button ml-[5px]"
              type="warning"
              size="small"
              :disabled="queueStatus === 2"
              @click="showSendConfirmDialog(1, [row])"
              v-auth="['指令发送', route, satellite?.id]"
            >
              发送
            </Button>
            <Button
              size="small"
              type="danger"
              class="operation-button !ml-[5px]"
              @click="removeSelectedInstruction(row.uuid)"
            >
              移除
            </Button>
          </template>
        </vxe-column>
      </vxe-table>

      <div v-if="canManage" class="flex items-center justify-between p-[5px]">
        <!-- 插入方式选择 -->
        <div class="ml-[10px] flex items-center">
          <p class="mr-[10px]">指令插入位置：</p>
          <RadioGroup v-model="insertMethod" size="small">
            <Radio :label="1" :value="1" size="small">当前位置</Radio>
            <Radio :label="2" :value="2" size="small">队列末尾</Radio>
          </RadioGroup>
        </div>

        <!-- 发送-保存-导入 快速序列 -->
        <div>
          <Button
            v-if="table.data.length"
            size="small"
            @click="openInsSequenceDialog"
            v-auth="['保存快速序列', route, satellite?.id]"
          >
            保存为快速序列
          </Button>

          <Button
            v-else
            size="small"
            @click="openImportInstructionSequenceDialog"
          >
            导入快速序列
          </Button>

          <Button
            size="small"
            type="primary"
            :disabled="!queueStatus || !table.data.length"
            @click="showSendConfirmDialog(2, table.data)"
            v-auth="['指令发送', route, satellite?.id]"
          >
            发送序列
          </Button>
        </div>
      </div>
    </div>

    <!-- 直接发送Dialog -->
    <SendConfirmDialog
      ref="sendConfirmDialogRef"
      @send-ins-directly="sendInsDirectly"
      @send-block-directly="sendBlockDirectly"
      @insert-ins-list="insertInsList"
    />

    <!-- 导入快速序列 -->
    <ImportInstructionSequence v-model:visible="importDialogVisible" />

    <!-- 保存快速序列 -->
    <SequenceEditDialog
      v-model:visible="editDialog.isVisible"
      v-model:name="editDialog.name"
      v-model:description="editDialog.description"
      :data="editDialog.data"
      :is-modify="editDialog.isModify"
      :sequence-options="sequenceOptions"
      @change="onEditDialogInsSequenceChange"
      @save="saveInsSequence"
      @cancel="editDialog.isVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
// TODO: 需要找到新项目中的工具函数和 API
import { getUUID } from '@satManager/utils/globalFunction'
import { useElementSize } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import Sortable from 'sortablejs'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Radio, RadioGroup, Switch } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { instructionQueueApi, userSequenceApi } from '@/utils/generatedRequest'

import enums from '../enums/enums'
import { useInstructionSendStore } from '../store/useInstructionSendStore'
import ImportInstructionSequence from './ImportInstructionSequence.vue'
import SendConfirmDialog from './SendConfirmDialog.vue'
import SequenceEditDialog from './SequenceEditDialog.vue'

// import InstructionModel from '@/api/...'
const route = useRoute()
const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const insSelectedTableRef = ref()
const sendConfirmDialogRef = ref()
const importDialogVisible = ref(false)

const table = ref<{ data: any[]; key: string }>({
  data: [],
  key: '',
})
const insertMethod = ref(1)
let sortable: any = null

const sequenceOptions = ref<any[]>([])
const editDialog = ref({
  isModify: false,
  id: null as number | null,
  isVisible: false,
  name: '',
  description: '',
  data: [] as any[],
})

const insSelectedTableContainerRef = ref()
const { height: insSelectedTableHeight } = useElementSize(
  insSelectedTableContainerRef
)

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)
const queueStatus = computed(() => instructionSendStore.queueStatus)

// TODO: 需要实现权限检查逻辑
const canManage = computed(() => {
  // return auth('manage', route, satellite.value)
  return true
})

const canSendDirectly = computed(() => {
  // return auth('sendDirectly', route, satellite.value)
  return true
})

// TODO: 需要实现事件总线或使用 provide/inject
// const eventBus = useEventBus()

const openImportInstructionSequenceDialog = () => {
  importDialogVisible.value = true
}

const addSelectedInstruction = (ins: any) => {
  ins.uuid = getUUID()
  ins.instructionSendType = enums.instructionSendType.AUTO_SEND.value
  // table.value.data.push(deepClone(ins))
  table.value.data.push(JSON.parse(JSON.stringify(ins)))
  setSelectedInstruction(table.value.data)

  console.log(table.value, 'table.value')
}

const batchAddSelectedInstruction = (insArr: any[]) => {
  insArr.forEach((e) => {
    e.uuid = getUUID()
    e.code = '-'
    e.name = e.description
    e.instructionSendType = 1
    // table.value.data.push(deepClone(e))
    table.value.data.push(JSON.parse(JSON.stringify(e)))
  })
  setSelectedInstruction(table.value.data)
}

const initInsSelectedTableDrag = () => {
  nextTick(() => {
    const insSelectedTable = insSelectedTableRef.value
    if (!insSelectedTable) return

    // vxe-table 的 body 选择器
    const tbody = insSelectedTable.$el?.querySelector(
      '.vxe-table--body-wrapper tbody'
    )
    if (!tbody) return

    sortable = Sortable.create(tbody, {
      handle: '.vxe-body--row',
      animation: 400,
      onEnd: ({ newIndex, oldIndex }: any) => {
        if (newIndex === undefined || oldIndex === undefined) return

        const currRow = table.value.data.splice(oldIndex, 1)[0]
        table.value.data.splice(newIndex, 0, currRow)

        // vxe-table 会自动响应 data 变化，不需要手动重绘
        setSelectedInstruction(table.value.data)

        nextTick(() => {
          // 重绘dom后sortable失效，重新初始化
          initInsSelectedTableDrag()
        })
      },
    })
  })
}

const removeSelectedInstruction = (uuid: string) => {
  const selectedInsArr = table.value.data
  const index = selectedInsArr.findIndex((item) => item.uuid === uuid)
  if (index === -1) return
  const currentIns = selectedInsArr[index]
  if (currentIns.isFixed) {
    ElMessage.warning(`指令 ${currentIns.name} 已被固定，请解除固定后移除！`)
    return
  }

  console.log(selectedInsArr, 'selectedInsArr')
  console.log(index, 'index')

  if (selectedInsArr.length) {
    selectedInsArr.splice(index, 1)
  }
}

const insertInsList = async (stationId: number) => {
  if (!table.value.data.length) {
    ElMessage.error('指令队列为空！')
    return
  }

  if (!currentPlan.value?.id) {
    ElMessage.error('近期无过境圈次！')
    return
  }

  const suspendPromise =
    await instructionQueueApi.instructionQueueControllerSuspendInsSending({
      telemetryPlanId: String(currentPlan.value.id),
      satelliteId: satellite.value?.id || '',
    })
  if (!suspendPromise.data.status) {
    return
  }

  const insList: any[] = []
  table.value.data.forEach((item) => {
    if (item.id) {
      insList.push({
        id: item.id,
        sendType: item.instructionSendType,
      })
    } else {
      insList.push({
        sendType: item.instructionSendType,
        dataBlock: {
          insType: String(item.type) as any,
          content: item.content,
          description: item.name,
        },
      })
    }
  })

  if (!currentPlan.value?.id) {
    ElMessage.error('近期无过境圈次！')
    return
  }

  const promise =
    await instructionQueueApi.instructionQueueControllerInsertQueueInstruction({
      telemetryPlanId: String(currentPlan.value.id),
      insertType: String(insertMethod.value) as any,
      instructionVos: insList,
      stationId: getNewStationId(stationId),
      satelliteId: satellite.value?.id || '',
    })
  if (promise.data.status) {
    // instructionSendStore.setCurrentPlan(promise.data.info)
    ElMessage.success('序列发送成功！')
    const fixedIns = table.value.data.filter((item) => item.isFixed)
    setSelectedInstruction(fixedIns)

    // 指令队列进度滚动到底部
    setTimeout(() => {
      eventbus.$emit('scrollToBottom')
    }, 1000)
  }
}

const getNewStationId = (stationId: any) => {
  if (stationId) {
    if (Array.isArray(stationId)) {
      return stationId[stationId.length - 1]
    }

    return stationId
  }
  return instructionSendStore.currentPlan?.sendStationId || ''
}

/**
 * 打开指令序列编辑Dialog
 */
const openInsSequenceDialog = () => {
  // 清空原值
  editDialog.value = {
    isModify: false,
    id: null,
    isVisible: true,
    name: '',
    description: '',
    data: [],
  }

  // 获取当前已选指令
  editDialog.value.data = cloneDeep(table.value.data)
}

/**
 * 用户序列编辑框中选中序列变更触发事件
 */
const onEditDialogInsSequenceChange = (sequenceName: string) => {
  const sequence = sequenceOptions.value.find((e) => e.name === sequenceName)
  editDialog.value.description = sequence ? sequence.description : ''
  editDialog.value.isModify = !!sequence
}

/**
 * 查询快速序列
 */
const queryInsSequence = async () => {
  if (!satellite.value?.id) {
    sequenceOptions.value = []
    return
  }
  try {
    const response = await userSequenceApi.userSequenceControllerList({
      satelliteId: String(satellite.value.id),
    })
    if (response.data?.status && response.data?.info) {
      sequenceOptions.value = response.data.info
    } else {
      sequenceOptions.value = []
    }
  } catch (error) {
    console.error('查询快速序列失败:', error)
    sequenceOptions.value = []
  }
}

/**
 * 保存快速序列事件
 */
const saveInsSequence = async () => {
  if (!editDialog.value.name) {
    ElMessage.error('未指定序列名称!')
    return
  }

  if (!satellite.value?.id) {
    ElMessage.error('未选择卫星!')
    return
  }

  // 判断是是否是修改快速序列
  const sequence = sequenceOptions.value.find(
    (e) => e.name === editDialog.value.name
  )

  const insSeqDTOList = editDialog.value.data.map((sequenceIns) => {
    return {
      type: String(sequenceIns.type) as any,
      code: sequenceIns.code || '',
      name: sequenceIns.name || '',
      content: sequenceIns.content || '',
      instructionId: sequenceIns.id ? String(sequenceIns.id) : undefined,
    }
  })

  try {
    const response = await userSequenceApi.userSequenceControllerSaveOrUpdate({
      id: sequence ? String(sequence.id) : undefined,
      name: editDialog.value.name,
      description: editDialog.value.description || undefined,
      satelliteId: String(satellite.value.id),
      insSeqDTOList: insSeqDTOList,
    })

    editDialog.value.isVisible = false

    if (response.data?.status) {
      await queryInsSequence()
      ElMessage.success('快速序列保存成功！')
      // 通知 InstructionSequence 组件更新序列列表
      eventbus.$emit('batchSaveInsSequence')
    } else {
      ElMessage.error(
        `快速序列保存失败！原因：${response.data?.msg || '未知错误'}`
      )
    }
  } catch (error) {
    console.error('保存快速序列失败:', error)
    ElMessage.error('快速序列保存失败！')
  }
}

const showSendConfirmDialog = (type: number, insList: any[]) => {
  if (!insList || insList.length === 0) {
    ElMessage.error('未选择待发送指令！')
    return
  }
  sendConfirmDialogRef.value?.showDialog(type, insList)
}

const sendInsDirectly = async (stationId: number, row: any) => {
  console.log(getNewStationId(stationId), 'getNewStationId(stationId)')

  const promise =
    await instructionQueueApi.instructionQueueControllerInsertBlindIns({
      satelliteId: satellite.value?.id || '',
      stationId: getNewStationId(stationId),
      instructionId: row.id,
    })
  if (promise.data.status) {
    // instructionSendStore.setCurrentPlan(promise.data.info)
    ElMessage.success(`${row.name} 指令,直接发送成功！`)
    if (!row.isFixed) {
      removeSelectedInstruction(row.uuid)
    }

    // 判断响应圈次和当前圈次是否一致
    const responsePlan = promise.data.info
    const currentPlan = instructionSendStore.currentPlan
    if (responsePlan?.id != currentPlan.id) {
      // 切换圈次
      instructionSendStore.setCurrentPlan(responsePlan)
    }

    // 指令队列进度滚动到底部
    setTimeout(() => {
      eventbus.$emit('scrollToBottom')
    }, 1000)
  }
}

const sendBlockDirectly = async (stationId: number, row: any) => {
  const dataBlock = {
    content: row.content,
    description: row.name,
    insType: String(row.type) as any,
  }

  console.log(getNewStationId(stationId), 'getNewStationId(stationId)')

  const promise =
    await instructionQueueApi.instructionQueueControllerInsertBlindIns({
      satelliteId: satellite.value?.id || '',
      stationId: getNewStationId(stationId),
      dataBlock: dataBlock,
    })
  if (promise.data.status) {
    ElMessage.success(`${row.name} 指令,直接发送成功！`)
    if (!row.isFixed) {
      removeSelectedInstruction(row.uuid)
    }

    // 指令队列进度滚动到底部
    setTimeout(() => {
      eventbus.$emit('scrollToBottom')
    }, 1000)
  }
}

const fixedInstruction = (row: any) => {
  row.isFixed = true
  ElMessage.success(`指令 ${row.name} 已固定！`)
}

const unfixedInstruction = (row: any) => {
  row.isFixed = false
  ElMessage.success(`指令 ${row.name} 已解除固定！`)
}

const markFixedInstruction = (data: any) => {
  const row = data.row
  if (row.isFixed) {
    return 'fixed-instruction'
  }
  return ''
}

const refreshSelectedInsTable = () => {
  // vxe-table 会自动响应 data 变化，直接更新即可
  // 如果需要强制刷新，可以触发响应式更新
}

const setSelectedInstruction = (data: any[]) => {
  table.value.data = data.map((i) => i)

  console.log(table.value.data, 'table.value.data')
}

const getSelectedInstruction = () => {
  return table.value.data
}

onMounted(() => {
  initInsSelectedTableDrag()
  // 查询快速序列
  queryInsSequence()
  // 监听打开序列编辑对话框事件
  eventbus.$on('openInsSequenceDialog', (selectedInsList: any[]) => {
    editDialog.value = {
      isModify: false,
      id: null,
      isVisible: true,
      name: '',
      description: '',
      data: cloneDeep(selectedInsList || table.value.data),
    }
  })
  // 监听设置已选指令事件（当切换指令序列时触发）
  eventbus.$on('setSelectedInstruction', setSelectedInstruction)

  // 监听设置固定所有指令事件
  eventbus.$on('setFixedAll', (isFixed: boolean) => {
    table.value.data.forEach((item) => {
      item.isFixed = isFixed
    })
  })
})

onBeforeUnmount(() => {
  eventbus.$off('openInsSequenceDialog')
  eventbus.$off('setSelectedInstruction')
  eventbus.$off('setFixedAll')
})

watch(
  () => satellite.value,
  (newSat) => {
    if (!newSat?.id) {
      return
    }
    // 清空已选择指令
    setSelectedInstruction([])
    // 查询快速序列
    queryInsSequence()
  },
  { immediate: true }
)

defineExpose({
  addSelectedInstruction,
  batchAddSelectedInstruction,
  insertInsList,
  sendInsDirectly,
  sendBlockDirectly,
  refreshSelectedInsTable,
  setSelectedInstruction,
  getSelectedInstruction,
})
</script>

<style scoped lang="scss">
.operation-button {
  padding: 6px 10px;
}

.vxe-table {
  font-size: 12px !important;
}

/* 高亮显示被固定的指令 */
:deep(.fixed-instruction) {
  background: var(--fill-darker) !important;

  td {
    background: unset !important;
  }
}

:deep(.el-radio__label) {
  padding-left: 4px;
}
</style>
