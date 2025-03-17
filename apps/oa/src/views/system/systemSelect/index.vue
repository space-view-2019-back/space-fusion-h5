<template>
  <div class="relative flex h-screen w-screen items-stretch">
    <img
      :src="logoUrl"
      alt="千星视界"
      class="absolute top-6 left-6 z-10 w-20"
    />
    <div
      class="absolute top-4 right-2 z-10 ml-auto inline-flex h-[37px] items-center justify-start gap-3"
    >
      <div class="flex flex-1 flex-col items-start justify-start gap-0.5">
        <div class="self-stretch text-sm tracking-wide text-[#e7eff9]">
          {{ userStore.userInfo?.username || '未知用户' }}
        </div>
        <div
          class="min-w-14 self-stretch text-xs tracking-wide whitespace-nowrap text-[#8e8e8e]"
        >
          {{ userStore.userInfo?.position || '未知职位' }}
        </div>
      </div>
      <Popover placement="bottom-end" trigger="hover">
        <template #reference>
          <img class="h-full w-[37px] p-1" :src="avatarUrl" />
        </template>
        <template #default>
          <Button text @click="handleLogout">退出系统</Button>
        </template>
      </Popover>
    </div>
    <!-- 中间 -->
    <div
      class="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-left"
    >
      <div class="login-background absolute top-0 left-0 size-full"></div>
      <div
        class="absolute top-1/2 left-1/2 z-10 inline-flex h-3/4 w-[485px] -translate-x-1/2 -translate-y-1/2 flex-col items-start justify-start gap-12 rounded-2xl bg-gradient-to-b from-[#131519] to-[#131519] p-[46px] shadow-[0px_0px_8px_0px_rgba(11,23,39,1.00)]"
      >
        <div class="flex flex-col items-start justify-center gap-2">
          <div class="text-4xl tracking-wide text-[#e7eff9]">欢迎</div>
          <div class="text-sm tracking-wide text-[#8e8e8e]">
            选择一个应用程序开始
          </div>
        </div>
        <div
          class="flex shrink grow basis-0 flex-col items-center justify-start gap-5 self-stretch overflow-y-auto"
        >
          <div
            v-for="app in apps"
            :key="app.id"
            class="inline-flex h-[76px] cursor-pointer items-center justify-between self-stretch rounded-lg border-b border-[#333539] transition-colors duration-200 hover:bg-[#1c1e23]"
            @click="handleSelectSystem(app)"
          >
            <div class="flex items-center justify-start gap-4">
              <div v-html="app.svg" class="size-20"></div>
              <div
                class="inline-flex h-[58px] flex-col items-start justify-center gap-1 py-2.5 select-none"
              >
                <div class="text-sm tracking-wide text-[#e7eff9]">
                  {{ app.name }}
                </div>
                <div class="text-xs tracking-wide text-[#8e8e8e]">
                  {{ app.description }}
                </div>
              </div>
            </div>
            <SvgIcon class="mr-3" icon-class="arrow-right" size="24" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'

import { useRouter } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Popover } from '@monorepo/ui'

import { assignListApi, SystemVo } from '@/api/sat-basic/System'
import avatarUrl from '@/assets/images/avatar.png'
import logoUrl from '@/assets/images/logo.png'
import router from '@/router'
import { useAppStore, usePermissionStore, useUserStore } from '@/store'

const userStore = useUserStore()
const permissionStore = usePermissionStore()
const apps = computed(() => appStore.systemList)
const appStore = useAppStore()

const handleSelectSystem = async (app: SystemVo) => {
  appStore.setSystemId(app.id as string)
  await permissionStore.updateRoutes()
  console.log(app.url)
  console.log(router.getRoutes())

  router.push(app.url as string)
}

const handleLogout = () => {
  userStore.logout()
}

const getSystemList = async () => {
  const { status, info } = await assignListApi()
  if (status) {
    const apps = info.map((item) => ({
      ...item,
      id: String(item.id),
    }))
    appStore.setSystemList(apps)
  }
}

onMounted(() => {
  getSystemList()
})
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
