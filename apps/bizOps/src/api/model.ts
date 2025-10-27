import request from '@/utils/request'

/**
 * 获取模型选择列表
 */
export function getModelSelectApi() {
  return request.postJson<VueSelectVO[]>(
    '/space-fusion-biz-ops/model/getModelSelect',
    {}
  )
}

/**
 * 根据条件获取计划型号选择列表
 */
export function contractPlanListApi(planType: string, modelIds: string[]) {
  return request.postJson<MapListContractPlanVO>(
    '/space-fusion-biz-ops/model/contractPlanList',
    {
      planType,
      modelIds,
    }
  )
}

export interface VueSelectVO {
  children?: VueSelectVO[]
  key?: string
  key1?: string
  label?: string
  value?: string
  [property: string]: any
}

export interface MapListContractPlanVO {
  [K: string]: The0[] | any
}

export interface The0 {
  /**
   * 计划结束时间
   */
  endDate?: string
  /**
   * ID
   */
  id?: number
  /**
   * modelId
   */
  modelId?: number
  /**
   * 计划内容
   */
  planContent?: string
  [property: string]: any
}
