import type { App } from 'vue'

import { createPinia } from 'pinia'

const store = createPinia()

// 全局注册 store
export function setupStore(app: App<Element>) {
  app.use(store)
}

export * from '@common/store'

export * from './modules/permission'
export * from './modules/meetingSystem'
export * from './modules/DataBase'
export * from './modules/recording'
export * from './modules/exam'
export * from './modules/kpiInd'
export * from './modules/documentManage'
export * from './modules/profile'
export { store }
