export const scoringMethodEnum = [
  {
    label: '0: Sum(指标分数)，默认方式，不显示权重设置',
    value: '0',
  },
  {
    label: 'Sum(指标分数 * 指标权重)，显示指标权重设置',
    value: '1',
  },
  {
    label: 'Sum(指标分数 * 指标所在分类权重)，显示分类权重设置',
    value: '2',
  },
  {
    label: 'Sum(指标分数 * 指标权重 * 指标所在分类权重)，显示分类权重设置',
    value: '3',
  },
]
