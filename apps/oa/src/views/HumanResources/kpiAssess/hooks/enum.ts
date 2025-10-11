export const scoringMethodEnum = [
  {
    label: 'Sum(指标分数)',
    value: '0',
  },
  {
    label: 'Sum(指标分数 * 指标权重)',
    value: '1',
  },
  {
    label: 'Sum(指标分数 * 指标所在分类权重)',
    value: '2',
  },
  {
    label: 'Sum(指标分数 * 指标权重 * 指标所在分类权重)',
    value: '3',
  },
]

// 评估流程
export const assessmentProcessEnum = [
  {
    label: '自评',
    value: '0',
    disabled: true,
  },
  {
    label: '上级评价（行政）',
    value: '1',
  },
  {
    label: '上级评价（业务）',
    value: '2',
  },
  {
    label: ' 指定负责人',
    value: '3',
  },
]
