import { useStorage } from '@vueuse/core'

import { ref, watch } from 'vue'

import { defineStore } from 'pinia'

import { ThemeEnum } from '@/enums/ThemeEnum'

// setup
export const useThemeStore = defineStore('theme', () => {
  // state
  // 文字大小
  const fontSize = useStorage<string>('--font-size', '12px')
  const setFontSize = (size: string) => {
    fontSize.value = size
  }

  // 主题：light-亮色(默认) dark-暗色
  const theme = useStorage<string>('theme', ThemeEnum.DARK)

  // 设置主要颜色
  const PrimaryColor = ref('')
  const setPrimaryColor = (type: ThemeEnum) => {
    const colorMap: { [key: string]: string } = {
      dark: '#a9dfd8',
      light: '',
      auto: '',
    }
    // 根据类型获取对应的颜色值
    PrimaryColor.value = colorMap[type as string] || colorMap.auto
  }

  setPrimaryColor(ThemeEnum.DARK)

  watch(
    theme,
    (newTheme, oldTheme) => {
      if (newTheme !== oldTheme) {
        // 执行切换主题的操作
        const isDarkTheme = newTheme === ThemeEnum.DARK
        if (oldTheme === void 0) {
          // 首次进入时， 无需动画
          applyTheme(isDarkTheme)
        } else {
          // 主动切换时，播放动画
          transitionTheme(isDarkTheme)
        }
        setPrimaryColor(ThemeEnum.DARK)
      }
    },
    {
      immediate: true, // 立即执行，确保在侦听器创建时执行一次
    }
  )
  // actions
  /**
   * 切换主题
   */
  function changeTheme(val: ThemeEnum) {
    theme.value = val
  }
  function applyTheme(isDark: boolean) {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  /**
   * 主题切换动画
   */
  function transitionTheme(isDarkTheme: boolean) {
    let transition: any

    if ('startViewTransition' in document) {
      transition = document.startViewTransition(() => {
        // 动画过渡切换主题色
        applyTheme(isDarkTheme)
      })
    } else {
      // 不支持 startViewTransition，直接切换主题色
      applyTheme(isDarkTheme)
    }
    if (!transition) return

    // 等待themeButton元素出现
    const waitForThemeButton = (): Promise<HTMLElement> => {
      return new Promise((resolve) => {
        const checkButton = () => {
          const themeButton = document.getElementById('themeButton')
          if (themeButton) {
            resolve(themeButton)
          } else {
            // 使用 requestAnimationFrame 等待下一帧再检查
            requestAnimationFrame(checkButton)
          }
        }
        checkButton()
      })
    }

    waitForThemeButton().then((themeButton) => {
      // 获取themeButton的坐标
      const { x, y } = themeButton.getBoundingClientRect()

      transition.ready.then(() => {
        // 获取鼠标的坐标
        const clientX = x
        const clientY = y

        // 计算最大半径
        const radius = Math.hypot(
          Math.max(clientX, innerWidth - clientX),
          Math.max(clientY, innerHeight - clientY)
        )

        // 圆形动画扩散开始
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0% at ${clientX}px ${clientY}px)`,
              `circle(${radius}px at ${clientX}px ${clientY}px)`,
            ],
          },
          // 设置时间，已经目标伪元素
          {
            duration: 600,
            pseudoElement: '::view-transition-new(root)',
          }
        )
      })
    })
  }

  return {
    fontSize,
    setFontSize,
    theme,
    changeTheme,
    PrimaryColor,
  }
})
