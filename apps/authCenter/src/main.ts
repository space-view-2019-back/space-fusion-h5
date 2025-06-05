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

const app = createApp(App)
app.use(setupPlugins).use(IconsPlugin)

// 判断是否在钉钉环境中
const isInDingTalk = DD.env.platform !== 'notInDingTalk'

// 如果不在钉钉环境中，动态加载reCAPTCHA并注册VueReCaptcha插件
if (!isInDingTalk) {
  // 动态加载reCAPTCHA脚本
  const loadReCaptcha = () => {
    return new Promise<void>((resolve) => {
      const script = document.createElement('script')
      script.src =
        'https://www.recaptcha.net/recaptcha/api.js?render=6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC'
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      document.head.appendChild(script)
    })
  }

  // 加载reCAPTCHA并注册VueReCaptcha插件
  try {
    loadReCaptcha().then(async () => {
      const { VueReCaptcha } = await import('vue-recaptcha-v3')
      app.use(VueReCaptcha, {
        siteKey: '6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC',
        loaderOptions: {
          useRecaptchaNet: true,
          autoHideBadge: true,
        },
      })
    })
  } catch (error) {
    console.error('reCAPTCHA加载失败:', error)
  }
}

/**
 * 处理URL参数
 */
let urlParams = new URLSearchParams(window.location.search)
let redirectUrl = urlParams.get('redirect')
let isLogout = urlParams.get('isLogout')
let systemId = ''

/**
 * 处理重定向到目标URL
 */
function redirectToTargetWithToken() {
  const token = getToken()
  if (!token || !redirectUrl) return false

  try {
    const targetUrl = new URL(decodeURIComponent(redirectUrl))
    const separator = targetUrl.href.includes('?') ? '&' : '?'
    window.location.href =
      `${targetUrl.href}${separator}token=${encodeURIComponent(token)}` +
      (systemId ? `&systemId=${systemId}` : '')
    return true
  } catch (error) {
    console.error('重定向URL无效:', error)
    return false
  }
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

/**
 * 处理应用初始化
 */
function initializeApp() {
  // 如果存在重定向URL且用户已登录，尝试重定向
  if (redirectUrl && getToken()) {
    if (!redirectToTargetWithToken()) {
      // 如果token无效或重定向失败，正常挂载应用
      app.mount('#app')
    }
  } else {
    // 正常启动应用
    app.mount('#app')
  }
}

// 处理登出逻辑
if (isLogout) {
  clearToken()
  // 移除URL中的isLogout参数
  urlParams.delete('isLogout')
  window.history.replaceState(
    {},
    document.title,
    window.location.pathname +
      (urlParams.toString() ? `?${urlParams.toString()}` : '')
  )
}

// 监听页面可见性变化
document.addEventListener('visibilitychange', async () => {
  urlParams = new URLSearchParams(window.location.search)
  redirectUrl = urlParams.get('redirect')
  isLogout = urlParams.get('isLogout')
  systemId = urlParams.get('systemId') || ''

  if (isLogout) return

  if (document.visibilityState === 'visible') {
    if (redirectUrl && systemId && getToken()) {
      redirectToTargetWithToken()
    } else {
      await handleUserRouting()
    }
  }
})

// 初始化应用
initializeApp()
