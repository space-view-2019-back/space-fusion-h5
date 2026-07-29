<template>
  <div
    class="viewer-container"
    :class="{ 'viewer-container-full': !isShowKeyInformations }"
  >
    <!-- Three.js 线条地球挂载点 -->
    <div ref="containerRef" class="earth-container"></div>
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
    <!-- 轻量时间轴（替代 Cesium 内置 timeline，由播放时钟驱动；可拖拽 scrub，卫星随 scrub 时间联动） -->
    <div
      ref="timelineEl"
      class="timeline-mini"
      :class="{ 'is-scrubbing': isScrubbing }"
      @pointerdown="onTimelineDown"
      @pointermove="onTimelineMove"
      @pointerup="onTimelineUp"
      @pointercancel="onTimelineUp"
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
import { usePlaybackClock } from '../hooks/usePlaybackClock'
import { useThreeEarth } from '../hooks/useThreeEarth'
import { useTimelineScale } from '../hooks/useTimelineScale'
import { useTleSatellites } from '../hooks/useTleSatellites'
import { useTransitLink } from '../hooks/useTransitLink'
import { BLINK_POINT, CHINA_DATA_URL, WORLD_DATA_URL } from '../three/constants'
import { lngLatToVector3 } from '../three/geoSegments'
import Animation from './Animation.vue'

const monitorCenterStore = useMonitorCenterStore()
const isShowKeyInformations = computed(
  () => monitorCenterStore.isShowKeyInformations
)

const containerRef = ref<HTMLElement | null>(null)

// 场景核心：地球/大气/线框/控制器
const earth = useThreeEarth()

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
} = useTimelineScale({
  currentTime,
  onTick,
})

/**
 * 时间轴拖拽 scrub（原 Cesium timeline 的拖动语义）：
 * 指针位置 → timeAtX 折算模拟时间 → seek，卫星/轨道/时钟读数逐帧联动；
 * scrub 期间冻结时钟自增，松手后从 scrub 位置按原倍率继续播放
 */
const isScrubbing = ref(false)

const onTimelineDown = (e: PointerEvent) => {
  const el = timelineEl.value
  if (!el) return
  isScrubbing.value = true
  setScrubbing(true)
  el.setPointerCapture(e.pointerId)
  seek(timeAtX(e.clientX - el.getBoundingClientRect().left))
}

const onTimelineMove = (e: PointerEvent) => {
  if (!isScrubbing.value) return
  const el = timelineEl.value
  if (!el) return
  seek(timeAtX(e.clientX - el.getBoundingClientRect().left))
}

const onTimelineUp = () => {
  if (!isScrubbing.value) return
  isScrubbing.value = false
  setScrubbing(false)
}

// 卫星轨道（eventbus satelliteSelectChange → TLE+satellite.js 惯性椭圆 → 点位/轨道/label）
const tle = useTleSatellites({
  getEarthGroup: earth.getEarthGroup,
  onTick,
  getViewportHeight: earth.getViewportHeight,
})

// 基站（eventbus stationSelectChange → 标记/label/扩散圆）
const stations = useBaseStations({
  getEarthGroup: earth.getEarthGroup,
  onFrame: earth.onFrame,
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
}
const onPauseAnimation = (paused: boolean) => {
  if (paused) {
    pause()
  } else {
    resume()
  }
}

const resetView = () => {
  earth.resetView()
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
  // Nav logo 点击 → 地球复位到中国居中视角
  eventbus.$on('resetEarthView', resetView)
})

// 布局切换（关键信息显隐）后触发一次 resize 校正画布尺寸
watch(isShowKeyInformations, () => {
  nextTick(() => {
    window.dispatchEvent(new Event('resize'))
  })
})

onBeforeUnmount(() => {
  eventbus.$off('resetEarthView')
  blinkDisposers.forEach((dispose) => dispose())
  blinkDisposers.length = 0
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
