import { useAppStore } from '@common/store'
import { useInstructionSendStore } from '@satManager/store/modules/InstructionSend'
import { stationApi } from '@satManager/utils/generatedRequest'
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, ref, watch } from 'vue'

export const useStationInfo = () => {
  const app = useAppStore()
  const instructionSendStore = useInstructionSendStore()
  const satellite = computed(() => app.satellite)

  const planStationInfo = ref<any>({})
  const rawStationList = ref<any[]>([])
  const stationOptions = ref<any[]>([])

  const stationInfo = ref<string>('')

  const setStationOptions = () => {
    const { planned, receive, send } = planStationInfo.value
    // Always start from raw list to avoid accumulating tags
    const list = cloneDeep(rawStationList.value)

    stationInfo.value = ''

    if (planned) {
      list.forEach((group) => {
        const targetStation = group.stationList?.find(
          (item: any) => item.id === planned
        )
        if (targetStation) {
          targetStation.info = '计划'
          stationInfo.value = targetStation.name + ' 计划'
        }
      })
    }

    if (receive) {
      list.forEach((group) => {
        const targetStation = group.stationList?.find(
          (item: any) => item.id === receive
        )
        if (targetStation) {
          targetStation.info = targetStation.info
            ? targetStation.info + '、遥测接收 '
            : '遥测接收'

          stationInfo.value += targetStation.name + targetStation.info
        }
      })
    }

    if (send) {
      list.forEach((group) => {
        const targetStation = group.stationList?.find(
          (item: any) => item.id === send
        )
        if (targetStation) {
          targetStation.info = targetStation.info
            ? targetStation.info + '、指令发送 '
            : '指令发送'

          stationInfo.value += targetStation.name + targetStation.info
        }
      })
    }

    stationOptions.value = list
  }

  let timer: any = null
  const getPlanStationInfo = async () => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    timer = setTimeout(async () => {
      if (!app.satellite?.id || !instructionSendStore.currentPlan?.id) return

      try {
        const res = await stationApi.stationControllerReceiveInfo({
          satelliteId: app.satellite?.id || '',
          telemetryPlanId: instructionSendStore.currentPlan?.id || '',
        })
        if (res?.data?.status) {
          planStationInfo.value = res.data.info || {}
          setStationOptions()
        }
      } catch (e) {
        console.error(e)
      }
    }, 300)
  }

  const getStationList = async () => {
    if (!app.satellite?.id)
      return setTimeout(() => {
        getStationList()
      }, 300)

    const res = await stationApi.stationControllerSelectList({
      functions: '测控',
      satelliteIds: [app.satellite?.id || ''],
    })

    if (res?.data?.status) {
      const list: any[] = res.data.info || []
      rawStationList.value = list
      setStationOptions()
    }
  }

  const handleStationSelected = async (station: any) => {
    if (!station || station.length === 0) return

    const res = await stationApi.stationControllerChange({
      satelliteId: app.satellite?.id || '',
      telemetryPlanId: instructionSendStore.currentPlan?.id || '',
      stationId: station[station.length - 1] || '',
    })
  }

  watch(
    () => satellite.value?.id,
    () => {
      getPlanStationInfo()
      getStationList()
    }
  )

  watch(
    () => instructionSendStore.currentPlan?.id,
    () => {
      getPlanStationInfo()
    }
  )

  onMounted(() => {
    getPlanStationInfo()
    getStationList()
  })

  return {
    stationInfo,
    stationOptions,
    handleStationSelected,
  }
}
