import { RoleEnum } from '@/views/flow/types'

/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean
  info: T
  msg?: string
  code?: string
}

/**
 * 登录数据类型
 */
export interface LoginData {
  username: string
  password: string
}

export interface LoginByMobileData {
  mobile: string
  smsCode: string
}

/**
 * 发送手机验证码
 */
export interface SendSmsCode {
  mobile: string
}

/**
 * 验证码登录
 */
export interface LoginByMobile {
  mobile: string
  smsCode: string
}

export interface LoginByMobileApiResult {
  code?: string
  gzipped: boolean
  info: string
  msg?: string
  success: boolean
}

/**
 * 发送验证码结果
 */
export interface SendSmsCodeResult {
  gzipped: boolean
  info: string
  success: boolean
}

/**
 * Token响应类型
 */
export interface TokenResult {
  accessToken: string
  refreshToken: string
  expires: number
}

/**
 * 验证码类型
 */
export interface VerifyCode {
  verifyCodeImg: string
  verifyCodeKey: string
}

/**
 * 获取用户列表输入参数
 */
export interface UserList {
  likeTechGroup?: string
  size: number
  current: number
  roleIds?: RoleEnum[]
}

/**
 * 获取用户列表结果
 */
export interface UserListResult {
  records: User[]
  total: number
  size: number
  current: number
  orders: any[]
  optimizeCountSql: boolean
  hitCount: boolean
  searchCount: boolean
  pages: number
}
export interface User {
  id: string
  username: string
  nickname: string
  mobile: string
  createTime: string
  status: number
  role: string
  techGroup: string
  onLine: boolean
}

export interface UserCascaderList {
  label: string
  value: string
  disabled?: boolean
  techGroup: null | string
  children: UserCascaderList[]
}
