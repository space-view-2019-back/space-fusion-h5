<template>
  <div
    class="viewer-container"
    :class="{ 'viewer-container-full': !isShowKeyInformations }"
  >
    <!-- TODO: 需要实现 Cesium 地球视图 -->
    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
      <!-- <vc-datasource-czml
        :czml="czml"
        @click="clickCzml"
        @ready="readyCzml"
        @clickout="clickCzmlOut"
        :show="true"
        v-if="czml"
      ></vc-datasource-czml> -->
    </vc-viewer>
    <div class="placeholder">地球视图 - 待完善</div>
    <!-- TODO: 需要迁移以下组件 -->
    <!-- 动画 -->
    <!-- <Animation
      class="animation-constainer"
      :isPaused="isPaused"
      :dateTime="dateTime"
      @updateMultiplier="updateMultiplier"
      @resetTime="resetTime"
      @pauseAnimation="pauseAnimation"
    /> -->
    <!-- 功能列表 -->
    <!-- <div class="cesium-btns">
      <el-button type="text" @click="toggleSceneMode">...</el-button>
    </div> -->
    <!-- 鹰眼地图 -->
    <!-- <eye-view
      class="eye-view"
      :currentClickedCzml="currentClickedCzml"
      :multiplier="multiplier"
    /> -->
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { shallowRef } from 'vue'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'
import { cesiumApi, tleApi } from '@/utils/generatedRequest'

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const viewer = shallowRef<any>(null)

const viewerOptions = {
  animation: false,
  baseLayerPicker: false,
  infoBox: false,
  shouldAnimate: false,
  scene3DOnly: false,
  sceneModePicker: false,
  logo: false,
  homeButton: false,
  timeline: false,
  selectionIndicator: false,
}

const ready = (cesiumInstance: any) => {
  const { Cesium: cesium, viewer: v } = cesiumInstance
  viewer.value = v

  // 关闭HDR
  v.scene.highDynamicRange = false
  v.scene.globe.enableLighting = true
  v.scene.globe.depthTestAgainstTerrain = true
}
</script>

<style lang="scss" scoped>
@import 'vue-cesium/dist/index.css';

.viewer-container {
  height: 100vh;
  width: 100%;
  position: fixed;
  z-index: 2;
  top: 0;
  left: 0;
  overflow: hidden;
  .placeholder {
    padding: 20px;
    color: #fff;
    text-align: center;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
.viewer-container-full {
  // 全屏样式
}
</style>
