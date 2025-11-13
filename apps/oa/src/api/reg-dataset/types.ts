/**
 * SaveRagDatasetDTO
 */
export interface SaveRagDatasetDTO {
  /**
   * 协作人idList
   */
  collaboratorIdList: string[]
  /**
   * 协作人ids，不需要传
   */
  collaboratorIds?: string
  /**
   * ID
   */
  id?: number | string
  /**
   * 知识库名称
   */
  name: string
  /**
   * 备注
   */
  remark?: string
  /**
   * 查看人idList
   */
  viewerIdList?: string[]
  /**
   * 查看人ids，不需要传
   */
  viewerIds?: string

  viewType: '0' | '1' // 0:查看人员 1:所有人
}

/**
 * QueryRagDatasetDTO
 */
export interface getRegDatasetListData {
  countId?: string
  current?: number
  maxLimit?: number
  /**
   * 会议主题
   */
  name?: string
  optimizeCountSql?: boolean
  optimizeJoinOfCountSql?: boolean
  orders?: OrderItem[]
  records?: BRagDatasetPageVo[]
  searchCount?: boolean
  size?: number
  total?: number
  /**
   * 登录用户id
   */
  userId?: number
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
 * 知识库主表
 * </p>
 *
 * BRagDatasetPageVo
 */
export interface BRagDatasetPageVo {
  /**
   * 协作人ids
   */
  collaboratorIds?: string

  /**
   * 进度
   */
  progress?: number
  /**
   * 添加时间
   */
  createTime?: string
  /**
   * 添加人
   */
  createUserId?: number
  /**
   * 外部知识库id
   */
  datasetOutId?: string
  /**
   * 文件数量
   */
  fileNum?: number
  /**
   * ID
   */
  id?: number
  /**
   * 知识库名称
   */
  name?: string
  /**
   * 备注
   */
  remark?: string
  /**
   * 更新时间
   */
  updateTime?: string
  /**
   * 更新人
   */
  updateUserId?: number
  /**
   * 查看人ids
   */
  viewerIds?: string
  [property: string]: any
}

export interface getRegDatasetListRes {
  records: DatasetRecord[]
  total: number
  size: number
  current: number
  orders: OrderOption[]
  optimizeCountSql: boolean
  searchCount: boolean
  optimizeJoinOfCountSql: boolean
  maxLimit: number
  countId: string

  isCanEdit: boolean
}

export enum ViewType {
  ALL = '1',
  VIEWER = '0',
}
export interface DatasetRecord {
  id: number
  datasetOutId: string
  name: string
  remark: string
  createUserId: number
  createTime: string // Can be replaced with Date type if needed
  updateUserId: number
  updateTime: string // Can be replaced with Date type if needed
  collaboratorIds: string
  viewerIds: string
  fileNum: number
  initStatus: number
  progress: number
  viewType: ViewType.ALL | ViewType.VIEWER
}

interface OrderOption {
  column: string
  asc: boolean
}

export interface getRegDatasetFileListData {
  /**
   * 数据集外部ID
   */
  datasetOutId: string
  /**
   * 关键词搜索
   */
  keywords?: string
  /**
   * 页码
   */
  page?: number
  /**
   * 每页大小
   */
  pageSize?: number
}

interface RaptorConfig {
  use_raptor: boolean
}

interface ParserConfig {
  chunk_token_num: number
  delimiter: string
  html4excel: boolean
  layout_recognize: string
  raptor: RaptorConfig
}

export interface Doc {
  id: string
  name: string
  type: string
  size: number
  location: string
  thumbnail: string
  knowledgebase_id: string
  created_by: string
  chunk_method: string
  run: string
  parser_config: ParserConfig
  chunk_count: number
  token_count: number
  process_begin_at: string
  process_duation: number
  progress: number
  progress_msg: string
  source_type: string
  status: string
  create_time: number
  create_date: string
  update_time: number
  update_date: string
  fileName: string
  fileOutId: string
  _name: string
}

export interface getRegDatasetFileListRes {
  docs: Doc[]
  total: number
  page: number
  pageSize: number
  size: number
  records: Doc[]
}

export interface Message {
  content: string
  role: string
  isEnd?: boolean
  id?: string
  isHover: boolean
  reference?: any
  answer?: string
  questionContent?: string
}

export interface createChatAssistantSessionRES {
  chat_id: string
  id: string
  name: string
  messages: Message[]
  create_time: string
  create_date: string
  update_time: string
  update_date: string
  user_id: string
  isHover: boolean
  role: string
  messagesList: MessagesList[]
}

/**
 * 检索请求
 *
 * ChunkRetrievalRequest
 */
export interface ChunkRetrievalRequest {
  /**
   * 要搜索的数据集ID列表
   * 如果未设置此参数，请确保设置了document_ids
   */
  dataset_ids?: string[]
  /**
   * 要搜索的文档ID列表
   * 确保所有选定的文档使用相同的嵌入模型，否则会发生错误
   * 如果未设置此参数，请确保设置了dataset_ids
   */
  document_ids?: string[]
  /**
   * 是否在结果中启用匹配术语的高亮显示，默认为false
   * true: 启用匹配术语的高亮显示
   * false: 禁用匹配术语的高亮显示（默认）
   */
  highlight?: boolean
  /**
   * 是否启用基于关键词的匹配，默认为false
   * true: 启用基于关键词的匹配
   * false: 禁用基于关键词的匹配（默认）
   */
  keyword?: boolean
  /**
   * 指定要显示的数据块页码，默认为1
   */
  page?: number
  /**
   * 每页最大数据块数量，默认为30
   */
  page_size?: number
  /**
   * 用户查询或查询关键词，必填
   */
  question?: string
  /**
   * 重排序模型ID
   */
  rerank_id?: string
  /**
   * 最小相似度分数，默认为0.2
   */
  similarity_threshold?: number
  /**
   * 参与向量余弦计算的数据块数量，默认为1024
   */
  top_k?: number
  /**
   * 向量余弦相似度的权重，默认为0.3
   * 如果x表示向量余弦相似度的权重，则(1-x)是术语相似度权重
   */
  vector_similarity_weight?: number
  [property: string]: any
}

export interface Chunk {
  content: string
  content_ltks: string
  document_id: string
  document_keyword: string
  highlight: string
  id: string
  image_id: string
  important_keywords: any[]
  positions: any[]
  similarity: number
  term_similarity: number
  vector_similarity: number
}

export interface Doc_agg {
  count: number
  doc_id: string
  doc_name: string
}

export interface searchRegDatasetFileRES {
  chunks: Chunk[]
  doc_aggs: Doc_agg[]
  total: number
}

export interface Graphrag {
  use_graphrag: boolean
}

export interface Raptor {
  use_raptor: boolean
}

export interface Parser_config {
  auto_keywords: number
  auto_questions: number
  chunk_token_num: number
  delimiter: string
  graphrag: Graphrag
  html4excel: boolean
  layout_recognize: string
  raptor: Raptor
  task_page_size: number
}

export interface Dataset {
  id: string
  name: string
  chunk_num: number
  create_date: string
  create_time: string
  created_by: string
  description: string
  doc_num: number
  embd_id: string
  language: string
  pagerank: number
  parser_config: Parser_config
  parser_id: string
  permission: string
  similarity_threshold: number
  status: string
  tenant_id: string
  token_num: number
  update_date: string
  update_time: string
  vector_similarity_weight: number
}

export interface Llm {
  model_name: string
  temperature: number
  top_p: number
  presence_penalty: number
  frequency_penalty: number
}

export interface Variable {
  key: string
  optional: boolean
}

export interface Prompt {
  empty_response: string
  keywords_similarity_weight: number
  opener: string
  prompt: string
  refine_multiturn: boolean
  rerank_model: string
  show_quote: boolean
  similarity_threshold: number
  top_n: number
  tts: boolean
  variables: Variable[]
}

export interface ChatAssistantDatasetRES {
  id: string
  name: string
  avatar: string
  description: string
  datasets: Dataset[]
  do_refer: string
  language: string
  llm: Llm
  prompt: Prompt
  prompt_type: string
  status: string
  tenant_id: string
  top_k: number
  create_date: string
  create_time: string
  update_date: string
  update_time: string
}

export interface MessagesList {
  id: string
  createUserId: string
  createTime: string
  chatOutId: string
  sessionOutId: string
  answerJson: string
  questionContent?: string
}

export interface ChatAssistantSessionListAndLocalChatRecordRES {
  chat_id: string
  id: string
  name: string
  messagesList: MessagesList[]
  create_time: string
  create_date: string
  update_time: string
  update_date: string
  user_id: string
}

// 定义文件类型
export interface FileItem {
  id: string
  name: string
  type: string
  size: number
  location: string
  thumbnail: string
  knowledgebase_id: string
  created_by: string
  chunk_method: string
  run: string
  parser_config: {
    chunk_token_num: number
    delimiter: string
    html4excel: boolean
    layout_recognize: string
    raptor: {
      use_raptor: boolean
    }
  }
  chunk_count: number
  token_count: number
  process_begin_at: string
  process_duation: number
  progress: number
  progress_msg: string
  source_type: string
  status: string
  create_time: number
  create_date: string
  update_time: number
  update_date: string
  createUserId: number
  createTime: string
  updateUserId: number
  updateTime: string
  localType: string
  folderId: number

  datasetId: string
  datasetOutId: string
  fileName: string
  fileOutId: string
  fileSize: number
  pullProgressStatus: number
  pullVersion: string
}

// 定义文件夹类型
export interface FolderItem {
  id: number
  name: string
  parentId: number
  datasetId: number
  createUserId: number
  createTime: string
  updateUserId: number
  updateTime: string
  children: FolderItem[]
  files: FileItem[]
}
