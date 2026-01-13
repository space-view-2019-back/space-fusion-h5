import { Resource } from '@common/api/sat-basic/types/UserModelTypes'
import { useAppStore } from '@common/store'

import { onMounted, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

export const useMenuList = (defaultTab: string = '') => {
  const appStore = useAppStore()
  const router = useRouter()
  const route = useRoute()

  const activeTab = ref(defaultTab)

  const menuList = ref<Resource[]>([])
  const commentList = ref<string[]>([])
  const getMenuList = async () => {
    appStore.menus.forEach((e) => {
      if (e.layoutType == 1 && e.resources[0].id == route.meta.id) {
        menuList.value = e.resources.slice(1)
      }
    })

    commentList.value = menuList.value.map((i) => i.path)

    console.log(commentList.value, 'commentList.value__');
    
  }

  const getInitialTab = () => {
    const tabFromQuery = route.query.tab as string
    const validTabs = commentList.value
    if (!activeTab.value) {
      activeTab.value = defaultTab || commentList.value[0]
    }

    return validTabs.includes(tabFromQuery) ? tabFromQuery : activeTab.value
  }

  watch(activeTab, (newTab) => {
    router.replace({
      query: {
        ...route.query,
        tab: newTab,
      },
    })
  })

  onMounted(() => {
    getMenuList()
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
