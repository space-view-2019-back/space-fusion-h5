<template>
  <div class="meeting-detail-container">
    <Tabs v-model="activeTab" class="h-full">
      <TabPane
        v-for="item in menuList"
        :key="item.id"
        :label="item.name"
        :name="item.id"
        class="h-full"
      >
        <component
          v-if="activeTab === item.id"
          :is="components[item.path as keyof typeof components]"
        />
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { TabPane, Tabs } from '@monorepo/ui'

import { Resource } from '@/api/sat-basic/types/UserModelTypes'
import { usePermissionStore } from '@/store/modules/permission'

import Tab1 from './tab1/index.vue'
import Tab2 from './tab2/index.vue'
import Tab3 from './tab3/index.vue'

// tab1、tab2、tab3 是菜单管理中的path
const components = {
  tab1: Tab1,
  tab2: Tab2,
  tab3: Tab3,
}

const route = useRoute()
const menuList = ref<Resource[]>([])
const permissionStore = usePermissionStore()

const getMenuList = async () => {
  permissionStore.menus.forEach((e) => {
    if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
      menuList.value = e.resources.slice(1)
    }
  })
  activeTab.value = menuList.value[0].id
}

const activeTab = ref('')

onMounted(() => {
  getMenuList()
})
</script>

<style lang="scss" scoped>
.meeting-detail-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  background-color: var(--fill-dark);
  border-radius: var(--tab-radius);
}

:deep(.el-tabs__nav-scroll) {
  border-top-left-radius: var(--tab-radius);
  border-top-right-radius: var(--tab-radius);
  border: 1px solid var(--border-dark);
  border-bottom: 0;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__content) {
  position: static !important;
}
</style>
