import {
  computed,
  ComputedRef,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useAppStore } from '@/store/modules/app'
import { useRealTimeTelemetryStore } from '@/store/modules/realTimeTelemetry'

const app = useAppStore()
/**
 * 获取表格数据
 */
export const useGetTableData = () => {}

/**
 * 获取参数模块高度
 */
export const useParamModelHeight = (): ComputedRef<number> => {
  const appHeight = ref(0)
  const chartHeight = ref(0)
  const getChartHeight = () => {
    const height = document.querySelector('.telemetry-frame')?.clientHeight || 0
    document.querySelector('.telemetry-frame')?.clientHeight || 0
    if (!height) {
      return setTimeout(() => {
        getChartHeight()
      }, 10)
    }
    chartHeight.value = height
  }
  onMounted(() => {
    getChartHeight()

    appHeight.value = document.querySelector('.app-main')?.clientHeight || 0
  })
  return computed(() => {
    return (
      appHeight.value - (app.constellationPageHeight + chartHeight.value) - 30
    )
  })
}

/**
 * 获取曲线分组高度
 */
export const useChartGroupHeight = (): ComputedRef<number> => {
  const appHeight = ref(0)
  onMounted(() => {
    appHeight.value = document.querySelector('.app-main')?.clientHeight || 0
  })
  return computed(() => {
    return appHeight.value - app.constellationPageHeight - 30
  })
}

/**
 * Websocket 数据
 */
export interface WebSocketData {
  packageId: string
  satelliteTime: string
  insertTime: string
  paramDataList: ParamDataList[]
}

interface ParamDataList {
  paramId: string
  rawValue: string
  paramValue: string
  insertTime?: string
  satelliteTime?: string
}

enum MessageType {
  Heartbeat = 0, // 心跳
  Command = 1, // 指令
  TelemetryPackage = 2, // 遥测包
  Parameter = 3, // 参数
  User = 4, // 用户
  LapExceptionParameter = 5, // 圈次异常参数
  ParameterInterpretationRule = 6, // 参数判读规则
  VersionLog = 7, // 版本日志
}

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

export const useTableSocket = () => {
  const app = useAppStore()
  const RTTStore = useRealTimeTelemetryStore()
  const webSocket = ref()

  // 已选参数
  const paramGroup = computed(() => {
    return RTTStore.packNodes[RTTStore.currentTab]
  })

  let timer: any = 0
  watch([() => RTTStore.currentTab], () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      reconnectSocket()
    }, 300)
  })

  // 重连socket
  const reconnectSocket = () => {
    if (paramGroup.value) {
      const data: WebSocketMessage = {
        type: MessageType.TelemetryPackage,
        params: paramGroup.value.v,
      }

      if (RTTStore.currentTab == '-1000') {
        data.params = app.satellite?.id || ''
        data.type = MessageType.LapExceptionParameter
      }

      if (paramGroup.value.type == 'user') {
        data.params = paramGroup.value.c.map((i) => i.v).toString()
        data.type = MessageType.Parameter
      }

      webSocket.value?.sendMessage(data)
    }
  }

  // 数据接收
  const onWSMessage = (data: any) => {
    if (!data) {
      return
    }
    console.log(data, '数据接收')

    switch (RTTStore.packType) {
      case 'user':
        RTTStore.setWebSocketData({
          packageId: '',
          insertTime: '',
          satelliteTime: '',
          paramDataList: [data],
        })
        break

      case 'error':
        if (!RTTStore.packNodes[RTTStore.currentTab]) {
          break
        }
        RTTStore.packNodes[RTTStore.currentTab].c = data.paramDataList.map(
          (i: any) => ({ ...i, l: `${i.paraCode}_${i.paraName}` })
        )
        RTTStore.setErrorParam(data.paramDataList)
        RTTStore.setWebSocketData({
          packageId: '',
          insertTime: '',
          satelliteTime: '',
          paramDataList: [],
        })
        break

      case 'system':
        // @ts-ignore
        if (data && data.insertTime) {
          // @ts-ignore
          data.insertTime = data.insertTime.split('.')[0]
          // @ts-ignore
          data.satelliteTime = data.satelliteTime.split('.')[0]
        }
        RTTStore.setWebSocketData(data)
        break
    }
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
  })

  return {
    onWSMessage,
    reconnectSocket,
    webSocket,
  }
}
