export interface NormalizeCurveOptions {
  min?: number
  max?: number
  centerWhenFlat?: number
}

function clamp(value: number, min: number, max: number) {
  if (value < min) return min
  if (value > max) return max
  return value
}

/**
 * 单条曲线 Min-Max 归一化（映射到 0~100）
 * 公式：((val - min) / (max - min)) * 100
 *
 * 边界规则：
 * - max === min 时，统一返回 centerWhenFlat（默认 50）
 * - val 超出 [min, max] 时先钳位，再归一化
 * - null / 非数值保持 null
 */
export function normalizeSingleCurveToPercent(
  values: Array<number | null>,
  options: NormalizeCurveOptions = {}
): Array<number | null> {
  const valid = values.filter((v): v is number => v !== null && Number.isFinite(v))
  if (!valid.length) return values.map(() => null)

  const min = Number.isFinite(options.min as number)
    ? (options.min as number)
    : Math.min(...valid)
  const max = Number.isFinite(options.max as number)
    ? (options.max as number)
    : Math.max(...valid)
  const center = Number.isFinite(options.centerWhenFlat as number)
    ? (options.centerWhenFlat as number)
    : 50

  if (max === min) {
    return values.map((v) =>
      v === null || !Number.isFinite(v) ? null : Number(center.toFixed(4))
    )
  }

  return values.map((v) => {
    if (v === null || !Number.isFinite(v)) return null
    const bounded = clamp(v, min, max)
    const normalized = ((bounded - min) / (max - min)) * 100
    return Number(normalized.toFixed(4))
  })
}
