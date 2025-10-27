import { getUserSelectList } from '@common/api/sat-basic/UserModel'
import { listMeetingDeviceConfigApi } from '@oa/api/space-cloud-office-platform/meetingCommom'
import { useMeetingSystemStore } from '@oa/store/modules/meetingSystem'

export const useInit = () => {
  const MSStore = useMeetingSystemStore()
  /**
   * 获取用户下拉列表
   */
  const userSelectList = async () => {
    if (MSStore.userSelect?.length) {
      return
    }
    const res = await getUserSelectList()
    if (res.status) {
      MSStore.setUserSelect(res.info)
    }
  }

  /**
   * 会议设备配置列表
   */
  const getMeetingDeviceConfig = async () => {
    if (MSStore.meetingDeviceConfigList?.length) {
      return
    }
    const { status, info } = await listMeetingDeviceConfigApi()
    if (status) {
      MSStore.setMeetingDeviceConfigList(info)
    }
  }

  return {
    userSelectList,
    getMeetingDeviceConfig,
  }
}

// 导出调试 hook
export { useDebug } from './useDebug'
