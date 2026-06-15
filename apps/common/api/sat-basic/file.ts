import axios from '../../utils/request'

import type { DownloadTaskBO } from './downloadTask'

/**
 * 上传文件
 */
export const uploadFileApi = (systemId: string, file: File) => {
  const formData = new FormData()
  formData.append('systemId', systemId)
  formData.append('file', file)
  return axios.postFile<any>('/space-fusion-basic/file/addRemoteFile', formData)
}

export interface BatchDownloadPathItem {
  name: string
  path: string
}

/** 获取批量下载 Tab 配置列表 */
export const getBatchDownloadPathList = () => {
  return axios.post<BatchDownloadPathItem[]>(
    '/sat-basic/batchDownload/getBatchDownloadPathList',
    {}
  )
}

/** 根据 path 获取对应下载任务列表 */
export const getBatchDownloadListByPath = (
  path: string,
  config?: { signal?: AbortSignal }
) => {
  return axios.get<DownloadTaskBO[]>(path, {}, config)
}