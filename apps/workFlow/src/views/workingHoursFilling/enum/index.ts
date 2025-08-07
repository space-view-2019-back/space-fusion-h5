/**
 * 填写状态
    WAIT(0, "待填写"),
    NORMAL(1, "正常"),
    CANDIDATE(2, "补填"),
    MISSING(3, "缺失"),
    ;
 */
export const WorkInputType = {
  0: 'WAIT',
  1: 'NORMAL',
  2: 'CANDIDATE',
  3: 'MISSING',
}

// 0表示工作日、为1节假日、为2双休日、3为调休日（上班）
export const dayCode = {
  0: '日',
  1: '休',
  2: '',
  3: '班',
}

export const week = {
  0: '周日',
  1: '周一',
  2: '周二',
  3: '周三',
  4: '周四',
  5: '周五',
  6: '周六',
}
