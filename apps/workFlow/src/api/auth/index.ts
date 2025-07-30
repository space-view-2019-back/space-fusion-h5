import axios from '@/utils/request'

import {
  BasicModel,
  LoginByMobile,
  LoginByMobileApiResult,
  SendSmsCode,
  SendSmsCodeResult,
  UserCascaderList,
  UserList,
  UserListResult,
} from './types'

/**
 * 注销
 */
export function logoutApi() {
  return axios.post('/user/logout', {})
}

/**
 * 获取手机验证码
 */
export function sendSmsCodeApi(data: SendSmsCode) {
  return axios.post<SendSmsCodeResult>('/user/sendSmsCode', data)
}

/**
 * 手机验证码登录
 */
export function loginByMobileApi(data: LoginByMobile) {
  return axios.post<LoginByMobileApiResult>('/user/loginByMobile', data)
}

/**
 * 获取用户列表
 */
export function getUserListApi(data: UserList) {
  return axios.post<UserListResult>('/user/getUserList', data)
}

/**
 * 获取部门用户列表
 */
export function getUserCascaderListApi() {
  return axios.post<UserCascaderList[]>('/dept/selectList', {})
}
