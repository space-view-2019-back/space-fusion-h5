<template>
  <section class="app-main dark-themes">
    <NavBar />
    <TabBar />
    <div ref="mainContainerRef" class="app-content">
      <SplitContent v-if="tabsStore.isSplitMode" />
      <router-view v-else v-slot="{ Component, route: currentRoute }">
        <keep-alive :include="tabsStore.cachedNames">
          <component
            :is="Component"
            v-if="currentRoute.meta.keepAlive !== false"
            :key="currentRoute.name"
            class="component-container h-full w-full"
          />
        </keep-alive>
        <component
          :is="Component"
          v-if="currentRoute.meta.keepAlive === false"
          :key="currentRoute.path"
          class="component-container h-full w-full"
        />
      </router-view>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { useElementSize } from '@vueuse/core'

import { ref, watch } from 'vue'

import { useTabsStore } from '@/store/modules/tabs'

import NavBar from './NavBar.vue'
import SplitContent from './SplitContent.vue'
import TabBar from './TabBar.vue'

const app = useAppStore()
const tabsStore = useTabsStore()

const mainContainerRef = ref<HTMLDivElement>()
const { height, width } = useElementSize(mainContainerRef)

watch(
  [() => height.value, () => width.value, () => tabsStore.isSplitMode],
  () => {
    if (tabsStore.isSplitMode) {
      return
    }
    app.setContainerSize({ height: height, width: width })
  },
  {
    immediate: true,
  }
)
</script>

<style lang="scss" scoped>
.app-main {
  display: flex;
  height: 100%;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.app-content {
  width: 100%;
  flex: 1;
  overflow: hidden;
  background: var(--bg-page);
  padding: 8px;
}

.component-container {
  height: 100%;
  width: 100%;
}
</style>
