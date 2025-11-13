import request from '@oa/utils/request'

import { FileItem, FolderItem } from './types'

// 创建文件夹
type CreateFolderData = {
  parentId?: string // 父级id
  datasetId: string // 内部知识库id
  name: string // 文件夹名称
}
export const createFolderApi = (data: CreateFolderData) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFolderFile/create',
    data
  )
}

// 获取文件夹树
export const getFolderTreeApi = (datasetId: string) => {
  return request.post<FolderItem[]>(
    `/space-cloud-office-platform/ragDatasetFolderFile/tree?datasetId=${datasetId}`,
    {}
  )
}

// 重命名文件夹
export const renameFolderApi = (data: {
  folderId: string
  newName: string
}) => {
  return request.post(
    `/space-cloud-office-platform/ragDatasetFolderFile/rename?folderId=${data.folderId}&newName=${data.newName}`,
    {}
  )
}

// 删除文件夹
export const deleteFolderApi = (data: {
  folderId: string
  datasetId: string
}) => {
  return request.post(
    `/space-cloud-office-platform/ragDatasetFolderFile/delete?folderId=${data.folderId}&datasetId=${data.datasetId}`,
    {}
  )
}

// 批量删除文档
export const deleteFilesApi = (data: {
  fileIds: string[]
  datasetOutId: string
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/batchDelete?datasetOutId=${data.datasetOutId}`,
    data.fileIds
  )
}
