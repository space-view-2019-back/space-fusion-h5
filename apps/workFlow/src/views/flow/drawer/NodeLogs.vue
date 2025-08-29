<template>
  <div class="node-logs-container">
    <div class="-ml-10 text-base font-bold">节点日志</div>
    <el-skeleton :rows="5" animated v-if="logLoading" />
    <el-timeline v-else>
      <el-timeline-item v-for="(log, index) in nodeLogs" :key="index">
        <template #dot>
          <div class="node-index">
            {{ index + 1 }}
          </div>
        </template>
        <div>
          <span class="change-type">{{ getType(log) }}</span>
          <span>{{ log.createTime }}</span>
        </div>
        <!-- 人员变更 -->
        <div
          class="change-user"
          v-if="
            log.logType === LogTypeEnum.HANDLE_USER_CHANGE ||
            log.logType === LogTypeEnum.APPLY_USER_CHANGE
          "
        >
          <div class="change-user-detail">
            <span style="color: #888">人员：</span>
            <span>{{ getUser(log, 'pre') }}</span>
            <el-icon><Right /></el-icon>
            <span>{{ getUser(log, 'post') }}</span>
          </div>
        </div>

        <!-- 状态变更 -->
        <div
          class="change-status"
          v-if="log.logType === LogTypeEnum.NODE_STATUS"
        >
          <span>{{ getStatus(log, 'pre') }}</span>
          <el-icon><Right /></el-icon>
          <span>{{ getStatus(log, 'post') }}</span>
        </div>

        <!-- 接入状态变更 -->
        <div
          class="change-user"
          v-if="log.logType === LogTypeEnum.ACCESS_STATUS"
        >
          <div class="change-user-detail">
            <span style="color: #888">接入状态：</span>
            <span style="color: #888">{{ getAccessStatus(log, 'pre') }}</span>
            <el-icon><Right /></el-icon>
            <span
              :style="{ color: log.nowValue == '0' ? '#e6a23c' : '#67c23a' }"
            >
              {{ getAccessStatus(log, 'post') }}
            </span>
          </div>
        </div>

        <div>操作人：{{ getNickname(log) }}</div>
        <div v-if="log.description" class="description">
          说明：{{ log.description }}
        </div>
        <div v-if="log.betweenTime">耗时 {{ log.betweenTime }}</div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script lang="ts" setup>
import { Right } from '@element-plus/icons-vue'

import { LogTypeEnum, NodeLogsType } from '@/api/node/types'
import { useUserStore, useWorkFlowStore } from '@/store'

const workFlowStore = useWorkFlowStore()
const user = useUserStore()

const StatusLableMaps = {
  1: '未启动',
  2: '已启动',
  3: '审核中',
  4: '完成',
  5: '延误',
  6: '拒绝',
}

defineProps({
  nodeLogs: {
    type: Array<NodeLogsType>,
    default: [] as Array<NodeLogsType>,
  },
  logLoading: {
    type: Boolean,
    default: false,
  },
})

/**
 * 获取状态
 */
const getStatus = (log: NodeLogsType, type: 'pre' | 'post') => {
  if (type === 'pre') {
    // @ts-ignore
    return StatusLableMaps[log.beforeValue]
  } else {
    // @ts-ignore
    return StatusLableMaps[log.nowValue]
  }
}
/**
 * 获取操作人
 */
const getNickname = (log: NodeLogsType) => {
  return user.idNicknameMap[log.createUserId]
}

const getUser = (log: NodeLogsType, type: 'pre' | 'post') => {
  const key = type === 'pre' ? 'beforeValue' : 'nowValue'
  return user.idNicknameMap[log[key]]
}
const getType = (log: NodeLogsType) => {
  switch (log.logType) {
    case LogTypeEnum.HANDLE_USER_CHANGE:
      return '责任人切换'
    case LogTypeEnum.APPLY_USER_CHANGE:
      return '审核人切换'
    case LogTypeEnum.NODE_STATUS:
      return '节点状态更改'
    case LogTypeEnum.ACCESS_STATUS:
      return '接入状态更改'
    default:
      return '变更'
  }
}

const getAccessStatus = (log: NodeLogsType, type: 'pre' | 'post') => {
  const accessStatusLableMaps = {
    1: '接入',
    0: '不接入',
  }
  if (type === 'pre') {
    // @ts-ignore
    return accessStatusLableMaps[log.beforeValue]
  } else {
    // @ts-ignore
    return accessStatusLableMaps[log.nowValue]
  }
}
</script>

<style lang="scss" scoped>
.node-logs-container {
  padding: 0 40px;

  :deep(.el-timeline-item__node--normal) {
    background-color: var(--primary-color);
    border-color: var(--primary-color);
  }

  :deep(.el-timeline-item__content) {
    margin-left: 4px;
    color: #888;
  }

  .node-index {
    position: relative;
    left: -7px;
    width: 24px;
    height: 24px;
    font-size: 12px;
    line-height: 24px;
    color: #fff;
    text-align: center;
    background-color: var(--primary-color);
    border-radius: 50%;
  }

  .change-type {
    display: inline-block;
    padding: 2px 6px;
    margin-right: 8px;
    margin-bottom: 2px;
    font-size: var(--text-12);
    color: var(--primary-color);
    text-align: center;
    background-color: #ecf0f7;
    border: 1px solid var(--primary-color);
    border-radius: 10px;
  }

  .change-status {
    display: flex;
    align-items: center;
    color: var(--primary-color);
  }

  .el-icon {
    margin: 0 4px;
  }

  .change-user {
    margin-top: 8px;

    .change-user-detail {
      display: flex;
      align-items: center;
      margin: 2px 0;
      color: var(--primary-color);
    }
  }

  .description {
    color: #b33f2e;
  }
}
</style>
