<template>
  <div class="transit-information" @click="emit('goSingleTransitDetails')">
    <div class="top-info" v-show="showTopInfo">
      <svg-icon icon-class="transit2" />
      <div class="serial-num" :class="getClass">
        [{{ getSerialNum(serial) }}]
      </div>
      <div class="sat-name" :style="{ color: getColor }">
        {{ transitDetails.satelliteName }}
      </div>
      <div class="station-info">{{ transitDetails.stationInfo }}</div>
    </div>
    <div class="time" :class="getClass" v-html="getTimeDesc"></div>
    <div class="progress">
      <el-progress
        :text-inside="true"
        :stroke-width="8"
        :percentage="getPercentage(transitDetails)"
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

const emit = defineEmits<{
  goSingleTransitDetails: []
}>()

const getTimeDesc = computed(() => {
  const { transitDetails } = props

  if (transitDetails.betweenMinutes < 0) {
    return `超时未过境`
  }
  if (transitDetails.actualEndTime) {
    /* 已过境 */
    return `【已过境】<span class="transit-type">${transitDetails.betweenMinutes}</span>分钟`
  } else if (transitDetails.actualStartTime) {
    return '【正在过境】'
  } else {
    return `【距离过境】<span class="transit-type">${transitDetails.betweenMinutes}</span>分钟`
  }
})

const getClass = computed(() => {
  const { transitDetails } = props
  if (transitDetails.betweenMinutes < 0) {
    return 'overtime-transit'
  }
  if (!transitDetails.actualEndTime && transitDetails.actualStartTime) {
    return 'transiting'
  } else if (!transitDetails.actualEndTime && !transitDetails.actualStartTime) {
    return 'no-transit'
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

/**
 * 获取百分比
 */
const getPercentage = (transitDetails: TransitDetails) => {
  if (transitDetails.betweenMinutes < 0) {
    return 0
  }
  if (transitDetails.actualEndTime) {
    return 100
  } else if (transitDetails.actualStartTime) {
    const actualStartTimeStamp = dayjs(transitDetails.actualStartTime)
    const actualTimeDiff = dayjs().diff(actualStartTimeStamp, 'second')
    const scheduledStartTimeStamp = dayjs(transitDetails.scheduledStartTime)
    const scheduledEndTimeStamp = dayjs(transitDetails.scheduledEndTime)
    const scheduleTimeDiff = scheduledEndTimeStamp.diff(
      scheduledStartTimeStamp,
      'second'
    )
    const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
    if (percentage > 100) {
      return 100
    } else if (percentage > 0) {
      return percentage
    } else {
      return 0
    }
  } else {
    return 0
  }
}
</script>

<style lang="scss" scoped>
.transit-information {
  color: #fff;
  width: calc(100% - 8 * 2px);
  padding: 0 8px;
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
