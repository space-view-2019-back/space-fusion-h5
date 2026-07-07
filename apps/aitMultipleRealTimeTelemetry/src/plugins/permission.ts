import { NProgress } from '@monorepo/utils'

import router from '@/router'
import { useTabsStoreHook } from '@/store/modules/tabs'

export function setupPermission() {
  router.beforeEach(async (to, from, next) => {
    NProgress.start()

    if (to.name) {
      to.meta.title = to.name as string
      document.title = to.name as string
    }

    if (!to.meta?.hidden && to.name) {
      useTabsStoreHook().addTab(to)
    }

    next()
  })

  router.afterEach(() => {
    NProgress.done()
  })
}
