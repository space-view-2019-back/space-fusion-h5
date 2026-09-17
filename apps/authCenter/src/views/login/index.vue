<template>
  <div
    class="relative flex h-screen w-screen items-stretch"
    id="login-container"
    :class="[position === 'right' ? '' : 'flex-row-reverse']"
  >
    <div id="box" class="absolute top-0 left-0 size-full"></div>
    <img
      :src="isDark ? logoUrl : logoDarkUrl"
      alt="千星视界"
      class="absolute top-6 left-6 z-10 w-24"
    />
    <div
      v-if="!isMobile"
      class="absolute top-4 right-2 z-10 ml-auto inline-flex h-[42px] items-center justify-around gap-3 rounded-[32px] bg-(--fill-base) px-3 transition-all duration-300"
    >
      <div class="group flex h-full items-center">
        <div
          class="flex w-0 gap-3 overflow-hidden transition-all duration-500 ease-out group-hover:w-16"
        >
          <Button class="text-button" @click="changePosition('left')">
            <svg-icon icon-class="left" size="16" />
          </Button>
          <Button class="text-button" @click="changePosition('right')">
            <svg-icon icon-class="left" class="rotate-180" size="16" />
          </Button>
        </div>
        <Button class="text-button">
          <svg-icon icon-class="layout" size="20" />
        </Button>
      </div>
      <Button id="themeButton" class="text-button" @click="changeTheme">
        <svg-icon :icon-class="isDark ? 'moon' : 'sun'" size="18" />
      </Button>
    </div>

    <!-- 简化版移动端主题切换按钮 -->
    <div
      v-if="isMobile"
      class="absolute top-4 right-4 z-10 flex h-[42px] w-[42px] items-center justify-center rounded-full bg-(--fill-base)"
    >
      <Button id="themeButton" class="text-button" @click="changeTheme">
        <svg-icon :icon-class="isDark ? 'moon' : 'sun'" size="18" />
      </Button>
    </div>
    <!-- 左侧 -->
    <div
      v-if="!isMobile"
      class="animate-float relative hidden flex-col items-center justify-center overflow-hidden lg:flex lg:flex-1"
    >
      <div class="animate__animated animate__fadeInLeft animate__faster"></div>
      <div
        class="animate__animated animate__fadeInLeft animate__faster mt-8 text-4xl font-bold text-(--text-primary) select-none"
      >
        "星联融合"商业卫星全链路协同中枢
      </div>
      <div
        class="animate__animated animate__fadeInLeft animate__faster mt-6 text-base text-(--text-primary) select-none"
      >
        办公·智造·运管·服务 全流程一站式解决方案
      </div>
    </div>
    <!-- 右侧 -->
    <div
      class="relative flex w-full flex-col items-center justify-between bg-right px-2 py-4"
      :class="[
        isMobile
          ? `mobile-bg w-full px-8 ${isDark ? 'mobile-dark' : 'mobile-light'}`
          : 'lg:w-[34%]',
      ]"
    >
      <div
        class="my-4 flex w-full flex-1 flex-col justify-center px-3 sm:mx-auto md:max-w-md"
        :class="{
          'animate__animated animate__fadeInRight': fadeInRight,
        }"
      >
        <div
          class="inline-flex h-[73px] flex-col items-start justify-start gap-1.5 select-none"
        >
          <div
            class="self-stretch font-bold text-(--text-primary)"
            :class="{
              'text-4xl': !isMobile,
              'text-lg': isMobile,
            }"
          >
            欢迎回来
          </div>
          <div class="text-base text-(--text-placeholder)">
            <ShinyText
              text="请输入手机号码，开启一站式数智化之旅..."
              :disabled="false"
              :speed="3"
              class-name="text-base"
            />
          </div>
        </div>
        <Input
          class="phone-input mt-7 h-10 w-full"
          size="small"
          v-model="mobile"
          @blur="mobileValid"
          @update:model-value="formatPhone"
          placeholder="手机号码"
        />
        <div
          class="relative mt-[18px] flex h-9 items-center justify-between gap-2"
        >
          <InputOtp
            class="login-input-otp"
            v-model="smsCode"
            :disabled="smsCodeDisabled"
            :length="6"
            @complete="completeSmsCode"
          />
          <div
            v-show="loading"
            class="absolute flex h-full w-[234px] items-center justify-center"
          >
            <el-icon
              class="is-loading"
              style="color: var(--primary-color)"
              size="20"
            >
              <Loading />
            </el-icon>
          </div>

          <div
            id="get-code-button"
            class="sms-button"
            :class="{ 'is-disabled': isCodeSent }"
            @click="getVerificationCode"
          >
            <el-icon v-if="sendLoading" class="is-loading" size="16">
              <Loading />
            </el-icon>
            <span v-else class="sms-button-text">
              {{ isCodeSent ? `${count}s后重试` : '获取验证码' }}
            </span>
          </div>
        </div>
        <!-- 阿里云验证码容器 -->
        <div id="captcha-element" style="display: none"></div>
        <div
          class="mt-8 inline-flex h-[19px] items-center justify-center gap-8"
        >
          <div class="h-px flex-1 bg-(--border-dark)"></div>
          <div class="text-sm text-(--text-regular) select-none">
            其他登录方式
          </div>
          <div class="h-px flex-1 bg-(--border-dark)"></div>
        </div>
        <div class="mt-4 flex h-8 items-center justify-center gap-1">
          <Tooltip
            content="钉钉登录"
            :show-arrow="false"
            placement="top"
            :offset="4"
          >
            <Button
              class="login-other-button"
              link
              circle
              @click="getDingTalkLoginUrl"
            >
              <svg-icon icon-class="ding" size="16" />
            </Button>
          </Tooltip>
        </div>
      </div>
      <div class="text-xm text-(--text-regular)">Copyright @ 2025 千星视界</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'
import { useStorage } from '@vueuse/core'

import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { clearToken, getToken, saveToken } from '@monorepo/auth'
import { Button, Input, InputOtp, Tooltip } from '@monorepo/ui'
import ShinyText from '@monorepo/ui/components/VueBits/ShinyText/index.vue'
import {
  getUUID,
  isIPAddress,
  isLocalhost,
  isMobileDevice,
} from '@monorepo/utils'

import { getDingLoginUrlApi } from '@/api/sat-basic/ding'
import { assignListApi } from '@/api/sat-basic/System'
import { reCaptcha, reCaptchaSmApi } from '@/api/sat-basic/UserModel'
import logoDarkUrl from '@/assets/images/logo-dark.png'
import logoUrl from '@/assets/images/logo.png'
import { ThemeEnum } from '@/enums/ThemeEnum'
import router from '@/router'
import { useThemeStore, useUserStore } from '@/store'
import { BlurGradientBg } from '@/utils/BlurGradientBg.module.js'

// 阿里云验证码全局类型声明
declare global {
  interface Window {
    initAliyunCaptcha: (config: any) => void
    AliyunCaptchaConfig: {
      region: string
      prefix: string
    }
  }
}

// 颜色配置常量
const LIGHT_COLORS = ['#FDCFE0', '#FFF8F1', '#CAE8F8', '#92CAF0']
const DARK_COLORS = ['#000000', '#1B1B1B', '#2A1E36', '#3A2152']

const themeStore = useThemeStore()
const isDark = computed(() => themeStore.theme === ThemeEnum.DARK)
const isMobile = ref(false)

/**
 * 检测是否是移动设备
 * 通过工具函数判断当前设备是否为移动设备，并更新响应式状态
 */
const checkIsMobile = () => {
  isMobile.value = isMobileDevice()
}

/**
 * 切换主题模式
 * 在亮色和暗色主题之间切换，同时更新背景渐变色
 */
const changeTheme = () => {
  themeStore.changeTheme(isDark.value ? ThemeEnum.LIGHT : ThemeEnum.DARK)

  // 切换 BlurGradientBg 的颜色主题
  if (colorbg) {
    const colors = isDark.value ? DARK_COLORS : LIGHT_COLORS
    colorbg.colors(colors)
  }
}

// BlurGradientBg 实例
let colorbg: any = null

onMounted(async () => {
  // 进入登录页时清除旧 token，防止过期 token 触发无效的 getUserDetail 请求
  clearToken()

  // 检测是否为移动设备
  checkIsMobile()

  // 监听窗口大小变化，更新移动设备状态
  window.addEventListener('resize', checkIsMobile)

  // 初始化 BlurGradientBg
  const initialColors = isDark.value ? DARK_COLORS : LIGHT_COLORS
  colorbg = new BlurGradientBg({
    dom: 'box',
    colors: initialColors,
    loop: true,
  })

  // 判断是否为商密网环境
  const isCommercialSecurityNetwork = isIPAddress() && import.meta.env.PROD

  // 非商密网环境：等待 SDK 加载完成后再初始化验证码（修复竞态条件）
  if (!isCommercialSecurityNetwork) {
    const sdkReady = (window as any).__aliyunCaptchaReady as
      | Promise<void>
      | undefined
    if (sdkReady) {
      await sdkReady
    }
    aliyunCaptchaReady.value = initAliyunCaptcha()
  }

  // 组件卸载时清理资源
  onUnmounted(() => {
    window.removeEventListener('resize', checkIsMobile)
    colorbg?.destroy?.()
  })

  handleDingTalkLoginCallback()
})

const userStore = useUserStore()

/**
 * 当前布局
 */
const position = useStorage('layout-position', 'right')
const fadeInRight = ref(true)

/**
 * 改变布局位置
 * @param val - 布局位置，'left' 或 'right'
 * 切换登录页面的左右布局，并触发淡入动画效果
 */
const changePosition = (val: 'left' | 'right') => {
  if (val === position.value) return
  position.value = val
  fadeInRight.value = false
  setTimeout(() => {
    nextTick(() => {
      fadeInRight.value = true
    })
  }, 0)
}

/**
 * 处理输入框焦点
 * 获取验证码输入框并设置焦点，用于验证码发送成功后的自动聚焦
 */
const handleFocus = () => {
  const inputParent = document.querySelector('.login-input-otp')
  const input = inputParent?.querySelector('input')
  nextTick(() => {
    input?.focus()
  })
}

/**
 * 获取验证码
 */
const mobile = ref('')
const rawPhone = ref('')
const isCodeSent = ref(false)
const count = ref(60)
const sendLoading = ref(false)

// 阿里云验证码实例
const aliyunCaptchaInstance = ref<any>(null)
// 阿里云验证码是否初始化成功
const aliyunCaptchaReady = ref(false)

/**
 * 初始化阿里云验证码
 * @description 检查阿里云验证码 SDK 是否已加载，如果未加载则跳过初始化
 */
const initAliyunCaptcha = () => {
  // 检查全局方法是否存在
  if (!window.initAliyunCaptcha) {
    console.warn('阿里云验证码 SDK 未加载，跳过初始化')
    return false
  }

  window.initAliyunCaptcha({
    SceneId: '189ir68p',
    mode: 'popup',
    element: '#captcha-element',
    button: '#get-code-button',
    slideStyle: {
      width: 360,
      height: 40,
    },
    success: (captchaVerifyParam: string) => {
      // 验证成功后的回调
      handleCaptchaSuccess(captchaVerifyParam)
    },
    fail: (result: any) => {
      console.error('验证失败:', result)
      sendLoading.value = false
    },
    getInstance: (instance: any) => {
      aliyunCaptchaInstance.value = instance
    },
  })

  return true
}

/**
 * 处理验证码验证成功
 * @param captchaVerifyParam - 阿里云验证码验签参数
 */
const handleCaptchaSuccess = async (captchaVerifyParam: string) => {
  try {
    const phone = mobile.value.replace(/\s+/g, '')
    const { status, info } = await reCaptcha(phone, captchaVerifyParam)
    if (status) {
      smsCodeDisabled.value = false
      authCode.value = info
      ElMessage.success('验证码发送成功')
      handleFocus()
      isCodeSent.value = true
      startCountdown()
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  } finally {
    sendLoading.value = false
  }
}

/**
 * 获取验证码统一入口
 */
const getVerificationCode = async () => {
  if (mobileValid()) {
    ElMessage.error('请输入正确的手机号')
    return
  }

  // 判断是否为商密网环境
  const isCommercialSecurityNetwork = isIPAddress() && import.meta.env.PROD

  if (isCommercialSecurityNetwork) {
    // 商密网环境：直接调用简化的验证流程
    const phone = mobile.value.replace(/\s+/g, '')
    await getVerificationByIpAddress(phone)
  } else {
    // 非商密网环境：通过阿里云验证码验证
    // SDK 未就绪时提示并复位，避免一直 loading 且不发请求
    if (!aliyunCaptchaReady.value || !window.initAliyunCaptcha) {
      sendLoading.value = false
      ElMessage.error('人机验证加载失败，请刷新页面重试')
      return
    }
    // 点击按钮会自动触发阿里云验证码（因为 button 参数绑定了 #get-code-button）
    sendLoading.value = true
  }
}

/**
 * 通过IP地址访问时获取短信验证码
 * @param phone - 手机号码
 * @description 当用户通过IP地址或localhost访问时，跳过人机验证，
 * 直接使用UUID生成模拟token调用API发送短信验证码
 * @returns {Promise<void>}
 */
const getVerificationByIpAddress = async (phone: string) => {
  try {
    sendLoading.value = true
    const googleResponse = getUUID().slice(0, 6)
    const { status, info } = await reCaptchaSmApi(phone, googleResponse)
    if (status) {
      smsCodeDisabled.value = false
      authCode.value = info
      ElMessage.success('验证码发送成功')
      handleFocus()
      isCodeSent.value = true
      startCountdown()
    }
  } catch (error) {
    console.error('错误:', error)
  } finally {
    sendLoading.value = false
  }
}

/**
 * 开始倒计时
 * 启动60秒倒计时，用于限制验证码重发频率
 */
const startCountdown = () => {
  const timer = setInterval(() => {
    count.value--
    if (count.value <= 0) {
      clearInterval(timer)
      isCodeSent.value = false
      count.value = 60
    }
  }, 1000)
}

/**
 * 表单验证
 */
const mobileInvalid = ref(false)

/**
 * 手机号验证
 * @returns {boolean} 返回手机号是否无效
 * 验证手机号格式是否正确（格式：1xx xxxx xxxx）
 */
const mobileValid = () => {
  mobileInvalid.value = !/^1\d{2} \d{4} \d{4}$/.test(mobile.value)
  return mobileInvalid.value
}

/**
 * 手机号输入事件
 * @param e - 输入的手机号字符串
 * 格式化手机号输入，自动添加空格分隔符（格式：1xx xxxx xxxx）
 */
const formatPhone = (e: undefined | string) => {
  if (!e) {
    mobile.value = ''
    rawPhone.value = ''
    return
  }
  let cleaned = e.replace(/\s+/g, '')
  if (cleaned.length > 11) {
    cleaned = cleaned.slice(0, 11)
  }

  // 分割成不同的块
  const match = cleaned.match(/^(\d{0,3})(\d{0,4})(\d{0,4})$/)

  if (match) {
    rawPhone.value = cleaned
    mobile.value = `${match[1]} ${match[2]} ${match[3]}`.trim()
  } else {
    mobile.value = rawPhone.value
  }
}
/**
 * 登录
 */
const smsCode = ref('')
const authCode = ref('')
const smsCodeDisabled = ref(true)

/**
 * 完成短信验证码输入
 * 当用户完成6位验证码输入后，如果手机号有效则执行登录
 */
const completeSmsCode = async () => {
  if (!mobileValid()) {
    await login()
  }
}

const loading = ref(false)

/**
 * 执行登录
 * 使用手机号和验证码进行登录，登录成功后处理重定向逻辑
 */
const login = async () => {
  loading.value = true
  smsCodeDisabled.value = true
  const phone = mobile.value.replace(/\s+/g, '')
  userStore
    .login(phone, smsCode.value, authCode.value)
    .then(async () => {
      // 检查是否有重定向URL
      const urlParams = new URLSearchParams(window.location.search)
      const redirectUrl = urlParams.get('redirect')
      const systemId = urlParams.get('systemId')
      if (redirectUrl && systemId) {
        const validSystemId = await handleValidSystemId(systemId)
        if (validSystemId) {
          // 重定向回原始请求的页面,需要带上token和systemId
          window.location.href =
            decodeURIComponent(redirectUrl) +
            `?token=${encodeURIComponent(getToken()!)}&systemId=${systemId}`
        } else {
          window.location.href = location.origin + '/#/login'
        }
      }
      router.push('/launcher')
      ElMessage.success('登录成功')
    })
    .catch(() => {
      count.value = 0
    })
    .finally(() => {
      loading.value = false
      smsCodeDisabled.value = false
    })
}

/**
 * 获取钉钉登录URL
 * @description 调用钉钉登录API获取授权URL，根据当前页面参数构建回调地址，
 * 然后跳转到钉钉授权页面进行第三方登录
 * @returns {Promise<void>}
 */
async function getDingTalkLoginUrl() {
  const { status, info } = await getDingLoginUrlApi()
  if (status) {
    let url: string
    const urlParams = new URLSearchParams(window.location.search)
    const redirectUrl = urlParams.get('redirect')
    const systemId = urlParams.get('systemId')
    if (redirectUrl && systemId) {
      url = redirectUrl + '?systemId=' + systemId + '&token='
    } else {
      url = location.origin + '/#/login?token='
    }

    window.location.href = info + encodeURIComponent(url)
  }
}

/**
 * 处理钉钉登录回调
 * 从URL中提取token，保存用户信息，并处理重定向逻辑
 */
const handleDingTalkLoginCallback = async () => {
  const token = location.href.split('token=')[1]
  if (!token) return
  saveToken(token)

  await userStore.getUserInfo()

  const hash = window.location.hash
  const hashParams = hash.split('?')[1]
  if (hashParams) {
    const urlParams = new URLSearchParams(hashParams)
    const redirectUrl = urlParams.get('redirect')
    const systemId = urlParams.get('systemId')
    if (redirectUrl && systemId) {
      const validSystemId = await handleValidSystemId(systemId)
      if (validSystemId) {
        window.location.href =
          decodeURIComponent(redirectUrl) +
          `?token=${encodeURIComponent(getToken()!)}&systemId=${systemId}`
      } else {
        window.location.href = location.origin + '/#/login'
      }
    }
  }

  router.push('/launcher')
  ElMessage.success('登录成功')
}

/**
 * 验证系统ID是否有效
 * @param systemId - 系统ID
 * @returns {Promise<Object|null>} 返回匹配的系统信息或null
 * 通过系统列表API验证传入的系统ID是否存在于可用系统中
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
</script>

<style lang="scss" scoped>
#login-container {
  background: none;
}
#box {
  z-index: -1;
}

.bg-text {
  background: -webkit-linear-gradient(120deg, #bd34fe 30%, #41d1ff);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

@keyframes float {
  0% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }

  100% {
    transform: translateY(0);
  }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}

.text-button {
  padding: 0 !important;
  margin: 0 !important;
  color: var(--icon-primary);
  background: none !important;
  border: none !important;
  border-radius: 0;
}

.bg-right {
  position: relative;
  background: none;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: var(--fill-base);
    opacity: 0.5;
    z-index: -1;
  }
}

.phone-input {
  font-size: var(--text-14);
  border-radius: 4px;
}

.sms-button {
  flex: 1;
  height: 2.5rem;
  padding: 0 8px;
  font-size: var(--text-14);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--fill-darker);
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  transition: all 0.3s;
  white-space: nowrap;

  &:hover:not(.is-disabled) {
    opacity: 0.8;
  }

  &.is-disabled {
    cursor: not-allowed;
    opacity: 0.6;
    pointer-events: none;
  }
}

:deep(.login-other-button) {
  padding: 8px !important;
  margin: 0 !important;
  color: var(--icon-primary);
}

// 移动端适配样式
@media (max-width: 768px) {
  .bg-right {
    background: none;

    // 移动端隐藏遮罩层
    &::before {
      display: none;
    }

    // 移动端纯色背景
    &.mobile-bg {
      // 添加背景色过渡动画
      transition: background-color 0.2s ease-in-out;

      &.mobile-light {
        background-color: #ffffff; // 日间模式背景色
      }

      &.mobile-dark {
        background-color: #14161a; // 夜间模式背景色
      }
    }
  }

  .sms-button {
    flex: none !important;
    width: 90px;
  }

  .login-input-otp {
    flex: 1;
  }
}
</style>
