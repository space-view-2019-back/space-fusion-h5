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
