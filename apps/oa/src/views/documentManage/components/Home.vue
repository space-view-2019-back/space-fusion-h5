<template>
  <div class="document-management h-full">
    <!-- Header Banner -->

    <!-- Status Cards -->
    <div class="status-cards">
      <div class="status-card" @click="handleClick('待我处理')">
        <div>
          <p class="status-label">待我处理</p>
          <p class="status-count">{{ waitCount }}</p>
        </div>
        <div class="icon-box teal-icon">
          <svg
            class="icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
        </div>
      </div>

      <div class="status-card" @click="handleClick('我已处理')">
        <div>
          <p class="status-label">我已处理</p>
          <p class="status-count">{{ completeCount }}</p>
        </div>
        <div class="icon-box blue-icon">
          <svg
            class="icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
            />
          </svg>
        </div>
      </div>

      <div class="status-card" @click="handleClick('抄送我的')">
        <div>
          <p class="status-label">抄送我的</p>
          <p class="status-count">{{ ccCount }}</p>
        </div>
        <div class="icon-box red-icon">
          <svg
            class="icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
      </div>
    </div>

    <!-- Document Management Section -->
    <div class="section">
      <div class="section-header">
        <h2 class="section-title">发文 / 传阅</h2>
      </div>
      <div class="section-content">
        <div class="menu-item" @click="handleClick('发文申请')">
          <div class="icon-box red-icon">
            <el-icon size="15"><Postcard /></el-icon>
          </div>
          <span class="menu-text">发文申请</span>
        </div>
        <div class="menu-item" @click="handleClick('传阅申请')">
          <div class="icon-box yellow-icon">
            <el-icon size="15"><Tickets /></el-icon>
          </div>
          <span class="menu-text">传阅申请</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Memo, Postcard, Tickets } from '@element-plus/icons-vue'

import { onMounted, ref, watch } from 'vue'

import { eventbus as Bus } from '@monorepo/utils'

import {
  getCompleteCountApi,
  getWaitCountApi,
  handleCcCountApi,
} from '@/api/oa-official-manage/documentManage'
import { useAppStore, useUserStore } from '@/store'

const props = withDefaults(
  defineProps<{
    activeTab?: string
  }>(),
  {
    activeTab: '',
  }
)

watch(
  () => props.activeTab,
  () => {
    if (props.activeTab === '首页') {
      getList()
    }
  }
)

const App = useAppStore()

const emit = defineEmits(['handleClick'])
const User = useUserStore()

const handleClick = (type: string) => {
  emit('handleClick', type)
}

// 已处理
const completeCount = ref(0)
const getCompleteCount = async () => {
  if (!App.systemId || !User.userInfo?.userId) return
  const res = await getCompleteCountApi({
    systemId: App.systemId,
    loginId: User.userInfo?.userId,
  })
  if (res.status) {
    completeCount.value = res.info
  }
}

// 待处理
const waitCount = ref(0)
const getWaitCount = async () => {
  if (!App.systemId || !User.userInfo?.userId) return
  const res = await getWaitCountApi({
    systemId: App.systemId,
    loginId: User.userInfo?.userId,
  })
  if (res.status) {
    waitCount.value = res.info
  }
}

// 抄送我的
const ccCount = ref('0')
const getCcCount = async () => {
  if (!App.systemId || !User.userInfo?.userId) return
  const res = await handleCcCountApi({
    systemId: App.systemId,
    loginId: User.userInfo?.userId,
  })
  if (res.status) {
    ccCount.value = res.info
  }
}

const getList = () => {
  getCompleteCount()
  getWaitCount()
  getCcCount()
}

onMounted(() => {
  getList()

  Bus.$on('submitSuccess', () => {
    getList()
  })
})
</script>

<style lang="scss" scoped>
.document-management {
  padding: 1rem;
  overflow: hidden;
  font-family: 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
  background-color: var(--base-bg-color);
  border: 1px solid var(--border-color);
  border-bottom-right-radius: var(--tab-radius);
  // 下圆角
  border-bottom-left-radius: var(--tab-radius);

  // Status cards container
  .status-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  // Status card
  .status-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    cursor: pointer;
    background-color: var(--border-color);
    border-radius: 0.5rem;
    box-shadow: 0 2px 12px rgb(0 0 0 / 4%);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 15px rgb(0 0 0 / 8%);
      transform: translateY(-2px);
    }

    .status-label {
      margin-bottom: 0.25rem;
      font-size: var(--text-12);
      color: var(--active-text-color);
    }

    .status-count {
      font-size: var(--text-20);
      font-weight: bold;
    }
  }

  // Icon boxes
  .icon-box {
    padding: 0.75rem;
    border-radius: 0.5rem;

    .icon {
      width: 1.5rem;
      height: 1.5rem;
      color: white;
    }
  }

  .teal-icon {
    background-color: #38b2ac;
  }

  .blue-icon {
    background-color: #4299e1;
  }

  .red-icon {
    background-color: #f56565;
  }

  .yellow-icon {
    background-color: #ecc94b;
  }

  // Section container
  .section {
    margin-bottom: 1.5rem;
    background-color: var(--base-bg-color);
    border-radius: 0.5rem;

    .section-header {
      padding: 1rem;
      border-bottom: 1px solid var(--border-color);

      .section-title {
        font-size: 1.125rem;
      }
    }

    .section-content {
      display: flex;
      gap: 1rem;
      padding: 1rem;
    }
  }

  // Menu item
  .menu-item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    margin-right: 2rem;
    cursor: pointer;
    background-color: var(--base-bg-color);
    border: 1px solid var(--border-color);
    border-radius: 0.5rem;
    transition: all 0.2s ease;

    &:hover {
      background-color: var(--border-color);
    }

    .menu-text {
      width: 100%;
      margin-top: 1.5rem;
      color: var(--active-text-color);
      text-align: center;
    }
  }
}
</style>
