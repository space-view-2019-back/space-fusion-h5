import * as DD from 'dingtalk-jsapi'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'virtual:svg-icons-register'

import { createApp } from 'vue'

import { clearToken, getToken } from '@monorepo/auth'
import '@monorepo/styles'
import IconsPlugin from '@monorepo/svgIcon'

import setupPlugins from '@/plugins'

import App from './App.vue'
import router from './router'
import { useUserStore } from './store'

// 创建应用实例
const app = createApp(App)

/**
 * 异步初始化应用
 */
async function initializeApp() {
  try {
    // 判断是否在钉钉环境中
    const isInDingTalk = DD.env.platform !== 'notInDingTalk'

    // 如果不在钉钉环境中，异步加载reCAPTCHA
    if (!isInDingTalk) {
      await loadReCaptchaPlugin()
    }

    // 安装基础插件
    app.use(setupPlugins).use(IconsPlugin)

    // 处理URL参数
    handleUrlParams()

    // 挂载应用
    app.mount('#app')
  } catch (error) {
    console.error('应用初始化失败:', error)
    // 即使reCAPTCHA加载失败，也要挂载应用
    app.use(setupPlugins).use(IconsPlugin)
    handleUrlParams()
    app.mount('#app')
  }
}

/**
 * 加载reCAPTCHA插件
 */
async function loadReCaptchaPlugin() {
  try {
    // 加载reCAPTCHA脚本
    await loadReCaptchaScript()

    // 动态导入并注册VueReCaptcha插件
    const { VueReCaptcha } = await import('vue-recaptcha-v3')
    app.use(VueReCaptcha, {
      siteKey: '6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC',
      loaderOptions: {
        useRecaptchaNet: true,
        autoHideBadge: true,
      },
    })
  } catch (error) {
    console.warn('reCAPTCHA加载失败，将跳过验证码功能:', error)
  }
}

/**
 * 加载reCAPTCHA脚本
 */
function loadReCaptchaScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src =
      'https://www.recaptcha.net/recaptcha/api.js?render=6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('reCAPTCHA脚本加载失败'))
    document.head.appendChild(script)
  })
}

/**
 * 处理URL参数和登出逻辑
 */
function handleUrlParams() {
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
  if (redirectUrl && getToken()) {
    handleRedirect(redirectUrl, systemId)
  }

  // 监听页面可见性变化
  setupVisibilityListener()
}

/**
 * 处理重定向到目标URL
 */
function handleRedirect(redirectUrl: string, systemId: string) {
  const token = getToken()
  if (!token) return

  try {
    const targetUrl = new URL(decodeURIComponent(redirectUrl))
    const separator = targetUrl.href.includes('?') ? '&' : '?'
    const redirectTarget =
      `${targetUrl.href}${separator}token=${encodeURIComponent(token)}` +
      (systemId ? `&systemId=${systemId}` : '')

    window.location.href = redirectTarget
  } catch (error) {
    console.error('重定向URL无效:', error)
  }
}

/**
 * 设置页面可见性监听器
 */
function setupVisibilityListener() {
  document.addEventListener('visibilitychange', async () => {
    const urlParams = new URLSearchParams(window.location.search)
    const redirectUrl = urlParams.get('redirect')
    const isLogout = urlParams.get('isLogout')
    const systemId = urlParams.get('systemId') || ''

    if (isLogout || document.visibilityState !== 'visible') return

    if (redirectUrl && systemId && getToken()) {
      handleRedirect(redirectUrl, systemId)
    } else {
      await handleUserRouting()
    }
  })
}

/**
 * 处理用户信息和路由
 */
async function handleUserRouting() {
  if (getToken()) {
    const userStore = useUserStore()
    const code = await userStore.getUserInfo()

    if (code === 404) {
      // 如果没有任何权限路由，清除token并重定向到登录页
      await userStore.resetToken()
      router.push({ path: '/login' })
    } else {
      router.push({ path: '/launcher' })
    }
  } else {
    router.push({ path: '/login' })
  }
}

// 启动应用
initializeApp()
