import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 分页查询型号绑定角色列表
export const getModelRolePageApi = (data: {
  current?: number
  size?: number
  userId?: number | string
  modelId?: number | string
  roleId?: number | string
  [key: string]: any
}) => {
  return axios.postJson<WaveModelRoleQueryDTO>(
    `${baseUrl}/wave/model/role/page`,
    data
  )
}

// 根据型号ID查询型号绑定角色列表
export const getModelRoleByModelIdApi = (modelId: string | number) => {
  return axios.post<RWaveModelRoleVO[]>(
    `${baseUrl}/wave/model/role/listByModelId`,
    {
      modelId,
    }
  )
}

// 根据角色ID查询型号绑定角色列表
export const getModelRoleByIdApi = (id: string | number) => {
  return axios.post<RWaveModelRoleVO[]>(`${baseUrl}/wave/model/role/getById`, {
    id,
  })
}

// 新增型号绑定角色
export const saveModelRoleApi = (
  modelId: string | number,
  roleId: string | number
) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/save`, {
    modelId,
    roleId,
  })
}

// 更新型号绑定角色
export const updateModelRoleApi = (
  id: string | number,
  modelId: string | number,
  roleId: string | number
) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/update`, {
    id,
    modelId,
    roleId,
  })
}

// 删除型号绑定角色（逻辑删除）
export const deleteModelRoleApi = (id: string | number) => {
  return axios.post<any>(`${baseUrl}/wave/model/role/delete`, {
    id,
  })
}

// 批量删除型号绑定角色（逻辑删除）
export const batchDeleteModelRoleApi = (ids: (string | number)[]) => {
  return axios.postJson<any>(`${baseUrl}/wave/model/role/batchDelete`, ids)
}

export interface WaveModelRoleQueryDTO {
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
  optimizeCountSql?: boolean
  optimizeJoinOfCountSql?: boolean
  orders?: OrderItem[]
  records?: RWaveModelRole[]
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
  [property: string]: any
}

/**
 * com.baomidou.mybatisplus.core.metadata.OrderItem
 *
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
 * 型号绑定角色表
 * </p>
 *
 * RWaveModelRole
 */
export interface RWaveModelRole {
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
   * 型号ID，关联b_wave_model.id
   */
  modelId?: number
  /**
   * 角色ID，关联b_wave_role.id
   */
  roleId?: number
  /**
   * 更新时间
   */
  updateAt?: string
  /**
   * 更新人ID
   */
  updateBy?: number
  [property: string]: any
}

/**
 * 型号绑定角色表VO
 *
 * RWaveModelRoleVO
 */
export interface RWaveModelRoleVO {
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
   * 型号ID，关联b_wave_model.id
   */
  modelId?: number
  /**
   * 型号名称（扩展）
   */
  modelName?: string
  /**
   * 角色ID，关联b_wave_role.id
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
  [property: string]: any
}
