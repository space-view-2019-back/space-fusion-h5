export enum QuestionType {
  SINGLE_CHOICE = 1, // 单选
  MULTIPLE_CHOICE = 2, // 多选
  JUDGMENT = 3, // 判断
  FILL_BLANK = 4, // 填空
  ESSAY = 5, // 简答
}

// 试卷类型
export enum TestPaperType {
  FIXED = 1, // 固定
  RANDOM = 2, // 随机
}

// 考试类型
export enum ExamType {
  ONLINE = 1, // 线上
  OFFLINE = 2, // 线下
  PRACTICE = 3, // 练习
}
