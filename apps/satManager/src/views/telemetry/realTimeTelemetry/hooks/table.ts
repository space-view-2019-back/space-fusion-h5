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
  ComputedParameter = 9, // 计算参数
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
      if (RTTStore.webSocketData?.satelliteTime) {
        RTTStore.webSocketData.satelliteTime = ''
      }
      if (RTTStore.webSocketData?.insertTime) {
        RTTStore.webSocketData.insertTime = ''
      }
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

      if (paramGroup.value.type == 'computed') {
        data.params = paramGroup.value.c.map((i) => i.v).toString()
        data.type = MessageType.ComputedParameter
      }

      webSocket.value?.sendMessage(data)
    } else {
      return setTimeout(() => {
        reconnectSocket()
      }, 300)
    }
  }

  // 临时容器 - 存储user类型的数据
  const tempParamDataList = ref<ParamDataList[]>([])

  // 定时器 - 每100毫秒批量更新一次
  let updateTimer: any = null

  // 启动定时更新
  const startBatchUpdate = () => {
    if (updateTimer) {
      return
    }

    updateTimer = setInterval(() => {
      if (tempParamDataList.value.length > 0) {
        RTTStore.setWebSocketData({
          packageId: '',
          insertTime: '',
          satelliteTime: '',
          paramDataList: [...tempParamDataList.value],
        })
        // 清空临时容器
        tempParamDataList.value = []
      }
    }, 100)
  }

  // 停止定时更新
  const stopBatchUpdate = () => {
    if (updateTimer) {
      clearInterval(updateTimer)
      updateTimer = null
    }
  }

  const onWSMessage = (data: any) => {
    if (!data) {
      return
    }

    switch (RTTStore.packType) {
      case 'user':
        if (!data) {
          return
        }

        // 启动定时批量更新
        startBatchUpdate()

        // 将数据推入临时容器
        if (typeof data == 'string') {
          tempParamDataList.value.push(JSON.parse(data))
        } else {
          tempParamDataList.value.push(data)
        }

        break

      case 'error': {
        if (!RTTStore.packNodes[RTTStore.currentTab]) {
          break
        }

        const errorParam = (data.paramDataList || []).map((i: any) => ({
          ...i,
          l: `${i.paraCode}_${i.paraName}`,
          v: i.paramId,
          K: i.packageId,
        }))

        RTTStore.packNodes[RTTStore.currentTab].c = errorParam
        RTTStore.setWebSocketData({
          packageId: '',
          insertTime: '',
          satelliteTime: '',
          paramDataList: [],
        })
        break
      }

      case 'system':
        // 切换到system类型时停止批量更新
        stopBatchUpdate()
        RTTStore.setWebSocketData(data)
        break

      case 'computed':
        RTTStore.setWebSocketData({
          packageId: data.packageId,
          paramDataList: data.paramDataList.map((i: any) => {
            return {
              ...i,
              packageId: data.packageId,
            }
          }),
        })
        break
    }
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    // 清理定时器和临时数据
    stopBatchUpdate()
    tempParamDataList.value = []
    webSocket.value?.safeClose()
  })

  return {
    onWSMessage,
    reconnectSocket,
    webSocket,
  }
}
