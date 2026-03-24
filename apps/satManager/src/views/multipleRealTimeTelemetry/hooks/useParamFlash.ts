import Bus from '@satManager/utils/eventbus'

import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * 参数闪烁动画 Hook
 * 用于 el-table-v2 表格中参数定位时的滚动和闪烁效果
 */
export function useParamFlash(
  TableRef: Ref<any>,
  tableData: Ref<any[]>,
  winValue: () => string
) {
  // 闪烁状态
  const flashParamKey = ref<string | null>(null)
  const flashIndex = ref<string | number>(-1)
  let flashTimer: ReturnType<typeof setTimeout> | null = null

  // 行高
  const ROW_HEIGHT = 40

  // 获取参数的唯一标识（使用稳定字段 pc + pn）
  const getParamKey = (item: any) => {
    return `${item.pn}`
  }

  // 处理参数定位
  const handleLocateParam = (data: {
    pkgCode: string
    paramId?: string
    pc?: string
    pn?: string
  }) => {
    // 只处理当前窗口的包
    const currentWinValue = winValue()
    if (data.pkgCode !== currentWinValue) return

    // 查找参数索引
    const paramIndex = tableData.value.findIndex((item: any) => {
      // 优先用 pc + pn 匹配（更可靠）
      if (data.pc && data.pn) {
        return item.pc === data.pc && item.pn === data.pn
      }
      // 其次用 paramId 匹配（检查 paramIdMap 的值）
      if (data.paramId && item.paramIdMap) {
        return Object.values(item.paramIdMap).includes(data.paramId)
      }
      return false
    })

    if (paramIndex >= 0 && TableRef.value) {
      // 计算滚动位置（行索引 * 行高）
      const scrollPosition = paramIndex * ROW_HEIGHT

      // 清除之前的定时器和效果
      if (flashTimer) {
        clearTimeout(flashTimer)
      }

      // 滚动到目标行
      TableRef.value.scrollToTop(scrollPosition)

      // 设置闪烁状态
      const paramData = tableData.value[paramIndex]
      flashParamKey.value = getParamKey(paramData)
      flashIndex.value = paramIndex

      // 5秒后清除闪烁状态
      flashTimer = setTimeout(() => {
        flashParamKey.value = null
        flashIndex.value = -1
      }, 5000)
    }
  }

  // 清理资源
  const cleanup = () => {
    Bus.$off('locateParam')
    if (flashTimer) {
      clearTimeout(flashTimer)
      flashTimer = null
    }
  }

  // 生命周期
  onMounted(() => {
    Bus.$on('locateParam', handleLocateParam)
  })

  onBeforeUnmount(() => {
    cleanup()
  })

  return {
    flashParamKey,
    flashIndex,
    getParamKey,
    handleLocateParam,
    cleanup,
  }
}
