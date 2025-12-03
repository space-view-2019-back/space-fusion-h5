export const HandleStatusEnum = {
  WAITING: { value: 0, label: '未处理', color: '#e6a23c' },
  HANDLING: { value: 1, label: '处理中', color: '#409eff' },
  HANDLE_SUCCESS: { value: 2, label: '处理成功', color: '#67c23a' },
  HANDLE_FAIL: { value: 3, label: '处理失败', color: '#f56c6c' },
}

export const TaskTypeEnum = {
  TELEMETRY_PLAN: { value: 1, label: '测控任务' },
  DATA_TRANSMISSION_TASK: { value: 2, label: '数传任务' },
  IMAGING_TASK: { value: 3, label: '成像任务' },
}

export const FilePathEnum = {
  FTP: { value: 1, label: 'FTP/SFTP' },
  OBS: { value: 2, label: 'OBS' },
  LOCAL_ABSOLUTE: { value: 3, label: '本地绝对路径' },
  LOCAL_RELATIVE: { value: 4, label: '本地相对路径' },
}

export const getHandleStatusLabel = (value: number) => {
  const found = Object.values(HandleStatusEnum).find(
    (item) => item.value === value
  )
  return found ? found.label : ''
}

export const getHandleStatusColor = (value: number) => {
  const found = Object.values(HandleStatusEnum).find(
    (item) => item.value === value
  )
  return found ? found.color : ''
}

export const getTaskTypeLabel = (value: number) => {
  const found = Object.values(TaskTypeEnum).find((item) => item.value === value)
  return found ? found.label : ''
}

export const getFilePathLabel = (value: number) => {
  const found = Object.values(FilePathEnum).find((item) => item.value === value)
  return found ? found.label : ''
}
