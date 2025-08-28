import { downloadRegDatasetFile } from '@oa/api/reg-dataset'

export function getRelativeDay(inputTime: any) {
  // 处理不同格式的输入时间
  let inputDate

  if (typeof inputTime === 'string') {
    // 如果是时间戳字符串
    if (/^\d+$/.test(inputTime)) {
      inputDate = new Date(parseInt(inputTime))
    } else {
      // 如果是日期字符串
      inputDate = new Date(inputTime)
    }
  } else if (typeof inputTime === 'number') {
    // 如果是时间戳数字
    inputDate = new Date(inputTime)
  } else {
    inputDate = inputTime
  }

  // 获取当前时间
  const now = new Date()

  // 将时间设置为当天的0点，只比较日期不比较具体时间
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const inputDay = new Date(
    inputDate.getFullYear(),
    inputDate.getMonth(),
    inputDate.getDate()
  )

  // 计算天数差异（毫秒差异转换为天数）
  const diffTime = today.getTime() - inputDay.getTime()
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  // 根据天数差异返回相应描述
  if (diffDays === 0) {
    return '今天'
  } else if (diffDays === 1) {
    return '昨天'
  } else if (diffDays === 2) {
    return '前天'
  } else if (diffDays > 2 && diffDays <= 7) {
    return `${diffDays}天前`
  } else if (diffDays < 0) {
    // 未来的日期
    const futureDays = Math.abs(diffDays)
    if (futureDays === 1) {
      return '明天'
    } else if (futureDays === 2) {
      return '后天'
    } else {
      return `${futureDays}天后`
    }
  } else {
    // 超过7天的用具体日期
    return inputDate.toLocaleDateString('zh-CN')
  }
}

export const getImageUrl = async (imgId: string) => {
  const res: any = await downloadRegDatasetFile({
    fileOutId: imgId,
  })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  return url
}

export const getIcon = (str: string) => {
  if (!str) return ''
  if (str.includes('.pdf')) {
    return 'pdf'
  }

  if (str.includes('.docx')) {
    return 'docx'
  }

  if (str.includes('.xlsx')) {
    return 'excel'
  }

  return ''
}
