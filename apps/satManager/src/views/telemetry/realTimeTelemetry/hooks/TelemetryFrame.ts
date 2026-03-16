import {
  getLastTelemetryPlanApi,
  LastTelemetryPlan,
} from '@common/api/sat-basic/constellation'
import eventbus from '@common/utils/eventbus'
import dayjs from 'dayjs'

import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useAppStore, useRealTimeTelemetryStore } from '@/store'

// 模拟数据
import { mockData } from './mock'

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
export const useTelemetryFrameWebsocket = () => {
  const RTTStore = useRealTimeTelemetryStore()

  const app = useAppStore()
  const webSocket = ref()
  // 监听数据推送

  const sendId = ref('')
  const sendSatelliteId = ref<string | undefined>()
  watch(
    [() => RTTStore.currentTab, () => RTTStore.lastTelemetryPlan],
    () => {
      // 数据为空
      if (!RTTStore.lastTelemetryPlan?.id || !webSocket.value) {
        return
      }

      // 防止重复发送
      if (
        sendId.value == RTTStore.lastTelemetryPlan?.id &&
        sendSatelliteId.value == app.satellite?.id
      ) {
        return
      }

      // 防止脏数据
      if (RTTStore.lastTelemetryPlan.satelliteId != app.satellite?.id) {
        return
      }
      sendSatelliteId.value = app.satellite?.id
      reconnectSocket()
    },
    {
      deep: true,
    }
  )

  watch([() => app.satellite?.id], () => {
    sendId.value = ''
    sendSatelliteId.value = ''
    socketData.value = {
      timeList: [],
      rightList: [],
      emptyList: [],
      tags: [],
    }
    getLastTelemetryPlan()
  })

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
  // 重连socket
  const reconnectSocket = () => {
    if (!RTTStore.lastTelemetryPlan?.id) {
      return
    }

    const connectKey = {
      type: MessageType.realTimeTelemetryFrame,
      params: RTTStore.lastTelemetryPlan.id,
    }
    if (!webSocket.value) {
      return setTimeout(() => {
        reconnectSocket()
      }, 10)
    }

    sendId.value = RTTStore.lastTelemetryPlan?.id
    webSocket.value?.sendMessage(connectKey)
  }

  watch(
    [() => RTTStore.lastTelemetryPlan],
    () => {
      reconnectSocket()
    },
    {
      deep: true,
      immediate: true,
    }
  )

  // 数据接收
  const socketData = ref<WebSocketData>({
    timeList: [],
    rightList: [],
    emptyList: [],
    tags: [],
  })
  const onWSMessage = (data: WebSocketData) => {
    // 如果没有订阅ID，说明当前没有有效的订阅，忽略所有消息
    if (!sendId.value) {
      return
    }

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

  /**
   * 获取当前卫星圈次信息
   */
  const getLastTelemetryPlan = async () => {
    if (!app.satellite?.id) {
      return
    }
    const res = await getLastTelemetryPlanApi(app.satellite?.id)
    if (res.status) {
      if (!res.info) {
        // 清空之前的数据和订阅ID，防止使用旧数据
        socketData.value = {
          timeList: [],
          rightList: [],
          emptyList: [],
          tags: [],
        }
        sendId.value = ''
        RTTStore.setLastTelemetryPlan({
          satelliteId: app.satellite?.id,
        } as LastTelemetryPlan)
        return
      }

      // 如果未过境则每分钟请求一次
      if (!res.info.actualEndTime) {
        setTimeout(() => {
          getLastTelemetryPlan()
        }, 1000 * 60)
      }

      RTTStore.setLastTelemetryPlan({
        ...res.info,
        satelliteId: app.satellite?.id,
      })
    }
  }

  // 遥测入境提醒
  eventbus.$on('onTelemetryReceiveStart', () => {
    setTimeout(() => {
      console.log('遥测入境提醒 onTelemetryReceiveStart')

      getLastTelemetryPlan()
    }, 1000)
  })

  onMounted(() => {
    getLastTelemetryPlan()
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

export const useMockTelemetryFrameWebsocket = () => {
  // 定义数据类型
  interface DataType {
    timeList: string[]
    rightList: number[]
    emptyList: number[]
    tags: {
      idx: number
      types: number[]
    }[]
  }

  const MData = ref<DataType>({
    timeList: [],
    rightList: [],
    emptyList: [],
    tags: [],
  })

  // 数据生成器函数
  async function* generateTimeSeriesData(data: DataType, interval: number = 1) {
    let currentIndex = 0

    while (currentIndex < data.timeList.length) {
      // 构建累积的数据切片
      const slicedData = {
        timeList: data.timeList.slice(0, currentIndex + 1),
        rightList: data.rightList.slice(0, currentIndex + 1),
        emptyList: data.emptyList.slice(0, currentIndex + 1),
        tags: data.tags.filter((tag) => tag.idx <= currentIndex),
      }

      yield slicedData

      // 等待指定的时间间隔
      await new Promise((resolve) => setTimeout(resolve, interval * 300))
      currentIndex++
    }
  }

  // 使用示例
  async function startDataStream(data: DataType, onData: (slice: any) => void) {
    try {
      for await (const slice of generateTimeSeriesData(data)) {
        onData(slice)
      }
      console.log('数据流结束')
    } catch (error) {
      console.error('数据流处理错误:', error)
    }
  }

  onMounted(() => {
    startDataStream(mockData, (slice) => {
      MData.value = slice
    })
  })

  return {
    MData,
  }
}
