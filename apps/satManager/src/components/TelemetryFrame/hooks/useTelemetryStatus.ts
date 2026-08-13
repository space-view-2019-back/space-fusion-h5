import dayjs from 'dayjs'

import { computed } from 'vue'

import { useProgressPercentage } from '@/utils/globalFunction'

export const useTelemetryStatus = (props: any, appStore: any) => {
  const { percentageColors, getProgressPercentage } = useProgressPercentage()

  // 计算进度条
  const getPercentage = computed(() => {
    if (!props.data?.telemetryPlan) {
      return 0
    }

    // 获取当前秒值
    let systemTime = Math.floor(Date.now() / 1000)

    if (appStore.systemTime) {
      systemTime = appStore.systemTime
    }

    return getProgressPercentage(props.data.telemetryPlan, systemTime)
  })

  const getNowMs = () => {
    if (appStore.systemTime) {
      return dayjs.unix(Number(appStore.systemTime)).valueOf()
    }
    return Date.now()
  }

  /** 秒数格式化为 月/天/时/分/秒（按量级取最大两级） */
  const formatDuration = (seconds: number) => {
    const total = Math.max(0, Math.floor(seconds))
    const MONTH = 30 * 24 * 60 * 60
    const DAY = 24 * 60 * 60
    const HOUR = 60 * 60
    const MINUTE = 60

    if (total >= MONTH) {
      const months = Math.floor(total / MONTH)
      const days = Math.floor((total % MONTH) / DAY)
      return days > 0 ? `${months}月${days}天` : `${months}月`
    }
    if (total >= DAY) {
      const days = Math.floor(total / DAY)
      const hours = Math.floor((total % DAY) / HOUR)
      return hours > 0 ? `${days}天${hours}时` : `${days}天`
    }
    if (total >= HOUR) {
      const hours = Math.floor(total / HOUR)
      const minutes = Math.floor((total % HOUR) / MINUTE)
      return minutes > 0 ? `${hours}时${minutes}分` : `${hours}时`
    }
    const minutes = Math.floor(total / MINUTE)
    const secs = total % MINUTE
    return `${minutes}分${secs}秒`
  }

  function minutesFromNow(dateTimeString: string) {
    const inputTime = new Date(dateTimeString)
    let currentTime = new Date()
    if (appStore.systemTime) {
      currentTime = dayjs.unix(Number(appStore.systemTime)).toDate()
    }

    // @ts-ignore
    const diffInMilliseconds = currentTime - inputTime
    const diffInMinutes = Math.floor(diffInMilliseconds / 1000 / 60)

    // 判断是否超过 24 小时
    if (diffInMinutes >= 1440) {
      const days = Math.abs(Math.floor(diffInMinutes / 1440))
      return `${days} 天`
    }
    // 判断是否超过 60 分钟
    else if (diffInMinutes >= 60) {
      const hours = Math.abs(Math.floor(diffInMinutes / 60))
      return `${hours} 小时`
    }
    // 小于 60 分钟
    else {
      return `${Math.abs(diffInMinutes)} 分钟`
    }
  }

  /** 秒级倒计时：离过境 / 离出境 / 已过境 */
  const getTransitCountdownDesc = () => {
    const plan = props.data?.telemetryPlan
    if (!plan?.scheduledStartTime || !plan?.scheduledEndTime) {
      return ''
    }

    const currentTimeMs = getNowMs()
    const startTime = new Date(plan.scheduledStartTime).getTime()
    const endTime = new Date(plan.scheduledEndTime).getTime()

    if (currentTimeMs >= endTime) {
      return `已过境${formatDuration((currentTimeMs - endTime) / 1000)}`
    }
    if (currentTimeMs >= startTime) {
      return `正在过境 (离出境${formatDuration((endTime - currentTimeMs) / 1000)})`
    }
    return `离过境${formatDuration((startTime - currentTimeMs) / 1000)}`
  }

  const isInTransit = computed(() => {
    if (!props.data?.telemetryPlan) {
      return false
    }

    if (props.showTransitCountdown) {
      const plan = props.data.telemetryPlan
      if (!plan?.scheduledStartTime || !plan?.scheduledEndTime) {
        return false
      }
      const currentTimeMs = getNowMs()
      const startTime = new Date(plan.scheduledStartTime).getTime()
      const endTime = new Date(plan.scheduledEndTime).getTime()
      return currentTimeMs >= startTime && currentTimeMs < endTime
    }

    return (
      !!props.data.telemetryPlan.actualStartTime &&
      !props.data.telemetryPlan.actualEndTime
    )
  })

  const timeDesc = computed(() => {
    if (!props.data?.telemetryPlan) {
      return ''
    }

    // 指令发送等场景：展示秒级过境倒计时
    if (props.showTransitCountdown) {
      return getTransitCountdownDesc()
    }

    let systemTime = new Date().toISOString()
    if (appStore.systemTime) {
      systemTime = dayjs.unix(Number(appStore.systemTime)).toISOString()
    }
    // 已经到达预计开始时间 但 无实际开始时间
    if (
      dayjs(systemTime).isAfter(
        dayjs(props.data.telemetryPlan.scheduledStartTime)
      ) &&
      !props.data.telemetryPlan.actualStartTime
    ) {
      return `未过境`
    }

    // 如果实际开始时间为空，显示预计开始时间
    if (
      !props.data.telemetryPlan.actualStartTime &&
      props.data.telemetryPlan.scheduledStartTime
    ) {
      return `预计过境${minutesFromNow(props.data.telemetryPlan.scheduledStartTime)}`
    }

    if (props.data.telemetryPlan.actualEndTime) {
      return `已过境${minutesFromNow(props.data.telemetryPlan.actualEndTime)}`
    } else if (props.data.telemetryPlan.actualStartTime) {
      return '正在过境'
    }

    return ''
  })

  return {
    percentageColors,
    getPercentage,
    timeDesc,
    isInTransit,
  }
}
