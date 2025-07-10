<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'

import { AuthMenuItem, Resource } from '@/api/sat-basic/types/UserModelTypes'
import { useAppStore, usePermissionStore } from '@/store'

const permissionStore = usePermissionStore()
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
 */
const updateCurrentItem = (pName: string, name: string) => {
  currentItem.value = { pName, name }
}

/**
 * 查找并设置当前选中的菜单项
 */
const findAndUpdateCurrentItem = () => {
  const routeName = route.name
  menu.value.some((parent) => {
    return parent.resources?.some((child) => {
      if (child.name === routeName) {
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
 */
const handleCollapse = (data: AuthMenuItem) => {
  data.collapse = !data.collapse
}

const menu = computed(() =>
  permissionStore.menus.filter((item) => {
    return (
      item.systemType === route.meta?.systemType &&
      item.resources.find((e) => !e.pubFlag)
    )
  })
)

const setCurrent = (parent: AuthMenuItem, child: Resource, isJump: boolean) => {
  updateCurrentItem(parent.name, child?.name || '')

  if (isJump) {
    let path = child.path
    // 处理动态路由参数
    if (path.includes(':')) {
      path = path.split('/:')[0]
    }
    router.push({
      path: path,
    })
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
    :class="{ '!w-[42px]': !isExpand, 'ml-[7px] !w-[198px]': isExpand }"
  >
    <div class="grouping mb-2" v-for="item in menu" :key="item.name">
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
          size="1rem"
          class="mr-1 transition-all duration-300"
          :class="[item.collapse ? 'rotate-180' : 'rotate-0']"
        />
      </div>
      <!-- 子菜单只有一个的情况，子节点作为一级菜单 -->
      <div
        v-if="item.resources && item.resources.length === 1"
        :class="{
          'module-active': item.resources[0].name == currentItem.name,
        }"
        class="module-item"
        @click="setCurrent(item, item.resources[0], true)"
      >
        <div v-html="item.resources[0].icon" class="svg-icon-container"></div>
        <span class="module-name">
          {{ item.resources[0].name }}
        </span>
      </div>
      <!-- 子菜单大于1个且菜单类型为Tab类型 -->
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
        <div v-html="item.resources[0].icon" class="svg-icon-container"></div>
        <span class="module-name">
          {{ item.resources[0].name }}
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
          height: isExpand ? item.resources!.length * 46 - 4 + 'px' : 0,
        }"
      >
        <div
          class="grouping-item h-8 w-11/12 cursor-pointer leading-7 whitespace-nowrap"
          v-for="child in item.resources"
          :key="child.name"
          @click="setCurrent(item, child, true)"
          :class="{ 'active-grouping-item': currentItem.name == child.name }"
        >
          <div class="ml-[48px] text-xs tracking-wider">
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
  flex: 1;
  flex-direction: column;
  justify-content: start;
  transition: all 0.3s;

  .module-item {
    display: flex;
    align-items: center;
    height: 42px;
    overflow: hidden;
    color: var(--text-regular);
    cursor: pointer;
    border-radius: 6px;

    &:hover {
      background-color: var(--fill-base);
    }

    .module-name {
      flex: 1;
      margin-left: 8px;
      font-size: var(--text-12);
      font-weight: 400;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .svg-icon {
      fill: var(--icon-regular);
    }
  }

  .module-active {
    background-color: var(--form-border) !important;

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
      width: 100%;
      height: 42px;
      padding: 2px;
      margin: 2px 0;
      color: var(--not-active-text-color);
      border-radius: 4px;

      &:hover {
        color: var(--text-primary);
        background-color: var(--fill-base);
      }
    }

    .active-grouping-item {
      color: var(--text-primary) !important;
      background-color: var(--form-border) !important;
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
