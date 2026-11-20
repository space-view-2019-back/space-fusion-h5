import { exposeAppVersion } from '@common/utils/exposeAppVersion'
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import 'virtual:svg-icons-register'
import 'vxe-pc-ui/es/style.css'
import VxeTable from 'vxe-table'
import 'vxe-table/lib/style.css'

import { createApp } from 'vue'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'
import '@/styles/index.scss'

import App from './App.vue'
import './styles/index.scss'

// 声明支持卫星主题（须在主题 store 初始化前设置）
document.documentElement.dataset.supportSatelliteTheme = 'true'

exposeAppVersion()

const app = createApp(App)
app.use(setupPlugins).use(autoAnimatePlugin).use(VxeTable).use(IconsPlugin)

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
