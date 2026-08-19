<template>
  <div class="fault-management h-full w-full bg-(--bg-page)">
    <Tabs v-model="activeTab" @tab-change="handleTabChange" class="h-full">
      <TabPane
        v-for="item in menuList"
        :key="item.id"
        :label="item.name"
        :name="item.name"
        class="h-full"
      >
        <component
          v-if="activeTab === item.name"
          :is="components[item.path as keyof typeof components]"
        />
      </TabPane>
    </Tabs>
    <ConfigDrawer />
  </div>
</template>
<script setup lang="ts">
import { Resource } from '@common/api/sat-basic/types/UserModelTypes'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import { useAppStore, useFaultManagementStore, useUserStore } from '@/store'

import ConfigDrawer from './components/configDrawer/index.vue'
import FaultPlan from './components/FaultPlan.vue'
import InstructionRule from './components/InstructionRule.vue'
import ParamWrapper from './components/ParamWrapper.vue'
import VerifyApply from './components/VerifyApply.vue'

const app = useAppStore()
const user = useUserStore()
const faultManagementStore = useFaultManagementStore()
const route = useRoute()
const menuList = ref<Resource[]>([])
user.getUserListAndMap()

onMounted(async () => {
  app.setConstellationPageHeaderVisible(true)

  await app.getSatelliteGroup(true)
  setTimeout(() => {
    app.getParamAssignInfo(true)
  }, 1000)
})
onBeforeUnmount(() => {
  app.setConstellationPageHeaderVisible(false)
})

watch(
  () => app.satellite?.id,
  () => {
    setTimeout(() => {
      app.getParamAssignInfo(true)
    }, 1000)
  }
)

const components = {
  paramConfig: ParamWrapper,
  faultPlan: FaultPlan,
  instructionRule: InstructionRule,
  verifyApply: VerifyApply,
}

const getMenuList = async () => {
  app.menus.forEach((e) => {
    if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
      menuList.value = e.resources.slice(1)
    }
  })

  const firstTab = menuList.value[0]?.name
  if (firstTab) {
    activeTab.value = firstTab
    faultManagementStore.setActiveTab(firstTab)
  }
}

const handleTabChange = (tab: any) => {
  activeTab.value = tab
  faultManagementStore.setActiveTab(tab)
}

const activeTab = ref('')

onMounted(() => {
  getMenuList()
})
</script>
<style scoped lang="scss">
.fault-management {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
  :deep(.el-tabs__header) {
    margin-bottom: 0px;
  }
  :deep(.el-tabs__content) {
    background-color: var(--bg-page);
  }
}
</style>
