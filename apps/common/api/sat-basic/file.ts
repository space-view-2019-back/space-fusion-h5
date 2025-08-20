import axios from '../../utils/request'

/**
 * 上传文件
 */
export const uploadFileApi = (systemId: string, file: File) => {
  const formData = new FormData()
  formData.append('systemId', systemId)
  formData.append('file', file)
  return axios.postFile<any>('/space-fusion-basic/file/addRemoteFile', formData)
}
