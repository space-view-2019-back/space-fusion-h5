import { getToken } from '@monorepo/auth'

import request from '@/utils/request'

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
  return request.postJson('/oa-official-manage/ragDataset/save', data)
}

// 获取知识库列表
export const getRegDatasetList = (data: getRegDatasetListData) => {
  return request.postJson<getRegDatasetListRes>(
    '/oa-official-manage/ragDataset/listPage',
    data
  )
}

// 删除知识库
export const deleteRegDataset = (data: string[]) => {
  return request.postJson('/oa-official-manage/ragDataset/delete', data)
}

// 批量上传知识库文件
export const uploadRegDatasetFile = (
  datasetOutId: string | number,
  fils: FormData
) => {
  return request.postFile(
    `/oa-official-manage/ragDatasetFile/uploads/batch?datasetOutId=${datasetOutId}`,
    fils
  )
}

// 上传知识库文件
export const regDatasetFile = (
  datasetOutId: string | number,
  fils: FormData
) => {
  return request.postFile(
    `/oa-official-manage/ragDatasetFile/upload?datasetOutId=${datasetOutId}`,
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
    `/oa-official-manage/ragDatasetFile/uploads/legacy?datasetOutId=${datasetOutId}&folderId=${folderId}`,
    fils
  )
}

// 获取知识库文件列表
export const getRegDatasetFileList = (data: getRegDatasetFileListData) => {
  return request.post<getRegDatasetFileListRes>(
    `/oa-official-manage/ragDatasetFile/localList?datasetOutId=${data.datasetOutId}&keywords=${data.keywords}&page=${data.page}&pageSize=${data.pageSize}`,
    {}
  )
}

// 删除聊天助手会话
export const deleteChatAssistantSession = (data: string[]) => {
  return request.postJson(
    '/oa-official-manage/chatAssistantSession/delete',
    data
  )
}

// 查询聊天助手ID
export const queryRagAssistantId = () => {
  return request.postJson<string>(
    '/oa-official-manage/ragUserChatAssistant/queryRagAssistantId',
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
    `/oa-official-manage/ragSession/chats/createSession?chatId=${chatId}`,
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
      `/oa-official-manage/ragSession/chats/completionStream?chatId=${chatId}`,
      data
    )
  }

  // 如果是流式，使用流式的方式
  return request.createEventSource({
    url: `/oa-official-manage/ragSession/chats/completionStream?chatId=${chatId}`,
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
    `/oa-official-manage/ragSession/chats/listSessions?page=${data.page}&pageSize=${data.pageSize}&userId=${data.userId}&chatId=${data.chatId}`,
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
    `/oa-official-manage/ragSession/chats/updateSession?chatId=${chatId}&sessionId=${sessionId}`,
    data
  )
}

// 删除聊天助手会话
export const deleteChatAssistantSessions = (
  chatId: string,
  data: { ids: string[] }
) => {
  return request.postJson(
    `/oa-official-manage/ragSession/chats/deleteSessions?chatId=${chatId}`,
    data
  )
}

// 解析知识库文件
export const parseRegDatasetFile = (data: {
  datasetOutId: string
  fileOutIds: string[]
}) => {
  return request.postJson(
    `/oa-official-manage/ragDatasetFile/batchParse?datasetOutId=${data.datasetOutId}`,
    data.fileOutIds
  )
}

// 删除文档
export const deleteRegDatasetFile = (data: {
  datasetOutId: string
  fileOutId: string
}) => {
  return request.postJson(
    `/oa-official-manage/ragDatasetFile/delete?datasetOutId=${data.datasetOutId}&fileOutId=${data.fileOutId}`,
    {}
  )
}

// 检索数据块
export const searchRegDatasetFile = (data: ChunkRetrievalRequest) => {
  return request.postJson<searchRegDatasetFileRES>(
    `/oa-official-manage/ragChunk/retrieve`,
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
    `/oa-official-manage/ragDatasetFile/downloadWithOriginalName?fileOutId=${data.fileOutId}${_datasetOutId}`,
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
    `/oa-official-manage/ragUserChatAssistant/updateChatAssistantDatasets`,
    data
  )
}

// 获取聊天助手关联的知识库
export const getChatAssistantDataset = (id: string) => {
  return request.postJson<ChatAssistantDatasetRES>(
    `/oa-official-manage/ragUserChatAssistant/listChatAssistants?id=${id}`,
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
    `/oa-official-manage/ragDatasetFile/updateDocumentName?datasetOutId=${data.datasetOutId}&fileOutId=${data.fileOutId}&name=${data.name}`,
    {}
  )
}

// 获取可用的知识库列表
export const getAvailableRegDatasetList = () => {
  return request.postJson<getRegDatasetListRes>(
    '/oa-official-manage/ragDataset/listAvailableDatasets?page=1&pageSize=10000',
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
    `/oa-official-manage/ragSession/chats/listSessionsLocalConversion?page=${data.page}&pageSize=${data.pageSize}&userId=${data.userId}&chatId=${data.chatId}`,
    {}
  )
}

// 批量停止解析文档
export const stopBatchParseRegDatasetFile = (data: {
  datasetOutId: string
  fileOutIds: string[]
}) => {
  return request.postJson(
    `/oa-official-manage/ragDatasetFile/batchStopParse?datasetOutId=${data.datasetOutId}`,
    data.fileOutIds
  )
}
