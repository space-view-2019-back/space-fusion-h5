<template>
  <div class="meeting-system-home h-full">
    <!-- 搜索表单 -->
    <Form
      :model="searchForm"
      class="search-form"
      label-width="auto"
      label-position="left"
      :inline="true"
    >
      <FormItem label="相关会议" show-type="search">
        <Select
          v-model="searchForm.meetingAssociation"
          placeholder="请选择"
          class="!w-[200px]"
        >
          <SelectOption
            v-for="item in meetingAssociation"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          />
        </Select>
      </FormItem>

      <FormItem label="日期范围" show-type="search">
        <DatePicker
          v-model="searchForm.dateRange"
          type="daterange"
          style="width: 200px"
          placeholder="请选择"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </FormItem>

      <FormItem label="会议主题" show-type="search">
        <Input
          v-model="searchForm.keyword"
          placeholder="请输入"
          style="width: 250px"
        />
      </FormItem>
    </Form>

    <!-- 会议列表 -->
    <div
      class="meeting-list flex flex-wrap justify-around overflow-y-auto px-[8px] py-[15px]"
    >
      <div class="meeting-card w-[23%]" v-for="item in 15" :key="item">
        <div class="meeting-header">
          <div class="meeting-title">AIGC工具与应用场景解析</div>
          <div class="meeting-time">
            开始时间: 周四 03-06 15:30 - 周四 03-06 17:00
          </div>
          <!-- <div class="meeting-time">最后更新: 2025-03-05 10:29:10</div> -->
        </div>

        <div class="meeting-content">
          <div class="meeting-info table">
            <div class="meeting-room-image table-cell h-full w-[100px]">
              <div class="flex h-full w-full items-center">
                <img
                  src="https://q8.itc.cn/q_70/images01/20240731/4ae4f30bccdf481daf8a65aa56d6cb43.png"
                  alt="会议室图片"
                  class="w-[100px]"
                />
              </div>
            </div>
            <div class="meeting-details table-cell">
              <div class="detail-item">
                会议地点: 第一会议室 大同路8号311、326室
              </div>
              <div class="detail-item">发起人: 李明明</div>
              <div class="detail-item">主持人: 李明明</div>
              <div class="detail-item">参会者: 71人</div>
              <div class="meeting-equipment">
                <Tag class="mr-[8px]" type="primary" effect="light">投影仪</Tag>
                <Tag class="mr-[8px]" type="primary" effect="light">
                  内网电话
                </Tag>
                <Tag class="mr-[8px]" type="primary" effect="light">
                  内网视频会议
                </Tag>
              </div>
            </div>
          </div>
        </div>

        <div class="meeting-actions">
          <div>
            <Button type="success" class="join-btn">参加</Button>
            <Button type="warning" class="join-btn">请假</Button>
          </div>
          <div class="action-links">
            <Button
              class="action-link"
              type="primary"
              :link="true"
              @click="showRepeatDialog = true"
            >
              会议详情
            </Button>
            <Button
              class="action-link"
              type="danger"
              :link="true"
              @click="showCancelDialog = true"
            >
              取消会议
            </Button>
          </div>
        </div>
      </div>

      <div class="meeting-card invisible h-0 w-[23%]"></div>
      <div class="meeting-card invisible h-0 w-[23%]"></div>
      <div class="meeting-card invisible h-0 w-[23%]"></div>
    </div>

    <!-- 会议详情弹窗 -->
    <MeetingInfo v-model:visible="showRepeatDialog" :meetingInfo="repeatForm" />

    <!-- 取消会议弹窗 -->
    <Dialog v-model="showCancelDialog" title="取消会议" width="500px">
      <Form :model="cancelForm" label-width="100px">
        <FormItem label="取消原因">
          <Select v-model="cancelForm.reason" placeholder="请选择取消原因">
            <SelectOption value="schedule_conflict">日程冲突</SelectOption>
            <SelectOption value="participants_unavailable">
              参会人员无法参加
            </SelectOption>
            <SelectOption value="other">其他原因</SelectOption>
          </Select>
        </FormItem>
        <FormItem label="备注" v-if="cancelForm.reason === 'other'">
          <Input
            v-model="cancelForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入取消原因"
          />
        </FormItem>
        <FormItem label="通知参会人">
          <Switch v-model="cancelForm.notifyParticipants" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="showCancelDialog = false">取消</Button>
        <Button type="primary" @click="handleCancelMeeting">确认取消</Button>
      </template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'

import {
  Button,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  Input,
  Select,
  SelectOption,
  Switch,
  Tag,
} from '@monorepo/ui'

import { meetingAssociation } from '../enum'
import MeetingInfo from './MeetingInfo.vue'

// 搜索表单数据
const searchForm = reactive<any>({
  topic: 'related',
  dateRange: [],
  keyword: '',
  meetingAssociation: 'all',
})

// 日期选择
const selectedDate = ref('2025-03-06')

// 取消会议弹窗
const showCancelDialog = ref(false)
const cancelForm = reactive({
  reason: '',
  remark: '',
  notifyParticipants: true,
})

// 重复会议弹窗
const showRepeatDialog = ref(false)
const repeatForm = reactive({
  title: 'AIGC工具与应用场景解析',
  dateTime: '',
  duration: 90,
  location: 'room1',
  participants: [],
  startTime: '2025-03-06 15:30',
  endTime: '2025-03-06 17:00',
  equipment: ['projector', 'phone', 'video'],
})

// 处理搜索
const handleSearch = () => {
  console.log('搜索条件:', searchForm)
  // 实际应用中这里会调用API获取会议列表
}

// 处理取消会议
const handleCancelMeeting = () => {
  console.log('取消会议:', cancelForm)
  // 实际应用中这里会调用API取消会议
  showCancelDialog.value = false
}
</script>

<style lang="scss" scoped>
.meeting-system-home {
  position: relative;
  background-color: var(--base-bg-color);
  border: 1px solid var(--border-color);
  border-top: 0;
}

.search-form {
  padding: 15px;
  border-radius: 4px;

  :deep(.el-form-item) {
    margin-bottom: 0;
  }
}

.meeting-list {
  height: calc(100% - 75px);

  .meeting-card {
    margin-bottom: 20px;
    background-color: var(--dialog-bg);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    border-radius: var(--tab-radius);
    transition:
      transform 0.3s ease,
      box-shadow 0.3s ease;

    &:hover {
      box-shadow: 0 10px 20px rgb(0 0 0 / 10%);
      transform: translateY(-5px);
    }

    .meeting-header {
      padding: 15px;
      border-bottom: 1px solid var(--border-color);

      .meeting-title {
        margin-bottom: 5px;
        font-size: var(--text-16);
        font-weight: bold;
      }

      .meeting-time {
        font-size: var(--text-12);
        color: var(--active-text-color);
      }
    }

    .meeting-content {
      padding: 15px;

      .meeting-info {
        .meeting-room-image {
          width: 120px;
          height: 80px;
          margin-right: 15px;

          img {
            border-radius: 4px;
          }
        }

        .meeting-details {
          vertical-align: top;

          .detail-item {
            margin-bottom: 8px;
            font-size: var(--text-12);
          }

          .meeting-equipment {
            display: flex;
            margin-top: 10px;

            .equipment-item {
              padding: 4px 8px;
              margin-right: 10px;
              font-size: var(--text-12);
              border-radius: 4px;
            }
          }
        }
      }
    }

    .meeting-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 15px;
      border-top: 1px solid var(--border-color);

      .join-btn {
        padding: 8px 20px;
      }

      .action-links {
        display: flex;

        .action-link {
          margin-left: 15px;
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }
}

.calendar-section {
  border: 1px solid #e0e0e0;
  border-radius: 4px;

  .calendar-header {
    display: flex;
    justify-content: space-between;
    padding: 15px;
    border-bottom: 1px solid #e0e0e0;

    .calendar-title {
      display: flex;
      align-items: center;
      font-weight: bold;
    }
  }

  .calendar-content {
    display: flex;
    padding: 15px;

    .time-slot {
      width: 60px;
      color: #666;
    }

    .meeting-slot {
      flex: 1;
      padding: 10px;
      background-color: #f0f9eb;
      border-left: 3px solid #67c23a;

      .meeting-slot-title {
        margin-bottom: 5px;
        font-weight: bold;
      }

      .meeting-slot-time,
      .meeting-slot-location {
        margin-bottom: 3px;
        font-size: va;
        color: #666;
      }
    }
  }
}
</style>
