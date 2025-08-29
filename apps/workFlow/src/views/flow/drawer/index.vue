<template>
  <Drawer
    v-model="drawerVisible"
    direction="rtl"
    :show-close="false"
    :modal="false"
    modal-class="flow-main-el-drawer"
    @open="openDrawer"
    @close="closeDrawer"
  >
    <template #header>
      <HeaderSteps :node-details="nodeDetails" />
    </template>
    <template #default>
      <DrawerContent :node-details="nodeDetails" @close-drawer="closeDrawer" />
    </template>
  </Drawer>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import { Drawer } from '@monorepo/ui'

import { useWorkFlowStore } from '@/store'
import eventbus from '@/utils/eventbus'

import { Card } from '../hooks'
import DrawerContent from './DrawerContent.vue'
import HeaderSteps from './HeaderSteps.vue'

const workFlowStore = useWorkFlowStore()

const drawerVisible = ref(false)
const drawerToggleStatus = ref(false)

const nodeDetails = ref<Card | any>({})

const openDrawer = () => {
  workFlowStore.setDrawerOpen(true)
}

const closeDrawer = (forceClose: boolean = false) => {
  if (!drawerVisible.value) {
    return
  }

  if (!forceClose && drawerToggleStatus.value) {
    // 抽屉内容切换，无需关闭抽屉，标记状态为完成切换
    drawerToggleStatus.value = false
  } else {
    drawerVisible.value = false
    workFlowStore.setDrawerOpen(false)
  }
}

onMounted(() => {
  eventbus.$on('showDrawer', (data: Card | null) => {
    if (!data) return
    nodeDetails.value = data
    workFlowStore.setCurrentDrawerDataId(data.id!)
    drawerVisible.value = true
    // 如果在打开抽屉的时候，发现抽屉已经是打开的，说明当前操作是切换抽屉内容
    drawerToggleStatus.value = true
    const flowMain = document.getElementsByClassName('flow-main')[0]
    ;(flowMain as HTMLElement).style['cursor'] = 'default'
  })

  eventbus.$on('closeDrawer', closeDrawer)
})

onUnmounted(() => {
  eventbus.$off('showDrawer')
  eventbus.$off('closeDrawer')
})
</script>

<style lang="scss">
.flow-main-el-drawer {
  inset: unset !important;
  top: 0 !important;
  right: 0 !important;
  width: 600px !important;

  .el-drawer {
    top: 52px;
    width: 600px !important;
    height: calc(100vh - 52px);
    overflow: hidden;
    border-radius: 5px;

    .el-drawer__header {
      padding: 0;
      margin-bottom: 0;
    }
  }

  .el-drawer__close-btn {
    position: relative;
    top: 30px;
  }
}
</style>
