import { onBeforeMount, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  getLockMeetingApi,
  lockMeetingApi,
  unlockMeetingApi,
} from '@/api/oa-official-manage/managementMeetings'

export const useLockMeeting = () => {
  const lockLoading = ref(false)

  const lockMeeting = async () => {
    try {
      lockLoading.value = true
      if (lockMeetingStatus.value) {
        await unlockMeeting()
        return
      }
      const res = await lockMeetingApi()
      if (res.status) {
        ElMessage.success('锁会成功')
        getLockMeeting()
      } else {
        ElMessage.error('锁会失败')
      }
      lockLoading.value = false
    } catch (error) {
      lockLoading.value = false
      ElMessage.error('锁会失败')
    } finally {
      lockLoading.value = false
    }
  }

  const unlockMeeting = async () => {
    try {
      lockLoading.value = true
      const res = await unlockMeetingApi()
      if (res.status) {
        ElMessage.success('解锁成功')
        getLockMeeting()
      }
    } catch (error) {
      lockLoading.value = false
      ElMessage.error('解锁失败')
    } finally {
      lockLoading.value = false
    }
  }

  onBeforeMount(() => {
    getLockMeeting()
  })

  const lockMeetingStatus = ref(false)
  const getLockMeeting = async () => {
    try {
      lockLoading.value = true
      const res = await getLockMeetingApi()

      if (res.status) {
        if (res.info == 'true') {
          lockMeetingStatus.value = true
        } else {
          lockMeetingStatus.value = false
        }
      }
    } catch (error) {
      lockLoading.value = false
      ElMessage.error('获取锁会状态失败')
    } finally {
      lockLoading.value = false
    }
  }

  return {
    lockMeeting,
    unlockMeeting,
    lockMeetingStatus,
    lockLoading,
  }
}
