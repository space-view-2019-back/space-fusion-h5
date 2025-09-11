import axios from '@oa/utils/request'

/**
 * 分页查询录音信息
 */
export const getAiMeetingListApi = (current: number, size: number) => {
  return axios.postJson<PageBAiMeetingAudio>(
    '/space-cloud-office-platform/aiMeeting/listPage',
    {
      current,
      size,
    }
  )
}

/**
 * 文件远程上传
 * 接口：/space-cloud-office-platform/aiMeeting/addRemoteFile
 * Query 参数：systemId 系统ID
 * Body 参数 multipart/form-data： file file
 */
export const addRemoteFileApi = (systemId: string, file: File) => {
  const formData = new FormData()
  formData.append('systemId', systemId)
  formData.append('file', file)
  return axios.postFile(
    '/space-cloud-office-platform/aiMeeting/addRemoteFile',
    formData
  )
}

/**
 * 文案重提取
 * 点击文案重提取按钮后，定时刷新（3s）extractContentApi接口，
 * 当返回数据跟前一次不一样的时候，停止定时刷新
 */
export const reExtractApi = (dataId: string, type?: ReExtractTypeEnum) => {
  return axios.postJson('/space-cloud-office-platform/aiMeeting/reExtract', {
    dataId,
    type,
  })
}

/**
 * 原文提取展示（左侧）
 */
export const extractContentApi = (dataId: string) => {
  return axios.get<MeetingContentExtractDTO>(
    '/space-cloud-office-platform/aiMeeting/extractContent',
    {
      dataId,
    }
  )
}

/**
 * 更新会议内容
 */
export const updateContentApi = (data: UpdateContentDTO) => {
  return axios.postJson(
    '/space-cloud-office-platform/aiMeeting/updateContent',
    data
  )
}

/**
 * 更新会议主题
 */
export const updateSubjectApi = (audioId: string, subject: string) => {
  return axios.postJson(
    '/space-cloud-office-platform/aiMeeting/updateSubject',
    {
      audioId,
      subject,
    }
  )
}

/**
 * 语音记录删除
 */
export const deleteAudioApi = (dataId: string) => {
  return axios.get('/space-cloud-office-platform/aiMeeting/delete', {
    dataId,
  })
}

/**
 * 语音提取
 * 语音重提取点击后，定时刷新（3s）getAudioContentApi接口，
 * 当返回数据跟前一次不一样的时候，停止定时刷新
 */
export const extractAudioApi = (dataId: string) => {
  return axios.get<AudioContent[]>(
    '/space-cloud-office-platform/aiMeeting/extractAudio',
    {
      dataId,
    }
  )
}

/**
 * 获取语音原文内容
 */
export const getAudioContentApi = (dataId: string) => {
  return axios.get<AudioContent[]>(
    '/space-cloud-office-platform/aiMeeting/audioContent',
    {
      dataId,
    }
  )
}

/**
 * 获取语音原文内容
 */
export const joinMeetingRecordApi = (
  audioId: string,
  meetingRecordId: string
) => {
  return axios.postJson(
    '/space-cloud-office-platform/aiMeeting/joinMeetingRecord',
    {
      audioId,
      meetingRecordId,
    }
  )
}

/**
 * 会议纪要内容回显(md)
 */
export const meetingSummaryMdApi = (audioId: string) => {
  return axios.get<string>(
    '/space-cloud-office-platform/aiMeeting/meetingSummaryMd',
    {
      audioId,
    }
  )
}

/**
 * 保存会议纪要内容(md)
 */
export const saveMeetingSummaryMdApi = (
  audioId: string,
  meetingSummaryMd: string
) => {
  return axios.postJson(
    '/space-cloud-office-platform/aiMeeting/saveMeetingSummaryMd',
    {
      audioId,
      meetingSummaryMd,
    }
  )
}

/**
 * 分享参数形成
 */
export const generateShareParamsApi = (dataId: string) => {
  return axios.get(
    `/space-cloud-office-platform/aiMeeting/generateShareParams?dataId=${dataId}`,
    {}
  )
}

/**
 * AI总结更新
 */
export const updateExtractContentApi = (data: MeetingContentExtractDTO) => {
  return axios.postJson(
    '/space-cloud-office-platform/aiMeeting/updateExtractContent',
    data
  )
}

export enum ReExtractTypeEnum {
  MEETING_SUMMARY = 'MEETING_SUMMARY',
  SUMMARY = 'SUMMARY',
  KEYWORDS = 'KEYWORDS',
  CHAPTER_OVERVIEWS = 'CHAPTER_OVERVIEWS',
  DISCUSSION_POINTS = 'DISCUSSION_POINTS',
  ACTION_ITEMS = 'ACTION_ITEMS',
  IMPORTANT_INSIGHTS = 'IMPORTANT_INSIGHTS',
}

export interface UpdateContentDTO {
  id: string
  audioId?: string
  srcData?: string
  tarData: string
  type?: UpdateContentTypeEnum
}

export enum UpdateContentTypeEnum {
  REPLACE_USER, // 单用户替换
  REPLACE_ALL_USER, // 所有用户替换
  REPLACE_LINE_CONTENT, // 单行内容替换
  REPLACE_ALL_CONTENT, // 批量替换
}

/**
 * 返回数据
 * AudioContent
 */
export interface AudioContent {
  id?: string
  speaker: string
  time: string
  timeIdx: number
  content: string
  audioId: string
  [property: string]: any
}

/**
 * 返回数据
 *
 * PageBAiMeetingAudio
 */
export interface PageBAiMeetingAudio {
  /**
   * countId
   */
  countId?: string
  /**
   * 当前页
   */
  current?: number
  /**
   * 单页分页条数限制
   */
  maxLimit?: number
  /**
   * 自动优化 COUNT SQL
   */
  optimizeCountSql?: boolean
  /**
   * {@link #optimizeJoinOfCountSql()}
   */
  optimizeJoinOfCountSql?: boolean
  /**
   * 排序字段信息
   */
  orders?: OrderItem[]
  /**
   * 查询数据列表
   */
  records?: BAiMeetingAudio[]
  /**
   * 是否进行 count 查询
   */
  searchCount?: boolean
  /**
   * 每页显示条数，默认 10
   */
  size?: number
  /**
   * 总数
   */
  total?: number
  [property: string]: any
}

/**
 * com.baomidou.mybatisplus.core.metadata.OrderItem
 *
 * OrderItem
 */
export interface OrderItem {
  asc?: boolean
  column?: string
  [property: string]: any
}

/**
 * <p>
 *
 * </p>
 *
 * BAiMeetingAudio
 */
export interface BAiMeetingAudio {
  /**
   * 创建时间
   */
  createAt?: string
  /**
   * 创建人
   */
  createBy?: number
  /**
   * 录音结束时间
   */
  endAt?: string
  /**
   * 文本提取结果
   */
  extractResult?: string
  extractResultObj?: MeetingContentExtractDTO
  /**
   * 文件名
   */
  fileName?: string
  /**
   * 文件路径
   */
  filePath: string
  /**
   * 录音处理时间
   */
  handleAt?: string
  /**
   * 录音处理结束
   */
  handleEndAt?: string
  /**
   * 录音处理后的文件路径
   */
  handleFilePath?: string
  /**
   * ID
   */
  id?: string
  /**
   * 会议主题
   */
  subject?: string
  /**
   * 更新时间
   */
  updateAt?: string
  /**
   * 更新人
   */
  updateBy?: number
  aiExtractAt?: string
  creatInfo: CreatInfoDTO
  delFlag?: boolean
  fileLength: string
  [property: string]: any
}

export interface CreatInfoDTO {
  id: string
  nickname: string
  avatar: string
  department: string
  rootDeptId: string
  dingId: string
  dingUnionId: string
}

/**
 * MeetingContentExtractDTO
 */
export interface MeetingContentExtractDTO {
  /**
   * 待办事项
   */
  ACTION_ITEMS?: ExtractActionItemDTO[]
  /**
   * 章节速览
   */
  CHAPTER_OVERVIEWS?: ExtractChapterOverviewDTO[]
  /**
   * 发言总结
   */
  DISCUSSION_POINTS?: ExtractDiscussionPointDTO[]
  /**
   * 要点回顾
   */
  IMPORTANT_INSIGHTS?: ExtractImportantInsightDTO[]
  /**
   * 关键词提取
   */
  KEYWORDS?: string[]
  /**
   * 全文概要
   */
  SUMMARY?: string
  /**
   * 会议纪要
   */
  meetingSummaryMd?: string
  [property: string]: any
}

/**
 * com.ht.cloud.model.dto.meeting.extract.ExtractActionItemDTO
 *
 * ExtractActionItemDTO
 */
export interface ExtractActionItemDTO {
  /**
   * 待办事项内容。
   */
  ITEM?: string
  /**
   * 时间，格式为 `HH:MM:SS`
   */
  TIME?: string
  /**
   * 时间索引
   */
  timeIdx?: number
  [property: string]: any
}

/**
 * com.ht.cloud.model.dto.meeting.extract.ExtractChapterOverviewDTO
 *
 * ExtractChapterOverviewDTO
 */
export interface ExtractChapterOverviewDTO {
  /**
   * 章节的核心内容摘要。
   */
  CONTENT?: string
  /**
   * 章节的起始时间，格式为 `HH:MM:SS`
   */
  TIME?: string
  /**
   * 章节的主题/标题。
   */
  TOPIC?: string
  [property: string]: any
}

/**
 * com.ht.cloud.model.dto.meeting.extract.ExtractDiscussionPointDTO
 *
 * ExtractDiscussionPointDTO
 */
export interface ExtractDiscussionPointDTO {
  /**
   * 表示对该发言人所发表内容的总结。
   */
  CONTENT?: string
  /**
   * 表示发言人的标识。
   */
  USER?: string
  [property: string]: any
}

/**
 * com.ht.cloud.model.dto.meeting.extract.ExtractImportantInsightDTO
 *
 * ExtractImportantInsightDTO
 */
export interface ExtractImportantInsightDTO {
  /**
   * 问题内容
   */
  PROBLEM?: string
  /**
   * 问题回复
   */
  PROBLEM_REPLY?: string
  /**
   * 时间索引
   */
  timeIdx?: number
  /**
   * 发言用户
   */
  USER?: string
  [property: string]: any
}
