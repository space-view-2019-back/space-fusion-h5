import { onBeforeUnmount, onMounted, ref, type Ref, watch } from 'vue'

import type { FrameInterruptAlarmTableRow } from '../components/surveillancePanelTableTypes'

/** 帧中断预警：订阅 type=6，params 与监视信息一致（逗号分隔卫星 id） */
enum FrameInterruptSubscribeType {
  ParameterInterpretationRule = 6,
}

type WebSocketMessage = {
  params: number | string
  type: FrameInterruptSubscribeType
}

function pickStr(obj: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = obj[k]
    if (v !== undefined && v !== null && String(v) !== '') {
      return String(v)
    }
  }
  return ''
}

function normalizeFrameInterruptRow(
  item: Record<string, unknown>
): FrameInterruptAlarmTableRow {
  return {
    satelliteModel: pickStr(item, [
      'satelliteModel',
      'modelType',
      'belongingModel',
      'satModel',
      '所属型号',
    ]),
    starName: pickStr(item, [
      'starName',
      'satelliteName',
      'belongingSatellite',
      'star',
      'starCode',
      '所属卫星',
    ]),
    frameAlarmContent: pickStr(item, [
      'frameAlarmContent',
      'alarmContent',
      'content',
      'message',
      'frameCountAlarmContent',
      '帧计数报警内容',
    ]),
  }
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

function isSurveillanceRow(item: unknown): boolean {
  return Boolean(
    item &&
      typeof item === 'object' &&
      'judgeLogs' in item &&
      (item as { judgeLogs?: unknown }).judgeLogs
  )
}

export function useFrameInterruptAlarmWebSocket(deps: {
  checkedSatellite: Ref<string[]>
}) {
  const { checkedSatellite } = deps
  /** 独立连接：仅发送 type=6，与监视信息套接字分离（同一连接不能并存两种订阅类型） */
  const webSocket = ref()

  const frameInterruptAlarmData = ref<FrameInterruptAlarmTableRow[]>([])

  const ingestFrameInterruptRows = (rows: FrameInterruptAlarmTableRow[]) => {
    const meaningful = rows.filter(
      (r) => r.satelliteModel || r.starName || r.frameAlarmContent
    )
    if (!meaningful.length) {
      return
    }
    for (const row of meaningful) {
      frameInterruptAlarmData.value.unshift(row)
    }
    const uniqueMap = new Map<string, FrameInterruptAlarmTableRow>()
    frameInterruptAlarmData.value.forEach((item) => {
      const key = `${item.satelliteModel}|${item.starName}|${item.frameAlarmContent}`
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, item)
      }
    })
    frameInterruptAlarmData.value = Array.from(uniqueMap.values()).slice(0, 20)
  }

  const onWSMessage = (raw: unknown) => {
    if (raw == null || raw === 'success') {
      return
    }

    if (raw && typeof raw === 'object' && 'type' in raw) {
      const o = raw as Record<string, unknown>
      if (
        Number(o.type) !==
        FrameInterruptSubscribeType.ParameterInterpretationRule
      ) {
        return
      }
      const inner = o.data ?? o.list ?? o.records ?? o.rows
      const payload = inner ?? raw
      const arr = extractPayloadArray(payload)
      if (arr?.length) {
        const rows = arr
          .filter((x) => x && typeof x === 'object')
          .map((x) => normalizeFrameInterruptRow(x as Record<string, unknown>))
        ingestFrameInterruptRows(rows)
      }
      return
    }

    const arr = extractPayloadArray(raw)
    if (!arr?.length || isSurveillanceRow(arr[0])) {
      return
    }

    const frameRows = arr
      .filter((x) => x && typeof x === 'object')
      .map((x) => normalizeFrameInterruptRow(x as Record<string, unknown>))
    ingestFrameInterruptRows(frameRows)
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    () => checkedSatellite.value,
    () => {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        reconnectSocket()
      }, 300)
    }
  )

  const reconnectSocket = () => {
    frameInterruptAlarmData.value = []

    const params = checkedSatellite.value.join(',')
    if (!params) {
      return
    }

    const ws = webSocket.value as
      | { sendMessage?: (m: WebSocketMessage) => void }
      | undefined
      | null
    ws?.sendMessage?.({
      type: FrameInterruptSubscribeType.ParameterInterpretationRule,
      params,
    })
  }

  onMounted(() => {
    reconnectSocket()
  })

  onBeforeUnmount(() => {
    webSocket.value?.safeClose()
  })

  return {
    frameInterruptAlarmData,
    onWSMessage,
    reconnectSocket,
    webSocket,
  }
}
