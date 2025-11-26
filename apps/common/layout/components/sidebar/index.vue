<script setup lang="ts">
import { useStorage } from '@vueuse/core'

import { computed, onBeforeMount, ref } from 'vue'

import { useAppStore } from '../../../store'
import Footer from './Footer.vue'
import Logo from './Logo.vue'
import PanelMenu from './PanelMenu.vue'

const appStore = useAppStore()

const isMobile = computed(() => appStore.isMobile)
const sideBarVisible = computed(() => appStore.sideBarVisible)

const isExpand = ref(false)
// 取消固定后，直到发生一次 mouseleave 前，禁止 mouseenter 重新展开
const suppressHover = ref(false)

const isPeg = useStorage('isPeg', false)
onBeforeMount(() => {
  if (isPeg.value) {
    isExpand.value = true
  }
})

/**
 * 移入
 */
const handleMouseEnter = () => {
  if (isMobile.value) {
    return
  }
  if (suppressHover.value) {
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
  // 一次离开后，恢复 hover 行为
  suppressHover.value = false
  if (isPeg.value) {
    isExpand.value = true
    return
  }
  isExpand.value = false
}
const peg = () => {
  isPeg.value = !isPeg.value
  // 取消固定时，非移动端立刻收起；固定时保持展开
  if (!isMobile.value) {
    if (isPeg.value) {
      isExpand.value = true
      suppressHover.value = false
    } else {
      isExpand.value = false
      suppressHover.value = true
    }
  }
}

const hiddenSideBar = () => {
  appStore.sideBarVisible = false
}
</script>

<template>
  <div>
    <div
      class="sidebar base-color"
      id="main-sidebar"
      :class="{
        collapsed: !isExpand,
        expanded: isExpand,
        mobile: isMobile,
        hidden: !sideBarVisible && !isMobile,
        'mobile-hidden': isMobile && !sideBarVisible,
      }"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <Logo :is-expand="isExpand" />
      <div class="panel-menu-container">
        <PanelMenu :is-expand="isExpand || isMobile" />
      </div>
      <Footer :is-peg="isPeg" v-if="!isMobile" @peg="peg" />
    </div>
    <div
      class="mobile-modal"
      v-if="isMobile && sideBarVisible"
      @click="hiddenSideBar"
    ></div>
  </div>
</template>

<style lang="scss" scoped>
.sidebar {
  display: flex;
  height: 100vh;
  flex-direction: column;
  background: var(--fill-dark);
  padding: 0 9px;
  transition: all 0.3s;
  user-select: none;
  overflow: hidden; /* 防止收缩过程中内容外溢 */
  position: relative; /* 供伪元素边框定位 */

  /* 用伪元素绘制右侧边线，并延迟出现，避免显隐起始阶段的白线 */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 1px;
    height: 100%;
    background-color: var(--border-dark);
    opacity: 1;
    transition: opacity 0.2s ease 0.15s;
    pointer-events: none;
  }

  &.collapsed {
    width: 61px;
  }

  &.expanded {
    width: 231px;
  }

  &.mobile {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1000;
    width: 231px;
  }

  /* 移动端隐藏：滑出屏幕左侧，不显示且不遮挡 */
  &.mobile-hidden {
    transform: translateX(-100%);
    /* 隐藏右侧边线，移动端隐藏时不显示 */
    &::after {
      opacity: 0;
      transition-delay: 0s;
    }
  }

  /* 桌面端隐藏态：宽度为 0，禁用交互与分隔线 */
  &.hidden {
    width: 0 !important;
    padding: 0;
    pointer-events: none;
    /* 隐藏右侧边线 */
    &::after {
      opacity: 0;
      transition-delay: 0s;
    }
  }

  .panel-menu-container {
    flex: 1;
    overflow: hidden;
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
