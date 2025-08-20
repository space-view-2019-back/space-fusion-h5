import axios from '../../utils/request'

/**
 * Json转公式（string）
 */
export const transToExp = (form: any) => {
  return axios.postJson(`/sat-basic/watchRule/transToExp`, form)
}
/**
 * 公式转描述
 * @param {String} exp
 */
export const translateExp = (exp: string) => {
  return axios.postJson(`/sat-basic/watchRule/translateExp`, {
    exp,
  })
}
/**
 * 公式（string）转Json
 * @param {{exp: String, satelliteId:String}} data
 */
export const analysisExp = (data: any) => {
  return axios.postJson(`/sat-basic/watchRule/analysisExp`, data)
}

/**
 * 删除判读
 */
export const removeRuleApi = (versionId: string) => {
  return axios.post(`/sat-basic/watchRule/remove`, {
    versionId,
  })
}
/**
 * 保存判读配置
 */
export const saveOrUpdateList = (config: any) => {
  return axios.postJson(`/sat-basic/watchRule/saveOrUpdateList`, config)
}
/**
 * 获取已配置列表
 */
export const queryRuleList = (params: any) => {
  return axios.postJson<any>(`/sat-basic/watchRule/queryList`, params)
}
/**
 * 获取故障配置
 */
export const getErrorConfig = (errorId: string) => {
  return axios.get(`/sat-basic/watchRule/showErrorInfo`, {
    errorId,
  })
}
/**
 * 获取规则列表
 */
export const getRuleTypeList = () => {
  return axios.get(`/sat-basic/watchRule/ruleTypeList`, {})
}
/**
 * 获取规则列表
 * @param {String} queryType * 1 待处理 * 2 已处理 * 3 已发起
 */
export const getApplyCenter = (
  queryType: string,
  size: number,
  current: number
) => {
  return axios.postJson(`/sat-basic/watchRule/applyCenter`, {
    queryType,
    size,
    current,
  })
}
/**
 * 节点审批
 * @param {Array<String>} versionIdList
 * @param {Boolean} success
 * @param {String} description
 */
export const operateRule = (
  versionIdList: string[],
  success: boolean,
  description: string
) => {
  return axios.postJson(`/sat-basic/watchRule/operateRule`, {
    versionIdList,
    success,
    description,
  })
}
/**
 * 审批移交
 * @param {String} versionId 版本id
 * @param {String} transmitUserId 移交的用户ID
 * @param {String} description 描述
 */
export const applyTransfer = (
  versionId: string,
  transmitUserId: string,
  description: string
) => {
  return axios.postJson(`/sat-basic/watchRule/applyTransfer`, {
    versionId,
    transmitUserId,
    description,
  })
}
/**
 * 审批取消(撤销)
 * @param {String} versionId 版本id
 */
export const cancelApply = (versionId: string) => {
  return axios.post(`/sat-basic/watchRule/cancelApply`, {
    versionId,
  })
}
/**
 * 状态切换（禁用启用）
 * @param {String} versionId 版本id
 * @param {Boolean} enable 是否启用
 */
export const changeStatusApi = (versionId: string, enable: boolean) => {
  return axios.postJson(`/sat-basic/watchRule/changeStatus`, {
    versionId,
    enable,
  })
}
/**
 * 审批日志
 * @param {String} versionId 版本id
 */
export const queryApplyLog = (versionId: string) => {
  return axios.postJson(`/sat-basic/watchRule/queryApplyLog`, {
    versionId,
  })
}
/**
 * 异常结果规则应用
 */
export const useAnomalyResultApi = (data: any) => {
  return axios.postJson(`/sat-basic/watchRule/useAnomalyResult`, data)
}

/**
 * 异常结果规则应用
 */
export const generateAnomalyResultApi = (
  satelliteId: string,
  startTime: string,
  endTime: string
) => {
  return axios.postJson(`/sat-basic/watchRule/generateAnomalyResult`, {
    satelliteId,
    startTime,
    endTime,
  })
}
