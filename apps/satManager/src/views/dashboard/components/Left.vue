<template>
  <div>
    <div
      class="left-container"
      :class="{ 'hidden-left': !isShowKeyInformations }"
    >
      <!-- TODO: 需要迁移以下组件 -->
      <!-- 卫星统计 -->
      <!-- <sat-statistic :totalInfo="totalInfo" /> -->
      <!-- 关键信息 -->
      <!-- <title-box iconUrl="key" titleCn="关键信息" titleEn="Key Messages" /> -->
      <!-- 状态总览 -->
      <!-- <status-overview :overview="overview" /> -->
      <!-- 卫星信息 -->
      <!-- <key-information
        class="key-information"
        :currentSatelliteId="currentSatelliteId"
        :keyInformations="keyInformations"
        :satelliteOptions="satelliteOptions"
        @changeSatelliteId="changeSatelliteId"
        @mouseover.native="isAutoFocus = false"
        @mouseout.native="isAutoFocus = true"
        @curveQuery="curveQuery"
      /> -->
      <!-- 报警信息图表 -->
      <!-- <alarm-chart /> -->
      <div class="placeholder">左侧面板 - 待完善</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)

// TODO: 需要实现以下功能
// - 获取卫星汇总信息
// - 获取参数统计信息
// - 获取关键信息
// - 自动聚焦功能
</script>

<style lang="scss" scoped>
.left-container {
  position: fixed;
  left: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(360px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px - 16 * 2px);
  border-radius: 12px;
  z-index: 8;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  font-family: 'Open Sans';
  transition: left 0.3s;
  .placeholder {
    padding: 20px;
    color: #fff;
    text-align: center;
  }
}
.hidden-left {
  left: -400px;
  transition: left 0.3s;
}
</style>
