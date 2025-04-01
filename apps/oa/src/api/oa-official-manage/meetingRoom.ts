import axios from '@/utils/request'

import { ListPageData } from './types/meetingRoomType'

/**
 * 获取流程节点审批模板
 */
export const listPageApi = (data: any) => {
  return axios.postJson<ListPageData>(
    '/oa-official-manage/meetingRoom/listPage',
    data
  )
}
