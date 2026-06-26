import { useStorage } from '@vueuse/core'
import { VXETable } from 'vxe-table'

import { ref, watch } from 'vue'

import { defineStore } from 'pinia'

import { ThemeEnum } from '../../enums/ThemeEnum'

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

  setPrimaryColor(ThemeEnum.LIGHT)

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
        setPrimaryColor(ThemeEnum.LIGHT)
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
  function applyTheme(isDark: boolean, updateTable: boolean = true) {
    if (isDark) {
      document.documentElement.classList.add('dark')
      if (updateTable) {
        VXETable.setTheme('dark')
      }
    } else {
      document.documentElement.classList.remove('dark')
      if (updateTable) {
        VXETable.setTheme('light')
      }
    }
  }

  /**
   * 主题切换动画
   */
  function transitionTheme(isDarkTheme: boolean) {
    let transition: any

    if ('startViewTransition' in document) {
      transition = document.startViewTransition(() => {
        // 动画过渡切换主题色，不立即更新表格主题
        applyTheme(isDarkTheme, false)
      })
    } else {
      // 不支持 startViewTransition，直接切换主题色
      applyTheme(isDarkTheme)
    }
    if (!transition) return
    const themeButton = document.getElementById('themeButton')
    // 获取themeButton的坐标
    if (!themeButton?.getBoundingClientRect) return
    const { x, y } = themeButton!.getBoundingClientRect()

    transition.ready.then(() => {
      // 在动画准备开始时更新表格主题，使其与动画同步进行
      if (isDarkTheme) {
        VXETable.setTheme('dark')
      } else {
        VXETable.setTheme('light')
      }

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
  }

  return {
    fontSize,
    setFontSize,
    theme,
    changeTheme,
    PrimaryColor,
    applyTheme,
  }
})
