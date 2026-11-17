import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import ExcelJS from 'exceljs'
import 'virtual:svg-icons-register'
import VueTippy from 'vue-tippy'
import 'vxe-pc-ui/es/style.css'
import VxeTable from 'vxe-table'
import VXETablePluginExportXLSX from 'vxe-table-plugin-export-xlsx'
import 'vxe-table/lib/style.css'

import { createApp } from 'vue'

import { exposeAppVersion } from '@common/utils/exposeAppVersion'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'
import '@/styles/index.scss'

import App from './App.vue'

exposeAppVersion()

const app = createApp(App)

// 注入 ExcelJS 对象
VxeTable.use(VXETablePluginExportXLSX, {
  ExcelJS,
})

app
  .use(setupPlugins)
  .use(autoAnimatePlugin)
  .use(IconsPlugin)
  .use(VxeTable)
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
