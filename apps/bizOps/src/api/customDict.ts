// 使用 @common 而非 '@/utils'：本模块会被 OA 应用动态引入（跨应用引用需避免应用私有别名）
import request from '@common/utils/request'

const BASE = '/space-fusion-biz-ops/customDict'

/**
 * 字典值类型
 */
export enum CustomDictTypeEnum {
  TXT = 'txt',
  SELECT = 'select',
  JSON = 'json',
}

export const CustomDictTypeOptions = [
  { label: '文本类型', value: CustomDictTypeEnum.TXT },
  { label: '下拉列表', value: CustomDictTypeEnum.SELECT },
  { label: '对象类', value: CustomDictTypeEnum.JSON },
]

export const CustomDictTypeLabelMap: Record<string, string> = {
  [CustomDictTypeEnum.TXT]: '文本类型',
  txt: '文本类型',
  '1': '文本类型',
  TXT: '文本类型',
  [CustomDictTypeEnum.SELECT]: '下拉列表',
  select: '下拉列表',
  '2': '下拉列表',
  SELECT: '下拉列表',
  [CustomDictTypeEnum.JSON]: '对象类',
  json: '对象类',
  '3': '对象类',
  JSON: '对象类',
}

/**
 * 字典选项（下拉类型字典 value 数组中的元素）
 */
export interface CustomDictOption {
  label: string
  value: string | number
  [property: string]: any
}

/**
 * 自定义字典 VO
 */
export interface CustomDictVO {
  id?: number | string
  /**
   * 字典名称
   */
  name?: string
  /**
   * 标签
   */
  label?: string
  /**
   * 值（select / json 类型为 JSON 字符串）
   */
  value?: string
  /**
   * 字典值类型：txt / select / json
   */
  type?: string | number
  /**
   * 类型描述
   */
  typeDesc?: string
  createdAt?: string
  updatedAt?: string
  createdBy?: string | number
  [property: string]: any
}

/**
 * 分页查询参数
 */
export interface QueryCustomDictDTO {
  name?: string
  label?: string
  value?: string
  type?: string
  current?: number
  size?: number
  [property: string]: any
}

/**
 * 保存参数（id 为空为新增）
 */
export interface SaveCustomDictDTO {
  id?: number | string
  name: string
  label: string
  value: string
  type: string
  [property: string]: any
}

/**
 * 删除参数
 */
export interface RemoveCustomDictDTO {
  dataId: number | string
}

export interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  [property: string]: any
}

/**
 * 自定义字典分页列表
 */
export function getCustomDictListPageApi(data: QueryCustomDictDTO) {
  return request.postJson<PageResult<CustomDictVO>>(`${BASE}/listPage`, data)
}

/**
 * 保存自定义字典（id 为空为新增，否则为修改）
 */
export function saveCustomDictApi(data: SaveCustomDictDTO) {
  return request.postJson<number | string>(`${BASE}/save`, data)
}

/**
 * 删除自定义字典
 */
export function deleteCustomDictApi(data: RemoveCustomDictDTO) {
  return request.postJson<boolean>(`${BASE}/delete`, data)
}

/**
 * 按字典标签查询字典项（标签全局唯一，最多返回一条）
 */
export function listCustomDictByLabelApi(label: string) {
  return request.post<CustomDictVO>(`${BASE}/listByLabel`, { label })
}

/**
 * 按字典标签列表查询参数
 */
export interface QueryCustomDictByLabelListDTO {
  /**
   * 字典标签列表
   */
  labelList: string[]
}

/**
 * 按字典标签列表查询字典项
 * @param labelList 字典标签列表（传空数组表示不筛选，返回全部已配置标签的字典项）
 * @returns 标签 -> 字典项 映射
 */
export function listCustomDictByLabelListApi(labelList: string[] = []) {
  const data: QueryCustomDictByLabelListDTO = { labelList }
  return request.postJson<Record<string, CustomDictVO>>(
    `${BASE}/listByLabelList`,
    data
  )
}

/**
 * 规范化类型展示文案
 */
export function getCustomDictTypeLabel(type?: string | number) {
  if (type === undefined || type === null || type === '') return '-'
  return CustomDictTypeLabelMap[String(type)] || String(type)
}

/**
 * 规范化类型为接口 code
 */
export function normalizeCustomDictType(
  type?: string | number
): CustomDictTypeEnum | '' {
  const key = String(type ?? '')
  if (
    key === CustomDictTypeEnum.TXT ||
    key === '1' ||
    key === 'TXT' ||
    key === '文本类型'
  ) {
    return CustomDictTypeEnum.TXT
  }
  if (
    key === CustomDictTypeEnum.SELECT ||
    key === '2' ||
    key === 'SELECT' ||
    key === '下拉列表'
  ) {
    return CustomDictTypeEnum.SELECT
  }
  if (
    key === CustomDictTypeEnum.JSON ||
    key === '3' ||
    key === 'JSON' ||
    key === '对象类'
  ) {
    return CustomDictTypeEnum.JSON
  }
  return ''
}
