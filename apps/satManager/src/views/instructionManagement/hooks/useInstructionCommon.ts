/**
 * 指令管理通用组合式函数
 */
import { computed } from 'vue'

import { getInsStatus, getInsType, getTagType } from './useInstructionUtils'

/**
 * 指令通用功能 hooks
 */
export function useInstructionCommon() {
  // 获取指令类型的计算属性
  const getInsTypeComputed = computed(() => getInsType)
  // 获取指令状态的计算属性
  const getInsStatusComputed = computed(() => getInsStatus)
  // 获取 Tag 类型的计算属性
  const getTagTypeComputed = computed(() => getTagType)

  return {
    getInsType: getInsTypeComputed,
    getInsStatus: getInsStatusComputed,
    getTagType: getTagTypeComputed,
  }
}
