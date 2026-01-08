import {
  computed,
  ComputedRef,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

import { useAppStore, useRealTimeTelemetryStore } from '@/store'

/**
 * 获取表格数据
 */
export const useGetTableData = () => {}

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
    } else {
      return setTimeout(() => {
        reconnectSocket()
      }, 300)
    }
  }

  // 数据接收
  const onWSMessage = (data: any) => {
    if (!data) {
      return
    }

    console.log(data, ' --- dat  ')
    console.log(RTTStore.packType, 'RTTStore.packType')

    switch (RTTStore.packType) {
      case 'user':
        if (!data) {
          return
        }

        if (typeof data == 'string') {
          RTTStore.setWebSocketData({
            packageId: '',
            insertTime: '',
            satelliteTime: '',
            paramDataList: [JSON.parse(data)],
          })
        } else {
          RTTStore.setWebSocketData(data)
        }

        break

      case 'error': {
        if (!RTTStore.packNodes[RTTStore.currentTab]) {
          break
        }

        const errorParam = data.paramDataList.map((i: any) => ({
          ...i,
          l: `${i.paraCode}_${i.paraName}`,
          v: i.paramId,
          K: i.packageId,
        }))

        RTTStore.packNodes[RTTStore.currentTab].c = errorParam
        RTTStore.setErrorParam(errorParam)
        RTTStore.setWebSocketData({
          packageId: '',
          insertTime: '',
          satelliteTime: '',
          paramDataList: [],
        })
        break
      }

      case 'system':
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
