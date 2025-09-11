import axios from '@oa/utils/request'

/**
 * 分页查询课程
 * @param categoryId 分类ID
 * @param user 课程中心：true，课程管理：false
 */
export const getCourseListApi = (categoryId: string, user?: boolean) => {
  return axios.postJson<QueryCourseDTO>(
    `/space-cloud-office-platform/course/listPage`,
    {
      current: 1,
      size: 100000,
      categoryId,
      user,
    }
  )
}

/**
 * 课程上传
 */
export const courseUploadApi = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<ResponseData<CourseUploadRes>>(
    '/space-cloud-office-platform/course/addRemoteFile',
    formData
  )
}

/**
 * 保存课程
 */
export const saveCourseApi = (data: SaveCourse) => {
  return axios.postJson('/space-cloud-office-platform/course/save', data)
}

/**
 * 显示详情
 */
export const showCourseDetailApi = (dataId: string) => {
  return axios.get<SaveCourse>(
    `/space-cloud-office-platform/course/showDetail`,
    {
      dataId,
    }
  )
}

/**
 * 显示播放详情
 */
export const showCoursePlayDetailApi = (dataId: string) => {
  return axios.get<PlayCourseVO>(
    `/space-cloud-office-platform/course/showPlayDetail`,
    {
      dataId,
    }
  )
}

/**
 * 删除课程
 */
export const deleteCourseApi = (id: string) => {
  return axios.post('/space-cloud-office-platform/course/delete', {
    id,
  })
}

export interface PlayCourseVO {
  /**
   * 课程内容列表
   */
  courseContents: PlayCourseContentVO[]
  /**
   * 课程ID
   */
  courseId: string
  /**
   * 课程学习状态 0 - 进行中 1 - 已结束
   */
  courseStatus: number
  /**
   * 课程标题
   */
  courseTitle: string
  [property: string]: any
}

export interface PlayCourseContentVO {
  /**
   * 累积观看时长（秒）
   */
  accumulatedSeconds: number
  /**
   * 课程内容ID
   */
  contentId: string
  /**
   * 课程内容学习状态 0 - 进行中 1 - 已结束
   */
  contentStatus: ContentStatusEnum
  /**
   * 课程内容标题
   */
  contentTitle: string
  /**
   * '模块类型 (''1: VIDEO'', ''0: PPT'')'
   */
  contentType: ContentTypeEnum
  /**
   * 模块时长（VIDEO为总时长，PPT 为页码）
   */
  durationSeconds: number
  /**
   * 访问地址
   */
  filePath?: string[]
  /**
   * 上次观看结束的位置（秒）
   */
  lastPositionSeconds: number
  /**
   * 要求的最短观看时长（秒），VIDEO 为具体秒，PPT为页码X5
   */
  requiredViewSeconds: number
  /**
   * 学习ID
   */
  studyId?: string
  /**
   * 转码状态
   */
  transCodingStatus?: TransCodingStatusEnum
  [property: string]: any
}

export enum ContentTypeEnum {
  PPT = 0, //文档
  VIDEO = 1, //视频
}

export enum ContentStatusEnum {
  /**
   * 进行中
   */
  ING = 0,
  /**
   * 已结束
   */
  END = 1,
}

export enum TransCodingStatusEnum {
  ING = 0,
  FAIL = 1,
  SUCCESS = 2,
}

/**
 * 查询条件，包含分页参数和筛选条件
 *
 * QueryCourseDTO
 */
export interface QueryCourseDTO {
  /**
   * 分类ID
   */
  categoryId?: number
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
  records?: BCourse[]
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
   * 是否来源与用户的课程中心
   */
  user?: boolean
  /**
   * 用户ID
   */
  userId?: number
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
 * BCourse
 */
export interface BCourse {
  /**
   * 分类ID
   */
  categoryId?: string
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
   * 删除按钮
   */
  delBtn?: boolean
  /**
   * 删除标记
   */
  delFlag?: number
  /**
   * 雪花ID
   */
  id?: string
  /**
   * 状态
   */
  status?: 0 | 1 // 0: 未完成 1: 已完成
  /**
   * 标题
   */
  title?: string
  [property: string]: any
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

export interface CourseUploadRes {
  subId?: string
  fileKey: string
  srcName: string
  contentType: ContentTypeEnum
  [key: string]: any
}

export interface SaveCourse {
  /**
   * 数据ID
   */
  id?: string
  /**
   * 标题
   */
  title: string
  /**
   * 分类ID
   */
  categoryId: string
  /**
   * 更新人
   */
  updatedBy?: string
  /**
   * 分配给全体员工
   */
  assignAll?: boolean
  /**
   * 授权访问（指定人和部门可见）
   */
  assignInfo: KpiExamPlanRangeInfoDTO[]
  _assignInfo?: string[] // 临时变量

  courseContentList: CourseContentDTO[]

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

export interface CourseContentDTO {
  /**
   * 加密KEY，解析出来是文件的信息
   */
  fileKey: string
  /**
   * 数据ID
   */
  subId?: string
  /**
   * 附件标题
   */
  subTitle: string
  [property: string]: any
}
