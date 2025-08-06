import axios from '@/utils/request'

/**
 * 获取型号级联选择
 */
export function modeListApi() {
  return axios.get<OptionType[]>('/space-cloud-wfms/workType/modelList', {})
}
