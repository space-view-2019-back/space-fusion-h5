/** 工作台待审批模拟数据（前端自持，暂无后端接口） */
export interface ApprovalItem {
  id: string
  title: string
  type: string
  applicant: string
  time: string
  urgent?: boolean
}

export const approvals: ApprovalItem[] = [
  {
    id: 'A1',
    title: '智慧园区综合管控平台 — 正式立项',
    type: '正式立项',
    applicant: '李明',
    time: '2026-11-11 16:20',
    urgent: true,
  },
  {
    id: 'A2',
    title: '海洋观测数据服务平台 — 暂停恢复',
    type: '暂停恢复',
    applicant: '郑薇',
    time: '2026-11-11 10:05',
  },
  {
    id: 'A3',
    title: '工业视觉质检产线 — 结项关闭',
    type: '结项关闭',
    applicant: '赵强',
    time: '2026-11-10 14:40',
  },
]
