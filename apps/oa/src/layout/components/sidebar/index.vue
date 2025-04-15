<script setup lang="ts">
import { computed, ref } from 'vue'

import { useAppStore } from '@/store'

import Footer from './Footer.vue'
import Logo from './Logo.vue'
import PanelMenu from './PanelMenu.vue'

const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)

const isExpand = ref(false)

/**
 * 移入
 */
const handleMouseEnter = () => {
  if (isMobile.value) {
    return
  }
  if (isPeg.value) {
    isExpand.value = true
    return
  }
  isExpand.value = true
}

/**
 * 移除
 */
const handleMouseLeave = () => {
  if (isMobile.value) {
    return
  }
  if (isPeg.value) {
    isExpand.value = true
    return
  }
  isExpand.value = false
}

const isPeg = ref(false)
const peg = () => {
  isPeg.value = !isPeg.value
}

const hiddenSideBar = () => {
  appStore.sideBarVisible = false
}
</script>

<template>
  <div>
    <div
      class="sidebar base-color flex h-screen flex-col border-r border-(--border-dark) bg-(--fill-dark) px-[9px] transition-all duration-300 select-none"
      id="main-sidebar"
      :class="{
        'w-[61px]': !isExpand,
        'w-[231px]': isExpand,
        'sidebar-mobile w-[231px]': isMobile,
      }"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <Logo :is-expand="isExpand" />
      <PanelMenu :is-expand="isExpand || isMobile" class="overflow-auto" />
      <Footer :is-peg="isPeg" v-if="!isMobile" @peg="peg" />
    </div>
    <div
      class="sidebar-mobile-modal"
      v-if="isMobile"
      @click="hiddenSideBar"
    ></div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar-mobile {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1000;
}
.sidebar-mobile-modal {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
  background-color: rgba(0, 0, 0, 0.75);
}
</style>
