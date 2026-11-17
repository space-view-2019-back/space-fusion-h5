<script setup lang="ts">
import { useStorage } from '@vueuse/core'

import { computed } from 'vue'

import { useAppStore } from '@/store'

import Logo from './Logo.vue'
import MenuList from './MenuList.vue'

const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)
const sideBarVisible = computed(() => appStore.sideBarVisible)

/** 折叠状态（232px ↔ 68px），跨会话保留 */
const collapsed = useStorage('bizOpsSidebarCollapsed', false)

const hideSideBar = () => {
  appStore.sideBarVisible = false
}
</script>

<template>
  <div>
    <aside
      class="sidebar"
      :class="{
        collapsed,
        mobile: isMobile,
        hidden: !sideBarVisible && !isMobile,
        'mobile-hidden': isMobile && !sideBarVisible,
      }"
    >
      <Logo :collapsed="collapsed" @toggle="collapsed = !collapsed" />
      <nav class="nav">
        <MenuList :collapsed="collapsed" />
      </nav>
    </aside>
    <div
      v-if="isMobile && sideBarVisible"
      class="mobile-modal"
      @click="hideSideBar"
    ></div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar {
  width: 232px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #e6eaf0;
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
  overflow: hidden;
  position: relative;

  &.collapsed {
    width: 68px;
  }

  &.hidden {
    width: 0 !important;
    border-right: 0;
  }

  &.mobile {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1000;
    width: 232px;
  }

  &.mobile-hidden {
    transform: translateX(-100%);
  }

  .nav {
    flex: 1;
    overflow: auto;
    padding: 10px 8px 18px;
  }
}

.mobile-modal {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
  background-color: rgba(0, 0, 0, 0.75);
}
</style>
