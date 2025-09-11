import axios from '@oa/utils/request'

import {
  AnswerDTOData,
  DictTypeEnum,
  ExamQuestionBankList,
  ExamTaskPushDTO,
  ExamUserList,
  List,
  QueryExamUserDTO,
  SaveExamQuestionBankDTO,
  SaveExamQuestionDTO,
  SaveLevelDictDTO,
  TestList,
  TestPaperDetail,
  TestPaperListBankData,
  UploadExcelResponse,
} from './types'

//  ------------------------------- 字典 -------------------------------
// 新增 | 更新
export const saveLevelDictApi = (data: SaveLevelDictDTO) => {
  return axios.postJson('/space-cloud-office-platform/levelDict/save', data)
}

// 获取列表
export const getLevelDictListApi = (dictType: DictTypeEnum) => {
  return axios.postJson<List[]>('/space-cloud-office-platform/levelDict/list', {
    dictType,
  })
}

/**
 * 交互字典位置
 */
export const swapLevelDictApi = (data: { swapId: number; topId: number }) => {
  return axios.postJson<ExamQuestionBankList>(
    `/space-cloud-office-platform/levelDict/sortSwap`,
    data
  )
}

// 删除
export const deleteLevelDictApi = (id: number) => {
  return axios.postJson(
    `/space-cloud-office-platform/levelDict/remove?id=${id}`,
    {}
  )
}

// 更新字典
export const updateLevelDictApi = (data: {
  id: number
  name: string
  description?: string
}) => {
  return axios.postJson('/space-cloud-office-platform/levelDict/update', data)
}

//  ------------------------------- 题库 -------------------------------
/**
 * 题库新增编辑
 */
export const saveExamQuestionBankApi = (data: SaveExamQuestionBankDTO) => {
  return axios.postJson(
    '/space-cloud-office-platform/examQuestionBank/save',
    data
  )
}

/**
 * 获取题库列表
 */
export const getExamQuestionBankListApi = (data: {
  categoryId?: number | string
  keywords?: string
}) => {
  let url = ''
  if (data.categoryId) {
    url += `&categoryId=${data.categoryId}`
  }
  url += `&keywords=${data.keywords || ''}`

  return axios.postJson(
    `/space-cloud-office-platform/examQuestionBank/listPage?current=1&size=100000${url}`,
    {}
  )
}

/**
 * 获取题库列表 - 使用Alova实例，优化缓存
 */
// export const getExamQuestionBankListApi2 = (data: {
//   categoryId?: number | string
//   keywords?: string
// }) => {
//   // 使用函数式方法动态创建method实例，确保缓存key的唯一性
//   const createMethod = () => {
//     const params = new URLSearchParams()
//     params.append('current', '1')
//     params.append('size', '100000')

//     if (data.categoryId) {
//       params.append('categoryId', String(data.categoryId))
//     }
//     params.append('keywords', data.keywords || '')

//     return axios.alova.Post(
//       `/space-cloud-office-platform/examQuestionBank/listPage?${params.toString()}`,
//       {},
//       {
//         cacheFor: {
//           // 设置缓存模式为内存模式
//           mode: 'memory',
//           // 缓存5分钟，减少缓存时间避免数据过期
//           expire: -1,
//         },
//         // 设置自定义缓存key，包含参数信息
//         name: `questionBankList_${data.categoryId || 'all'}_${data.keywords || 'noKeyword'}`,
//       }
//     )
//   }

//   return createMethod()
// }

// 删除
export const deleteExamQuestionBankApi = (id: number) => {
  return axios.postJson(
    `/space-cloud-office-platform/examQuestionBank/delete?id=${id}`,
    {}
  )
}

// 题库启用禁用
export const updateExamQuestionBankStatusApi = (data: {
  id: number | string
  status: number | string
}) => {
  return axios.postJson(
    '/space-cloud-office-platform/examQuestionBank/switchStatus',
    data
  )
}

// 获取题目列表
export const getExamQuestionListApi = (bankId: number | string) => {
  return axios.postJson<any[]>(
    `/space-cloud-office-platform/examQuestion/questionList?bankId=${bankId}`,
    {}
  )
}

// ------------------------------- 题目 -------------------------------

// 上传Excel 导入题目
export const uploadExcelApi = (file: any) => {
  const formData = new FormData()
  formData.append('file', file)
  return axios.postFile<UploadExcelResponse[]>(
    '/space-cloud-office-platform/examQuestion/importQuestion',
    formData
  )
}

// 新增题目
export const addQuestionApi = (data: SaveExamQuestionDTO) => {
  return axios.postJson('/space-cloud-office-platform/examQuestion/save', data)
}

// 删除题目
export const deleteQuestionApi = (data: any[]) => {
  return axios.postJson(
    `/space-cloud-office-platform/examQuestion/delete`,
    data
  )
}

// ------------------------------- 试卷 -------------------------------

// 获取题库选择列表
export const getTestPaperListApi = (data: string[] | number[]) => {
  return axios.postJson<TestPaperListBankData[]>(
    '/space-cloud-office-platform/examPaper/listBankData',
    data
  )
}

// 试卷新增编辑
export const saveTestPaperApi = (data: any) => {
  return axios.postJson('/space-cloud-office-platform/examPaper/save', data)
}

// 获取试卷列表
export const getTestListApi = (keywords?: string) => {
  let url = ''
  url += `current=1`
  url += `&size=100000`
  if (keywords) {
    url += `&keywords=${keywords}`
  }
  return axios.postJson<TestList>(
    `/space-cloud-office-platform/examPaper/listPage?${url}`,
    {}
  )
}

// 删除试卷
export const deleteTestPaperApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examPaper/delete?id=${id}`,
    {}
  )
}

// 试卷启用禁用
export const updateTestPaperStatusApi = (data: {
  id: number | string
  status: number | string
}) => {
  return axios.postJson(
    '/space-cloud-office-platform/examPaper/switchStatus',
    data
  )
}

// 获取考试分类列表
export const getExamClassifyListApi = () => {
  return axios.postJson('/space-cloud-office-platform/examClassify/list', {})
}

// ------------------------------- 发布考试任务 -------------------------------
// 发布试卷
export const examTaskPushApi = (data: ExamTaskPushDTO) => {
  return axios.postJson('/space-cloud-office-platform/examTask/save', data)
}
// 获取考试任务列表
export const getExamTaskListApi = (keywords: string) => {
  let url = ''
  url += `current=1`
  url += `&size=100000`
  if (keywords) {
    url += `&keywords=${keywords}`
  }
  return axios.postJson(
    `/space-cloud-office-platform/examTask/listPage?${url}`,
    {}
  )
}

// 考试状态切换
export const updateExamTaskStatusApi = (data: {
  id: number | string
  status: number | string
}) => {
  return axios.postJson(
    '/space-cloud-office-platform/examTask/switchStatus',
    data
  )
}

// 考试任务删除
export const deleteExamTaskApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examTask/delete?id=${id}`,
    {}
  )
}

// 发布考试
export const pushExamApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examTask/publish?id=${id}`,
    {}
  )
}

// ------------------------------- 我的考试任务 -------------------------------
// 获取考试任务列表
export const getExamTaskListShowApi = (keywords: string) => {
  let url = ''
  url += `current=1`
  url += `&size=100000`
  if (keywords) {
    url += `&keywords=${keywords}`
  }
  return axios.postJson(
    `/space-cloud-office-platform/examTask/listShowPage?${url}`,
    {}
  )
}

// 获取考试任务详情
export const getExamTaskDetailApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examTask/detailShow?id=${id}`,
    {}
  )
}

// 开始考试
type StartExamApiDTO = {
  id: number | string
  type: string
}
type StartExamApiResponse = {
  id: string
}
export const startExamApi = (data: StartExamApiDTO) => {
  return axios.postJson<StartExamApiResponse>(
    '/space-cloud-office-platform/examTask/startExam',
    data
  )
}

// 查看试卷-开始考试之后调用
export const showRecordPaper = (id: number | string) => {
  return axios.postJson<TestPaperDetail>(
    `/space-cloud-office-platform/examRecord/showRecordPaper?id=${id}`,
    {}
  )
}

// 查询我的这个任务的正在进行中的考试记录id
export const getExamRecordIdApi = (id: number | string) => {
  return axios.postJson<string>(
    `/space-cloud-office-platform/examRecord/getIngExamRecordId?examTaskId=${id}`,
    {}
  )
}

// 答题操作
export const answerApi = (data: AnswerDTOData) => {
  return axios.postJson('/space-cloud-office-platform/examAnswer/answer', data)
}

// 提交考试
export const submitExamApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examRecord/submitPaper?id=${id}`,
    {}
  )
}

// 获取考试详情
export const getExamDetailApi = (id: number | string) => {
  return axios.postJson(
    `/space-cloud-office-platform/examTask/detailShowAfterSubmit?recordId=${id}`,
    {}
  )
}

// 查看全部考试人员
export const getExamUserListApi = (queryExamUserDTO: QueryExamUserDTO) => {
  return axios.postJson<ExamUserList>(
    `/space-cloud-office-platform/examTask/listAllExamUser`,
    {
      ...queryExamUserDTO,
      current: 1,
      size: 100000,
    }
  )
}

// 给考试人员补发送消息
export const sendDDApi = (examTaskId: string, userIdList: any[]) => {
  return axios.postJson(
    '/space-cloud-office-platform/examTask/reSendMsgToExamUser',
    {
      examTaskId,
      userIdList,
    }
  )
}

// 考试任务详情
export const examTaskDetail = (id: string) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/examTask/detail?id=${id}`,
    {}
  )
}

// 进行中任务编辑
export const updateIngExamTaskDetail = (data: any) => {
  return axios.postJson<any>(
    `/space-cloud-office-platform/examTask/updateIng`,
    data
  )
}

// 获取考试统计列表
export const getListShowPageApi = () => {
  return axios.postJson(
    `/space-cloud-office-platform/examReport/taskAnalysisReport`,
    {
      current: 1,
      size: 100000,
    }
  )
}

// 任务问题分析
export const questionAnalysisReportApi = (taskId: string) => {
  return axios.post(
    `/space-cloud-office-platform/examReport/questionAnalysisReport`,
    {
      taskId,
    }
  )
}

/**
 * 对某个考试按部门统计
 */
export const taskAnalysisReportByDeptApi = (data: any) => {
  return axios.postJson(
    `/space-cloud-office-platform/examReport/taskAnalysisReportByDept`,
    data
  )
}
