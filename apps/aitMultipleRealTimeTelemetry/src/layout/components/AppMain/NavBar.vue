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

      <NavBarRight />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useAppStore } from '@common/store'

import { SvgIcon } from '@monorepo/svgIcon'
import { Button, Tooltip } from '@monorepo/ui'

import NavBarRight from './NavBarRight.vue'

const app = useAppStore()

const setSideBarVisible = () => {
  app.toggleSideBarVisible()
}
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
  justify-content: flex-end;
  padding: 0 20px;
}

.menu-button {
  position: absolute;
  left: 20px;
  width: 32px;
  height: 32px;
  padding: 0 !important;
}
</style>
