/** 本地预览入口：校验 vxe 表格配色是否随系统主题切换（临时文件，验证与预览用） */
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'element-plus/theme-chalk/display.css'
import 'vxe-pc-ui/es/style.css'
import VxeTablePlugin from 'vxe-table'
import 'vxe-table/lib/style.css'

import { createApp, h, resolveComponent } from 'vue'

import '@monorepo/styles'

import { applyPreviewTheme, mountThemeSwitcher } from '@/devThemeSwitcher'
import '@/styles/index.scss'

const rows = [
  { name: '张三', role: '项目经理', amount: 120 },
  { name: '李四', role: '项目负责人', amount: 80 },
  { name: '王五', role: '商务经理', amount: 56 },
]

const App = {
  setup() {
    return () =>
      h(
        'div',
        {
          style:
            'padding:24px;background:var(--bg-page);color:var(--text-primary);min-height:100vh',
        },
        [
          h(
            'h2',
            { style: 'margin:0 0 4px;font-size:18px' },
            'vxe-table（全仓 271 处使用）'
          ),
          h(
            'p',
            {
              style: 'margin:0 0 12px;font-size:12px;color:var(--text-regular)',
            },
            '表头底色、行底色、边框、悬浮底色均由 --vxe-ui-* 映射到系统主题变量，切主题即变色'
          ),
          h(
            resolveComponent('vxe-table'),
            { data: rows, height: 220, stripe: true },
            {
              default: () => [
                h(resolveComponent('vxe-column'), {
                  field: 'name',
                  title: '名称',
                }),
                h(resolveComponent('vxe-column'), {
                  field: 'role',
                  title: '角色',
                }),
                h(resolveComponent('vxe-column'), {
                  field: 'amount',
                  title: '金额',
                }),
              ],
            }
          ),

          h(
            'div',
            { style: 'margin-top:28px;display:flex;gap:16px;flex-wrap:wrap' },
            [
              h(
                'span',
                { style: 'font-size:13px;color:var(--text-regular)' },
                '主题变量取值：'
              ),
              h('code', { style: 'font-size:13px' }, '--el-color-primary'),
              h('code', { style: 'font-size:13px' }, '--fill-base'),
              h('code', { style: 'font-size:13px' }, '--text-primary'),
            ]
          ),
        ]
      )
  },
}

createApp(App).use(VxeTablePlugin).mount('#app')
applyPreviewTheme(new URLSearchParams(location.search).get('theme') || 'light')
mountThemeSwitcher()
