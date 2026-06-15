import axios from '../../utils/request'

/**
 * 下载任务 BO
 */
export interface DownloadTaskBO {
  taskId?: string
  status?: string
  obsUrl?: string
  obsFileName?: string
  fileName?: string
  createTime?: string
  userId?: string
  errorMsg?: string
}

/**
 * 获取下载任务列表
 */
export const getDownloadTaskListApi = () => {
  return axios.get<DownloadTaskBO[]>(
    '/space-fusion-basic/downloadTask/list'
  )
}

/**
 * 根据任务ID获取下载链接
 */
export const getDownloadUrlApi = (taskId: string) => {
  return axios.get<string>(
    `/space-fusion-basic/downloadTask/downloadUrl/${taskId}`
  )
}