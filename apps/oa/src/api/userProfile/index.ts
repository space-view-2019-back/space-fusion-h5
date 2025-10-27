import axios from '@oa/utils/request'

import { KPI_SAVE, SaveTemplate } from './types'

//  ------------------------------- 荣誉奖励档案控制器 -------------------------------
//  荣誉奖励档案分页查询
export interface UserAwardListPageApiRecord {
  id: string
  userId: string
  awardName: string
  awardType: string
  awardDate: string
  issueOrg: string
  description: string
  createTime: string
  updateTime: string
  createUserId: string
  updateUserId: string
  deleteFlag: boolean
  nickname: string
  mobile: string
  department: string
  position: string
}

export interface UserAwardListPageApiRES {
  records: UserAwardListPageApiRecord[]
  total: number
  size: number
  current: number
  pages: number
}
export const userAwardListPageApi = (data: any) => {
  return axios.postJson<UserAwardListPageApiRES>(
    '/space-fusion-basic/userAward/listPage',
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}

// 新增
export interface UserAwardSaveApi {
  id?: number | string
  userId: number | string
  awardName: string
  awardType?: string
  awardDate: string
  issueOrg: string
  description?: string
}
export const userAwardSaveApi = (data: UserAwardSaveApi) => {
  return axios.postJson('/space-fusion-basic/userAward/save', data)
}

// 删除
export const userAwardDeleteApi = (id: string | number) => {
  return axios.postJson(`/space-fusion-basic/userAward/delete?id=${id}`, {})
}

// 批量导入员工证书
export const userCertificateBatchImportApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    '/space-fusion-basic/userAward/importExcel',
    formData
  )
}

// 下载批量上传模版
export const userCertificateBatchImportTemplateApi = () => {
  return axios.postJson<any>(
    '/space-fusion-basic/userAward/templateDownload',
    {}
  )
}

//  ------------------------------- 员工证书档案控制器 -------------------------------
// 新增
export interface UserCertificateSaveApi {
  id?: number | string
  userId: number | string
  certificateName: string
  certificateNo?: string
  issueOrg: string
  issueDate: string
  expireDate?: string
  description?: string
  type: string
}
export const userCertificateSaveApi = (data: UserCertificateSaveApi) => {
  return axios.postJson('/space-fusion-basic/userCertificate/save', data)
}

export interface UserCertificateListApiRecord {
  id: string
  userId: string
  awardName: string
  awardType: string
  awardDate: string
  issueOrg: string
  description: string
  createTime: string
  updateTime: string
  createUserId: string
  updateUserId: string
  deleteFlag: boolean
  nickname: string
  mobile: string
  department: string
  position: string
}

export interface UserCertificateListApiRES {
  records: UserCertificateListApiRecord[]
  total: number
  size: number
  current: number
  pages: number
}
// 获取员工证书列表
export const userCertificateListApi = (data: any) => {
  return axios.postJson<UserCertificateListApiRES>(
    '/space-fusion-basic/userCertificate/listPage',
    {
      ...data,
      current: 1,
      size: 10000,
    }
  )
}

// 删除员工证书
export const userCertificateDeleteApi = (id: string | number) => {
  return axios.postJson(
    `/space-fusion-basic/userCertificate/delete?id=${id}`,
    {}
  )
}

// 批量导入员工证书
export const CertificateBatchImportApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    '/space-fusion-basic/userCertificate/importExcel',
    formData
  )
}

// 下载批量上传模版
export const CertificateBatchImportTemplateApi = () => {
  return axios.postJson<any>(
    '/space-fusion-basic/userCertificate/templateDownload',
    {}
  )
}

//  ------------------------------- 合同管理档案控制器 -------------------------------
export interface UserContractSaveApi {
  id?: number | string
  userId: number | string
  companyName: string
  contractType: string
  startDate: string
  endDate: string
  signDate: string
  terminationDate: string
  contractNo: string
}
export const userContractSaveApi = (data: UserContractSaveApi) => {
  return axios.postJson('/space-fusion-basic/userContract/save', data)
}

// 合同管理档案分页查询
export const userContractListApi = (data: any) => {
  return axios.postJson<any>('/space-fusion-basic/userContract/listPage', {
    ...data,
    current: 1,
    size: 10000,
  })
}

// 删除合同管理档案
export const userContractDeleteApi = (id: string | number) => {
  return axios.postJson(`/space-fusion-basic/userContract/delete?id=${id}`, {})
}

//  ------------------------------- 用户扩展管理控制器 -------------------------------
export interface UserProfileSaveApi {
  id?: number | string
  userId: number | string
  idNumber: string
  hireDate: string
  contractType: string
  employeeType: string
}
export const userProfileSaveApi = (data: UserProfileSaveApi) => {
  return axios.postJson('/space-fusion-basic/userExt/saveOrUpdate', data)
}

// 指定用户上级id
export const userLeaderIdApi = (data: {
  userId: string
  parentId?: string
  buParentId?: string
}) => {
  return axios.postJson('/space-fusion-basic/userExt/updateParentId', data)
}

// 批量导入用户扩展信息Excel并保存到数据库
export const userProfileBatchImportApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    '/space-fusion-basic/userExt/importExcel',
    formData
  )
}

export const userProfileBatchImportTemplateApi = () => {
  return axios.postJson<any>('/space-fusion-basic/userExt/templateDownload', {})
}

/**
 * 获取带离职用户下拉列表
 */
interface IChildren {
  label: string
  value: string
  children: IChildren[]
}

export type selectUserListRES = {
  label: string
  value: string
  children: IChildren[]
}[]

export const getUserListAllApi = () => {
  return axios.post<selectUserListRES>(
    `/space-fusion-basic/user/userListAll`,
    {}
  )
}

// 批量导入员工证书
export const userContractBatchImportApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    '/space-fusion-basic/userContract/importExcel',
    formData
  )
}

// 下载批量上传模版
export const userContractBatchImportTemplateApi = () => {
  return axios.postJson<any>(
    '/space-fusion-basic/userContract/templateDownload',
    {}
  )
}

// 新增或编辑用户扩展数据
export const saveOrUpdateUserExtApi = (data: any) => {
  return axios.postJson<any>('/space-fusion-basic/userExt/saveOrUpdate', data)
}

// 批量指定用户上级id
export interface BatchUpdateParentIdData {
  userIdList: number[] | string[]
  parentId: number | string
  buParentId: number | string
}
export const batchUpdateParentIdApi = (data: BatchUpdateParentIdData) => {
  return axios.postJson<any>(
    '/space-fusion-basic/userExt/batchUpdateParentId',
    data
  )
}
