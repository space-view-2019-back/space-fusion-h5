import axios from '@oa/utils/request'

import { PlayCourseVO } from '../course'

/**
 * 保存培训
 */
export const saveTrainingApi = (data: SaveTraining) => {
  return axios.postJson('/space-cloud-office-platform/training/save', data)
}

/**
 * 分页查询培训
 * @param categoryId 分类ID
 * @param user 培训中心：true，培训管理：false
 */
export const getTrainingListApi = (categoryId: string, user?: boolean) => {
  return axios.postJson<QueryTrainingDTO>(
    `/space-cloud-office-platform/training/listPage`,
    {
      current: 1,
      size: 100000,
      categoryId,
      user,
    }
  )
}

/**
 * 培训发布
 */
export const pushTrainingApi = (id: string, status: PublicStatusEnum) => {
  return axios.postJson(`/space-cloud-office-platform/training/push`, {
    id,
    status,
  })
}

/**
 * 显示播放详情
 */
export const showTrainingPlayDetailApi = (dataId: string) => {
  return axios.get<PlayTrainingVO>(
    `/space-cloud-office-platform/training/showPlayDetail`,
    {
      dataId,
    }
  )
}

/**
 * 删除培训计划
 */
export const deleteTrainingApi = (id: string) => {
  return axios.post(`/space-cloud-office-platform/training/delete`, {
    id,
  })
}

/**
 * 获取培训统计详情
 */
export const userProgressApi = (id: string) => {
  return axios.post<TrainingUserProgress[]>(
    `/space-cloud-office-platform/training/userProgress`,
    {
      id,
    }
  )
}

export interface TrainingUserProgress {
  id: string
  userId: string
  trainingId: string
  status: number
  createdBy: string
  createdAt: string
  updatedAt: string
  userInfo?: UserBasicInfoVo
  [property: string]: any
}

export interface SaveTraining {
  /**
   * 分配给全体员工
   */
  assignAll?: boolean
  /**
   * 授权访问（指定人和部门可见）
   */
  assignInfo: KpiExamPlanRangeInfoDTO[]
  /**
   * 提前XX分钟通知
   */
  beforeNotifyMinute: number
  /**
   * 培训分类
   */
  categoryId: string
  /**
   * 选择的课程信息
   */
  courseList: string[]
  /**
   * 数据ID
   */
  id?: string
  /**
   * 培训主题
   */
  title: string
  /**
   * 培训结束时间
   */
  trainEndTime?: string
  /**
   * 培训开始时间
   */
  trainStartTime: string
  /**
   * 更新人
   */
  updatedBy?: string
  [property: string]: any
}

export interface KpiExamPlanRangeInfoDTO {
  /**
   * 数据ID user=true 就是用户id, user=false 就是部门id
   */
  dataIds: string[]
  /**
   * 是否为用户成员
   */
  user?: boolean
  [property: string]: any
}

/**
 * 查询条件，包含分页参数和筛选条件
 */
export interface QueryTrainingDTO {
  /**
   * 分类ID
   */
  categoryId?: string
  /**
   * countId
   */
  countId?: string
  /**
   * 当前页
   */
  current?: number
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
  records?: BTraining[]
  /**
   * 是否进行 count 查询
   */
  searchCount?: boolean
  /**
   * 每页显示条数，默认 10
   */
  size?: number
  /**
   * 标题
   */
  title?: string
  /**
   * 总数
   */
  total?: number
  /**
   * 是否来源与用户的培训中心
   */
  user?: boolean
  /**
   * 用户ID
   */
  userId?: string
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
 * BTraining
 */
export interface BTraining {
  /**
   * 分配给全体员工
   */
  assignAll?: boolean
  /**
   * 分配信息
   */
  assignInfo?: string
  /**
   * 提前XX分钟通知
   */
  beforeNotifyMinute?: number
  /**
   * 分类ID
   */
  categoryId?: string
  /**
   * 课程列表
   */
  courseList?: string[]
  /**
   * 创建时间
   */
  createdAt?: string
  /**
   * 创建人
   */
  createdBy?: string
  /**
   * 创建人
   */
  creatInfo?: UserBasicInfoVo
  /**
   * 雪花ID
   */
  id?: string
  /**
   * 状态
   */
  status?: PublicStatusEnum
  /**
   * 标题
   */
  title?: string
  /**
   * 培训结束时间
   */
  trainEndTime?: string
  /**
   * 培训开始时间
   */
  trainStartTime?: string
  [property: string]: any
}

export enum PublicStatusEnum {
  /**
   * 未发布
   */
  UNPUBLISHED = 0,
  /**
   * 已发布
   */
  PUBLISHED = 1,
  /**
   * 已结束
   */
  END = 2,
  /**
   * 已取消
   */
  CANCEL = 3,
}

/**
 * 创建人
 *
 * UserBasicInfoVo
 */
export interface UserBasicInfoVo {
  /**
   * 头像
   */
  avatar?: string
  /**
   * 业务上级
   */
  buParentId?: string
  /**
   * 部门
   */
  department?: string
  /**
   * 部门id
   */
  deptId?: string
  /**
   * 钉钉ID
   */
  dingId?: string
  /**
   * 钉钉ID
   */
  dingUnionId?: string
  /**
   * 头像
   */
  id: string
  /**
   * 组长标识
   */
  leader?: boolean
  /**
   * 昵称
   */
  nickname?: string
  /**
   * 上级
   */
  parentId?: string
  /**
   * 职位
   */
  position?: string
  /**
   * 顶层部门ID
   */
  rootDeptId?: string
  [property: string]: any
}

/**
 * 返回数据
 *
 * PlayTrainingVO
 */
export interface PlayTrainingVO {
  /**
   * 课程内容列表
   */
  courseVOS?: PlayCourseVO[]
  /**
   * 培训ID
   */
  trainingId?: number
  /**
   * 课程学习状态 0 - 进行中 1 - 已结束
   */
  trainingStatus?: number
  /**
   * 培训标题
   */
  trainingTitle?: string
  [property: string]: any
}
