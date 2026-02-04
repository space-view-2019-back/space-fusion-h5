import { FrontendFormConfig } from '../../types/low-code'
import axios from '../../utils/request'
import { ApplyNodeApi } from './types'

const baseUrl = '/code-wave-form'
export default class lowCodeAPI {
  /**
   * 检查表单名称是否存在
   */
  static checkFormName(formName: string) {
    console.log(formName, 'formName')
    const formData = new FormData()
    formData.append('formName', formName)
    return axios.postFile<any>(`${baseUrl}/dynamic-form/check-name`, formData)
  }

  /**
   * 创建表单
   */
  static createForm(data: FrontendFormConfig) {
    return axios.postJson<any>(`${baseUrl}/dynamic-form`, data)
  }

  /**
   * 更新表单
   */
  static updateForm(data: FrontendFormConfig & { id: string }) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-form/updateDynamicForm?id=${data.id}`,
      data,
      {
        headers: {
          'Content-Type': 'application/json;charset=UTF-8',
        },
      }
    )
  }

  /**
   * 禁用表单
   */
  static disableForm(id: string) {
    return axios.post<any>(`${baseUrl}/dynamic-form/disable?id=${id}`, {})
  }

  /**
   * 启用表单
   */
  static enableForm(id: string) {
    return axios.post<any>(`${baseUrl}/dynamic-form/publish?id=${id}`, {})
  }

  /**
   * 获取表单列表
   */
  static getFormList(data: any) {
    return axios.get<any>(`${baseUrl}/dynamic-form`, {
      ...data,
      pageNum: 1,
      pageSize: 10000,
    })
  }

  /**
   * 获取表单详情
   */
  static getFormDetail(id: string) {
    return axios.post<any>(`${baseUrl}/dynamic-form/detail`, { id })
  }

  /**
   * 删除表单
   */
  static deleteForm(id: string) {
    return axios.post<any>(`${baseUrl}/dynamic-form/delete`, {
      id,
    })
  }

  // ----------------------------------------------  分组控制器  -----------------------------------------------------
  /**
   * 分页查询动态表单分组列表
   */
  static pageFormGroup(data: any) {
    return axios.postJson<any>(`${baseUrl}/dynamic-form-group/list`, {
      ...data,
      pageNum: 1,
      pageSize: 10000,
    })
  }
  /**
   * 创建动态表单分组
   */
  static createFormGroup(data: {
    groupName: string
    systemId: string
    description?: string
    sortOrder?: string | number
  }) {
    return axios.postJson<any>(`${baseUrl}/dynamic-form-group/create`, data)
  }

  // ----------------------------------------------  Table组件类 子表  -----------------------------------------------------
  /**
   * 生成新的子表名称
   */
  static createSubTable() {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-form/generate-sub-table-name`,
      {}
    )
  }
  /**
   * 根据主表名称查询表单
   */
  static getSubTableByTableName(mainTableName: string) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-form/by-table?mainTableName=${mainTableName}`,
      {}
    )
  }

  // ----------------------------------------------  子表单数据  -----------------------------------------------------

  /**
   * 插入动态表单数据
   */
  static insertFormData(formId: string, data: any) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-data/insertData?formId=${formId}`,
      data
    )
  }

  /**
   * 插入嵌入填写表单数据
   * @param processPlanExecutionNodeId 流程计划执行节点id
   * @param data 数据
   */
  static insertEmbedFillFormData(
    processPlanExecutionNodeId: string,
    data: any
  ) {
    return axios.postJson<any>(
      `/code-wave-quality-confirm/wave-process-plan-execution/startPlanNodeFormExecute`,
      {
        processPlanExecutionNodeId,
        dynamicDataInsertDTO: data,
      }
    )
  }

  /**
   * 分页查询动态表单数据
   */
  static pageFormData(formId: string, data: any) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-data/page?formId=${formId}`,
      {
        ...data,
        pageNum: 1,
        pageSize: 10000,
      }
    )
  }
  /**
   * 更新动态表单数据
   */
  static updateFormData(
    formId: string,
    data: any,
    nodeId: string | number,
    dataId?: string
  ) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-data/updateData?formId=${formId}&dataId=${dataId}&nodeId=${nodeId}`,
      data
    )
  }
  /**
   * 更新动态表单数据
   */
  static deleteFormData(formId: string, dataId: string) {
    return axios.postJson<any>(
      `${baseUrl}/dynamic-data/deleteData?formId=${formId}&dataId=${dataId}`,
      {}
    )
  }

  /**
   * 查询节点关联的默认值配置列表
   */
  static queryNodeJoinDefaultValues(processPlanNodeJoinId: string) {
    return axios.postJson<any>(
      `${baseUrl}/wave-process-plan-execution/queryNodeJoinDefaultValues`,
      { processPlanNodeJoinId }
    )
  }

  // ---------------------------  获取流程详情  -------------------------------
  static getProcessDetail(busId: string | number) {
    return axios.postJson<any>(
      `${baseUrl}/process/version/latest-published-by-business?busId=${busId}&busType=0`,
      {}
    )
  }

  static getProcessDetailByDataId(
    id: string | number,
    type: 'row' | 'approval'
  ) {
    const data: any = {}
    if (type === 'row') {
      data.refId = id
    } else {
      data.approvalRecordId = id
    }

    return axios.postJson<any>(`${baseUrl}/process/approval/detail`, data)
  }

  static getProcessDetailByDataIdV2(
    id: string | number,
    type: 'row' | 'approval'
  ) {
    let data: string = ''
    if (type === 'row') {
      data = `refId=${id}`
    } else {
      data = `dataId=${id}`
    }

    return axios.postJson<any>(`${baseUrl}/wave-process/detail?${data}`, {})
  }

  static processDetailOperate(data: ApplyNodeApi) {
    return axios.postJson<any>(`${baseUrl}/wave-process/applyNode`, data)
  }

  static sendDingApi(nodeId: string | number) {
    return axios.postJson<any>(
      `${baseUrl}/wave-process/urgeNode?nodeId=${nodeId}`,
      {}
    )
  }

  static transferNode(data: {
    nodeId: string | number
    targetUserId: string | number
    description?: string
  }) {
    return axios.postJson<any>(`${baseUrl}/wave-process/transferNode`, data)
  }

  static rollbackNode(data: { nodeId: string | number; description?: string }) {
    return axios.postJson<any>(`${baseUrl}/wave-process/rollbackNode`, data)
  }
}

// 导出表单模板
export const exportTemplateApi = (formId: string | number) => {
  return axios.postJson<any>(
    `${baseUrl}/dynamic-data/exportTemplate?formId=${formId}`,
    {},
    {
      responseType: 'blob',
      responseRaw: true,
    }
  )
}

// 导入表单数据
export const importFormDataApi = (formId: string | number, file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<any>(
    `${baseUrl}/dynamic-data/parseImportData?formId=${formId}`,
    formData
  )
}

// 回退至待办
export const backToWaitingApi = (data: {
  formId: string | number
  mainDataId: string | number
}) => {
  return axios.postJson<any>(
    `/code-wave-quality-confirm/wave-process-plan-execution/backToWaiting`,
    data
  )
}
