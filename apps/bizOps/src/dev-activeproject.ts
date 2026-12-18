/** 本地预览入口：脱离鉴权渲染在研项目页面（临时文件，验证与预览用） */
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import 'vxe-pc-ui/es/style.css'
import VxeTable from 'vxe-table'
import 'vxe-table/lib/style.css'

import { createApp, h } from 'vue'

import { createRouter, createWebHashHistory } from 'vue-router'

import '@monorepo/styles'

import { applyPreviewTheme } from '@/devThemeSwitcher'
import '@/styles/index.scss'

import ActiveProject from './views/activeProject/index.vue'

applyPreviewTheme(new URLSearchParams(location.search).get('theme') || 'light')

const router = createRouter({
  history: createWebHashHistory(),
  routes: [{ path: '/:pathMatch(.*)*', component: ActiveProject }],
})

const style = document.createElement('style')
style.textContent = `
  html, body, #app { height: 100%; margin: 0; }
  .app-main { display: flex; height: 100%; flex: 1; flex-direction: column; overflow: hidden; }
  .app-content { width: 100%; flex: 1; overflow: hidden; background: var(--bg-page); padding: 8px; }
  .component-container { height: 100%; width: 100%; }
`
document.head.appendChild(style)

const App = {
  setup() {
    return () =>
      h('div', { class: 'app-main' }, [
        h('div', { class: 'app-content' }, [
          h('div', { class: 'component-container' }, [h(ActiveProject)]),
        ]),
      ])
  },
}

const app = createApp(App)
app.use(router)
app.use(VxeTable)
app.mount('#app')
