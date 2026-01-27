import { Resource } from '@common/api/sat-basic/types/UserModelTypes'
import { useAppStore } from '@common/store'
import { useStorage } from '@vueuse/core'

import { onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

export const useMenuList = (defaultTab: string = '') => {
  const appStore = useAppStore()
  const route = useRoute()

  const activeTab = useStorage(`active_tab_${route.path}`, defaultTab)

  const menuList = ref<Resource[]>([])
  const commentList = ref<string[]>([])
  const getMenuList = async () => {
    appStore.menus.forEach((e) => {
      if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
        menuList.value = e.resources.slice(1)
      }
    })

    commentList.value = menuList.value.map((i) => i.path)

    console.log(commentList.value, 'commentList.value__')
  }

  const getInitialTab = () => {
    const tabFromQuery = route.query.tab as string
    const validTabs = commentList.value

    if (tabFromQuery && validTabs.includes(tabFromQuery)) {
      return tabFromQuery
    }

    return activeTab.value || defaultTab || validTabs[0]
  }

  onMounted(async () => {
    await getMenuList()
    activeTab.value = getInitialTab()
  })

  return {
    route,
    // tab选中值
    activeTab,
    // 菜单列表
    commentList,
  }
}
