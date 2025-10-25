import * as DD from 'dingtalk-jsapi'
import 'animate.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'virtual:svg-icons-register'

import { createApp } from 'vue'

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
const app = createApp(App)

/**
 * 应用初始化入口
 * @description 检测钉钉环境，条件性加载reCAPTCHA验证码，安装Vue插件，处理URL参数，挂载Vue应用实例
 */
async function initializeApp() {
  try {
    // 判断是否在钉钉环境中
    const isInDingTalk = DD.env.platform !== 'notInDingTalk'

    // 如果不在钉钉环境中，异步加载reCAPTCHA
    if (!isInDingTalk) {
      // 如果是生产环境且非Ip域名，则加载reCAPTCHA，（商密网和开发环境都不需要加载reCAPTCHA）
      if (import.meta.env.PROD && !isIPAddress()) {
        await loadReCaptchaPlugin()
      }
    }

    // 安装基础插件
    app.use(setupPlugins).use(IconsPlugin)

    // 处理URL参数
    await handleUrlParams()

    // 挂载应用
    app.mount('#app')
  } catch (error) {
    console.error('应用初始化失败:', error)
    // 即使reCAPTCHA加载失败，也要挂载应用
    app.use(setupPlugins).use(IconsPlugin)
    await handleUrlParams()
    app.mount('#app')
  }
}

/**
 * 动态加载reCAPTCHA验证码插件
 * @description 异步导入VueReCaptcha组件，注册插件配置，动态创建并加载Google reCAPTCHA脚本
 * @throws 当reCAPTCHA脚本加载失败时抛出错误
 */
async function loadReCaptchaPlugin() {
  try {
    console.log('开始初始化 reCAPTCHA...')
    const { VueReCaptcha } = await import('vue-recaptcha-v3')

    // 先注册插件
    app.use(VueReCaptcha, {
      siteKey: '6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC',
      loaderOptions: {
        useRecaptchaNet: true,
        autoHideBadge: true,
      },
    })

    // 然后再加载脚本
    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src =
        'https://recaptcha.net/recaptcha/api.js?render=6LdNmkcqAAAAAEJJEx5e1331tfToVfi0A0nUJVTC'
      script.async = true
      script.defer = true
      script.onload = () => {
        console.log('reCAPTCHA 脚本加载成功')
        resolve(true)
      }
      script.onerror = () => {
        console.error('reCAPTCHA 脚本加载失败')
        reject(new Error('reCAPTCHA 脚本加载失败'))
      }
      document.head.appendChild(script)
    })

    console.log('reCAPTCHA 初始化完成')
  } catch (error) {
    console.error('reCAPTCHA 初始化失败:', error)
    throw error
  }
}

/**
 * 创建reCAPTCHA脚本标签
 * @description 创建script标签加载reCAPTCHA API脚本，返回Promise处理加载状态
 * @throws 当脚本加载失败时抛出错误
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
