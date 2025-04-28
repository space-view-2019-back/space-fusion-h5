<template>
  <div
    class="border-b border-(--border-dark) bg-(--fill-dark)"
    id="common-pager-header"
    v-auto-animate
  >
    <div class="relative flex h-[52px] items-center px-5">
      <Button text class="menu-button" @click="setSideBarVisible">
        <svg-icon icon-class="menu3" color="var(--icon-primary)" size="18px" />
      </Button>
      <NavBarRight />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { SvgIcon } from '@monorepo/svgIcon'
import { Button } from '@monorepo/ui'

import { useAppStore } from '@/store'

import NavBarRight from './NavBarRight.vue'

const app = useAppStore()

const setSideBarVisible = () => {
  app.toggleSideBarVisible()
}
</script>

<style scoped lang="scss">
.menu-button {
  width: 32px;
  height: 32px;
  padding: 0 !important;
  color: var(--icon-primary) !important;
  border-radius: 50%;

  &:hover {
    background-color: var(--fill-dark) !important;
  }
}
</style>
