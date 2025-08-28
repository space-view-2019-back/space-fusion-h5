<template>
  <div
    class="relative flex h-screen w-screen items-stretch"
    id="login-container"
    :class="[position === 'right' ? '' : 'flex-row-reverse']"
  >
    <div class="login-background2 absolute top-0 left-0 size-full"></div>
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
      <!-- 背景色切换按钮 -->
      <!-- <el-color-picker
        v-model="colorPickerValue"
        :show-alpha="false"
        @active-change="handleColorChange"
      /> -->
      <Button id="themeButton" class="text-button" @click="changeTheme">
        <svg-icon :icon-class="isDark ? 'moon' : 'sun'" size="18" />
      </Button>
      <!-- 性能模式切换按钮 -->
      <!-- <Tooltip :content="`当前: ${performanceMode}模式`" placement="bottom">
        <Button class="text-button" @click="togglePerformanceMode">
          <svg-icon icon-class="cpu" size="16" />
        </Button>
      </Tooltip> -->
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
      class="animate-float relative hidden flex-col items-center justify-center overflow-hidden bg-left lg:flex lg:flex-1"
    >
      <div class="login-background1 absolute top-0 left-0 size-full"></div>
      <div class="login-background absolute top-0 left-0 size-full"></div>
      <div class="animate__animated animate__fadeInLeft animate__faster">
        <!-- <img
          :src="workstation"
          alt="工作站"
          class="animate-float h-[256px] w-[256px]"
        /> -->
      </div>
      <div
        class="animate__animated animate__fadeInLeft animate__faster mt-8 text-3xl text-(--text-primary) select-none"
      >
        "星联融合"商业卫星全链协同中枢
      </div>
      <div
        class="animate__animated animate__fadeInLeft animate__faster mt-6 text-sm text-(--text-primary) select-none"
      >
        智造·运管·服务 全流程一站式解决方案
      </div>
    </div>
    <!-- 右侧 -->
    <div
      class="relative flex w-full flex-col items-center justify-between bg-right px-2 py-4"
      :class="[isMobile ? 'mobile-bg w-full px-8' : 'lg:w-[34%]']"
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
            class="self-stretch text-(--text-primary)"
            :class="{
              'text-4xl': !isMobile,
              'text-lg': isMobile,
            }"
          >
            欢迎回来
          </div>
          <div class="text-sm text-(--text-placeholder)">
            请输入手机号码，开启一站式数智化之旅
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

          <Button
            class="sms-button"
            @click="getVerificationCode"
            size="small"
            :disabled="isCodeSent"
            :loading="sendLoading"
          >
            {{ isCodeSent ? `${count}s后重试` : '获取验证码' }}
          </Button>
        </div>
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
          <Tooltip content="钉钉登录" placement="bottom">
            <Button class="login-other-button" text @click="getDingLoginUrl">
              <svg-icon icon-class="ding" size="16" />
            </Button>
          </Tooltip>
        </div>
      </div>
      <div class="text-base text-(--text-regular)">
        Copyright @ 2025 SpaceView
      </div>
      <!-- <ExampleIcon /> -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading } from '@element-plus/icons-vue'
import { useStorage } from '@vueuse/core'
import { useReCaptcha } from 'vue-recaptcha-v3'

import {
  computed,
  nextTick,
  onBeforeMount,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
} from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getToken, saveToken } from '@monorepo/auth'
import { Button, Input, InputOtp, Tooltip } from '@monorepo/ui'
import {
  getUUID,
  isIPAddress,
  isLocalhost,
  isMobileDevice,
} from '@monorepo/utils'

import { getDingLoginUrlApi } from '@/api/sat-basic/ding'
import { assignListApi, SystemVo } from '@/api/sat-basic/System'
import { reCaptcha, reCaptchaSmApi } from '@/api/sat-basic/UserModel'
import logoDarkUrl from '@/assets/images/logo-dark.png'
import logoUrl from '@/assets/images/logo.png'
import { ThemeEnum } from '@/enums/ThemeEnum'
import router from '@/router'
import { useThemeStore, useUserStore } from '@/store'

import { initThreeScene, ThemeType } from './hooks/index'

const themeStore = useThemeStore()
const isDark = computed(() => themeStore.theme === ThemeEnum.DARK)
const isMobile = ref(false)

// 检测是否是移动设备
const checkIsMobile = () => {
  isMobile.value = isMobileDevice()
}

const changeTheme = () => {
  themeStore.changeTheme(isDark.value ? ThemeEnum.LIGHT : ThemeEnum.DARK)

  // 只在非移动设备上切换Three.js场景的主题
  if (!isMobile.value) {
    const newTheme: ThemeType = isDark.value ? 'dark' : 'light'
    sceneController.value?.changeTheme(newTheme)
  }
}

/**
 * 初始化三维场景
 */
// 存储场景控制器
const sceneController = shallowRef<{
  cleanup: () => void
  updateBackgroundColor: (color: number) => void
  changeTheme: (theme: ThemeType) => void
  getCurrentTheme: () => ThemeType
  changePerformanceMode: (mode: 'high' | 'medium' | 'low') => void
  getCurrentPerformanceMode: () => 'high' | 'medium' | 'low'
} | null>(null)

// 背景色选项
// const backgroundColors = [
//   { label: '蓝色', value: 0x136fd5 },
//   { label: '红色', value: 0xf02050 },
//   { label: '黄色', value: 0xf2f111 },
//   { label: '橙色', value: 0xff6347 },
//   { label: '绿色', value: 0x008000 },
//   { label: '紫色', value: 0x800080 },
//   { label: '黑色', value: 0x000000 },
//   { label: '白色', value: 0xffffff },
// ]

// 当前选中的背景色
// const currentBgColor = ref(backgroundColors[0].value)

// 颜色选择器的值
// const colorPickerValue = ref(
//   '#' + currentBgColor.value.toString(16).padStart(6, '0')
// )

// 处理颜色变化
// const handleColorChange = (color: string) => {
//   // 检查颜色格式
//   if (color.startsWith('rgba') || color.startsWith('rgb')) {
//     // 处理 rgba 格式
//     const rgbaValues = color.match(/\d+(\.\d+)?/g)
//     if (rgbaValues && rgbaValues.length >= 3) {
//       const r = parseInt(rgbaValues[0])
//       const g = parseInt(rgbaValues[1])
//       const b = parseInt(rgbaValues[2])
//       // 将 RGB 转换为十六进制数值
//       const numColor = (r << 16) + (g << 8) + b
//       console.log('RGB 颜色值:', numColor)
//       changeBackgroundColor(numColor)
//     }
//   } else {
//     // 处理十六进制格式
//     const hexColor = color.replace('#', '')
//     const numColor = parseInt(hexColor, 16)
//     console.log('十六进制颜色值:', numColor)
//     changeBackgroundColor(numColor)
//   }
// }

// 更改背景色
// const changeBackgroundColor = (color: number) => {
//   currentBgColor.value = color
//   sceneController.value?.updateBackgroundColor(color)
// }

onMounted(() => {
  // 检测是否为移动设备
  checkIsMobile()

  // 监听窗口大小变化，更新移动设备状态
  window.addEventListener('resize', checkIsMobile)

  // 只在非移动设备上初始化3D场景
  if (!isMobile.value) {
    // 初始化场景并保存控制器，使用当前主题状态初始化
    // const initialTheme: ThemeType = isDark.value ? 'dark' : 'light'
    // sceneController.value = initThreeScene('login-container', initialTheme)
    // 初始化性能模式显示文本
    // updatePerformanceModeText()
  }

  // 组件卸载时清理资源
  onUnmounted(() => {
    window.removeEventListener('resize', checkIsMobile)
    sceneController.value?.cleanup()
  })

  ddLogin()
})

const route = useRoute()
const userStore = useUserStore()

/**
 * 当前布局
 */
const position = useStorage('layout-position', 'right')
const fadeInRight = ref(true)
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

const handleFoucus = () => {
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
const getVerificationCode = async () => {
  if (mobileValid()) {
    ElMessage.error('请输入正确的手机号')
    return
  }
  const phone = mobile.value.replace(/\s+/g, '')
  if (isIPAddress() || isLocalhost()) {
    await getVerificationByIpAddress(phone)
  } else {
    await getVerificationByDomainName(phone)
  }
}

let _executeRecaptcha: any
let _recaptchaLoaded: any

onBeforeMount(() => {
  if (isIPAddress() || isLocalhost()) return
  // @ts-ignore
  const { executeRecaptcha: temp1, recaptchaLoaded: temp2 } = useReCaptcha()
  _executeRecaptcha = temp1
  _recaptchaLoaded = temp2
})

/**
 * 非IP地址
 */
const getVerificationByDomainName = async (phone: string) => {
  try {
    sendLoading.value = true
    // @ts-ignore
    console.log('_executeRecaptcha', _executeRecaptcha)
    console.log('_recaptchaLoaded', _recaptchaLoaded)
    if (!_executeRecaptcha || !_recaptchaLoaded) {
      ElMessage.error('验证码服务加载失败，请刷新页面重试')
      return
    }
    await _recaptchaLoaded()
    const token = await _executeRecaptcha('login')
    if (!token) {
      ElMessage.error('请先完成人机验证')
      return
    }
    const { status, info } = await reCaptcha(phone, token)
    if (status) {
      smsCodeDisabled.value = false
      authCode.value = info
      ElMessage.success('验证码发送成功')
      handleFoucus()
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
 * 如果当前是IP地址，则不进行人机校验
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
      handleFoucus()
      isCodeSent.value = true
      startCountdown()
    }
  } catch (error) {
    console.error('错误:', error)
  } finally {
    sendLoading.value = false
  }
}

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
const mobileValid = () => {
  mobileInvalid.value = !/^1\d{2} \d{4} \d{4}$/.test(mobile.value)
  return mobileInvalid.value
}

/**
 * 手机号输入事件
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
const completeSmsCode = async () => {
  if (!mobileValid()) {
    await login()
  }
}

const loading = ref(false)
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
 * 钉钉登录
 */
async function getDingLoginUrl() {
  const { status, info } = await getDingLoginUrlApi()
  if (status) {
    let url = ''
    const urlParams = new URLSearchParams(window.location.search)
    const redirectUrl = urlParams.get('redirect')
    const systemId = urlParams.get('systemId')
    if (redirectUrl && systemId) {
      url = redirectUrl + '?systemId=' + systemId + '&token='
    } else {
      url = location.origin + '/#/login?token='
    }

    const href = info + encodeURIComponent(url)
    window.location.href = href
  }
}

const ddLogin = async () => {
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

async function handleValidSystemId(systemId: string) {
  try {
    const { status, info } = await assignListApi()
    if (status) {
      const validSystemId = info.find((item) => item.id === systemId)
      return validSystemId
    }
  } catch (error) {
    console.error('获取系统列表失败:', error)
    return null
  }
}

// 性能模式切换
const performanceMode = ref('标准')
const togglePerformanceMode = () => {
  if (!sceneController.value) return

  const currentMode = sceneController.value.getCurrentPerformanceMode()
  let newMode: 'high' | 'medium' | 'low'

  // 循环切换性能模式
  switch (currentMode) {
    case 'high':
      newMode = 'medium'
      break
    case 'medium':
      newMode = 'low'
      break
    case 'low':
      newMode = 'high'
      break
    default:
      newMode = 'medium'
  }

  sceneController.value.changePerformanceMode(newMode)
  updatePerformanceModeText()
}

// 更新性能模式显示文本
const updatePerformanceModeText = () => {
  if (!sceneController.value) return

  const currentMode = sceneController.value.getCurrentPerformanceMode()
  switch (currentMode) {
    case 'high':
      performanceMode.value = '高品质'
      break
    case 'medium':
      performanceMode.value = '标准'
      break
    case 'low':
      performanceMode.value = '性能优先'
      break
    default:
      performanceMode.value = '标准'
  }
}
</script>

<style lang="scss" scoped>
#login-container {
  background: linear-gradient(
    154deg,
    #07070915 30%,
    hsl(212deg 100% 45% / 20%) 48%,
    #07070915 64%
  );
}
.login-background2 {
  background-color: var(--bg-page);
  z-index: -1;
}
// .login-background {
//   background: linear-gradient(
//     154deg,
//     #07070915 30%,
//     hsl(212deg 100% 45% / 20%) 48%,
//     #07070915 64%
//   );
//   filter: blur(100px);
// }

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
    backdrop-filter: blur(20px);
    opacity: 0.5;
    z-index: -1;
  }

  .phone-input {
    font-size: var(--text-14);
    border-radius: 4px;
  }

  .sms-button {
    flex: 1;
    height: 2.5rem;
    padding: 0 4px;
    font-size: var(--text-14);

    &[data-p-disabled='true'] {
      cursor: not-allowed;
    }
  }

  :deep(.login-other-button) {
    padding: 8px !important;
    margin: 0 !important;
    color: var(--icon-primary);
    background: none !important;
    border: none !important;
  }
}

// 移动端适配样式
@media (max-width: 768px) {
  .bg-right {
    background-color: var(--bg-page);
    background-size: cover;
    background-position: center;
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
