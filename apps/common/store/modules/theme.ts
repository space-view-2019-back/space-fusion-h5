import { useStorage } from '@vueuse/core'
import { VXETable } from 'vxe-table'

import { ref, watch } from 'vue'

import { defineStore } from 'pinia'

import { ThemeEnum } from '../../enums/ThemeEnum'

/** bizOps 等应用可声明支持卫星主题；并兼容 BASE_URL 判断 */
export function isSatelliteThemeSupported() {
  if (document.documentElement.dataset.supportSatelliteTheme === 'true') {
    return true
  }
  try {
    return String(import.meta.env.BASE_URL || '').includes('sf-biz-ops')
  } catch {
    return false
  }
}

function isDarkLikeTheme(themeVal: string) {
  return themeVal === ThemeEnum.DARK || themeVal === ThemeEnum.SATELLITE
}

// setup
export const useThemeStore = defineStore('theme', () => {
  // state
  // 文字大小
  const fontSize = useStorage<string>('--font-size', '12px')
  const setFontSize = (size: string) => {
    fontSize.value = size
  }

  // 主题：light-白天 / dark-黑夜 / satellite-卫星
  const theme = useStorage<string>('theme', ThemeEnum.DARK)

  // 设置主要颜色
  const PrimaryColor = ref('')
  const setPrimaryColor = (type: ThemeEnum) => {
    const colorMap: { [key: string]: string } = {
      dark: '#a9dfd8',
      satellite: '#a9dfd8',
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
        // 不支持卫星主题的应用：回落为暗色，避免共享 localStorage 污染
        if (
          newTheme === ThemeEnum.SATELLITE &&
          !isSatelliteThemeSupported()
        ) {
          theme.value = ThemeEnum.DARK
          return
        }

        if (oldTheme === void 0) {
          // 首次进入时， 无需动画
          applyThemeMode(newTheme)
        } else {
          // 主动切换时，播放动画
          transitionTheme(newTheme)
        }
        setPrimaryColor(newTheme as ThemeEnum)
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

  /**
   * 按主题枚举应用 class（light / dark / satellite）
   */
  function applyThemeMode(themeVal: string, updateTable: boolean = true) {
    const root = document.documentElement
    root.classList.remove('dark', 'satellite')

    if (themeVal === ThemeEnum.SATELLITE) {
      // 卫星主题基于暗色，再叠加 .satellite 配色
      root.classList.add('dark', 'satellite')
      if (updateTable) {
        VXETable.setTheme('dark')
      }
      return
    }

    if (themeVal === ThemeEnum.DARK) {
      root.classList.add('dark')
      if (updateTable) {
        VXETable.setTheme('dark')
      }
      return
    }

    if (updateTable) {
      VXETable.setTheme('light')
    }
  }

  /**
   * 兼容旧调用：仅按是否暗色切换（会清除 satellite class）
   */
  function applyTheme(isDark: boolean, updateTable: boolean = true) {
    applyThemeMode(isDark ? ThemeEnum.DARK : ThemeEnum.LIGHT, updateTable)
  }

  /**
   * 主题切换动画
   */
  function transitionTheme(themeVal: string) {
    let transition: any
    const darkLike = isDarkLikeTheme(themeVal)

    if ('startViewTransition' in document) {
      transition = document.startViewTransition(() => {
        // 动画过渡切换主题色，不立即更新表格主题
        applyThemeMode(themeVal, false)
      })
    } else {
      // 不支持 startViewTransition，直接切换主题色
      applyThemeMode(themeVal)
    }
    if (!transition) return
    const themeButton = document.getElementById('themeButton')
    // 获取themeButton的坐标
    if (!themeButton?.getBoundingClientRect) return
    const { x, y } = themeButton!.getBoundingClientRect()

    transition.ready.then(() => {
      // 在动画准备开始时更新表格主题，使其与动画同步进行
      VXETable.setTheme(darkLike ? 'dark' : 'light')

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
    applyThemeMode,
  }
})
