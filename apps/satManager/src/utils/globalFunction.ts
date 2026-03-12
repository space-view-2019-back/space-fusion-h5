import dayjs from 'dayjs'

/**
 * 生成 UUID v4 (使用 crypto.getRandomValues)
 * 这是最推荐的方法，因为它使用密码学安全的随机数生成器
 */
export const getUUID = (): string => {
  const randomValues = new Uint8Array(16)
  crypto.getRandomValues(randomValues)

  // 设置版本为 4 (0100)
  randomValues[6] = (randomValues[6] & 0x0f) | 0x40
  // 设置变体为 RFC4122 (10)
  randomValues[8] = (randomValues[8] & 0x3f) | 0x80

  let uuid = ''
  for (let i = 0; i < 16; i++) {
    uuid += randomValues[i].toString(16).padStart(2, '0')
    if (i === 3 || i === 5 || i === 7 || i === 9) {
      uuid += '-'
    }
  }

  return uuid
}

// 内容转化为文件下载
// 地址下载,fileName暂无作用
export const urlDownload = (url: string, fileName = '下载文件') => {
  // 创建隐藏的可下载链接
  const eleLink = document.createElement('a')
  eleLink.download = fileName
  eleLink.style.display = 'none'
  eleLink.href = url
  // 触发点击
  document.body.appendChild(eleLink)
  eleLink.click()
  // 然后移除
  document.body.removeChild(eleLink)
}

// 按时间循环函数
export const intervalFun = (fun: () => void, Time: number) => {
  const _time = new Date().getTime()
  let intervalTimer: number = 0
  return (function () {
    const deep = () => {
      fun()
      if (_time + Time < new Date().getTime()) {
        cancelAnimationFrame(intervalTimer)
        return
      }
      intervalTimer = requestAnimationFrame(deep)
    }
    deep()
  })()
}

function getRandomNum(min: number, max: number) {
  let result
  if (min <= max) {
    result = Math.floor(Math.random() * (max - min + 1) + min)
  } else {
    result = Math.floor(Math.random() * (min - max + 1) + max)
  }
  return result
}
// 随机生成暖色
export function randomWarmColor() {
  const r = getRandomNum(200, 230)
  const g = getRandomNum(0, 230)
  const b = getRandomNum(0, 200)
  return `rgb(${r},${g},${b})`
}

// 计算进度百分比
export const useProgressPercentage = (): any => {
  function isTimestamp(input: string | number) {
    const str = String(input)
    return /^\d{10}$/.test(str) // 只检查是否为10位纯数字
  }

  // 计算进度百分比
  const getProgressPercentage = (row: any, systemTime: string): number => {
    console.log(systemTime, 'systemTime')

    let plan = row
    if (row.mergeDetail) {
      plan = JSON.parse(row.mergeDetail)
      if (Array.isArray(plan)) {
        plan = plan[0]
      }
    }

    const {
      scheduledEndTime,
      actualEndTime,
      scheduledStartTime,
      actualStartTime,
    } = plan

    if (!actualStartTime) {
      return 0
    }

    if (actualEndTime) {
      return 100
    }

    let currentTime = new Date().toISOString()
    if (systemTime) {
      if (isTimestamp(systemTime)) {
        currentTime = dayjs(Number(systemTime) * 1000).format(
          'YYYY-MM-DD HH:mm:ss'
        )
      } else {
        currentTime = dayjs(systemTime)
          .add(8, 'hour')
          .format('YYYY-MM-DD HH:mm:ss')
      }
    }

    if (
      scheduledEndTime &&
      dayjs(currentTime).isAfter(dayjs(scheduledEndTime))
    ) {
      return 100
    }

    if (scheduledEndTime && scheduledStartTime) {
      const actualStart = dayjs(actualStartTime)
      const scheduledEnd = dayjs(scheduledEndTime)
      const current = dayjs(currentTime)

      const elapsedTime = current.diff(actualStart, 'millisecond')
      const expectedTime = scheduledEnd.diff(actualStart, 'millisecond')

      if (expectedTime <= 0) {
        return 100
      }

      const progress = (elapsedTime / expectedTime) * 100

      return Math.min(progress, 100) > 0
        ? Number(Math.min(progress, 100).toFixed(2))
        : 0
    }

    return 0
  }

  const percentageColors = [
    {
      color: '#5cb87a',
      percentage: 60,
    },
    {
      color: '#e6a23c',
      percentage: 80,
    },
    {
      color: '#f56c6c',
      percentage: 100,
    },
  ]

  return {
    getProgressPercentage,
    percentageColors,
  }
}
