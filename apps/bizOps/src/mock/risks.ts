export interface RiskItem {
  id: string
  projectName: string
  reason: string
  level: 'warn' | 'danger'
  metric: string
  raisedDate: string
}

export const riskLevelLabels: Record<RiskItem['level'], string> = {
  danger: '高',
  warn: '中',
}

export const risks: RiskItem[] = [
  {
    id: 'R1',
    projectName: '新能源场站运维数字化',
    reason: '预算执行率 95.8%，已超 90% 阈值',
    level: 'danger',
    metric: '95.8%',
    raisedDate: '2026-11-04',
  },
  {
    id: 'R2',
    projectName: '智慧园区综合管控平台',
    reason: '预算执行率 86.3%，达 80% 预警',
    level: 'warn',
    metric: '86.3%',
    raisedDate: '2026-10-21',
  },
  {
    id: 'R3',
    projectName: '海洋观测数据服务平台',
    reason: '收款节点逾期 2 个，未到齐 240 万',
    level: 'danger',
    metric: '逾期×2',
    raisedDate: '2026-09-15',
  },
  {
    id: 'R4',
    projectName: '电力巡检机器人集成',
    reason: '项目已暂停超过 60 天',
    level: 'warn',
    metric: '暂停',
    raisedDate: '2026-08-19',
  },
  {
    id: 'R5',
    projectName: '某市应急指挥可视化',
    reason: '正式项目尚未编制预算',
    level: 'warn',
    metric: '未建预算',
    raisedDate: '2026-07-08',
  },
  {
    id: 'R6',
    projectName: '低空经济监测方案开拓',
    reason: '周进展逾期未上报',
    level: 'warn',
    metric: '周进展',
    raisedDate: '2026-11-09',
  },
  {
    id: 'R7',
    projectName: '工业视觉质检产线',
    reason: '预算执行率 81.2%，达 80% 预警',
    level: 'warn',
    metric: '81.2%',
    raisedDate: '2026-10-16',
  },
  {
    id: 'R8',
    projectName: '某市应急指挥可视化',
    reason: '收款节点逾期 1 个，未到齐 120 万',
    level: 'warn',
    metric: '逾期×1',
    raisedDate: '2025-12-10',
  },
  {
    id: 'R9',
    projectName: '海洋观测数据服务平台',
    reason: '预算执行率 92.4%，已超 90% 阈值',
    level: 'danger',
    metric: '92.4%',
    raisedDate: '2025-10-08',
  },
  {
    id: 'R10',
    projectName: '工业互联网边缘网关',
    reason: '应收款逾期 45 天',
    level: 'danger',
    metric: '逾期×1',
    raisedDate: '2025-08-22',
  },
  {
    id: 'R11',
    projectName: '轨道交通信号仿真系统',
    reason: '验收延期超过 30 天',
    level: 'warn',
    metric: '验收',
    raisedDate: '2025-06-14',
  },
]
