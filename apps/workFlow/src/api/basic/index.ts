import axios from '@/utils/request'

import { HolidayEnum } from '../process/types'
import { EnumListModal, typeEnum, UnWageList } from './types'

/**
 * 获取节假日
 */
export function getUnWageListApi(data: UnWageList) {
  return axios.postJson<
    Record<string, HolidayEnum.Holiday | HolidayEnum.Weekend>
  >('/space-cloud-wfms/date/getUnWageList', data)
}

/**
 * 获取选择框
 */
export function getSelectListApi(type: typeEnum) {
  return axios.post<OptionType[]>('/space-cloud-wfms/basic/getSelectList', {
    type,
  })
}

/**
 * 获取系统时间
 */
export function getServerTimeApi() {
  return axios.post<string>('/space-cloud-wfms/basic/getServerTime', {})
}

/**
 * 获取字典列表
 */
export function getEnumListApi() {
  return axios.postJson<EnumListModal[]>(
    '/space-cloud-wfms/basic/getEnumList',
    {
      type: '1',
    }
  )
}

export function updateEnumApi(data: any) {
  return axios.postJson<string>('/space-cloud-wfms/basic/updateEnum', data)
}
/**
 * 查询指定用户业务扩展数据
 */
export function getUserBuExtInfoApi(userId: string) {
  return axios.post<{
    userId: string
    techGroup: string
  }>('/space-fusion-basic/userExt/getUserBuExtInfo', { userId })
}
