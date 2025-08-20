import { vAuth } from '@common/directive/vAuth'
import { debounce } from '@common/directive/vDebounce'

import type { App } from 'vue'

import { setupRouter } from '@/router'
import { setupStore } from '@/store'

import { setupPermission } from './permission'

export default {
  install(app: App<Element>) {
    // 路由(router)
    setupRouter(app)
    // 状态管理(store)
    setupStore(app)
    // 路由守卫
    setupPermission()
    // v-auth
    app.directive('auth', vAuth)
    // v-debounce
    app.directive('debounce', debounce)
  },
}
