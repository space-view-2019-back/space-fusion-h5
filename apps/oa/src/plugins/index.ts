import { vAuth } from '@common/directive/vAuth'
import Tooltip from 'primevue/tooltip'

import type { App } from 'vue'

import { setupRouter } from '@oa/router'
import { setupStore } from '@oa/store'

import { setupPermission } from './permission'

export default {
  install(app: App<Element>) {
    // 路由(router)
    setupRouter(app)
    // 状态管理(store)
    setupStore(app)
    // 路由守卫
    setupPermission()
    // Tooltip
    app.directive('tooltip', Tooltip)

    // v-ripple - 占位符
    app.directive('ripple', {})
    // v-auth
    app.directive('auth', vAuth)
  },
}
