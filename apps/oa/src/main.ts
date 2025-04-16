import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import ExcelJS from 'exceljs'
import 'virtual:svg-icons-register'
import VueVirtualScroller from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'
import { VxeTooltip, VxeUI } from 'vxe-pc-ui'
import VxeTable from 'vxe-table'
import VXETablePluginExportXLSX from 'vxe-table-plugin-export-xlsx'
import 'vxe-table/lib/style.css'

import { createApp } from 'vue'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'

import App from './App.vue'

VxeUI.component(VxeTooltip)
VxeTable.use(VXETablePluginExportXLSX, {
  ExcelJS,
})

VxeUI.component(VxeTooltip)
const app = createApp(App)
app
  .use(setupPlugins)
  .use(autoAnimatePlugin)
  .use(VxeTable)
  .use(IconsPlugin)
  .use(VueVirtualScroller)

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
