import type { RouteLocationNormalized } from 'vue-router'

import { computed, ref } from 'vue'

import { defineStore } from 'pinia'

import router from '@/router'
import { store } from '@/store'

export interface TabItem {
  path: string
  name: string
  title: string
  affix?: boolean
  keepAlive?: boolean
}

export const useTabsStore = defineStore('tabs', () => {
  const visitedTabs = ref<TabItem[]>([])
  const activeTab = ref('')
  const pinnedPaths = ref<string[]>([])

  const cachedNames = computed(() =>
    visitedTabs.value
      .filter((tab) => tab.keepAlive !== false)
      .map((tab) => tab.name)
  )

  const isSplitMode = computed(() => pinnedPaths.value.length >= 2)

  const isPinned = (path: string) => pinnedPaths.value.includes(path)

  const removeFromPinned = (path: string) => {
    const index = pinnedPaths.value.indexOf(path)
    if (index !== -1) {
      pinnedPaths.value.splice(index, 1)
    }
  }

  const togglePin = (path: string, relatedPath = activeTab.value) => {
    if (isPinned(path)) {
      removeFromPinned(path)
      return
    }

    if (
      pinnedPaths.value.length === 0 &&
      relatedPath &&
      relatedPath !== path &&
      !isPinned(relatedPath)
    ) {
      pinnedPaths.value.push(relatedPath)
    }

    pinnedPaths.value.push(path)
  }

  const clearPins = () => {
    pinnedPaths.value = []
  }

  const addTab = (route: RouteLocationNormalized) => {
    if (route.meta?.hidden || !route.name) {
      return
    }

    const path = route.path
    const name = String(route.name)
    const title = (route.meta?.title as string) || name
    const affix = Boolean(route.meta?.affix)
    const keepAlive = route.meta?.keepAlive !== false

    const exists = visitedTabs.value.some((tab) => tab.path === path)
    if (!exists) {
      visitedTabs.value.push({
        path,
        name,
        title,
        affix,
        keepAlive,
      })
    } else {
      const tab = visitedTabs.value.find((item) => item.path === path)
      if (tab) {
        tab.title = title
        tab.name = name
        tab.affix = affix
        tab.keepAlive = keepAlive
      }
    }

    activeTab.value = path
  }

  const setActiveTab = (path: string) => {
    activeTab.value = path
  }

  const removeTab = async (path: string) => {
    const tab = visitedTabs.value.find((item) => item.path === path)
    if (!tab || tab.affix) {
      return
    }

    const index = visitedTabs.value.findIndex((item) => item.path === path)
    if (index === -1) {
      return
    }

    removeFromPinned(path)
    visitedTabs.value.splice(index, 1)

    if (activeTab.value !== path) {
      return
    }

    const nextTab =
      visitedTabs.value[index] ||
      visitedTabs.value[index - 1] ||
      visitedTabs.value[0]

    if (nextTab) {
      activeTab.value = nextTab.path
      await router.push(nextTab.path)
    }
  }

  const closeOtherTabs = (path: string) => {
    visitedTabs.value = visitedTabs.value.filter(
      (tab) => tab.affix || tab.path === path
    )
    pinnedPaths.value = pinnedPaths.value.filter((p) => p === path)
    activeTab.value = path
  }

  const closeAllTabs = async () => {
    const affixTabs = visitedTabs.value.filter((tab) => tab.affix)
    visitedTabs.value = affixTabs
    pinnedPaths.value = pinnedPaths.value.filter((path) =>
      affixTabs.some((tab) => tab.path === path)
    )

    const target = affixTabs[0]
    if (target && activeTab.value !== target.path) {
      activeTab.value = target.path
      await router.push(target.path)
    }
  }

  return {
    visitedTabs,
    activeTab,
    pinnedPaths,
    cachedNames,
    isSplitMode,
    isPinned,
    addTab,
    setActiveTab,
    togglePin,
    clearPins,
    removeTab,
    closeOtherTabs,
    closeAllTabs,
  }
})

export function useTabsStoreHook() {
  return useTabsStore(store)
}
