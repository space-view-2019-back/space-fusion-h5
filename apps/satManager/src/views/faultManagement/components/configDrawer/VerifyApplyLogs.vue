<template>
  <div class="w-full">
    <TimeLine v-loading="loading">
      <TimerLineItem v-for="(item, index) in logList" :key="index">
        <template #dot>
          <div class="avatar">
            <div class="avatar-img">{{ item.user?.slice(0, 1) }}</div>
            <img class="status-icon" :src="getSrc(item.applyStatus)" alt="" />
          </div>
        </template>
        <div class="w-full">
          <div class="title">
            <span>{{ item.title }}</span>
            <div class="time">{{ item.createTime }}</div>
          </div>
          <div class="content">
            <div class="userinfo">
              <Tag size="small" effect="plain">{{ item.user }}</Tag>
              <div class="applyStatusDesc">{{ item.applyStatusDesc }}</div>
              <div class="transmitUser" v-if="item.transmitUser">
                转交给{{ item.transmitUser }}
              </div>
            </div>
          </div>
          <div class="description" v-if="item.description">
            描述：{{ item.description }}
          </div>
        </div>
      </TimerLineItem>
    </TimeLine>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'

import { Tag, TimeLine, TimerLineItem } from '@monorepo/ui'

import { queryApplyLog } from '@/api/sat-basic/WatchRuleModel'
import errorUrl from '@/assets/images/error.png'
import successUrl from '@/assets/images/success.png'
import { useFaultManagementStore } from '@/store/faultManagement'
import { useUserStore } from '@/store/modules/user'

const FMStore = useFaultManagementStore()
const userStore = useUserStore()
const userIdNicknameMaps = computed(() => userStore.idNicknameMap)
const loading = ref(false)
const logList = ref<any[]>([])

onMounted(() => {
  getLogList()
})

const getLogList = async () => {
  loading.value = true
  const flowMainData = FMStore.flowMainData
  const { versionId } = Object.values(flowMainData)[0] as any
  const { status, info } = await queryApplyLog(versionId)
  loading.value = false
  if (status) {
    logList.value = processLog(info)
  }
}
const processLog = (logList: any) => {
  return logList.map((item: any) => {
    const {
      id,
      operateType,
      createTime,
      createUserId,
      applyStatus,
      transmitUserId,
      description,
    } = item
    const user = userIdNicknameMaps.value[createUserId]
    const transmitUser = userIdNicknameMaps.value[transmitUserId]
    const title = getOperateType(operateType)
    const applyStatusDesc = getApplyStatus(applyStatus)
    return {
      id,
      title,
      createTime,
      user,
      applyStatusDesc,
      transmitUser,
      description,
      applyStatus,
      success: true,
    }
  })
}

const getSrc = (applyStatus: number) => {
  if ([2, 4].includes(applyStatus)) return errorUrl
  return successUrl
}
const getOperateType = (operateType: number) => {
  switch (operateType) {
    case 1:
      return '添加'
    case 2:
      return '修改'
    case 3:
      return '删除'
    case 4:
      return '禁用'
    case 5:
      return '启用'
    case 6:
      return '撤销'
    case 7:
      return '审批转交'
    case 8:
      return '校验'
    case 9:
      return '审核'
    default:
      return '未知操作'
  }
}
const getApplyStatus = (applyStatus: number) => {
  switch (applyStatus) {
    case -1:
      return '待提交'
    case 1:
      return '校对中'
    case 2:
      return '校对失败'
    case 3:
      return '审核中'
    case 4:
      return '审核失败'
    case 5:
      return '审核通过'
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-timeline-item) {
  padding: 4px 10px;
  border: 1px solid transparent;
  // &:hover {
  //   background-color: var(--bg-hover);
  // }
  .avatar {
    position: relative;
    width: 40px;
    height: 40px;

    .avatar-img {
      width: 40px;
      height: 40px;
      line-height: 40px;
      font-size: 18px;
      text-align: center;
      border-radius: 10px;
      background-color: var(--primary-color);
      overflow: hidden;
    }
    .status-icon {
      // background-color: var(--bg-white);
      border-radius: 50%;
      width: 14px;
      height: 14px;
      position: absolute;
      right: -6px;
      bottom: -2px;
    }
  }
  .el-timeline-item__tail {
    top: 48px;
    left: 30px;
    height: calc(100% - 46px);
  }
  .title {
    display: flex;
    width: 100%;
    justify-content: space-between;
    margin-left: 12px;
    .time {
      color: var(--text-regular);
    }
  }
}

:deep(.el-timeline-item__wrapper) {
  padding-left: 42px;
}
.label {
  color: var(--text-regular);
  margin-right: 36px;
}
.content {
  margin-left: 12px;
  .userinfo {
    display: flex;
    align-items: center;
    .el-tag {
      margin-right: 12px;
    }
    .applyStatusDesc,
    .transmitUser {
      margin-right: 12px;
    }
  }
}
.description {
  color: var(--text-regular);
  margin-left: 12px;
  line-height: 1.5; /* 设置较小的行高值 */
  word-wrap: break-word; /* 允许长单词或URL换行 */
}
.operate-item {
  margin-top: 12px;
  display: flex;
}
</style>
