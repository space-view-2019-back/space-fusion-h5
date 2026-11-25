/** 本地预览入口：脱离鉴权与路由渲染经营总览大屏（临时文件，验证与预览用） */
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'

import { createApp, h } from 'vue'

import '@monorepo/styles'

import { applyPreviewTheme, mountThemeSwitcher } from '@/devThemeSwitcher'
import '@/styles/index.scss'

import Dashboard from './views/overviewDashboard/index.vue'

applyPreviewTheme(new URLSearchParams(location.search).get('theme') || 'light')
mountThemeSwitcher()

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
        h('div', { class: 'pager-header', style: 'height: 52px' }),
        h('div', { class: 'app-content' }, [
          h('div', { class: 'component-container' }, [h(Dashboard)]),
        ]),
      ])
  },
}

createApp(App).mount('#app')

/** ?period=all|month|quarter|year|lastYear 直接切到指定周期 */
const PERIOD_LABELS: Record<string, string> = {
  all: '全部',
  month: '本月',
  quarter: '本季',
  year: '本年',
  lastYear: '上一年',
}

const wanted = new URLSearchParams(location.search).get('period')
if (wanted && PERIOD_LABELS[wanted]) {
  setTimeout(() => {
    const button = Array.from(
      document.querySelectorAll('.el-radio-button')
    ).find((el) => el.textContent?.trim() === PERIOD_LABELS[wanted])
    button?.querySelector('input')?.click()
  }, 800)
}
