export type SparklineRawPoint = Array<string | number | null | undefined>

export interface SparklinePayload {
  values: number[]
}

export interface SparklineSvgOptions {
  width?: number
  height?: number
  color?: string
  minLineValue?: number
  maxLineValue?: number
}

const DEFAULT_SPARKLINE_WIDTH = 170
const DEFAULT_SPARKLINE_HEIGHT = 40

const toFiniteNumber = (value: unknown): number | undefined => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : undefined
}

const downsampleValuesLttb = (values: number[], threshold: number): number[] => {
  const len = values.length
  if (len <= threshold) return values

  const sampled: number[] = [values[0]]
  const bucketSize = (len - 2) / (threshold - 2)
  let prevIndex = 0

  for (let i = 1; i < threshold - 1; i++) {
    const bucketStart = Math.floor((i - 1) * bucketSize) + 1
    const bucketEnd = Math.min(Math.floor(i * bucketSize) + 1, len - 1)
    const nextBucketEnd = Math.min(
      Math.floor((i + 1) * bucketSize) + 1,
      len - 1
    )

    let avgX = 0
    let avgY = 0
    const nextCount = nextBucketEnd - bucketEnd || 1

    for (let j = bucketEnd; j < nextBucketEnd; j++) {
      avgX += j
      avgY += values[j] || 0
    }

    avgX /= nextCount
    avgY /= nextCount

    const prevX = prevIndex
    const prevY = values[prevIndex] || 0
    let maxArea = -1
    let maxIndex = bucketStart

    for (let j = bucketStart; j < bucketEnd; j++) {
      const currY = values[j] || 0
      const area = Math.abs(
        (prevX - avgX) * (currY - prevY) - (prevX - j) * (avgY - prevY)
      )
      if (area > maxArea) {
        maxArea = area
        maxIndex = j
      }
    }

    sampled.push(values[maxIndex] || 0)
    prevIndex = maxIndex
  }

  sampled.push(values[len - 1] || 0)
  return sampled
}

export const buildSparklinePayload = (
  rawPoints?: SparklineRawPoint[],
  threshold = 60
): SparklinePayload | undefined => {
  if (!rawPoints?.length) return undefined

  const values: number[] = []
  for (const point of rawPoints) {
    const value = toFiniteNumber(point?.[1])
    if (value !== undefined) values.push(value)
  }

  if (!values.length) return undefined

  return {
    values: downsampleValuesLttb(values, threshold),
  }
}

export const buildSparklineSvgMarkup = (
  values: number[],
  options: SparklineSvgOptions = {}
): string => {
  if (!values.length) return ''

  const width = options.width ?? DEFAULT_SPARKLINE_WIDTH
  const height = options.height ?? DEFAULT_SPARKLINE_HEIGHT
  const color = options.color ?? '#2f8cff'
  const left = 4
  const right = 4
  const top = 4
  const bottom = 4
  const usableWidth = Math.max(width - left - right, 1)
  const usableHeight = Math.max(height - top - bottom, 1)

  const rangeCandidates = [...values]
  if (Number.isFinite(options.minLineValue)) {
    rangeCandidates.push(options.minLineValue as number)
  }
  if (Number.isFinite(options.maxLineValue)) {
    rangeCandidates.push(options.maxLineValue as number)
  }

  let min = Math.min(...rangeCandidates)
  let max = Math.max(...rangeCandidates)
  if (min === max) {
    const pad = Math.max(Math.abs(min) * 0.1, 1)
    min -= pad
    max += pad
  }

  const valueToY = (value: number) => {
    const ratio = (value - min) / (max - min || 1)
    return top + usableHeight - ratio * usableHeight
  }

  const points = values.map((value, index) => {
    const x =
      left +
      (values.length === 1
        ? usableWidth / 2
        : (usableWidth * index) / (values.length - 1))
    const y = valueToY(value)
    return [x, y] as const
  })

  const linePath = points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
    )
    .join(' ')

  const areaPath = `${linePath} L${(
    left + usableWidth
  ).toFixed(2)},${(top + usableHeight).toFixed(2)} L${left.toFixed(2)},${(
    top + usableHeight
  ).toFixed(2)} Z`

  const buildThresholdLine = (value: number | undefined, stroke: string) => {
    if (!Number.isFinite(value)) return ''
    const y = valueToY(value as number).toFixed(2)
    return `<line x1="${left}" y1="${y}" x2="${left + usableWidth}" y2="${y}" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 2" />`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><defs><linearGradient id="sparkline-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.22" /><stop offset="100%" stop-color="${color}" stop-opacity="0.04" /></linearGradient></defs>${buildThresholdLine(options.maxLineValue, '#2f8cff')}${buildThresholdLine(options.minLineValue, '#f56c6c')}<path d="${areaPath}" fill="url(#sparkline-gradient)" /><path d="${linePath}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>`
}
