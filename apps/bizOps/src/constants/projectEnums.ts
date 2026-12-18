/** 项目模块枚举：后端传数字 code，前端用 label 展示 */

export interface ProjectEnumOption {
  label: string
  value: number
}

/**
 * 项目类型：1-开拓项目，2-立项项目
 * 与后端 ProjectPageVO.projectType 枚举一致
 */
export const PROJECT_TYPE_CODE = {
  EXPLORE: 1,
  ESTABLISHED: 2,
} as const

export const PROJECT_TYPE_OPTIONS: ProjectEnumOption[] = [
  { label: '开拓项目', value: PROJECT_TYPE_CODE.EXPLORE },
  { label: '立项项目', value: PROJECT_TYPE_CODE.ESTABLISHED },
]

/**
 * 项目分类：1-整星/平台 2-单机产品/软件 3-地面设备/服务
 * 与后端 ProjectCreateDTO.projectCategory 枚举一致，
 * 同时决定后端生成项目代号的编号规则
 */
export const PROJECT_CATEGORY_OPTIONS: ProjectEnumOption[] = [
  { label: '整星/平台', value: 1 },
  { label: '单机产品/软件', value: 2 },
  { label: '地面设备/服务', value: 3 },
]

/**
 * 项目状态：1-推进中 2-转订单 3-关闭
 * 与后端 ProjectVO.projectStatus 枚举一致
 */
export const PROJECT_STATUS_OPTIONS: ProjectEnumOption[] = [
  { label: '推进中', value: 1 },
  { label: '转订单', value: 2 },
  { label: '关闭', value: 3 },
]

export function getProjectEnumLabel(
  options: ProjectEnumOption[],
  code?: number | string | null
): string {
  if (code === undefined || code === null || code === '') return '--'
  const num = Number(code)
  const hit = options.find((item) => item.value === num)
  return hit?.label ?? String(code)
}

/**
 * 中文 label → 枚举 value（导入模板回填用）
 * 兼容后端直接返回数字 code 的情况
 */
export function getProjectEnumValue(
  options: ProjectEnumOption[],
  raw?: number | string | null
): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined
  const text = String(raw).trim()
  if (!text) return undefined
  if (/^\d+$/.test(text)) {
    const num = Number(text)
    return options.some((item) => item.value === num) ? num : undefined
  }
  return options.find((item) => item.label === text)?.value
}
