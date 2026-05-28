import { createApp, h, nextTick, ref } from 'vue'

import CurveChart from '../components/CurveChart.vue'

export type CurveChartExportProps = {
  paramDataList?: Array<Array<string | number | null | undefined>>
  maxValue?: number
  minValue?: number
  maxViewValue?: number
  minViewValue?: number
  color?: string
  paramName?: string
}

const EXPORT_SIZE = { width: 340, height: 80 }
const FULL_EXPORT_SIZE = { width: 720, height: 320 }

/** SVG 字符串转 PNG 字节数组（供 docx ImageRun 使用） */
export const svgMarkupToPngBytes = async (
  svgMarkup: string,
  width = EXPORT_SIZE.width,
  height = EXPORT_SIZE.height
): Promise<Uint8Array> => {
  const svgText = svgMarkup.replace(
    /<svg\b/,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"`
  )
  const svgBlob = new Blob([svgText], {
    type: 'image/svg+xml;charset=utf-8',
  })
  const url = URL.createObjectURL(svgBlob)
  const image = new Image()

  return new Promise<Uint8Array>((resolve, reject) => {
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(image, 0, 0, width, height)
        URL.revokeObjectURL(url)

        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Canvas toBlob 失败'))
            return
          }
          blob
            .arrayBuffer()
            .then((buf) => resolve(new Uint8Array(buf)))
            .catch(reject)
        }, 'image/png')
      } catch (error) {
        URL.revokeObjectURL(url)
        reject(error)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('曲线图片转换失败'))
    }
    image.src = url
  })
}

const dataUrlToPngBytes = async (dataUrl: string): Promise<Uint8Array> => {
  const [meta, payload = ''] = dataUrl.split(',', 2)
  if (!meta || !payload) throw new Error('无效的图片 dataURL')

  const isBase64 = /;base64/i.test(meta)
  const binary = isBase64 ? atob(payload) : decodeURIComponent(payload)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/**
 * 离屏渲染 CurveChart（ECharts SVG），再转为 PNG 供 Word 嵌入
 */
export const exportCurveToPngBytes = async (
  chartProps: CurveChartExportProps,
  options: {
    size?: { width: number; height: number }
    sparkline?: boolean
    mode?: 'svg' | 'png'
  } = {}
): Promise<Uint8Array | null> => {
  if (!chartProps.paramDataList?.length) return null
  const { size = EXPORT_SIZE, sparkline = true, mode = 'svg' } = options

  const host = document.createElement('div')
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${size.width}px;height:${size.height}px;overflow:hidden;pointer-events:none;visibility:hidden`
  document.body.appendChild(host)

  const chartRef = ref<InstanceType<typeof CurveChart> | null>(null)

  const app = createApp({
    setup() {
      return () =>
        h(CurveChart, {
          ref: chartRef,
          ...chartProps,
          sparkline,
          renderer: mode === 'png' ? 'canvas' : 'svg',
          height: `${size.height}px`,
        })
    },
  })

  app.mount(host)

  try {
    await nextTick()
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    })
    await new Promise((r) => setTimeout(r, 80))

    chartRef.value?.resize?.()
    await new Promise((r) => setTimeout(r, 40))

    if (mode === 'png') {
      const pngDataUrl = chartRef.value?.getExportPngDataUrl?.()
      if (!pngDataUrl) return null
      return await dataUrlToPngBytes(pngDataUrl)
    }

    const svgMarkup = chartRef.value?.getExportSvgMarkup?.()
    if (!svgMarkup) return null

    return await svgMarkupToPngBytes(svgMarkup, size.width, size.height)
  } finally {
    app.unmount()
    document.body.removeChild(host)
  }
}

export const exportSparklineToPngBytes = async (
  chartProps: CurveChartExportProps,
  size = EXPORT_SIZE
) => exportCurveToPngBytes(chartProps, { size, sparkline: true, mode: 'svg' })

export const exportFullCurveToPngBytes = async (
  chartProps: CurveChartExportProps,
  size = FULL_EXPORT_SIZE
) =>
  exportCurveToPngBytes(chartProps, {
    size,
    sparkline: false,
    mode: 'png',
  })
