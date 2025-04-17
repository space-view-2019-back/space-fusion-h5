<template>
  <div
    class="rounded p-3"
    :class="{
      'w-full': appStore.isMobile,
      '!min-w-[720px]': !appStore.isMobile,
    }"
  >
    <!-- 头部Tab -->
    <div class="date-tabs flex gap-1">
      <div
        v-for="(tab, index) in dateTabs"
        :key="index"
        class="flex h-[32px] cursor-pointer items-center justify-center bg-(--fill-dark) py-2 text-center text-(--text-regular) hover:bg-(--primary-color) hover:font-bold hover:text-(--text-white)"
        :class="{
          'bg-(--primary-color) text-(--text-white)':
            selectedTabIndex === index,
          'w-[140px] rounded-2xl': !appStore.isMobile,
          'rounded px-2': appStore.isMobile,
        }"
        @click="selectTab(index)"
      >
        <span>{{ tab.label }}</span>
        <!-- 日期，只显示年月日 -->
        <span
          class="!group-hover:text-(--text-white) ml-1 group-hover:bg-(--primary-color)"
          :class="{
            'bg-(--primary-color) text-(--text-white)':
              selectedTabIndex === index,
          }"
        >
          {{ tab.date.slice(-2) }}
        </span>
      </div>
      <div
        class="flex-1"
        :class="{
          'text-center': !appStore.isMobile,
        }"
      >
        <!-- 禁止选择今天之前的时间 -->
        <DatePicker
          v-model="selectedDate"
          type="date"
          placeholder="选择日期"
          :format="appStore.isMobile ? 'YY-MM-DD' : 'YYYY-MM-DD'"
          value-format="YYYY-MM-DD"
          @change="onDateSelected"
          size="small"
          :clearable="false"
          :class="{
            '!w-full': !appStore.isMobile,
            '!w-[90px]': appStore.isMobile,
          }"
        />
      </div>
    </div>

    <!-- 会议时间 -->
    <div
      class="my-1 flex h-[32px] w-full items-center gap-3 rounded-2xl bg-(--fill-dark) px-3"
      v-if="!appStore.isMobile"
    >
      <span class="text-(--text-regular)">
        <span>会议时间：</span>
        <span>{{ formatSelectedTimeRange2 || '请选择时间' }}</span>
      </span>
      <Tag type="primary" effect="plain">时长：{{ getDuration }}分钟</Tag>
      <Button type="info" size="small" class="ml-auto" @click="resetTime">
        <SvgIcon icon-class="重置" size="14" />
        <span class="ml-1">重置</span>
      </Button>
      <Button
        type="info"
        size="small"
        class="!ml-2"
        :disabled="!formatSelectedTimeRange"
        @click="startMeeting"
      >
        <SvgIcon icon-class="发起" size="14" />
        <span class="ml-1">发起</span>
      </Button>
    </div>

    <!-- 会议时间 -->
    <div
      class="my-1 flex w-full flex-col gap-3 rounded-2xl bg-(--fill-dark) px-3"
      v-if="appStore.isMobile"
    >
      <span class="mt-2 text-(--text-regular)">
        <span>会议时间：</span>
        <span>{{ formatSelectedTimeRange2 || '请选择时间' }}</span>
      </span>
      <div class="flex items-center gap-2">
        <Tag type="primary" effect="plain">时长：{{ getDuration }}分钟</Tag>
        <Button type="info" size="small" class="ml-4" @click="resetTime">
          <SvgIcon icon-class="重置" size="14" />
          <span class="ml-1">重置</span>
        </Button>
        <Button
          type="info"
          size="small"
          :disabled="!formatSelectedTimeRange"
          @click="startMeeting"
        >
          <SvgIcon icon-class="发起" size="14" />
          <span class="ml-1">发起</span>
        </Button>
      </div>
    </div>

    <!-- 时间表格 -->
    <div
      class="rounded-2xl bg-(--fill-dark)"
      :class="{
        '!overflow-x-auto': appStore.isMobile,
      }"
    >
      <!-- 顶部小时标签 -->
      <div class="grid min-w-[720px] grid-cols-16 pt-1">
        <div
          v-for="hour in hours"
          :key="`bottom-${hour}`"
          class="hour-cell text-center text-[12px] text-(--text-regular)"
        >
          {{ hour + 1 }}:00
        </div>
      </div>
      <!-- 时间槽格子 -->
      <div class="time-slots min-w-[720px]">
        <div v-for="row in 4" :key="row" class="grid grid-cols-16">
          <div
            v-for="col in 15"
            :key="col"
            class="relative m-1 h-[26px] cursor-pointer rounded transition-all duration-300 select-none"
            :class="getTimeSlotClass(row, col)"
            @click="onTimeSlotClick(row, col)"
          >
            <div
              v-if="isTimeSlotBeginning(row, col) && isTimeSlotEnding(row, col)"
              class="absolute inset-0 flex items-center justify-center"
            >
              <span
                class="scale-85 text-xs whitespace-nowrap text-(--text-white)"
              >
                {{ appStore.isMobile ? '始/末' : '开始/结束' }}
              </span>
            </div>
            <div
              v-else-if="isTimeSlotBeginning(row, col)"
              class="absolute inset-0 flex items-center justify-center text-(--text-white)"
            >
              <span class="text-xs">开始</span>
            </div>
            <div
              v-else-if="isTimeSlotEnding(row, col)"
              class="absolute inset-0 flex items-center justify-center text-(--text-white)"
            >
              <span class="text-xs">结束</span>
            </div>
            <div
              v-else-if="getStatus(row, col) === 'occupied'"
              class="flex h-full w-full cursor-default flex-col items-center justify-center gap-0.5"
              :class="{
                'opacity-25':
                  hoverCardId && hoverCardId !== getItem(col, row).cardId,
              }"
              style="font-size: var(--text-10)"
              @mouseenter="onMouseEnter(row, col)"
              @mouseleave="onMouseLeave(row, col)"
            >
              <Popover
                :width="320"
                :trigger="appStore.isMobile ? 'click' : 'hover'"
                popper-class="meeting-card-popover"
              >
                <template #reference>
                  <div
                    class="flex h-full w-full flex-col items-center justify-center text-(--text-white)"
                  >
                    <div class="leading-none">
                      {{ getPromoterName(col, row) }}
                    </div>
                    <div class="leading-none">预定</div>
                  </div>
                </template>
                <div>
                  <div class="flex items-center">
                    <SvgIcon
                      icon-class="meeting"
                      size="16"
                      color="var(--icon-primary)"
                    />
                    <!-- 文字内容最大宽度220px,超出显示省略号 -->
                    <span class="ml-3 max-w-[220px] truncate">
                      {{ getItem(col, row)?.subject }}
                    </span>
                    <Button
                      type="info"
                      plain
                      size="small"
                      class="ml-auto"
                      :loading="loading"
                      @click="onDetailClick(col, row)"
                    >
                      <el-icon color="var(--icon-primary)"><Right /></el-icon>
                    </Button>
                  </div>
                  <div class="mt-3 bg-(--bg-page) p-4">
                    <div class="mb-3 flex items-center">
                      <div
                        class="flex items-center gap-2 rounded-lg bg-(--fill-base) px-2 py-1"
                      >
                        <el-icon :size="16" el-icon color="var(--icon-primary)">
                          <Timer />
                        </el-icon>
                        <span class="flex-1">
                          {{ getTimeRange(col, row) }}
                        </span>
                      </div>
                      <div
                        class="ml-2 rounded-lg bg-(--fill-base) px-2 py-1 whitespace-nowrap"
                      >
                        {{ getEndDayName(col, row) }}
                      </div>
                    </div>
                    <div class="flex items-center gap-2">
                      <div
                        class="flex items-center gap-2 rounded-lg bg-(--fill-base) px-2 py-1"
                      >
                        <el-icon :size="16" el-icon color="var(--icon-primary)">
                          <Avatar />
                        </el-icon>
                        <span>{{ getPromoterName(col, row) }}</span>
                      </div>
                      <Tag type="primary">发起人</Tag>
                    </div>
                  </div>
                </div>
              </Popover>
            </div>
            <div
              v-else-if="getStatus(row, col) === 'disabled'"
              class="flex h-full w-full cursor-no-drop items-center justify-center"
            >
              <SvgIcon icon-class="禁止" size="16" />
            </div>
          </div>
        </div>
      </div>

      <!-- 底部小时标签 -->
      <div class="grid min-w-[720px] grid-cols-16 pt-1">
        <div
          v-for="hour in hours"
          :key="`bottom-${hour}`"
          class="hour-cell text-center text-[12px] text-(--text-regular)"
        >
          {{ hour + 2 }}:00
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Avatar, Right, Timer } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElIcon, ElMessage } from 'element-plus'

import { Button, DatePicker, Popover, Tag } from '@monorepo/ui'

import {
  getMeetingDetailApi,
  listAppointDateMeetingApi,
} from '@/api/oa-official-manage/managementMeetings'
import { useAppStore, useMeetingSystemStore } from '@/store'
import eventbus from '@/utils/eventbus'

// 定义 props
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ start: '', end: '' }),
  },
  minTime: {
    type: String,
    default: '08:00',
  },
  maxTime: {
    type: String,
    default: '23:00',
  },
  timeStep: {
    type: Number,
    default: 15,
  },
  roomDetails: {
    type: Object,
    default: () => ({}),
  },
  userMaps: {
    type: Object,
    default: () => {},
  },
  isReselect: {
    type: Boolean,
    default: false,
  },
})

// 定义 emit
const emit = defineEmits([
  'update:modelValue',
  'selection-change',
  'start-change',
  'end-change',
  'startMeeting',
])

const meetingSystemStore = useMeetingSystemStore()
const appStore = useAppStore()
const systemTime = computed(() => {
  return meetingSystemStore.systemTime
})

// 日期选项卡
const dateTabs = [
  { label: '今天', date: dayjs(systemTime.value).format('YYYY-MM-DD') },
  {
    label: '明天',
    date: dayjs(systemTime.value).add(1, 'day').format('YYYY-MM-DD'),
  },
  {
    label: '后天',
    date: dayjs(systemTime.value).add(2, 'day').format('YYYY-MM-DD'),
  },
]

// 当前选择的选项卡
const selectedTabIndex = ref(0)
const selectedDate = ref(dateTabs[0].date)

// 生成小时列表
const hours = Array.from({ length: 15 }, (_, i) => i + 7) // 值从7-11

/**
 * 初始化60个卡片
 */
const timeCardList = ref(
  Array.from({ length: 60 }, (_, i) => {
    return {
      status: 'available',
      date: dayjs(systemTime.value).format('YYYY-MM-DD'),
      midDateTime: dayjs(systemTime.value)
        .hour(8)
        .minute(7)
        .second(0)
        .add(i * 15, 'minute')
        .format('YYYY-MM-DD HH:mm:ss'), // 从8:07开始，每15分钟一个时间点
      hour: parseInt(i / 4) + 8, // 8-22
      minute: ((i % 4) + 1) * 15, // 15-30-45-60
    }
  })
)

/**
 * 获取发起人名称
 */
const getPromoterName = (col, row) => {
  const index = (col - 1) * 4 + row - 1
  return timeCardList.value[index]?.promoterUserId
    ? props.userMaps[timeCardList.value[index].promoterUserId]
    : ''
}

/**
 * 获取时间范围
 * 如果开始日期和结束日期相同，则结束日期只显示小时和分钟，如2025-04-15 18:15 至 18:45 (周二)
 * 否则显示开始日期和结束日期，如2025-04-15 18:15 至 2025-04-16 18:45（周三）
 */
const getTimeRange = (col, row) => {
  const index = (col - 1) * 4 + row - 1

  const startDate = new Date(timeCardList.value[index].startTime)
  const endDate = new Date(timeCardList.value[index].endTime)

  const formatDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  const formatTime = (date) => {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  const sameDay = formatDate(startDate) === formatDate(endDate)
  if (sameDay) {
    return `${formatDate(startDate)} ${formatTime(startDate)} 至 ${formatTime(endDate)}`
  } else {
    return `${formatDate(startDate)} ${formatTime(startDate)} 至 ${formatDate(endDate)} ${formatTime(endDate)}`
  }
}

/**
 * 根据行列，获取星期几
 */
const getEndDayName = (col, row) => {
  const index = (col - 1) * 4 + row - 1
  const endDate = new Date(timeCardList.value[index].endTime)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const endDay = endDate.getDay()
  return `周(${weekdays[endDay]})`
}

/**
 * 点击会议卡片，获取详情
 */
const loading = ref(false)
const onDetailClick = async (col, row) => {
  const index = (col - 1) * 4 + row - 1
  const item = timeCardList.value[index]
  loading.value = true
  try {
    const res = await getMeetingDetailApi(item.cardId)
    if (res.status) {
      let applyUserIds = res.info.bmeetingRoom?.applyUserIds
      if (applyUserIds) {
        applyUserIds = JSON.parse(applyUserIds)
      }
      eventbus.$emit('openConferenceDetails', {
        ...res.info.bmeeting,
        meetingRoomApplyUserIds: applyUserIds || [],
      })
    }
  } finally {
    loading.value = false
  }
}

/**
 * 根据行列，获取卡片
 */
const getItem = (col, row) => {
  const index = (col - 1) * 4 + row - 1
  return timeCardList.value[index]
}

/**
 * 当时间选择器发生变化时
 * 或者meetingVoList变化的时候，
 * 都会导致timeCardList.value发生变化
 */
const updateTimeCardList0 = () => {
  const occupiedMaps = {}
  props.roomDetails?.meetingVoList?.forEach((item) => {
    // 如果日期是当前选择的日期
    if (dayjs(item.startTime).isSame(dayjs(selectedDate.value), 'day')) {
      const minutesDiff = dayjs(item.startTime).diff(
        dayjs(item.startTime).hour(8).minute(0).second(0),
        'minute'
      )
      const endMinutesDiff = dayjs(item.endTime).diff(
        dayjs(item.endTime).hour(8).minute(0).second(0),
        'minute'
      )
      const index = Math.floor(minutesDiff / 15)
      const endIndex = Math.floor(endMinutesDiff / 15)
      for (let i = index; i <= endIndex - 1; i++) {
        occupiedMaps[i] = item
      }
    }
  })

  const currentHour = dayjs(systemTime.value).hour() // 当前小时
  const currentMinute = dayjs(systemTime.value).minute() // 当前分钟
  timeCardList.value = timeCardList.value.map((item, i) => {
    if (
      occupiedMaps[i] &&
      dayjs(occupiedMaps[i].startTime).isSame(dayjs(selectedDate.value), 'day')
    ) {
      return {
        status: 'occupied',
        cardId: occupiedMaps[i].id,
        promoterUserId: occupiedMaps[i].promoterUserId,
        subject: occupiedMaps[i].subject,
        startTime: occupiedMaps[i].startTime,
        endTime: occupiedMaps[i].endTime,
        date: selectedDate.value,
        hour: parseInt(i / 4) + 8,
        minute: ((i % 4) + 1) * 15,
      }
    } else if (
      selectedDate.value === dayjs(systemTime.value).format('YYYY-MM-DD') &&
      (item.hour < currentHour ||
        (item.hour === currentHour && item.minute < currentMinute))
    ) {
      item.status = 'disabled'
      return item
    } else if (
      dayjs(selectedDate.value).isBefore(dayjs(systemTime.value), 'day')
    ) {
      // 选择的日期是今天之前的日期
      item.status = 'disabled'
      return item
    } else {
      item.status = 'available'
      return item
    }
  })
}

/**
 * 【新版】
 * 当时间选择器发生变化时
 * 或者meetingVoList变化的时候，
 * 都会导致timeCardList.value发生变化
 */

const updateTimeCardList = () => {
  const currentHour = dayjs(systemTime.value).hour() // 当前小时
  const currentMinute = dayjs(systemTime.value).minute() // 当前分钟
  timeCardList.value = timeCardList.value.map((item, i) => {
    // 先根据当前选择的时间重置timeCardList的date和midDateTime
    item.date = selectedDate.value
    item.midDateTime = dayjs(selectedDate.value)
      .hour(8)
      .minute(7)
      .second(0)
      .add(i * 15, 'minute')
      .format('YYYY-MM-DD HH:mm:ss')

    // 如果item.midDateTime在会议的开始时间和结束时间之间，则返回true
    const findOccupied = props.roomDetails?.meetingVoList.find((e) => {
      return (
        dayjs(item.midDateTime).isAfter(dayjs(e.startTime)) &&
        dayjs(item.midDateTime).isBefore(dayjs(e.endTime))
      )
    })
    if (findOccupied) {
      // 存在预订人的情况
      return {
        ...item,
        cardId: findOccupied.id,
        promoterUserId: findOccupied.promoterUserId,
        subject: findOccupied.subject,
        startTime: findOccupied.startTime,
        endTime: findOccupied.endTime,
        date: selectedDate.value,
        hour: parseInt(i / 4) + 8,
        minute: ((i % 4) + 1) * 15,
        status: 'occupied',
      }
    } else if (
      selectedDate.value === dayjs(systemTime.value).format('YYYY-MM-DD') &&
      (item.hour < currentHour ||
        (item.hour === currentHour && item.minute < currentMinute))
    ) {
      // 当前时间之前的时间槽
      item.status = 'disabled'
      return item
    } else if (
      dayjs(selectedDate.value).isBefore(dayjs(systemTime.value), 'day')
    ) {
      // 选择的日期是今天之前的日期
      item.status = 'disabled'
      return item
    } else {
      item.status = 'available'
      return item
    }
  })
}

onMounted(() => {
  updateTimeCardList()
})

// 时间选择状态
const selectionState = ref('idle') // 'idle', 'selecting-start', 'selecting-end'
const startSlot = ref(null) // 行-列，1-0 到 4-14 的范围
const endSlot = ref(null) // 行-列，1-0 到 4-14 的范围
const selectedTimeSlots = ref([])

// 选择选项卡
const selectTab = (index) => {
  selectedTabIndex.value = index
  selectedDate.value = dateTabs[index].date
  const endTime = dayjs(currentMeetingRoomTimeRange.value[1]).subtract(
    15,
    'minutes'
  )
  // 获取当前日期（只要年月日，不要时间）
  const currentDate = dayjs(endTime).format('YYYY-MM-DD')
  updateTimeCardList()
  if (
    currentDate === selectedDate.value &&
    props.roomDetails.id === currentMeetingRoomId.value
  ) {
    updateSelectedTimeSlots()
    setTimeRange(
      currentMeetingRoomTimeRange.value[0],
      endTime.format('YYYY-MM-DD HH:mm:ss')
    )
  } else {
    resetSelection()
  }
}

// 日期选择事件
const onDateSelected = async () => {
  selectedTabIndex.value = -1 // 自定义日期不在预设选项卡中
  await listAppointDateMeeting(selectedDate.value, props.roomDetails.id)
  updateTimeCardList()
  resetSelection()
}

const listAppointDateMeeting = async (appointDate, meetingRoomId) => {
  const { status, info } = await listAppointDateMeetingApi(
    appointDate,
    meetingRoomId
  )
  if (status) {
    meetingSystemStore.updateMeetingVoList(info)
  }
}

/**
 * 检查时间槽是否已过期不可选择
 * row: 1-2-3-4
 * hourIndex: 0-1-2-3-4-5-6-7-8-9-10-11-12-13-14
 */
const isTimeSlotDisabled = (row, hourIndex) => {
  const index = hourIndex * 4 + row - 1
  return (
    timeCardList.value[index].status === 'disabled' ||
    timeCardList.value[index].status === 'occupied'
  )
}

// 获取时间槽的样式类
const getTimeSlotClass = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  const status = timeCardList.value[index].status
  const slotKey = `${row}-${col - 1}`
  const isSelected = selectedTimeSlots.value.includes(slotKey)

  return {
    'cursor-not-allowed bg-(--fill-light)': status === 'disabled',
    'bg-(--success-color)': isSelected,
    'bg-(--error-color)': status === 'occupied',
    'bg-(--fill-light)': status === 'available',
    '!m-0.5': appStore.isMobile,
    'opacity-25':
      hoverCardId.value && hoverCardId.value !== getItem(col, row).cardId,
  }
}

// 检查是否是开始时间槽
const isTimeSlotBeginning = (row, col) => {
  return startSlot.value === `${row}-${col - 1}`
}

// 检查是否是结束时间槽
const isTimeSlotEnding = (row, col) => {
  return endSlot.value === `${row}-${col - 1}`
}

// 检查是否是当前时间之前的时间槽
const getStatus = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  return timeCardList.value[index].status
}

// 检查时间范围内是否包含已占用的时间槽
const hasOccupiedSlots = (startRow, startHourIndex, endRow, endHourIndex) => {
  // 确保开始时间在结束时间之前
  let minHourIndex = Math.min(startHourIndex, endHourIndex)
  let maxHourIndex = Math.max(startHourIndex, endHourIndex)
  let minRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? startRow
        : Math.min(startRow, endRow)
      : endRow
  let maxRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? endRow
        : Math.max(startRow, endRow)
      : startRow

  for (let h = minHourIndex; h <= maxHourIndex; h++) {
    for (let r = 1; r <= 4; r++) {
      // 对于开始小时，只检查开始行及之后的行
      if (h === minHourIndex && r < minRow) continue
      // 对于结束小时，只检查结束行及之前的行
      if (h === maxHourIndex && r > maxRow) continue

      const index = h * 4 + r - 1
      if (timeCardList.value[index]?.status === 'occupied') {
        return true
      }
    }
  }
  return false
}

/**
 * 点击时间槽
 * row:1-2-3-4
 * col:1-15
 */
const onTimeSlotClick = (row, col) => {
  updateTimeCardList()

  // 如果点击的时间槽已禁用，则不做任何操作
  if (isTimeSlotDisabled(row, col - 1)) {
    return
  }
  const slotKey = `${row}-${col - 1}`

  // 如果没有选择开始时间，则设置开始时间
  if (selectionState.value === 'idle' || !startSlot.value) {
    startSlot.value = slotKey
    endSlot.value = null
    selectedTimeSlots.value = [slotKey]
    selectionState.value = 'selecting-start'

    // 触发开始时间变更事件
    // const startTime = getTimeFromSlot(slotKey)
    // emit('start-change', `${selectedDate.value} ${startTime}`)
  }
  // 已有开始时间，现在设置结束时间
  else if (selectionState.value === 'selecting-start') {
    const startRow = parseInt(startSlot.value.split('-')[0])
    const startHourIndex = parseInt(startSlot.value.split('-')[1])
    const endRow = row
    const endHourIndex = col - 1

    // 如果点击时间早于开始时间，则将当前点击作为开始时间，原开始时间作为结束时间
    if (
      endHourIndex < startHourIndex ||
      (endHourIndex === startHourIndex && endRow < startRow)
    ) {
      // 交换开始和结束时间
      endSlot.value = startSlot.value
      startSlot.value = slotKey
    } else {
      // 正常设置结束时间
      endSlot.value = slotKey
    }

    // 检查选择的时间范围内是否包含已占用的时间槽
    if (hasOccupiedSlots(startRow, startHourIndex, endRow, endHourIndex)) {
      // 如果包含已占用的时间槽，清除结束时间，让用户重新选择
      endSlot.value = null
      selectedTimeSlots.value = [startSlot.value]
      selectionState.value = 'selecting-start'
      emit('update:modelValue', {
        start: `${selectedDate.value} ${getTimeFromSlot(startSlot.value)}`,
        end: '',
      })
      return
    }

    selectionState.value = 'selecting-end'

    // 计算所有选中的时间槽
    updateSelectedTimeSlots()

    // 更新绑定值并触发事件
    updateModelValue()
  }
  // 已有开始和结束时间
  else if (selectionState.value === 'selecting-end') {
    // 如果点击时间早于开始时间，则将当前点击作为开始时间，原开始时间作为结束时间
    // 点击的是2行13列，则slotKey = '2-12'
    // startSlot.value = '3-12'
    // endSlot.value = '4-12'
    console.log(startSlot.value, endSlot.value, slotKey)
    const startRow = parseInt(startSlot.value.split('-')[0]) // 3
    const startHourIndex = parseInt(startSlot.value.split('-')[1]) // 12
    const currentEndRow = parseInt(endSlot.value.split('-')[0]) // 4
    const currentEndHourIndex = parseInt(endSlot.value.split('-')[1]) // 12
    const newEndRow = row // 2
    const newEndHourIndex = col - 1 // 12

    // 检查新点击的时间是否在已选择的时间范围内
    const isInSelectedRange =
      (newEndHourIndex > startHourIndex &&
        newEndHourIndex < currentEndHourIndex) ||
      (newEndHourIndex === startHourIndex &&
        newEndRow > startRow &&
        newEndRow < currentEndRow)

    if (isInSelectedRange) {
      // 如果点击时间在已选择范围内，检查是否包含已占用的时间槽
      if (
        hasOccupiedSlots(startRow, startHourIndex, newEndRow, newEndHourIndex)
      ) {
        // 如果包含已占用的时间槽，清除结束时间，让用户重新选择
        endSlot.value = null
        selectedTimeSlots.value = [startSlot.value]
        selectionState.value = 'selecting-start'
        emit('update:modelValue', {
          start: `${selectedDate.value} ${getTimeFromSlot(startSlot.value)}`,
          end: '',
        })
        return
      }

      // 如果点击时间在已选择范围内，只更新结束时间
      endSlot.value = slotKey
      updateSelectedTimeSlots()
      updateModelValue()
    } else {
      // 如果点击时间不在已选择范围内，重新开始选择
      startSlot.value = slotKey
      endSlot.value = null
      selectedTimeSlots.value = [slotKey]
      selectionState.value = 'selecting-start'

      // 触发开始时间变更事件
      const startTime = getTimeFromSlot(slotKey)
      emit('start-change', `${selectedDate.value} ${startTime}`)
      // 清空结束时间
      emit('update:modelValue', {
        start: `${selectedDate.value} ${startTime}`,
        end: '',
      })
    }
  }
}

// 更新所有选中的时间槽
const updateSelectedTimeSlots = () => {
  if (!startSlot.value || !endSlot.value) return

  const startRow = parseInt(startSlot.value.split('-')[0])
  const startHourIndex = parseInt(startSlot.value.split('-')[1])
  const endRow = parseInt(endSlot.value.split('-')[0])
  const endHourIndex = parseInt(endSlot.value.split('-')[1])

  // 确保开始时间在结束时间之前
  let minHourIndex = Math.min(startHourIndex, endHourIndex)
  let maxHourIndex = Math.max(startHourIndex, endHourIndex)
  let minRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? startRow
        : Math.min(startRow, endRow)
      : endRow
  let maxRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? endRow
        : Math.max(startRow, endRow)
      : startRow

  selectedTimeSlots.value = []
  for (let h = minHourIndex; h <= maxHourIndex; h++) {
    for (let r = 1; r <= 4; r++) {
      // 对于开始小时，只选择开始行及之后的行
      if (h === minHourIndex && r < minRow) continue
      // 对于结束小时，只选择结束行及之前的行
      if (h === maxHourIndex && r > maxRow) continue
      // 如果槽被禁用，则不选择
      if (isTimeSlotDisabled(r, h)) continue

      selectedTimeSlots.value.push(`${r}-${h}`)
    }
  }
}

// 从时间槽获取时间字符串 (格式：HH:mm)
const getTimeFromSlot = (slotKey) => {
  const [row, hourIndex] = slotKey.split('-').map(Number)
  const hour = hours[hourIndex]
  const minute = (row - 1) * 15

  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

// 更新模型值
const updateModelValue = () => {
  if (!startSlot.value || !endSlot.value) return

  const startTime = getTimeFromSlot(startSlot.value)
  const endTime = getTimeFromSlot(endSlot.value)

  const startDateTime = `${selectedDate.value} ${startTime}`
  const endDateTime = `${selectedDate.value} ${endTime}`

  // 更新v-model
  emit('update:modelValue', { start: startDateTime, end: endDateTime })

  // 触发事件
  emit('selection-change', formatSelectedTimeRange.value)
  emit('start-change', startDateTime)
  emit('end-change', endDateTime)
}

// 检查时间范围内是否所有卡片都是可用的
const checkTimeRangeAvailability = (startDate, endDate) => {
  const startHour = startDate.hour()
  const startMinute = startDate.minute()
  const endHour = endDate.hour()
  const endMinute = endDate.minute()

  // 计算开始和结束时间槽
  const startHourIndex = startHour - 8
  const startRow = Math.floor(startMinute / 15) + 1
  const endHourIndex = endHour - 8
  const endRow = Math.floor(endMinute / 15) + 1

  // 确保开始时间在结束时间之前
  let minHourIndex = Math.min(startHourIndex, endHourIndex)
  let maxHourIndex = Math.max(startHourIndex, endHourIndex)
  let minRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? startRow
        : Math.min(startRow, endRow)
      : endRow
  let maxRow =
    startHourIndex <= endHourIndex
      ? startHourIndex < endHourIndex
        ? endRow
        : Math.max(startRow, endRow)
      : startRow

  // 检查每个时间槽的状态
  for (let h = minHourIndex; h <= maxHourIndex; h++) {
    for (let r = 1; r <= 4; r++) {
      // 对于开始小时，只检查开始行及之后的行
      if (h === minHourIndex && r < minRow) continue
      // 对于结束小时，只检查结束行及之前的行
      if (h === maxHourIndex && r > maxRow) continue

      const index = h * 4 + r - 1
      if (timeCardList.value[index]?.status !== 'available') {
        return false
      }
    }
  }
  return true
}

// 设置时间范围 (用于回显)
const setTimeRange = (start, end) => {
  if (!start || !end) return

  try {
    // 解析开始和结束时间
    const startDate = dayjs(start)
    const endDate = dayjs(end)

    // 确保日期相同
    if (!startDate.isSame(endDate, 'day')) {
      ElMessage.error('开始和结束时间必须在同一天')
      return
    }

    // 确保开始日期必须是今天或者今天之后
    if (startDate.isBefore(dayjs(systemTime.value), 'day')) {
      ElMessage.error('时间必须在今天或者今天之后')
      return
    }

    // 检查时间范围内是否所有卡片都是可用的
    if (!checkTimeRangeAvailability(startDate, endDate)) {
      ElMessage.error('所选时间范围内存在不可用的时间段，请重新选择')
      resetSelection()
      return
    }

    // 设置日期
    const dateStr = startDate.format('YYYY-MM-DD')
    selectedDate.value = dateStr

    // 根据日期更新选项卡
    const today = dayjs(systemTime.value).format('YYYY-MM-DD')
    const tomorrow = dayjs(systemTime.value).add(1, 'day').format('YYYY-MM-DD')
    const dayAfterTomorrow = dayjs(systemTime.value)
      .add(2, 'day')
      .format('YYYY-MM-DD')

    if (dateStr === today) {
      selectedTabIndex.value = 0
    } else if (dateStr === tomorrow) {
      selectedTabIndex.value = 1
    } else if (dateStr === dayAfterTomorrow) {
      selectedTabIndex.value = 2
    } else {
      selectedTabIndex.value = -1 // 自定义日期
    }

    // 计算开始时间槽
    const startHour = startDate.hour()
    const startMinute = startDate.minute()
    const startHourIndex = startHour - 8 // 8点对应索引0
    const startRow = Math.floor(startMinute / 15) + 1 // 将分钟转换为行号

    // 计算结束时间槽
    const endHour = endDate.hour()
    const endMinute = endDate.minute()
    const endHourIndex = endHour - 8
    const endRow = Math.floor(endMinute / 15) + 1

    // 设置开始和结束时间槽
    startSlot.value = `${startRow}-${startHourIndex}`
    endSlot.value = `${endRow}-${endHourIndex}`
    selectionState.value = 'selecting-end'

    // 更新选中的所有时间槽
    updateSelectedTimeSlots()
  } catch (error) {
    console.error('设置时间范围出错:', error)
  }
}

// 监听 meetingVoList 变化，实现回显
watch(
  () => props.roomDetails.meetingVoList,
  () => {
    updateTimeCardList()
    resetSelection()
  },
  { deep: true }
)

const currentMeetingRoomId = computed(() => {
  return meetingSystemStore.currentMeetingRoomId
})

const currentMeetingRoomTimeRange = computed(() => {
  return meetingSystemStore.currentMeetingRoomTimeRange
})

// watch(
//   [() => currentMeetingRoomId.value, () => currentMeetingRoomTimeRange.value],
//   (newValue) => {
//     if (props.roomDetails.id === newValue[0] && newValue[1].length === 2) {
//       debugger
//       // newValue[1] 减去15分钟
//       const endTime = dayjs(newValue[1][1]).subtract(15, 'minutes')
//       setTimeRange(newValue[1][0], endTime.format('YYYY-MM-DD HH:mm:ss'))
//     }
//   },
//   { deep: true, immediate: true }
// )

onMounted(() => {
  eventbus.$on('setTimeRange', () => {
    if (
      props.roomDetails.id === currentMeetingRoomId.value &&
      currentMeetingRoomTimeRange.value.length === 2
    ) {
      const endTime = dayjs(currentMeetingRoomTimeRange.value[1]).subtract(
        15,
        'minutes'
      )
      // 获取当前日期（只要年月日，不要时间）
      const currentDate = dayjs(endTime).format('YYYY-MM-DD')
      selectedDate.value = currentDate
      updateTimeCardList()
      updateSelectedTimeSlots()
      setTimeRange(
        currentMeetingRoomTimeRange.value[0],
        endTime.format('YYYY-MM-DD HH:mm:ss')
      )
    } else {
      resetSelection()
    }
  })
  eventbus.$on('resetBlockPicker', () => {
    updateTimeCardList()
    resetSelection()
  })
})
onBeforeUnmount(() => {
  eventbus.$off('setTimeRange')
  eventbus.$off('resetBlockPicker')
})

// 重置选择
const resetSelection = () => {
  selectionState.value = 'idle'
  startSlot.value = null
  endSlot.value = null
  selectedTimeSlots.value = []

  // 清空v-model
  emit('update:modelValue', { start: '', end: '' })
}

const formatSelectedTimeRange = computed(() => {
  if (!startSlot.value || !endSlot.value) return ''

  const startRow = parseInt(startSlot.value.split('-')[0])
  const startHourIndex = parseInt(startSlot.value.split('-')[1])
  const startHour = hours[startHourIndex] + 1
  const startMinute = (startRow - 1) * 15

  const endRow = parseInt(endSlot.value.split('-')[0])
  const endHourIndex = parseInt(endSlot.value.split('-')[1])
  let endHour = hours[endHourIndex] + 1
  let endMinute = endRow * 15
  if (endMinute === 60) {
    endHour += 1
    endMinute = 0
  }

  const formattedStart = `${selectedDate.value} ${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`
  const formattedEnd = `${selectedDate.value} ${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`

  // 格式化为YYYY-MM-DD HH:mm:ss
  return `${dayjs(formattedStart).format('YYYY-MM-DD HH:mm:ss')} - ${dayjs(formattedEnd).format('YYYY-MM-DD HH:mm:ss')}`
})

const formatSelectedTimeRange2 = computed(() => {
  if (formatSelectedTimeRange.value) {
    const [startTime, endTime] = formatSelectedTimeRange.value.split(' - ')
    const startDate = new Date(startTime)
    const endDate = new Date(endTime)

    const formatDate = (date) => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }

    const formatTime = (date) => {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }

    const sameDay = formatDate(startDate) === formatDate(endDate)

    // 判断结束时间是星期几
    const endDay = endDate.getDay()
    const weekdays = ['日', '一', '二', '三', '四', '五', '六']
    const endDayName = weekdays[endDay]

    if (sameDay) {
      return `${formatDate(startDate)} ${formatTime(startDate)} 至 ${formatTime(endDate)} (周${endDayName})`
    } else {
      return `${formatDate(startDate)} ${formatTime(startDate)} 至 ${formatDate(endDate)} ${formatTime(endDate)} (周${endDayName})`
    }
  }
  return ''
})

const getDuration = computed(() => {
  if (!startSlot.value || !endSlot.value) return 0

  const startRow = parseInt(startSlot.value.split('-')[0])
  const startHourIndex = parseInt(startSlot.value.split('-')[1])
  const endRow = parseInt(endSlot.value.split('-')[0])
  const endHourIndex = parseInt(endSlot.value.split('-')[1])

  const startHour = hours[startHourIndex] + 1
  const startMinute = (startRow - 1) * 15

  let endHour = hours[endHourIndex] + 1
  let endMinute = endRow * 15

  if (endMinute === 60) {
    endHour += 1
    endMinute = 0
  }

  return (endHour - startHour) * 60 + (endMinute - startMinute)
})

const resetTime = () => {
  resetSelection()
  emit('update:modelValue', { start: '', end: '' })
}

const startMeeting = () => {
  if (!formatSelectedTimeRange.value) {
    ElMessage.error('请选择会议时间')
    return
  }
  meetingSystemStore.setCurrentMeetingRoomId(props.roomDetails.id)
  meetingSystemStore.setCurrentMeetingRoomTimeRange(
    formatSelectedTimeRange.value.split(' - ')
  )

  if (props.isReselect) {
    // 如果是重选, 则关闭会议室列表
    eventbus.$emit('reselectConferenceRoom', {
      timeRange: formatSelectedTimeRange.value,
      roomDetails: props.roomDetails,
      isNotice: true,
    })
    eventbus.$emit('openConferenceRoomItemList', false)
    eventbus.$emit('closeConferenceRoomItemList')
  } else {
    eventbus.$emit('showInitiateConference')
    nextTick(() => {
      eventbus.$emit('reselectConferenceRoom', {
        timeRange: formatSelectedTimeRange.value,
        roomDetails: props.roomDetails,
        isNotice: false,
      })
    })
  }
}

const hoverCardId = ref(null)
const onMouseEnter = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  const cardId = timeCardList.value[index].cardId
  hoverCardId.value = cardId
}

const onMouseLeave = () => {
  hoverCardId.value = null
}

// 提供给父组件的方法和属性
defineExpose({
  getSelectedTimeRange: () => formatSelectedTimeRange.value,
  resetSelection,
  setTimeRange,
})
</script>

<style lang="scss" scoped>
.grid-cols-16 {
  display: grid;
  grid-template-columns: repeat(15, minmax(0, 1fr));
}

.time-slot:hover:not(.cursor-not-allowed) {
  background-color: var(--success-color);
}

:deep(.el-date-editor--date) {
  border-radius: 12px;
  background-color: var(--fill-dark);
  .el-input__prefix,
  .el-input__suffix {
    display: none;
  }
  .el-input__wrapper {
    box-shadow: none;
    .el-input__inner {
      text-align: center;
    }
  }
}
</style>
<style>
.meeting-card-popover {
  /* pointer-events: none !important; */
  background-color: var(--fill-dark) !important;
}
</style>
