<template>
  <div
    class="viewer-container"
    :class="{ 'viewer-container-full': !isShowKeyInformations }"
  >
    <!-- TODO: 需要实现 Cesium 地球视图 -->
    <vc-viewer ref="vcViewer" v-bind="viewerOptions" @ready="ready">
      <!-- 单张图片 -->
      <vc-layer-imagery :alpha="alpha" :brightness="1" :contrast="1.0">
        <vc-imagery-provider-singletile :url="earthUrl" />
      </vc-layer-imagery>
      <vc-layer-imagery :sort-order="20">
        <vc-imagery-provider-tianditu
          map-style="cva_c"
          token="d5bfee021b7bd548a4c24cd3fe22031c"
        />
      </vc-layer-imagery>
      <vc-layer-imagery :sort-order="10">
        <vc-imagery-provider-tianditu
          map-style="img_w"
          token="d5bfee021b7bd548a4c24cd3fe22031c"
          ref="provider"
        />
      </vc-layer-imagery>
      <vc-datasource-czml
        :czml="czml"
        @click="clickCzml"
        @ready="readyCzml"
        @clickout="clickCzmlOut"
      />
    </vc-viewer>
    <!-- 动画 -->
    <Animation
      class="animation-constainer"
      :isPaused="isPaused"
      :dateTime="dateTime"
      @update-multiplier="updateMultiplier"
      @reset-time="resetTime"
      @pause-animation="pauseAnimation"
    />
    <!-- 功能列表 -->
    <div class="cesium-btns">
      <Button link :icon="HomeFilled" @click="resetView" />
    </div>
    <!-- 鹰眼地图 -->
    <!-- <eye-view
      class="eye-view"
      :currentClickedCzml="currentClickedCzml"
      :multiplier="multiplier"
    /> -->
    <div class="bottom-mask"></div>
  </div>
</template>

<script setup lang="ts">
import { HomeFilled } from '@element-plus/icons-vue'

import { computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { shallowRef } from 'vue'
import { ref } from 'vue'

import { useRoute } from 'vue-router'

import { Button } from '@monorepo/ui'

import baseStationIcon from '@/assets/images/bigScreen/base-station2.png'
import earthUrl from '@/assets/images/bigScreen/earth_bg.png'
import starmx from '@/assets/images/bigScreen/starmx.jpg'
import starmy from '@/assets/images/bigScreen/starmy.jpg'
import starmz from '@/assets/images/bigScreen/starmz.jpg'
import starpx from '@/assets/images/bigScreen/starpx.jpg'
import starpy from '@/assets/images/bigScreen/starpy.jpg'
import starpz from '@/assets/images/bigScreen/starpz.jpg'
import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import {
  addBlinkingPoint,
  bindRendering,
  dynamicWall,
  loadGeoJson,
  timeFormat,
} from '@/utils/cesiumUtil'
import eventbus from '@/utils/eventbus'
import { cesiumApi } from '@/utils/generatedRequest'

import { hainan, mainland, taiwan } from '../config/bounds'
import Animation from './Animation.vue'

const monitorCenterStore = useMonitorCenterStore()
const route = useRoute()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)
const viewer = shallowRef<any>(null)

/** 当前缩放层级：相机距地表高度（米），越小越放大 */
const cameraHeight = ref<number>(0)
/** 可选：类似瓦片地图的 0~22 层级，便于与其它地图对照 */
const zoomLevel = ref<number>(0)

const alpha = computed(() => {
  return zoomLevel.value < 6 ? 1 : 0
})

/** 根据相机高度计算当前缩放层级并更新 */
const updateZoomLevel = (v: any) => {
  if (!v?.camera) return
  const cam = v.camera
  const carto = Cesium.Cartographic.fromCartesian(cam.positionWC)
  const height = carto.height
  cameraHeight.value = Math.round(height)
  // 高度(米) 映射到约 0-22 的 level：高度越大 level 越小
  const level =
    height <= 0
      ? 22
      : Math.max(0, Math.min(22, Math.round(22 - Math.log2(height / 100))))
  zoomLevel.value = level
}

/** 移除相机监听（用于 onBeforeUnmount） */
let removeMoveEnd: (() => void) | null = null
let removeChanged: (() => void) | null = null

const viewerOptions = {
  animation: true,
  baseLayerPicker: false,
  infoBox: false,
  shouldAnimate: true,
  scene3DOnly: false,
  sceneModePicker: false,
  logo: false,
  homeButton: false,
  timeline: true,
  selectionIndicator: false,
}
const isPaused = ref(false)
const dateTime = ref<string[]>([])
const multiplier = ref(1)
const updateMultiplier = (_multiplier: number) => {
  viewer.value.clockViewModel.multiplier = _multiplier
  multiplier.value = _multiplier
  updateTime()
  viewer.value.clockViewModel.shouldAnimate = true
}

const updateTime = () => {
  const currentTime = viewer.value.clock.currentTime
  const newTime = Cesium.JulianDate.addHours(
    currentTime,
    8,
    new Cesium.JulianDate()
  ) // 直接加8小时
  const updatedIsoString = Cesium.JulianDate.toIso8601(newTime)
  dateTime.value = updatedIsoString.slice(0, 19).split('T')
}

const resetTime = () => {
  isPaused.value = false
  viewer.value.clockViewModel.currentTime = Cesium.JulianDate.now()
  updateTime()
}
const pauseAnimation = (value: boolean) => {
  isPaused.value = value
  viewer.value.clockViewModel.shouldAnimate = !value
}
const resetView = () => {
  if (!viewer.value) return
  viewer.value.camera.flyTo({
    destination: {
      x: -5702903.510657856,
      y: 21283525.65243803,
      z: 12700157.984028917,
    },
    orientation: {
      heading: 6.283185307179586,
      pitch: -1.5707963267948966,
      roll: 0,
    },
  })
  viewer.value.trackedEntity = undefined
}
const czml = shallowRef<any[]>([])
const clickCzml = (e: any) => {
  console.log(e)
}
const readyCzml = (e: any) => {
  console.log(e)
}
const clickCzmlOut = (e: any) => {
  console.log(e)
}
const czmlLoading = ref(false)
/** 当前选中的卫星 ID，用于每小时定时刷新 */
const currentSatelliteIds = ref<string[]>([])

const getCzmlData = async (satelliteIds: string[]) => {
  if (satelliteIds.length === 0) {
    czml.value = []
    czmlLoading.value = false
    return
  }
  czmlLoading.value = true
  let result = await cesiumApi.cesiumControllerGetCzmlByCondition({
    satelliteIds: satelliteIds,
    menuId: route.meta.id!,
  })
  czml.value = handleCzml(result.data.info!)
  czmlLoading.value = false
}

/** 卫星选择变更：更新缓存的 ID 并请求 CZML，同时供每小时定时器使用 */
const onSatelliteSelectChange = (satelliteIds: string[]) => {
  currentSatelliteIds.value = satelliteIds
  getCzmlData(satelliteIds)
}

/** 每小时刷新 CZML 的定时器句柄 */
let czmlRefreshTimer: ReturnType<typeof setInterval> | undefined

const handleCzml = (czmlStr: string) => {
  try {
    const czml = JSON.parse(czmlStr)
    czml.forEach((e: any) => {
      if (e.path) {
        e.path.material.solidColor.color.rgba = [137, 198, 215, 240]
      }
      const labelOffset = e?.label?.pixelOffset
      if (labelOffset?.cartesian2) {
        labelOffset.cartesian2 = [0, -45]
        e.label.verticalOrigin = 'BOTTOM'
        e.label.horizontalOrigin = 'CENTER'
      }
    })
    return czml
  } catch (error) {
    console.error(error)
    return []
  }
}

const addBaseStation = (
  stationList: {
    id: string
    name: string
    providerId: string
    longitude: number
    latitude: number
    altitude: number
  }[]
) => {
  const stationIdList: string[] = []
  const baseStationEntities = stationList.map((e) => {
    stationIdList.push(e.id)
    const phaseOffset = Math.random()
    return {
      id: e.id,
      name: '基站图标',
      position: Cesium.Cartesian3.fromDegrees(e.longitude, e.latitude, 55000.0),
      label: {
        text: e.name,
        scale: 0.5,
        font: '24px Helvetica',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, 6),
      },
      billboard: {
        image: baseStationIcon,
        scale: 1.0,
        width: 24,
        height: 39,
        scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 1.5e7, 0.5),
      },
      ellipse: {
        height: 12,
        semiMinorAxis: 1700000.0,
        semiMajorAxis: 1700000.0,
        material: new (Cesium as any).EllipsoidFadeMaterialProperty(
          new Cesium.Color(24 / 255, 1, 240 / 255, 0.4),
          3000,
          phaseOffset
        ),
      },
      raw: e,
    }
  })
  // 删除entities中不存在的id
  const removeIdList: string[] = []
  viewer.value.entities.values.forEach((entity: any) => {
    const { id } = entity.defParams || {}
    if (!stationIdList.includes(entity.id) && entity.name === '基站图标') {
      removeIdList.push(entity.id)
    }
  })
  removeIdList.forEach((id) => {
    viewer.value.entities.removeById(id)
  })

  // 添加entities中不存在的id
  baseStationEntities.forEach((e) => {
    if (!viewer.value.entities.getById(e.id)) {
      let entity = viewer.value.entities.add(e)
      entity.addProperty('defParams')
      entity.defParams = {
        id: e.id,
        name: e.name,
        providerId: e.raw.providerId,
        longitude: e.raw.longitude,
        latitude: e.raw.latitude,
        altitude: e.raw.altitude,
      }
    }
  })
}

onMounted(() => {
  eventbus.$on('satelliteSelectChange', onSatelliteSelectChange)
  eventbus.$on('stationSelectChange', addBaseStation)
  // 每隔一小时请求一次 CZML 数据
  czmlRefreshTimer = setInterval(
    () => {
      getCzmlData(currentSatelliteIds.value)
    },
    60 * 60 * 1000
  )
})

onBeforeUnmount(() => {
  eventbus.$off('satelliteSelectChange')
  eventbus.$off('stationSelectChange')
  if (czmlRefreshTimer) clearInterval(czmlRefreshTimer)
  if (removeMoveEnd) removeMoveEnd()
  if (removeChanged) removeChanged()
})
const ready = (cesiumInstance: any) => {
  const { Cesium: cesium, viewer: v } = cesiumInstance
  viewer.value = v

  // 关闭HDR
  v.scene.highDynamicRange = false
  v.scene.globe.depthTestAgainstTerrain = false
  v.scene.globe.enableLighting = true
  v.scene.postProcessStages.fxaa.enabled = false
  // 关闭地面大气
  // v.scene.globe.showGroundAtmosphere = false

  // 绑定雷达渲染事件
  bindRendering()
  timeFormat(v)
  // 监听速率
  monitoring()

  // 监听地球缩放：moveEnd 为缩放/平移结束，changed 为实时变化
  updateZoomLevel(v)
  removeMoveEnd = v.camera.moveEnd.addEventListener(() => updateZoomLevel(v))
  removeChanged = v.camera.changed.addEventListener(() => updateZoomLevel(v))

  // 其余操作
  setTimeout(() => {
    othersOperation(v)
  }, 1000)
}

const isDestroy = ref(false)
const monitoring = async () => {
  while (!isDestroy.value) {
    isPaused.value = !viewer.value.clockViewModel.shouldAnimate
    updateTime()
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
}
onBeforeUnmount(() => {
  isDestroy.value = true
})

const othersOperation = (viewer: any) => {
  //加载天空盒子
  viewer.scene.skyBox = new Cesium.SkyBox({
    sources: {
      positiveX: starpx,
      negativeX: starmx,
      positiveY: starpy,
      negativeY: starmy,
      positiveZ: starpz,
      negativeZ: starmz,
    },
  })
  // //  加载中国地图多线
  loadGeoJson(viewer, '/sf-sat/chinaFill.json', {
    stroke: new Cesium.Color(0 / 255, 210 / 255, 1, 1),
    strokeWidth: 1,
    fill: new Cesium.Color(14 / 255, 28 / 255, 60 / 255, 0),
  })
  // 动态范围墙
  // const walls = [mainland, hainan, taiwan]
  // walls.forEach((item: any) => {
  //   dynamicWall(viewer, item)
  // })
  // 添加闪烁点
  addBlinkingPoint(
    viewer,
    113.934969,
    22.528265,
    5500,
    '#6dffe9',
    10,
    'blinking-point'
  )
}

watch(isShowKeyInformations, () => {
  nextTick(() => {
    viewer.value.timeline?.resize()
  })
})
</script>

<style lang="scss" scoped>
@import 'vue-cesium/dist/index.css';

.viewer-container {
  width: 100%;
  height: 100%;
  :deep(.cesium-viewer-bottom) {
    display: none !important;
  }

  :deep(.cesium-viewer-animationContainer) {
    display: none;
  }
  .animation-constainer {
    position: absolute;
    left: 416px;
    bottom: 7px;
    width: 200px;
    height: 90px;
    overflow: hidden;
    z-index: 4;
  }
  :deep(.cesium-viewer-timelineContainer) {
    left: calc(396px + 130px + 90px) !important;
    bottom: 22px;
    width: calc(100% - 376 * 2px - 169px - 110px);
    z-index: 4;
    height: 42px;
    .cesium-timeline-main {
      height: 100%;
      border: none;
      .cesium-timeline-bar {
        height: 100%;
        background: none;
        .cesium-timeline-ticTiny {
          top: 20px !important;
          height: 6px;
        }
        .cesium-timeline-ticSub,
        .cesium-timeline-ticMain {
          top: 14px !important;
          height: 12px;
        }
        .cesium-timeline-icon16 {
          top: -1px;
          background-image: url('@/assets/images/bigScreen/timeline.png');
          background-size: 11px 12px;
          margin-left: 3px;
          background-position: 0px 0px !important;
        }
        .cesium-timeline-ticLabel {
          top: 26px;
          // 禁止文字被选中
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }
      }
      .cesium-timeline-trackContainer {
        top: -16px;
        border-color: #5c5c5c;
      }
      .cesium-timeline-needle {
        top: 14px;
        height: 12px;
        width: 1px;
        background: #00c2c2;
      }
      .cesium-timeline-ruler {
        z-index: 9 !important;
      }
    }
  }

  .cesium-btns {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    top: 100px;
    right: 426px;
    padding: 3px;
    background-color: rgba($color: #212837, $alpha: 0.8);
    border-radius: 16px;
    z-index: 3;
    transition: right 0.3s;
    .el-button {
      width: 24px;
      height: 24px;
      margin-left: 5px;
      padding: 2px !important;
      cursor: pointer;
    }
  }

  .eye-view {
    position: absolute;
    width: 216px;
    height: 216px;
    z-index: 4;
    bottom: 60px;
    right: 386px;
  }

  .edit-angle-panel {
    position: absolute;
    width: 220px;
    z-index: 4;
    top: 80px;
    left: 400px;
    padding: 4px;
    border-radius: 6px;
    background-color: rgba($color: #000000, $alpha: 0.4);
  }

  .bottom-mask {
    position: absolute;
    pointer-events: none;
    bottom: 0;
    right: 0;
    width: 100vw;
    height: 232px;
    background: url('@/assets/images/bigScreen/background-bottom.png') no-repeat
      0;
    background-size: 100% 100%;
    z-index: 3;
  }
  .def-cascader {
    position: fixed;
    left: 400px;
    top: 100px;
    z-index: 9999;
  }
}

.viewer-container-full {
  .animation-constainer {
    position: absolute;
    left: 20px;
    bottom: 7px;
    width: 190px;
    height: 90px;
    overflow: hidden;
    z-index: 4;
  }
  :deep(.cesium-viewer-timelineContainer) {
    left: calc(130px + 80px) !important;
    width: calc(100% - 169px - 80px);
  }
  .cesium-btns {
    right: 20px;
    transition: right 0.3s;
  }
}
</style>
