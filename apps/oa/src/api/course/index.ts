import axios from '@/utils/request'

/**
 * 分页查询课程
 */
export const getCourseListApi = (data: {
  categoryId?: number | string
  keywords?: string
}) => {
  let url = ''
  if (data.categoryId) {
    url += `&categoryId=${data.categoryId}`
  }
  url += `&keywords=${data.keywords || ''}`

  return axios.postJson<QueryCourseDTO>(
    `/oa-official-manage/course/listPage?current=1&size=100000${url}`,
    {}
  )
}

/**
 * 课程上传
 */
export const courseUploadApi = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<ResponseData<CourseUploadRes>>(
    '/oa-official-manage/course/addRemoteFile',
    formData
  )
}

/**
 * 保存课程
 */
export const saveCourseApi = (data: SaveCourse) => {
  return axios.postJson('/oa-official-manage/course/save', data)
}

/**
 * 显示详情
 */
export const showCourseDetailApi = (dataId: string) => {
  return axios.get<ResponseData<SaveCourse>>(
    `/oa-official-manage/course/showDetail`,
    {
      dataId,
    }
  )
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
  status?: number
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
