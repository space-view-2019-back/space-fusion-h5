import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import setupPlugins from '@oa/plugins'
import '@oa/styles/index.scss'
import '@oa/styles/public.scss'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import 'virtual:svg-icons-register'
import VueTippy from 'vue-tippy'
import VxeUIBase from 'vxe-pc-ui'
import 'vxe-pc-ui/es/style.css'
import 'vxe-pc-ui/styles/cssvar.scss'
import VxeUITable from 'vxe-table'
import 'vxe-table/es/style.css'
import 'vxe-table/lib/style.css'
import 'vxe-table/styles/cssvar.scss'

import { createApp } from 'vue'

import { exposeAppVersion } from '@common/utils/exposeAppVersion'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import App from './App.vue'

exposeAppVersion()

const app = createApp(App)
app
  .use(setupPlugins)
  .use(autoAnimatePlugin)
  .use(IconsPlugin)
  .use(VxeUITable)
  .use(VxeUIBase)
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
