/** 常监视表格行（字段可按后端 / WebSocket 约定调整） */
export interface NormalMonitorTableRow {
  /** 卫星名称 */
  starName: string
  /** 监视项 */
  monitorItem: string
  /** 监视结果 */
  monitorResult: string
}

/** 帧中断报警表格行（字段可按后端 / WebSocket 约定调整） */
export interface FrameInterruptAlarmTableRow {
  /** 所属型号 */
  satelliteModel: string
  /** 所属卫星 */
  starName: string
  /** 帧计数报警内容 */
  frameAlarmContent: string
}
