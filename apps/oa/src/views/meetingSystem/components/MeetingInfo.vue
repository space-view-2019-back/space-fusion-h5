<template>
  <div class="meeting-info">
    <Drawer
      :title="meetingInfo.title"
      v-model="_visible"
      class="meeting-info-drawer !w-[100%]"
      :destroy-on-close="true"
      :with-header="false"
    >
      <div v-if="_visible" class="meeting-detail-container">
        <div class="meeting-header">
          <h1 class="meeting-title flex items-center justify-between">
            {{ meetingInfo.title }}

            <!-- 关闭按钮 -->
            <div
              class="close-btn cursor-pointer hover:text-[#6c6e72]"
              @click="emit('update:visible', false)"
            >
              <el-icon><Close /></el-icon>
            </div>
          </h1>
          <div class="meeting-time">
            <span>会议时间:</span>
            <span class="ml-[8px]">
              {{ meetingInfo.startTime || '未设置' }} -
              {{ meetingInfo.endTime || '未设置' }}
            </span>
            <span class="duration">{{ meetingInfo.duration || '0分钟' }}</span>
          </div>
        </div>

        <div class="meeting-content">
          <div class="info-section">
            <div class="info-item">
              <div class="label">会议地点:</div>
              <div class="value">{{ meetingInfo.location || '未设置' }}</div>
            </div>

            <div class="info-item">
              <div class="label">发起人:</div>
              <div class="value">{{ meetingInfo.organizer || '未设置' }}</div>
            </div>

            <div class="info-item">
              <div class="label">主持人:</div>
              <div class="value">{{ meetingInfo.host || '未设置' }}</div>
            </div>

            <div class="info-item">
              <div class="label">预计参会人数:</div>
              <div class="value">
                {{ meetingInfo.expectedAttendees || '0' }}人
              </div>
            </div>

            <div class="info-item">
              <div class="label">提醒:</div>
              <div class="value">{{ meetingInfo.reminder || '无' }}</div>
            </div>

            <div class="info-item">
              <div class="label">会议配置:</div>
              <div class="value">
                <Tag type="primary" class="mr-[10px]" effect="light">
                  投影仪
                </Tag>
                <Tag type="primary" class="mr-[10px]" effect="light">
                  内网电话
                </Tag>
                <Tag type="primary" class="mr-[10px]" effect="light">
                  内网视频会议
                </Tag>
              </div>
            </div>
          </div>

          <div class="status-section">
            <div
              class="status-item"
              v-for="(value, key) in meetingStatus"
              :key="key"
            >
              <div class="status-label">{{ key }}:</div>
              <div class="status-value">{{ value }}</div>
            </div>
          </div>
        </div>

        <!-- 参会人员部分 -->
        <div class="attendees-section">
          <div class="section-header">
            <div class="mb-[12px]">
              参与人 0 / {{ meetingInfo.attendeesCount || '888' }}人 确认
            </div>
            <div
              class="avatars-list flex cursor-pointer"
              @click="showUserListSignInDialog('参与')"
            >
              <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />

              <div class="ml-[30%] flex flex-1 justify-end">
                <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />
                <div
                  class="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-[#2e3033]"
                >
                  <el-icon><ArrowRightBold /></el-icon>
                </div>
              </div>
            </div>
          </div>

          <div class="attendees-list">
            <div class="attendee-group">
              <div class="group-label">
                抄送人 {{ meetingInfo.quickConfirmCount || '0' }}人
              </div>
              <div
                class="avatars-list flex cursor-pointer"
                @click="showUserListSignInDialog('参与')"
              >
                <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />

                <div class="ml-[30%] flex flex-1 justify-end">
                  <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />
                  <div
                    class="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-[#2e3033]"
                  >
                    <el-icon><ArrowRightBold /></el-icon>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="attendees-list">
            <div class="attendee-group">
              <div class="group-label">
                抄送人 {{ meetingInfo.quickConfirmCount || '0' }}人
              </div>
              <div
                class="avatars-list flex cursor-pointer"
                @click="showUserListSignInDialog('参与')"
              >
                <!-- <el-avatar
                  v-for="attendee in meetingInfo.quickConfirmList"
                  :key="attendee.id"
                  :size="36"
                  :src="attendee.avatar"
                /> -->
                <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />

                <div class="ml-[30%] flex flex-1 justify-end">
                  <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />
                  <div
                    class="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-[#2e3033]"
                  >
                    <el-icon><ArrowRightBold /></el-icon>
                  </div>
                </div>
              </div>
            </div>
            <div class="attendance-status">
              <div class="status-row">
                <div class="status-label">签到</div>
                <div
                  class="ml-[30%] flex flex-1 cursor-pointer justify-end"
                  @click="showUserListSignInDialog('参与')"
                >
                  <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />

                  <div
                    class="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-[#2e3033]"
                  >
                    <el-icon><ArrowRightBold /></el-icon>
                  </div>
                </div>
                <!-- <div class="status-link">暂无人签到 ></div> -->
              </div>
              <div
                class="status-row cursor-pointer"
                @click="showUserListSignInDialog('参与')"
              >
                <div class="status-label">签退</div>
                <!-- <div class="status-link">暂无人签退 ></div> -->
                <div class="ml-[30%] flex flex-1 justify-end">
                  <el-avatar :size="32" src="task.avatar" class="mr-[10px]" />
                  <div
                    class="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-[#2e3033]"
                  >
                    <el-icon><ArrowRightBold /></el-icon>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 任务部分 -->
        <div class="tasks-section">
          <Tabs v-model="activeTab">
            <TabPane label="任务" name="tasks">
              <div class="task-list">
                <div class="task-item" v-for="task in tasks" :key="task.id">
                  <el-avatar :size="32" :src="task.avatar" />
                  <div class="task-content">
                    <div class="task-title">{{ task.title }}</div>
                    <div class="task-date">截止时间: {{ task.dueDate }}</div>
                  </div>
                  <div class="task-status">{{ task.status }}</div>
                </div>
              </div>
            </TabPane>
            <TabPane label="逾期" name="overdue" />
            <TabPane label="完成" name="completed" />
            <TabPane label="我的" name="mine" />
          </Tabs>
        </div>

        <div class="add-task-btn">
          <el-button type="primary" @click="showAddTaskDialog">
            添加任务
          </el-button>
        </div>
      </div>
    </Drawer>

    <!-- 添加任务弹窗 -->
    <el-dialog
      title="添加任务"
      v-model="addTaskDialogVisible"
      width="500px"
      class="add-task-dialog"
    >
      <div class="task-form">
        <el-input
          v-model="newTask.content"
          type="textarea"
          :rows="4"
          placeholder="请输入"
          maxlength="150"
          show-word-limit
        />
        <div class="form-item">
          <label>截止时间</label>
          <el-date-picker
            v-model="newTask.dueDate"
            type="date"
            placeholder="选择日期"
          />
        </div>
        <div class="form-item">
          <label>指派人员</label>
          <div class="assignee-selector">
            <div class="selected-avatars">
              <el-avatar
                v-for="user in selectedAssignees"
                :key="user.id"
                :size="32"
                :src="user.avatar"
              />
            </div>
            <el-button type="primary" text @click="showUserSelector">
              <i class="el-icon-plus"></i>
            </el-button>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addTaskDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAddTask">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <CustomDialog
      v-model:visible="userListSignInDialogVisible"
      modal
      title="签到详情
"
      description=" "
      submit-text="确定"
      :tabs="[
        {
          name: 'notUserListSignIn',
          label: '未签到',
          icon: 'file-circle',
        },
        {
          name: 'userListSignIn',
          label: '已签到',
          icon: 'file-circle',
        },
      ]"
    >
      <template #notUserListSignIn>
        <UserListSignInDialog />
      </template>
      <template #userListSignIn>
        <UserListSignInDialog />
      </template>
    </CustomDialog>
  </div>
</template>

<script lang="ts" setup>
import { ArrowRightBold, Close } from '@element-plus/icons-vue'

import { computed, ref, watch } from 'vue'

import {
  BaseDialog as CustomDialog,
  Drawer,
  TabPane,
  Tabs,
  Tag,
} from '@monorepo/ui'

import { useUserListSignIn } from '../hooks/userSignIn'

const props = withDefaults(
  defineProps<{
    visible: boolean
    meetingInfo: any
  }>(),
  {
    visible: false,
    meetingInfo: () => ({}),
  }
)

const emit = defineEmits(['update:visible'])

const _visible = ref(false)

// 会议状态信息的计算属性
const meetingStatus = computed(() => {
  return {
    是否视频会议: props.meetingInfo.isVideoMeeting || '否',
    是否无纸化会议: props.meetingInfo.isPaperlessMeeting || '否',
    是否保密会: props.meetingInfo.isConfidential || '否',
    是否报批: props.meetingInfo.needsApproval || '非SM会议无需报批',
    视频双流: props.meetingInfo.videoStream || '无效果',
  }
})

watch(
  () => props.visible,
  (newVal) => {
    _visible.value = newVal
  }
)

watch(
  () => _visible.value,
  (newVal) => {
    emit('update:visible', newVal)
  }
)

const activeTab = ref('tasks')
const addTaskDialogVisible = ref(false)
const newTask = ref({
  content: '',
  dueDate: '',
  assignees: [],
})
const selectedAssignees = ref<any[]>([])

const tasks = ref([
  {
    id: 1,
    title: '负责本次会议记要(默认任务)',
    avatar: 'https://example.com/avatar.jpg',
    dueDate: '2025-03-06',
    status: '进行中',
  },
])

const showAddTaskDialog = () => {
  addTaskDialogVisible.value = true
}

const handleAddTask = () => {
  // 处理添加任务逻辑
  addTaskDialogVisible.value = false
}

const showUserSelector = () => {
  // 显示用户选择器逻辑
}

// 用户列表签到弹窗
const { userListSignInDialogVisible, showUserListSignInDialog } =
  useUserListSignIn()
</script>

<style lang="scss" scoped>
.meeting-info {
  :deep(.el-drawer__header) {
    padding: 20px !important;
  }

  :deep(.el-overlay) {
    position: absolute !important;
    background: none !important;

    .el-drawer__header {
      margin-bottom: 0;
    }
  }

  :deep(.meeting-info-drawer) {
    border-top: 1px solid var(--border-color);
    transition: none !important;
  }

  .meeting-detail-container {
    padding: 0 24px 24px;

    .meeting-header {
      padding-bottom: 20px;
      margin-bottom: 24px;
      border-bottom: 1px solid #eaeaea;

      .meeting-title {
        margin-bottom: 12px;
        font-size: 22px;
        font-weight: 600;
        color: var(--active-text-color);
      }

      .meeting-time {
        display: flex;
        align-items: center;
        font-size: 15px;
        color: var(--active-text-color);

        i {
          margin-right: 8px;
          color: #409eff;
        }

        .duration {
          padding: 2px 8px;
          margin-left: 12px;
          font-size: 13px;
          color: #409eff;
          background: var(--base-bg-color);
          border-radius: 4px;
        }
      }
    }

    .meeting-content {
      .info-section,
      .status-section {
        padding: 16px;
        margin-bottom: 20px;
        background: var(--base-bg-color);
        border-radius: 8px;

        .info-item,
        .status-item {
          display: flex;
          margin-bottom: 16px;

          .label,
          .status-label {
            width: 120px;
            padding-right: 12px;
            font-size: 14px;
            color: var(--active-text-color);
            text-align: right;
          }

          .value,
          .status-value {
            flex: 1;
            font-size: 14px;
            font-weight: 500;
            color: var(--active-text-color);
          }
        }
      }

      .status-section {
        .status-item {
          margin-bottom: 12px;

          &:last-child {
            margin-bottom: 0;
          }
        }
      }

      .action-section {
        display: flex;
        gap: 12px;
        margin-top: 24px;

        .action-btn {
          min-width: 120px;
        }
      }
    }

    .attendees-section {
      padding: 16px;
      margin-bottom: 24px;
      background: var(--base-bg-color);
      border-radius: 8px;

      .section-header {
        margin-bottom: 16px;

        h3 {
          font-size: var(--text-14);
          font-weight: 500;
        }
      }

      .attendees-list {
        border-radius: 8px;

        .attendee-group {
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border-color);

          .group-label {
            margin-bottom: 12px;
            color: var(--active-text-color);
          }

          .avatars-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
        }
      }

      .attendance-status {
        border-bottom: 1px solid var(--border-color);

        .status-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid var(--border-color);

          &:last-child {
            border-bottom: none;
          }

          .status-link {
            color: #409eff;
            cursor: pointer;
          }
        }
      }
    }

    .tasks-section {
      margin-bottom: 24px;

      .task-list {
        .task-item {
          display: flex;
          align-items: center;
          padding: 8px;
          border-bottom: 1px solid var(--border-color);
          border-radius: 8px;
          transition: background-color 0.3s ease;

          &:hover {
            background-color: var(--border-color);
          }

          .task-content {
            flex: 1;
            margin-left: 12px;

            .task-title {
              margin-bottom: 4px;
              font-size: 14px;
            }

            .task-date {
              font-size: 12px;
              color: #999;
            }
          }

          .task-status {
            color: #409eff;
          }
        }
      }

      :deep(.el-tabs__content) {
        padding: 16px;
        border: 1px solid var(--border-color);
      }
    }

    .add-task-btn {
      padding-top: 16px;
      text-align: right;
    }
  }
}

.add-task-dialog {
  .task-form {
    .form-item {
      margin-top: 16px;

      label {
        display: block;
        margin-bottom: 8px;
      }
    }

    .assignee-selector {
      display: flex;
      gap: 8px;
      align-items: center;

      .selected-avatars {
        display: flex;
        gap: 4px;
      }
    }
  }
}
</style>
