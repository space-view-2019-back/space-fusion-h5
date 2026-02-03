import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询型号角色绑定用户列表
export const getModelRoleUserPageApi = (data: {
  current?: number
  size?: number
  userId?: number | string
  modelId?: number | string
  roleId?: number | string
  [key: string]: any
}) => {
  return axios.postJson<WaveModelRoleUserQueryDTO>(
    `${baseUrl}/wave/model/role/user/page`,
    data
  )
}

// 根据用户ID查询型号角色绑定用户列表
export const getModelRoleUserByUserIdApi = (userId: string | number) => {
  return axios.post<RWaveModelRoleUser>(
    `${baseUrl}/wave/model/role/user/listByUserId`,
    {
      userId,
    }
  )
}

// 根据型号角色ID查询型号角色绑定用户列表
export const getModelRoleUserByModelRoleIdApi = (
  modelRoleId: string | number
) => {
  return axios.post<RWaveModelRoleUserVO[]>(
    `${baseUrl}/wave/model/role/user/listByModelRoleId`,
    {
      modelRoleId,
    }
  )
}

/**
 * 根据ID查询型号角色绑定用户详情
 */
export const getModelRoleUserDetailApi = (id: string | number) => {
  return axios.post<RWaveModelRoleUserVO>(
    `${baseUrl}/wave/model/role/user/getById`,
    {
      id,
    }
  )
}

/**
 * 新增型号角色绑定用户
 */
export const saveModelRoleUserApi = (
  modelRoleId: string | number,
  userId: string | number
) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/user/save`, {
    modelRoleId,
    userId,
  })
}

/**
 * 更新型号角色绑定用户
 */
export const updateModelRoleUserApi = (
  id: string | number,
  modelRoleId: string | number,
  userId: string | number
) => {
  return axios.postJson(`${baseUrl}/wave/model/role/user/update`, {
    id,
    modelRoleId,
    userId,
  })
}

/**
 * 删除型号角色绑定用户（逻辑删除）
 */
export const deleteModelRoleUserApi = (id: string | number) => {
  return axios.post<any>(`${baseUrl}/wave/model/role/user/delete`, {
    id,
  })
}

/**
 * 批量删除型号角色绑定用户（逻辑删除）
 */
export const batchDeleteModelRoleUserApi = (ids: (string | number)[]) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/user/batchDelete`, ids)
}

/**
 * 注释:
 * 批量删除型号绑定角色（逻辑删除）
 */
// export const batchDeleteModelRoleUserApi = (ids: (string | number)[]) => {
//   return axios.postJson<any>(`${baseUrl}/wave/model/role/user/batchDelete`, ids)
// }

export interface WaveModelRoleUserQueryDTO {
  countId?: string
  current?: number
  maxLimit?: number
  /**
   * 型号ID
   */
  modelId?: number
  /**
   * 型号名称（模糊）
   */
  modelName?: string
  /**
   * 型号角色绑定ID
   */
  modelRoleId?: number
  optimizeCountSql?: boolean
  optimizeJoinOfCountSql?: boolean
  orders?: OrderItem[]
  records?: RWaveModelRoleUser[]
  /**
   * 角色ID
   */
  roleId?: number
  /**
   * 角色名称（模糊）
   */
  roleName?: string
  searchCount?: boolean
  size?: number
  total?: number
  /**
   * 用户ID
   */
  userId?: number
  [property: string]: any
}

/**
 * OrderItem
 */
export interface OrderItem {
  /**
   * 是否正序排列，默认 true
   */
  asc?: boolean
  /**
   * 需要进行排序的字段
   */
  column?: string
  [property: string]: any
}

/**
 * <p>
 * 型号角色绑定用户表
 * </p>
 *
 * RWaveModelRoleUser
 */
export interface RWaveModelRoleUser {
  /**
   * 创建时间
   */
  createAt?: string
  /**
   * 创建人ID
   */
  createBy?: number
  /**
   * 删除标志
   */
  delFlag?: boolean
  /**
   * 主键ID
   */
  id?: number
  /**
   * 型号角色绑定ID，关联r_wave_model_role.id
   */
  modelRoleId?: number
  /**
   * 更新时间
   */
  updateAt?: string
  /**
   * 更新人ID
   */
  updateBy?: number
  /**
   * 用户id
   */
  userId?: number
  [property: string]: any
}

/**
 * 型号角色绑定用户表VO
 */
export interface RWaveModelRoleUserVO {
  /**
   * 创建时间
   */
  createAt?: string
  /**
   * 创建人ID
   */
  createBy?: number
  /**
   * 删除标志
   */
  delFlag?: boolean
  /**
   * 主键ID
   */
  id?: number
  /**
   * 型号ID（扩展）
   */
  modelId?: number
  /**
   * 型号名称（扩展）
   */
  modelName?: string
  /**
   * 型号角色绑定ID，关联r_wave_model_role.id
   */
  modelRoleId?: number
  /**
   * 角色ID（扩展）
   */
  roleId?: number
  /**
   * 角色名称（扩展）
   */
  roleName?: string
  /**
   * 更新时间
   */
  updateAt?: string
  /**
   * 更新人ID
   */
  updateBy?: number
  /**
   * 用户id
   */
  userId?: number
  [property: string]: any
}
