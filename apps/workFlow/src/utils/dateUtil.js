import { cloneDeep } from 'lodash-es'

export default {
  /**
   * 格式化时间戳
   */
  formatTimeStamp(stamp) {
    let date = new Date(parseInt(stamp))
    let fullYear = date.getFullYear()
    let month = (date.getMonth() + 1).toString().padStart(2, '0')
    let day = date.getDate().toString().padStart(2, '0')
    let hours = date.getHours().toString().padStart(2, '0')
    let minutes = date.getMinutes().toString().padStart(2, '0')
    let seconds = date.getSeconds().toString().padStart(2, '0')
    return `${fullYear}-${month}-${day} ${hours}:${minutes}:${seconds}`
  },
  /**
   * 将 Date 转化为指定格式的String
   *  月(M)、日(d)、小时(h)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，
   *  年(y)可以用 1-4 个占位符，毫秒(S)只能用 1 个占位符(是 1-3 位的数字)
   * 例子：
   *  (new Date()).Format("yyyy-MM-dd HH:mm:ss.S") ==> 2006-07-02 08:09:04.423
   *  (new Date()).Format("yyyy-M-d H:m:s.S")      ==> 2006-7-2 8:9:4.18
   */
  format(date, format) {
    let o = {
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
    for (let k in o) {
      if (new RegExp('(' + k + ')').test(format)) {
        format = format.replace(
          RegExp.$1,
          RegExp.$1.length === 1
            ? o[k]
            : ('00' + o[k]).substr(('' + o[k]).length)
        )
      }
    }
    return format
  },
  /**
   * 将时间格式化成yyyy-MM-dd HH:mm:ss
   */
  formatByDefault(date) {
    return this.format(date, 'yyyy-MM-dd HH:mm:ss')
  },
  /**
   * 判断两个时间是否有交集
   */
  isDateIntersection(s1, s2, n1, n2) {
    if (
      !(s1 instanceof Date) ||
      !(s2 instanceof Date) ||
      !(n1 instanceof Date) ||
      !(n2 instanceof Date)
    ) {
      return
    }

    if (s1 >= n1 && s1 <= n2) {
      return true
    }

    if (s2 >= n1 && s2 <= n2) {
      return true
    }

    return s1 <= n1 && s2 >= n2
  },
  /**
   * 获取当前时间
   */
  getCurrentTime() {
    return this.format(new Date(), 'yyyy-MM-dd HH:mm:ss')
  },
  /**
   * 获取某天开始时间
   */
  getStartOfDay(dateStr) {
    return new Date(new Date(new Date(dateStr).toLocaleDateString()).getTime())
  },
  /**
   * 获取某天开始时间
   */
  getEndOfDay(dateStr) {
    return new Date(
      new Date(new Date(dateStr).toLocaleDateString()).getTime() +
        24 * 60 * 60 * 1000 -
        1
    )
  },
  /**
   * 加n天
   */
  plusDay(date, dayToPlus) {
    let cloneDate = new Date(cloneDeep(date))
    cloneDate = cloneDate.setDate(cloneDate.getDate() + dayToPlus)
    return new Date(cloneDate)
  },
  /**
   * 减n天
   */
  minusDay(date, dayToMinus) {
    return this.plusDay(date, dayToMinus * -1)
  },
  /**
   * 加n秒
   * @param date 初始日期，可为字符串或Date对象
   * @param secToPlus 需要加的秒数
   * @param outputType string/object，输出类型可为字符串或Date对象
   */
  plusSecond(date, secToPlus, outputType = 'object') {
    if (!['string', 'object'].includes(outputType)) {
      throw new Error(`不存在的输出类型${outputType}`)
    }

    if (typeof date === 'string') {
      date = new Date(date)
    }
    let resultDate = new Date(date.getTime() + secToPlus * 1000)
    if (outputType === 'object') {
      return resultDate
    } else if (outputType === 'string') {
      return this.formatByDefault(resultDate)
    }
  },
  /**
   * 获取两时间的差值
   * @param date1 时间1
   * @param date2 时间2
   * @param type 差值类型
   *             millis - 毫秒值
   *             seconds- 秒值
   *             minutes- 分钟
   *             hours  - 小时
   *             days   - 天
   */
  duration(date1, date2, type = 'seconds') {
    date1 = new Date(date1)
    date2 = new Date(date2)
    let durationMap = {
      millis: 1,
      seconds: 1000,
      minutes: 60 * 1000,
      hours: 60 * 60 * 1000,
      days: 24 * 60 * 60 * 1000,
    }
    let typeTag = durationMap[type]
    if (!typeTag) {
      throw new Error('传入差值类型错误！')
    }
    return Math.floor((date2.getTime() - date1.getTime()) / typeTag)
  },
  /**
   * 获取星期几
   */
  getDayOfWeek() {
    const weekArray = ['日', '一', '二', '三', '四', '五', '六']
    const day = new Date().getDay()
    const str = '星期' + weekArray[day]
    return str
  },
  /**
   * 求时间数组中最小值，isLargest时求最大值
   * @param { Array<string> } timeArr
   * @param { boolean } latestTime 是否是最晚时间
   */
  getEarliestTime(timeArr, latestTime = false) {
    if (!Array.isArray(timeArr) || timeArr.length === 0) return null
    // 将字符串转换为Date对象，并找到最早的时间
    const earliestTime = timeArr.reduce((earliest, current) => {
      const currentTime = new Date(current)
      if (latestTime) {
        return earliest > currentTime ? earliest : currentTime
      } else {
        return earliest < currentTime ? earliest : currentTime
      }
    }, new Date(timeStrings[0])) // 初始化比较值为数组的第一个元素

    // 将Date对象转换回所需的格式
    const earliestTimeString = earliestTime
      .toISOString()
      .replace('T', ' ')
      .substring(0, 19)

    return earliestTimeString
  },
}
