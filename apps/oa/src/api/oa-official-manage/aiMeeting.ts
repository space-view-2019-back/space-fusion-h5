import axios from '@/utils/request'

/**
 * 分页查询录音信息
 */
export const getAiMeetingListApi = (current: number, size: number) => {
  return axios.postJson<PageBAiMeetingAudio>(
    '/oa-official-manage/aiMeeting/listPage',
    {
      current,
      size,
    }
  )
}

/**
 * 文件远程上传
 * 接口：/oa-official-manage/aiMeeting/addRemoteFile
 * Query 参数：systemId 系统ID
 * Body 参数 multipart/form-data： file file
 */
export const addRemoteFileApi = (systemId: string, file: File) => {
  const formData = new FormData()
  formData.append('systemId', systemId)
  formData.append('file', file)
  return axios.postFile('/oa-official-manage/aiMeeting/addRemoteFile', formData)
}

/**
 * 获取语音原文内容
 */
export const getAudioContentApi = (dataId: string) => {
  return axios.get<AudioContent[]>(
    '/oa-official-manage/aiMeeting/audioContent',
    {
      dataId,
    }
  )
}

/**
 * 文案重提取
 * 点击文案重提取按钮后，定时刷新（2s）extractContentApi接口，
 * 当返回数据跟前一次不一样的时候，停止定时刷新
 */
export const reExtractApi = (dataId: string) => {
  return axios.get<AudioContent[]>('/oa-official-manage/aiMeeting/reExtract', {
    dataId,
  })
}

/**
 * 原文提取展示
 */
export const extractContentApi = (dataId: string) => {
  return axios.get<MeetingContentExtractDTO>(
    '/oa-official-manage/aiMeeting/extractContent',
    {
      dataId,
    }
  )
}

/**
 * 返回数据
 * AudioContent
 */
export interface AudioContent {
  content: string
  name: string
  tidx: number
  time: string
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
  filePath?: string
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
   * 更新时间
   */
  updateAt?: string
  /**
   * 更新人
   */
  updateBy?: number
  [property: string]: any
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
   * 关键词提取
   */
  KEYWORDS?: string[]
  /**
   * 全文概要
   */
  SUMMARY?: string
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
  tidx?: number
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
