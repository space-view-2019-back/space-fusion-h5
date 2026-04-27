/**
 * 遥测帧监视 Mock 数据
 */
import type { FrameMonitorResponse } from './useTable'

/**
 * 生成随机十六进制值（生成较大数值范围，方便图表展示）
 * @param length 十六进制字符串长度
 */
const generateHexValue = (length: number = 2): string => {
  // 生成 10-255 范围的数值，确保图表柱状有明显高度差异
  const min = 16 // 最小值 0x10 = 16
  const max = 255 // 最大值 0xFF = 255
  const value = Math.floor(Math.random() * (max - min + 1)) + min
  return value.toString(16).toUpperCase().padStart(length, '0')
}

/**
 * 生成帧数据列标题
 * @param count 列数量
 */
export const generateFrameTitles = (count: number = 100): string[] => {
  return Array.from({ length: count }, (_, i) => `W${i}`)
}

/**
 * 生成单行帧数据（二维数组格式）
 * @param columnCount 列数量
 * @param hexLength 十六进制值长度
 */
export const generateFrameRow = (
  columnCount: number = 100,
  hexLength: number = 2
): string[] => {
  return Array.from({ length: columnCount }, () => generateHexValue(hexLength))
}

/**
 * 生成多行帧数据（二维数组格式）
 * @param rowCount 行数量
 * @param columnCount 列数量
 * @param hexLength 十六进制值长度
 */
export const generateFrameData = (
  rowCount: number = 50,
  columnCount: number = 100,
  hexLength: number = 2
): string[][] => {
  return Array.from({ length: rowCount }, () =>
    generateFrameRow(columnCount, hexLength)
  )
}

/**
 * 生成完整的遥测帧监视响应数据
 * @param rowCount 行数量
 * @param columnCount 列数量
 */
export const generateMockFrameResponse = (
  rowCount: number = 50,
  columnCount: number = 100
): FrameMonitorResponse => {
  return {
    title: generateFrameTitles(columnCount),
    data: generateFrameData(rowCount, columnCount),
  }
}

/**
 * 默认 Mock 数据配置
 */
export const DEFAULT_MOCK_CONFIG = {
  rowCount: 50, // 默认生成50行数据
  columnCount: 10, // 默认100列（W0-W99）
  hexLength: 2, // 默认2位十六进制
}

/**
 * 获取默认 Mock 数据
 */
export const getDefaultMockData = (): FrameMonitorResponse => {
  return generateMockFrameResponse(
    DEFAULT_MOCK_CONFIG.rowCount,
    DEFAULT_MOCK_CONFIG.columnCount
  )
}
