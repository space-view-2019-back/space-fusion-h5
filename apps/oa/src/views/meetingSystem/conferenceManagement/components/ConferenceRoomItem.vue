<template>
  <div class="conference-room-item" :style="{ width: '100%', height: '20rem' }">
    <!-- 左侧会议信息 -->
    <img :src="meetingRoomUrl" class="h-full" alt="会议室" />

    <div class="meeting-info">
      <div class="mt-1 mb-3 flex items-center">
        <div class="meeting-title">{{ roomDetails.roomName }}</div>
        <Tag type="danger" class="ml-2">需审批</Tag>
        <span
          class="ml-auto text-xs text-(--text-regular)"
          v-if="!showTimeSlots"
        >
          会议时间：{{ roomDetails.dateTime }}
        </span>
        <Tag type="primary" effect="plain" class="ml-2" v-if="!showTimeSlots">
          时长：{{ roomDetails.duration }}
        </Tag>
      </div>
      <div class="flex justify-between">
        <div class="meeting-organizer flex items-center">
          <span>会议室责任人：</span>
          <span v-for="item in roomDetails.manager" :key="item" class="ml-1">
            {{ item }}
          </span>
        </div>
        <div class="meeting-ip text-(--text-placeholder) underline">
          {{ roomDetails.ip }}
        </div>
      </div>
      <div class="meeting-host flex items-center">
        <span>会议室审批人：</span>
        <span v-for="item in roomDetails.approver" :key="item" class="ml-1">
          {{ item }}
        </span>
      </div>
      <div class="meeting-participants flex items-center">
        <span>会议室默认抄送人：</span>
        <span v-for="item in roomDetails.cc" :key="item" class="ml-1">
          {{ item }}
        </span>
      </div>
      <div class="meeting-equipment">
        <Tag
          v-for="item in roomDetails.equipment"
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
          <Tag type="success" effect="plain">
            座位 {{ roomDetails.capacity }}人
          </Tag>
        </div>
        <div class="meeting-address">
          <span>地址：</span>
          {{ roomDetails.location }}
        </div>
      </div>
    </div>

    <!-- 右侧时间段展示 -->
    <div class="time-slots" v-if="showTimeSlots">
      <BlockPicker />
    </div>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { PropType } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import meetingRoomUrl from '@/assets/images-oa/meeting-room.png'
import eventbus from '@/utils/eventbus'

import BlockPicker from './BlockPicker.vue'

// 定义组件属性
const props = defineProps({
  roomDetails: {
    type: Object as PropType<any>,
    default: () => ({}),
  },

  showTimeSlots: {
    type: Boolean,
    default: false,
  },
})

const handleDetailClick = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom', cloneDeep(props.roomDetails))
}
</script>

<style lang="scss" scoped>
.conference-room-item {
  display: flex;
  border-radius: 8px !important;
  overflow: hidden;
  margin-bottom: 8px;

  .meeting-info {
    flex: 1;
    padding: 12px;
    padding-right: 20px;
    // height: 100%;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background-color: var(--fill-blank);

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
      line-height: 28px;
      font-size: 12px;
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
