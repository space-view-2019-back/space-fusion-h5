<template>
  <section
    class="app-main dark-themes flex h-full flex-1 flex-col overflow-hidden"
  >
    <NavBar />
    <router-view>
      <template #default="{ Component, route }">
        <transition
          enter-active-class="animate__animated animate__fadeIn"
          mode="out-in"
        >
          <div
            ref="mainContainerRef"
            class="app-content w-full flex-1 overflow-hidden bg-(--bg-page) p-[8px]"
          >
            <component
              :is="Component"
              :key="route.path"
              class="h-full w-full"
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

import { useAppStore } from '@/store'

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
