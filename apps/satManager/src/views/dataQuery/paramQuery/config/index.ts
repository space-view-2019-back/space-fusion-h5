export const telemetryTypes = [
  { label: '实时(随路+测控)', code: '1' },
  { label: '延时(随路+测控)', code: '2' },
  { label: '实时(CAN)', code: '3' },
  { label: '数传(除CAN)', code: '7' },
  { label: '实时_QV', code: '9' },
  { label: '延时_QV', code: '10' },
]

export const queryTypeList = [
  { name: '指令日志', key: '0' },
  { name: '星上毫秒值', key: '1' },
  { name: '星时错误数据', key: '2' },
]

export const authRangeList = [
  { label: '私人可见', value: '0' },
  { label: '公开可见', value: '1' },
  { label: '项目组', value: '2' },
]
