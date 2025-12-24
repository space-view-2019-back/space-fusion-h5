<template>
  <section class="app-main dark-themes">
    <NavBar />
    <router-view>
      <template #default="{ Component, route }">
        <transition
          enter-active-class="animate__animated animate__fadeIn"
          mode="out-in"
        >
          <div ref="mainContainerRef" class="app-content">
            <component
              :is="Component"
              :key="route.path"
              class="component-container h-full w-full"
            />
          </div>
        </transition>
      </template>
    </router-view>
  </section>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { ref, watch } from 'vue'

import { useAppStore } from '@common/store'
import NavBar from './NavBar.vue'

const app = useAppStore()

const mainContainerRef = ref<HTMLDivElement>()
const { height, width } = useElementSize(mainContainerRef)

watch(
  [() => height, () => width],
  () => {
    app.setContainerSize({ height, width })
  },
  {
    immediate: true,
    deep: true,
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

