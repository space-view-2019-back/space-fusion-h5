import objectUtil from '@/utils/objectUtil'

/**
 * 将 Date 转化为指定格式的String
 *  月(M)、日(d)、小时(h)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，
 *  年(y)可以用 1-4 个占位符，毫秒(S)只能用 1 个占位符(是 1-3 位的数字)
 * 例子：
 *  (new Date()).Format("yyyy-MM-dd HH:mm:ss.S") ==> 2006-07-02 08:09:04.423
 *  (new Date()).Format("yyyy-M-d H:m:s.S")      ==> 2006-7-2 8:9:4.18
 */

/**
 * 将时间格式化成yyyy-MM-dd HH:mm:ss
 */
export const formatByDefault = (date: Date) => {
  return format(date, 'yyyy-MM-dd HH:mm:ss')
}

export function format(date: Date, format: string) {
  const o = {
    'M+': date.getMonth() + 1, // 月份
    'd+': date.getDate(), // 日
    'H+': date.getHours(), // 小时
    'm+': date.getMinutes(), // 分
    's+': date.getSeconds(), // 秒
    'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
    S: date.getMilliseconds(), // 毫秒
  }
  if (/(y+)/.test(format)) {
    format = format.replace(
      RegExp.$1,
      (date.getFullYear() + '').substr(4 - RegExp.$1.length)
    )
  }
  for (const k in o) {
    if (new RegExp('(' + k + ')').test(format)) {
      format = format.replace(
        RegExp.$1,
        // @ts-ignore
        RegExp.$1.length === 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
      )
    }
  }
  return format
}

/**
 * 加n天
 */
export const plusDay = (date: string | number | Date, dayToPlus: number) => {
  let cloneDate: any = new Date(objectUtil.deepClone(date))
  cloneDate = cloneDate.setDate(cloneDate.getDate() + dayToPlus)
  return new Date(cloneDate)
}

// addHours(时间对象, 追加的小时数) 方法
export const addHours = (dateTime: Date, hours: number) => {
  if (dateTime instanceof Date) {
    if (isNaN(hours)) {
      hours = 0
    }
    const laterTimestamp = dateTime.setHours(
      dateTime.getHours() + parseInt(`${hours}`)
    )
    return new Date(laterTimestamp)
  } else {
    return null
  }
}

/**
 * 获取两时间的差值
 * @param date1 时间1，支持 Date 类型或可解析为 Date 的字符串
 * @param date2 时间2，支持 Date 类型或可解析为 Date 的字符串
 * @param type 差值类型
 *             'millis' - 毫秒值
 *             'seconds'- 秒值
 *             'minutes'- 分钟
 *             'hours'  - 小时
 *             'days'   - 天
 * @param isDecimal 是否返回小数，默认 false
 * @returns 差值，整数或小数，取决于 isDecimal
 */
export const duration = (
  date1: Date | string,
  date2: Date | string,
  type: 'millis' | 'seconds' | 'minutes' | 'hours' | 'days' = 'seconds',
  isDecimal: boolean = false
): number => {
  const d1 = new Date(date1)
  const d2 = new Date(date2)

  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) {
    throw new Error('Invalid date provided!')
  }

  const durationMap: Record<string, number> = {
    millis: 1,
    seconds: 1000,
    minutes: 60 * 1000,
    hours: 60 * 60 * 1000,
    days: 24 * 60 * 60 * 1000,
  }

  const typeTag = durationMap[type]
  if (!typeTag) {
    throw new Error('Invalid difference type provided!')
  }

  const difference = d2.getTime() - d1.getTime()

  return isDecimal ? difference / typeTag : Math.floor(difference / typeTag)
}

/**
 * （仅比较两个日期的时间部分）开始日期时间是否早于结束日期时间
 * @param startTimeStr 开始时间，格式为：'2022-12-06 14:44:34'
 * @param endTimeStr  结束时间，格式为：'2022-12-46 04:44:34'
 * @return true-早于，false-晚于
 */
export const compareTimeOnly = (startTimeStr: string, endTimeStr: string) => {
  const fixedDate = startTimeStr.split(' ')[0]
  const startTime = new Date([fixedDate, startTimeStr.split(' ')[1]].join(' '))
  const endTime = new Date([fixedDate, endTimeStr.split(' ')[1]].join(' '))
  return startTime < endTime
}

/**
 * 获取某天开始时间
 */
export const getStartOfDay = (dateStr: string | Date) => {
  return new Date(new Date(new Date(dateStr).toLocaleDateString()).getTime())
}

/**
 * Element UI 时间选择器快捷选项（日期范围）
 */
export const datePickerShortcuts = [
  {
    text: '近3小时',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 3)
      return [start, end]
    },
  },
  {
    text: '近6小时',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 6)
      return [start, end]
    },
  },
  {
    text: '近12小时',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 12)
      return [start, end]
    },
  },
  {
    text: '1天前',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24)
      return [start, end]
    },
  },
  {
    text: '2天前',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 2)
      return [start, end]
    },
  },
  {
    text: '一周前',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    },
  },
  {
    text: '一个月前',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    },
  },
]