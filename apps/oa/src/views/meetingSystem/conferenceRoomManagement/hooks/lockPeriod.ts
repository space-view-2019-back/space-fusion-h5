import {
  lockPeriodApi,
  lockPeriodsApi,
  unlockAllPeriodApi,
  unlockPeriodApi,
} from '@oa/api/space-cloud-office-platform/meetingRoom'
import type {
  LockPeriodData,
  LockPeriodsQueryData,
  MeetingRoomLockPeriodVo,
} from '@oa/api/space-cloud-office-platform/types/meetingRoomType'
import { useMeetingSystemStore } from '@oa/store'
import eventbus from '@oa/utils/eventbus'
import dayjs from 'dayjs'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage, ElMessageBox } from 'element-plus'

/** 今天 / 明天 / 后天 的宽范围查询参数 */
export const buildLockPeriodsWideRangeQuery = (
  systemTime: string,
  meetingRoomIdList?: (number | string)[]
): LockPeriodsQueryData => {
  const base = dayjs(systemTime)
  const firstDate = base.format('YYYY-MM-DD')
  const lastDate = base.add(2, 'day').format('YYYY-MM-DD')
  return {
    ...(meetingRoomIdList?.length ? { meetingRoomIdList } : {}),
    startTime: dayjs(firstDate)
      .hour(8)
      .minute(0)
      .second(0)
      .format('YYYY-MM-DD HH:mm:ss'),
    endTime: dayjs(lastDate)
      .hour(23)
      .minute(0)
      .second(0)
      .format('YYYY-MM-DD HH:mm:ss'),
  }
}

/** 指定日期的锁定记录查询参数 */
export const buildLockPeriodsDayQuery = (
  date: string,
  meetingRoomIdList?: (number | string)[]
): LockPeriodsQueryData => ({
  ...(meetingRoomIdList?.length ? { meetingRoomIdList } : {}),
  startTime: dayjs(date)
    .hour(8)
    .minute(0)
    .second(0)
    .format('YYYY-MM-DD HH:mm:ss'),
  endTime: dayjs(date)
    .hour(23)
    .minute(0)
    .second(0)
    .format('YYYY-MM-DD HH:mm:ss'),
})

const lockPeriodList = ref<MeetingRoomLockPeriodVo[]>([])
const lockPeriodLoading = ref(false)
const lockSubmitLoading = ref(false)
const lastQueryParams = ref<LockPeriodsQueryData | null>(null)

const buildUnlockConfirmMessage = (options?: {
  lockStartTime?: string
  lockEndTime?: string
  timeRangeText?: string
}) => {
  const timeRangeText =
    options?.timeRangeText ||
    (options?.lockStartTime && options?.lockEndTime
      ? `${options.lockStartTime} - ${options.lockEndTime}`
      : '')
  return timeRangeText
    ? `确定解除时间段「${timeRangeText}」的锁定吗？`
    : '确定解除该时间段的锁定吗？'
}

export const formatLockPeriodTimeRange = (
  lockStartTime: string,
  lockEndTime: string
) => {
  if (!lockStartTime || !lockEndTime) return ''
  const start = dayjs(lockStartTime)
  const end = dayjs(lockEndTime)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const getDayName = (time: string) =>
    `周(${weekdays[new Date(time).getDay()]})`
  if (start.isSame(end, 'day')) {
    return `${start.format('YYYY-MM-DD HH:mm')} 至 ${end.format('HH:mm')} ${getDayName(lockStartTime)}`
  }
  return `${start.format('YYYY-MM-DD HH:mm')} ${getDayName(lockStartTime)} 至 ${end.format('YYYY-MM-DD HH:mm')} ${getDayName(lockEndTime)}`
}

/** 锁定区间是否覆盖指定日期的全天可用时段 */
export const isDateFullyLockedByPeriod = (
  lockStartTime: string,
  lockEndTime: string,
  date: string,
  minTime = '08:00',
  maxTime = '23:00'
) => {
  const [minH, minM] = minTime.split(':').map(Number)
  const [maxH, maxM] = maxTime.split(':').map(Number)
  const dayStart = dayjs(date).hour(minH).minute(minM).second(0)
  const dayEnd = dayjs(date).hour(maxH).minute(maxM).second(0)
  const lockStart = dayjs(lockStartTime)
  const lockEnd = dayjs(lockEndTime)
  return !lockStart.isAfter(dayStart) && !lockEnd.isBefore(dayEnd)
}

/** 下周锁定：下周一 minTime 至下周日 maxTime */
export const buildNextWeekLockTimeRange = (
  systemTime: string,
  minTime = '08:00',
  maxTime = '23:00'
) => {
  const base = dayjs(systemTime)
  const day = base.day()
  const daysToNextMonday = day === 0 ? 1 : 8 - day
  const nextMonday = base.add(daysToNextMonday, 'day').startOf('day')
  const nextSunday = nextMonday.add(6, 'day')
  const [minH, minM] = minTime.split(':').map(Number)
  const [maxH, maxM] = maxTime.split(':').map(Number)
  return {
    lockStartTime: nextMonday
      .hour(minH)
      .minute(minM)
      .second(0)
      .format('YYYY-MM-DD HH:mm:ss'),
    lockEndTime: nextSunday
      .hour(maxH)
      .minute(maxM)
      .second(0)
      .format('YYYY-MM-DD HH:mm:ss'),
  }
}

export const useLockPeriod = () => {
  const fetchLockPeriods = async (data: LockPeriodsQueryData) => {
    if (!data.startTime || !data.endTime) return
    try {
      lockPeriodLoading.value = true
      lastQueryParams.value = data
      const res = await lockPeriodsApi(data)
      if (res.status) {
        lockPeriodList.value = res.info || []
      }
    } catch {
      ElMessage.error('获取锁定时间段失败')
    } finally {
      lockPeriodLoading.value = false
    }
  }

  const refreshAllLockPeriods = async () => {
    const MSStore = useMeetingSystemStore()
    return fetchLockPeriods(buildLockPeriodsWideRangeQuery(MSStore.systemTime))
  }

  /** 仅查询指定日期锁定记录，不写入全局列表 */
  const queryLockPeriodsForDate = async (
    date: string,
    meetingRoomIdList?: (number | string)[]
  ): Promise<MeetingRoomLockPeriodVo[]> => {
    const data = buildLockPeriodsDayQuery(date, meetingRoomIdList)
    if (!data.startTime || !data.endTime) return []
    try {
      const res = await lockPeriodsApi(data)
      if (res.status) return res.info || []
    } catch {
      ElMessage.error('获取锁定时间段失败')
    }
    return []
  }

  const lockPeriod = async (data: {
    lockStartTime: string
    lockEndTime: string
    lockReason?: string
    title?: string
    content?: string
  }) => {
    try {
      lockSubmitLoading.value = true
      const payload: LockPeriodData = {
        lockStartTime: data.lockStartTime,
        lockEndTime: data.lockEndTime,
        lockReason: data.lockReason,
        title: data.title,
        content: data.content,
      }
      const res = await lockPeriodApi(payload)
      if (res.status) {
        ElMessage.success('锁定成功')
        if (lastQueryParams.value) {
          await fetchLockPeriods(lastQueryParams.value)
        } else {
          await refreshAllLockPeriods()
        }
        return true
      }
      return false
    } catch {
      return false
    } finally {
      lockSubmitLoading.value = false
    }
  }

  const unlockPeriod = async (
    id: number | string,
    options?: {
      lockStartTime?: string
      lockEndTime?: string
      timeRangeText?: string
    }
  ) => {
    try {
      await ElMessageBox.confirm(buildUnlockConfirmMessage(options), '提示', {
        type: 'warning',
      })
      lockPeriodLoading.value = true
      const res = await unlockAllPeriodApi()
      if (res.status) {
        ElMessage.success('解锁成功')
        if (lastQueryParams.value) {
          await fetchLockPeriods(lastQueryParams.value)
        } else {
          await refreshAllLockPeriods()
        }
        return true
      }
      ElMessage.error(res.info || '解锁失败')
      return false
    } catch {
      return false
    } finally {
      lockPeriodLoading.value = false
    }
  }

  const unlockAllPeriod = async () => {
    try {
      await ElMessageBox.confirm('确定解除所有区间锁定吗？', '提示', {
        type: 'warning',
      })
      lockPeriodLoading.value = true
      const res = await unlockAllPeriodApi()
      if (res.status) {
        ElMessage.success('一键解锁成功')
        if (lastQueryParams.value) {
          await fetchLockPeriods(lastQueryParams.value)
        } else {
          await refreshAllLockPeriods()
        }
        eventbus.$emit('updateRoomList')
        return true
      }
      ElMessage.error(res.info || '解锁失败')
      return false
    } catch {
      return false
    } finally {
      lockPeriodLoading.value = false
    }
  }

  return {
    lockPeriodList,
    lockPeriodLoading,
    lockSubmitLoading,
    fetchLockPeriods,
    queryLockPeriodsForDate,
    refreshAllLockPeriods,
    lockPeriod,
    unlockPeriod,
    unlockAllPeriod,
  }
}

let lockPeriodsSyncInitialized = false

/**
 * 在页面最外层统一拉取锁定时段（全量一次请求，多处调用仅注册一次）
 */
export const useLockPeriodsSync = () => {
  if (lockPeriodsSyncInitialized) return
  lockPeriodsSyncInitialized = true

  const { refreshAllLockPeriods } = useLockPeriod()
  const MSStore = useMeetingSystemStore()

  const refresh = () => refreshAllLockPeriods()

  // 仅跨天时刷新，避免 systemTime 每 5 秒轮询触发 lockPeriodsApi
  watch(
    () => dayjs(MSStore.systemTime).format('YYYY-MM-DD'),
    () => refresh()
  )

  onMounted(() => {
    refresh()
    // eventbus.$on('updateRoomList', refresh)
  })

  onBeforeUnmount(() => {
    lockPeriodsSyncInitialized = false
  })
}
