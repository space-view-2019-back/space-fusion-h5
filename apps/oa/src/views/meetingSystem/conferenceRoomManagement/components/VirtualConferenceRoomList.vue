<template>
  <div class="flex-1 overflow-hidden" :class="{ 'mb-4': appStore.isMobile }">
    <div
      ref="parentRef"
      class="scroller"
      style="height: 100%; width: 100%; overflow: auto"
    >
      <div
        :style="{
          height: `${totalSize}px`,
          width: '100%',
          position: 'relative',
        }"
      >
        <div
          v-for="virtualRow in virtualRows"
          :key="String(virtualRow.key)"
          :style="{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualRow.size}px`,
            transform: `translateY(${virtualRow.start}px)`,
          }"
        >
          <ConferenceRoomItem :roomDetails="roomList[virtualRow.index]" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'

import { computed, ref } from 'vue'

import { useAppStore, useThemeStore } from '@oa/store'

import ConferenceRoomItem from './ConferenceRoomItem.vue'

// Props
interface Props {
  roomList: any[]
}

const props = defineProps<Props>()

const appStore = useAppStore()
const themeStore = useThemeStore()

// 会议室条目高度，根据实际情况调整
const roomItemHeight = computed(() => {
  if (themeStore.fontSize === '12px') {
    return appStore.isMobile ? 534 : 268
  } else {
    return appStore.isMobile ? 562 : 268
  }
})

const parentRef = ref<HTMLElement | null>(null)

const rowVirtualizer = computed(() =>
  useVirtualizer({
    count: props.roomList.length,
    getScrollElement: () => parentRef.value,
    estimateSize: () => roomItemHeight.value,
    overscan: 5,
  })
)

const virtualRows = computed(() => rowVirtualizer.value.value.getVirtualItems())
const totalSize = computed(() => rowVirtualizer.value.value.getTotalSize())
</script>

<style lang="scss" scoped>
.scroller {
  height: 100%;
  width: 100%;
}
</style>
