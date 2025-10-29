import axios from '@quality/utils/request'

import { getProcessDefinitionListInfo } from './types'

const baseUrl = '/code-wave-form'

// 创建流程策划定义
export const saveProcessDefinitionApi = (data: {
  name: string
  description?: string
}) => {
  return axios.postJson(
    `${baseUrl}/wave-process-plan-version/definition/create`,
    data
  )
}

// 分页查询流程策划定义列表
export const getProcessDefinitionListApi = (data: {
  name?: string
  published?: boolean // 是否已发布
  isLatest?: boolean // 是否最新版本
}) => {
  return axios.postJson<getProcessDefinitionListInfo>(
    `${baseUrl}/wave-process-plan-version/definition/query`,
    { ...data, current: 1, size: 10000 }
  )
}
