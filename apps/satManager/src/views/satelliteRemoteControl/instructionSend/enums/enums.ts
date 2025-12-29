/**
 * 指令发送相关枚举
 */

export const judgeStatus = {
  JUDGING: { label: '判断中', value: 0 },
  SUCCESS: { label: '判断成功', value: 1 },
  FAIL: { label: '判断失败', value: 2 },
}

export const queueStatus = {
  INTERRUPTED: { label: '圈次中止', value: 0 },
  STOPPED: { label: '圈次暂停', value: 1 },
  STARTED: { label: '已开始', value: 2 },
  NOT_START: { label: '未开始', value: 3 },
}

export const sendStatus = {
  HANDLE_WAITING: { label: '等待处理中', value: 0 },
  PREJUDGE_GOING: { label: '前判进行中', value: 12 },
  PREJUDGE_SUCCESS: { label: '前判成功', value: 13 },
  PREJUDGE_WRONG: { label: '前判失败', value: 14 },
  SEND_WAITING: { label: '发送等待中', value: 21 },
  SEND_SUCCESS: { label: '发送成功', value: 23 },
  SEND_ERROR: { label: '发送失败', value: 24 },
  AFTERJUDGE_WAITING: { label: '后判等待中', value: 31 },
  AFTERJUDGE_GOING: { label: '后判进行中', value: 32 },
  AFTERJUDGE_ERROR: { label: '后判失败', value: 34 },
  HANDLE_SUCCESS: { label: '判读成功', value: 41 },
  STOP_SEND: { label: '停止发送', value: 51 },
  REMOVE: { label: '逻辑移除', value: 52 },
  SKIP_SEND: { label: '跳过发送', value: 53 },
}

export const instructionSendType = {
  AUTO_SEND: { label: '自动发送', value: 1 },
  MANUAL_SEND: { label: '手动发送', value: 4 },
}

export const instructionType = {
  DIRECT_INSTRUCTION: { label: '直接指令', value: 1 },
  INDIRECT_INSTRUCTION: { label: '间接指令', value: 2 },
  PROGRAM_CONTROL_INSTRUCTION_BLOCK: { label: '程控指令块', value: 3 },
  PROGRAM_CONTROL_DATA_BLOCK: { label: '程控数据块', value: 4 },
}

export default {
  judgeStatus,
  queueStatus,
  sendStatus,
  instructionSendType,
  instructionType,
}

