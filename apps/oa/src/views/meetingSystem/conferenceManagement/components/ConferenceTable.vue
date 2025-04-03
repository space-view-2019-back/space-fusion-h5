<template>
  <div class="flex w-full flex-1 flex-col bg-(--fill-dark)">
    <div
      class="flex h-[38px] w-full items-center rounded-t-2xl bg-(--fill-base) px-3"
    >
      <span>显示选项：</span>
      <Checkbox class="ml-3" v-model="checked" label="与我相关" />
      <span class="ml-auto">当前查询{{ tableData.length }}个数据</span>
    </div>
    <div class="w-full flex-1 overflow-y-auto" ref="tableRef">
      <MeetingHistroyItem
        v-for="item in tableData"
        :key="item.id"
        :meeting="item"
        @meeting-detail="handleMeetingDetail"
      />
    </div>
    <ConferenceDetails />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { ref, shallowRef } from 'vue'

import { ElMessageBox } from 'element-plus'

import { Button, Checkbox, Popconfirm, Tag } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

import { useSearchConference } from '../hooks/index'
import ConferenceDetails from './ConferenceDetails.vue'
import MeetingHistroyItem from './MeetingHistroyItem.vue'

const { tableData, getMeetingDetail } = useSearchConference()

const tableRef = shallowRef<HTMLDivElement>()
const { height } = useElementSize(tableRef)

const checked = ref(true)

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
const handleMeetingDetail = (row: any) => {
  console.log('查看', row)
  // 实现查看逻辑
  getMeetingDetail(row.id)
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

<style lang="scss" scoped></style>
