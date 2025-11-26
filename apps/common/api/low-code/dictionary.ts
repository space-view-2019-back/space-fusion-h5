import { FrontendFormConfig } from '../../types/low-code'
import axios from '../../utils/request'
import { ApplyNodeApi } from './types'

const baseUrl = '/code-wave-form'

export interface GetDictionaryListParams {
  id?: string // 字典id
  systemId?: string // 系统id
  servicePath?: string // 服务路径
  current?: string // 当前页
  size?: string // 每页条数
  type?: string // 字典类型
}

export interface ReqUrlList {
  label: string // 标签
  value: string // 值
}

export interface DictionaryList {
  id: string // 字典id
  systemId: string // 系统id
  servicePath: string
  reqUrlList: ReqUrlList[] // 请求url列表
}
export default class dictionaryAPI {
  /**
   * 获取字典列表
   */
  static getDictionaryList(params: GetDictionaryListParams) {
    return axios.postJson<DictionaryList[]>(`${baseUrl}/wave-dict/list`, params)
  }
  /**
   * 根据ID查询Wave字典详情
   */
  static getDictionaryById(id: string) {
    return axios.postJson<DictionaryList>(`${baseUrl}/wave-dict/get/${id}`, {})
  }

  /**
   * 动态接口查询字典列表
   */
  static getDictionaryListByServicePath(servicePath: string, reqUrl: string) {
    return axios.postJson<DictionaryList[]>(`${servicePath}${reqUrl}`, {})
  }
}
