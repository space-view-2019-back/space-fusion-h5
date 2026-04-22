import request from '@oa/utils/request'

import { getToken } from '@monorepo/auth'

import type {
  ChatAssistantDatasetRES,
  ChatAssistantSessionListAndLocalChatRecordRES,
  ChunkRetrievalRequest,
  createChatAssistantSessionRES,
  Doc,
  getRegDatasetFileListData,
  getRegDatasetFileListRes,
  getRegDatasetListData,
  getRegDatasetListRes,
  SaveRagDatasetDTO,
  searchRegDatasetFileRES,
} from './types'

// 保存知识库
export const saveRegDataset = (data: SaveRagDatasetDTO) => {
  return request.postJson('/space-cloud-office-platform/ragDataset/save', data)
}

// 获取知识库列表
export const getRegDatasetList = (data: getRegDatasetListData) => {
  return request.postJson<getRegDatasetListRes>(
    '/space-cloud-office-platform/ragDataset/listPage',
    data
  )
}

// 删除知识库
export const deleteRegDataset = (data: string[]) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDataset/delete',
    data
  )
}

// 批量上传知识库文件
export const uploadRegDatasetFile = (
  datasetOutId: string | number,
  fils: FormData
) => {
  return request.postFile(
    `/space-cloud-office-platform/ragDatasetFile/uploads/batch?datasetOutId=${datasetOutId}`,
    fils
  )
}

// 上传知识库文件
export const regDatasetFile = (
  datasetOutId: string | number,
  fils: FormData
) => {
  return request.postFile(
    `/space-cloud-office-platform/ragDatasetFile/upload?datasetOutId=${datasetOutId}`,
    fils
  )
}

// 上传知识库文件
export const uploadLegacyFile = (
  datasetOutId: string | number,
  folderId: string,
  fils: FormData
) => {
  return request.postFile<{ info: Doc[]; status: boolean }>(
    `/space-cloud-office-platform/ragDatasetFile/uploads/legacy?datasetOutId=${datasetOutId}&folderId=${folderId}`,
    fils
  )
}

// 获取知识库文件列表
export const getRegDatasetFileList = (data: getRegDatasetFileListData) => {
  return request.post<getRegDatasetFileListRes>(
    `/space-cloud-office-platform/ragDatasetFile/localList?datasetOutId=${data.datasetOutId}&keywords=${data.keywords}&page=${data.page}&pageSize=${data.pageSize}`,
    {}
  )
}

// 删除聊天助手会话
export const deleteChatAssistantSession = (data: string[]) => {
  return request.postJson(
    '/space-cloud-office-platform/chatAssistantSession/delete',
    data
  )
}

// 查询聊天助手ID
export const queryRagAssistantId = () => {
  return request.postJson<string>(
    '/space-cloud-office-platform/ragUserChatAssistant/queryRagAssistantId',
    {}
  )
}

// 创建聊天助手会话
export const createChatAssistantSession = (
  chatId: string,
  data: {
    name: string
    user_id: string
  }
) => {
  return request.postJson<createChatAssistantSessionRES>(
    `/space-cloud-office-platform/ragSession/chats/createSession?chatId=${chatId}`,
    data
  )
}

/**
 *  聊天助手对话（流式响应版本）
 * @param chatId
 * @param data
 * @returns
 */
export const chatAssistantCompletionStream = (
  chatId: string,
  data: {
    question: string // 问题
    stream: boolean // 是否流式
    session_id: string // 会话ID
    user_id: string // 用户ID
  },
  callbacks: {
    onMessage: (message: any) => void // 接收消息的回调
    onError: (error: any) => void // 错误处理回调
    onOpen?: () => void // 完成时的回调
  }
) => {
  // 如果不是流式，使用原来的方式
  if (!data.stream) {
    return request.postJson(
      `/space-cloud-office-platform/ragSession/chats/completionStream?chatId=${chatId}`,
      data
    )
  }

  // 如果是流式，使用流式的方式
  return request.createEventSource({
    url: `/space-cloud-office-platform/ragSession/chats/completionStream?chatId=${chatId}`,
    ...callbacks,
    data,
  })
}

export const getChatAssistantSessionList = (data: {
  page: number
  pageSize: number
  userId: string
  chatId: string
}) => {
  return request.postJson<createChatAssistantSessionRES[]>(
    `/space-cloud-office-platform/ragSession/chats/listSessions?page=${data.page}&pageSize=${data.pageSize}&userId=${data.userId}&chatId=${data.chatId}`,
    {}
  )
}

// 更新聊天助手会话
export const updateChatAssistantSession = (
  chatId: string,
  sessionId: string,
  data: {
    name: string
    user_id: string
  }
) => {
  return request.postJson(
    `/space-cloud-office-platform/ragSession/chats/updateSession?chatId=${chatId}&sessionId=${sessionId}`,
    data
  )
}

// 删除聊天助手会话
export const deleteChatAssistantSessions = (
  chatId: string,
  data: { ids: string[] }
) => {
  return request.postJson(
    `/space-cloud-office-platform/ragSession/chats/deleteSessions?chatId=${chatId}`,
    data
  )
}

// 解析知识库文件
export const parseRegDatasetFile = (data: {
  datasetOutId: string
  fileOutIds: string[]
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/batchParse?datasetOutId=${data.datasetOutId}`,
    data.fileOutIds
  )
}

// 删除文档
export const deleteRegDatasetFile = (data: {
  datasetOutId: string
  fileOutId: string
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/delete?datasetOutId=${data.datasetOutId}&fileOutId=${data.fileOutId}`,
    {}
  )
}

// 检索数据块
export const searchRegDatasetFile = (data: ChunkRetrievalRequest) => {
  return request.postJson<searchRegDatasetFileRES>(
    `/space-cloud-office-platform/ragChunk/retrieve`,
    data
  )
}

// 下载文档
export const downloadRegDatasetFile = (data: {
  datasetOutId?: string
  fileOutId: string
}) => {
  const _datasetOutId = data.datasetOutId
    ? '&datasetOutId=' + data.datasetOutId
    : ''
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/downloadWithOriginalName?fileOutId=${data.fileOutId}${_datasetOutId}`,
    {},
    {
      responseType: 'blob',
      responseRaw: true, // 标记为返回原始响应
    }
  )
}

// 更新聊天助手关联的知识库
export const updateChatAssistantDataset = (data: {
  chatOutId: string
  datasetOutIds: string[]
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragUserChatAssistant/updateChatAssistantDatasets`,
    data
  )
}

// 获取聊天助手关联的知识库
export const getChatAssistantDataset = (id: string) => {
  return request.postJson<ChatAssistantDatasetRES>(
    `/space-cloud-office-platform/ragUserChatAssistant/listChatAssistants?id=${id}`,
    {}
  )
}

// 更新知识库文件名称
export const updateRegDatasetFileName = (data: {
  datasetOutId: string
  fileOutId: string
  name: string
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/updateDocumentName?datasetOutId=${data.datasetOutId}&fileOutId=${data.fileOutId}&name=${data.name}`,
    {}
  )
}

// 获取可用的知识库列表
export const getAvailableRegDatasetList = () => {
  return request.postJson<getRegDatasetListRes>(
    '/space-cloud-office-platform/ragDataset/listAvailableDatasets?page=1&pageSize=10000',
    {}
  )
}

// 获取聊天助手会话列表和本地聊天记录
export const getChatAssistantSessionListAndLocalChatRecord = (data: {
  page: number
  pageSize: number
  userId: string
  chatId: string
}) => {
  return request.postJson<createChatAssistantSessionRES[]>(
    `/space-cloud-office-platform/ragSession/chats/listSessionsLocalConversion?page=${data.page}&pageSize=${data.pageSize}&userId=${data.userId}&chatId=${data.chatId}`,
    {}
  )
}

// 批量停止解析文档
export const stopBatchParseRegDatasetFile = (data: {
  datasetOutId: string
  fileOutIds: string[]
}) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFile/batchStopParse?datasetOutId=${data.datasetOutId}`,
    data.fileOutIds
  )
}

// 获取知识库文件权限列表
export const getDatasetFileAccessList = (data: {
  current?: number
  size?: number
  deptId?: number
}) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFileAccessApplyUser/getListPage',
    data
  )
}

// 保存/修改知识库文件权限（id 为空时新增，不为空时修改）
export const saveDatasetFileAccess = (data: {
  id?: number
  deptId: number
  userList: number[]
}) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFileAccessApplyUser/saveOrUpdate',
    data
  )
}

// 删除单条权限
export const removeDatasetFileAccess = (id: number) => {
  return request.postJson(
    `/space-cloud-office-platform/ragDatasetFileAccessApplyUser/remove?id=${id}`,
    {}
  )
}

// 批量删除权限
export const batchRemoveDatasetFileAccess = (ids: number[]) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFileAccessApplyUser/batchRemove',
    { ids }
  )
}

// 发起知识库文件下载申请
export const startDatasetFileAccessApply = (data: {
  fileIdList: string[]
  datasetId: string | number
  applyReason: string
  nodeVos?: any[]
}) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFileAccessApply/startProcess',
    data
  )
}

// 获取允许的审批用户ID列表
export const getAllowedApprovalUserIds = () => {
  return request.postJson<string[]>(
    '/space-cloud-office-platform/ragDatasetFileAccessApply/getAllowedApprovalUserIds',
    {}
  )
}

// 预览文件（访问文件接口）
export const getFileIdByFileOutId = (fileOutId: string) => {
  return request.postJson<string>(
    `/space-cloud-office-platform/ragDatasetFile/getFileIdByFileOutId?fileOutId=${fileOutId}`,
    {}
  )
}

// 预览文件（访问文件接口）
export const accessRegDatasetFile = (
  fileId: string = '',
  type: string = 'view',
  accessApplyId: string = ''
) => {
  const query = new URLSearchParams()
  if (fileId) {
    query.set('fileId', fileId)
  }
  if (accessApplyId) {
    query.set('accessApplyId', accessApplyId)
  }
  const queryString = query.toString()
  const requestUrl = queryString
    ? `/space-cloud-office-platform/ragDatasetFile/accessFile?${queryString}`
    : '/space-cloud-office-platform/ragDatasetFile/accessFile'

  return request.postJson(
    requestUrl,
    {},
    {
      headers: {
        'down-access-mode': type, // view: 预览，down: 下载
      },
      responseType: 'blob',
      responseRaw: true,
    }
  )
}

// 获取知识库文件下载申请审批列表
export const getDatasetFileApprovalList = (data: {
  current: number
  size: number
  systemId: string
  type: '1' | '2' | '4' // 1待我处理, 2我已处理, 4我发起的
  dataKey?: string // 搜索关键词
  datasetId?: string // 知识库ID
  applyStatus?: '0' | '1' | '2' | '3' // 审批状态: 0待审批, 1已通过, 2已拒绝, 3已取消
}) => {
  return request.postJson(
    '/space-cloud-office-platform/ragDatasetFileAccessApply/getListPage',
    {
      ...data,
    }
  )
}

// 获取知识库文件下载申请审批详情
export const getDatasetFileApprovalDetail = (dataId: string | number) => {
  return request.postJson(
    `/space-cloud-office-platform/process/detail?dataId=${dataId}`,
    {}
  )
}
