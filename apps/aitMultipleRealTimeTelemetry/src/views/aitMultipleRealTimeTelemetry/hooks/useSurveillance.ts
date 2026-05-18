import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { aitMultipleRealTimeTelemetryStore } from '@/store/modules/aitMultipleRealTimeTelemetry'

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
  Command = 1, // 指令（监视信息订阅）
  TelemetryPackage = 2, // 遥测包
  Parameter = 3, // 参数
  User = 4, // 用户
  LapExceptionParameter = 5, // 圈次异常参数
  ParameterInterpretationRule = 6, // 参数判读规则
  VersionLog = 7, // 版本日志
  RealTimePackage = 21, // 实时遥测包
}

type WebSocketMessage = {
  params: number | string
  type: MessageType
}

const aitStore = aitMultipleRealTimeTelemetryStore()
export const useSurveillanceSocket = () => {}

export interface JudgeLogItem {
  judgeType: number // 判读类型
  judgeResultDesc: string // 判读结果描述
  judgeResult: number // 判读结果
  starCode: string // 卫星ID
}

export interface JudgeLog {
  [key: string]: JudgeLogItem // 判读日志 48 前 49后  50
}

export interface SurveillanceData {
  waterId: string // 业务流水号
  starCode: string // 卫星ID
  starName: string // 卫星名称
  userName: string // 用户名
  commandCode: string // 命令代码
  commandDataBlock: string // 命令数据块
  sendType: string // 发送类型
  cackDesc: string // 返回描述
  cackCommandTime: string // 返回命令时间
  sendCommandTime: string // 发送命令时间
  commandResult: number // 执行结果  48##成功
  judgeLogs: JudgeLog // 判读日志 48前判信息  49后判信息  50,指令序列

  // 前判信息
  preJudgeInfo: string // 前判信息
  // 后判信息
  postJudgeInfo: string // 后判信息
  // 指令序列
  instructionSequence: string // 指令序列
}

function isSurveillanceRow(item: unknown): item is SurveillanceData {
  return Boolean(
    item &&
      typeof item === 'object' &&
      'judgeLogs' in item &&
      (item as SurveillanceData).judgeLogs
  )
}

function extractPayloadArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) {
    return raw
  }
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    const inner = o.data ?? o.list ?? o.records ?? o.rows ?? o.content
    if (Array.isArray(inner)) {
      return inner
    }
    if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
      return [inner]
    }
  }
  return null
}

export const useSurveillanceWebSocket = () => {
  const webSocket = ref()

  const checkedSatellite = ref<string[]>([])

  const checkedSatelliteList = computed(() => {
    return aitStore.selectedSatelliteList.filter((e: any) =>
      checkedSatellite.value.includes(e.value)
    )
  })

  const surveillanceData = ref<SurveillanceData[]>([])

  const ingestSurveillance = (data: SurveillanceData[]) => {
    data.forEach((item) => {
      Object.keys(item.judgeLogs || {}).forEach((key) => {
        if (key === '48') {
          item.preJudgeInfo = item.judgeLogs[key].judgeResultDesc
        } else if (key === '49') {
          item.postJudgeInfo = item.judgeLogs[key].judgeResultDesc
        } else if (key === '50') {
          item.instructionSequence = item.judgeLogs[key].judgeResultDesc
        }
      })

      surveillanceData.value.unshift(item)
    })

    const uniqueMap = new Map<string, SurveillanceData>()
    surveillanceData.value.forEach((item) => {
      if (!uniqueMap.has(item.waterId)) {
        uniqueMap.set(item.waterId, item)
      }
    })
    surveillanceData.value = Array.from(uniqueMap.values()).slice(0, 20)
  }

  const onWSMessage = (raw: unknown) => {
    if (raw == null || raw === 'success') {
      return
    }

    if (raw && typeof raw === 'object' && 'type' in raw) {
      const o = raw as Record<string, unknown>
      if (Number(o.type) !== MessageType.Command) {
        return
      }
      const inner = o.data ?? o.list ?? o.records ?? o.rows
      const payload = inner ?? raw
      const arr = extractPayloadArray(payload)
      if (arr?.length && isSurveillanceRow(arr[0])) {
        ingestSurveillance(arr as SurveillanceData[])
      }
      return
    }

    const arr = extractPayloadArray(raw)
    if (arr?.length && isSurveillanceRow(arr[0])) {
      ingestSurveillance(arr as SurveillanceData[])
    }
  }

  let timer: any = 0
  watch([() => checkedSatellite.value], () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      reconnectSocket()
    }, 300)
  })

  const reconnectSocket = () => {
    surveillanceData.value = []

    const params = checkedSatellite.value.join(',')
    if (!params) {
      return
    }

    webSocket.value?.sendMessage({
      type: MessageType.Command,
      params,
    } as WebSocketMessage)
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
  })

  return {
    surveillanceData,
    onWSMessage,
    reconnectSocket,
    webSocket,
    checkedSatellite,
    checkedSatelliteList,
  }
}
