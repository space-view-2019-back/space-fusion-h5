import axios from '../../utils/request'
import type {
  DocListRES,
  getSendDetailRES,
  GetSendListData,
  GetSendListRES,
  GetTemplateConfigData,
  GetTemplateConfigRES,
  HandApplyCenterRES,
  SubmitOfficialReleaseData,
  TransferReadData,
} from './types/documentManageModel'

/**
 * 获取流程节点审批模板
 */
export const getTemplateConfigApi = (data: GetTemplateConfigData) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    '/space-cloud-office-platform/processTemplate/getTemplateConfig',
    data
  )
}

/**
 * 发起公文审批流程
 */
export const submitOfficialReleaseApi = (data: SubmitOfficialReleaseData) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    '/space-cloud-office-platform/officialRelease/submit',
    data
  )
}

/**
 * 分页查询流程信息
 */
export const getSendListApi = (data: GetSendListData) => {
  return axios.postJson<GetSendListRES>(
    '/space-cloud-office-platform/process/listPage',
    data
  )
}

/**
 * 流程详情
 */
export const getSendDetailApi = (
  dataId: string | number,
  refId?: string | number
) => {
  if (refId) {
    return axios.postJson<getSendDetailRES>(
      `/space-cloud-office-platform/process/detail?refId=${refId}`,
      {}
    )
  }
  return axios.postJson<getSendDetailRES>(
    `/space-cloud-office-platform/process/detail?dataId=${dataId}`,
    {}
  )
}

/**
 * 发起审批节点
 */
export const applyNodeApi = (data: {
  nodeId: number | string // 节点ID
  processStatus: number // 审批状态
  description: string // 审批意见
  loginId: number | string // 审批人ID
}) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    '/space-cloud-office-platform/process/applyNode',
    data
  )
}

/**
 * 删除发文
 */
export const removeProcessApi = (dataId: string | number) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    `/space-cloud-office-platform/process/remove?dataId=${dataId}`,
    {}
  )
}

/**
 * 撤销发文
 */
export const revokeProcessApi = (dataId: string | number) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    `/space-cloud-office-platform/process/cancel?dataId=${dataId}`,
    {}
  )
}

/**
 * 传阅发文
 */
export const transferReadProcessApi = (data: TransferReadData) => {
  return axios.postJson<GetTemplateConfigRES[]>(
    `/space-cloud-office-platform/officialReview/submit`,
    data
  )
}

/**
 * 公文列表
 */
export const docListApi = () => {
  return axios.post<DocListRES[]>(
    `/space-cloud-office-platform/officialRelease/list`,
    {}
  )
}

/**
 * 获取传阅发文列表
 */
export const getTransferReadListApi = (dataId: string | number) => {
  return axios.get<string[]>(
    `/space-cloud-office-platform/officialRelease/fileList?dataId=${dataId}`,
    {}
  )
}

/**
 * 获取已处理流程统计
 */
export const getCompleteCountApi = (data: {
  systemId: number | string // 系统ID
  loginId: number | string // 登录ID
}) => {
  return axios.postJson<number>(
    `/space-cloud-office-platform/process/handleCompleteCount`,
    data
  )
}

/**
 * 获取待处理流程统计
 */
export const getWaitCountApi = (data: {
  systemId: number | string // 系统ID
  loginId: number | string // 登录ID
}) => {
  return axios.postJson<number>(
    `/space-cloud-office-platform/process/handleWaitCount`,
    data
  )
}

/**
 * 催一催
 */
export const sendDingApi = (nodeId: string | number) => {
  return axios.post<string>(
    `/space-cloud-office-platform/process/urgeNode?nodeId=${nodeId}`,
    {}
  )
}

/**
 * 抄送统计
 */
export const handleCcCountApi = (data: {
  systemId: number | string // 系统ID
  loginId: number | string // 登录ID
}) => {
  return axios.postJson<string>(
    `/space-cloud-office-platform/process/handleCcCount`,
    data
  )
}

/**
 * 取消流程
 */
export const cancelProcessApi = (dataId: string | number) => {
  return axios.postJson<string>(
    `/space-cloud-office-platform/process/cancel?dataId=${dataId}`,
    {}
  )
}

/**
 * 待审批统计
 */
export const handApplyCountApi = () => {
  return axios.get<number>(
    `/space-cloud-office-platform/process/handApplyCount`,
    {}
  )
}

/**
 * 审批中心
 */
export const handApplyCenterApi = (data: any) => {
  return axios.postJson<HandApplyCenterRES>(
    `/space-cloud-office-platform/process/centerPage`,
    {
      ...data,
      size: 100000,
    }
  )
}

/**
 * 获取系统时间
 */
export const getSystemTimeApi = () => {
  return axios.get<string>(
    `/space-cloud-office-platform/meeting/getSystemTime`,
    {}
  )
}
