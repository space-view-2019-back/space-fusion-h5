<script setup lang="ts">
import { SystemTypeEnum } from '@common/api/sat-basic/types/ResourceTypes'
import { useAppStore } from '@common/store'

import { computed, onMounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'

import { constantRoutes } from '@/router'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)

withDefaults(
  defineProps<{
    isExpand: boolean
  }>(),
  {
    isExpand: false,
  }
)

const currentItem = ref({
  pName: '',
  name: '',
})

/**
 * 更新当前选中的菜单项
 * @param pName 父级菜单名称
 * @param name 子级菜单名称
 */
const updateCurrentItem = (pName: string, name: string) => {
  // 更新当前选中项的父级菜单名和子级菜单名
  currentItem.value = { pName, name }
}

/**
 * 查找并设置当前选中的菜单项
 */
const findAndUpdateCurrentItem = () => {
  // 获取当前路由名称
  const routeName = route.name
  // 遍历菜单列表，查找与当前路由匹配的菜单项
  menu.value.some((parent) => {
    return parent.resources?.some((child: any) => {
      if (child.name === routeName) {
        // 找到匹配项后，更新当前选中项并展开父级菜单
        updateCurrentItem(parent.name, child.name)
        parent.collapse = false
        return true
      }
    })
  })
}

onMounted(findAndUpdateCurrentItem)

/**
 * 监听路由变化，更新当前选中的菜单项，避免手动跳转菜单时，菜单项没有高亮
 */
watch(
  () => route.name,
  () => {
    findAndUpdateCurrentItem()
  }
)

/**
 * 点击一级菜单, 只折叠或展开
 * @param data 菜单项数据
 */
const handleCollapse = (data: any) => {
  // 切换菜单项的折叠/展开状态
  data.collapse = !data.collapse
}

/**
 * 计算属性：过滤和转换菜单列表
 * 根据系统类型和身份类型过滤菜单，并对低代码平台特殊处理
 */
const menu = computed(() => {
  const staticMenus =
    constantRoutes
      .find((route) => route.path === '/')
      ?.children?.map((route: any) => ({
        name: route.meta?.title,
        icon: route.meta?.icon,
        systemType: route.meta?.systemType,
        resources: [
          {
            name: route.name,
            path: route.path,
            pubFlag: false,
          },
        ],
        layoutType: 0,
        collapse: true,
      })) || []

  const dynamicMenus = appStore.menus
    .filter((item: any) => {
      // 如果是系统身份类型菜单，只要有资源就显示
      if (item.systemIdentityType) {
        return item.resources.length
      }

      // 普通菜单：需要匹配系统类型且有非公开的资源
      return (
        item.systemType === route.meta?.systemType &&
        item.resources.find((e: any) => !e.pubFlag)
      )
    })
    .map((item: any) => {
      // 兼容 - 低代码平台中只有一个页面时，显示页面名称而不是父级名称
      if (item.systemIdentityType) {
        if (item.resources.length == 1) {
          item.name = item.resources[0].name
          return item
        }
      }
      return item
    })

  const filteredStatic = staticMenus.filter(
    (item) => item.systemType === route.meta?.systemType
  )

  // 过滤掉已经在静态菜单中的动态菜单，避免重复
  const filteredDynamic = dynamicMenus.filter(
    (d: any) => !filteredStatic.some((s) => s.name === d.name)
  )

  return [...filteredStatic, ...filteredDynamic]
})

/**
 * 设置当前选中的菜单项，并可选择是否跳转路由
 * @param parent 父级菜单项
 * @param child 子级菜单项
 * @param isJump 是否执行路由跳转
 */
const setCurrent = (parent: any, child: any, isJump: boolean) => {
  // 更新当前选中的菜单项
  updateCurrentItem(parent.name, child?.name || '')

  // 如果需要跳转路由
  if (isJump) {
    let path = child.path
    // 处理动态路由参数，移除参数部分只保留基础路径
    if (path.includes(':')) {
      path = path.split('/:')[0]
    }
    // 执行路由跳转
    router.push({
      path: path,
    })
    // 如果是移动端，跳转后隐藏侧边栏
    if (isMobile.value) {
      appStore.sideBarVisible = false
    }
  }
}
</script>

<template>
  <div
    class="panel-menu y-transition"
    v-auto-animate
    :class="{
      'panel-menu--collapsed': !isExpand,
      'panel-menu--expanded': isExpand,
    }"
  >
    <div class="grouping" v-for="item in menu" :key="item.name">
      <!-- 父节点为目录，只有子节点数量超过1时，显示父节点，否则只显示子节点 -->
      <div
        class="module-item"
        :class="{
          'module-active':
            (item.name == currentItem.pName && item.collapse) ||
            (item.name == currentItem.pName && !isExpand),
        }"
        v-if="
          item.resources && item.resources.length > 1 && item.layoutType == 0
        "
        @click="handleCollapse(item)"
      >
        <div v-html="item.icon" class="svg-icon-container"></div>
        <span class="module-name">
          {{ item.name }}
        </span>
        <svg-icon
          icon-class="arrow-top"
          size="16"
          class="arrow-icon"
          :class="[
            item.collapse ? 'arrow-icon--rotated' : 'arrow-icon--normal',
          ]"
        />
      </div>
      <!-- 子菜单只有一个的情况，父点作为一级菜单 -->
      <div
        v-if="item.resources && item.resources.length === 1"
        :class="{
          'module-active': item.resources[0].name == currentItem.name,
        }"
        class="module-item"
        @click="setCurrent(item, item.resources[0], true)"
      >
        <div
          v-html="item.icon"
          class="svg-icon-container"
          v-if="item.icon"
        ></div>
        <div v-else>
          <svg-icon
            class="svg-icon-container"
            icon-class="menu-default"
            size="40"
          />
        </div>
        <span class="module-name">{{ item.name }}</span>
      </div>
      <!-- 子菜单大于1个且菜单类型为Tab类型，使用父节点的名字的icon -->
      <div
        v-if="
          item.resources && item.resources.length > 1 && item.layoutType == 1
        "
        :class="{
          'module-active': item.resources[0].name == currentItem.name,
        }"
        class="module-item"
        @click="setCurrent(item, item.resources[0], true)"
      >
        <div
          v-html="item.icon"
          class="svg-icon-container"
          v-if="item.icon"
        ></div>
        <div v-else>
          <svg-icon
            class="svg-icon-container"
            icon-class="menu-default"
            size="40"
          />
        </div>
        <span class="module-name">
          {{ item.name }}
        </span>
      </div>
      <!-- 子菜单大于一个时显示 -->
      <div
        v-if="
          item.resources && item.resources.length > 1 && item.layoutType == 0
        "
        class="grouping-children"
        :class="{
          'retract-grouping-children': item.collapse,
        }"
        :style="{
          height: isExpand ? item.resources!.length * 48 - 4 + 'px' : 0,
        }"
      >
        <div
          class="grouping-item"
          v-for="child in item.resources"
          :key="child.name"
          @click="setCurrent(item, child, true)"
          :class="{ 'active-grouping-item': currentItem.name == child.name }"
        >
          <div class="grouping-item-text">
            {{ child.name }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.panel-menu {
  display: flex;
  flex-direction: column;
  justify-content: start;
  transition: all 0.3s;
  overflow-y: auto;
  height: 100%;

  &--collapsed {
    width: 42px !important;
  }

  &--expanded {
    width: 213px !important;
  }

  .grouping {
    margin-bottom: 0.5rem;
  }

  .module-item {
    display: flex;
    align-items: center;
    height: 42px;
    overflow: hidden;
    color: var(--text-regular);
    cursor: pointer;
    border-radius: 6px;

    &:hover {
      background-color: var(--primary-color-9);

      // 鼠标悬浮时，图标放大1.2倍
      :deep(.svg-icon-container) {
        transform: scale(1.2);
      }
    }

    .module-name {
      flex: 1;
      margin-left: 8px;
      font-size: var(--text-14);
      font-weight: 400;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .svg-icon {
      fill: var(--icon-regular);
    }

    .arrow-icon {
      margin-right: 0.25rem;
      transition: all 0.3s;

      &--rotated {
        transform: rotate(180deg);
      }

      &--normal {
        transform: rotate(0deg);
      }
    }
  }

  .module-active {
    background-color: var(--primary-color-9) !important;

    .module-name {
      color: var(--text-primary);
    }

    .svg-icon {
      fill: var(--icon-primary);
    }
  }

  :deep(.svg-icon-container) {
    width: 42px;
    height: 42px;
    // overflow: hidden;
    // 添加过渡动画效果
    transition: transform 0.3s ease;
    svg {
      width: 42px;
      height: 42px;
      fill: var(--icon-regular);
    }
  }

  :deep(.module-active) {
    .svg-icon-container {
      svg {
        fill: var(--text-primary);
      }
    }
  }

  .grouping-children {
    overflow: hidden;
    transition: all 0.3s;

    .grouping-item {
      display: flex;
      align-items: center;
      width: 92%;
      cursor: pointer;
      line-height: 1.75rem;
      white-space: nowrap;
      width: 100%;
      height: 44px;
      padding: 2px;
      margin: 2px 0;
      color: var(--not-active-text-color);
      border-radius: 4px;

      &:hover {
        background-color: var(--primary-color-9);
      }

      .grouping-item-text {
        margin-left: 48px;
        font-size: var(--text-14);
        line-height: 1rem;
        letter-spacing: 0.05em;
      }
    }

    .active-grouping-item {
      color: var(--text-primary) !important;
      background-color: var(--primary-color-9) !important;
      border-radius: 4px;
    }
  }

  // 收起
  .retract-grouping-children {
    height: 0 !important;
    overflow: hidden;
    transition: all 0.3s;
  }
}

.rotate45 {
  transform: rotate(45deg);
}
</style>
