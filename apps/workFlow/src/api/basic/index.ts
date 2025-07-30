import axios from '@/utils/request'

import { HolidayEnum } from '../process/types'
import { EnumListModal, typeEnum, UnWageList } from './types'

/**
 * 获取节假日
 */
export function getUnWageListApi(data: UnWageList) {
  return axios.post<Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>>(
    '/date/getUnWageList',
    data
  )
}

/**
 * 获取选择框
 */
export function getSelectListApi(type: typeEnum) {
  return axios.post<OptionType[]>('/basic/getSelectList', { type })
}

/**
 * 获取系统时间
 */
export function getServerTimeApi() {
  return axios.post<string>('/basic/getServerTime', {})
}

/**
 * 获取字典列表
 */
export function getEnumListApi() {
  return axios.post<EnumListModal[]>('/basic/getEnumList', {
    type: '1',
  })
}

export function updateEnumApi(data: any) {
  return axios.post<string>('/basic/updateEnum', data)
}
