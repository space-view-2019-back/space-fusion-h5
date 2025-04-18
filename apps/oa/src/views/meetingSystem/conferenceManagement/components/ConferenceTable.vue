<template>
  <div class="conference-table relative w-full bg-(--fill-dark)" ref="tableRef">
    <div class="w-full" id="table-container">
      <div
        class="w-full flex-1 overflow-y-auto bg-(--fill-dark)"
        :style="{ height: height - 38 + 'px' }"
      >
        <MeetingHistroyItem
          v-for="(item, index) in tableData"
          :key="item.id + index"
          :meetingDeviceConfigList="meetingDeviceConfigList"
          :meeting="item"
          @meeting-detail="handleMeetingDetail"
        />
      </div>
    </div>

    <ConferenceDetails @apply-node="handleApplyNode" />

    <div
      class="conference-pagination absolute bottom-0 left-0 flex h-[36px] w-full justify-center bg-(--fill-dark)"
    >
      <Pagination
        v-model:current-page="searchData.current"
        :page-size="searchData.size"
        size="small"
        background
        layout="total,prev, pager, next"
        :total="total"
        class="mb-3"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { onBeforeUnmount, ref, shallowRef } from 'vue'

import { ElMessageBox } from 'element-plus'

import { Button, Checkbox, Pagination, Popconfirm } from '@monorepo/ui'

import {
  listMeetingDeviceConfigApi,
  MeetingDeviceConfig,
} from '@/api/oa-official-manage/meetingCommom'
import { useMeetingSystemStore } from '@/store/modules/meetingSystem'
import eventbus from '@/utils/eventbus'

import { useSearchConference } from '../hooks/index'
import ConferenceDetails from './ConferenceDetails.vue'
import MeetingHistroyItem from './MeetingHistroyItem.vue'

const MSStore = useMeetingSystemStore()

const { tableData, getMeetingDetail, searchData, total } = useSearchConference()

const tableRef = shallowRef<HTMLDivElement>()
const { height } = useElementSize(tableRef)

const checked = ref(true)

/**
 * 会议设备配置列表
 */
const meetingDeviceConfigList = ref<MeetingDeviceConfig[]>([])
const getMeetingDeviceConfig = async () => {
  if (MSStore.meetingDeviceConfigList.length) {
    meetingDeviceConfigList.value = MSStore.meetingDeviceConfigList
    return
  }

  const { status, info } = await listMeetingDeviceConfigApi()
  if (status) {
    meetingDeviceConfigList.value = info
  }
}

getMeetingDeviceConfig()

// 获取周几
const getWeekday = (dateTime: string) => {
  const date = new Date(dateTime)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return weekdays[date.getDay()]
}

// 获取月/日
const getMonthDay = (dateTime: string) => {
  const date = new Date(dateTime)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 获取时间段
const getTime = (dateTime: string) => {
  const date = new Date(dateTime)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  return dateTime.substring(0, 16).replace('T', ' ').replace(/-/g, '/')
}

// 格式化参与人员
const formatParticipants = (participants: string[]) => {
  if (!participants || participants.length === 0) return '-'
  if (participants.length === 1 && participants[0] === '全体员工')
    return '全体员工'
  return participants.join('、')
}

// 处理查看
const currentNodeId = ref<any>({})
const handleMeetingDetail = (row: any) => {
  currentNodeId.value = row.id
  // 实现查看逻辑
  getMeetingDetail(row.id)
}

const handleApplyNode = () => {
  if (currentNodeId.value) {
    getMeetingDetail(currentNodeId.value)
  }
}

// 处理编辑
const handleEdit = (row: any) => {
  console.log('编辑', row)
  // 实现编辑逻辑
}

// 处理删除
const handleDelete = (row: any) => {
  console.log('删除', row)
}
</script>

<style lang="scss" scoped>
.conference-table {
  border-left: 1px solid var(--border-dark);
  border-right: 1px solid var(--border-dark);
  border-bottom-left-radius: var(--tab-radius);
  border-bottom-right-radius: var(--tab-radius);
}

.conference-pagination {
  border-bottom-left-radius: var(--tab-radius);
  border-bottom-right-radius: var(--tab-radius);
  border-bottom: 1px solid var(--border-dark);
}
</style>
