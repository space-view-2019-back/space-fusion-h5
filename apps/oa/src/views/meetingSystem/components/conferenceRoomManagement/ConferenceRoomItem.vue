<template>
  <div class="conference-room-item" :style="{ width: '100%', height: '20rem' }">
    <!-- 左侧会议信息 -->
    <img :src="meetingRoomUrl" class="h-full" alt="会议室" />

    <div class="meeting-info">
      <div class="meeting-title">{{ meetingTitle }}</div>
      <div class="flex justify-between">
        <div class="meeting-organizer">
          <span>会议室责任人：</span>
          {{ organizer }}
        </div>
        <div class="meeting-ip">
          <span>IP：</span>
          {{ ip }}
        </div>
      </div>
      <div class="meeting-host">
        <span>会议室审批人：</span>
        {{ host }}
      </div>
      <div class="meeting-participants">
        <span>会议室默认抄送人：</span>
        {{ participants }}
      </div>
      <div class="meeting-equipment">
        <Tag
          v-for="item in equipment"
          :key="item"
          class="mr-2"
          type="primary"
          effect="plain"
        >
          {{ item }}
        </Tag>
      </div>
      <div class="mt-auto flex justify-between">
        <div class="meeting-capacity">
          <Tag type="success">座位 {{ capacity }}人</Tag>
        </div>
        <div class="meeting-address">
          <span>地址：</span>
          {{ address }}
        </div>
      </div>
    </div>

    <!-- 右侧时间段展示 -->
    <div class="time-slots">
      <BlockPicker
        :model-value="{
          start: '2025-03-27 15:00',
          end: '2025-03-27 19:45',
        }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { PropType } from 'vue'

import { Tag } from '@monorepo/ui'

import meetingRoomUrl from '@/assets/images-oa/meeting-room.png'

import BlockPicker from '../BlockPicker.vue'

// 定义组件属性
const props = defineProps({
  meetingTitle: {
    type: String,
    default: '第一会议室',
  },
  organizer: {
    type: String,
    default: '张鑫 刘天',
  },
  host: {
    type: String,
    default: '王小明',
  },
  participants: {
    type: String,
    default: '张三 赵钱 刘天',
  },
  equipment: {
    type: Array as PropType<string[]>,
    default: () => ['投影仪', '外网视频会议', '局域网电话', '无纸化会议'],
  },
  capacity: {
    type: Number,
    default: 100,
  },
  address: {
    type: String,
    default: '卫星大厦 3楼 315室，318室',
  },
  ip: {
    type: String,
    default: '12.35.457.112',
  },
})

interface TimeSlot {
  time: string
  status: 'available' | 'occupied' | 'disabled'
  // 预订人
  bookingUser: string
}

// 时间槽数据
const timeSlots = computed(() => {
  return Array.from(
    { length: 16 },
    (_, i) =>
      ({
        time: `${i + 8}:00`,
        status: 'available',
        bookingUser: '王小明',
      }) as TimeSlot
  )
})

const isTimeSlotPassed = (row: number, slot: TimeSlot) => {
  return Math.random() > 0.8
}

// 选中的时间槽
const selectedTimeSlots = ref(new Set<string>())

// 获取时间槽状态
const getTimeSlotStatus = (row: number, slot: TimeSlot) => {
  // 这里可以根据实际业务逻辑判断时间槽状态
  return {
    'is-available': true,
    'is-occupied': Math.random() > 0.8,
    'is-disabled': Math.random() > 0.9,
  }
}

// 判断时间槽是否被选中
const isTimeSlotSelected = (row: number, slot: TimeSlot) => {
  return selectedTimeSlots.value.has(`${row}-${slot.time}`)
}

// 处理时间槽点击
const handleTimeSlotClick = (row: number, slot: TimeSlot) => {
  const key = `${row}-${slot.time}`
  if (selectedTimeSlots.value.has(key)) {
    selectedTimeSlots.value.delete(key)
  } else {
    selectedTimeSlots.value.add(key)
  }
}

// 获取时间槽标签
const getTimeSlotLabel = (row: number, slot: TimeSlot) => {
  if (Math.random() > 0.8) {
    return '王小明'
  }
  return ''
}

// 获取时间槽类型
const getTimeSlotType = (row: number, slot: TimeSlot) => {
  return Math.random() > 0.5 ? 'warning' : 'danger'
}
</script>

<style lang="scss" scoped>
.conference-room-item {
  display: flex;
  padding: 4px 12px;
  border-radius: 8px;
  gap: 2px;

  .meeting-info {
    width: 568px;
    padding: 12px;
    padding-right: 20px;
    // height: 100%;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background-color: var(--fill-blank);

    .meeting-title {
      margin-top: 8px;
      margin-bottom: 15px;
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
      margin-bottom: 12px;
      font-size: 14px;
      color: var(--text-regular);
    }

    .meeting-equipment {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  &:hover {
    .meeting-info,
    .time-slots {
      background-color: var(--fill-base);
    }
  }

  .time-slots {
    flex: 1;
    background-color: var(--fill-blank);

    .time-header {
      display: grid;
      grid-template-columns: repeat(16, 1fr);
      margin-bottom: 10px;

      .time-cell {
        padding: 8px;
        font-size: 12px;
        text-align: center;
        color: var(--text-color-secondary);
      }
    }

    .time-content {
      .time-row {
        display: grid;
        grid-template-columns: repeat(16, 1fr);
        gap: 2px;
        margin-bottom: 2px;

        .time-cell {
          height: 30px;
          padding: 4px;
          text-align: center;
          background: var(--base-bg-color);
          border: 1px solid var(--border-color);
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.3s;

          &.is-available {
            &:hover {
              background: var(--hover-bg-color);
            }
          }

          &.is-occupied {
            background: #fef0f0;
            cursor: not-allowed;
          }

          &.is-disabled {
            background: #f5f7fa;
            cursor: not-allowed;
          }

          &.is-selected {
            background: #f0f9eb;
            border-color: #67c23a;
          }
        }
      }
    }
  }
}
</style>
