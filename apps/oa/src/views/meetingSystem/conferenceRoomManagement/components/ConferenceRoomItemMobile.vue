<template>
  <div class="conference-room-item-mobile">
    <!-- 上部分会议信息 -->
    <div class="room-header">
      <img :src="roomDetails.pic" class="room-image" alt="会议室" />
      <div class="room-title">{{ roomDetails.name }}</div>
      <Button text @click="handleDetailClick">
        <SvgIcon icon-class="详情" size="16px" />
      </Button>
    </div>

    <div class="room-info">
      <div class="room-details">
        <div class="info-item">
          <span class="label">责任人:</span>
          <span class="value">{{ getNameList(roomDetails.manager) }}</span>
        </div>

        <div class="info-item">
          <span class="label">审批人:</span>
          <span class="value">{{ getNameList(roomDetails.approver) }}</span>
        </div>

        <div class="info-item">
          <span class="label">抄送人:</span>
          <span class="value">{{ getNameList(roomDetails.cc) }}</span>
        </div>

        <div class="info-item">
          <span class="label">地址:</span>
          <span class="value">{{ roomDetails.location }}</span>
        </div>
      </div>
    </div>

    <div class="room-footer">
      <div class="tags-container">
        <Tag type="success" effect="plain" class="tag">
          座位 {{ roomDetails.capacity }}人
        </Tag>
        <Tag
          v-for="item in roomDetails.equipment"
          :key="item"
          class="tag"
          type="primary"
          effect="plain"
        >
          {{ item }}
        </Tag>
      </div>

      <div class="ip-address" v-if="roomDetails.ip">
        {{ roomDetails.ip }}
      </div>
    </div>

    <!-- 下部分时间段展示 -->
    <div class="time-slots">
      <BlockPicker />
    </div>
  </div>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { PropType } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import { MeetingRoomItemTransform } from '@/api/oa-official-manage/types/meetingRoomType'
import eventbus from '@/utils/eventbus'

import BlockPicker from './BlockPicker.vue'

// 定义组件属性
const props = defineProps({
  roomDetails: {
    type: Object as PropType<MeetingRoomItemTransform>,
    default: () => ({}),
  },
})

// 点击详情按钮
const handleDetailClick = () => {
  eventbus.$emit('openAddOrUpdateConferenceRoom', cloneDeep(props.roomDetails))
}

// 格式化人员列表
const getNameList = (list: any[] = []) => {
  if (!list || !list.length) return '无'
  return list.join('、')
}
</script>

<style lang="scss" scoped>
.conference-room-item-mobile {
  background-color: var(--fill-blank);
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;

  .room-header {
    display: flex;
    align-items: center;
    padding: 4px;
    border-bottom: 1px solid var(--border-color);
    .room-image {
      width: 4rem;
      height: 4rem;
      object-fit: cover;
      border-radius: 4px;
      margin-right: 12px;
    }

    .room-title {
      font-size: 16px;
      font-weight: bold;
      margin-right: auto;
      color: var(--text-primary);
    }
  }

  .room-info {
    display: flex;
    padding: 4px 16px;

    .room-details {
      flex: 1;
      display: flex;
      flex-direction: column;

      .info-item {
        margin-bottom: 6px;
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        .label {
          font-weight: 500;
          margin-right: 4px;
          color: var(--text-regular);
        }

        .value {
          color: var(--text-primary);
        }
      }
    }
  }

  .room-footer {
    padding-left: 12px;
    border-bottom: 1px solid var(--border-color);

    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;

      .tag {
        margin-right: 8px;
        margin-bottom: 4px;
      }
    }

    .ip-address {
      font-size: 12px;
      color: var(--text-placeholder);
      text-decoration: underline;
    }
  }

  .time-slots {
    flex: 1;
    overflow-x: auto;
    padding: 8px;

    :deep(.time-slots .grid-cols-16) {
      grid-template-columns: repeat(15, 60px);
    }

    :deep(.hour-cell) {
      width: 60px;
    }
  }

  &:active {
    background-color: var(--fill-base);
  }
}
</style>
