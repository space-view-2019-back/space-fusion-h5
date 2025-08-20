/**
 * 包含部门信息的 `SaveDeptDto` 对象，包含新增或更新的部门信息。
 *
 * SaveDeptDto
 */
export interface deptModel {
  /**
   * 部门名称
   */
  deptName: string
  /**
   * ID
   */
  id?: number
  /**
   * 上级ID
   */
  parentId?: number
}

export interface deptRES {
  status: boolean
  code: string
  msg: string
  info: string
}

/**
 * CommonResponse<List<DeptVo>> 成功时返回包含部门层级结构的通用响应对象。
 *
 * CommonResponseListDeptVo
 */
export interface deptListRES {
  /**
   * 错误编码(404等...)，详见ErrorResponseEnum
   */
  label: string
  value: string
  code?: string
  /**
   * 返回数据
   */
  info?: DeptVo[]
  /**
   * 错误消息(缺少必填参数等...)
   */
  msg?: string
  /**
   * 返回状态 true：成功 false：失败
   */
  status?: boolean
  key: string
  [property: string]: any
}

/**
 * com.ht.cloud.model.vo.dept.DeptVo
 *
 * DeptVo
 */
export interface DeptVo {
  /**
   * 子节点
   */
  children?: DeptVo[]
  /**
   * 部门名称
   */
  deptName?: string
  /**
   * id
   */
  id?: number
  /**
   * 上级ID
   */
  parentId?: number

  /**
   * 自定义属性
   */
  label: string
  type?: string
}
