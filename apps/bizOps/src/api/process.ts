import {
  ProcessNodeColorMap,
  ProcessStatus,
  ProcessStatusMap,
} from '@oa/views/H5/enum'

import request from '@/utils/request'

/**
 * 创建合同
 */
export function getProcessDetailApi(dataId: string) {
  return request.post<ProcessInfoData>(
    '/space-cloud-office-platform/process/detail',
    {
      dataId,
    }
  )
}

interface SubmitUser {
  id: string | number
  nickname?: string
  avatar?: string
  department?: string
}

export interface HandleInfo {
  id: string | number
  nickname?: string
  label?: string
  avatar?: string
  key?: string
  handleTime?: string
  description?: string
  nodeStatus?: ProcessStatus
  nodeName?: string
}

export interface ProcessNode {
  id: string | number
  nodeName: string
  nodeStatus: ProcessStatus
  handleInfos: HandleInfo[]
  content: string
}

export interface ProcessInfoData {
  obj: {
    id: string | number
    schemeName: string
    schemeStartDate: string
    schemeEndDate: string
    createdAt: string
    projectIds?: string
    nodeList: any[]
    diffJsonData: Record<
      string | number,
      {
        operationType: number
        jsonData: Record<string, any>
      }
    >
  }
  processStatus: ProcessStatus
  processNodeList: ProcessNode[]
  submitUser?: SubmitUser
  department?: string
  nodeId?: string | number
}
