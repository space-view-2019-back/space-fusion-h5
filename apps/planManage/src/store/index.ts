import type { App } from 'vue'

import { createPinia } from 'pinia'

const store = createPinia()

// 全局注册 store
export function setupStore(app: App<Element>) {
  app.use(store)
}

export * from '@common/store'

export * from '@planManage/store/modules/permission'
export * from '@planManage/store/modules/base'
export * from '@planManage/store/modules/cancelReq'
export * from '@planManage/store/modules/baseManage'

export { store }
