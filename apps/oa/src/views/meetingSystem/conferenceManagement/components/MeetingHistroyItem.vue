<template>
  <div
    class="relative mb-[10px] flex min-h-[182px] items-center overflow-hidden bg-(--bg-page) px-[32px] py-[16px] text-white"
    :class="{
      'meeting-histroy-item': !appStore.isMobile,
      '!min-h-0 !px-[8px] !py-[6px]': appStore.isMobile,
    }"
  >
    <div
      class="itme-mark"
      v-if="
        getStatusTagType(meeting).status == 'end' ||
        getStatusTagType(meeting).status == 'warning'
      "
    ></div>

    <div
      class="inline-flex w-full items-center justify-center gap-3"
      @click="handleMobileDetail"
    >
      <div class="flex flex-1 items-center justify-start gap-3">
        <div
          class="hidden-xs-only h-[150px] w-[150px] overflow-hidden rounded-(--tab-radius)"
        >
          <img
            class="h-full w-full self-stretch rounded-xl object-cover"
            :src="meeting.meetingRoomPic"
          />
        </div>
        <div
          class="relative flex flex-1 items-start justify-between overflow-hidden rounded-(--tab-radius) bg-(--fill-dark) p-[8px]"
        >
          <div
            class="inline-flex flex-1 flex-col items-start justify-start gap-1.5 self-stretch"
          >
            <div class="inline-flex w-full items-center gap-4">
              <div
                class="text-Text-Primary line-clamp-1 w-[calc(100%-55px)] max-w-[calc(100%-55px)] justify-center font-['MiSans_VF'] text-sm leading-normal font-bold text-(--text-primary)"
              >
                {{ meeting.subject }}
                <span class="align-top">
                  {{ meeting.whetherInSecret ? '▲' : '' }}
                </span>
                <span class="align-top">
                  {{ meeting.whetherVideo ? '★' : '' }}
                </span>
              </div>
            </div>
            <div class="justify-left inline-flex flex-wrap items-center gap-2">
              <div
                class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm text-xs leading-snug whitespace-nowrap text-(--text-regular)"
              >
                会议时间：
              </div>
              <div
                class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm text-xs leading-snug break-all text-(--text-regular)"
              >
                {{ formatDateRange(meeting.startTime, meeting.endTime) }}
              </div>
            </div>
            <div class="inline-flex items-center justify-center gap-2">
              <div
                class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
              >
                会议地点：
              </div>
              <div
                class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug text-(--text-regular)"
              >
                {{ meeting.meetingRoomName }} ({{ meeting.meetingLocation }})
              </div>
            </div>
            <div class="inline-flex flex-wrap items-start justify-start gap-3">
              <div class="flex items-center justify-center gap-2">
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                >
                  发起人：
                </div>
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                  v-if="meeting.createUserId"
                >
                  {{ MSStore.userNicknameMap[meeting.createUserId] }}
                </div>
              </div>
              <div class="flex items-center justify-center gap-2">
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                >
                  主持人：
                </div>
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                  v-if="meeting.hostUserId"
                >
                  {{ MSStore.userNicknameMap[meeting.hostUserId] }}
                </div>
              </div>
              <div class="flex items-center justify-center gap-2">
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                >
                  参会人：
                </div>
                <div
                  class="text-Text-Regular justify-center font-['MiSans_VF'] text-sm leading-snug whitespace-nowrap text-(--text-regular)"
                >
                  {{ getMeetingJoinUser() }}
                </div>
              </div>
            </div>
            <div
              class="hidden-xs-only inline-flex flex-wrap items-center justify-start gap-3"
              :key="meeting.id"
            >
              <Tag
                v-for="(item, index) in meeting.meetingRoomDeviceIds"
                :key="index"
                class="mr-2"
                type="primary"
                effect="plain"
              >
                {{ getDeviceName(item) }}
              </Tag>
            </div>
          </div>
          <Tag
            effect="plain"
            :type="getStatusTagType(meeting).type as any"
            class="absolute top-2 right-2"
          >
            {{ getStatusTagType(meeting).lable }}
          </Tag>
        </div>
      </div>

      <div
        class="hidden-xs-only flex h-[120px] w-[212px] items-center justify-start gap-3"
      >
        <div
          class="outline-Error-color status-button relative inline-flex h-[120px] flex-1 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-(--tab-radius) bg-(--bg-page) outline-offset-[-2px] hover:bg-(--fill-base)"
          @click="handleCancelMeeting"
          :class="{ 'itme-mark': isDisabledCancelMeeting }"
        >
          <div
            class="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-(--fill-dark)"
          >
            <svg-icon
              icon-class="会议取消"
              size="28px"
              color="var(--error-color)"
            />
          </div>
          <div
            class="text-Text-Primary justify-start font-['MiSans_VF'] text-sm leading-snug text-(--text-primary)"
          >
            取消会议
          </div>
        </div>

        <div
          class="outline-Error-color status-button-info inline-flex h-[120px] flex-1 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-(--tab-radius) bg-(--bg-page) outline-offset-[-2px] hover:bg-(--fill-base)"
          @click="handleDetail"
        >
          <div
            class="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-(--fill-dark)"
          >
            <svg-icon
              icon-class="查看详情"
              size="28px"
              color="var(--primary-color)"
            />
          </div>
          <div
            class="text-Text-Primary justify-start font-['MiSans_VF'] text-sm leading-snug text-(--text-primary)"
          >
            详情
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-model:visible="confirmDialogVisible"
      :title="`确定取消【${props.meeting.subject}】会议吗？`"
      :confirm-text="`确定`"
      :confirm-type="`danger`"
      :loading="confirmDialogLoading"
      @confirm="handleCancelMeetingConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, defineEmits, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Checkbox, ConfirmDialog, Popconfirm, Tag } from '@monorepo/ui'

import { cancelMeetingApi } from '@/api/oa-official-manage/managementMeetings'
import { MeetingDeviceConfig } from '@/api/oa-official-manage/meetingCommom'
import { useAppStore, useUserStore } from '@/store'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import { getStatusTagType, isEnd } from '../hooks'

const props = defineProps({
  meeting: {
    type: Object,
    required: true,
  },
  actions: {
    type: Array,
    default: () => [],
  },
  meetingDeviceConfigList: {
    type: Array,
    required: true,
  },
})

const MSStore = useMeetingSystemStore()
const User = useUserStore()

const emit = defineEmits(['meetingDetail'])

const confirmDialogVisible = ref(false)
const confirmDialogLoading = ref(false)

const isDisabledCancelMeeting = computed(() => {
  if (props.meeting.createUserId != User.userInfo?.userId) {
    if (props.meeting.meetingRoomApplyUserIds) {
      if (typeof props.meeting.meetingRoomApplyUserIds == 'string') {
        const meetingRoomApplyUserIds = JSON.parse(
          props.meeting.meetingRoomApplyUserIds
        )
        if (meetingRoomApplyUserIds.includes(User.userInfo?.userId)) {
          return false
        }
      }
    }

    if (props.meeting.collaboratorUserIds) {
      if (typeof props.meeting.collaboratorUserIds == 'string') {
        const collaboratorUserIds = JSON.parse(
          props.meeting.collaboratorUserIds
        )
        if (collaboratorUserIds.includes(User.userInfo?.userId)) {
          return false
        }
      }
    }

    return true
  }
  if (props.meeting.status == '30') {
    return true
  }
  if (props.meeting.status == '99') {
    return true
  }

  if (isEnd(props.meeting)) {
    return true
  }
  return false
})

const handleCancelMeeting = () => {
  if (isEnd(props.meeting)) {
    ElMessage.warning('会议已结束')
    return
  }

  if (props.meeting.status == '30') {
    ElMessage.warning('会议已审批已拒绝')
    return
  }
  if (props.meeting.status == '99') {
    ElMessage.warning('会议已取消')
    return
  }

  if (props.meeting.createUserId != User.userInfo?.userId) {
    // 审批人可以取消会议
    if (props.meeting.meetingRoomApplyUserIds) {
      if (typeof props.meeting.meetingRoomApplyUserIds == 'string') {
        const meetingRoomApplyUserIds = JSON.parse(
          props.meeting.meetingRoomApplyUserIds
        )
        if (meetingRoomApplyUserIds.includes(User.userInfo?.userId)) {
          confirmDialogVisible.value = true
          return
        }
      }
    }
    if (props.meeting.collaboratorUserIds) {
      if (typeof props.meeting.collaboratorUserIds == 'string') {
        const collaboratorUserIds = JSON.parse(
          props.meeting.collaboratorUserIds
        )
        if (collaboratorUserIds.includes(User.userInfo?.userId)) {
          confirmDialogVisible.value = true
          return
        }
      }
    }
    ElMessage.warning('请联系发起人、审批人、协作人取消会议')
    return
  }

  confirmDialogVisible.value = true
}

const handleCancelMeetingConfirm = async () => {
  confirmDialogLoading.value = true
  const res = await cancelMeetingApi(props.meeting.id)
  if (res.status) {
    ElMessage.success('取消会议成功')
    confirmDialogVisible.value = false
    confirmDialogLoading.value = false
    eventbus.$emit('refreshConferenceList')
  }
}

const getDeviceName = (id: string) => {
  const device = props.meetingDeviceConfigList.find(
    (item: any) => item.id == id
  )
  // @ts-ignore
  return device?.name || ''
}

const formatDateRange = (startTime: string, endTime: string) => {
  const startDate = new Date(startTime)
  const endDate = new Date(endTime)

  const formatDate = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  const formatTime = (date: Date) => {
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

const getMeetingJoinUser = () => {
  if (props.meeting.meetingJoinUserIds) {
    const data = JSON.parse(props.meeting.meetingJoinUserIds)
    return data.length + '人'
  }
  return '0人'
}

const handleDetail = () => {
  emit('meetingDetail', props.meeting)
}

const appStore = useAppStore()
const handleMobileDetail = () => {
  if (appStore.isMobile) {
    handleDetail()
  }
}
</script>

<style lang="scss" scoped>
.status-button {
  border: 2px solid var(--error-color);
}

.status-button-info {
  border: 2px solid var(--primary-color);
}

.itme-mark {
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: var(--text-placeholder);
    opacity: 0.2;
    z-index: 2;
    pointer-events: none;
  }
}

.meeting-histroy-item {
  background-color: var(--bg-page);

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: -20px;
    width: 40px;
    height: 50%;
    transform: translateY(-50%);
    background-color: var(--fill-dark);
    z-index: 1;
    border-radius: 50%;
    pointer-events: none;
    opacity: 1;
  }

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    right: -20px;
    width: 40px;
    height: 50%;
    transform: translateY(-50%);
    background-color: var(--fill-dark);
    z-index: 1;
    border-radius: 50%;
    pointer-events: none;
    opacity: 1;
  }
}
</style>
