/**
 * 获取秒数
 * @param startTime
 * @param endTime
 * @returns
 */
export const getDuration = (startTime: string, endTime: string) => {
  if (!startTime || !endTime) {
    return '00 : 00 : 00'
  }

  const startTimeDate = new Date(startTime)
  const endTimeDate = new Date(endTime)
  const duration = endTimeDate.getTime() - startTimeDate.getTime()
  // 补0
  const hours = Math.floor(duration / 3600000)
    .toString()
    .padStart(2, '0')
  const minutes = Math.floor((duration % 3600000) / 60000)
    .toString()
    .padStart(2, '0')
  const seconds = Math.floor((duration % 60000) / 1000)
    .toString()
    .padStart(2, '0')

  return `${hours} : ${minutes} : ${seconds}`
}

// 格式化秒数为时分秒
export const formatSeconds = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  let parts: string[] = []

  if (hours > 0) {
    parts.push(`${hours}时`)
  }

  if (minutes > 0) {
    parts.push(`${minutes}分`)
  }

  if (seconds > 0) {
    parts.push(`${seconds}秒`)
  }

  if (!minutes && !seconds && hours > 0) {
    // 时换成小时
    parts = [`${hours}小时`]
  } else if (!hours && !seconds && minutes > 0) {
    // 分换成分钟
    parts = [`${minutes}分钟`]
  } else if (!hours && !minutes && seconds > 0) {
    // 秒换成秒
    parts = [`${seconds}秒`]
  }

  // 如果所有值都为0，返回"0秒"
  return parts.length > 0 ? parts.join('') : '0秒'
}
