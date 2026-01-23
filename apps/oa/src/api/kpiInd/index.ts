import axios from '@oa/utils/request'

import { KPI_SAVE, SaveTemplate } from './types'

//  ------------------------------- KPI指标 -------------------------------
// 新增 | 更新
export const saveKpiIndApi = (data: KPI_SAVE) => {
  return axios.postJson('/space-cloud-office-platform/kpiInd/save', data)
}

// 分页查询KPI考核指标
export const getKpiIndListApi = (data: any) => {
  return axios.postJson<any>(
    '/space-cloud-office-platform/kpiInd/listPage',
    data
  )
}

// 删除KPI考核指标
export const deleteKpiIndApi = (id: string | number) => {
  return axios.postJson(
    `/space-cloud-office-platform/kpiInd/remove?id=${id}`,
    {}
  )
}

// KPI考核指标禁/启用
export const changeStatusApi = (data: {
  id: string | number
  status: 0 | 1
}) => {
  return axios.postJson(
    '/space-cloud-office-platform/kpiInd/changeStatus',
    data
  )
}

//  ------------------------------- 绩效模板 -------------------------------
// 新增 | 更新
export const saveTemplateApi = (data: SaveTemplate) => {
  return axios.postJson(
    '/space-cloud-office-platform/kpiInd/saveTemplate',
    data
  )
}

// 删除
export const deleteTemplateApi = (id: string | number) => {
  return axios.get(
    `/space-cloud-office-platform/kpiInd/removeTemplate?id=${id}`,
    {}
  )
}

// 分页查询模板
export const listIndicatorTemplatePageApi = (data: { name?: string }) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/listIndicatorTemplatePage`,
    { ...data, current: 1, size: 10000 }
  )
}

// 获取模板详情
export const getTemplateDetailApi = (
  id: string | number,
  needAllData?: boolean
) => {
  const data: any = {}

  if (id) {
    data.id = id
  }

  if (needAllData) {
    data.needAllData = true
  }

  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/listIndicatorTemplatePageAllVisit`,
    { ...data, current: 1, size: 10000 }
  )
}

//  ------------------------------- 绩效考核计划 -------------------------------
// KPI考核计划添加
export interface AddKpiPlanApiQuery {
  id: number | string
  name: string
  period: string
  examStartDate: string
  examEndDate: string
  ownerIds: number[] | string[]
}
export const addKpiPlanApi = (data: AddKpiPlanApiQuery) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/saveExamPlan`,
    data
  )
}

export interface AssignInfo {
  dataIds: number[] | string[]
  user: boolean
}
export interface ExamPlanDetail {
  id: number | string
  assignInfo: AssignInfo[]
  indicatorTemplateId: number
  sort: number
}
export interface examPlanRangeQuery {
  examPlanId: number | string
  examPlanDetails: ExamPlanDetail[]
}
// KPI考核计划范围确定
export const examPlanRangeApi = (data: examPlanRangeQuery) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/examPlanRange`,
    data
  )
}

export interface ExamPlanProcessDetail {
  id?: number | string
  sort?: number | string
  nodeType: string
  nodeCfg: number | string
}

export interface ExamPlanProcessApiQuery {
  examPlanId: number | string
  commentStartDate: string
  commentEndDate: string
  pushTime: string
  examPlanDetails: ExamPlanProcessDetail[]
}
// KPI考核计划流程确定
export const examPlanProcessApi = (data: ExamPlanProcessApiQuery) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/examPlanProcess`,
    data
  )
}

// KPI考核计划分页列表
export const examPlanListPageApi = (data: any) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiExaminePlan/listPage`,
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}

// 撤回计划
export const examPlanWithdrawApi = (id: number | string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiExaminePlan/revoke?id=${id}`,
    {}
  )
}

// 复制计划
export const examPlanCopyApi = (id: number | string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiExaminePlan/copyPlan?id=${id}`,
    {}
  )
}

// 计划统计
export const examPlanStatisticsApi = (data: any) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiReport/reportPlan`,
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}

// 删除考核计划
export const deleteExamPlanApi = (id: number | string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiExaminePlan/delete?id=${id}`,
    {}
  )
}

// KPI考核计划编辑（目前仅支持编辑评估起止时间）
export const planEditApi = (data: {
  id: number | string
  commentStartDate: string
  commentEndDate: string
}) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiInd/planEdit`,
    data
  )
}

//  ------------------------------- KPI用户绩效考核控制器 -------------------------------
export interface KpiUserListPageApiResRecord {
  id: string
  userKpiId: string
  kpiProcessId: string
  kpiProcessNodeType: number
  kpiProcessNodeSort: number
  examUserId: string
  createdAt: string
  assigneeUserId: string
  status: number
  indicatorTemplateId: string
  planName: string
  period: string
  commentStartDate: string
  commentEndDate: string
}

export interface KpiUserListPageApiRes {
  records: KpiUserListPageApiResRecord[]
  total: number
  size: number
  current: number
  whetherCommentSelf: boolean
  whetherCommentOthers: boolean
  userId: string
  pages: number
}
export const kpiUserListPageApi = (data: {
  whetherCommentSelf?: boolean
  whetherCommentOthers?: boolean
  userId?: string
}) => {
  return axios.postJson<KpiUserListPageApiRes>(
    `/space-cloud-office-platform/kpiUser/listPage`,
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}

// 评分详情（去评分）
export interface UserDetailVo {
  nickname: string
  position: string
  department: string
}

export interface ExaminePlanVo {
  id: string
  name: string
  period: string
  examStartDate: string
  examEndDate: string
  ownerIds: string
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
  commentStartDate: string
  commentEndDate: string
  pushTime: string
  pushStatus: number
  systemRemark: string
}

export interface UserKpiDetailVo {
  id: string
  userKpiId: string
  kpiProcessId: string
  kpiProcessNodeType: number
  kpiProcessNodeSort: number
  examUserId: string
  createdAt: string
  status: number
  indicatorTemplateId: string
}

export interface UserKpiDetailHistoryVoList {
  id: string
  userKpiId: string
  kpiProcessId: string
  kpiProcessNodeType: number
  kpiProcessNodeSort: number
  examUserId: string
  createdAt: string
  assigneeUserId: string
  status: number
  indicatorTemplateId: string
}

export interface IndicatorTemplatesWeightVoList {
  id: string
  templateId: string
  weightType: number
  weightValue: number
  refId: string
  categoryId: string
  name: string
  description: string
}

export interface IndicatorTemplatesWeightVoList {
  id: string
  templateId: string
  weightType: number
  weightValue: number
  refId: string
  indicatorTemplatesWeightVoList: IndicatorTemplatesWeightVoList[]
  name: string
  description: string
}

export interface KpiUserDetailApiRes {
  userDetailVo: UserDetailVo
  examinePlanVo: ExaminePlanVo
  userKpiDetailVo: UserKpiDetailVo
  userKpiDetailHistoryVoList: UserKpiDetailHistoryVoList[]
  indicatorTemplatesWeightVoList: IndicatorTemplatesWeightVoList[]
}
export const kpiUserDetailApi = (data: {
  id: string
  queryType?: '1' | '2'
}) => {
  return axios.postJson<KpiUserDetailApiRes>(
    `/space-cloud-office-platform/kpiUser/detail`,
    { ...data }
  )
}

// 提交评分或者提交草稿
export interface CommentWeightList {
  id: number
  templatesWeightId: number
  score: number
  attachmentList?: string[]
  completeDescription: string
  weightType: 0 | 1 // 0: 指标分类 | 1: 详细指标
}

export interface SubmitKpiUserApiData {
  id: number
  comment: string
  attachmentList?: string[]
  commentWeightList: CommentWeightList[]
  status: '0' | '1' | '2' | '3' // 0: 初始化 1: 草稿 2: 已评分 3: 撤回
  submitType?: '0' | '1' // 0: 评分 1: 试算
}
export const submitKpiUserApi = (data: SubmitKpiUserApiData) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiUser/submit`,
    data
  )
}

// 撤回评分
export const withdrawKpiUserApi = (id: number | string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiUser/withdraw?id=${id}`,
    {}
  )
}

// 领导提交评分
/**
 * KpiUserCommentParentDTO
 */
export interface LeaderSubmitKpiUserModel {
  /**
   * 附件列表List
   */
  attachmentList?: string[]
  /**
   * 评语
   */
  comment: string
  /**
   * 明细记录ID
   */
  id: number | string
  /**
   * 分数
   */
  score: number | string
  /**
   * 评分状态 只能传 1: 草稿 或 2: 已评估
   */
  status: '0' | '1' | '2' | '3' // 0: 初始化 1: 草稿 2: 已评分 3: 撤回
}
export const leaderSubmitKpiUserApi = (data: LeaderSubmitKpiUserModel) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiUser/submitParent`,
    data
  )
}

// 归档考核计划
export const archiveKpiExaminePlanApi = (id: number | string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiExaminePlan/archive?id=${id}`,
    { current: 1, size: 10000 }
  )
}

// 查看评分标准
export interface getScoreStandardRES {
  gradeName: string
  minScore: number
  maxScore: number
  description: string
}
export const getScoreStandardApi = (id?: number | string) => {
  return axios.postJson<getScoreStandardRES[]>(
    `/space-cloud-office-platform/kpiUser/getScoreStandard?id=${id}`,
    { current: 1, size: 10000 }
  )
}

// 复核列表
export const getListPageReviewApi = () => {
  return axios.postJson<KpiUserListPageApiRes>(
    `/space-cloud-office-platform/kpiUser/listPageReview`,
    { current: 1, size: 10000 }
  )
}

// 获取用户确认列表
export const getListPageUserConfirmApi = () => {
  return axios.postJson<KpiUserListPageApiRes>(
    `/space-cloud-office-platform/kpiUser/listPageUserConfirm`,
    { current: 1, size: 10000 }
  )
}

// 提交复核结果
export interface SubmitReviewRes {
  id: number | string
  reviewType: '0' | '1' // 0直接确认  |  1修改评级
  reviewLevel?: string
}
export const submitReviewApi = (data: SubmitReviewRes) => {
  return axios.postJson<KpiUserListPageApiRes>(
    `/space-cloud-office-platform/kpiUser/submitReview`,
    data
  )
}
// 批量提交复核结果
export const submitBatchReviewApi = (data: {
  idList: string[]
  reviewType: '0' | '1' // 0直接确认  |  1修改评级
  reviewLevel?: string
}) => {
  return axios.postJson<KpiUserListPageApiRes[]>(
    `/space-cloud-office-platform/kpiUser/batchSubmitReview`,
    data
  )
}

// 用户确认结果（确定/有异议）
export interface SubmitConfirmRes {
  id: number | string
  status: '2' | '8' // 2确定  |  8有异议
}
export const submitConfirmApi = (data: SubmitConfirmRes) => {
  return axios.postJson<KpiUserListPageApiRes>(
    `/space-cloud-office-platform/kpiUser/userConfirm`,
    data
  )
}

// 获取当前记录的状态(用于前端判断打开卡片路径)
export const getStatusApi = (id: string | number) => {
  return axios.postJson<number>(
    `/space-cloud-office-platform/kpiUser/getStatus?id=${id}`,
    {}
  )
}

// ---------------------------------- KPI绩效统计控制器 ---------------------------
export interface TitleList {
  sorter: boolean
  attachment: boolean
  dataIndex: string
  width: number
  sorterEnable: boolean
  title: string
  notExist: boolean
}
export interface DetailList {
  sELF_EVALUATION_1: string
  bUS_SUPERVISOR_EVALUATION_3: string
  userKpiDetailLastId: string
  userKpiId: string
  nickname: string
  deptId: string
  planName: string
  position: string
  sUPERVISOR_EVALUATION_2: string
  rankNo: number
}
export interface KpiReportApiRes {
  total: number
  size: number
  current: number
  titleList: TitleList[]
  detailList: DetailList[]
}
export const getKpiReportApi = (data: any) => {
  return axios.postJson<KpiReportApiRes>(
    `/space-cloud-office-platform/kpiReport/reportPlanAll`,
    {
      ...data,
      current: 1,
      size: 100000,
    }
  )
}

export const getKpiReportProcessProgressApi = (kpiPlanId: string | number) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiReport/reportPlanProcessProgress`,
    {
      kpiPlanId,
      current: 1,
      size: 100000,
    }
  )
}

// ------------------------------- 考核导入 -------------------------------

// 导入KPI记录
export const importKpiRecordApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<any>(
    `/space-cloud-office-platform/kpiImportRecord/import`,
    formData
  )
}

// 新增KPI导入记录
export interface AddKpiImportRecordApiData {
  id?: string
  planName: string
  period: string
  examUserId: string
  level: string
}
export const addKpiImportRecordApi = (data: AddKpiImportRecordApiData) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiImportRecord/add`,
    data
  )
}

// 编辑KPI导入记录
export const editKpiImportRecordApi = (data: AddKpiImportRecordApiData) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiImportRecord/edit`,
    data
  )
}

// 批量删除KPI导入记录
export const deleteKpiImportRecordApi = (data: string[]) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiImportRecord/delete`,
    data
  )
}

// 分页查询KPI导入记录列表
export const getKpiImportRecordListApi = (data: any) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/kpiImportRecord/listPage`,
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}
