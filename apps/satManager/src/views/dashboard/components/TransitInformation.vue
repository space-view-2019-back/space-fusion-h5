<template>
  <div class="transit-information" @click="emit('goSingleTransitDetails')">
    <div class="top-info" v-show="showTopInfo">
      <svg-icon icon-class="transit2" />
      <div
        class="serial-num"
        :class="{
          transiting: getTimeDesc === '正在过境',
        }"
      >
        [{{ getSerialNum(serial) }}]
      </div>
      <div class="sat-name" :style="{ color: getColor }">
        {{ transitDetails.satelliteName }}
      </div>
      <div class="station-info">{{ transitDetails.stationInfo }}</div>
      <!-- ⌖ 定位：相机转向对准该卫星（阻止冒泡——卡片点击 = 进单星详情） -->
      <button
        v-if="transitDetails.satelliteId"
        class="locate-btn"
        title="定位该卫星"
        @click.stop="emit('locate')"
      >
        <Aim />
      </button>
    </div>
    <div
      class="time"
      :class="{
        transiting: getTimeDesc === '正在过境',
      }"
    >
      {{ getTimeDesc }}
    </div>
    <div class="progress">
      <el-progress
        :text-inside="true"
        :stroke-width="8"
        :percentage="getPercentage"
      />
    </div>
    <div class="time-range" v-show="showTime">
      <span>
        {{
          transitDetails.actualStartTime || transitDetails.scheduledStartTime
        }}
      </span>
      <span>
        {{ transitDetails.actualEndTime || transitDetails.scheduledEndTime }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Aim } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { computed } from 'vue'

import { useAppStore } from '@/store'

interface Satellite {
  cnName: string
}

interface TransitDetails {
  /** 卫星 ID（⌖ 定位事件载荷；后端 planList 恒带，接口层标可选以兼容单星详情透传） */
  satelliteId?: string
  satelliteName: string
  stationInfo: string
  actualStartTime?: string
  scheduledStartTime?: string
  actualEndTime?: string
  scheduledEndTime?: string
  betweenMinutes: number
}

interface Props {
  serial?: number
  transitDetails: TransitDetails
  showTime?: boolean
  showTopInfo?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  serial: 0,
  showTime: false,
  showTopInfo: false,
})

const appStore = useAppStore()

const emit = defineEmits<{
  goSingleTransitDetails: []
  /** ⌖ 定位：飞行转向对准该卫星（父级按条目桥接 satelliteId 给 EarthView） */
  locate: []
}>()

function minutesFromNow(dateTimeString: string) {
  const inputTime = new Date(dateTimeString)
  let currentTime = new Date()
  if (appStore.systemTime) {
    currentTime = dayjs.unix(Number(appStore.systemTime)).toDate()
  }

  // @ts-ignore
  const diffInMilliseconds = currentTime - inputTime
  const diffInMinutes = Math.floor(diffInMilliseconds / 1000 / 60)

  // 判断是否超过 24 小时
  if (diffInMinutes >= 1440) {
    const days = Math.abs(Math.floor(diffInMinutes / 1440))
    return `${days} 天`
  }
  // 判断是否超过 60 分钟
  else if (diffInMinutes >= 60) {
    const hours = Math.abs(Math.floor(diffInMinutes / 60))
    return `${hours} 小时`
  }
  // 小于 60 分钟
  else {
    return `${Math.abs(diffInMinutes)} 分钟`
  }
}

const getTimeDesc = computed(() => {
  const { transitDetails } = props
  let systemTime = new Date().toISOString()

  if (appStore.systemTime) {
    systemTime = dayjs.unix(Number(appStore.systemTime)).toISOString()
  }
  // 已经到达预计开始时间 但 无实际开始时间
  if (
    dayjs(systemTime).isAfter(dayjs(transitDetails.scheduledStartTime)) &&
    !transitDetails.actualStartTime
  ) {
    return `未过境`
  }

  // 如果实际开始时间为空，显示预计开始时间
  if (!transitDetails.actualStartTime && transitDetails.scheduledStartTime) {
    return `预计过境${minutesFromNow(transitDetails.scheduledStartTime)}`
  }

  if (transitDetails.actualEndTime) {
    return `已过境${minutesFromNow(transitDetails.actualEndTime)}`
  } else if (transitDetails.actualStartTime) {
    return '正在过境'
  }

  return ''
})

const getColor = computed(() => {
  const { transitDetails } = props
  if (transitDetails.actualStartTime && !transitDetails.actualEndTime) {
    return 'var(--hud-amber)'
  } else {
    return ''
  }
})

const getSerialNum = (serial: number) => {
  if (serial < 9) {
    return `0${serial + 1}`
  } else {
    return serial + 1
  }
}

function isTimestamp(input: string | number) {
  const str = String(input)
  return /^\d{10}$/.test(str) // 只检查是否为10位纯数字
}

/**
 * 获取百分比
 */
const getPercentage = computed(() => {
  let currentTime = new Date().toISOString()

  let systemTime = Math.floor(Date.now() / 1000)

  if (appStore.systemTime) {
    systemTime = Number(appStore.systemTime)
  }

  if (systemTime) {
    if (isTimestamp(systemTime)) {
      currentTime = dayjs(Number(systemTime) * 1000).format(
        'YYYY-MM-DD HH:mm:ss'
      )
    } else {
      currentTime = dayjs(systemTime)
        .add(8, 'hour')
        .format('YYYY-MM-DD HH:mm:ss')
    }
  }
  const { transitDetails } = props

  const {
    scheduledEndTime,
    actualEndTime,
    scheduledStartTime,
    actualStartTime,
  } = transitDetails
  if (!actualStartTime) {
    return 0
  }

  if (actualEndTime) {
    return 100
  }

  if (scheduledEndTime && dayjs(currentTime).isAfter(dayjs(scheduledEndTime))) {
    return 100
  }

  if (scheduledEndTime && scheduledStartTime) {
    const actualStart = dayjs(actualStartTime)
    const scheduledEnd = dayjs(scheduledEndTime)
    const current = dayjs(currentTime)

    const elapsedTime = current.diff(actualStart, 'millisecond')
    const expectedTime = scheduledEnd.diff(actualStart, 'millisecond')

    if (expectedTime <= 0) {
      return 100
    }

    const progress = (elapsedTime / expectedTime) * 100

    return Math.min(progress, 100) > 0
      ? Number(Math.min(progress, 100).toFixed(2))
      : 0
  }

  return 0
})
</script>

<style lang="scss" scoped>
.transit-information {
  position: relative;
  color: var(--hud-text-hi);
  width: 100%;
  padding: 5px 10px 6px 10px;
  margin-bottom: 12px;
  cursor: pointer;
  scroll-snap-align: start; /* 列表项顶部对齐到滚动容器的顶部 */
  overflow: hidden;
  border-left: 2px solid var(--hud-line);
  background: linear-gradient(90deg, rgba(0, 229, 255, 0.04), transparent 45%);
  transition:
    background var(--hud-dur) var(--hud-ease),
    border-color var(--hud-dur) var(--hud-ease),
    transform var(--hud-dur) var(--hud-ease);

  &:hover {
    border-left-color: var(--hud-cyan);
    background: linear-gradient(
      90deg,
      rgba(0, 229, 255, 0.09),
      transparent 60%
    );
    // transform: translateX(3px);
  }

  // 可进入提示：hover 浮出右侧 chevron
  &::after {
    content: '›';
    position: absolute;
    right: 6px;
    top: 7px;
    font-family: var(--hud-font-mono);
    font-size: 14px;
    line-height: 1;
    color: var(--hud-cyan);
    opacity: 0;
    transform: translateX(-4px);
    transition:
      opacity var(--hud-dur) var(--hud-ease),
      transform var(--hud-dur) var(--hud-ease);
  }

  &:hover::after {
    opacity: 0.9;
    transform: translateX(0);
  }

  &:has(.time.transiting)::after {
    color: var(--hud-amber);
  }

  // 过境中圈次：琥珀左刻度 + 微渐隐（CSS :has 派生，不支持时静默降级）
  &:has(.time.transiting) {
    border-left-color: var(--hud-amber);
    background: linear-gradient(
      90deg,
      rgba(255, 180, 84, 0.1),
      transparent 60%
    );
  }

  .top-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    height: 30px;
    font-family: var(--hud-font-body);

    :deep(.svg-icon) {
      width: 22px !important;
      height: 22px !important;
      color: var(--hud-text-low) !important;
    }

    .serial-num {
      height: 18px;
      padding: 0 1px;
      margin-left: 7px;
      font-size: 12px;
      text-align: center;
      line-height: 18px;
      font-family: var(--hud-font-mono);
      letter-spacing: 1px;
      color: var(--hud-text-low);
    }
    .serial-num.transiting {
      color: var(--hud-cyan);
      text-shadow: 0 0 10px rgba(0, 229, 255, 0.5);
    }

    .sat-name {
      flex: 1;
      color: var(--hud-text-mid);
      margin-left: 6px;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 1px;
      line-height: 18px;
    }

    .station-info {
      max-width: 150px;
      line-height: 16px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
    }

    // ⌖ 定位按钮：常驻低对比，hover 青色微光（呼应 HUD 聚焦环色）；
    // 右缘留白避让卡片 hover chevron（::after right:6px）
    .locate-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      margin-left: 6px;
      margin-right: 12px;
      padding: 0;
      font-size: 14px;
      color: var(--hud-text-low);
      background: transparent;
      border: 1px solid transparent;
      border-radius: 3px;
      cursor: pointer;
      transition:
        color var(--hud-dur) var(--hud-ease),
        border-color var(--hud-dur) var(--hud-ease),
        filter var(--hud-dur) var(--hud-ease);

      &:hover {
        color: var(--hud-cyan);
        border-color: var(--hud-line);
        filter: drop-shadow(0 0 4px rgba(0, 229, 255, 0.55));
      }

      &:active {
        filter: drop-shadow(0 0 6px rgba(0, 229, 255, 0.85));
      }
    }
  }

  .time {
    letter-spacing: 1px;
    color: var(--hud-text-mid);
    font-size: 11px;
    font-family: var(--hud-font-mono);
  }

  // 过境中：琥珀 + 呼吸 LED 前缀
  .time.transiting {
    color: var(--hud-amber);

    &::before {
      content: '';
      display: inline-block;
      width: 5px;
      height: 5px;
      margin-right: 6px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 6px 0 currentColor;
      animation: hud-led 1.6s ease-in-out infinite;
      vertical-align: 1px;
    }
  }

  .progress {
    margin-top: 2px;

    :deep(.el-progress-bar__outer) {
      background-color: rgba(0, 229, 255, 0.12) !important;
      border-radius: 0;
    }
    :deep(.el-progress-bar__inner) {
      line-height: 8px;
      border-radius: 0;
      background: linear-gradient(
        270deg,
        var(--hud-cyan) 0%,
        rgba(0, 229, 255, 0.25) 140%
      );

      // 流光高光：transform-only，随条宽自适应
      &::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 25%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.5),
          transparent
        );
        animation: hud-sheen 2.4s var(--hud-ease) infinite;
        will-change: transform;
      }
    }
    :deep(.el-progress-bar__innerText) {
      position: relative;
      font-size: 12px;
      transform: scale(0.83);
      font-weight: 700;
      font-family: var(--hud-font-mono);
      color: #03151a !important;
      vertical-align: unset;
    }
  }

  .time-range {
    height: 16px;
    font-size: 10px;
    color: var(--hud-text-low);
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 4px;
    font-family: var(--hud-font-mono);
    letter-spacing: 0.5px;
  }
}
</style>
