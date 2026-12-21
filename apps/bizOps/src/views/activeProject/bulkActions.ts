/** 顶部批量操作，作用于表格中勾选的项目 */
export const BULK_ACTIONS = ['产品选用', '全周期预算', '启动审批'] as const

export type BulkAction = (typeof BULK_ACTIONS)[number]
