import axios from '@/utils/request'

import type { IndirectInstruction } from './types'

const SERVICE_PREFIX = '/sat-instruction'

export default {
  /**
   * 根据卫星ID获取指令模板及模板详情
   * @param satelliteId 卫星id
   * @param templateType 任务指令模板类型
   */
  getInstructionTemplateDetails(
    satelliteId: string,
    templateType: string | number | null | undefined
  ) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/getInstructionTemplateDetails`,
      {
        satelliteId,
        templateType,
      }
    )
  },
  /**
   * 获取卫星数据块模板
   * @param satelliteId 卫星id
   */
  getDataBlockTemplateDetails(satelliteId: string) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/getDataBlockTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 指令模板状态设置
   * @param data { id: string, openApi: boolean }
   */
  changeOpenApiStatus(data: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/changeOpenApiStatus`,
      data
    )
  },
  /**
   * 获取卫星指令块模板
   * @param satelliteId 卫星id
   * */
  getInstructionBlockTemplateDetails(satelliteId: string) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/getInstructionBlockTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 获取卫星数据块数据域模板
   * @param satelliteId 卫星id
   */
  getDataBlockContentTemplateDetails(satelliteId: string) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/getDataBlockContentTemplateDetails`,
      {
        satelliteId,
      }
    )
  },
  /**
   * 添加或更新数据块数据域模板
   * @param params 信息
   */
  saveOrUpdateDataBlockContentTemplate(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/saveOrUpdateDataBlockContentTemplate`,
      params
    )
  },
  /**
   * 添加或更新指令模板
   * @param params 信息
   */
  saveOrUpdateInstructionTemplate(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/saveOrUpdateInstructionTemplate`,
      params
    )
  },
  /**
   * 添加或更指令块模板
   * @param params 信息
   */
  saveOrUpdateInstructionBlockTemplate(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/saveOrUpdateInstructionBlockTemplate`,
      params
    )
  },
  /**
   * 删除指令模板/指令块模板/数据块模板/数据块数据域模板接口
   * @param type 模板类型 1-指令模板 2-指令块模板 3-数据块模板 4-数据块数据域模板
   * @param id 被删除模板的id
   * */
  removeTemplate({
    type,
    id,
    satelliteId,
  }: {
    type: number
    id: string
    satelliteId: string
  }) {
    return axios.postJson(`${SERVICE_PREFIX}/instructionTemplate/remove`, {
      type,
      id,
      satelliteId,
    })
  },
  /**
   * 添加或更新数据块模板
   * @params 参数
   * */
  saveOrUpdateDataBlockTemplate(params: any) {
    return axios.postJson(
      `${SERVICE_PREFIX}/instructionTemplate/saveOrUpdateDataBlockTemplate`,
      params
    )
  },
  /**
   * 获取卫星间接指令
   * @param satelliteId 卫星ID
   */

  getIndirectInstruction(satelliteId: string) {
    return axios.postJson<IndirectInstruction[]>(
      `${SERVICE_PREFIX}/instruction/getIndirectInstruction`,
      {
        satelliteId,
      }
    )
  },
}
