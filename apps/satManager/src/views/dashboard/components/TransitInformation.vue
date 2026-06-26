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
import dayjs from 'dayjs'

import { computed } from 'vue'

import { useAppStore } from '@/store'

interface Satellite {
  cnName: string
}

interface TransitDetails {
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
    return '#FF8D1A'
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
  color: #fff;
  width: 100%;
  padding: 4px 8px;
  margin-bottom: 16px;
  cursor: pointer;
  scroll-snap-align: start; /* 列表项顶部对齐到滚动容器的顶部 */
  overflow: hidden;
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
  .top-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    height: 30px;
    font-family: 'Open Sans';
    :deep(.svg-icon) {
      width: 25px !important;
      height: 25px !important;
    }
    .serial-num {
      height: 18px;
      padding: 0 1px;
      margin-left: 7px;
      font-size: 14px;
      text-align: center;
      line-height: 18px;
    }
    .serial-num.transiting {
      color: #62e2ce;
    }
    .sat-name {
      flex: 1;
      color: #9c9c9c;
      margin-left: 4px;
      font-size: 14px;
      line-height: 18px;
    }
    .station-info {
      max-width: 150px;
      line-height: 16px;
      font-size: 12px;
      font-weight: 700;
    }
  }
  .time {
    letter-spacing: 1px;
    color: #ffffffb2;
    font-size: 12px;
  }
  .time.transiting {
    color: #f57136;
  }
  .progress {
    :deep(.el-progress-bar__inner) {
      line-height: 8px;
      background: linear-gradient(
        270deg,
        #ffffff 0%,
        rgba(255, 255, 255, 0) 146.61%
      );
    }
    :deep(.el-progress-bar__innerText) {
      position: relative;
      font-size: 12px;
      transform: scale(0.83);
      font-weight: 700;
      font-family: 'Open Sans';
      color: #111 !important;
      vertical-align: unset;
    }
    :deep(.el-progress-bar__outer) {
      background-color: #4c4c4c !important;
    }
  }
  .time-range {
    height: 16px;
    font-size: 12px;
    color: #b8b8b8;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 4px;
    font-family: Microsoft YaHei;
    span {
      transform: scale(0.8);
      &:first-child {
        transform-origin: left center;
      }
      &:last-child {
        transform-origin: right center;
      }
    }
  }
}
</style>
