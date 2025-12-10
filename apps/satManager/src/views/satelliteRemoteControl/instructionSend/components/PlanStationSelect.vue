<template>
  <Select v-model="newStationId" @change="onStationChange">
    <SelectOption
      v-for="(item, index) in stationOptions"
      :key="index"
      :label="item.name"
      :value="item.id"
    >
      <span class="float-left">{{ item.name }}</span>
      <span class="float-right text-[13px] text-[#ff8f00]">{{ item.info }}</span>
    </SelectOption>
  </Select>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { useInstructionSendStore } from '../store/useInstructionSendStore'
import { Select, SelectOption } from '@monorepo/ui'
// TODO: 需要找到新项目中的 API
// import StationModel from '@/api/...'
// import SatelliteStationModel from '@/api/...'

const props = defineProps<{
  satelliteId: string
}>()

const instructionSendStore = useInstructionSendStore()

const newStationId = ref<number | null>(null)
const stationOptions = ref<any[]>([])
const planStationInfo = ref<any>({})

const currentPlan = computed(() => instructionSendStore.currentPlan)

const getPlanStationInfo = async () => {
  // TODO: 实现 API 调用
  // const promise = await StationModel.getPlanStationInfo(props.satelliteId, currentPlan.value.id)
  // planStationInfo.value = promise.data.info
}

const markPlanStationInfo = () => {
  const { planned, receive, send } = planStationInfo.value

  if (planned) {
    const targetIndex = stationOptions.value.findIndex((item) => item.id === planned)
    if (targetIndex !== -1) {
      const targetStation = stationOptions.value[targetIndex]
      newStationId.value = targetStation.id
      targetStation.info = '计划'
    }
  }

  if (receive) {
    const targetIndex = stationOptions.value.findIndex((item) => item.id === receive)
    if (targetIndex !== -1) {
      const stationOption = stationOptions.value[targetIndex]
      stationOption.info = stationOption.info
        ? `${stationOption.info}、遥测接收 `
        : '遥测接收'
    }
  }

  if (send) {
    const targetIndex = stationOptions.value.findIndex((item) => item.id === send)
    if (targetIndex !== -1) {
      const stationOption = stationOptions.value[targetIndex]
      stationOption.info = stationOption.info
        ? `${stationOption.info}、指令发送 `
        : '指令发送'
    }
  }
}

const getStationOptions = async () => {
  // TODO: 实现 API 调用
  // const promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(
  //   props.satelliteId,
  //   '测控'
  // )
  // stationOptions.value = promise.data.info
}

const getStationDetail = async () => {
  await getPlanStationInfo()
  await getStationOptions()
  markPlanStationInfo()
}

const onStationChange = () => {
  // 通过事件或回调通知父组件
  // TODO: 需要实现父组件回调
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
