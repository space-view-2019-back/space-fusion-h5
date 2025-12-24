<template>
  <div class="navbar-right">
    <!-- 按钮：切换主题（深色/浅色） -->
    <Button
      circle
      id="themeButton"
      text
      class="theme-button"
      @click="changeTheme"
    >
      <svg-icon
        :icon-class="isDark ? 'moon' : 'sun'"
        color="var(--icon-primary)"
        size="16"
      />
    </Button>

    <!-- 按钮：切换全屏/退出全屏（仅桌面端） -->
    <Button
      circle
      text
      class="full-screen-button"
      @click="toggle"
      v-if="!appStore.isMobile"
    >
      <!-- 使用 lucide-vue-next 图标替换自定义 svg-icon -->
      <Expand :size="14" color="var(--icon-primary)" v-show="!isFullscreen" />
      <Shrink :size="14" color="var(--icon-primary)" v-show="isFullscreen" />
    </Button>

    <Popover
      placement="bottom"
      :width="48"
      :trigger="appStore.isMobile ? 'click' : 'hover'"
    >
      <template #default>
        <div class="font-size-popover">
          <div>
            <ul class="font-size-list">
              <li
                v-for="member in fontSizeList"
                :key="member.value"
                :class="{
                  active: member.value === currenFontSize,
                }"
                class="font-size-item"
                @click="selectFontSize(member)"
              >
                {{ member.name }}
              </li>
            </ul>
          </div>
        </div>
      </template>
      <template #reference>
        <!-- 按钮：字体大小设置（打开字体大小选择） -->
        <Button circle text class="full-screen-button">
          <svg-icon
            icon-class="font-size"
            color="var(--icon-primary)"
            size="14"
          />
        </Button>
      </template>
    </Popover>

    <!-- <Popover
      popperClass="nav-logout-popover"
      placement="bottom-end"
      :width="200"
      trigger="click"
    >
      <template #default>
        <div class="user-info">
          <div v-if="userStore.userInfo?.avatar" class="avatar-placeholder">
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
          <div v-else class="avatar-placeholder">
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
          <div class="user-details">
            <div class="user-name-row">
              <span class="username">
                <span>{{ userStore.userInfo?.username || '未知用户' }}</span>
              </span>
            </div>
            <div class="user-position">
              {{ userStore.userInfo?.position || '未知职位' }}
            </div>
          </div>
        </div>
        <Button class="logout-button" text @click="logout">
          <svg-icon
            icon-class="logout"
            color="var(--icon-primary)"
            size="14px"
          />
          <span class="ml-2">退出系统</span>
        </Button>
      </template>
      <template #reference>
        <div class="avatar-container">
          <div v-if="userStore.userInfo?.avatar" class="avatar-placeholder">
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
          <div v-else class="avatar-placeholder">
            {{ userStore.userInfo?.username?.slice(0, 1) }}
          </div>
        </div>
      </template>
    </Popover> -->
  </div>
</template>

<script lang="ts" setup>
import { useFullscreen } from '@vueuse/core'
import { Expand, Shrink } from 'lucide-vue-next'

import { computed, onMounted, ref } from 'vue'

import { clearToken, redirectToAuthCenter } from '@monorepo/auth'
import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Popover } from '@monorepo/ui'

import { ThemeEnum } from '../../../enums/ThemeEnum'
import { useAppStore, useThemeStore, useUserStore } from '@common/store'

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

const logout = () => {
  /**
   * 开发环境centerUrl为import.meta.env.VITE_AUTH_CENTER_URL
   * 生产环境centerUrl为window.location.origin
   */
  const env: Record<string, string> = (import.meta as any).env
  const centerUrl = env.PROD ? window.location.origin : env.VITE_AUTH_CENTER_URL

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
.navbar-right {
  margin-left: auto;
  display: inline-flex;
  height: 100%;
  align-items: center;
  gap: 16px;
}

.font-size-popover {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.font-size-list {
  margin: 0;
  display: flex;
  list-style: none;
  flex-direction: column;
  padding: 0;
}

.font-size-item {
  cursor: pointer;
  border-radius: 4px;
  padding: 8px;
  text-align: center;

  &:hover {
    background: var(--fill-dark);
  }

  &.active {
    color: var(--primary-color);
  }
}

.user-info {
  display: flex;
  border-bottom: 1px solid var(--border-dark);
  padding: 8px 0 12px;
}

.avatar-placeholder {
  display: flex;
  height: 36px;
  width: 36px;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--primary-color);
  font-weight: bold;
  color: var(--text-white);
}

.user-details {
  overflow: hidden;
  transition: all 0.3s;
}

.user-name-row {
  margin-top: 0;
  display: flex;
  flex: 1;
  flex-wrap: nowrap;
  justify-content: space-between;
}

.username {
  margin-left: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
  white-space: nowrap;
  color: var(--text-primary);
}

.user-position {
  margin-left: 8px;
  width: 160px;
  transform-origin: left;
  transform: scale(0.75);
  overflow: hidden;
  line-height: 16px;
  white-space: nowrap;
  color: var(--text-placeholder);
}

.logout-button {
  width: 100%;
}

.avatar-container {
  position: relative;
}

.theme-button {
  width: 32px;
  height: 32px;
  padding: 0;
  margin: 0;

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
  margin: 4px 0 0;

  /* 同时支持自定义 svg-icon 与 lucide 的 svg 元素 */
  .svg-icon,
  svg {
    transition: transform 0.3s ease;
  }

  &:hover .svg-icon,
  &:hover svg {
    transform: scale(1.1);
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

