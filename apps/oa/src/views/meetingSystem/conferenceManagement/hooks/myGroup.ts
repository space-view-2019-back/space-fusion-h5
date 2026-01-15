import { listPageMeetingUserGroupApi } from '@oa/api/space-cloud-office-platform/meetingRoom'

import { onMounted, ref } from 'vue'

export const useMyGroup = (props: any) => {
  const myGroupOptions = ref<{ label: string; value: string; options: string[] }[]>([])
  const getMyGroupOptions = async () => {
    const res = await listPageMeetingUserGroupApi({
      current: 1,
      size: 100000,
    })
    if (res.status) {
      myGroupOptions.value = res.info.records.map((item) => ({
        label: item.groupName,
        value: item.id,
        options: item.groupUserIdList,
      }))

      console.log(myGroupOptions.value, 'myGroupOptions.value')
    }
  }

  onMounted(() => {
    getMyGroupOptions()
  })

  return {
    myGroupOptions,
    getMyGroupOptions,
  }
}
