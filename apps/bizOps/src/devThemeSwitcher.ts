/** 本地预览入口的主题切换工具（临时文件，验证与预览用） */
import { VXETable } from 'vxe-table'

const THEMES = ['light', 'dark', 'satellite'] as const

export type PreviewTheme = (typeof THEMES)[number]

/** 应用主题：html 上的 class 决定系统主题变量，vxe 主题属性同步切换 */
export function applyPreviewTheme(theme: string) {
  const root = document.documentElement
  root.classList.remove('dark', 'satellite')
  if (theme === 'dark' || theme === 'satellite') {
    root.classList.add('dark')
  }
  if (theme === 'satellite') {
    root.classList.add('satellite')
  }
  VXETable.setTheme(theme === 'light' ? 'light' : 'dark')
}

/** 挂载一个浮动的主题切换条 */
export function mountThemeSwitcher() {
  const wrap = document.createElement('div')
  wrap.style.cssText = [
    'position:fixed',
    'right:16px',
    'bottom:16px',
    'z-index:99999',
    'display:flex',
    'gap:6px',
    'padding:6px',
    'border-radius:8px',
    'background:var(--fill-base)',
    'border:1px solid var(--border-dark)',
    'box-shadow:0 6px 18px rgb(0 0 0 / 18%)',
  ].join(';')

  let current = new URLSearchParams(location.search).get('theme') || 'light'
  const buttons = THEMES.map((theme) => {
    const button = document.createElement('button')
    button.textContent = theme
    button.style.cssText = [
      'padding:4px 10px',
      'border-radius:6px',
      'border:1px solid var(--border-dark)',
      'cursor:pointer',
      'font-size:12px',
      'background:var(--fill-light)',
      'color:var(--text-regular)',
    ].join(';')
    const paint = () => {
      button.style.background =
        theme === current ? 'var(--el-color-primary)' : 'var(--fill-light)'
      button.style.color =
        theme === current ? 'var(--text-white)' : 'var(--text-regular)'
    }
    button.addEventListener('click', () => {
      current = theme
      applyPreviewTheme(theme)
      const url = new URL(location.href)
      url.searchParams.set('theme', theme)
      history.replaceState(null, '', url)
      buttons.forEach((b) => b.paint())
    })
    wrap.appendChild(button)
    return { button, paint }
  })
  buttons.forEach((b) => b.paint())
  document.body.appendChild(wrap)
}
