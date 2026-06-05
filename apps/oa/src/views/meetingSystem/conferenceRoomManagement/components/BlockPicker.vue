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
          'bg-(--primary-color) text-(--text-white)': selectedDate === tab.date,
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
              selectedDate === tab.date,
          }"
        >
          {{ tab.date.slice(-2) }}
        </span>
      </div>
      <div
        class="flex flex-1 items-center"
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
      <Tag type="primary" effect="plain">时长：{{ getDuration }}</Tag>
      <Button size="small" class="ml-auto" @click="resetSelection">
        <SvgIcon icon-class="重置" size="14" />
        <span class="ml-1">重置</span>
      </Button>
      <Button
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
      class="my-1 flex w-full flex-col gap-2 rounded-2xl bg-(--fill-dark) px-3 py-2"
      v-if="appStore.isMobile"
    >
      <div class="flex items-center justify-between text-(--text-regular)">
        <div>
          <span>会议时间：</span>
          <span>{{ formatSelectedTimeRange2 || '请选择时间' }}</span>
        </div>
        <Tag type="primary" effect="plain" class="h-[18px]! p-[2px]!">
          时长：{{ getDuration }}
        </Tag>
      </div>
      <div class="flex items-center justify-start">
        <Button size="small" @click="resetSelection">
          <SvgIcon icon-class="重置" size="14" />
          <span class="ml-1">重置</span>
        </Button>
        <Button
          size="small"
          :disabled="!formatSelectedTimeRange"
          :loading="startMeetingLoading"
          @click="startMeeting"
        >
          <SvgIcon icon-class="发起" size="14" />
          <span class="ml-1">发起</span>
        </Button>
      </div>
    </div>

    <!-- 时间表格 -->
    <div
      class="relative rounded-2xl bg-(--fill-dark)"
      :class="{
        '!overflow-x-auto': appStore.isMobile,
      }"
    >
      <div
        v-if="showFullDayLockOverlay"
        class="time-slots-lock-modal bg-(--fill-base)"
      >
        <div>会议室已被锁定</div>
        <div class="flex items-center">
          <span>请联系</span>
          <span
            v-for="(item, index) in props.roomDetails.applyUserIds || []"
            :key="item"
            class="mx-1"
          >
            <span class="text-(--primary-color)">
              {{ userMaps[item] }}
            </span>
            <span
              v-if="index !== (props.roomDetails.applyUserIds || []).length - 1"
            >
              、
            </span>
          </span>
          <span>解锁</span>
        </div>
      </div>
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
                    <div class="leading-none">
                      <span v-if="isEditable(col, row)">(可编辑)</span>
                      <span v-else>预定</span>
                    </div>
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
                      v-if="!isReselect"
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
                          {{ getTimeRangeByIndex(col, row) }}
                        </span>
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
    <!-- 会议室被占情况 -->
    <Dialog
      :width="appStore.isMobile ? '100%' : '800px'"
      destroy-on-close
      append-to-body
      :fullscreen="appStore.isMobile"
      v-model:visible="dialogVisible"
      @close="handleClose"
      title="时间段内会议被占用情况"
    >
      <vxe-table
        v-if="!appStore.isMobile"
        :data="occupiedList"
        max-height="400"
        align="center"
      >
        <vxe-column field="startTime" title="开始时间" />
        <vxe-column field="endTime" title="结束时间" />
        <vxe-column field="subject" title="会议主题" />
        <vxe-column field="promoterUserId" title="发起人">
          <template #default="{ row }">
            {{ userMaps[row.promoterUserId] }}
          </template>
        </vxe-column>
      </vxe-table>
      <div
        v-else
        class="flex h-[calc(100vh-100px)] flex-col gap-2 overflow-y-auto"
      >
        <div
          class="flex flex-col gap-2 rounded-lg border border-(--border-dark) p-2 text-(--text-primary)"
          v-for="(item, index) in occupiedList"
          :key="index"
        >
          <div class="font-bold">
            {{ occupiedList[0].subject }}
          </div>
          <div class="flex items-center">
            <span>会议时间：</span>
            <span>{{ getTimeRange(item.startTime, item.endTime, true) }}</span>
          </div>

          <div class="flex items-center">
            <span>发起人：</span>
            <span>{{ userMaps[occupiedList[0].promoterUserId] }}</span>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { Avatar, Right, Timer } from '@element-plus/icons-vue'
import {
  getMeetingDetailApi,
  listAppointDateMeetingApi,
  queryMeetingRoomUseApi,
} from '@oa/api/space-cloud-office-platform/managementMeetings'
import { useAppStore, useMeetingSystemStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import dayjs from 'dayjs'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElIcon, ElMessage } from 'element-plus'

import { Button, DatePicker, Dialog, Popover, Tag } from '@monorepo/ui'

import { isDateFullyLockedByPeriod, useLockPeriod } from '../hooks/lockPeriod'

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
const userStore = useUserStore()

const { queryLockPeriodsForDate, lockPeriodList } = useLockPeriod()

/** 当前格子展示日期对应的锁定记录（与全局循环同步独立） */
const viewerLockPeriodList = ref([])
const viewerLockPeriodLoading = ref(false)

/** 格子渲染用：仅以当前 selectedDate 查询结果为准 */
const roomViewerLockPeriodList = computed(() => {
  const roomId = props.roomDetails?.id
  if (!roomId) return []
  return viewerLockPeriodList.value.filter(
    (e) => String(e.meetingRoomId) === String(roomId)
  )
})

/** 是否为会议室审批人（可锁定/解除时间段） */
const hasLockBtnAuth = computed(() => {
  const applyUserIds = props.roomDetails?.applyUserIds || []
  return applyUserIds.includes(userStore.userInfo?.userId)
})

/** 当前日期是否被全天锁定（含跨天锁定区间内的单日） */
const fullDayLockPeriod = computed(() =>
  roomViewerLockPeriodList.value.find((e) =>
    isDateFullyLockedByPeriod(
      e.lockStartTime,
      e.lockEndTime,
      selectedDate.value,
      props.minTime,
      props.maxTime
    )
  )
)

/** 非审批人遇到全天锁定时展示蒙层 */
const showFullDayLockOverlay = computed(
  () => !!fullDayLockPeriod.value && !hasLockBtnAuth.value
)

/** 时间格 [slotStart, slotEnd) 与锁定区间是否有交集 */
const getSlotRangeByIndex = (index) => {
  const slotStart = dayjs(selectedDate.value)
    .hour(8)
    .minute(0)
    .second(0)
    .add(index * 15, 'minute')
  return { slotStart, slotEnd: slotStart.add(15, 'minute') }
}

/**
 * 当前会议室在指定时间格是否处于锁定状态
 * lockStart <= slotEnd && lockEnd >= slotStart
 */
const findLockPeriodForSlot = (index) => {
  const { slotStart, slotEnd } = getSlotRangeByIndex(index)
  return roomViewerLockPeriodList.value.find((e) => {
    const lockStart = dayjs(e.lockStartTime)
    const lockEnd = dayjs(e.lockEndTime)
    return lockStart.isBefore(slotEnd) && lockEnd.isAfter(slotStart)
  })
}

/** 非审批人对该时间格是否因锁定而不可选 */
const isSlotLockedForUser = (index) => {
  return !!findLockPeriodForSlot(index) && !hasLockBtnAuth.value
}

const systemTime = computed(() => {
  return meetingSystemStore.systemTime
})

// 日期选项卡
const dateTabs = computed(() => [
  { label: '今天', date: dayjs(systemTime.value).format('YYYY-MM-DD') },
  {
    label: '明天',
    date: dayjs(systemTime.value).add(1, 'day').format('YYYY-MM-DD'),
  },
  {
    label: '后天',
    date: dayjs(systemTime.value).add(2, 'day').format('YYYY-MM-DD'),
  },
])

// 当前选择的选项卡
const selectedDate = ref(dateTabs.value[0].date)

/** 拉取当前 selectedDate 对应的锁定记录，供格子展示 */
const refreshViewerLockPeriods = async () => {
  const roomId = props.roomDetails?.id
  if (!roomId || !selectedDate.value) {
    viewerLockPeriodList.value = []
    return
  }
  try {
    viewerLockPeriodLoading.value = true
    viewerLockPeriodList.value = await queryLockPeriodsForDate(
      selectedDate.value,
      [roomId]
    )
  } finally {
    viewerLockPeriodLoading.value = false
  }
}

// 生成小时列表
const hours = Array.from({ length: 15 }, (_, i) => i + 7) // 值从7-11

/**
 * 初始化60个卡片
 */
const initTimeCardList = () => {
  return Array.from({ length: 60 }, (_, i) => {
    return {
      status: 'available',
      date: dayjs(systemTime.value).format('YYYY-MM-DD'),
      midDateTime: dayjs(systemTime.value)
        .hour(8)
        .minute(7)
        .second(0)
        .add(i * 15 - 8, 'minute')
        .format('YYYY-MM-DD HH:mm:ss'), // 从8:07开始，每15分钟一个时间点
      hour: parseInt(i / 4) + 8, // 8-22
      minute: ((i % 4) + 1) * 15, // 15-30-45-60
    }
  })
}
const timeCardList = ref(initTimeCardList())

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
 * 根据行列，获取卡片是否可编辑
 */
const isEditable = (col, row) => {
  const index = (col - 1) * 4 + row - 1
  const item = timeCardList.value[index]
  const cardEndTime = dayjs(item.date)
    .hour(8)
    .minute(0)
    .second(0)
    .add((index + 1) * 15, 'minute')

  return (
    meetingSystemStore.isEditMeetingId &&
    item.cardId === meetingSystemStore.isEditMeetingId &&
    cardEndTime.isAfter(dayjs(systemTime.value)) &&
    item.cardId
  )
}

/**
 * 监听系统时间，如果时间在凌晨01:00-01:01之间，且selectedDate不是当前日期，
 * 则更新selectedDate、resetSelection、updateTimeCardList
 */
watch(
  () => systemTime.value,
  (newValue) => {
    if (
      dayjs(newValue).hour() === 1 &&
      dayjs(newValue).minute() >= 0 &&
      dayjs(newValue).minute() <= 1 &&
      selectedDate.value !== dayjs(newValue).format('YYYY-MM-DD')
    ) {
      selectedDate.value = dayjs(newValue).format('YYYY-MM-DD')
      updateTimeCardList()
      resetSelection()
    }
  }
)

/**
 * 根据索引获取时间范围
 */
const getTimeRangeByIndex = (col, row) => {
  const index = (col - 1) * 4 + row - 1
  const startTime = timeCardList.value[index].startTime
  const endTime = timeCardList.value[index].endTime
  return getTimeRange(startTime, endTime, true)
}

/**
 * 根据开始时间和结束时间，获取时间范围
 * startTime 格式为YYYY-MM-DD HH:mm:ss
 * endTime 格式为YYYY-MM-DD HH:mm:ss
 */
const getTimeRange = (startTime, endTime, withDayName = false) => {
  if (!startTime || !endTime) return ''
  if (withDayName) {
    if (dayjs(startTime).isSame(endTime, 'day')) {
      return `${dayjs(startTime).format('YYYY-MM-DD HH:mm')} 至 ${dayjs(endTime).format('HH:mm')} ${getDayName(startTime)}`
    } else {
      return `${dayjs(startTime).format('YYYY-MM-DD HH:mm')} ${getDayName(startTime)} 至 ${dayjs(endTime).format('YYYY-MM-DD HH:mm')} ${getDayName(endTime)}`
    }
  } else {
    if (dayjs(startTime).isSame(endTime, 'day')) {
      return `${dayjs(startTime).format('YYYY-MM-DD HH:mm')} 至 ${dayjs(endTime).format('HH:mm')}`
    } else {
      return `${dayjs(startTime).format('YYYY-MM-DD HH:mm')} 至 ${dayjs(endTime).format('YYYY-MM-DD HH:mm')}`
    }
  }
}

/**
 * 根据时间，获取星期几
 */
const getDayName = (time) => {
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const day = new Date(time).getDay()
  return `周(${weekdays[day]})`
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
 * 【新版】
 * 当时间选择器发生变化时
 * 或者meetingVoList变化的时候，
 * 都会导致timeCardList.value发生变化
 */

const updateTimeCardList = (showConflictMessage = false) => {
  const currentHour = dayjs(systemTime.value).hour() // 当前小时
  const currentMinute = dayjs(systemTime.value).minute() // 当前分钟
  let hasOccupied = false

  timeCardList.value = initTimeCardList().map((item, i) => {
    item.date = selectedDate.value
    item.midDateTime = dayjs(selectedDate.value)
      .hour(8)
      .minute(7)
      .second(0)
      .add(i * 15, 'minute')
      .format('YYYY-MM-DD HH:mm:ss')

    // 如果item.midDateTime在会议的开始时间和结束时间之间，则返回true
    const findOccupied = isOccupied(item.midDateTime)
    if (findOccupied) {
      if (findOccupied.id === meetingSystemStore.isEditMeetingId) {
        // 编辑状态下，可以编辑自己占用的会议
        hasOccupied = false
      } else if (isInSelectedRange(item.midDateTime)) {
        // 如果当前时间在开始时间和结束时间之间
        hasOccupied = true
      }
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
      // 当天的时间点之前的时间，禁止选择
      item.status = 'disabled'
      // 如果当前时间在开始时间和结束时间之间
      if (isInSelectedRange(item.midDateTime)) {
        hasOccupied = true
      }
      return item
    } else if (
      dayjs(selectedDate.value).isBefore(dayjs(systemTime.value), 'day')
    ) {
      // 选择的日期是今天之前的日期
      item.status = 'disabled'
      // 如果当前时间在开始时间和结束时间之间
      if (isInSelectedRange(item.midDateTime)) {
        hasOccupied = true
      }
      return item
    } else {
      if (findLockPeriodForSlot(i)) {
        if (isInSelectedRange(item.midDateTime) && !hasLockBtnAuth.value) {
          hasOccupied = true
        }
        // 锁定时段不在格子上展示；非审批人按禁用处理，审批人可正常选时段
        if (!hasLockBtnAuth.value) {
          return { ...item, status: 'disabled' }
        }
        item.status = 'available'
        return item
      }
      item.status = 'available'
      return item
    }
  })
  if (hasOccupied && showConflictMessage) {
    const hasLocked =
      !hasLockBtnAuth.value &&
      startTime.value &&
      endTime.value &&
      timeCardList.value.some(
        (item, idx) =>
          findLockPeriodForSlot(idx) &&
          dayjs(item.midDateTime).isAfter(dayjs(startTime.value)) &&
          dayjs(item.midDateTime).isBefore(dayjs(endTime.value))
      )
    ElMessage.error(
      hasLocked
        ? '当前时间范围内存在已锁定时段，请重新选择时间或查看锁定记录'
        : '当前时间范围内存在被占用的会议，请重新选择时间'
    )
  }
  return hasOccupied
}

/**
 * 根据时间卡片的midDateTime，判断是否存在被占据的情况
 * 如果存在，则返回true，否则返回false
 */
const isOccupied = (midDateTime) => {
  return props.roomDetails?.meetingVoList.find((e) => {
    return (
      dayjs(midDateTime).isAfter(dayjs(e.startTime)) &&
      dayjs(midDateTime).isBefore(dayjs(e.endTime))
    )
  })
}

/**
 * 检查timeCardList.value中是否存在被占据的情况
 */
const checkOccupied = (startTime, endTime) => {
  const startTimeIndex = getTimeIndex(startTime)
  const endTimeIndex = getTimeIndex(endTime)
  for (let i = startTimeIndex; i < endTimeIndex; i++) {
    if (
      meetingSystemStore.isEditMeetingId &&
      timeCardList.value[i].cardId === meetingSystemStore.isEditMeetingId
    ) {
      // 编辑状态下，可以编辑自己占用的会议
      continue
    } else if (
      timeCardList.value[i].status === 'occupied' ||
      isSlotLockedForUser(i)
    ) {
      return true
    }
  }
  return false
}

// 时间所在卡片的索引，用来记录时间点
const startIndex = ref(null) // 开始时间所在的索引
const endIndex = ref(null) // 结束时间所在的索引
// 开始时间和结束时间的日期，格式为YYYY-MM-DD
const startDate = ref(null)
const endDate = ref(null)
// 开始时间和结束时间,格式为YYYY-MM-DD HH:mm:ss
const startTime = computed(() => {
  if (startIndex.value === null) return ''
  return dayjs(startDate.value)
    .hour(8)
    .minute(0)
    .add(startIndex.value * 15, 'minute')
    .format('YYYY-MM-DD HH:mm:ss')
})
const endTime = computed(() => {
  if (endIndex.value === null) return null
  return dayjs(endDate.value)
    .hour(8)
    .minute(0)
    .add((endIndex.value + 1) * 15, 'minute')
    .format('YYYY-MM-DD HH:mm:ss')
})

watch(
  [viewerLockPeriodList, () => props.roomDetails?.id, selectedDate],
  () => {
    updateTimeCardList()
  },
  { deep: true }
)

watch([selectedDate, () => props.roomDetails?.id], () => {
  refreshViewerLockPeriods()
})

watch(lockPeriodList, () => {
  refreshViewerLockPeriods()
})

// 选择选项卡
const selectTab = (index) => {
  selectedDate.value = dateTabs.value[index].date
  // 获取当前日期（只要年月日，不要时间）
  const currentDate = dayjs(endTime.value).format('YYYY-MM-DD')
  updateTimeCardList()
  if (
    currentDate === selectedDate.value &&
    props.roomDetails.id === currentMeetingRoomId.value &&
    startTime.value &&
    endTime.value
  ) {
    // 这里是重选的时候，回显用
    setTimeRange(startTime.value, endTime.value)
  } else {
    // resetSelection()
  }
}

// 日期选择事件
const onDateSelected = async () => {
  await listAppointDateMeeting(selectedDate.value, props.roomDetails.id)
  updateTimeCardList()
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
 * 检查时间槽是否不可选择
 */
const isTimeCardDisabled = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  const item = timeCardList.value[index]
  if (
    meetingSystemStore.isEditMeetingId &&
    item.cardId === meetingSystemStore.isEditMeetingId
  ) {
    // 如果是编辑模式下，可以选择被自己占用的会议室,且当前时间必须在系统时间之后
    const cardTime = dayjs(item.date)
      .hour(8)
      .minute(0)
      .second(0)
      .add((index + 1) * 15, 'minute')
    return !cardTime.isAfter(dayjs(systemTime.value))
  } else {
    return (
      item.status === 'disabled' ||
      item.status === 'occupied' ||
      isSlotLockedForUser(index)
    )
  }
}

// 获取时间槽的样式类
const getTimeSlotClass = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  const status = timeCardList.value[index].status
  let isSelected = false
  if (startIndex.value === index && startDate.value === selectedDate.value) {
    // 开始时间
    isSelected = true
  } else if (endIndex.value === index && endDate.value === selectedDate.value) {
    // 结束时间
    isSelected = true
  }

  // 如果开始时间和当前时间是同一天，且和结束时间不一天，那么startIndex之后的都要设置绿色
  if (
    startDate.value === selectedDate.value &&
    endDate.value &&
    endDate.value !== selectedDate.value
  ) {
    if (index >= startIndex.value) {
      isSelected = true
    }
  }
  // 如果结束时间和当前时间是同一天，且和开始时间不一天，那么endIndex之前的都要设置绿色
  if (
    endDate.value === selectedDate.value &&
    startDate.value &&
    startDate.value !== selectedDate.value
  ) {
    if (index <= endIndex.value) {
      isSelected = true
    }
  }
  // 开始时间、结束时间、当前时间在同一天，那么startIndex和endIndex之间的都要设置绿色
  if (
    startDate.value &&
    endDate.value &&
    startDate.value === selectedDate.value &&
    endDate.value === selectedDate.value &&
    index >= startIndex.value &&
    index <= endIndex.value
  ) {
    isSelected = true
  }
  // 当天的时间在开始时间和结束时间之间，则设置为绿色
  if (
    startDate.value &&
    endDate.value &&
    dayjs(startDate.value).isBefore(selectedDate.value, 'day') &&
    dayjs(endDate.value).isAfter(selectedDate.value, 'day')
  ) {
    isSelected = true
  }
  // 如果是编辑模式下
  if (isEditable(col, row)) {
    console.log('isEditable', col, row)
    isSelected = true
  }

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
  const index = (col - 1) * 4 + row - 1
  return startIndex.value === index && startDate.value === selectedDate.value
}

// 检查是否是结束时间槽
const isTimeSlotEnding = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  return endIndex.value === index && endDate.value === selectedDate.value
}

// 检查是否是当前时间之前的时间槽
const getStatus = (row, col) => {
  const index = (col - 1) * 4 + row - 1
  return timeCardList.value[index].status
}

/**
 * 点击时间槽
 */
const onTimeSlotClick = async (row, col) => {
  updateTimeCardList(true)
  hoverCardId.value = null

  // 如果点击的时间槽已禁用，则不做任何操作
  if (isTimeCardDisabled(row, col)) {
    return
  }
  // 点击是索引
  const index = (col - 1) * 4 + row - 1
  // 点击的时间的中间时间
  const clickMidTime = dayjs(selectedDate.value)
    .hour(8)
    .minute(0)
    .add(index * 15 + 7, 'minute')
  // 1.如果开始时间和结束时间都没有选择，则设置开始时间
  if (startIndex.value === null && endIndex.value === null) {
    startIndex.value = index
    startDate.value = selectedDate.value
  }
  // 2.已有开始时间，但是没有结束时间，现在设置结束时间
  else if (startIndex.value !== null && endIndex.value === null) {
    // 如果点击的结束时间在开始时间之前，则交换开始日期和结束日期，并交换索引
    if (clickMidTime.isBefore(startTime.value)) {
      endIndex.value = startIndex.value
      startIndex.value = index
      endDate.value = startDate.value
      startDate.value = selectedDate.value
    } else {
      endIndex.value = index
      endDate.value = selectedDate.value
    }
    // 监测本地是否存在被占据的情况,本地本占据，则不查询数据库
    const isLoaclOccupied = checkOccupied(startTime.value, endTime.value)
    if (isLoaclOccupied) {
      // 如果存在被占的情况，则清除结束时间，让用户重新选择
      endIndex.value = null
      endDate.value = null
      return
    }
    // 检查数据库是否存在被占的情况
    const isOccupied = await queryMeetingRoomUse(startTime.value, endTime.value)
    if (isOccupied) {
      // 如果存在被占的情况，则清除结束时间，让用户重新选择
      endIndex.value = null
      endDate.value = null
      return
    }
  }
  // 已有开始和结束时间
  else if (startIndex.value !== null && endIndex.value !== null) {
    // 如果点击时间早于开始时间，则将当前点击作为开始时间，原开始时间作为结束时间
    // 检查新点击的时间是否在已选择的时间范围内
    const isInSelectedRange =
      clickMidTime.isAfter(startTime.value) &&
      clickMidTime.isBefore(endTime.value)
    if (isInSelectedRange) {
      // 如果点击时间在已选择范围内，只更新结束时间
      endIndex.value = index
      endDate.value = selectedDate.value
    } else {
      // 如果点击时间不在已选择范围内，重新开始选择
      startIndex.value = index
      startDate.value = selectedDate.value
      endIndex.value = null
      endDate.value = null
    }
  }
}

/**
 * 后端判断某个时间范围内，是否被占情况,true表示被占，false表示可用
 * startTime: 开始时间
 * endTime: 结束时间
 */
const occupiedList = ref([])
const queryMeetingRoomUse = async (startTime, endTime, isShowDialog) => {
  occupiedList.value = []
  const isEditMeetingId = meetingSystemStore.isEditMeetingId ?? void 0
  const { status, info } = await queryMeetingRoomUseApi(
    props.roomDetails.id,
    startTime,
    endTime,
    isEditMeetingId
  )
  if (status) {
    if (info.length > 0) {
      // 如果存在被占的情况
      occupiedList.value = info
      // 如果开始时间和结束时间在同一天，则不显示弹窗
      if (dayjs(startTime).isSame(endTime, 'day')) {
        dialogVisible.value = isShowDialog ?? false
      } else {
        dialogVisible.value = isShowDialog ?? true
      }
      return true
    }
    return false
  }
  return false
}

const dialogVisible = ref(false)
const handleClose = () => {
  dialogVisible.value = false
  occupiedList.value = []
}

/**
 * 根据时间，计算当前时间所在的索引
 * time: 时间
 */
const getTimeIndex = (time) => {
  const currentDateIn8 = dayjs(time).hour(8).minute(0)
  const timeDiff = dayjs(time).diff(currentDateIn8, 'minute')
  return Math.floor(timeDiff / 15)
}

/**
 * 设置当前选择的时间范围 (用于回显)
 * start: 开始时间 格式为YYYY-MM-DD HH:mm:ss
 * end: 结束时间 格式为YYYY-MM-DD HH:mm:ss
 */
const setTimeRange = async (start, end) => {
  if (!start || !end) return

  try {
    // 解析开始和结束时间
    const _startTime = dayjs(start)
    startDate.value = _startTime.format('YYYY-MM-DD')
    startIndex.value = getTimeIndex(start)
    const _endTime = dayjs(end)
    endDate.value = _endTime.format('YYYY-MM-DD')
    endIndex.value = getTimeIndex(end)
    // 确保开始日期必须是今天或者今天之后
    if (_startTime.isBefore(dayjs(systemTime.value), 'day')) {
      startIndex.value = null
      endIndex.value = null
      startDate.value = null
      endDate.value = null
      ElMessage.error('开始时间必须在当前时间或者当前时间之后')
      return
    }

    // 检查时间范围内是否所有卡片都是可用的
    const isOccupied = await queryMeetingRoomUse(start, end, true)
    if (isOccupied) {
      // 如果存在被占的情况，则清除结束时间，让用户重新选择
      endIndex.value = null
      endDate.value = null
      return
    }

    // 设置日期
    selectedDate.value = _endTime.format('YYYY-MM-DD')
  } catch (error) {
    console.error('设置时间范围出错:', error)
  }
}

// 监听 meetingVoList 变化，实现回显
watch(
  () => props.roomDetails.meetingVoList,
  () => {
    resetSelection()
    setTimeout(() => {
      updateTimeCardList()
    }, 100)
  },
  { deep: true }
)

const currentMeetingRoomId = computed(() => {
  return meetingSystemStore.currentMeetingRoomId
})

const currentMeetingRoomTimeRange = computed(() => {
  return meetingSystemStore.currentMeetingRoomTimeRange
})

onMounted(() => {
  updateTimeCardList()
  eventbus.$on('setTimeRange', () => {
    if (
      props.roomDetails.id === currentMeetingRoomId.value &&
      currentMeetingRoomTimeRange.value.length === 2
    ) {
      const startTime = currentMeetingRoomTimeRange.value[0]
      const endTime = dayjs(currentMeetingRoomTimeRange.value[1]).subtract(
        15,
        'minutes'
      )
      // 获取当前日期（只要年月日，不要时间）
      const currentDate = dayjs(endTime).format('YYYY-MM-DD')
      selectedDate.value = currentDate
      updateTimeCardList()
      if (meetingSystemStore.currentMeetingRoomId && props.isReselect) {
        setTimeRange(startTime, endTime.format('YYYY-MM-DD HH:mm:ss'))
      }
    } else {
      resetSelection()
    }
  })
  eventbus.$on('resetBlockPicker', () => {
    resetSelection()
    updateTimeCardList()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('setTimeRange')
  eventbus.$off('resetBlockPicker')
})

/**
 * 判断当前卡片所在的时间点是否在开始时间和结束时间之间
 */
const isInSelectedRange = (time) => {
  return (
    dayjs(time).isAfter(dayjs(startTime.value)) &&
    dayjs(time).isBefore(dayjs(endTime.value))
  )
}

// 重置选择
const resetSelection = () => {
  startIndex.value = null
  endIndex.value = null
  startDate.value = null
  endDate.value = null
}

/**
 * 根据开始和结束时间索引，计算时间范围
 */
const formatSelectedTimeRange = computed(() => {
  if (!startTime.value || !endTime.value) return ''
  return `${startTime.value} - ${endTime.value}`
})

/**
 * 时间简化显示
 */
const formatSelectedTimeRange2 = computed(() => {
  if (!startDate.value && !endDate.value) return ''
  if (startDate.value && !endDate.value) {
    // 只有开始时间
    return `${startTime.value} 至`
  }
  if (!startTime.value || !endTime.value) return ''
  return getTimeRange(startTime.value, endTime.value, true)
})

/**
 * 计算会议时长，移除掉23:00-8:00的时间
 */
const getDuration = computed(() => {
  if (startIndex.value === null || endIndex.value === null) return 0

  // 解析开始和结束时间
  const start = dayjs(startTime.value)
  const end = dayjs(endTime.value)

  // 如果同一天，直接计算有效时间差
  if (start.isSame(end, 'day')) {
    const startHour = start.hour() + start.minute() / 60
    const endHour = end.hour() + end.minute() / 60

    // 如果都在有效时间内（8:00-23:00）
    if (startHour >= 8 && endHour <= 23) {
      const minutes = end.diff(start, 'minute')
      return formatDuration(minutes)
    }

    // 调整有效开始时间和结束时间
    const validStart = startHour < 8 ? start.hour(8).minute(0) : start
    const validEnd = endHour > 23 ? end.hour(23).minute(0) : end
    const minutes = validEnd.diff(validStart, 'minute')
    return formatDuration(minutes)
  }

  // 跨天情况
  let totalMinutes = 0

  // 计算开始日期的有效分钟数（从开始时间到23:00）
  const startHour = start.hour() + start.minute() / 60
  if (startHour < 23 && startHour >= 8) {
    const validEndTime = start.hour(23).minute(0)
    totalMinutes += validEndTime.diff(start, 'minute')
  } else if (startHour < 8) {
    // 如果开始时间早于8:00，只计算8:00到23:00
    totalMinutes += 15 * 60 // 15小时 (23-8)
  } else {
    // 开始时间晚于23:00，今天不计算时间
    totalMinutes += 0
  }

  // 计算中间天数的有效分钟数（每天8:00-23:00, 即15小时）
  const startDate = start.add(1, 'day').startOf('day')
  const endDate = end.startOf('day')
  const daysDiff = endDate.diff(startDate, 'day')
  if (daysDiff > 0) {
    totalMinutes += daysDiff * 15 * 60 // 每天15小时
  }

  // 计算结束日期的有效分钟数（从8:00到结束时间）
  const endHour = end.hour() + end.minute() / 60
  if (endHour > 8 && endHour <= 23) {
    const validStartTime = end.hour(8).minute(0)
    totalMinutes += end.diff(validStartTime, 'minute')
  } else if (endHour > 23) {
    // 如果结束时间晚于23:00，只计算8:00到23:00
    totalMinutes += 15 * 60 // 15小时
  } else {
    // 结束时间早于8:00，今天不计算时间
    totalMinutes += 0
  }

  return formatDuration(totalMinutes)
})

// 格式化持续时间
const formatDuration = (minutes) => {
  if (minutes > 60) {
    const hours = Math.floor(minutes / 60)
    const mins = (minutes % 60).toString().padStart(2, '0')
    return `${hours}小时${mins}分钟`
  } else {
    return `${minutes}分钟`
  }
}

/**
 * 开始会议
 */
const startMeetingLoading = ref(false)
const startMeeting = async () => {
  if (!formatSelectedTimeRange.value) {
    ElMessage.error('请选择会议时间')
    return
  }
  const hasOccupied = updateTimeCardList(true)
  if (hasOccupied) {
    return
  }

  try {
    startMeetingLoading.value = true
    /* 检查是否存在被占的情况 */
    const isOccupied = await queryMeetingRoomUse(
      startTime.value,
      endTime.value,
      true
    )
    if (isOccupied) {
      return
    }
    meetingSystemStore.setCurrentMeetingRoomId(props.roomDetails.id)
    meetingSystemStore.setCurrentMeetingRoomTimeRange([
      startTime.value,
      endTime.value,
    ])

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
  } finally {
    startMeetingLoading.value = false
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

.time-slots-lock-modal {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: var(--text-16);
  color: var(--text-primary);
  opacity: 0.75;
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
