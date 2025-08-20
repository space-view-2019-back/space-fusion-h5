import axios from '../../utils/request'
import { DingMessage } from './types/DingTypes'
import { DDInfoRES } from './types/UserModelTypes'

/**
 * 通过手机号获取钉钉信息
 */

export const getDingInfoApi = (mobile: string) => {
  return axios.post<DDInfoRES>(`/space-fusion-basic/ding/getDingInfo`, {
    mobile,
  })
}

/**
 * 获取钉钉登录url
 */
export function getDingLoginUrlApi() {
  return axios.get('/space-fusion-basic/ding/getDingLoginUrl', {})
}

/**
 * 获取钉钉消息发送列表
 */
export function messageListApi(menuId: string, satelliteId?: string) {
  return axios.postJson<DingMessage[]>('/space-fusion-basic/ding/messageList', {
    menuId,
    satelliteId,
  })
}

/**
 * 钉钉Code
 */
export function dingCodeApi(data: { authCode: string; state?: any }) {
  return axios.get<string>('/space-fusion-basic/ding/auth', data)
}

/**
 * 钉钉Code
 */
export function dingSnsAuthApi(authCode: string) {
  return axios.get<string>('/space-fusion-basic/ding/snsAuth', {
    authCode,
  })
}
