<script setup lang="ts">
import { ref } from 'vue'

import Footer from './Footer.vue'
import Logo from './Logo.vue'
import PanelMenu from './PanelMenu.vue'

const isExpand = ref(false)

/**
 * 移入
 */
const handleMouseEnter = () => {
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
</script>

<template>
  <div
    class="sidebar base-color flex h-screen flex-col border-r border-(--border-dark) bg-(--fill-dark) px-[9px] transition-all duration-300 select-none"
    id="main-sidebar"
    :class="{ 'w-[61px]': !isExpand, 'w-[231px]': isExpand }"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <Logo :is-expand="isExpand" />
    <PanelMenu :is-expand="isExpand" class="overflow-auto" />
    <Footer :is-peg="isPeg" @peg="peg" />
  </div>
</template>
