import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
// 引入样式
import 'virtual:svg-icons-register'
// 导入vue-cesium
import VueCesium from 'vue-cesium'
// 导入vue-cesium样式
import VueTippy from 'vue-tippy'
import { VxeTooltip, VxeUI } from 'vxe-pc-ui'
import 'vxe-pc-ui/es/style.css'
import VxeTable from 'vxe-table'
import 'vxe-table/lib/style.css'

import { createApp } from 'vue'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'
import '@/styles/index.scss'
import '@/styles/primevue.scss'

import App from './App.vue'

// 导入vue-cesium

VxeUI.component(VxeTooltip)

const app = createApp(App)

app
  .use(setupPlugins)
  .use(autoAnimatePlugin)
  .use(IconsPlugin)
  .use(ConfirmationService)
  .use(VxeTable)
  .use(PrimeVue)
  .use(VueCesium, {
    cesiumPath:
      'https://cesium.com/downloads/cesiumjs/releases/1.104/Build/Cesium/Cesium.js',
    accessToken:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzNTg0MGMwNS04ODk0LTRhMzYtYjgyZS0wNGM3NDAwYzU1N2EiLCJpZCI6MTMyNTM1LCJpYXQiOjE2ODA4MzE0MDZ9.ZhpSsurrCfNNOLdSRUTcVytET3lWlAPGnvLvU6pLJFE',
  })
  .use(VueTippy, {
    directive: 'tippy',
    component: 'tippy',
  })
/**
 * 监听页面可见性变化，如果页面可见，则获取用户信息，
 * 获取失败时，跳转至登录页面
 */

// document.addEventListener('visibilitychange', async () => {
//   const userStore = useUserStore()
//   if (document.visibilityState === 'visible') {
//     if (getToken()) {
//       await userStore.getUserInfo()
//     } else {
//       userStore.logout().then(() => {
//         clearToken()
//         const systemId = useAppStore().systemId
//         redirectToAuthCenter(window.location.href, {
//           centerUrl: import.meta.env.VITE_AUTH_CENTER_URL,
//           isLogout: true,
//           systemId: systemId,
//         })
//       })
//     }
//   }
// })

app.mount('#app')
