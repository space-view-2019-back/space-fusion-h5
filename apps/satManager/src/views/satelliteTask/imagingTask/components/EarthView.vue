<template>
  <div class="viewer-container">
    <AddressSearchBar />

    <vc-viewer ref="vcViewerRef" v-bind="viewerOptions" @ready="ready">
      <vc-layer-imagery>
        <vc-imagery-provider-tianditu
          map-style="img_w"
          token="d5bfee021b7bd548a4c24cd3fe22031c"
        />
      </vc-layer-imagery>
      <vc-layer-imagery>
        <vc-imagery-provider-tianditu
          map-style="cia_w"
          token="d5bfee021b7bd548a4c24cd3fe22031c"
        />
      </vc-layer-imagery>

      <!-- 测距 -->
      <!-- <vc-measure-distance
        font="12px sans-serif"
        :mode="1"
        :clamp-to-ground="true"
        ref="measureDistanceRef"
        @activeEvt="activeEvt"
        :remove-last-position="false"
      ></vc-measure-distance> -->

      <!-- 工具条 -->
      <ToolBox :tool-list="toolListTop" @tool-click="toolClick" />
      <ToolBox
        :tool-list="toolListBottom"
        @tool-click="drawToolClick"
        class="tool-box-bottom"
      />

      <!-- 绘制组件 -->

      <!-- <vc-drawings
        ref="drawingsRef"
        :key="`drawings-${isCollapse}`"
        :offset="isCollapse ? [10, 30] : [10, 300]"
        :editable="true"
        :clamp-to-ground="false"
        @draw-evt="drawEvt"
        @active-evt="activeDrawEvt"
        @clear-evt="clearEvt"
        @ready="drawingsReady"
        :pin-drawing-opts="pinDrawingOpts"
        :point-drawing-opts="pointDrawingOpts"
        :polygon-drawing-opts="polygonDrawingOpts"
        :rectangle-drawing-opts="rectangleDrawingOpts"
        :regular-drawing-opts="regularDrawingOpts"
      >
        <template #body>
          <div style="display: none"></div>
        </template>
      </vc-drawings> -->

      <!-- 鼠标坐标和按钮 -->
      <div
        class="bottom-buttons"
        :class="{ 'bottom-buttons-expand': !isCollapse }"
      >
        <el-tooltip
          effect="dark"
          content="初始化视角"
          placement="top"
          popper-class="tool-box-tooltip"
        >
          <el-button @click="reset">
            <SvgIcon icon-class="north" style="color: #fff" />
          </el-button>
        </el-tooltip>
      </div>
      <div
        class="position-info"
        :class="{ 'position-info-expand': !isCollapse }"
      >
        <div class="position-info-item">
          <span>经度:</span>
          <span>{{ longitude }}</span>
        </div>
        <div class="position-info-item">
          <span>纬度:</span>
          <span>{{ latitude }}</span>
        </div>
      </div>
    </vc-viewer>

    <EnterCoordinatesDialog @close="cancelActiveAllDrawTool" />
    <FavoriteList />
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { getRandomId } from '@monorepo/utils'

import { useUserStore } from '@/store'
import { useImagingPlanningStore } from '@/store/modules/imagingPlanning'
import {
  createPolygon,
  decimalToDMS,
  drawBillboardByPosition,
  drawCircle,
  drawPoint,
  drawPolygonByPosition,
  drawRectangle,
  drawRectangleByPosition2,
  getPositionsCenter,
  loadGeoJsonStr,
  parseKml,
  resetView,
} from '@/utils/cesiumUtil'
import eventbus from '@/utils/eventbus'

import AddressSearchBar from './AddressSearchBar.vue'
import EnterCoordinatesDialog from './EnterCoordinatesDialog.vue'
import FavoriteList from './FavoriteList.vue'
import ToolBox from './ToolBox.vue'

interface ToolItem {
  key: string
  icon: string
  tip: string
  active?: boolean
}

const imagingPlanningStore = useImagingPlanningStore()
const userStore = useUserStore()

const measureDistanceRef = ref()
const fileUploadRef = ref()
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

const toolListTop = ref<ToolItem[]>([
  // {
  //   key: 'handleRuler',
  //   icon: 'ruler',
  //   tip: '标尺',
  //   active: false,
  // },
  {
    key: 'handlerCollection',
    icon: 'collection',
    tip: '目标收藏',
    active: false,
  },
])

const toolListBottom = ref<ToolItem[]>([
  {
    key: 'handlerInput',
    icon: 'input',
    tip: '坐标输入',
    active: false,
  },
  {
    key: 'handlerPoint',
    icon: 'point',
    tip: '绘制点',
    active: false,
  },
  {
    key: 'handlerPolygon',
    icon: 'polygon',
    tip: '绘制多边形',
    active: false,
  },
  {
    key: 'handlerRectangle',
    icon: 'rectangle',
    tip: '绘制矩形',
    active: false,
  },
  {
    key: 'handlerCircular',
    icon: 'circular',
    tip: '绘制圆',
    active: false,
  },
])

const longitude = ref('0°0′0″')
const latitude = ref('0°0′0″')

const isCollapse = computed(() => imagingPlanningStore.isCollapse)

const ready = (cesiumInstance: any) => {
  const { Cesium: cesium, viewer: v } = cesiumInstance
  viewer.value = v

  // 关闭HDR
  v.scene.highDynamicRange = false
  v.scene.globe.enableLighting = true
  v.scene.globe.depthTestAgainstTerrain = true

  // 获取鼠标经纬度
  getLonLat(v)
  // 注册点击事件
  registerLeftClick(v)
  /* 恢复用户缓存中历史目标点 */
  // recoveryCachedTarget()
}

const registerLeftClick = (viewer: any) => {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  handler.setInputAction((movement: any) => {
    const pick = viewer.scene.pick(movement.position)
    if (Cesium.defined(pick) && pick.id.id) {
      console.log('点击实体', pick)
    } else {
      viewer.trackedEntity = undefined
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

const getLonLat = (v: any) => {
  const ellipsoid = v.scene.globe.ellipsoid
  v.screenSpaceEventHandler.setInputAction((movement: any) => {
    const cartesian = v.camera.pickEllipsoid(movement.endPosition, ellipsoid)
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian)
      const lon = Cesium.Math.toDegrees(cartographic.longitude)
      const lat = Cesium.Math.toDegrees(cartographic.latitude)
      // TODO: 实现 decimalToDMS 转换
      longitude.value = lon.toFixed(5) + '°'
      latitude.value = lat.toFixed(5) + '°'
    } else {
      latitude.value = '0°0′0″'
      longitude.value = '0°0′0″'
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE)
}

const reset = () => {
  if (viewer.value) {
    viewer.value.trackedEntity = undefined
    resetView(viewer.value)
  }
}

const handleUpload = () => {
  fileUploadRef.value?.$refs.uploadRef?.input?.click()
}

const handleRuler = (item: ToolItem) => {
  if (measureDistanceRef.value) {
    measureDistanceRef.value.measuring = !item.active
    if (item.active) {
      measureDistanceRef.value.clear()
    }
  }
}

const cancelActiveAllDrawTool = () => {
  toolListBottom.value.forEach((item) => {
    item.active = false
  })
}

const cancelActiveToolByKey = (key: string) => {
  const toolList = [...toolListTop.value, ...toolListBottom.value]
  toolList.forEach((item) => {
    if (item.key === key) {
      item.active = false
    }
  })
}

const toolClick = (item: ToolItem) => {
  // 根据 key 调用对应的处理函数
  switch (item.key) {
    case 'handleUpload':
      handleUpload()
      break
    case 'handleRuler':
      handleRuler(item)
      break
    case 'handlerCollection':
      handlerCollection()
      break
  }

  if (Object.prototype.hasOwnProperty.call(item, 'active')) {
    item.active = !item.active
  }
}
const isDrawing = ref(false)
watch(isDrawing, (newVal) => {
  console.log('isDrawing', newVal)
  if (!newVal) {
    cancelActiveAllDrawTool()
  }
})

const drawToolClick = (item: ToolItem) => {
  if (isDrawing.value) {
    ElMessage.warning('请先完成当前绘制操作')
    return
  }
  // 根据 key 调用对应的处理函数
  switch (item.key) {
    case 'handlerInput':
      handlerInput()
      break
    case 'handlerPoint':
      isDrawing.value = true
      handlerPoint()
      break
    case 'handlerPolygon':
      isDrawing.value = true
      handlerPolygon()
      break
    case 'handlerRectangle':
      isDrawing.value = true
      handlerRectangle()
      break
    case 'handlerCircular':
      isDrawing.value = true
      handlerCircular()
      break
  }
  item.active = true
}

const handlerInput = () => {
  eventbus.$emit('openEnterCoordinatesDialog')
}

const handlerCollection = () => {
  eventbus.$emit('toggleFavoriteListDialog')
}

// 绘制工具方法
const handlerPoint = () => {
  drawPoint(viewer.value, (entity: any) => {
    if (entity) {
      addTargetToFeatureList(entity, 'point')
    }
    isDrawing.value = false
  })
}

const handlerPolygon = () => {
  createPolygon(
    viewer.value,
    {
      color: new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5),
      outlineColor: Cesium.Color.fromCssColorString('#47a1e9'),
    },
    (entity, area) => {
      if (entity) {
        const position = entity.polyline!.positions!.getValue()
        addEntityLabel(entity, 'polygon', position)
        addTargetToFeatureList(entity, 'polygon', {
          position,
          area: area,
        })
      }
      isDrawing.value = false
    }
  )
}

const addEntityLabel = (entity: any, type: string, position: any) => {
  entity.position = getPositionsCenter(position)
  entity.label = {
    text: `${type}_${entity.id.slice(-6)}`,
    font: '24px Helvetica',
    fillColor: Cesium.Color.WHITE,
    outlineColor: Cesium.Color.BLACK,
    outlineWidth: 2,
    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
    pixelOffset: new Cesium.Cartesian2(0, 6),
    scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1, 1.5e7, 0.2),
    disableDepthTestDistance: Number.POSITIVE_INFINITY, // 禁用深度测试，确保标签始终在前景显示
    heightReference: Cesium.HeightReference.NONE, // 确保标签不被地形影响
  }
}

const handlerRectangle = () => {
  drawRectangle(viewer.value, (entity, area) => {
    if (entity) {
      const position = entity.polyline!.positions!.getValue()
      addEntityLabel(entity, 'rectangle', position)
      addTargetToFeatureList(entity, 'rectangle', {
        position,
        area: area,
      })
    }
    isDrawing.value = false
  })
}

const handlerCircular = () => {
  drawCircle(viewer.value, (entity, area) => {
    if (entity) {
      console.log('entity', entity)
      const position = entity.polyline!.positions!.getValue()
      addEntityLabel(entity, 'circle', position)
      addTargetToFeatureList(entity, 'circle', {
        position,
        area: area,
      })
    }
    isDrawing.value = false
  })
}

const addTargetToFeatureList = (
  entity: any,
  type: string,
  options: any = {}
) => {
  const newTarget = {
    key: entity.id,
    type: type,
    name: `${type}_${entity.id.slice(-6)}`,
    area: options.area,
    description: options.description || '手动绘制',
    positions: options.position || entity.position.getValue(),
    userName: userStore.userInfo?.username,
  }
  imagingPlanningStore.setFeatureList([
    ...imagingPlanningStore.featureList,
    newTarget,
  ])
}

const drawBillboard = (lngLatArr: any) => {
  lngLatArr.forEach((lngLat: any[]) => {
    const entity = drawBillboardByPosition(
      viewer.value,
      // @ts-ignore
      Cesium.Cartesian3.fromDegrees(...lngLat),
      '',
      {
        label: {},
      }
    )
    addTargetToFeatureList(entity, 'point', {
      position: entity?.position?.getValue(),
      description: '坐标点输入',
    })
  })
}

/**
 * 根据输入坐标点绘制多边形
 */
const drawPolygon = (lngLatArr: any) => {
  const entity = drawPolygonByPosition(
    viewer.value,
    // @ts-ignore
    Cesium.Cartesian3.fromDegreesArray(lngLatArr.flat()),
    '',
    {
      label: {},
    }
  )
  addTargetToFeatureList(entity, 'polygon', {
    position: entity?.polyline?.positions?.getValue() || [],
    description: '坐标点输入',
  })
}

/**
 * 进入目标选择
 */
const lastActiveId = ref<string | undefined>(undefined)
const enterTarget = (targetId: string) => {
  if (lastActiveId.value) {
    leaveTarget(lastActiveId.value)
  }
  const entity = viewer.value.entities.getById(targetId)
  if (!entity) return
  const outlineColor = Cesium.Color.fromCssColorString('#00C2C2')
  const background = new Cesium.Color(252 / 255, 197 / 255, 58 / 255, 0.6)
  if (entity.name === '点') {
    entity.billboard.scale = 1.6
  } else if (entity.name === '多边形' || entity.name === '矩形') {
    entity.polyline.material = outlineColor
    entity.polygon.material = background
  } else if (entity.name === '圆') {
    entity.ellipse.material = background
    entity.ellipse.outlineColor = outlineColor
  }
  lastActiveId.value = targetId
}

const leaveTarget = (targetId: string) => {
  const entity = viewer.value.entities.getById(targetId)
  if (!entity) return
  const outlineColor = Cesium.Color.fromCssColorString('#47a1e9')
  const background = new Cesium.Color(29 / 255, 111 / 255, 198 / 255, 0.5)
  if (entity.name === '点') {
    entity.billboard.scale = 1.2
  } else if (entity.name === '多边形' || entity.name === '矩形') {
    entity.polyline.material = outlineColor
    entity.polygon.material = background
  } else if (entity.name === '圆') {
    entity.ellipse.material = background
    entity.ellipse.outlineColor = outlineColor
  }
}

const doubleClickTarget = (targetId: string) => {
  const entity = viewer.value.entities.getById(targetId)
  if (entity) {
    viewer.value.flyTo(entity)
  }
}

/**
 * 进入可见区域
 */
const lastActiveIds = ref<any>(null)
const enterVisibleArea = ({ entityIds, entityChildIds }: any) => {
  if (lastActiveIds.value) {
    leaveVisibleArea(lastActiveIds.value)
  }
  const color = Cesium.Color.fromCssColorString('#ff4c4c')
  entityIds?.forEach((id: string) => {
    const entity = viewer.value.entities.getById(id)
    entity && (entity.polyline.material = color)
  })
  entityChildIds?.forEach((id: string) => {
    const entity = viewer.value.entities.getById(id)
    entity && (entity.polyline.material = color)
  })
  lastActiveIds.value = {
    entityIds,
    entityChildIds,
  }
}

/**
 * 离开目标分析
 */
const leaveVisibleArea = ({ entityIds, entityChildIds }: any) => {
  const background = Cesium.Color.fromCssColorString('#34bf49')
  entityIds?.forEach((id: string) => {
    const entity = viewer.value.entities.getById(id)
    entity && (entity.polyline.material = background)
  })
  entityChildIds?.forEach((id: string) => {
    const entity = viewer.value.entities.getById(id)
    if (!entity) return
    entity.polygon.material = new Cesium.Color(
      255 / 255,
      143 / 255,
      0 / 255,
      0.5
    )
    entity.polyline.material = Cesium.Color.fromCssColorString('#FF8F00')
  })
}

const isFullScreen = ref(false)
const fullScreen = () => {
  isFullScreen.value = !isFullScreen.value
  // F11式全屏
  if (isFullScreen.value) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
  viewer.value.resize()
}

/**
 * 为AnalysisRoughResult页面绘制成像可见区域
 */
const paintRoughVisibleAreas = (keys: string[]) => {
  const roughList = cloneDeep(imagingPlanningStore.roughList)
  roughList.forEach((e) => {
    /* 若数据不需要绘制可见区域则直接返回 */
    if (!keys.includes(e.key)) {
      return
    }

    /* 若数据无可绘制区域则直接返回 */
    if (!e.visibleDetail) {
      return
    }

    const entityIds: string[] = []
    const geoJsonNameArr = [
      'visibleAreaGeoJson',
      'startAreaGeoJson',
      'endAreaGeoJson',
    ]

    geoJsonNameArr.forEach((geoJsonName) => {
      const geoJson = e.visibleDetail[geoJsonName]
      const id = getRandomId()
      entityIds.push(id)
      loadGeoJsonStr(viewer.value, geoJson, id, {
        polyline: {
          material: Cesium.Color.fromCssColorString('#34bf49'),
        },
        polygon: {
          fill: false,
        },
      })
    })

    /* 存储所绘制区域的id */
    e.entityIds = entityIds
  })

  imagingPlanningStore.setRoughList(roughList)
}

/**
 * 绘制精细分析的区域
 */
const paintRoughChildVisibleAreas = (
  keys: string[],
  updateRoughList = true
) => {
  const roughList = cloneDeep(imagingPlanningStore.roughList)
  roughList.forEach((e) => {
    /* 若数据不需要绘制可见区域则直接返回 */
    if (!keys.includes(e.key)) {
      return
    }

    /* 若数据无可绘制区域则直接返回 */
    if (!e.visibleDetailChild) {
      return
    }

    const entityChildIds: string[] = []
    const geoJsonNameArr = [
      'visibleAreaGeoJson',
      'startAreaGeoJson',
      'endAreaGeoJson',
    ]

    geoJsonNameArr.forEach((geoJsonName) => {
      const geoJson = e.visibleDetailChild[geoJsonName]
      if (!geoJson) return

      const id = getRandomId()
      entityChildIds.push(id)
      /* 绘制开始可见区域、结束可见区域、全局可见区域 */
      loadGeoJsonStr(viewer.value, geoJson, id, {
        polyline: {
          material: Cesium.Color.fromCssColorString('#FF8F00'),
        },
        polygon: {
          fill: true,
          material: new Cesium.Color(255 / 255, 143 / 255, 0 / 255, 0.5),
        },
      })
    })

    /* 存储所绘制区域的id */
    e.entityChildIds = entityChildIds
  })

  if (updateRoughList) {
    imagingPlanningStore.setRoughList(roughList)
  }
}

/**
 * 移除可见区域和可见区域的子区域
 */
const removeRoughVisibleAreas = (keys: string[], updateRoughList = true) => {
  const roughList = cloneDeep(imagingPlanningStore.roughList)
  roughList.forEach((e) => {
    if (keys.includes(e.key)) {
      const { entityIds, entityChildIds } = e
      entityIds?.forEach((id) => {
        viewer.value.entities.removeById(id)
      })
      e.entityIds = []
      entityChildIds?.forEach((id) => {
        viewer.value.entities.removeById(id)
      })
      e.entityChildIds = []
    }
  })

  if (updateRoughList) {
    imagingPlanningStore.setRoughList(roughList)
  }
}

/**
 * 删除可见区域和行数据
 */
const removeRoughVisibleAreaAndRow = (row: any) => {
  const roughList = cloneDeep(imagingPlanningStore.roughList)
  const index = roughList.findIndex((e) => e.key === row.key)
  if (index > -1) {
    const { entityIds, entityChildIds } = roughList[index]
    entityIds?.forEach((id) => {
      viewer.value.entities.removeById(id)
    })
    entityChildIds?.forEach((id) => {
      viewer.value.entities.removeById(id)
    })
    roughList.splice(index, 1)
    ElMessage.success(`${row.name} 已被删除`)
    imagingPlanningStore.setRoughList(roughList)
  }
}

/**
 * 删除精细分析区域和可见区域
 */
const removeAllTargetAnalysis = (keys: string[]) => {
  removeRoughVisibleAreas(keys, false)
  imagingPlanningStore.setRoughList([])
  lastActiveIds.value = null
}

/**
 * 修改entity.label.text
 */
const changeLabelName = (id: string, name: string) => {
  const entity = viewer.value.entities.getById(id)
  if (entity) {
    const label = entity.label
    if (label) {
      label.text = name
    }
  }
}

/**
 * 根据feature对象，添加到地球中
 */
const addFeatureToEarth = (feature: any) => {
  if (feature.type === 'point') {
    drawBillboardByPosition(viewer.value, feature.positions, feature.key, {
      label: {
        text: feature.name,
      },
    })
  } else if (feature.type === 'rectangle') {
    drawRectangleByPosition2(viewer.value, feature.positions, feature.key, {
      label: {
        text: feature.name,
      },
    })
  } else {
    drawPolygonByPosition(viewer.value, feature.positions, feature.key, {
      label: {
        text: feature.name,
      },
    })
  }
}

/**
 * 从收藏列表中添加feature对象到地球中
 */
const addNewFeatureToEarth = (feature: any) => {
  const findFeature = imagingPlanningStore.featureList.find(
    (item) => item.key === feature.key
  )
  if (!findFeature) {
    imagingPlanningStore.setFeatureList([
      ...imagingPlanningStore.featureList,
      feature,
    ])
    addFeatureToEarth(feature)
    ElMessage.success('添加成功')
  } else {
    ElMessage.warning('该目标已存在')
  }
}

const flyToLocation = (longitude: number, latitude: number) => {
  viewer.value.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(longitude, latitude, 1500),
    duration: 1,
    zoom: 15,
  })
}

onMounted(() => {
  eventbus.$on('cancelActiveToolByKey', cancelActiveToolByKey)
  eventbus.$on('addCustomTarget', (featureType: any, lngLatArr: any) => {
    if (featureType === 'Point') {
      drawBillboard(lngLatArr)
    } else {
      drawPolygon(lngLatArr)
    }
  })
  eventbus.$on('enterTarget', enterTarget)
  eventbus.$on('leaveTarget', leaveTarget)
  // 目标选择表格双击
  eventbus.$on('doubleClickTarget', doubleClickTarget)
  // 目标分析表格hover
  eventbus.$on('enterVisibleArea', enterVisibleArea)
  eventbus.$on('leaveVisibleArea', leaveVisibleArea)
  eventbus.$on('removeEntityByRow', (row: any) => {
    const flag = viewer.value.entities.removeById(row.key)
    if (flag) {
      ElMessage.success(`${row.name} 已被删除`)
      lastActiveId.value = ''
    }
  })
  eventbus.$on('removeEntityById', (id: string) => {
    viewer.value.entities.removeById(id)
  })
  // 监听用户按下F11
  document.addEventListener('keydown', (e) => {
    if (e.keyCode === 122) {
      fullScreen()
    }
  })
  eventbus.$on('paintRoughVisibleAreas', paintRoughVisibleAreas)
  eventbus.$on('paintRoughChildVisibleAreas', paintRoughChildVisibleAreas)
  eventbus.$on('removeRoughVisibleAreas', removeRoughVisibleAreas)
  eventbus.$on('removeRoughVisibleAreaAndRow', removeRoughVisibleAreaAndRow)
  eventbus.$on('removeAllTargetAnalysis', removeAllTargetAnalysis)
  eventbus.$on('changeLabelName', changeLabelName)
  eventbus.$on('addNewFeatureToEarth', addNewFeatureToEarth)
  eventbus.$on('flyToLocation', flyToLocation)
})

onBeforeUnmount(() => {
  eventbus.$off('cancelActiveToolByKey')
  eventbus.$off('addCustomTarget')
  eventbus.$off('enterTarget')
  eventbus.$off('leaveTarget')
  eventbus.$off('doubleClickTarget')
  eventbus.$off('enterVisibleArea')
  eventbus.$off('leaveVisibleArea')
  eventbus.$off('removeEntityByRow')
  eventbus.$off('removeEntityById')
  eventbus.$off('fullScreen')
  eventbus.$off('paintRoughVisibleAreas')
  eventbus.$off('paintRoughChildVisibleAreas')
  eventbus.$off('removeRoughVisibleAreas')
  eventbus.$off('removeRoughVisibleAreaAndRow')
  eventbus.$off('removeAllTargetAnalysis')
  eventbus.$off('changeLabelName')
  eventbus.$off('addNewFeatureToEarth')
  eventbus.$off('flyToLocation')
})
</script>

<style lang="scss" scoped>
.viewer-container {
  position: relative;
  width: 100%;
  height: 100%;

  #drawtoolPanel {
    position: absolute;
    right: 40px;
    top: 100px;
  }

  :deep(.tool-box-container) {
    position: absolute;
    left: 24px;
    top: 102px;
    z-index: 1;
  }

  .tool-box-bottom {
    position: absolute;
    left: 24px;
    top: 144px !important;
    z-index: 1;
  }

  .bottom-buttons {
    display: inline-flex;
    position: absolute;
    border-radius: 8px;
    background: rgba(28, 28, 28, 0.7);
    color: #fff;
    right: 24px;
    bottom: 42px;
    z-index: 1;
    transition: bottom 0.3s;
    padding: 2px;

    .el-button {
      padding: 9px 12px;
      margin: 0;
      background: transparent;
      border: none;
    }

    .full-screen {
      background: #4f4f4f;
      .svg-icon {
        color: #fff !important;
      }
    }

    .position-info-item {
      padding: 0 12px;
    }
  }

  .bottom-buttons-expand {
    bottom: 357px;
    transition: bottom 0.3s;
  }

  .position-info {
    display: flex;
    position: absolute;
    border-radius: 4px;
    background: rgba(28, 28, 28, 0.7);
    color: #fff;
    right: 24px;
    bottom: 10px;
    z-index: 1;
    transition: bottom 0.3s;

    .position-info-item {
      padding: 0 12px;
    }
  }

  .position-info-expand {
    bottom: 325px;
    transition: bottom 0.3s;
  }
}
</style>
