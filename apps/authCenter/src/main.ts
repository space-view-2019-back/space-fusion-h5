import * as DD from 'dingtalk-jsapi'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'virtual:svg-icons-register'

import { createApp } from 'vue'

import { clearToken, getToken } from '@monorepo/auth'
import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'

import { assignListApi } from './api/sat-basic/System'
import App from './App.vue'
import router from './router'
import { handleRedirect } from './utils/routing'

// 创建应用实例
const app = createApp(App)

/**
 * 应用初始化入口
 * @description 安装Vue插件，处理URL参数，挂载Vue应用实例
 */
async function initializeApp() {
  try {
    // 阿里云验证码已在 index.html 中全局引入，无需额外加载

    // 安装基础插件
    app.use(setupPlugins).use(IconsPlugin)

    // 处理URL参数
    await handleUrlParams()

    // 挂载应用
    app.mount('#app')
  } catch (error) {
    console.error('应用初始化失败:', error)
    app.use(setupPlugins).use(IconsPlugin)
    await handleUrlParams()
    app.mount('#app')
  }
}

/**
 * 解析URL参数并处理登录状态
 * @description 解析URL中的redirect、isLogout、systemId参数，处理登出清理逻辑，执行重定向跳转
 */
async function handleUrlParams() {
  const urlParams = new URLSearchParams(window.location.search)
  const redirectUrl = urlParams.get('redirect')
  const isLogout = urlParams.get('isLogout')
  const systemId = urlParams.get('systemId') || ''

  // 处理登出逻辑
  if (isLogout) {
    clearToken()
    // 移除URL中的isLogout参数
    urlParams.delete('isLogout')
    const newUrl =
      window.location.pathname +
      (urlParams.toString() ? `?${urlParams.toString()}` : '')
    window.history.replaceState({}, document.title, newUrl)
  }

  // 处理重定向逻辑
  if (redirectUrl && getToken() && systemId) {
    const validSystemId = await handleValidSystemId(systemId)
    if (validSystemId) {
      handleRedirect(redirectUrl, systemId)
    } else {
      await router.push({ path: '/launcher' })
    }
  }
}

/**
 * 验证系统ID的有效性
 * @description 调用系统列表API，验证传入的systemId是否在用户可访问的系统列表中
 * @param systemId 需要验证的系统ID
 */
async function handleValidSystemId(systemId: string) {
  try {
    const { status, info } = await assignListApi()
    if (status) {
      return info.find((item) => item.id === systemId)
    }
  } catch (error) {
    console.error('获取系统列表失败:', error)
    return null
  }
}

// 启动应用
initializeApp()
