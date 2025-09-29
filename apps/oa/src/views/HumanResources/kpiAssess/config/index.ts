export const scoreConfig = [
  {
    id: 10001,
    name: '考核等级分布',
    role: 'Develop',
    sex: 'A',
    age: 28,
    address: 'test abc',
  },
  {
    id: 10002,
    name: '考核等级分布',
    role: 'Test',
    sex: 'B',
    age: 22,
    address: 'Guangzhou',
  },
  {
    id: 10003,
    name: '考核等级分布',
    role: 'PM',
    sex: 'C',
    age: 32,
    address: 'Shanghai',
  },
  {
    id: 10004,
    name: '考核等级分布',
    role: 'Designer',
    sex: 'D',
    age: 24,
    address: 'Shanghai',
  },
]

export const scoreMergeCells = [{ row: 0, col: 0, rowspan: 4, colspan: 0 }]

export const KpiStatus = {
  初始化: '0', // 初始化
  草稿: '1', // 草稿
  已评估: '2', // 已评估
  撤回: '3', // 撤回
  归档: '5', // 归档
  待复核: '6', // 待复核
  待被评人确认: '7', // 待被评人确认
  被评人有异议: '8', // 被评人有异议
}
