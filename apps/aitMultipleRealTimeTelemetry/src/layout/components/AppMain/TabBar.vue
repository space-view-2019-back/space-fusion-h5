<template>
  <div v-if="tabsStore.visitedTabs.length" class="tab-bar">
    <Tabs
      :model-value="tabsStore.activeTab"
      class="tab-bar__tabs"
      @tab-click="handleTabClick"
      @tab-change="handleTabChange"
    >
      <TabPane
        v-for="tab in tabsStore.visitedTabs"
        :key="tab.path"
        :label="tab.title"
        :name="tab.path"
        :custom-close="!tab.affix"
        @close="handleClose(tab.path)"
      >
        <template #label>
          <div
            class="custom-tab-pane-label relative select-none"
            :class="{ 'show-close-icon': !tab.affix }"
          >
            <svg-icon
              icon-class="三角"
              size="10px"
              color="transparent"
              class="svg-icon1"
            />
            <div class="custom-tab-pane-label-text">
              <span class="tab-bar__title">{{ tab.title }}</span>
              <button
                type="button"
                class="tab-bar__pin"
                :class="{
                  'tab-bar__pin--active': tabsStore.isPinned(tab.path),
                }"
                :title="
                  tabsStore.isPinned(tab.path) ? '取消分屏固定' : '分屏固定'
                "
                @mousedown.stop.prevent
                @click.stop.prevent="handleTogglePin(tab.path)"
              >
                <svg
                  class="tab-bar__pin-icon"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="M8 4h8l-1.2 6 3.2 3.2V15h-5v5l-1 1-1-1v-5H6v-1.8L9.2 10 8 4Z"
                  />
                  <path d="M10.2 6 11 10l-2.4 2.4h6.8L13 10l.8-4h-3.6Z" />
                </svg>
              </button>
              <svg-icon
                v-if="!tab.affix"
                icon-class="cancel"
                class="cancel-icon"
                size="16px"
                color="var(--text-primary)"
                @mousedown.stop.prevent
                @click.stop.prevent="handleClose(tab.path)"
              />
            </div>
            <svg-icon
              icon-class="三角"
              size="10px"
              color="transparent"
              class="svg-icon2"
            />
          </div>
        </template>
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { SvgIcon } from '@monorepo/svgIcon'
import { TabPane, Tabs } from '@monorepo/ui'

import { useTabsStore } from '@/store/modules/tabs'

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()

const skipNextTabChange = ref(false)

watch(
  () => route.path,
  (path) => {
    tabsStore.setActiveTab(path)
  },
  { immediate: true }
)

const isPinActionTarget = (target: EventTarget | null) => {
  return Boolean((target as HTMLElement | null)?.closest?.('.tab-bar__pin'))
}

const isCloseActionTarget = (target: EventTarget | null) => {
  return Boolean((target as HTMLElement | null)?.closest?.('.cancel-icon'))
}

const handleTabClick = (_pane: { paneName: string | number }, event: Event) => {
  if (isPinActionTarget(event.target)) {
    skipNextTabChange.value = true
    handleTogglePin(String(_pane.paneName))
    return
  }

  if (isCloseActionTarget(event.target)) {
    skipNextTabChange.value = true
    handleClose(String(_pane.paneName))
  }
}

const handleTabChange = (path: string | number) => {
  if (skipNextTabChange.value) {
    skipNextTabChange.value = false
    return
  }

  const targetPath = String(path)
  if (targetPath === route.path && !tabsStore.isSplitMode) {
    return
  }

  if (tabsStore.isSplitMode && !tabsStore.isPinned(targetPath)) {
    tabsStore.clearPins()
  }

  tabsStore.setActiveTab(targetPath)
  router.push(targetPath)
}

const handleTogglePin = (path: string) => {
  tabsStore.togglePin(path, route.path)
  if (!tabsStore.isSplitMode) {
    tabsStore.setActiveTab(path)
    if (route.path !== path) {
      router.push(path)
    }
  }
}

const handleClose = (path: string) => {
  tabsStore.removeTab(path)
}
</script>

<style scoped lang="scss">
.tab-bar {
  flex-shrink: 0;
  background: var(--fill-dark);
  border-bottom: 1px solid var(--border-dark);
}

.tab-bar__tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap) {
    padding: 0 8px;
  }

  :deep(.el-tabs__content) {
    display: none;
  }

  :deep(.custom-tab-pane-label-text) {
    position: relative;
    display: flex;
    align-items: center;
  }

  :deep(.tab-bar__title) {
    display: inline-block;
    width: auto !important;
    max-width: 140px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 8px 12px !important;
    font-size: var(--text-12);
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }

  :deep(.custom-tab-pane-label.show-close-icon .tab-bar__title) {
    padding-right: 52px !important;
  }

  :deep(.custom-tab-pane-label:not(.show-close-icon) .tab-bar__title) {
    padding-right: 30px !important;
  }

  :deep(.custom-tab-pane-label:not(.show-close-icon) .tab-bar__pin) {
    right: 6px;
  }

  :deep(.el-tabs__item) {
    .tab-bar__pin {
      position: absolute;
      top: 50%;
      right: 24px;
      z-index: 10;
      display: inline-flex;
      width: 24px;
      height: 24px;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--icon-primary);
      cursor: pointer;
      line-height: 1;
      transform: translateY(-50%);
      pointer-events: auto;

      .tab-bar__pin-icon {
        width: 18px;
        height: 18px;
        pointer-events: none;
        fill: currentColor !important;
      }
    }

    .cancel-icon {
      z-index: 10;
      pointer-events: auto;
    }
  }
}

.tab-bar__pin--active {
  color: var(--el-color-primary) !important;
  opacity: 1;
}
</style>
