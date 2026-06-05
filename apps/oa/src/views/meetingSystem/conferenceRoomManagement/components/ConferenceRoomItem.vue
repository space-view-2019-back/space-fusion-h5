<template>
  <div
    class="conference-room-item"
    :style="{ width: 'calc(100% - 8px)' }"
    :class="{
      '!my-2 h-[260px] overflow-hidden': !appStore.isMobile,
      'flex-wrap !border-2 !border-(--border-dark)': appStore.isMobile,
    }"
  >
    <!-- 左侧会议信息 -->
    <img
      v-if="roomDetails.pic && !appStore.isMobile"
      :src="roomDetails.pic"
      class="h-full w-[20rem] object-cover"
      alt="会议室"
    />

    <div
      class="meeting-info"
      :class="{
        'w-[568px]': !isInitiateConference,
        'h-[250px] w-full overflow-y-auto': appStore.isMobile,
        '!h-auto flex-1 !bg-(--fill-base)': isInitiateConference,
      }"
    >
      <div class="my-2 flex flex-wrap items-center gap-2">
        <div class="meeting-title">{{ roomDetails.name }}</div>
        <Tag v-if="roomDetails.needApply" type="danger">需审批</Tag>
        <Button
          :type="isLockedDisplay ? 'danger' : 'primary'"
          v-if="hasLockBtnAuth && !isReselect && roomDetails.needApply"
          class="mr-2 ml-auto"
          @click="handleLock"
          :loading="loading"
        >
          <SvgIcon
            :icon-class="isLockedDisplay ? 'lock' : 'unlock'"
            size="18px"
            class="mr-1"
          />
          <span>{{ lockStatusText }}</span>
        </Button>
        <template v-if="appStore.isMobile">
          <Button
            type="primary"
            size="small"
            class="ml-auto"
            v-if="!isInitiateConference && !isReselect"
            @click="handleDetailClick"
          >
            详情
          </Button>
        </template>
        <template v-if="!appStore.isMobile">
          <Tooltip
            content="会议室详情"
            v-if="!isInitiateConference && !isReselect"
            :class="{ 'ml-auto': !hasLockBtnAuth }"
          >
            <Button link @click="handleDetailClick">
              <SvgIcon icon-class="详情" size="18px" />
            </Button>
          </Tooltip>
        </template>

        <!-- 会议时间 -->
        <div
          class="ml-auto flex flex-wrap items-center text-(--text-regular)"
          v-if="roomDetails.timeRange && isReselect && !conferenceRoomItemType"
        >
          <span>会议时间：</span>
          <span>{{ getTimeRange }}</span>
          <Tag type="primary" class="ml-2" effect="plain">
            时长：{{ getDuration }}
          </Tag>
        </div>

        <div
          v-else-if="conferenceRoomItemType"
          class="text-(--text-regular)"
          :class="{
            'ml-auto': !appStore.isMobile,
          }"
        >
          <div>
            <div>{{ getTimeRange }}</div>
          </div>
        </div>
      </div>
      <div
        class="meeting-participants flex items-center"
        v-if="appStore.isMobile"
      >
        <span>会议室IP：</span>
        <span class="ml-1">
          {{ roomDetails.internalIpAddress }}
        </span>
      </div>
      <div class="flex justify-between">
        <div class="meeting-organizer flex flex-wrap items-center">
          <span class="whitespace-nowrap">会议室责任人：</span>
          <span
            v-for="item in roomDetails.responsibleUserIds"
            :key="item"
            class="ml-1 whitespace-nowrap"
          >
            {{ userMaps[item] }}
          </span>
        </div>
        <div
          v-if="!appStore.isMobile"
          class="leading-3 text-(--text-placeholder) underline"
        >
          {{ roomDetails.internalIpAddress }}
        </div>
      </div>
      <div
        class="meeting-host flex flex-wrap items-center whitespace-nowrap"
        v-if="roomDetails.applyUserIds.length > 0"
      >
        <span>会议室审批人：</span>
        <span v-for="item in roomDetails.applyUserIds" :key="item" class="ml-1">
          {{ userMaps[item] }}
        </span>
      </div>
      <div
        class="meeting-host flex flex-wrap items-center whitespace-nowrap"
        v-else-if="appStore.isMobile"
      >
        会议室审批人：无
      </div>
      <div
        class="meeting-participants flex items-center"
        v-if="roomDetails.applyCopyUserIds.length > 0"
      >
        <span>会议室默认抄送人：</span>
        <span
          v-for="item in roomDetails.applyCopyUserIds"
          :key="item"
          class="ml-1"
        >
          {{ userMaps[item] }}
        </span>
      </div>
      <div
        class="meeting-participants flex items-center"
        v-else-if="appStore.isMobile"
      >
        <span>会议室默认抄送人：无</span>
      </div>
      <div class="meeting-equipment">
        <Tag
          v-for="item in roomDetails.meetingRoomDeviceIds"
          :key="item"
          class="mr-2"
          type="primary"
          effect="plain"
        >
          {{ getDeviceName(item) }}
        </Tag>
      </div>
      <div class="mt-auto flex justify-between">
        <div class="meeting-capacity">
          <Tag type="success" effect="plain">
            座位 {{ roomDetails.chairNum }}人
          </Tag>
        </div>
        <div class="meeting-address">
          <span>地址：</span>
          {{ roomDetails.location }}
        </div>
      </div>
    </div>

    <!-- 右侧时间段展示 -->
    <div
      class="time-slots"
      :class="{
        'overflow-x-auto': appStore.isMobile,
      }"
      v-if="!isInitiateConference"
    >
      <div
        class="time-slots-modal"
        :class="{
          '!bg-(--fill-base)': hasNoAuth,
        }"
        v-if="hasNoAuth"
      >
        <div>会议室已被锁定</div>
        <div class="flex items-center">
          <span>请联系</span>
          <span
            v-for="(item, index) in roomDetails.applyUserIds"
            :key="item"
            class="mx-1"
          >
            <span class="text-(--primary-color)">
              {{ userMaps[item] }}
            </span>
            <span v-if="index !== roomDetails.applyUserIds.length - 1">、</span>
          </span>
          <span>解锁</span>
        </div>
      </div>
      <BlockPicker
        :roomDetails="roomDetails"
        :userMaps="userMaps"
        :isReselect="isReselect"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { lockMeetingApi } from '@oa/api/space-cloud-office-platform/meetingRoom'
import {
  LockTypeEnum,
  MeetingRoomItemTransform,
} from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useAppStore, useMeetingSystemStore, useUserStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash-es'

import { computed, PropType, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Tag, Tooltip } from '@monorepo/ui'

import BlockPicker from './BlockPicker.vue'

const appStore = useAppStore()

// 定义组件属性
const props = defineProps({
  roomDetails: {
    type: Object as PropType<MeetingRoomItemTransform>,
    default: () => ({}),
  },
  isInitiateConference: {
    type: Boolean,
    default: false,
  },
  isReselect: {
    type: Boolean,
    default: false,
  },
  conferenceRoomItemType: {
    type: String as PropType<'Details' | 'Form' | ''>,
    default: '',
  },
})

const userStore = useUserStore()
const MSStore = useMeetingSystemStore()

const meetingDeviceConfigList = computed(() => {
  return MSStore.meetingDeviceConfigList
})

const userMaps = computed(() => {
  return MSStore.userNicknameMap
})

/**
 * 会议室是否被锁定
 */
const hasLockBtnAuth = computed(() => {
  return props.roomDetails.applyUserIds.includes(userStore.userInfo!.userId)
})

/** 整间锁定或区间锁定 */
const isLockedDisplay = computed(
  () => props.roomDetails.lockSign || props.roomDetails.periodLockSign
)

const lockStatusText = computed(() => {
  if (props.roomDetails.lockSign && props.roomDetails.periodLockSign) {
    return '全局 + 区间锁定'
  }

  if (props.roomDetails.lockSign) return '已锁定'
  if (props.roomDetails.periodLockSign) return '区间锁定'
  return '未锁定'
})

/**
 * 会议室是否被锁定
 */
const hasNoAuth = computed(() => {
  return props.roomDetails.lockSign && !hasLockBtnAuth.value
})

const loading = ref(false)
const handleLock = async () => {
  if (props.roomDetails.periodLockSign) return
  loading.value = true
  try {
    const { status } = await lockMeetingApi({
      lockType: LockTypeEnum.LOCK_APPOINT_ROOM,
      meetingRoomIdList: [props.roomDetails.id!],
      lockSign: !props.roomDetails.lockSign,
    })
    if (status) {
      ElMessage.success(props.roomDetails.lockSign ? '解锁成功' : '锁定成功')
      eventbus.$emit('updateRoomList')
    }
  } finally {
    loading.value = false
  }
}

const meetingSystemStore = useMeetingSystemStore()

const getTimeRange = computed(() => {
  return meetingSystemStore.currentMeetingRoomTimeRange
    .map((e) => dayjs(e).format('YYYY-MM-DD HH:mm'))
    .join(' - ')
})

/**
 * 计算会议时长，移除掉23:00-8:00的时间
 */
const getDuration = computed(() => {
  const [startTime, endTime] = getTimeRange.value.split(' - ')
  // 解析开始和结束时间
  const start = dayjs(startTime)
  const end = dayjs(endTime)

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
const formatDuration = (minutes: number) => {
  if (minutes > 60) {
    const hours = Math.floor(minutes / 60)
    const mins = (minutes % 60).toString().padStart(2, '0')
    return `${hours}小时${mins}分钟`
  } else {
    return `${minutes}分钟`
  }
}

const getDeviceName = (id: string) => {
  const device = meetingDeviceConfigList.value.find((item) => item.id === id)
  return device?.name
}

const handleDetailClick = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom', cloneDeep(props.roomDetails))
}
</script>

<style lang="scss" scoped>
.conference-room-item {
  display: flex;
  // padding: 4px 12px;
  margin: 4px;
  border-radius: 8px;
  gap: 2px;
  // background-color: var(--bg-page);

  .meeting-info {
    padding: 12px;
    padding-right: 20px;
    // height: 100%;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background-color: var(--bg-page);

    .meeting-title {
      font-size: 18px;
      font-weight: bold;
      color: var(--text-primary);
    }

    .meeting-organizer,
    .meeting-host,
    .meeting-participants,
    .meeting-equipment,
    .meeting-capacity,
    .meeting-ip {
      margin-bottom: 4px;
      font-size: 14px;
    }

    .meeting-equipment {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  .time-slots {
    position: relative;
    flex: 1;
    background-color: var(--bg-page);
    .time-slots-modal {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: var(--text-16);
      color: var(--text-primary);
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0.75;
      z-index: 1;
    }
  }
}
</style>
