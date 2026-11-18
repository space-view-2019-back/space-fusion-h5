<script setup lang="ts">
import { AuthMenuItem } from '@common/api/sat-basic/types/UserModelTypes'

import type { Component } from 'vue'
import { computed } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { normalizeMenuIconSvg, resolveMenuIcon } from '@/constants/menuIcons'
import { useAppStore } from '@/store'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

interface NavItem {
  key: string
  label: string
  /** 按菜单名匹配到的图标组件，优先于后端下发的图标 */
  iconComponent?: Component
  /** 后端下发的图标，未匹配到图标组件时兜底 */
  iconSvg: string
  path: string
}

interface NavGroup {
  key: string
  title: string
  items: NavItem[]
}

/** 去掉动态路由段，得到可跳转的基础路径 */
const normalizePath = (path: string) => path.split('/:')[0].replace(/\/+$/, '')

/** 只保留当前系统的菜单，与平台共享侧边栏的过滤口径一致 */
const menus = computed<AuthMenuItem[]>(() =>
  appStore.menus.filter((item) => {
    if (item.systemIdentityType) {
      return item.resources.length > 0
    }
    return (
      item.systemType === route.meta?.systemType &&
      item.resources.some((e) => !e.pubFlag)
    )
  })
)

/** 菜单图标：按名称匹配到语义图标则用它，否则用后端下发的图标 */
const resolveIcon = (label: string, svg: string) => {
  const iconComponent = resolveMenuIcon(label)
  return iconComponent
    ? { iconComponent, iconSvg: '' }
    : { iconComponent: undefined, iconSvg: normalizeMenuIconSvg(svg) }
}

const groups = computed<NavGroup[]>(() => {
  const result: NavGroup[] = []

  menus.value.forEach((menu) => {
    // 系统身份类型菜单不过滤公开资源，与平台共享侧栏口径一致
    const children = menu.systemIdentityType
      ? menu.resources
      : menu.resources.filter((e) => !e.pubFlag)

    if (!children.length) {
      return
    }

    // 只有一个子项时不设分组标题，直接作为一项
    if (children.length === 1) {
      result.push({
        key: menu.name,
        title: '',
        items: [
          {
            key: children[0].id,
            label: children[0].name,
            ...resolveIcon(children[0].name, children[0].icon || menu.icon),
            path: children[0].path,
          },
        ],
      })
      return
    }

    // 平台约定 layoutType=1 为 Tab 型：父级作一级项，跳第一个子项
    if (menu.layoutType === 1) {
      const first = menu.resources[0]
      result.push({
        key: menu.name,
        title: '',
        items: [
          {
            key: first.id,
            label: menu.name,
            ...resolveIcon(menu.name, menu.icon),
            path: first.path,
          },
        ],
      })
      return
    }

    result.push({
      key: menu.name,
      title: menu.name,
      items: children.map((child) => ({
        key: child.id,
        label: child.name,
        ...resolveIcon(child.name, child.icon || menu.icon),
        path: child.path,
      })),
    })
  })

  return result
})

const isActive = (path: string) => {
  const target = normalizePath(path)
  return route.path === target || route.path.startsWith(`${target}/`)
}

const go = (path: string) => {
  router.push(normalizePath(path))
  if (appStore.isMobile) {
    appStore.sideBarVisible = false
  }
}
</script>

<template>
  <div class="menu-list">
    <div v-for="group in groups" :key="group.key" class="nav-group">
      <div v-if="group.title" class="group-title">
        {{ group.title }}
      </div>
      <button
        v-for="item in group.items"
        :key="item.key"
        type="button"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
        :title="item.label"
        @click="go(item.path)"
      >
        <span class="nav-icon-box">
          <el-icon v-if="item.iconComponent" :size="16">
            <component :is="item.iconComponent" />
          </el-icon>
          <span
            v-else-if="item.iconSvg"
            class="nav-icon"
            v-html="item.iconSvg"
          ></span>
        </span>
        <span class="label">{{ item.label }}</span>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.group-title {
  margin: 12px 10px 6px;
  font-size: 11px;
  color: var(--text-placeholder);
  letter-spacing: 0.04em;
}

.nav-item {
  width: 100%;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  color: var(--text-primary);
  cursor: pointer;
  margin-bottom: 2px;

  &:hover {
    background: var(--fill-light);
  }

  &.active {
    background: var(--primary-color-9);
    color: var(--primary-color);
    font-weight: 600;
  }
}

.nav-icon-box {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.nav-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  :deep(svg) {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
}

.label {
  flex: 1;
  text-align: left;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
