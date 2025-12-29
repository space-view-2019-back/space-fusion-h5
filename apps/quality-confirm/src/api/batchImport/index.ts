import axios from '@quality/utils/request'

const baseUrl = '/code-wave-quality-confirm'

// 批量导入型号角色用户Excel并保存到数据库
export const batchImportModelRoleUserApi = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    `${baseUrl}/wave/model/role/user/importExcel`,
    formData
  )
}

// 批量导入型号分系统设备Excel并保存到数据库
export const batchImportModelSubsystemDeviceApi = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  return axios.postFile<any>(
    `${baseUrl}/wave/model/subsystem/device/importExcel`,
    formData
  )
}

// 导出表单数据导入模板
export const exportTemplateApi = (formId: string | number) => {
  return axios.postJson<any>(
    `${baseUrl}/dynamic-data/exportTemplate?formId=${formId}`,
    {}
  )
}
