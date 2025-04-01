<template>
  <div>
    <div
      class="node-item flex flex-col pb-8"
      v-for="(activity, index) in activities"
      :key="index"
    >
      <div class="flex gap-8">
        <!-- 头像 -->
        <div class="relative">
          <img
            v-if="activity.avatar"
            :src="activity.avatar"
            alt=""
            class="h-[48px] w-[48px] rounded-2xl"
          />
          <div
            v-else
            class="flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-(--primary-color-9) text-lg text-(--primary-color)"
          >
            {{ activity.name.slice(-1) }}
          </div>
          <SvgIcon
            class="absolute right-0 bottom-0"
            :icon-class="
              statusIconMap[activity.status as keyof typeof statusIconMap]
            "
            size="16"
          />
        </div>
        <!-- 内容 -->
        <div class="flex flex-1 flex-col">
          <!-- 发起申请 -->
          <div v-if="activity.status === 'initiate'">
            <div class="text-(--text-primary)">发起申请</div>
            <div class="text-(--text-regular)">{{ activity.name }}</div>
          </div>
          <!-- 添加评论 -->
          <div v-else-if="activity.status === 'comment'">
            <div class="text-(--text-regular)">
              <span class="text-(--primary-color)">{{ activity.name }}</span>
              <span class="ml-4 text-(--text-primary)">添加评论</span>
            </div>
            <div
              class="mt-1 rounded bg-(--fill-base) p-2 text-(--text-regular)"
            >
              {{ activity.content }}
            </div>
          </div>
          <!-- 抄送 -->
          <div v-else-if="activity.status === 'cc'">
            <div class="text-(--text-primary)">抄送人</div>
            <div class="text-(--text-regular)">
              抄送{{ activity.cc!.length }}人
            </div>
            <div class="mt-4 flex flex-wrap gap-6">
              <img
                v-for="(cc, index) in 20"
                :src="avatarUrl"
                :key="index"
                alt=""
                class="h-[36px] w-[36px] rounded-2xl"
              />
            </div>
          </div>
          <!-- 其他情况 -->
          <div v-else>
            <div class="text-(--text-primary)">
              {{ activity.position }}
            </div>
            <div class="flex text-(--text-regular)">
              <span>{{ activity.name }}</span>
              <span>
                （{{ statusMap[activity.status as keyof typeof statusMap] }}）
              </span>
            </div>
          </div>
        </div>
        <!-- 时间 -->
        <div class="absolute top-0 right-0 text-(--text-regular)">
          {{ activity.timestamp }}
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import ccUrl from '@/assets/images-oa/cc.png'
import avatarUrl from '@/assets/images/avatar.png'

const statusMap = {
  initiate: '发起申请',
  comment: '添加评论',
  agree: '已同意',
  reject: '已拒绝',
  wait: '等待中',
}

const statusIconMap = {
  initiate: 'initiate',
  comment: 'comment',
  agree: 'agree',
  reject: 'reject2',
  wait: 'wait',
}

const activities = [
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '刘华',
    position: '',
    status: 'initiate',
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '王小明',
    position: '公司级培训授课人',
    status: 'agree',
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: '',
    name: '曾浩',
    position: '公司级培训考核人',
    status: 'agree',
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '小王',
    position: '',
    status: 'comment',
    content: '有事已请假',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '小庄',
    position: '部门级培训授课人考核人',
    status: 'reject',
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '小庄',
    position: '部门级培训授课人考核人',
    status: 'wait',
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: ccUrl,
    name: '',
    position: '部门级培训授课人考核人',
    status: 'cc', // 抄送
    cc: [avatarUrl, avatarUrl],
    content: '',
  },
  {
    timestamp: `2025-03-24 20:46:00`,
    avatar: avatarUrl,
    name: '小庄',
    position: '部门级培训授课人考核人',
    status: 'wait',
    content: '',
  },
]
</script>

<style lang="scss" scoped>
.node-item {
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 48px;
    left: 24px;
    width: 1px;
    height: calc(100% - 48px);
    background-color: var(--border-dark);
  }
  &:last-child::before {
    display: none;
  }
}
</style>
