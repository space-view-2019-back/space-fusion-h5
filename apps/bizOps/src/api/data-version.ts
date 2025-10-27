import request from '@/utils/request'

/**
 * 历史版本列表
 */
export function getDataVersionListApi(data: DataVersionQueryDTO) {
  return request.postJson<DataVersionQueryDTO>(
    '/space-fusion-biz-ops/data-version/listPage',
    data
  )
}

/**
 * 收入计划查询
 */
export interface DataVersionQueryDTO {
  /**
   * countId
   */
  countId?: string
  /**
   * 当前页
   */
  current?: number
  /**
   * 数据ID
   */
  dataId?: string
  /**
   * 单页分页条数限制
   */
  maxLimit?: number
  /**
   * 自动优化 COUNT SQL
   */
  optimizeCountSql?: boolean
  /**
   * {@link #optimizeJoinOfCountSql()}
   */
  optimizeJoinOfCountSql?: boolean
  /**
   * 排序字段信息
   */
  orders?: OrderItem[]
  /**
   * 查询数据列表
   */
  records?: BDataVersion[]
  /**
   * 是否进行 count 查询
   */
  searchCount?: boolean
  /**
   * 每页显示条数，默认 10
   */
  size?: number
  /**
   * 总数
   */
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
 *
 * </p>
 *
 * BDataVersion
 */
export interface BDataVersion {
  /**
   * 改变数据（JSON）
   */
  changeData?: string
  /**
   * 创建时间
   */
  createdAt?: string
  /**
   * 创建人
   */
  createdBy?: number
  /**
   * 数据ID
   */
  dataId?: number
  /**
   * 处理类型（1数据变动，2审批回退）
   */
  handleType?: number
  /**
   * ID
   */
  id?: number
  /**
   * 请求ID
   */
  requestId?: number
  /**
   * 版本数据（JSON）
   */
  versionData?: string
  /**
   * 版本类型
   */
  versionType?: number
  [property: string]: any
}

export enum VersionTypeEnum {
  RECEIVABLE_PLAN_MAIN = 1, // 收入计划
  RECEIVABLE_PLAN_NODE = 2, // 收入计划节点
  PROJECT_INFO = 3, // 项目信息
}
