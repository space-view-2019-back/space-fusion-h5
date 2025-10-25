<template>
  <div
    class="relative flex h-screen w-screen items-stretch bg-(--bg-page)"
    v-if="!sysCode"
  >
    <img
      :src="isDark ? logoUrl : logoDarkUrl"
      alt="千星视界"
      class="absolute top-6 left-6 z-10 w-20"
    />

    <div
      class="absolute top-4 right-2 z-10 ml-auto inline-flex h-[37px] items-center justify-start gap-3"
    >
      <div class="flex flex-1 flex-col items-start justify-start gap-0.5">
        <div class="self-stretch text-sm tracking-wide text-(--text-primary)">
          <span>{{ userStore.userInfo?.username || '未知用户' }}</span>
          <span
            v-if="userStore.userInfo?.superAdmin"
            class="text-xs text-(--primary-color)"
          >
            （管理员）
          </span>
        </div>
        <div
          class="min-w-14 self-stretch text-xs tracking-wide whitespace-nowrap text-(--text-regular)"
        >
          {{ userStore.userInfo?.position || '未知职位' }}
        </div>
      </div>
      <Popover placement="bottom-end" :trigger="isMobile ? 'click' : 'hover'">
        <template #reference>
          <!-- <img class="h-full w-[37px] p-1" :src="avatarUrl" /> -->
          <img
            v-if="userStore.userInfo?.avatar"
            :src="userStore.userInfo?.avatar"
            class="h-[37px] w-[37px] cursor-pointer rounded-full"
          />
          <div
            v-else
            class="flex h-[37px] w-[37px] cursor-pointer items-center justify-center rounded-full bg-(--primary-color) text-sm font-bold text-(--text-primary)"
          >
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
        </template>
        <template #default>
          <Button class="w-full" text @click="handleLogout">退出系统</Button>
        </template>
      </Popover>
    </div>

    <!-- 中间 -->
    <div
      class="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-left"
    >
      <div class="login-background absolute top-0 left-0 size-full"></div>
      <div
        class="absolute inline-flex flex-col items-start justify-start gap-12 bg-gradient-to-b from-[var(--fill-base)] to-[var(--fill-base)] shadow-[0px_0px_8px_0px_rgba(127,160,238,0.6)]"
        :class="{
          'top-0 z-0 h-full w-full px-[1rem] py-[8rem]': isMobile,
          'top-1/2 left-1/2 z-10 h-3/4 w-[485px] -translate-x-1/2 -translate-y-1/2 rounded-2xl px-[23px] py-[46px]':
            !isMobile,
        }"
      >
        <div class="mx-[23px] flex flex-col items-start justify-center gap-2">
          <div class="text-4xl font-bold tracking-wide text-(--text-primary)">
            欢迎
          </div>
          <div
            class="tracking-wide text-(--text-regular)"
            :class="{
              'text-xs': isMobile,
              'text-sm': !isMobile,
            }"
          >
            选择一个平台开始
          </div>
        </div>
        <div
          class="flex shrink grow basis-0 flex-col items-center justify-start gap-4 self-stretch overflow-y-auto"
        >
          <div
            v-for="(app, index) in apps"
            :key="index"
            class="relative inline-flex h-[76px] cursor-pointer items-center justify-between self-stretch rounded-lg border-b border-(--border-dark) px-[23px] transition-colors duration-200 hover:bg-(--fill-dark)"
            @click="handleSelectSystem(app)"
          >
            <div
              class="flex items-center justify-start"
              :class="{
                'gap-2': isMobile,
                'gap-4': !isMobile,
              }"
            >
              <div
                v-html="app.svg"
                class="flex size-20 items-center justify-center"
                :class="{
                  'scale-75': isMobile,
                  'scale-100': !isMobile,
                }"
              ></div>
              <div
                class="inline-flex h-[58px] flex-col items-start justify-center gap-1 px-4 py-2.5 select-none"
              >
                <div class="text-sm tracking-wide text-(--text-primary)">
                  {{ app.name }}
                </div>
                <div class="text-xs tracking-wide text-(--text-regular)">
                  {{ app.description }}
                </div>
              </div>
            </div>
            <el-icon size="24px">
              <Right />
            </el-icon>
            <div
              class="absolute -bottom-2 left-[14px] h-px w-[calc(100%-28px)] bg-(--form-border) opacity-50"
              v-if="isMobile && index < apps.length - 1"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- WebSocket 消息推送 -->
  <WebSocket
    page-name="[全局消息]"
    url="socket/global"
    hideUUID
    @on-w-s-message="onWSMessage"
  />
</template>

<script setup lang="ts">
import { Right } from '@element-plus/icons-vue'

import { computed, onBeforeMount, ref } from 'vue'

import { useRoute } from 'vue-router'

import { ElIcon, ElMessage } from 'element-plus'

import { getToken } from '@monorepo/auth'
import { Button, Popover, WebSocket } from '@monorepo/ui'
import { isMobileDevice, sleep } from '@monorepo/utils'

import { assignListApi, SystemVo } from '@/api/sat-basic/System'
import logoDarkUrl from '@/assets/images/logo-dark.png'
import logoUrl from '@/assets/images/logo.png'
import { ThemeEnum } from '@/enums/ThemeEnum'
import { useThemeStore, useUserStore } from '@/store'

const userStore = useUserStore()
const apps = ref<SystemVo[]>([])
const isDark = computed(() => useThemeStore().theme === ThemeEnum.DARK)
const isMobile = ref(isMobileDevice())

window.addEventListener('resize', () => {
  isMobile.value = isMobileDevice()
})

/**
 * 获取系统分配列表
 * @description 调用API获取用户可访问的系统列表，如果URL中有sysCode参数则自动选择对应系统
 */
async function getAssignList() {
  const { status, info } = await assignListApi()
  if (status) {
    apps.value = info

    try {
      if (sysCode.value) {
        const target = apps.value.filter(
          (item) => item.sysCode == sysCode.value
        )
        if (target[0]) {
          await handleSelectSystem(target[0])
        }
      }
    } catch (error) {
      alert('error: ' + JSON.stringify(error))
    }
  }
}

const sysCode = ref('')
onBeforeMount(async () => {
  const route = useRoute()
  if (route?.params?.sysCode) {
    sysCode.value = route.params.sysCode as string
  }
  await getAssignList()
})

/**
 * 系统URL映射配置
 * @description 开发环境下各系统对应的环境变量URL配置
 */
const SYSTEM_URL_MAP: Record<string, string> = {
  'space-cloud-office-platform': `${import.meta.env.VITE_OA_URL}/sf-oa/#/`,
  insight: `${import.meta.env.VITE_INSIGHT_URL}/sf-insight/#/`,
  'space-cloud-satellite': `${import.meta.env.VITE_SAT_MANAGER_URL}/sf-sat/#/`,
  'space-fusion-production-planning': `${import.meta.env.VITE_PLAN_MANAGER_URL}/sf-plan/#/`,
  'space-cloud-wfms': `${import.meta.env.VITE_WORK_FLOW_URL}/sf-wfms/#/`,
}

/**
 * 处理系统选择
 * @description 根据选择的系统构建跳转URL，支持开发环境和生产环境的不同URL构建方式
 * @param app 选择的系统信息
 */
const handleSelectSystem = async (app: SystemVo) => {
  const systemId = app.id as string
  const token = getToken()

  if (!token) {
    console.error('Token不存在，无法跳转到系统')
    return
  }

  const tokenParam = `token=${encodeURIComponent(token)}`
  const systemIdParam = `systemId=${systemId}`
  const queryParams = `${tokenParam}&${systemIdParam}`

  let targetUrl: string

  if (import.meta.env.DEV) {
    // 开发环境：使用环境变量配置的URL
    const baseUrl = SYSTEM_URL_MAP[app.sysCode]
    if (!baseUrl) {
      console.error(`未找到系统 ${app.sysCode} 的URL配置`)
      return
    }
    targetUrl = `${baseUrl}?${queryParams}`
    console.log(`跳转到系统 ${app.sysCode}:`, targetUrl)
  } else {
    // 生产环境：使用系统配置的URL
    targetUrl = `${window.location.origin}${app.url}/#/?${queryParams}`
  }

  window.location.href = targetUrl
}

/**
 * 处理用户退出登录
 * @description 调用用户store的logout方法执行退出登录操作
 */
const handleLogout = () => {
  userStore.logout()
}

/**
 * 处理WebSocket消息
 * @description 监听WebSocket推送的全局消息，当收到权限变更消息时刷新页面
 * @param msg WebSocket消息对象
 */
const onWSMessage = async (msg: { content: string; type: number }) => {
  if (msg?.type === 1) {
    await sleep(1000)
    ElMessage.success('权限发生变更，即将开始刷新页面')
    await sleep(1000)
    window.location.reload()
  }
}
</script>

<style lang="scss" scoped>
.bg-left {
  .login-background {
    background: linear-gradient(
      154deg,
      #07070915 30%,
      hsl(212deg 100% 45% / 20%) 48%,
      #07070915 64%
    );
    filter: blur(100px);
  }
}
</style>
