import type { App } from 'vue'

import { createPinia } from 'pinia'

const store = createPinia()

// 全局注册 store
export function setupStore(app: App<Element>) {
  app.use(store)
}

export * from '@common/store'

export * from './modules/permission'
export * from './modules/dataQuery'
export * from './modules/realTimeTelemetry'
export * from './modules/paramQuery'
export * from './modules/faultManagement'
export * from './modules/instructionManagement'
export * from './modules/taskManage'
export * from './modules/imagingPlanning'
export * from './modules/orbitControl'
export * from './modules/healthyReport'
export { store }
