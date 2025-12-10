<template>
  <div class="relative flex items-center justify-between">
    <div class="flex-1">
      <!-- 这里可以集成新项目的 ConstellationPageHeader -->
      <!-- 暂时使用占位 -->
    </div>

    <div class="absolute right-[20px] top-[6px] flex h-[40px] items-center">
      <!-- Tcp管理  -->
      <Button
        v-if="canShowTcpManage && satellite && currentPlan"
        type="primary"
        @click="showTcpManageDialog"
      >
        Tcp管理
      </Button>

      <!-- 地面站切换 -->
      <PlanStationSelect
        v-if="canShowStationManage && satellite && currentPlan"
        ref="planStationSelectRef"
        class="plan-station-select"
        :satellite-id="satellite.id"
      />

      <!-- 圈次选择 -->
      <span
        v-if="currentPlan"
        class="ml-[10px] cursor-pointer text-[#2b9ad2]"
        @click.stop="openPlanSelectPage"
      >
        {{ currentPlan.code || '圈次选择' }}
      </span>
    </div>

    <!-- 测控圈次选择页面 -->
    <!-- TODO: 需要找到新项目中的 PlanSelectPage 组件 -->
    <!-- <PlanSelectPage
      v-if="satellite"
      ref="planSelectPageRef"
      :mission-type="1"
      :satellite-id="satellite ? String(satellite.id) : ''"
      @on-plan-selected="onPlanSelected"
    /> -->

    <!-- Tcp管理Dialog -->
    <TcpManageDialog ref="tcpManageDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'

import { useAppStore } from '@common/store'
import { useInstructionSendStore } from '../store/useInstructionSendStore'
import {  Button } from '@monorepo/ui'
import PlanStationSelect from './PlanStationSelect.vue'
import TcpManageDialog from './TcpManageDialog.vue'
// TODO: 需要找到新项目中的 PlanSelectPage 组件路径
// import PlanSelectPage from '@/components/PlanSelectPage.vue'

const appStore = useAppStore()
const instructionSendStore = useInstructionSendStore()

const planStationSelectRef = ref()
const planSelectPageRef = ref()
const tcpManageDialogRef = ref()

const satellite = computed(() => appStore.satellite)
const currentPlan = computed(() => instructionSendStore.currentPlan)

// TODO: 需要实现权限检查逻辑
const canShowTcpManage = computed(() => {
  // return auth('tcpManage', route, satellite.value)
  return true
})

const canShowStationManage = computed(() => {
  // return auth('stationManage', route, satellite.value)
  return true
})

const handleSatelliteChange = async (satellite: any) => {
  emit('on-satellite-change', satellite)
  // 获取新卫星的上一圈测控圈次或当前正过境测控圈次
  // TODO: 实现 API 调用
  // const promise = await SatelliteModel.preTelemetryPlan(satellite.id)
  // const planInfo = promise.data.info
  // if (!planInfo) {
  //   ElMessage.warning('当前卫星无上一圈或正过境圈次！')
  //   instructionSendStore.setCurrentPlan(null)
  //   return
  // }
  // instructionSendStore.setCurrentPlan(planInfo)
  // await nextTick()
  // planStationSelectRef.value?.getStationDetail()
}

const openPlanSelectPage = () => {
  // TODO: 实现圈次选择页面打开逻辑
  // planSelectPageRef.value?.openPlanSelectPage()
  console.log('打开圈次选择页面')
}

const onPlanSelected = (plan: any) => {
  // ElMessage.success('测控圈次变更成功！')
  instructionSendStore.setCurrentPlan(plan)
  planStationSelectRef.value?.getStationDetail()
}

const onStationChange = async (newStationId: number) => {
  // 地面站切换
  // TODO: 实现 API 调用
  // const promise = await StationModel.changeTelemetryPlanStation(currentPlan.value.id, newStationId)
  // instructionSendStore.setCurrentPlan(promise.data.info)
  // await planStationSelectRef.value?.getStationDetail()
}

const showTcpManageDialog = () => {
  tcpManageDialogRef.value?.showDialog(satellite.value.id)
}

const emit = defineEmits<{
  'on-satellite-change': [satellite: any]
}>()

defineExpose({
  onStationChange,
})
</script>

<style scoped lang="scss">
:deep(.plan-station-select) {
  .el-input__inner {
    width: 200px;
    border: unset;
    color: #2b9ad2;
    padding: unset;
    text-align: center;
    background: transparent;
  }

  .el-input__suffix {
    display: none;
  }
}
</style>
