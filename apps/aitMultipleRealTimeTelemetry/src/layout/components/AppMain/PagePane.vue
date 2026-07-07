<template>
  <div
    v-if="resolved"
    ref="paneRef"
    class="page-pane"
    :class="{ 'page-pane--active': isActive }"
  >
    <keep-alive :include="tabsStore.cachedNames">
      <component
        :is="resolved.component"
        v-if="resolved.keepAlive !== false"
        :key="resolved.name"
        class="page-pane__content"
      />
    </keep-alive>
    <component
      :is="resolved.component"
      v-if="resolved.keepAlive === false"
      :key="path"
      class="page-pane__content"
    />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { computed, provide, ref } from 'vue'

import { PANE_CONTAINER_SIZE_KEY, PANE_PATH_KEY } from '@/constants/pane'
import { useTabsStore } from '@/store/modules/tabs'
import { resolveRouteByPath } from '@/utils/resolveRouteComponent'

const props = defineProps<{
  path: string
}>()

const tabsStore = useTabsStore()
const paneRef = ref<HTMLDivElement>()
const { width, height } = useElementSize(paneRef)

provide(
  PANE_PATH_KEY,
  computed(() => props.path)
)
provide(PANE_CONTAINER_SIZE_KEY, { width, height })

const resolved = computed(() => resolveRouteByPath(props.path))

const isActive = computed(() => tabsStore.activeTab === props.path)
</script>

<style scoped lang="scss">
.page-pane {
  display: flex;
  height: 100%;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: 4px;
}

.page-pane__content {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
}
</style>
