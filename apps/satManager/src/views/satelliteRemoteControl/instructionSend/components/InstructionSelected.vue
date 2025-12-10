<template>
  <div class="h-full w-full">
    <div class="flex h-full flex-col">
      <!-- 已选指令 -->
      <vxe-table
        ref="insSelectedTableRef"
        :data="table.data"
        empty-text="暂无数据..."
        show-overflow="tooltip"
        border="none"
        :row-config="{ height: 40 }"
        :height="getInsSelectedTableHeight"
        :row-class-name="markFixedInstruction"
        :scroll-y="{ enabled: true }"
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
        <vxe-column field="code" title="代号" align="center" width="50" />
        <vxe-column field="name" title="指令名称" align="center" min-width="140" />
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
              :active-value="enums.instructionSendType.AUTO_SEND.value"
              :inactive-value="enums.instructionSendType.MANUAL_SEND.value"
            />
          </template>
        </vxe-column>
        <vxe-column title="操作" align="center" width="130">
          <template #default="{ row }">
            <Button
              v-if="canSendDirectly"
              class="operation-button"
              type="warning"
              size="small"
              :disabled="queueStatus === 2"
              @click="showSendConfirmDialog(1, [row])"
            >
              发送
            </Button>
            <Button
              size="small"
              type="danger"
              class="operation-button"
              @click="removeSelectedInstruction(row.uuid)"
            >
              移除
            </Button>
          </template>
        </vxe-column>
      </vxe-table>

      <div v-if="canManage" class="mt-[10px] flex h-[5%] items-center justify-between">
        <!-- 插入方式选择 -->
        <div class="ml-[10px] flex items-center">
          <p class="mr-[10px]">指令插入位置：</p>
          <Radio v-model="insertMethod" :label="1">当前位置</Radio>
          <Radio v-model="insertMethod" :label="2">队列末尾</Radio>
        </div>

        <!-- 发送-保存-导入 快速序列 -->
        <div>
          <Button
            v-if="table.data.length"
            size="small"
            @click="openInsSequenceDialog"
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
            @click="showSendConfirmDialog(2, table.data)"
            :disabled="!queueStatus || !table.data.length"
          >
            发送序列
          </Button>
        </div>
      </div>
    </div>

    <!-- 直接发送Dialog -->
    <SendConfirmDialog ref="sendConfirmDialogRef" />

    <!-- 导入快速序列 -->
    <!-- TODO: 需要创建 ImportInstructionSequence 组件 -->
    <!-- <ImportInstructionSequence /> -->
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Sortable from 'sortablejs'
import { ElMessage } from 'element-plus'

import { useAppStore } from '@common/store'
import { useInstructionSendStore } from '../store/useInstructionSendStore'
import { Switch, Button, Radio } from '@monorepo/ui'
import enums from '../enums/enums'
import SendConfirmDialog from './SendConfirmDialog.vue'
// TODO: 需要找到新项目中的工具函数和 API
// import { getUUID, deepClone } from '@/utils/...'
// import InstructionModel from '@/api/...'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const insSelectedTableRef = ref()
const sendConfirmDialogRef = ref()

const table = ref<{ data: any[]; key: string }>({
  data: [],
  key: '',
})
const insertMethod = ref(1)
let sortable: any = null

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

const getInsSelectedTableHeight = computed(() => {
  return document.body.offsetHeight * 0.54 - 70
})

// TODO: 需要实现事件总线或使用 provide/inject
// const eventBus = useEventBus()

const openImportInstructionSequenceDialog = () => {
  // TODO: 实现事件总线
  // eventBus.emit('openImportInstructionSequenceDialog')
}

const addSelectedInstruction = (ins: any) => {
  // TODO: 需要实现 getUUID 和 deepClone
  // ins.uuid = getUUID()
  ins.uuid = `${Date.now()}-${Math.random()}`
  ins.instructionSendType = enums.instructionSendType.AUTO_SEND.value
  // table.value.data.push(deepClone(ins))
  table.value.data.push(JSON.parse(JSON.stringify(ins)))
  setSelectedInstruction(table.value.data)
}

const batchAddSelectedInstruction = (insArr: any[]) => {
  insArr.forEach((e) => {
    // e.uuid = getUUID()
    e.uuid = `${Date.now()}-${Math.random()}`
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
    const tbody = insSelectedTable.$el?.querySelector('.vxe-table--body-wrapper tbody')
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

  selectedInsArr.splice(index, 1)
}

const insertInsList = async (stationId: number) => {
  if (!table.value.data.length) {
    ElMessage.error('指令队列为空！')
    return
  }

  // TODO: 实现 API 调用
  // const suspendPromise = await InstructionModel.suspendInsSending(currentPlan.value.id)
  // if (!suspendPromise.data.status) {
  //   return
  // }

  // const insList = []
  // table.value.data.forEach((item) => {
  //   if (item.id) {
  //     insList.push({
  //       id: item.id,
  //       sendType: item.instructionSendType,
  //     })
  //   } else {
  //     insList.push({
  //       sendType: item.instructionSendType,
  //       dataBlock: {
  //         insType: item.type,
  //         content: item.content,
  //         description: item.name,
  //       },
  //     })
  //   }
  // })

  // const promise = await InstructionModel.insertIns(
  //   currentPlan.value.id,
  //   insertMethod.value,
  //   insList,
  //   stationId
  // )
  // if (promise.data.status) {
  //   instructionSendStore.setCurrentPlan(promise.data.info)
  //   ElMessage.success('序列发送成功！')
  //   const fixedIns = table.value.data.filter((item) => item.isFixed)
  //   setSelectedInstruction(fixedIns)
  // }
}

const openInsSequenceDialog = () => {
  // TODO: 实现事件总线
  // eventBus.emit('openInsSequenceDialog', table.value.data)
}

const showSendConfirmDialog = (type: number, insList: any[]) => {
  if (!insList || insList.length === 0) {
    ElMessage.error('未选择待发送指令！')
    return
  }
  sendConfirmDialogRef.value?.showDialog(type, insList)
}

const sendInsDirectly = async (stationId: number, row: any) => {
  // TODO: 实现 API 调用
  // const promise = await InstructionModel.insertBlindIns(
  //   currentPlan.value.id,
  //   row.id,
  //   stationId,
  //   satellite.value.id
  // )
  // if (promise.data.status) {
  //   instructionSendStore.setCurrentPlan(promise.data.info)
  //   ElMessage.success(`${row.name} 指令,直接发送成功！`)
  //   if (!row.isFixed) {
  //     removeSelectedInstruction(row.uuid)
  //   }
  // }
}

const sendBlockDirectly = async (stationId: number, row: any) => {
  // TODO: 实现 API 调用
  // const insInfo = {
  //   content: row.content,
  //   description: row.name,
  //   insType: row.type,
  // }
  // const promise = await InstructionModel.insertBlindBlockIns(
  //   currentPlan.value.id,
  //   insInfo,
  //   stationId,
  //   satellite.value.id
  // )
  // if (promise.data.status) {
  //   instructionSendStore.setCurrentPlan(promise.data.info)
  //   ElMessage.success(`${row.name} 指令,直接发送成功！`)
  //   if (!row.isFixed) {
  //     removeSelectedInstruction(row.uuid)
  //   }
  // }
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
  table.value.data = data
  // vxe-table 会自动响应 data 变化
}

const getSelectedInstruction = () => {
  return table.value.data
}

// TODO: 需要实现事件总线监听
// onMounted(() => {
//   eventBus.on('refreshSelectedInsTable', refreshSelectedInsTable)
//   eventBus.on('getSelectedInstruction', getSelectedInstruction)
//   eventBus.on('setSelectedInstruction', setSelectedInstruction)
//   initInsSelectedTableDrag()
// })

// onBeforeUnmount(() => {
//   eventBus.off('refreshSelectedInsTable')
//   eventBus.off('getSelectedInstruction')
//   eventBus.off('setSelectedInstruction')
// })

onMounted(() => {
  initInsSelectedTableDrag()
})

watch(
  () => satellite.value,
  (newSat) => {
    if (!newSat?.id) {
      return
    }
    // 清空已选择指令
    setSelectedInstruction([])
  }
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

/* 高亮显示被固定的指令 */
:deep(.fixed-instruction) {
  background: linen !important;

  td {
    background: unset !important;
  }
}

:deep(.el-radio__label) {
  padding-left: 4px;
}
</style>
