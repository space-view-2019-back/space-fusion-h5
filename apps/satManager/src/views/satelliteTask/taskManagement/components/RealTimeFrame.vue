<!-- 实时遥测帧echarts组件 -->
<template>
  <div class="real-time-frame">
    <TelemetryFrame
      v-if="historyData"
      :table-width="0"
      data-source="http"
      :history-data="historyData"
      :telemetry-plan="plan"
    />
    <div v-else class="loading-container">
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { paramDataApi } from '@satManager/utils/generatedRequest'

import { onMounted, ref, watch } from 'vue'

import { queryTelemetryFrameQualityDataApi } from '@/api/sat-telemetry/TelemetryFrameModel'
import type { queryTelemetryFrameQualityData } from '@/api/sat-telemetry/types/TelemetryFrameModelTypes'
import TelemetryFrame from '@/views/telemetry/realTimeTelemetry/components/TelemetryFrame.vue'

interface Props {
  // plan 对象，至少需要包含 id 属性
  plan: any
  satelliteId?: string
}

const props = withDefaults(defineProps<Props>(), {
  plan: undefined,
  satelliteId: undefined,
})

const historyData = ref<queryTelemetryFrameQualityData>()

/**
 * 获取遥测帧质量历史数据
 */
const fetchHistoryData = async () => {
  if (!props.plan?.id || !props.satelliteId) {
    historyData.value = undefined
    return
  }

  try {
    // const response = await paramDataApi.paramDataControllerQueryForEcharts({
    //   satelliteId: props.satelliteId,
    //   telemetryPlanId: String(props.plan.id),
    // })
    // const response = await queryTelemetryFrameQualityDataApi({
    //   satelliteId: props.satelliteId,
    //   telemetryPlanId: String(props.plan.id),
    // })
    // if (response.data) {
    //   historyData.value = response.data
    // } else {
    //   historyData.value = undefined
    // }
  } catch (error) {
    console.error('获取遥测帧质量数据失败:', error)
    historyData.value = undefined
  }
}

// 监听 plan 和 satelliteId 变化，重新获取数据
watch(
  [() => props.plan?.id, () => props.satelliteId],
  () => {
    fetchHistoryData()
  },
  { immediate: true }
)

onMounted(() => {
  fetchHistoryData()
})
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.real-time-frame {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 200px;
}
</style>
