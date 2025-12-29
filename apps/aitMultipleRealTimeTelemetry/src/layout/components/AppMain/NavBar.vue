<!-- @ts-nocheck -->
<template>
  <div class="pager-header">
    <div class="header-content">
      <Tooltip content="隐藏侧边栏" placement="bottom">
        <!-- 显示/隐藏侧边栏按钮 -->
        <Button text circle class="menu-button" @click="setSideBarVisible">
          <svg-icon
            icon-class="menu3"
            color="var(--icon-primary)"
            size="18px"
          />
        </Button>
      </Tooltip>

      <!-- 面包屑 -->
      <div class="breadcrumb-container">
        <Breadcrumb>
          <el-breadcrumb-item v-for="item in breadcrumb" :key="item.label">
            {{ item.label }}
          </el-breadcrumb-item>
          <template #separator>/</template>
        </Breadcrumb>
      </div>

      <NavBarRight />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { Breadcrumb, Button, Tooltip } from '@monorepo/ui'

import { useAppStore } from '@common/store'
import NavBarRight from './NavBarRight.vue'

const app = useAppStore()
const route = useRoute()

const setSideBarVisible = () => {
  app.toggleSideBarVisible()
}

const breadcrumb = ref<{ label: string }[]>([])

// 根据当前路由生成面包屑
const updateBreadcrumb = () => {
  if (route) {
    breadcrumb.value = [
      { label: route.meta?.title || 'AIT多星实时遥测' }
    ]
  }
}

watch(
  () => route,
  () => {
    updateBreadcrumb()
  },
  { immediate: true, deep: true }
)
</script>

<style scoped lang="scss">
.pager-header {
  border-bottom: 1px solid var(--border-dark);
  background: var(--fill-dark);
}

.header-content {
  position: relative;
  display: flex;
  height: 52px;
  align-items: center;
  padding: 0 20px;
}

.breadcrumb-container {
  display: flex;
  height: 100%;
  flex: 1;
  align-items: center;
  user-select: none;
}

.menu-button {
  width: 32px;
  height: 32px;
  padding: 0 !important;
}
</style>

