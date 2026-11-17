import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import 'virtual:svg-icons-register'
import { VxeTooltip, VxeUI } from 'vxe-pc-ui'
import 'vxe-pc-ui/es/style.css'
import VxeTable from 'vxe-table'
import 'vxe-table/lib/style.css'

import { createApp } from 'vue'

import { exposeAppVersion } from '@common/utils/exposeAppVersion'

import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'

import App from './App.vue'
import './style/index.scss'

VxeUI.component(VxeTooltip)

exposeAppVersion()

const app = createApp(App)
app.use(setupPlugins).use(VxeTable).use(autoAnimatePlugin).use(IconsPlugin)

app.mount('#app')
