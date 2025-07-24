/**
 * SaveExamQuestionBankDTO
 */
export interface SaveExamQuestionBankDTO {
  /**
   * 题库分类id
   */
  categoryId: number | string
  /**
   * 难易程度
   */
  difficultyLevel: string
  /**
   * 主键id
   */
  id?: number | string
  /**
   * 题库名称
   */
  name: string
}

/**
 * 难易程度
 */
export enum DifficultyLevel {
  CommonlyEasy = '1', // 一般
  CommonlyHard = '2', // 较难
  Hard = '3', // 困难
  Simple = '0', // 简单
}

export enum DictTypeEnum {
  QUESTION_BANK = 0, // 题库
  EXAM = 1, // 考试
  PERFORMANCE = 2, // 绩效
  COURSE_TYPE = 3, // 课程
  TRAINING_TYPE = 4, // 培训
}

/**
 * 保存字典
 */
export interface SaveLevelDictDTO {
  /**
   * 字典类型
   */
  dictType: DictTypeEnum
  /**
   * ID（传值为修改）
   */
  id?: number
  /**
   * 名称(2-20)
   */
  name: string
  /**
   * 父节点
   */
  parentId?: number
  /**
   * 描述
   */
  description?: string
}

export interface Children {
  id: number
  name: string
  sort: number
  level: number
  path: string
  children: any[]
}

export interface List {
  id: number
  name: string
  sort: number
  level: number
  path: string
  children: Children[]
}

export interface ExamQuestionBankListRecord {
  id: string
  name: string
  categoryId: string
  createUserId: string
  createTime: string
  updateUserId: string
  updateTime: string
  difficultyLevel: number
  status: number
  deleteFlag: boolean
  paperNum: string
  questionNum: string
}

export interface ExamQuestionBankList {
  records: ExamQuestionBankListRecord[]
  total: number
  size: number
  current: number
  whetherMyCreate: boolean
  currentUserId: string
  pages: number
}

export interface UploadExcelResponse {
  type: number
  title: string
  options: string
  answer: string
  analysis: string
}

/**
 * <p>
 * 添加考试题库
 * </p>
 *
 * SaveExamQuestionDTO
 */
export interface SaveExamQuestionDTO {
  /**
   * 答案解析
   */
  analysis?: string
  /**
   * 答案
   */
  answerDTO?: SaveExamQuestionAnswerDTO
  /**
   * 关联题库
   */
  bankId: number
  /**
   * 主键id
   */
  id?: number
  /**
   * 选项
   */
  optionList?: SaveExamQuestionOptionDTO[]
  /**
   * 问题标题
   */
  title: string
  /**
   * 问题类型 1-单选 2-多选 3-判断 4-填空
   */
  type: Type
  [property: string]: any
}

/**
 * 答案
 *
 * SaveExamQuestionAnswerDTO
 */
export interface SaveExamQuestionAnswerDTO {
  /**
   * 简答题答案
   */
  essayAnswer?: ExamAnswerEssayDTO
  /**
   * 填空题答案
   */
  fillBlankAnswer?: ExamAnswerFillBlankDTO
  /**
   * 判断题答案
   */
  judgmentAnswer?: ExamAnswerJudgmentDTO
  /**
   * 多选题答案
   */
  multipleChoiceAnswer?: ExamAnswerMultipleChoiceDTO
  /**
   * 单选题答案
   */
  singleChoiceAnswer?: ExamAnswerSingleChoiceDTO
  [property: string]: any
}

/**
 * 简答题答案
 *
 * ExamAnswerEssayDTO
 */
export interface ExamAnswerEssayDTO {
  answer?: string
  [property: string]: any
}

/**
 * 填空题答案
 *
 * ExamAnswerFillBlankDTO
 */
export interface ExamAnswerFillBlankDTO {
  answer?: string[]
  [property: string]: any
}

/**
 * 判断题答案
 *
 * ExamAnswerJudgmentDTO
 */
export interface ExamAnswerJudgmentDTO {
  answer?: boolean
  [property: string]: any
}

/**
 * 多选题答案
 *
 * ExamAnswerMultipleChoiceDTO
 */
export interface ExamAnswerMultipleChoiceDTO {
  answer?: string[]
  [property: string]: any
}

/**
 * 单选题答案
 *
 * ExamAnswerSingleChoiceDTO
 */
export interface ExamAnswerSingleChoiceDTO {
  answer?: string
  [property: string]: any
}

/**
 * <p>
 * 添加考试题库
 * </p>
 *
 * SaveExamQuestionOptionDTO
 */
export interface SaveExamQuestionOptionDTO {
  key?: string
  value?: string
  [property: string]: any
}

/**
 * 问题类型 1-单选 2-多选 3-判断 4-填空
 */
export enum Type {
  Essay = 'ESSAY',
  FillBlank = 'FILL_BLANK',
  Judgment = 'JUDGMENT',
  MultipleChoice = 'MULTIPLE_CHOICE',
  SingleChoice = 'SINGLE_CHOICE',
}

export interface DetailVoList {
  questionType: number
  num: string
}

export interface TestPaperListBankData {
  id: string
  examBankName: string
  detailVoList: DetailVoList[]
}

export interface TestListRecord {
  id: string
  name: string
  totalScore: number
  createUserId: string
  createTime: string
  updateTime: string
  type: number
  multipleQuestionType: number
  passScore: number
  totalQuestion: string
  duration: string
  updateUserId: string
  deleteFlag: boolean
  passLine: number
  status: number
  examRecordNum: string
}

export interface TestList {
  records: TestListRecord[]
  total: number
  size: number
  current: number
  whetherMyCreate: boolean
  currentUserId: string
  pages: number
}

export interface ExamTaskPushDTO {
  id?: number
  title: string
  paperId: number
  startTime: string
  endTime: string
  joinUserIdList: number[]
  beforeNotifyMinute?: number
  needRepeatExam: boolean
  repeatExamScopeType?: string
  maxRepeatExamCount?: number
  type: string
  categoryId: number
}

export interface SingleChoiceAnswer {
  answer: string
}

export interface MultipleChoiceAnswer {
  answer: string[]
}

export interface JudgmentAnswer {
  answer: string
}

export interface FillBlankAnswer {
  answer: string[]
}

export interface EssayAnswer {
  answer: string
}

export interface AnswerDTO {
  singleChoiceAnswer?: SingleChoiceAnswer
  multipleChoiceAnswer?: MultipleChoiceAnswer
  judgmentAnswer?: JudgmentAnswer
  fillBlankAnswer?: FillBlankAnswer
  essayAnswer?: EssayAnswer
}

export interface AnswerDTOData {
  id: number
  type: string
  answerDTO: AnswerDTO
}

export interface QuestionList {
  id: string
  recordId: string
  originQuestionId: string
  paperQuestionId: string
  userAnswer: string
  score: number
  title: string
  type: number
  options: string
}

export interface TestPaperDetail {
  id: string
  name: string
  totalScore: number
  type: number
  multipleQuestionType: number
  passScore: number
  totalQuestion: string
  duration: string
  updateUserId: string
  deleteFlag: boolean
  passLine: number
  status: number
  questionList: QuestionList[]
  examRecordId: string
}

export interface AnswerRecordVoList {
  id: string
  recordId: string
  originQuestionId: string
  paperQuestionId: string
  userAnswer: string
  isCorrect: boolean
  score: number
  correctAnswer: string
  title: string
  analysis: string
  type: number
  options: string
  userScore: number
}

export interface RecordVoList {
  id: string
  examTaskId: string
  paperId: string
  userId: string
  startTime: string
  submitTime: string
  duration: number
  score: number
  correctCount: number
  wrongCount: number
  status: number
  totalQuestion: string
  maxSubmitTime: string
  type: number
  whetherPass: boolean
  totalScore: number
  passScore: number
  answerRecordVoList: AnswerRecordVoList[]
}

export interface TaskVo {
  id: string
  title: string
  paperId: string
  duration: string
  startTime: string
  endTime: string
  createUserId: string
  createTime: string
  updateTime: string
  status: number
  updateUserId: string
  joinUserIds: string
  beforeNotifyMinute: string
  deleteFlag: boolean
  needRepeatExam: boolean
  repeatExamScopeType: number
  maxRepeatExamCount: string
  type: number
  categoryId: string
}

export interface AnswerStat {
  recordVoList: RecordVoList[]
  taskVo: TaskVo
}

export interface ExamUserListRecord {
  id: string
  examTaskId: string
  userId: string
  nickname: string
  deptId: string
  taskTitle: string
  score: number
  passScore: number
  duration: number
  whetherPass: boolean
}

export interface ExamUserList {
  records: ExamUserListRecord[]
  total: number
  size: number
  current: number
  examTaskId: string
  pages: number
}

export enum QueryTypeEnum {
  ALL = 0, // 所有考试人员，默认
  VISIBLE_SCOPE = 1, // 可见范围
  PARTICIPATE = 2, // 参加考试
  PASS = 3, // 合格
  FAIL = 4, // 不合格
  UNFINISHED = 5, // 未完成
}

export interface QueryExamUserDTO {
  countId?: string
  current?: number
  /**
   * 部门id，按部门统计时候必传
   */
  deptId?: string
  /**
   * 考试任务id
   */
  examTaskId?: string
  /**
   * 关键字
   */
  keywords?: string
  maxLimit?: number
  optimizeCountSql?: boolean
  optimizeJoinOfCountSql?: boolean
  orders?: OrderItem[]
  /**
   * 查询类型
   */
  queryType?: QueryTypeEnum
  records?: { [key: string]: any }[]
  searchCount?: boolean
  size?: number
  total?: number
  /**
   * 用户idList 前端不传
   */
  userIdList?: string[]
  [property: string]: any
}

export interface OrderItem {
  /**
   * 是否正序排列，默认 true
   */
  asc?: boolean
  /**
   * 需要进行排序的字段
   */
  column?: string
  [property: string]: any
}
