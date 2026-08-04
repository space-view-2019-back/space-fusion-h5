<template>
  <div
    class="viewer-container"
    :class="{ 'viewer-container-full': !isShowKeyInformations }"
  >
    <!-- Three.js 线条地球挂载点 -->
    <div ref="containerRef" class="earth-container"></div>
    <!-- 街景潜航蒙版：状态机仅切 .dive-veil--active，opacity 过渡时长由 DIVE.veilMs 绑定 -->
    <div
      ref="veilRef"
      class="dive-veil"
      :style="{ transitionDuration: veilMs }"
    ></div>
    <!-- 数据归属条（ion 条款常驻）：状态机节流写 静态前缀+动态 HTML，:empty 自动隐藏 -->
    <div ref="attributionRef" class="dive-attribution"></div>
    <!-- 稀疏数据提示（优雅降级）：潜航落点建筑三角形持续稀疏时状态机切 class 淡入 -->
    <div ref="sparseHintRef" class="dive-sparse-hint">
      {{ sparseHintText }}
    </div>
    <!-- 动画（时间控制，组件本体零改动，底层时钟已换为自定义播放时钟） -->
    <Animation
      class="animation-constainer"
      :is-paused="!shouldAnimate"
      :date-time="dateTimeStrings"
      @update-multiplier="onUpdateMultiplier"
      @reset-time="onResetTime"
      @pause-animation="onPauseAnimation"
    />
    <!-- 功能列表 -->
    <div class="cesium-btns">
      <Button link :icon="HomeFilled" @click="resetView" />
    </div>
    <!-- FOV 姿态控制台（聚焦星联动；风格 2 × NEBULA HUD，spec §7/§8） -->
    <FovAttitudePanel
      :get-fov-limits="tle.getFovLimits"
      :has-fov="tle.hasFov"
    />
    <!-- 轻量时间轴（替代 Cesium 内置 timeline，由播放时钟驱动；可拖拽 scrub，卫星随 scrub 时间联动） -->
    <div
      ref="timelineEl"
      class="timeline-mini"
      :class="{ 'is-scrubbing': isScrubbing }"
      @pointerdown="onTimelineDown"
      @pointermove="onTimelineMove"
      @pointerup="onTimelineUp"
      @pointercancel="onTimelineUp"
      @wheel.prevent="onTimelineWheel"
    >
      <div class="timeline-mini__track"></div>
      <template v-for="tick in timelineTicks" :key="tick.t">
        <span
          class="timeline-mini__tick"
          :class="{ 'is-major': tick.major, 'is-date': tick.isDate }"
          :style="{ left: `${tick.x}px` }"
        ></span>
        <span
          v-if="tick.label"
          class="timeline-mini__tick-label"
          :class="{ 'is-date': tick.isDate }"
          :style="{ left: `${tick.x}px` }"
        >
          {{ tick.label }}
        </span>
      </template>
      <div class="timeline-mini__needle"></div>
      <!-- 拖拽气泡（Cesium Animation scrub 反馈参考）：跟随指针显示目标时刻与相对偏移 -->
      <div
        v-if="isScrubbing"
        class="timeline-mini__bubble"
        :style="{ left: `${bubbleX}px` }"
      >
        <span>{{ bubbleTime }}</span>
        <span
          class="timeline-mini__bubble-delta"
          :class="{ 'is-negative': bubbleDelta.startsWith('-') }"
        >
          {{ bubbleDelta }}
        </span>
      </div>
      <div class="timeline-mini__label">
        {{ dateTimeStrings[0] }} {{ dateTimeStrings[1] }}
      </div>
    </div>
    <div class="bottom-mask"></div>
  </div>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import { HomeFilled } from '@element-plus/icons-vue'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { Button } from '@monorepo/ui'

import { useMonitorCenterStore } from '@/store/modules/monitorCenter'
import eventbus from '@/utils/eventbus'

import { useBaseStations } from '../hooks/useBaseStations'
import { type DiveViewHandle, useDiveView } from '../hooks/useDiveView'
import { type GlobeTilesBinding, useGlobeTiles } from '../hooks/useGlobeTiles'
import { usePlaybackClock } from '../hooks/usePlaybackClock'
import { useThreeEarth } from '../hooks/useThreeEarth'
import { useTimelineScale } from '../hooks/useTimelineScale'
import { useTleSatellites } from '../hooks/useTleSatellites'
import { useTransitLink } from '../hooks/useTransitLink'
import {
  BLINK_POINT,
  CHINA_DATA_URL,
  DIVE,
  SAT_MARKER,
  WORLD_DATA_URL,
} from '../three/constants'
import { lngLatToVector3 } from '../three/geoSegments'
import Animation from './Animation.vue'
import FovAttitudePanel from './FovAttitudePanel.vue'

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)

const containerRef = ref<HTMLElement | null>(null)
const veilRef = ref<HTMLElement | null>(null)
const attributionRef = ref<HTMLElement | null>(null)
const sparseHintRef = ref<HTMLElement | null>(null)

/** 蒙版单程淡变时长：绑定 DIVE.veilMs 单一来源（reduced-motion 由 #big-screen 守护强制归零） */
const veilMs = `${DIVE.veilMs}ms`
/** 稀疏落点提示文案：绑定 DIVE.sparse 单一来源 */
const sparseHintText = DIVE.sparse.hintText

// 场景核心：地球/大气/线框/控制器
const earth = useThreeEarth()

// 街景潜航状态机（init 后创建；tick 挂 onFrame；释放先于 earth.dispose）
let diveView: DiveViewHandle | null = null
let unbindDiveTick: (() => void) | null = null

// 街道瓦片叠加（连续缩放至街道级）：帧驱动调度器；释放先于 earth.dispose
let globeTiles: GlobeTilesBinding | null = null

// 播放时钟（替代 Cesium clockViewModel，驱动 Animation 与卫星传播）
const {
  currentTime,
  shouldAnimate,
  dateTimeStrings,
  onTick,
  setMultiplier,
  seek,
  setScrubbing,
  pause,
  resume,
  reset,
} = usePlaybackClock()

// 时间轴刻度尺：指针恒居中标示"现在"，时间/日期刻度随模拟时间滚动
const {
  el: timelineEl,
  ticks: timelineTicks,
  timeAtX,
  msPerPx,
  zoom: zoomTimeline,
  resetZoom,
} = useTimelineScale({
  currentTime,
  onTick,
})

/**
 * 时间轴交互（对齐 Cesium Timeline 官方语义）：
 * 左键单击 = 跳转到该时刻；左键拖拽 = 1:1 滚动时间（锚点式绝对 scrub）；
 * 滚轮 = 缩放可视窗口。scrub 期间冻结时钟自增，松手后从 scrub 位置按原倍率继续播放。
 * 来源：https://github.com/CesiumGS/cesium/blob/main/packages/sandcastle/gallery/timeline/index.html
 * （"Left-click — Jump to time / Left-drag — Scroll through time / Wheel-spin — Zoom"）
 */
const isScrubbing = ref(false)

/** 拖拽锚点：按下时的 clientX 与跳转后模拟时间（拖拽增量据此计算，不受后续 seek 影响） */
let scrubAnchorX = 0
let scrubAnchorTime = 0

/** 拖拽气泡：跟随指针显示目标时刻与相对按下时刻的偏移（Cesium Animation scrub 反馈参考） */
const bubbleX = ref(0)
const bubbleTime = ref('')
const bubbleDelta = ref('')

const pad2 = (n: number) => String(n).padStart(2, '0')

/** 气泡内容：目标时刻（北京时间，与 dateTimeStrings 同源偏移）+ 相对偏移 ±HH:MM:SS */
const updateBubble = (clientX: number, targetTime: number) => {
  const el = timelineEl.value
  if (!el) return
  bubbleX.value = Math.min(
    el.clientWidth - 8,
    Math.max(8, clientX - el.getBoundingClientRect().left)
  )
  const d = new Date(targetTime + 8 * 3600 * 1000)
  bubbleTime.value = `${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`
  const totalSec = Math.abs(Math.round((targetTime - scrubAnchorTime) / 1000))
  const sign = targetTime < scrubAnchorTime ? '-' : '+'
  bubbleDelta.value = `${sign}${pad2(Math.floor(totalSec / 3600))}:${pad2(Math.floor((totalSec % 3600) / 60))}:${pad2(totalSec % 60)}`
}

const onTimelineDown = (e: PointerEvent) => {
  const el = timelineEl.value
  if (!el || e.button !== 0) return // 仅左键（Cesium Timeline：拖拽均为左键水平操作）
  isScrubbing.value = true
  setScrubbing(true)
  el.setPointerCapture(e.pointerId)
  // 左键跳转：绝对 seek 到点击位置（Cesium "Left-click — Jump to time"）
  const target = timeAtX(e.clientX - el.getBoundingClientRect().left)
  seek(target)
  scrubAnchorX = e.clientX
  scrubAnchorTime = target
  updateBubble(e.clientX, target)
}

const onTimelineMove = (e: PointerEvent) => {
  if (!isScrubbing.value) return
  // 锚点式绝对 scrub（Cesium "Left-drag — Scroll through time"）：
  // 目标时间 = 锚点时间 + 像素位移 × 当前密度，1:1 跟手、量级可控；
  // 指针捕获保证越出容器后事件不中断，可拖出边缘继续走时
  const target = scrubAnchorTime + (e.clientX - scrubAnchorX) * msPerPx()
  seek(target)
  updateBubble(e.clientX, target)
}

const onTimelineUp = () => {
  if (!isScrubbing.value) return
  isScrubbing.value = false
  setScrubbing(false)
}

/**
 * 滚轮缩放（Cesium "Wheel-spin — Zoom"）：滚轮上拨放大（窗口变小、刻度更密）、
 * 下拨缩小；累计 100 步进一档，兼容触控板小增量与 Firefox 行模式（deltaMode=1）。
 * 时间轴为普通元素，@wheel.prevent 非 passive，可阻断页面滚动
 */
let wheelAccum = 0
const onTimelineWheel = (e: WheelEvent) => {
  wheelAccum += e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY
  if (Math.abs(wheelAccum) < 100) return
  const steps = Math.trunc(wheelAccum / 100)
  wheelAccum -= steps * 100
  zoomTimeline(steps)
}

// 卫星轨道（eventbus satelliteSelectChange → TLE+satellite.js 惯性椭圆 → 点位/轨道/label）
const tle = useTleSatellites({
  getEarthGroup: earth.getEarthGroup,
  onTick,
  getViewportHeight: earth.getViewportHeight,
  getCamera: earth.getOverviewCamera,
  getDomElement: earth.getDomElement,
})

/**
 * 3D 点击聚焦（FOV 姿态控制入口，spec §7.1）：
 * pointerdown/up 位移 < 5px 判"点击"（与 OrbitControls 拖拽旋转区分），
 * 命中卫星 → 聚焦（姿态控制台 + 高亮环）；点空域 → 清除聚焦。
 */
let pointerDownX = 0
let pointerDownY = 0
let pointerIsDown = false

const onCanvasPointerDown = (e: PointerEvent) => {
  if (e.button !== 0) return
  pointerDownX = e.clientX
  pointerDownY = e.clientY
  pointerIsDown = true
}
const onCanvasPointerUp = (e: PointerEvent) => {
  if (!pointerIsDown) return
  pointerIsDown = false
  const dx = e.clientX - pointerDownX
  const dy = e.clientY - pointerDownY
  if (dx * dx + dy * dy > 25) return // 位移 ≥5px = 拖拽，非点击
  monitorCenterStore.setFocusedSatellite(tle.pick(e.clientX, e.clientY))
}

/**
 * 恰单选自动聚焦 / 空选清除（spec §7.1）：多选不动聚焦，
 * 避免覆盖用户手动聚焦（默认全选场景聚焦模型由此解耦）
 */
watch(
  () => monitorCenterStore.satelliteIds,
  (ids) => {
    if (ids.length === 1) monitorCenterStore.setFocusedSatellite(ids[0])
    else if (ids.length === 0) monitorCenterStore.setFocusedSatellite(null)
  }
)

// 基站（eventbus stationSelectChange → 标记/label/扩散圆）
const stations = useBaseStations({
  getEarthGroup: earth.getEarthGroup,
  onFrame: earth.onFrame,
  getCamera: earth.getOverviewCamera,
})

// 过境信号链路（transitActiveChange → 弧线/数据包/辉光 + 地面站 ping 提速/天线追星）
useTransitLink({
  getEarthGroup: earth.getEarthGroup,
  onFrame: earth.onFrame,
  getSatellitePosition: tle.getSatellitePosition,
  setStationLinked: stations.setStationLinked,
  setStationAim: stations.setStationAim,
})

/** Animation.vue 事件换绑：接口不变，底层指向自定义时钟 */
const onUpdateMultiplier = (multiplier: number) => {
  setMultiplier(multiplier)
}
const onResetTime = () => {
  reset()
  // 时间重置联动恢复时间轴缩放基线窗口
  resetZoom()
}
const onPauseAnimation = (paused: boolean) => {
  if (paused) {
    pause()
  } else {
    resume()
  }
}

/** 回家：潜航中先退出潜航再复位视角（蒙版已遮屏，姿态切换不可见；spec §3.1） */
const resetView = () => {
  diveView?.exit()
  earth.resetView()
}

/** 定位飞行 scratch（局部坐标 → 世界方向换算复用，零事件级分配） */
const locateTmp = new THREE.Vector3()

/** 定位聚焦自动取消定时器（重复定位重启；卸载清除） */
let locateFocusTimer: ReturnType<typeof setTimeout> | null = null

/**
 * 过境列表飞行定位（spec sat-locate §3）：卫星当前位置 → 潜航先退出 →
 * 相机转向对准（视距保持）→ 聚焦（高亮环 + FOV 面板联动，既有链路），
 * 聚焦环 SAT_MARKER.focusHoldMs 后自动取消。
 * 目标星未渲染（无 TLE）→ warn 忽略，不飞行不聚焦。
 */
const onLocateSatellite = (id: string) => {
  const pos = tle.getSatellitePosition(id)
  if (!pos) {
    console.warn('[EarthView] 定位忽略：卫星未渲染（无可用 TLE？）', id)
    return
  }
  diveView?.exit() // 同 resetView：潜航态先退出（蒙版遮屏，无跳变感）
  locateTmp.copy(pos) // pos 为活引用（逐帧自更新），只读勿改 → 拷贝后变换
  earth.getEarthGroup().updateWorldMatrix(true, false)
  earth.getEarthGroup().localToWorld(locateTmp)
  earth.flyToDirection(locateTmp)
  monitorCenterStore.setFocusedSatellite(id)
  // 聚焦环限时保持：重复定位重启计时；到期时聚焦已变更
  // （期间 3D 点击重聚焦它星）则不擦除
  if (locateFocusTimer) clearTimeout(locateFocusTimer)
  locateFocusTimer = setTimeout(() => {
    locateFocusTimer = null
    if (monitorCenterStore.focusedSatelliteId === id) {
      monitorCenterStore.setFocusedSatellite(null)
    }
  }, SAT_MARKER.focusHoldMs)
}

/** 闪烁点释放器（onFrame 反注册 + 纹理/材质 dispose） */
const blinkDisposers: Array<() => void> = []

/**
 * 深圳闪烁点（原 Cesium addBlinkingPoint 的 Three.js 迁移）：
 * 脉冲 sprite，正弦周期 ~2s，alpha 0.3~1.0
 */
const createBlinkPoint = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 32
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = BLINK_POINT.color
  ctx.beginPath()
  ctx.arc(16, 16, 10, 0, Math.PI * 2)
  ctx.fill()

  const texture = new THREE.CanvasTexture(canvas)
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  // 球面略上偏移防 z-fighting
  sprite.position.copy(lngLatToVector3(BLINK_POINT.lng, BLINK_POINT.lat, 1.002))
  sprite.scale.set(0.02, 0.02, 1)
  earth.getEarthGroup().add(sprite)

  const unregister = earth.onFrame((elapsedMs) => {
    material.opacity = 0.65 + 0.35 * Math.sin((elapsedMs / 1000) * Math.PI)
  })
  blinkDisposers.push(unregister, () => {
    texture.dispose()
    material.dispose()
  })
}

onMounted(() => {
  if (!containerRef.value) return
  earth.init(containerRef.value)
  // 地理数据异步加载，失败内部降级为纯色球，不阻塞
  earth.loadGeoLayers(
    import.meta.env.BASE_URL + WORLD_DATA_URL,
    import.meta.env.BASE_URL + CHINA_DATA_URL
  )
  createBlinkPoint()
  // 街景潜航接入：滚轮放大至视距阈值 → 蒙版淡变切入 ion 实景瓦片（DIVE 常量块调参）
  if (veilRef.value) {
    diveView = useDiveView({
      scene: earth.getScene(),
      renderer: earth.getRenderer(),
      domElement: earth.getDomElement(),
      earthGroup: earth.getEarthGroup(),
      veilEl: veilRef.value,
      attributionEl: attributionRef.value ?? undefined,
      sparseHintEl: sparseHintRef.value ?? undefined,
      getOverviewCamera: earth.getOverviewCamera,
      setRenderCamera: earth.setRenderCamera,
      setOverviewControlsEnabled: earth.setOverviewControlsEnabled,
    })
    unbindDiveTick = earth.onFrame(diveView.tick)
  }
  // 街道瓦片接入：视距 < GLOBE_TILES.revealDistance 时球面四叉树调度贴街道图；
  // 归属条与潜航共用 attributionRef（相位互斥：潜航默认禁用；启用后 DIVE/
  // OVERVIEW 态分写不冲突）
  globeTiles = useGlobeTiles({
    getEarthGroup: earth.getEarthGroup,
    getRenderer: earth.getRenderer,
    getOverviewCamera: earth.getOverviewCamera,
    onFrame: earth.onFrame,
    attributionEl: attributionRef.value ?? undefined,
  })
  // 3D 点击聚焦事件挂载（渲染画布；释放先于 earth.dispose 移除画布）
  const domEl = earth.getDomElement()
  domEl.addEventListener('pointerdown', onCanvasPointerDown)
  domEl.addEventListener('pointerup', onCanvasPointerUp)
  // 诊断暴露（验收期，收尾移除）：控制台直查渲染器/场景
  ;(window as any).__earthDebug = {
    renderer: earth.getRenderer,
    scene: earth.getScene,
  }
  // 过境列表 ⌖ 定位 → 相机转向对准该卫星并聚焦（spec sat-locate §2）
  eventbus.$on('locateSatellite', onLocateSatellite)
})

// 布局切换（关键信息显隐）后触发一次 resize 校正画布尺寸
watch(isShowKeyInformations, () => {
  nextTick(() => {
    window.dispatchEvent(new Event('resize'))
  })
})

onBeforeUnmount(() => {
  eventbus.$off('locateSatellite')
  if (locateFocusTimer) {
    clearTimeout(locateFocusTimer)
    locateFocusTimer = null
  }
  // 点击聚焦监听释放（先于 earth.dispose 的画布移除）
  const domEl = earth.getDomElement()
  domEl.removeEventListener('pointerdown', onCanvasPointerDown)
  domEl.removeEventListener('pointerup', onCanvasPointerUp)
  blinkDisposers.forEach((dispose) => dispose())
  blinkDisposers.length = 0
  // 潜航释放先于 earth.dispose（spec §5 序）：状态机帧回调反注册 → 控制器/瓦片/DOM
  unbindDiveTick?.()
  unbindDiveTick = null
  diveView?.dispose()
  diveView = null
  // 瓦片层释放先于 earth.dispose（几何/材质/纹理随场景遍历释放前主动摘除）
  globeTiles?.dispose()
  globeTiles = null
  earth.dispose()
})
</script>

<style lang="scss" scoped>
.viewer-container {
  width: 100%;
  height: 100%;

  .earth-container {
    width: 100%;
    height: 100%;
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

  // 街景潜航蒙版：不透明深空色（与场景背景 BACKGROUND 同值）交叉淡变，
  // transition-duration 由组件 :style 绑定 DIVE.veilMs；reduced-motion 由 #big-screen 守护归零
  .dive-veil {
    position: absolute;
    inset: 0;
    background: #0a0e17;
    opacity: 0;
    pointer-events: none;
    transition-property: opacity;
    transition-timing-function: var(--hud-ease);
    z-index: 2;

    &--active {
      opacity: 1;
    }
  }

  // 数据归属条（ion 条款 DIVE 态常驻）：状态机节流写内容，:empty 自动隐藏；
  // HUD 徽章式样（surface-1 面 / 青色发丝框 / 中层文本色，零 blur 守性能契约）
  .dive-attribution {
    position: absolute;
    right: 24px;
    bottom: 70px;
    display: flex;
    align-items: center;
    gap: 6px;
    max-width: 420px;
    padding: 6px 10px;
    font-family: var(--hud-font-mono);
    font-size: 11px;
    line-height: 1.4;
    color: var(--hud-text-mid);
    background: var(--hud-surface-1);
    border: 1px solid var(--hud-line);
    border-radius: 4px;
    pointer-events: none;
    z-index: 5;

    &:empty {
      display: none;
    }

    // ion 动态归属为 HTML 片段（credit 图标链接）：约束图片尺寸与链接可达性
    :deep(img) {
      height: 14px;
      width: auto;
      vertical-align: middle;
    }

    :deep(a) {
      color: var(--hud-text-hi);
      pointer-events: auto;
    }
  }

  // 稀疏数据提示（优雅降级）：居中徽章，琥珀警示框呼应 STATION 能量色语义；
  // 状态机仅切 .dive-sparse-hint--active，opacity 过渡 0.3s（与 HUD 体系同源缓动）
  .dive-sparse-hint {
    position: absolute;
    left: 50%;
    bottom: 118px;
    transform: translateX(-50%);
    padding: 8px 16px;
    font-family: var(--hud-font-mono);
    font-size: 12px;
    line-height: 1.4;
    letter-spacing: 0.04em;
    white-space: nowrap;
    color: var(--hud-text-mid);
    background: var(--hud-surface-1);
    border: 1px solid rgba(255, 182, 92, 0.5);
    border-radius: 4px;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s var(--hud-ease);
    z-index: 5;

    &--active {
      opacity: 1;
    }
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

  // 布局参数沿用原 Cesium timeline 容器，视觉基线色沿用（#5c5c5c 刻度/#00c2c2 指针）；
  // 刻度层时钟驱动：主刻度 HH:mm 标签随模拟时间滚动，零点刻度显示 MM-DD 日期
  .timeline-mini {
    position: absolute;
    left: calc(396px + 130px + 90px);
    bottom: 22px;
    width: calc(100% - 376 * 2px - 169px - 110px);
    height: 42px;
    z-index: 4;
    // 可拖拽 scrub（原 Cesium timeline 交互）：横向拖动手势
    pointer-events: auto;
    cursor: ew-resize;
    touch-action: none;
    overflow: hidden;
    user-select: none;

    // 轨道线：两端渐隐，指针下方一段青色微光锚定"现在"
    .timeline-mini__track {
      position: absolute;
      left: 0;
      right: 0;
      top: 16px;
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent,
        #5c5c5c 8%,
        #5c5c5c 92%,
        transparent
      );

      &::after {
        content: '';
        position: absolute;
        left: 50%;
        top: 0;
        width: 180px;
        height: 1px;
        transform: translateX(-50%);
        background: linear-gradient(
          90deg,
          transparent,
          rgba(0, 194, 194, 0.55),
          transparent
        );
        transition: transform 0.2s ease;
      }
    }

    &:hover .timeline-mini__needle::before {
      transform: translateX(-50%) rotate(45deg) scale(1.25);
    }

    // scrub 反馈：指针微光增强、轨道光段展宽，松手后回落到呼吸态
    &.is-scrubbing {
      cursor: grabbing;

      .timeline-mini__track::after {
        transform: translateX(-50%) scaleX(1.5);
      }

      .timeline-mini__needle {
        box-shadow: 0 0 12px rgba(0, 194, 194, 0.95);

        &::before {
          animation: none;
          opacity: 1;
          transform: translateX(-50%) rotate(45deg) scale(1.25);
          box-shadow: 0 0 10px rgba(0, 194, 194, 0.85);
        }
      }
    }

    .timeline-mini__tick {
      position: absolute;
      top: 16px;
      width: 1px;
      height: 6px;
      background: #5c5c5c;

      &.is-major {
        height: 11px;
        background: #8a8a8a;
      }

      // 零点（跨日）刻度：沿用站点配色中的能量琥珀，与普通刻度拉开层级
      &.is-date {
        background: #ffb65c;
      }
    }

    .timeline-mini__tick-label {
      position: absolute;
      top: 1px;
      font-size: 12px;
      line-height: 13px;
      color: #9fb3c8;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      transform: translateX(-50%) scale(0.9);

      &.is-date {
        color: #ffb65c;
      }
    }

    // 只读时间轴：指针恒居中标示"现在"，顶部菱形游标呼吸微光
    .timeline-mini__needle {
      position: absolute;
      left: 50%;
      top: 13px;
      width: 1px;
      height: 17px;
      background: #00c2c2;
      box-shadow: 0 0 6px rgba(0, 194, 194, 0.8);

      &::before {
        content: '';
        position: absolute;
        left: 50%;
        top: -3px;
        width: 5px;
        height: 5px;
        background: #00c2c2;
        transform: translateX(-50%) rotate(45deg);
        transition: transform 0.15s ease;
        animation: timeline-needle-pulse 2.4s ease-in-out infinite;
      }
    }

    @keyframes timeline-needle-pulse {
      0%,
      100% {
        opacity: 0.75;
        box-shadow: 0 0 3px rgba(0, 194, 194, 0.4);
      }
      50% {
        opacity: 1;
        box-shadow: 0 0 8px rgba(0, 194, 194, 0.9);
      }
    }

    .timeline-mini__label {
      position: absolute;
      left: 0;
      top: 30px;
      font-size: 12px;
      color: #cfd6dc;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      transform: scale(0.85);
      transform-origin: left top;
    }

    // 拖拽气泡：scrub 时跟随指针反馈目标时刻 + 相对偏移（Cesium Animation 参考）；
    // 沿用基线配色（#00c2c2 指针色 / #ffb65c 跨日色），零 blur 守性能契约；
    // 受容器 overflow:hidden 约束，始终落在刻度尺界内
    .timeline-mini__bubble {
      position: absolute;
      bottom: 20px;
      display: flex;
      gap: 8px;
      padding: 2px 8px;
      font-size: 12px;
      line-height: 16px;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      color: #cfd6dc;
      background: rgba(10, 14, 23, 0.92);
      border: 1px solid rgba(0, 194, 194, 0.45);
      border-radius: 3px;
      transform: translateX(-50%);
      pointer-events: none;
      z-index: 6;

      .timeline-mini__bubble-delta {
        color: #00c2c2;

        &.is-negative {
          color: #ffb65c;
        }
      }
    }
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
  .cesium-btns {
    right: 20px;
    transition: right 0.3s;
  }
  .timeline-mini {
    left: calc(130px + 80px);
    width: calc(100% - 169px - 80px);
  }
}
</style>
