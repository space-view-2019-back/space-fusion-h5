<template>
  <div class="flex w-full flex-1 flex-col">
    <div
      class="flex h-[38px] w-full items-center rounded-t-2xl bg-(--fill-base) px-3"
    >
      <span>显示选项：</span>
      <Checkbox class="ml-3" v-model="checked" label="与我相关" />
      <span class="ml-auto">当前查询{{ tableData.length }}个数据</span>
    </div>
    <div class="w-full flex-1 overflow-y-auto" ref="tableRef">
      <vxe-table
        :data="tableData"
        border
        stripe
        highlight-hover-row
        :height="height - 10"
        class="mt-2"
        align="center"
      >
        <vxe-column type="seq" title="序号" width="60" align="center" />
        <vxe-column field="meetingTime" title="时间" min-width="120">
          <template #default="{ row }">
            <div class="flex flex-col items-center gap-2">
              <div class="flex items-center gap-2">
                <Tag type="success" effect="plain">
                  周{{ getWeekday(row.startTime) }}
                </Tag>
                <span class="text-sm">{{ getMonthDay(row.startTime) }}</span>
              </div>
              <Tag type="success" effect="plain">
                {{ getTime(row.startTime) }}-{{ getTime(row.endTime) }}
              </Tag>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="location" title="地点" min-width="120" />
        <vxe-column field="meetingType" title="会议类型" min-width="100">
          <template #default="{ row }">
            <Tag type="danger" effect="plain">{{ row.meetingType }}</Tag>
          </template>
        </vxe-column>
        <vxe-column field="topic" title="会议主题" min-width="150" />
        <vxe-column field="host" title="主持人" min-width="100" />
        <vxe-column field="participants" title="参与人员" min-width="150">
          <template #default="{ row }">
            <span>{{ formatParticipants(row.participants) }}</span>
          </template>
        </vxe-column>
        <vxe-column field="department" title="承办部门" min-width="120" />
        <vxe-column field="remark" title="备注" min-width="120" />
        <vxe-column title="操作" fixed="right" width="180">
          <template #default="{ row }">
            <div class="flex space-x-2">
              <Popconfirm
                title="确定删除会议室吗？"
                @confirm="handleDelete(row)"
              >
                <template #reference>
                  <Button type="danger" rounded size="small">取消会议</Button>
                </template>
              </Popconfirm>

              <Button type="success" size="small" @click="handleView(row)">
                详情
              </Button>
            </div>
          </template>
        </vxe-column>
      </vxe-table>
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

import ConferenceDetails from './ConferenceDetails.vue'

const tableRef = shallowRef<HTMLDivElement>()
const { height } = useElementSize(tableRef)

// 示例数据
const tableData = shallowRef([
  {
    id: 1,
    startTime: '2023-07-01 09:00:00',
    endTime: '2023-07-01 11:00:00',
    location: '会议室A',
    meetingType: '部门会议',
    topic: '项目进度汇报',
    host: '张三',
    participants: ['李四', '王五', '赵六'],
    department: '研发部',
    remark: '请准时参加',
  },
  {
    id: 2,
    startTime: '2023-07-02 14:00:00',
    endTime: '2023-07-02 16:30:00',
    location: '会议室B',
    meetingType: '客户会议',
    topic: '产品演示与需求收集',
    host: '王五',
    participants: ['张三', '李四', '客户A', '客户B'],
    department: '市场部',
    remark: '请携带演示设备',
  },
  {
    id: 3,
    startTime: '2023-07-03 10:00:00',
    endTime: '2023-07-03 11:30:00',
    location: '多功能厅',
    meetingType: '公司会议',
    topic: '半年度总结大会',
    host: '总经理',
    participants: ['全体员工'],
    department: '行政部',
    remark: '全员必须参加',
  },
])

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
const handleView = (row: any) => {
  console.log('查看', row)
  // 实现查看逻辑
  eventbus.$emit('openConferenceDetails', row)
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
