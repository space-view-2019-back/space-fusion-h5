import type { App } from 'vue'

import { createPinia } from 'pinia'

const store = createPinia()

// 全局注册 store
export function setupStore(app: App<Element>) {
  app.use(store)
}

export * from './modules/app'
export * from './modules/theme'
export * from './modules/permission'
export * from './modules/user'
export * from './modules/project'
export * from './modules/meetingSystem'
export * from './modules/DataBase'
export * from './modules/recording'
export * from './modules/exam'
export { store }
