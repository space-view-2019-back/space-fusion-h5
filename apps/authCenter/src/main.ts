import * as DD from 'dingtalk-jsapi'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'virtual:svg-icons-register'

import { createApp } from 'vue'

import { exposeAppVersion } from '@common/utils/exposeAppVersion'

import { clearToken, getToken } from '@monorepo/auth'
import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'
import { isIPAddress } from '@monorepo/utils'

import setupPlugins from '@/plugins'

import { assignListApi } from './api/sat-basic/System'
import App from './App.vue'
import router from './router'
import { handleRedirect } from './utils/routing'

// 创建应用实例
exposeAppVersion()

const app = createApp(App)

/**
 * 动态加载阿里云验证码 SDK
 * @description 仅在非商密网环境（非IP地址访问或开发环境）下异步加载阿里云验证码 SDK，
 * 避免在商密网环境下因无法访问外网 CDN 而阻塞页面渲染。
 * 返回 Promise 供登录组件 await，确保 SDK 就绪后再初始化验证码。
 * 函数是幂等的：多次调用返回同一个 Promise，不会重复加载脚本。
 */
function loadAliyunCaptchaIfNeeded(): Promise<void> {
  // 已调用过：返回已有的 Promise（幂等）
  if ((window as any).__aliyunCaptchaReady) {
    return (window as any).__aliyunCaptchaReady
  }

  // 商密网环境：通过IP访问 + 生产环境，不加载阿里云验证码
  const isCommercialSecurityNetwork = isIPAddress() && import.meta.env.PROD

  if (isCommercialSecurityNetwork) {
    console.log('商密网环境，跳过阿里云验证码 SDK 加载')
    const resolved = Promise.resolve()
    ;(window as any).__aliyunCaptchaReady = resolved
    return resolved
  }

  // 设置阿里云验证码配置（必须在 SDK 脚本加载前设置）
  window.AliyunCaptchaConfig = {
    region: 'cn',
    prefix: 'j1z8ta',
  }

  // 异步加载阿里云验证码 SDK，将加载状态包装为 Promise
  const ready = new Promise<void>((resolve) => {
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src =
      'https://o.alicdn.com/captcha-frontend/aliyunCaptcha/AliyunCaptcha.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      console.warn('阿里云验证码 SDK 加载失败，可能无法使用验证码功能')
      resolve() // 即使失败也 resolve，不阻塞应用启动
    }
    document.head.appendChild(script)
  })

  // 存储到全局，供登录组件 await
  ;(window as any).__aliyunCaptchaReady = ready
  return ready
}

/**
 * 应用初始化入口
 * @description 安装Vue插件，处理URL参数，挂载Vue应用实例
 */
async function initializeApp() {
  try {
    // 异步加载阿里云验证码 SDK（仅非商密网环境）
    loadAliyunCaptchaIfNeeded()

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
