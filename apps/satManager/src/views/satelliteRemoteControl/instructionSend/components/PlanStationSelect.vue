<template>
  <!-- <el-select v-model="newStationId" @change="onStationChange"> -->
  <Cascader
    v-model:model-value="newStationId"
    label=""
    prop="receiveStationId"
    showType="dialog"
    style="width: 100%"
    filterable
    :props="{ label: 'name', value: 'id', children: 'stationList' }"
    :options="stationOptions"
  >
    <template #default="{ node, data }">
      <span>{{ data.name }}</span>
      <span v-if="data.info" class="ml-[5px] text-[#ff8f00]">
        {{ data.info }}
      </span>
    </template>
  </Cascader>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Cascader, CustomFormItem, Select, SelectOption } from '@monorepo/ui'

import { stationApi } from '@/utils/generatedRequest'

import { useInstructionSendStore } from '../store/useInstructionSendStore'

const props = defineProps<{
  satelliteId: string
}>()

const instructionSendStore = useInstructionSendStore()

const newStationId = ref<number | string>()
const stationOptions = ref<any[]>([])
const planStationInfo = ref<any>({})
const rawStationList = ref<any[]>([])

const currentPlan = computed(() => instructionSendStore.currentPlan)

const getPlanStationInfo = async () => {
  if (!currentPlan.value?.id) {
    ElMessage.warning('当前暂无圈次信息')
    return
  }

  const promise = await stationApi.stationControllerReceiveInfo({
    satelliteId: props.satelliteId,
    telemetryPlanId: currentPlan.value?.id,
  })

  planStationInfo.value = promise.data.info
}

const markPlanStationInfo = () => {
  const { planned, receive, send } = planStationInfo.value

  const list = cloneDeep(rawStationList.value)

  if (planned) {
    list.forEach((group) => {
      const targetStation = group.stationList?.find(
        (item: any) => item.id === planned
      )
      if (targetStation) {
        targetStation.info = '计划'
      }
    })
  }

  if (receive) {
    list.forEach((group) => {
      const targetStation = group.stationList?.find(
        (item: any) => item.id === receive
      )
      if (targetStation) {
        targetStation.info = targetStation.info
          ? targetStation.info + '、遥测接收 '
          : '遥测接收'
      }
    })
  }

  if (send) {
    list.forEach((group) => {
      const targetStation = group.stationList?.find(
        (item: any) => item.id === send
      )
      if (targetStation) {
        targetStation.info = targetStation.info
          ? targetStation.info + '、指令发送 '
          : '指令发送'
      }
    })
  }

  stationOptions.value = list
}

const getStationOptions = async () => {
  const res = await stationApi.stationControllerSelectList({
    functions: '测控',
    satelliteIds: [props.satelliteId || ''],
  })

  if (res?.data?.status) {
    const list: any[] = res.data.info || []
    rawStationList.value = list
    markPlanStationInfo()
  }
}

const getStationDetail = async () => {
  await getPlanStationInfo()
  await getStationOptions()
}

const getNewStationId = () => {
  return newStationId.value
}

defineExpose({
  getStationDetail,
  getNewStationId,
})

onMounted(() => {
  getStationDetail()
})
</script>

<style scoped lang="scss"></style>
