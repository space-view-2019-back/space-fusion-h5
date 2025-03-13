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
  return {
    r,
    g,
    b,
  }
}

export function isMobileDevice(): boolean {
  // 假设屏幕宽度小于等于 768px 的设备为移动端
  if (window && window.innerWidth <= 768) {
    return true
  }

  if (navigator && navigator.userAgent) {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    )
  }
  return false
}
