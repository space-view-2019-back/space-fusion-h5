import {
  getLastTelemetryPlanApi,
  LastTelemetryPlan,
} from '@common/api/sat-basic/constellation'
import dayjs from 'dayjs'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useAppStore, useRealTimeTelemetryStore } from '@/store'

// 模拟数据

enum MessageType {
  Heartbeat = 0, // 心跳
  Command = 1, // 指令
  TelemetryPackage = 2, // 遥测包
  Parameter = 3, // 参数
  User = 4, // 用户
  LapExceptionParameter = 5, // 圈次异常参数
  ParameterInterpretationRule = 6, // 参数判读规则
  VersionLog = 7, // 版本日志
  realTimeTelemetryFrame = 8, // 实时遥测帧
  RealTimePackage = 21, // 实时遥测包
}

// 中文映射
export const TagsTypeMap = {
  1: {
    label: '前',
    color: '#5bb1a6',
  },
  2: {
    label: '令',
    color: '#5bb1a6',
  },
  3: {
    label: '令',
    color: '#e0727a',
  },
  4: {
    label: '站',
    color: '#5bb1a6',
  },
  5: {
    label: '站',
    color: '#e0727a',
  },
  6: {
    label: '后',
    color: '#5bb1a6',
  },
  7: {
    label: '警',
    color: '#e0727a',
  },
}

//

/**
 * Websocket 数据
 */
interface WebSocketData {
  timeList: string[]
  rightList: number[]
  emptyList: number[]
  tags: any[]
}
export const useTelemetryFrameWebsocket = (props: any) => {
  const webSocket = ref()
  // 监听数据推送

  function addTwoSeconds(timeArray: string[], second: number) {
    // 获取数组中最后一个时间
    const lastTime = timeArray[timeArray.length - 1]

    // 使用dayjs解析最后的时间，并添加2秒
    const newTime = dayjs(lastTime)
      .add(second, 'second')
      .format('YYYY-MM-DD HH:mm:ss')

    // 返回添加了新时间的数组
    return newTime
  }
  // 数据接收
  const socketData = ref<WebSocketData>({
    timeList: [],
    rightList: [],
    emptyList: [],
    tags: [],
  })

  // 重连socket
  const reconnectSocket = () => {
    if (!props.plan?.id || !props.satelliteId) {
      socketData.value = {
        timeList: [],
        rightList: [],
        emptyList: [],
        tags: [],
      }
      return
    }

    const connectKey = {
      type: MessageType.realTimeTelemetryFrame,
      params: props.plan.id,
    }
    if (!webSocket.value) {
      return setTimeout(() => {
        reconnectSocket()
      }, 10)
    }
    webSocket.value?.sendMessage(connectKey)
  }

  watch(
    [() => props.plan?.id, () => props.satelliteId],
    () => {
      reconnectSocket()
    },
    {
      deep: true,
      immediate: true,
    }
  )
  const onWSMessage = (data: WebSocketData) => {
    if (!Object.keys(data).length) {
      socketData.value = {
        timeList: [],
        rightList: [],
        emptyList: [],
        tags: [],
      }
      return
    }

    if (!data) {
      return
    }
    if (data.emptyList?.length || data.rightList?.length) {
      data.emptyList.push(...[0, 0])
      data.rightList.push(...[0, 0])
      data.timeList.push(addTwoSeconds(data.timeList, 1))
      data.timeList.push(addTwoSeconds(data.timeList, 2))
    }
    socketData.value = data
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
  })

  return {
    reconnectSocket,
    onWSMessage,
    webSocket,
    socketData,
  }
}

// export const useInstructionQueueWebsocket = (props: any) => {
//   const webSocket = ref()
//   // 监听数据推送

//   // 重连socket
//   const reconnectSocket = () => {
//     if (!props.plan?.id || !props.satelliteId) {
//       return
//     }

//     const connectKey = {
//       type: MessageType.realTimeTelemetryFrame,
//       params: props.plan.id,
//     }
//     if (!webSocket.value) {
//       return setTimeout(() => {
//         reconnectSocket()
//       }, 10)
//     }
//     webSocket.value?.sendMessage(connectKey)
//   }

//   watch(
//     [() => props.plan?.id, () => props.satelliteId],
//     () => {
//       reconnectSocket()
//     },
//     {
//       deep: true,
//       immediate: true,
//     }
//   )

//   // 数据接收
//   const socketData = ref<WebSocketData>({
//     timeList: [],
//     rightList: [],
//     emptyList: [],
//     tags: [],
//   })
//   const onWSMessage = (data: WebSocketData) => {
//     if (!Object.keys(data).length) {
//       socketData.value = {
//         timeList: [],
//         rightList: [],
//         emptyList: [],
//         tags: [],
//       }
//       return
//     }

//     if (!data) {
//       return
//     }
//     if (data.emptyList?.length || data.rightList?.length) {
//       data.emptyList.push(...[0, 0])
//       data.rightList.push(...[0, 0])
//       data.timeList.push(addTwoSeconds(data.timeList, 1))
//       data.timeList.push(addTwoSeconds(data.timeList, 2))
//     }
//     socketData.value = data
//   }

//   onMounted(() => {
//     reconnectSocket()
//   })

//   onBeforeUnmount(() => {
//     webSocket.value?.safeClose()
//   })

//   return {
//     reconnectSocket,
//     onWSMessage,
//     webSocket,
//     socketData,
//   }
// }
