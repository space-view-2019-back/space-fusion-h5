import {
  BUSINESS_TYPE_OPTIONS,
  getProjectEnumLabel,
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_TYPE_ATTR_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '@bizOps/constants/projectEnums'
import { useCustomDictStore } from '@bizOps/store/modules/customDict'

/**
 * 读取自定义字典文案
 * @param label 字典标签
 * @param value 字典值
 * @returns 文案；字典未加载或未匹配时返回空串
 */
function getDictLabel(label: string, value?: string | number | null): string {
  try {
    return useCustomDictStore().getDictLabel(label, value)
  } catch (error) {
    // Pinia 未就绪等异常场景下静默回退到静态枚举
    console.warn('读取自定义字典失败:', error)
    return ''
  }
}

export function formatTaskSourceList(value: unknown): string {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join('、') || '--'
  }
  if (typeof value === 'string' && value) return value
  return '--'
}

export function formatAttachmentList(value: unknown): string {
  if (!Array.isArray(value) || !value.length) return '--'
  return value
    .map((item: any) => item?.fileName || item?.fileUrl)
    .filter(Boolean)
    .join('、')
}

export function formatProjectType(code?: number | string | null) {
  if (code === undefined || code === null || code === '') return '--'
  // 字典优先（可后台维护），字典未就绪时回退静态枚举
  return (
    getDictLabel('projectType', code) ||
    getProjectEnumLabel(PROJECT_TYPE_OPTIONS, code)
  )
}

export function formatBusinessType(code?: number | string | null) {
  if (code === undefined || code === null || code === '') return '--'
  return (
    getDictLabel('businessType', code) ||
    getProjectEnumLabel(BUSINESS_TYPE_OPTIONS, code)
  )
}

export function formatProjectTypeAttr(code?: number | string | null) {
  if (code === undefined || code === null || code === '') return '--'
  return (
    getDictLabel('projectTypeAttr', code) ||
    getProjectEnumLabel(PROJECT_TYPE_ATTR_OPTIONS, code)
  )
}

export function formatProjectCategory(code?: number | string | null) {
  if (code === undefined || code === null || code === '') return '--'
  return (
    getDictLabel('projectCategory', code) ||
    getProjectEnumLabel(PROJECT_CATEGORY_OPTIONS, code)
  )
}
