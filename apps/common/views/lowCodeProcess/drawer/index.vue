<template>
  <Drawer
    v-model="drawerVisible"
    direction="rtl"
    :show-close="true"
    :modal="true"
    :title="lowCode.currentNode?.name"
  >
    <template #default>
      <component
        ref="drawerComponentRef"
        :is="currentDrawerComponent"
        v-if="currentDrawerComponent"
        :node-details="lowCode.currentNode"
        @close-drawer="closeDrawer"
      />
    </template>
    <template #footer>
      <Button @click="closeDrawer">关闭</Button>
      <Button
        @click="saveNode"
        type="primary"
        v-if="!lowCode.processDefinition?.published"
      >
        保存
      </Button>
    </template>
  </Drawer>
</template>

<script setup lang="ts">
import {
  type Component,
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { Button, Drawer } from '@monorepo/ui'

import { useLowCode } from '../../../store'
import eventbus from '../../../utils/eventbus'

// 异步加载组件，提升初始加载性能
const DrawerStart = defineAsyncComponent(() => import('./DrawerStart.vue'))
const DrawerApprover = defineAsyncComponent(
  () => import('./DrawerApprover.vue')
)
const DrawerNotifier = defineAsyncComponent(
  () => import('./DrawerNotifier.vue')
)
const DrawerCondition = defineAsyncComponent(
  () => import('./DrawerCondition.vue')
)

// 组件映射表
const DRAWER_COMPONENTS: Record<string, Component> = {
  start: DrawerStart,
  approver: DrawerApprover,
  notifier: DrawerNotifier,
  condition: DrawerCondition,
} as const

// 使用计算属性动态获取组件
const currentDrawerComponent = computed(() => {
  const nodeType = lowCode.currentNode?.type
  return nodeType ? DRAWER_COMPONENTS[nodeType] : null
})

// const processStore = useProcessStore()
const lowCode = useLowCode()
const drawerVisible = ref(false)

// 同步抽屉状态到 store
watch(
  () => drawerVisible.value,
  (newValue) => {
    lowCode.setDrawerVisible(newValue)
  }
)

const drawerComponentRef = ref<InstanceType<typeof DrawerStart>>()
const saveNode = () => {
  drawerComponentRef.value?.saveNode()
  drawerVisible.value = false
  eventbus.$emit('saveProcess')
}

const closeDrawer = () => {
  drawerVisible.value = false
}

const showDrawer = () => {
  drawerVisible.value = true
}

// 事件监听器设置和清理
onMounted(() => {
  eventbus.$on('showDrawer', showDrawer)
  eventbus.$on('closeDrawer', closeDrawer)
})

onBeforeUnmount(() => {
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
      padding: 16px;
      margin-bottom: 0;
    }
  }
}
</style>
