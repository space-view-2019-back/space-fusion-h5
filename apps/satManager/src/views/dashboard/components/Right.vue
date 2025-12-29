<template>
  <div
    class="right-container"
    :class="{ 'hidden-right': !isShowKeyInformations }"
  >
    <!-- TODO: 需要迁移以下组件 -->
    <!-- <title-box
      iconUrl="transit"
      titleCn="过境圈次信息"
      titleEn="Satellite list of Constellation"
    /> -->
    <!-- 多星过境统计 -->
    <!-- <div class="multiple-transit-statistics" v-if="!isSingleTransitDetails">
      <transit-statistics class="transit-statistics" :statistics="statistics" />
      <div class="information-scroll-container">
        <transit-information
          v-for="(item, index) in transitDetailsArr"
          :serial="index"
          :key="index"
          showTopInfo
          :transitDetails="item"
          @goSingleTransitDetails="goSingleTransitDetails(item)"
        />
      </div>
    </div> -->
    <!-- 单星详情 -->
    <!-- <SingleSatelliteTransit
      v-else
      :transitDetailsArr="getSingleTransitDetailsArr"
      :currentPlan="currentPlan"
      @goMultipleTransitDetails="goMultipleTransitDetails"
    /> -->
    <div class="placeholder">右侧面板 - 待完善</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import { telemetryPlanApi } from '@/utils/generatedRequest'

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)

// TODO: 需要实现以下功能
// - 获取过境圈次统计信息 (使用 telemetryPlanApi.telemetryPlanControllerGetTelemetryPlanTotal)
// - 自动聚焦到过境中的圈次
// - 单星详情切换
</script>

<style lang="scss" scoped>
.right-container {
  position: fixed;
  right: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(360px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px - 16 * 2px);
  border-radius: 12px;
  z-index: 9;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  transition: right 0.3s;
  .placeholder {
    padding: 20px;
    color: #fff;
    text-align: center;
  }
  .multiple-transit-statistics {
    height: calc(100% - 43px);
    .information-scroll-container {
      width: 100%;
      height: calc(100% - 76px - 30px - 8px);
      padding-bottom: 30px;
      overflow: auto;
    }
  }
}
.hidden-right {
  right: -400px;
  transition: right 0.3s;
}
</style>
