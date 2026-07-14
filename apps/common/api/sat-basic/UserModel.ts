import axios from '../../utils/request'
import {
  AuthMenuItem,
  createOrUpdateUserQuery,
  getUserListQuery,
  getUserListRES,
  getUserPermissionsRES,
  LogoInfo,
  queryAuthedParamGroupQuery,
  queryAuthedParamGroupRES,
  queryAuthedSatelliteGroupRES,
  selectUserListRES,
  userInfoRES,
} from './types/UserModelTypes'

/**
 * 获取用户拥有权限的遥测包信息和参数信息
 * @param satelliteId 卫星id,可为空
 * @param {Boolean} isQueryGroup 是否追加查询分组信息
 */
export const queryAuthedParamGroup = (data?: queryAuthedParamGroupQuery) => {
  return axios.post<queryAuthedParamGroupRES>(
    `/space-fusion-basic/user/queryAuthedParamGroup`,
    data
  )
}

/**
 * 查询用户拥有权限的的星座卫星信息
 * @param menuId 可选，若传入，则传入对应页面用户拥有权限的星座卫星信息
 */
export const queryAuthedSatelliteGroup = (
  menuId: string,
  type?: number,
  allSat?: boolean
) => {
  return axios.postJson<queryAuthedSatelliteGroupRES>(
    `/sat-basic/satellite/queryAuthedSatellite`,
    { menuId, type, allSat }
  )
}

/**
 * 查询星座卫星信息
 */
export const querySatelliteGroup = () => {
  return axios.get<queryAuthedSatelliteGroupRES>(
    `/sat-ait-handle/satelite/queryAuthedSatellite`,
    {}
  )
}

/**
 * 获取当前登录用户的所有信息(id、userCode、nickname、roles、menus、permissions）
 */
export const getInfo = () => {
  return axios.post<userInfoRES>(`/space-fusion-basic/user/getUserDetail`, {})
}

/**
 * 获取验证码
 * @param mobile 手机号
 * @returns
 */
export const reCaptcha = (mobile: string, googleResponse: string) => {
  return axios.postJson<string>(`/space-fusion-basic/user/reCaptcha`, {
    mobile,
    googleResponse,
  })
}

/**
 * 通过手机号和短信验证码登录
 * @param mobile 手机号
 * @param smsCode 验证码
 * @param authCode google校验码
 * @returns
 */
export const doLoginByMobile = (
  mobile: string,
  smsCode: string,
  authCode: string
) => {
  return axios.postJson<string>(`/space-fusion-basic/user/loginByMobile`, {
    mobile,
    smsCode,
    authCode,
  })
}

/**
 * 注销当前登录用户
 */
export const doLogout = () => {
  return axios.postJson<string>(`/space-fusion-basic/user/logout`, {})
}

/**
 * 获取用户授权的路由列表
 */
export const getAuthRouters = (systemId: string) => {
  return axios.postJson<AuthMenuItem[]>(
    `/space-fusion-basic/user/getAuthRouters`,
    {
      systemId,
    }
  )
}

/**
 * 创建或更新用户
 */
export const createOrUpdateUser = (data: createOrUpdateUserQuery) => {
  return axios.postJson<string>(`/space-fusion-basic/user/saveOrUpdate`, data)
}

/**
 * 获取用户列表
 */
export const getUserList = (data: getUserListQuery) => {
  return axios.postJson<getUserListRES[]>(`/space-fusion-basic/user/list`, data)
}

export const getUserListV2 = (data: getUserListQuery) => {
  return axios.postJson<getUserListRES[]>(
    `/space-fusion-basic/user/rosterList`,
    data
  )
}

/**
 * 获取用户下拉列表
 */
export const getUserSelectList = () => {
  return axios.post<selectUserListRES>(
    `/space-fusion-basic/user/selectList`,
    {}
  )
}

/**
 * 获取来源列表
 */
export const getSourceListApi = () => {
  return axios.get<{ label: string; value: string | number }[]>(
    `/space-fusion-basic/user/getSourceList`,
    {}
  )
}

/**
 * 切换用户状态
 */
export const changeUserStatusApi = (userId: string, status: number) => {
  return axios.postJson<string>(`/space-fusion-basic/user/changeUserStatus`, {
    userId,
    status,
  })
}

/**
 * 获取角色列表
 */
export const getRoleListApi = () => {
  return axios.get<{ label: string; value: string | number }[]>(
    `/space-fusion-basic/user/roleList`,
    {}
  )
}

/**
 * 校验用户唯一性
 */
export const checkUserUniqueApi = (account: string, id?: string | null) => {
  return axios.postJson<string>(`/space-fusion-basic/user/checkAccount`, {
    account,
    userId: id,
  })
}

/**
 * 强制注销用户
 */
export const forceLogoutApi = (userId: string) => {
  return axios.post<string>(`/space-fusion-basic/user/userLogout`, {
    userId,
  })
}

/**
 * 获取用户LOGO信息
 */
export const getLogoInfoApi = () => {
  return axios.get<LogoInfo>(`/space-fusion-basic/user/getLogoInfo`, {})
}

/**
 * token 登陆
 */
export const loginByTokenApi = (authCode: string) => {
  return axios.postJson<string>(
    `/space-fusion-basic/user/loginByToken?authCode=${authCode}`,
    {}
  )
}

/**
 * 获取所有用户映射
 */
export const getAllUserMapApi = () => {
  return axios.get<Record<string, string>>(
    `/space-fusion-basic/user/getBasicInfo`,
    {}
  )
}

/**
 * 获取带离职人员用户列表
 */
export const getUserListAllApi = () => {
  return axios.post<selectUserListRES>(
    `/space-fusion-basic/user/userListAll`,
    {}
  )
}

/**
 * 刷新在线用户公共授权
 */
export const refreshOnlineUserPermissionApi = () => {
  return axios.post<string>(
    `/space-fusion-basic/user/refreshOnlineUserPermission`,
    {}
  )
}

/**
 * 查看用户拥有的权限（菜单+卫星）
 * @param userId 用户ID
 */
export const getUserPermissions = (userId: string | number) => {
  return axios.post<getUserPermissionsRES>(
    `/space-fusion-basic/user/getUserPermissions`,
    { userId }
  )
}
