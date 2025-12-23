import { computed } from 'vue'
import dayjs from 'dayjs'
import { useProgressPercentage } from '@/utils/globalFunction'

export const useTelemetryStatus = (props: any, appStore: any) => {
  const { percentageColors, getProgressPercentage } = useProgressPercentage()

  // 计算进度条
  const getPercentage = computed(() => {
    if (!props.data?.telemetryPlan) {
      return 0
    }
    let systemTime = new Date().toISOString()
    if (appStore.systemTime) {
      systemTime = dayjs.unix(Number(appStore.systemTime)).toISOString()
    }

    return getProgressPercentage(props.data.telemetryPlan, systemTime)
  })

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

  const timeDesc = computed(() => {
    if (!props.data?.telemetryPlan) {
      return ''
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
  }
}
