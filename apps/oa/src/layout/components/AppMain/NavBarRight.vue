<template>
  <div class="ml-auto inline-flex h-full items-center gap-4">
    <Button id="themeButton" text class="theme-button" @click="changeTheme">
      <svg-icon
        :icon-class="isDark ? 'moon' : 'sun'"
        color="var(--icon-primary)"
        size="16"
      />
    </Button>
    <Button
      text
      class="full-screen-button"
      @click="toggle"
      v-if="!appStore.isMobile"
    >
      <svg-icon
        icon-class="fullScreen"
        color="var(--icon-primary)"
        size="14"
        v-show="!isFullscreen"
      />
      <svg-icon
        icon-class="exit-full-screen"
        color="var(--icon-primary)"
        size="14"
        v-show="isFullscreen"
      />
    </Button>
    <!-- 切换文字大小 -->

    <Popover
      placement="bottom"
      :width="48"
      :trigger="appStore.isMobile ? 'click' : 'hover'"
    >
      <template #default>
        <div class="flex flex-col gap-4">
          <div>
            <ul class="m-0 flex list-none flex-col p-0">
              <li
                v-for="member in fontSizeList"
                :key="member.value"
                :class="{
                  'text-(--primary-color)': member.value === currenFontSize,
                }"
                class="cursor-pointer rounded p-2 text-center hover:bg-(--fill-dark)"
                @click="selectFontSize(member)"
              >
                {{ member.name }}
              </li>
            </ul>
          </div>
        </div>
      </template>
      <template #reference>
        <Button text class="full-screen-button">
          <svg-icon
            icon-class="font-size"
            color="var(--icon-primary)"
            size="14"
          />
        </Button>
      </template>
    </Popover>

    <Button
      v-if="false"
      text
      class="bell-button"
      @mouseover="isHoveredBell = true"
      @mouseleave="isHoveredBell = false"
    >
      <svg-icon
        icon-class="smallBell"
        color="var(--icon-primary)"
        size="16"
        :class="isHoveredBell ? 'animate__animated animate__swing' : ''"
      />
    </Button>

    <Popover
      popperClass="nav-logout-popover"
      placement="bottom-end"
      :width="200"
      trigger="click"
    >
      <template #default>
        <div class="flex border-b border-(--border-dark) pt-2 pb-3">
          <!-- <img src="@/assets/images/avatar.png" class="inline-block h-9 w-9" /> -->
          <img
            v-if="userStore.userInfo?.avatar"
            :src="userStore.userInfo?.avatar"
            class="h-9 w-9 cursor-pointer rounded-full"
          />
          <div
            v-else
            class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-(--primary-color) font-bold text-(--text-white)"
          >
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
          <div class="logout-right overflow-hidden transition-all duration-300">
            <div class="mt-0 flex flex-1 flex-nowrap justify-between">
              <span
                class="ml-2 truncate text-xs whitespace-nowrap text-(--text-primary)"
              >
                <span>{{ userStore.userInfo?.username || '未知用户' }}</span>
                <span
                  v-if="!userStore.userInfo?.commonUser"
                  class="text-(--primary-color)"
                >
                  （管理员）
                </span>
              </span>
            </div>
            <div
              class="ml-2 w-40 origin-left scale-[0.75] overflow-hidden leading-4 whitespace-nowrap text-(--text-placeholder)"
            >
              {{ userStore.userInfo?.position || '未知职位' }}
            </div>
          </div>
        </div>
        <Button class="w-full" text @click="logout">
          <svg-icon
            icon-class="logout"
            color="var(--icon-primary)"
            size="14px"
          />
          <span class="ml-2">退出系统</span>
        </Button>
      </template>
      <template #reference>
        <div class="relative">
          <img
            v-if="userStore.userInfo?.avatar"
            :src="userStore.userInfo?.avatar"
            class="h-9 w-9 cursor-pointer rounded-full"
          />
          <div
            v-else
            class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-(--primary-color) font-bold text-(--text-white)"
          >
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
          <div
            v-if="!userStore.userInfo?.commonUser"
            class="absolute -right-[2px] -bottom-[2px] h-3 w-3 rounded-full"
            :class="{
              'bg-[#279bd8]': !userStore.userInfo?.commonUser,
            }"
          ></div>
        </div>
      </template>
    </Popover>
  </div>
</template>

<script lang="ts" setup>
import { useFullscreen } from '@vueuse/core'

import { computed, onMounted, ref } from 'vue'

import { clearToken, redirectToAuthCenter } from '@monorepo/auth'
import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Popover } from '@monorepo/ui'

import { ThemeEnum } from '@/enums/ThemeEnum'
import { useAppStore, useThemeStore, useUserStore } from '@/store'

const userStore = useUserStore()
const themeStore = useThemeStore()
const appStore = useAppStore()
const { isFullscreen, toggle } = useFullscreen()

const isDark = computed(() => themeStore.theme === ThemeEnum.DARK)
const changeTheme = () => {
  themeStore.changeTheme(isDark.value ? ThemeEnum.LIGHT : ThemeEnum.DARK)
}

/**
 * 切换文字大小
 */
const fontSizeList = [
  { name: '默认', value: '12px' },
  { name: '大', value: '14px' },
]
const currenFontSize = computed(() => themeStore.fontSize)
const selectFontSize = (member: { name: string; value: string }) => {
  document.documentElement.style.setProperty('--font-size', member.value)
  themeStore.setFontSize(member.value)
}
onMounted(() => {
  document.documentElement.style.setProperty(
    '--font-size',
    currenFontSize.value
  )
})

const isHoveredBell = ref(false)

const logout = () => {
  /**
   * 开发环境centerUrl为import.meta.env.VITE_AUTH_CENTER_URL
   * 生产环境centerUrl为window.location.origin
   */
  const centerUrl =
    import.meta.env.VITE_APP_ENV === 'production'
      ? window.location.origin
      : import.meta.env.VITE_AUTH_CENTER_URL

  const systemId = appStore.systemId
  console.log('用户退出系统:', {
    centerUrl,
    systemId,
    currentUrl: window.location.href,
  })

  userStore
    .logout()
    .then(() => {
      console.log('退出系统成功，即将重定向到认证中心')
      clearToken()

      // 确保systemId存在
      if (!systemId) {
        console.warn('systemId未设置，可能导致重定向失败')
      }

      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: true,
        systemId: systemId,
      })
    })
    .catch((error) => {
      console.error('退出系统失败:', error)
      // 即使退出失败，也要清除本地token并重定向
      clearToken()
      redirectToAuthCenter(window.location.href, {
        centerUrl,
        isLogout: true,
        systemId: systemId,
      })
    })
}
</script>

<style lang="scss" scoped>
.theme-button {
  width: 32px;
  height: 32px;
  padding: 0;
  margin: 0;
  border-radius: 50%;

  &:hover {
    background-color: var(--border-dark) !important;
  }

  .svg-icon {
    transition: all 0.8s ease-in-out;
  }

  &:hover .svg-icon {
    transform: rotate(90deg);
  }
}

.full-screen-button {
  width: 32px;
  height: 32px;
  padding: 0;
  margin: 0;
  border-radius: 50%;

  &:hover {
    background-color: var(--fill-dark) !important;
  }

  .svg-icon {
    transition: all 0.3s ease;
  }

  &:hover .svg-icon {
    transform: scale(1.1);
  }
}

.bell-button {
  width: 32px;
  height: 32px;
  padding: 0;
  margin: 0;
  border-radius: 50%;

  &:hover {
    background-color: var(--fill-dark) !important;
  }
}
</style>

<style lang="scss">
.nav-logout-popover {
  .exit-button {
    justify-content: flex-start;
    width: 100% !important;
    height: 100% !important;
    color: var(--text-regular);
    background-color: transparent !important;

    .svg-icon {
      margin-right: 6px;
      fill: var(--text-regular);
    }

    &:hover {
      color: var(--text-primary) !important;
      background-color: var(--fill-dark) !important;

      .svg-icon {
        fill: var(--text-primary);
      }
    }
  }
}
</style>
