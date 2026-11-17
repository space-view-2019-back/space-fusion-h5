/** 项目模块枚举：后端传数字 code，前端用 label 展示 */

export interface ProjectEnumOption {
  label: string
  value: number
}

/**
 * 项目模块使用的自定义字典标签（下拉框与回显统一取自自定义字典）
 */
export const PROJECT_DICT_LABELS = [
  'projectType',
  'businessType',
  'projectTypeAttr',
  'projectCategory',
]

/** 项目类型 */
export const PROJECT_TYPE_OPTIONS: ProjectEnumOption[] = [
  { label: '开拓项目', value: 1 },
  { label: '立项项目', value: 2 },
]

/** 业务类型（后续会扩充，勿写死 1~N 循环） */
export const BUSINESS_TYPE_OPTIONS: ProjectEnumOption[] = [
  { label: '航天技术应用-民品', value: 1 },
]

/** 项目类型属性 */
export const PROJECT_TYPE_ATTR_OPTIONS: ProjectEnumOption[] = [
  { label: '其他', value: 1 },
  { label: '研发', value: 2 },
  { label: '技改', value: 3 },
]

/** 项目类别 */
export const PROJECT_CATEGORY_OPTIONS: ProjectEnumOption[] = [
  { label: '技术服务', value: 1 },
  { label: '产品销售', value: 2 },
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
