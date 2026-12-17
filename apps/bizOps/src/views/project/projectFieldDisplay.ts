import {
  getProjectEnumLabel,
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from '@bizOps/constants/projectEnums'

/** 项目类型：1-开拓项目，2-立项项目 */
export function formatProjectType(code?: number | string | null) {
  return getProjectEnumLabel(PROJECT_TYPE_OPTIONS, code)
}

/** 项目分类：1-型号 2-单机产品销售 3-协外 4-预先研究 5-自主研发 */
export function formatProjectCategory(code?: number | string | null) {
  return getProjectEnumLabel(PROJECT_CATEGORY_OPTIONS, code)
}

/** 项目状态：1-推进中 2-转订单 3-关闭 */
export function formatProjectStatus(code?: number | string | null) {
  return getProjectEnumLabel(PROJECT_STATUS_OPTIONS, code)
}
