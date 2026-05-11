export type MockCurvePoint = [string, string, null]

export interface MockWsPacket {
  insertTime: string
  satelliteTime: string
  paramDataList: Array<{
    paramId: string
    paramValue: string
    rawValue: string
  }>
}

export const mockCurveData: MockCurvePoint[] = [
  ['2026-04-30 10:00:00', '10.0', null],
  ['2026-04-30 10:05:00', '25.5', null],
  ['2026-04-30 10:10:00', '18.2', null],
  ['2026-04-30 10:15:00', '40.0', null],
  ['2026-04-30 10:20:00', '32.7', null],
  ['2026-04-30 10:25:00', '55.1', null],
  ['2026-04-30 10:30:00', '22.3', null],
  ['2026-04-30 10:35:00', '48.9', null],
  ['2026-04-30 10:40:00', '35.6', null],
  ['2026-04-30 10:45:00', '60.0', null],
  ['2026-04-30 10:50:00', '28.4', null],
  ['2026-04-30 10:55:00', '52.2', null],
  ['2026-04-30 11:00:00', '15.7', null],
]

function formatDateTime(date: Date) {
  const yyyy = date.getFullYear()
  const MM = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const HH = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`
}

/**
 * 模拟后端 WebSocket 每秒推送一条参数数据
 * - 按 mockCurveData 的值循环推送
 * - 时间戳使用当前时间，便于实时窗口联调
 */
export function startMockCurveWsPush(
  onMessage: (packet: MockWsPacket) => void,
  options?: {
    paramId?: string
    intervalMs?: number
  }
) {
  const intervalMs = options?.intervalMs ?? 1000
  const paramId = options?.paramId ?? 'mock-param-id'
  let idx = 0

  const timer = window.setInterval(() => {
    const value = mockCurveData[idx % mockCurveData.length]?.[1] ?? '0'
    const nowText = formatDateTime(new Date())
    onMessage({
      insertTime: nowText,
      satelliteTime: nowText,
      paramDataList: [
        {
          paramId,
          paramValue: value,
          rawValue: value,
        },
      ],
    })
    idx += 1
  }, intervalMs)

  return () => {
    window.clearInterval(timer)
  }
}
