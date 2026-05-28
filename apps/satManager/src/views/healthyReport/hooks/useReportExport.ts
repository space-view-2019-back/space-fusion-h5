import * as echarts from 'echarts'
import type { ParamReportDetailVO } from '@satManager/api/generated/sat-basic/models/param-report-detail-vo'
import HTMLtoDOCX from 'html-to-docx'

import { ElMessage } from 'element-plus'

import type { ReportResultParam, ReportResultSummary } from '../types'

const TABLE_STYLE = `
<style>
  body { font-family: "Microsoft YaHei", "SimSun", Arial, sans-serif; padding: 20px; }
  h2 { text-align: center; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #d0d3d9; padding: 8px 12px; text-align: center; }
  th { background-color: #f5f7fa; color: #333; font-weight: 600; }
  .tag-normal { background-color: #e1f3d8; color: #67c23a; padding: 2px 8px; border-radius: 3px; font-size: 12px; }
  .tag-abnormal { background-color: #fde2e2; color: #f56c6c; padding: 2px 8px; border-radius: 3px; font-size: 12px; }
  .analysis-text { text-align: left; font-size: 13px; line-height: 1.6; }
  .curve-img { width: 160px; height: 68px; }
</style>
`

interface CurveImageMap {
  [paramName: string]: string
}

/** 临时渲染 ECharts mini 图并获取 base64 */
function generateCurveImages(
  params: ReportResultParam[],
  months: string[]
): CurveImageMap {
  const images: CurveImageMap = {}
  const container = document.createElement('div')
  container.style.width = '160px'
  container.style.height = '68px'
  container.style.position = 'absolute'
  container.style.left = '-9999px'
  document.body.appendChild(container)

  for (const param of params) {
    const chart = echarts.init(container)
    chart.setOption({
      grid: { left: 4, right: 4, top: 6, bottom: 14 },
      xAxis: {
        type: 'category',
        data: months,
        axisLine: { lineStyle: { color: '#d9e3f1' } },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 9,
          color: '#5a6880',
          interval: 0,
          formatter: (val: string) => val.slice(5),
        },
      },
      yAxis: { type: 'value', show: false },
      series: [
        {
          type: 'line',
          data: param.curveData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          lineStyle: { width: 2, color: param.curveColor },
          itemStyle: { color: param.curveColor },
        },
      ],
      tooltip: { show: false },
      animation: false,
    })
    images[param.name] = chart.getDataURL({ type: 'png', pixelRatio: 2 })
    chart.dispose()
  }

  document.body.removeChild(container)
  return images
}

/** 生成报表 HTML */
export function generateReportHtml(
  report: ParamReportDetailVO | null,
  params: ReportResultParam[],
  summary: ReportResultSummary,
  months: string[],
  curveImages?: CurveImageMap
): string {
  const reportName = report?.reportName || '健康报表'
  const paramCount = params.length

  // 构建表头
  const headerCells = [
    '<th style="min-width:260px">参数名称</th>',
    '<th style="width:180px">参数曲线</th>',
    '<th style="width:110px">统计类型</th>',
    ...months.map((m) => `<th style="min-width:110px">${m}</th>`),
  ]
  const headerRow = `<tr>${headerCells.join('')}</tr>`

  // 构建参数区域行（每组3行：平均值、最大值、最小值）
  const paramRows: string[] = []
  for (let i = 0; i < paramCount; i++) {
    const param = params[i]
    const curveImg = curveImages?.[param.name]
      ? `<img class="curve-img" src="${curveImages[param.name]}" />`
      : '--'

    // 第1行：参数名称 rowspan=3，曲线 rowspan=3，平均值
    paramRows.push(`<tr>
      <td rowspan="3">${param.name}</td>
      <td rowspan="3">${curveImg}</td>
      <td>平均值</td>
      ${months.map((_, idx) => `<td>${param.avg[idx] ?? '--'}</td>`).join('')}
    </tr>`)

    // 第2行：最大值
    paramRows.push(`<tr>
      <td>最大值</td>
      ${months.map((_, idx) => `<td>${param.max[idx] ?? '--'}</td>`).join('')}
    </tr>`)

    // 第3行：最小值
    paramRows.push(`<tr>
      <td>最小值</td>
      ${months.map((_, idx) => `<td>${param.min[idx] ?? '--'}</td>`).join('')}
    </tr>`)
  }

  // 构建汇总区域行
  // 异常参数行：参数名称、曲线、统计类型 colspan=3
  const abnormalParamsRow = `<tr>
    <td colspan="3">异常参数</td>
    ${months.map((_, idx) => `<td>${summary.abnormalParams[idx] ?? '--'}</td>`).join('')}
  </tr>`

  // 结论行
  const conclusionCells = months.map((_, idx) => {
    const val = summary.conclusions[idx] ?? '--'
    const cls = val === '正常' ? 'tag-normal' : 'tag-abnormal'
    return `<td><span class="${cls}">${val}</span></td>`
  })
  const conclusionsRow = `<tr>
    <td colspan="3">结论</td>
    ${conclusionCells.join('')}
  </tr>`

  // 异常结果分析行：参数名称 colspan=3，所有月列合并
  const analysisRow = `<tr>
    <td colspan="3">异常结果分析</td>
    <td colspan="${months.length}" class="analysis-text">${summary.abnormalAnalysis || '--'}</td>
  </tr>`

  const tableHtml = `<table>
    ${headerRow}
    ${paramRows.join('')}
    ${abnormalParamsRow}
    ${conclusionsRow}
    ${analysisRow}
  </table>`

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${reportName}</title>${TABLE_STYLE}</head>
<body>
  <h2>${reportName}</h2>
  ${tableHtml}
</body>
</html>`
}

/** 导出 HTML 文件 */
export async function exportAsHtml(
  report: ParamReportDetailVO | null,
  params: ReportResultParam[],
  summary: ReportResultSummary,
  months: string[]
): Promise<void> {
  const curveImages = generateCurveImages(params, months)
  const html = generateReportHtml(report, params, summary, months, curveImages)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  downloadBlob(blob, buildFileName(report, 'html'))
  ElMessage.success('HTML 导出成功')
}

/** 导出 Word 文件 */
export async function exportAsWord(
  report: ParamReportDetailVO | null,
  params: ReportResultParam[],
  summary: ReportResultSummary,
  months: string[]
): Promise<void> {
  const curveImages = generateCurveImages(params, months)
  const html = generateReportHtml(report, params, summary, months, curveImages)
  try {
    const docxBlob = await HTMLtoDOCX(html, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
    })
    downloadBlob(docxBlob as Blob, buildFileName(report, 'docx'))
    ElMessage.success('Word 导出成功')
  } catch (e) {
    console.error('Word 导出失败:', e)
    ElMessage.error('Word 导出失败，请尝试导出 HTML')
  }
}

function buildFileName(
  report: ParamReportDetailVO | null,
  ext: 'html' | 'docx'
): string {
  const name = report?.reportName || '健康报表'
  const ts = new Date().toISOString().slice(0, 10)
  return `${name}_${ts}.${ext}`
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
