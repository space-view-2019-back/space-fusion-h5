import { NProgress } from '@monorepo/utils'

import router from '@/router'

export function setupPermission() {
  router.beforeEach(async (to, from, next) => {
    NProgress.start()

    if (to.name) {
      to.meta.title = to.name as string
      document.title = to.name as string
    }

    next()
  })

  router.afterEach(() => {
    NProgress.done()
  })
}
