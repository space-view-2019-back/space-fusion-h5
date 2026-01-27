<template>
  <div class="ins-detail-container">
    <el-dialog v-model="visible" destroy-on-close title="详情" width="70%">
      <div class="top-line"></div>
      <el-descriptions border title="指令详情">
        <el-descriptions-item label="指令分组">
          {{ idGroupMaps[insDetails.groupId!]?.groupInfo }}
        </el-descriptions-item>
        <el-descriptions-item label="指令类型">
          {{ getInsType(insDetails.type!) }}
        </el-descriptions-item>
        <el-descriptions-item label="指令代号">
          {{ insDetails.code }}
        </el-descriptions-item>
        <el-descriptions-item label="星上代号">
          {{ insDetails.fileCode }}
        </el-descriptions-item>
        <el-descriptions-item label="指令名称">
          {{ insDetails.name }}
        </el-descriptions-item>
        <el-descriptions-item label="指令状态">
          <el-tag :type="getTagType(insDetails.status!)" size="small">
            {{ getInsStatus(insDetails.status!) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="指令数据">
          {{ insDetails.content }}
        </el-descriptions-item>
      </el-descriptions>
      <div class="log-container">
        <div class="log-title">操作日志</div>
        <div v-if="logList.length === 0">无</div>
        <div v-for="item in logList" :key="item.id" class="log-item">
          <div class="operate-type">
            <span>{{ getOperateTypeText(item) }}</span>
          </div>
          <div style="margin: 8px 0">
            {{ item.userInfo?.nickname }}
          </div>
          <div class="date">
            <div class="date-left">
              <el-icon><Calendar /></el-icon>
              <span>{{ getDayOfWeekText(item.createTime) }}，</span>
              <span>{{ item.createTime.split(' ')[0] }}</span>
            </div>
            <div class="date-right">{{ item.createTime.split(' ')[1] }}</div>
          </div>
          <div class="table-and-image">
            <!-- 添加或编辑操作的详情表格 -->
            <el-table
              v-if="
                item.operateType !== 3 &&
                item.afterInsInfo &&
                item.insStatus === 1
              "
              :data="getTableList(item)"
              border
              style="max-width: 580px"
            >
              <el-table-column
                prop="insAttrName"
                label="指令属性"
                width="80"
                align="left"
              />
              <el-table-column
                v-if="item.operateType === 1"
                prop="insContent"
                label="属性内容"
              >
                <template #default="{ row }">
                  {{ getValueText(row, 'insContent') }}
                </template>
              </el-table-column>
              <el-table-column
                v-if="item.operateType === 2"
                prop="insModifyOrKeep"
                label="修改类型"
              >
                <template #default="{ row }">
                  <el-tag
                    :type="row.insModifyOrKeep === '保持' ? '' : 'warning'"
                    size="small"
                  >
                    {{ row.insModifyOrKeep }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column
                v-if="item.operateType === 2"
                prop="insBefore"
                label="修改前"
              >
                <template #default="{ row }">
                  {{ getValueText(row, 'insBefore') || '-' }}
                </template>
              </el-table-column>
              <el-table-column
                v-if="item.operateType === 2"
                prop="insAfter"
                label="修改后"
              >
                <template #default="{ row }">
                  {{ getValueText(row, 'insAfter') || '-' }}
                </template>
              </el-table-column>
            </el-table>
            <!-- 校对和审批过程 -->
            <div v-else class="check-approve">
              <div class="row-header">
                <span>属性</span>
                <span>描述</span>
              </div>
              <div
                v-if="item.applyInfo && item.applyInfo.length > 0"
                class="row-user"
              >
                <span class="row-result-title">会签人</span>
                <div class="row-user-container">
                  <el-tag
                    v-for="(e, index) in getApplyInfoList(item.applyInfo)"
                    :key="index"
                    :type="getApplyTagTypeText(item.insStatus, e)"
                    size="small"
                  >
                    {{ e.user }}
                  </el-tag>
                </div>
              </div>
              <div class="row-result">
                <span>结果</span>
                <el-tag
                  size="small"
                  :type="getApplyStatusTagText(item.insStatus)"
                >
                  {{ getApplyStatusText(item.insStatus) }}
                </el-tag>
              </div>
              <div class="row-description">
                <span>评论</span>
                <span>{{ item.description }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Calendar } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useInstructionManagementStore, useUserStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { useInstructionCommon } from '../hooks/useInstructionCommon'
import {
  getDayOfWeek,
  getInsType as getInsTypeUtil,
} from '../hooks/useInstructionUtils'
import type { ApplyUser, Instruction, LogRecord } from '../types'

const { getInsType, getInsStatus, getTagType } = useInstructionCommon()

const instructionManagementStore = useInstructionManagementStore()
const visible = ref(false)
const insDetails = ref<Partial<Instruction>>({})
const logList = ref<LogRecord[]>([])
const idGroupMaps = computed(() => instructionManagementStore.idGroupMaps)
const user = useUserStore()
const idUserMaps = computed(() => user.idNicknameMap)

const keyLabelMaps: Record<string, string> = {
  groupId: '指令分组',
  type: '指令类型',
  fileCode: '星上代号',
  code: '指令代号',
  name: '指令名称',
  content: '指令内容',
}

/**
 * 获取表格列表
 */
const getTableList = (item: LogRecord) => {
  if (item.insStatus !== 1) {
    return []
  }

  const tableList: any[] = []
  let beforeInsInfo: any = null
  let afterInsInfo: any = null

  if (item.beforeInsInfo) {
    beforeInsInfo = JSON.parse(item.beforeInsInfo)
    delete beforeInsInfo.id
  }

  if (item.afterInsInfo) {
    afterInsInfo = JSON.parse(item.afterInsInfo)
    delete afterInsInfo.id
  }

  if (item.operateType === 1 && afterInsInfo) {
    // 添加操作
    Object.keys(afterInsInfo).forEach((key) => {
      if (keyLabelMaps[key]) {
        tableList.push({
          id: Date.now() + Math.random(),
          insAttrName: keyLabelMaps[key],
          insContent: afterInsInfo[key],
        })
      }
    })
  }

  if (item.operateType === 2) {
    // 编辑操作
    Object.keys(keyLabelMaps).forEach((key) => {
      if (afterInsInfo && afterInsInfo[key]) {
        // 变更
        tableList.push({
          id: Date.now() + Math.random(),
          insAttrName: keyLabelMaps[key],
          insModifyOrKeep: '变更',
          insBefore: beforeInsInfo ? beforeInsInfo[key] || '-' : '-',
          insAfter: afterInsInfo[key] || '-',
        })
      } else {
        // 保持
        const beforeValue = beforeInsInfo ? beforeInsInfo[key] || '-' : '-'
        tableList.push({
          id: Date.now() + Math.random(),
          insAttrName: keyLabelMaps[key],
          insModifyOrKeep: '保持',
          insBefore: beforeValue,
          insAfter: beforeValue,
        })
      }
    })
  }

  return tableList
}

/**
 * 获取会签人列表
 */
const getApplyInfoList = (applyInfo: ApplyUser[]) => {
  if (!applyInfo) return []
  const userList: ApplyUser[] = []
  applyInfo.forEach((e) => {
    if (e.userId && idUserMaps.value[e.userId]) {
      userList.push({
        ...e,
        user: idUserMaps.value[e.userId],
      })
    }
  })
  return userList
}

/**
 * 获取审批状态标签类型
 */
const getApplyStatusTagText = (
  key: number
): '' | 'success' | 'danger' | 'info' => {
  if (key === 5) return 'success'
  if ([2, 4].includes(key)) return 'danger'
  if ([1, 3].includes(key)) return ''
  return 'info'
}

/**
 * 获取审批状态文本
 */
const getApplyStatusText = (key: number): string => {
  const statusMap: Record<number, string> = {
    '-1': '待提交',
    1: '校验中',
    2: '校验失败',
    3: '审核中',
    4: '审核失败',
    5: '审核通过',
    6: '取消',
  }
  return statusMap[key] || '未知状态'
}

/**
 * 获取操作类型文本
 */
const getOperateTypeText = (item: LogRecord): string => {
  if (item.insStatus === 1) {
    const operateTypeMap: Record<number, string> = {
      1: '创建',
      2: '编辑',
      3: '删除',
      4: '禁用',
    }
    return operateTypeMap[item.operateType] || ''
  } else {
    if ([1, 2].includes(item.insStatus)) {
      return '校对'
    } else if ([3, 4, 5].includes(item.insStatus)) {
      return '审批'
    }
  }
  return ''
}

/**
 * 获取会签标签类型
 */
const getApplyTagTypeText = (
  insStatus: number,
  item: ApplyUser
): '' | 'success' | 'danger' | 'info' => {
  if (insStatus > 3) {
    const statusMap: Record<number, '' | 'success' | 'danger' | 'info'> = {
      4: 'danger',
      5: 'success',
    }
    return statusMap[item.status || 0] || ''
  } else {
    const statusMap: Record<number, '' | 'success' | 'danger' | 'info'> = {
      1: 'info',
      2: 'danger',
      3: 'success',
    }
    return statusMap[item.status || 0] || ''
  }
}

/**
 * 获取星期几文本
 */
const getDayOfWeekText = computed(() => {
  return (date: string) => {
    return getDayOfWeek(date)
  }
})

/**
 * 获取值文本
 */
const getValueText = (row: any, key: string): string => {
  if (row.insAttrName === '指令类型') {
    return getInsTypeUtil(row[key])
  } else if (row.insAttrName === '指令分组') {
    const findGroup = idGroupMaps.value[row[key]]
    return findGroup?.groupInfo || ''
  } else {
    return row[key] || ''
  }
}

/**
 * 显示指令详情
 */
const handleShowInstructionDetails = (row: Instruction, logs: LogRecord[]) => {
  insDetails.value = cloneDeep(row)
  logList.value = logs
  visible.value = true
}

onMounted(() => {
  eventbus.$on('showInstructionDetails', handleShowInstructionDetails)
})

onUnmounted(() => {
  eventbus.$off('showInstructionDetails')
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  margin-top: 10vh !important;

  .el-dialog__header {
    height: 38px;
  }

  .el-dialog__body {
    padding: 10px 20px;
    height: calc(80vh - 20px - 70px);
    overflow-y: auto;

    .top-line {
      position: absolute;
      top: 60px;
      left: 50px;
      width: calc(100% - 100px);
      border-bottom: 1px solid var(--border-dark);
    }

    .el-descriptions {
      margin: 0 20px;
      padding: 0 10px;
    }

    .log-container {
      margin: 10px 20px;
      padding: 0 10px;

      .log-title {
        font-size: 16px;
        font-weight: 600;
        color: var(--text-primary);
        margin-bottom: 10px;
      }

      .log-item {
        border-bottom: 1px solid var(--border-dark);
        padding-bottom: 8px;
        margin-bottom: 15px;

        &:last-child {
          border-bottom: none;
        }

        .operate-type {
          span {
            color: var(--text-regular);
            font-weight: 600;
          }
        }

        .date {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;

          .date-left {
            display: flex;
            align-items: center;
            gap: 4px;

            .el-icon {
              color: var(--primary-color);
              font-size: 12px;
            }
          }

          .date-right {
            color: var(--primary-color);
            background-color: var(--primary-color-9);
            padding: 0 9px;
            border-radius: 2px;
          }
        }

        .table-and-image {
          position: relative;
          min-height: 60px;

          .el-table {
            min-width: 380px;
            max-width: 580px;

            :deep(.el-table__cell) {
              padding: 2px;
              font-size: 12px;
            }

            :deep(.el-table__header-wrapper) {
              background-color: var(--fill-base);
            }
          }

          .check-approve {
            .row-header {
              display: flex;
              margin-bottom: 6px;
              color: var(--primary-color);

              span:nth-child(1) {
                display: block;
                width: 80px;
                margin-right: 48px;
              }
            }

            .row-user {
              display: flex;
              margin-bottom: 6px;

              .row-result-title {
                display: block;
                width: 80px;
                margin-right: 36px;
              }

              .row-user-container {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
              }
            }

            .row-result,
            .row-description {
              margin-bottom: 6px;
              display: flex;

              span:nth-child(1) {
                display: block;
                width: 80px;
                margin-right: 36px;
              }
            }
          }
        }
      }
    }

    .el-tag {
      padding: 0 12px;
    }
  }
}
</style>
