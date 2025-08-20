import axios from '../../utils/request'
import { deptListRES, deptModel, deptRES } from './types/deptModel'

const baseUrl = '/space-fusion-basic'

/**
 * 保存部门
 */
export const deptSave = (data?: deptModel) => {
  return axios.postJson<deptRES>(`${baseUrl}/dept/save`, data)
}

/**
 * 获取部门列表
 */
export const deptListApi = () => {
  return axios.post<deptListRES[]>(`${baseUrl}/dept/list`, {})
}

/**
 * 删除部门
 */
export const deptDelete = (id: number) => {
  return axios.post<deptRES>(`${baseUrl}/dept/remove?dataId=${id}`, {})
}

// 获取部门根列表
export const deptRootListApi = () => {
  return axios.post<deptListRES[]>(`${baseUrl}/dept/rootList`, {})
}
