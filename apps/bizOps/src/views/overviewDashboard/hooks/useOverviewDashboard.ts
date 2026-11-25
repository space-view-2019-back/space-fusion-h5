import { computed, ref } from 'vue'

import { useThemeTokens } from '@/hooks/useThemeTokens'
import type {
  ProjectItem,
  ProjectStatus,
  ProjectType,
  WarnLevel,
} from '@/mock/projects'
import { projects } from '@/mock/projects'
import { riskLevelLabels, risks } from '@/mock/risks'
import { execRate, formatWan, receiveRate } from '@/utils/project'

import {
  baseDate,
  cashflowPoints,
  contracts,
  financeRows,
  financeSyncTime,
  historyStart,
  monthlyStats,
} from '../mock'
import {
  formatDay,
  isInRange,
  monthInRange,
  monthLabel,
  PERIOD_OPTIONS,
  periodLabel,
  periodRange,
} from '../utils/period'
import type { PeriodKey } from '../utils/period'
import { rangeStats } from '../utils/stats'
import type { KpiItem, ListTarget, ProjectFilter, RangeStats } from './types'

/** 预警级别对应的展示文案 */
const warnText: Record<WarnLevel, string> = {
  danger: '超支',
  warn: '预警',
  paused: '暂停',
  normal: '正常',
}

const typeLabels: Record<ProjectType, string> = {
  正式: '签约转化',
  开拓: '市场开拓',
}

export const useOverviewDashboard = () => {
  /** 图表配色：Canvas 拿不到 CSS 变量，运行时解析成真实色值 */
  const tokens = useThemeTokens([
    '--chart-1',
    '--chart-2',
    '--chart-3',
    '--chart-4',
    '--chart-5',
    '--chart-text',
    '--chart-title',
    '--chart-subtitle',
    '--chart-axis',
    '--chart-split',
    '--chart-border',
  ])

  /** 统计周期 */
  const period = ref<PeriodKey>('year')

  /** 自定义区间，默认与本年一致 */
  const customRange = ref<[string, string]>([
    `${baseDate.slice(0, 4)}-01-01`,
    baseDate,
  ])

  /** 当前周期的统计区间 */
  const range = computed(() => {
    const key = period.value
    if (key === 'custom') {
      return { start: customRange.value[0], end: customRange.value[1] }
    }
    return periodRange(key, baseDate, historyStart)
  })

  /** 日期是否落在当前周期区间内 */
  const inPeriod = (date: string) => isInRange(date, range.value)

  /** 当前周期的数据汇总 */
  const periodStats = computed<RangeStats>(() =>
    rangeStats(monthlyStats, cashflowPoints, range.value)
  )

  /** 当前周期名称，自定义区间显示起止日期 */
  const currentPeriodLabel = computed(() => {
    const key = period.value
    if (key === 'custom') {
      return `${customRange.value[0]} ~ ${customRange.value[1]}`
    }
    return periodLabel(key)
  })

  /** 页头周期说明，固定周期带数据截止日 */
  const periodHint = computed(() =>
    period.value === 'custom'
      ? currentPeriodLabel.value
      : `${currentPeriodLabel.value} · 截至 ${baseDate}`
  )

  /** 自定义区间只能选在数据起止之间 */
  const disabledDate = (date: Date): boolean => {
    const day = formatDay(date)
    return day < historyStart || day > baseDate
  }

  /** 开拓→签约转换率 */
  const conversionRate = computed(() => {
    const { converted, total } = periodStats.value.explore
    return Math.round((converted / total) * 1000) / 10
  })

  /** 区间内到款率 */
  const receiveRatePercent = computed(() => {
    const { contractTotal, receivedTotal } = periodStats.value
    return Math.round((receivedTotal / contractTotal) * 1000) / 10
  })

  /** 区间内的风险清单 */
  const periodRisks = computed(() =>
    risks.filter((r) => inPeriod(r.raisedDate))
  )

  /** 区间内触发的风险项目数 */
  const riskCount = computed(() => periodRisks.value.length)

  /** 区间内的月度现金流 */
  const cashflow = computed(() =>
    cashflowPoints.filter((p) => monthInRange(p.date.slice(0, 7), range.value))
  )

  /** 项目清单筛选条件 */
  const projectTarget = (
    type?: ProjectType,
    status?: ProjectStatus,
    keyword?: string
  ): ListTarget => ({
    kind: 'project',
    filter: { type, status, keyword },
  })

  /** 风险清单筛选条件 */
  const riskTarget = (keyword?: string): ListTarget => ({
    kind: 'risk',
    filter: { keyword },
  })

  const kpis = computed<KpiItem[]>(() => {
    const { formal, explore, contractTotal, receivedTotal, planReceive } =
      periodStats.value

    return [
      {
        key: 'formal',
        label: '签约在研',
        value: formal.active,
        sub: `暂停 ${formal.paused}`,
        target: projectTarget('正式', '进行中'),
      },
      {
        key: 'explore',
        label: '开拓在运行',
        value: explore.running,
        sub: `初步立项 ${explore.preliminary}`,
        target: projectTarget('开拓', '运行中'),
      },
      {
        key: 'rate',
        label: '开拓→签约转换率',
        value: `${conversionRate.value}%`,
        sub: `转签约 ${explore.converted} / 开拓总数 ${explore.total}`,
        target: projectTarget('开拓'),
      },
      {
        key: 'contract',
        label: '合同总金额',
        value: formatWan(contractTotal),
        sub: '区间新签 · 收款合同口径',
        target: { kind: 'contract', filter: {} },
      },
      {
        key: 'received',
        label: '已到款',
        value: formatWan(receivedTotal),
        sub: `到款率 ${receiveRatePercent.value}%`,
        target: { kind: 'contract', filter: {} },
      },
      {
        key: 'plan',
        label: '预计到款',
        value: formatWan(planReceive),
        sub: `区间已到 ${formatWan(receivedTotal)}`,
        target: { kind: 'contract', filter: {} },
      },
      {
        key: 'expense',
        label: '财经支出合计',
        value: formatWan(periodStats.value.financeExpenseTotal),
        sub: '区间发生 · 余额口径 · 财务系统',
        target: { kind: 'finance', filter: {} },
      },
      {
        key: 'risk',
        label: '预算风险项目',
        value: riskCount.value,
        sub: '超阈值 + 已超支',
        danger: true,
        target: riskTarget(),
      },
    ]
  })

  const pieOption = computed(() => ({
    color: [tokens.value['--chart-1'], tokens.value['--chart-4']],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '52%'],
        label: {
          color: tokens.value['--chart-text'],
          formatter: '{b}\n{d}%',
          fontSize: 11,
        },
        data: [
          { name: '已到款', value: periodStats.value.receivedTotal },
          {
            name: '未到款',
            value:
              periodStats.value.contractTotal - periodStats.value.receivedTotal,
          },
        ],
      },
    ],
  }))

  const yearPieOption = computed(() => ({
    color: [tokens.value['--chart-2'], tokens.value['--chart-3']],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '68%'],
        label: {
          color: tokens.value['--chart-text'],
          formatter: '{b}\n{c}万',
          fontSize: 11,
        },
        data: [
          { name: '已到款', value: periodStats.value.receivedTotal },
          { name: '预计到款', value: periodStats.value.planReceive },
        ],
      },
    ],
  }))

  const cashOption = computed(() => {
    const points = cashflow.value
    const multiYear = new Set(points.map((p) => p.date.slice(0, 4))).size > 1

    return {
      color: [tokens.value['--chart-1'], tokens.value['--chart-3']],
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['到款实绩', '财经支出'],
        textStyle: { color: tokens.value['--chart-text'] },
        top: 0,
      },
      grid: { left: 40, right: 16, top: 36, bottom: 28 },
      xAxis: {
        type: 'category',
        data: points.map((p) => monthLabel(p.date, multiYear)),
        axisLabel: { color: tokens.value['--chart-text'] },
        axisLine: { lineStyle: { color: tokens.value['--chart-axis'] } },
      },
      yAxis: {
        type: 'value',
        name: '万元',
        nameTextStyle: { color: tokens.value['--chart-text'] },
        axisLabel: { color: tokens.value['--chart-text'] },
        splitLine: { lineStyle: { color: tokens.value['--chart-split'] } },
      },
      series: [
        {
          name: '到款实绩',
          type: 'bar',
          barWidth: 12,
          data: points.map((p) => p.receive),
        },
        {
          name: '财经支出',
          type: 'line',
          smooth: true,
          data: points.map((p) => p.expense),
        },
      ],
    }
  })

  /** 分类占比环形图配置 */
  const makeCategoryPieOption = (
    title: string,
    data: { name: string; value: number }[],
    colors: string[]
  ) => {
    const total = data.reduce((s, d) => s + d.value, 0)
    return {
      color: colors,
      tooltip: { trigger: 'item', formatter: '{b}: {c}（{d}%）' },
      title: {
        text: String(total),
        subtext: title,
        left: 'center',
        top: '32%',
        textStyle: {
          color: tokens.value['--chart-title'],
          fontSize: 22,
          fontWeight: 700,
        },
        subtextStyle: {
          color: tokens.value['--chart-subtitle'],
          fontSize: 11,
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['44%', '64%'],
          center: ['50%', '46%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderColor: tokens.value['--chart-border'],
            borderWidth: 2,
          },
          label: {
            color: tokens.value['--chart-text'],
            formatter: '{b} {c}',
            fontSize: 11,
          },
          labelLine: {
            length: 10,
            length2: 8,
            lineStyle: { color: tokens.value['--chart-text'] },
          },
          data,
        },
      ],
    }
  }

  const exploreCategoryOption = computed(() =>
    makeCategoryPieOption('开拓项目', periodStats.value.exploreCategory, [
      tokens.value['--chart-1'],
      tokens.value['--chart-2'],
      tokens.value['--chart-3'],
      tokens.value['--chart-4'],
    ])
  )

  const formalCategoryOption = computed(() =>
    makeCategoryPieOption('签约项目', periodStats.value.formalCategory, [
      tokens.value['--chart-1'],
      tokens.value['--chart-2'],
      tokens.value['--chart-3'],
      tokens.value['--chart-4'],
      tokens.value['--chart-5'],
    ])
  )

  /** 区间内在研项目一览：签约「进行中」+ 开拓「运行中」 */
  const focusProjects = computed(() =>
    [...projects]
      .filter(
        (p) =>
          inPeriod(p.startDate) &&
          (p.status === '进行中' || p.status === '运行中')
      )
      .sort((a, b) => {
        const rank = { danger: 0, warn: 1, paused: 2, normal: 3 }
        return rank[a.warn] - rank[b.warn]
      })
  )

  /** 清单弹窗 */
  const listVisible = ref(false)
  const listTarget = ref<ListTarget>({ kind: 'project', filter: {} })

  const listTitle = computed(() => {
    const { kind, filter } = listTarget.value
    const suffix = ` · ${currentPeriodLabel.value}`
    if (kind === 'contract') return `合同与收付款清单${suffix}`
    if (kind === 'finance') return `财经支出清单${suffix}`
    if (kind === 'risk') {
      return filter.keyword
        ? `风险清单 · ${filter.keyword}${suffix}`
        : `风险清单${suffix}`
    }
    const parts = [filter.type, filter.status].filter(Boolean)
    return parts.length
      ? `项目清单 · ${parts.join(' / ')}${suffix}`
      : `项目清单${suffix}`
  })

  const listColumns = computed<string[]>(() => {
    const { kind } = listTarget.value
    if (kind === 'contract') {
      return ['项目', '类型', '金额(万)', '已到款(万)', '已付款(万)', '状态']
    }
    if (kind === 'finance') {
      return ['项目', '科目', '期初(万)', '本期(万)', '余额(万)', '同步时间']
    }
    if (kind === 'risk') {
      return ['项目', '风险指标', '级别', '原因']
    }
    return [
      '项目名称',
      '代号',
      '类型',
      '状态',
      '负责人',
      '预算执行率',
      '合同额(万)',
      '到款率',
      '财经余额(万)',
    ]
  })

  const filterProjects = (filter: ProjectFilter): ProjectItem[] =>
    projects.filter((p) => {
      if (!inPeriod(p.startDate)) return false
      if (filter.type && p.type !== filter.type) return false
      if (filter.status && p.status !== filter.status) return false
      if (filter.keyword && p.name !== filter.keyword) return false
      return true
    })

  const listRows = computed<Record<string, string | number>[]>(() => {
    const { kind, filter } = listTarget.value
    if (kind === 'contract') {
      return contracts
        .filter((c) => inPeriod(c.signDate))
        .map((c) => ({
          项目: c.project,
          类型: c.type,
          '金额(万)': c.amount,
          '已到款(万)': c.received ?? '—',
          '已付款(万)': c.paid ?? '—',
          状态: c.status,
        }))
    }
    if (kind === 'finance') {
      return financeRows
        .filter((f) => inPeriod(f.occurDate))
        .map((f) => ({
          项目: f.project,
          科目: f.subject,
          '期初(万)': f.opening,
          '本期(万)': f.period,
          '余额(万)': f.balance,
          同步时间: f.syncTime,
        }))
    }
    if (kind === 'risk') {
      return risks
        .filter(
          (r) =>
            inPeriod(r.raisedDate) &&
            (!filter.keyword || r.projectName === filter.keyword)
        )
        .map((r) => ({
          项目: r.projectName,
          风险指标: r.metric,
          级别: riskLevelLabels[r.level],
          原因: r.reason,
        }))
    }
    return filterProjects(filter).map((p) => ({
      项目名称: p.name,
      代号: p.code,
      类型: p.type,
      状态: p.status,
      负责人: p.owner,
      预算执行率: execRate(p) == null ? '未建预算' : `${execRate(p)}%`,
      '合同额(万)': p.contractAmount || '—',
      到款率: p.contractAmount ? `${receiveRate(p)}%` : '—',
      '财经余额(万)': p.financeBalance,
    }))
  })

  /** 打开清单弹窗 */
  const openList = (target: ListTarget) => {
    listTarget.value = target
    listVisible.value = true
  }

  return {
    period,
    periodOptions: PERIOD_OPTIONS,
    customRange,
    periodHint,
    disabledDate,
    financeSyncTime,
    warnText,
    typeLabels,
    conversionRate,
    periodStats,
    periodRisks,
    kpis,
    pieOption,
    yearPieOption,
    cashOption,
    exploreCategoryOption,
    formalCategoryOption,
    focusProjects,
    listVisible,
    listTitle,
    listColumns,
    listRows,
    openList,
    projectTarget,
    riskTarget,
  }
}
