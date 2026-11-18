import { computed, ref } from 'vue'

import type {
  ProjectItem,
  ProjectStatus,
  ProjectType,
  WarnLevel,
} from '@/mock/projects'
import { projects } from '@/mock/projects'
import { execRate, formatWan, receiveRate } from '@/utils/project'

import {
  contractPie,
  contracts,
  exploreCategoryPie,
  exploreStats,
  financeRows,
  formalCategoryPie,
  formalStats,
  monthlyCashflow,
  overviewKpi,
  risks,
  yearReceiveParts,
} from '../mock'
import type { KpiItem, ListTarget, ProjectFilter } from './types'

/** 预警级别对应的展示文案 */
const warnText: Record<WarnLevel, string> = {
  danger: '超支',
  warn: '预警',
  paused: '暂停',
  normal: '正常',
}

export const useOverviewDashboard = () => {
  /** 统计周期 */
  const period = ref('year')

  /** 开拓→正式转换率 */
  const conversionRate = computed(
    () => Math.round((exploreStats.converted / exploreStats.total) * 1000) / 10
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

  const kpis = computed<KpiItem[]>(() => [
    {
      key: 'formal',
      label: '正式在研',
      value: overviewKpi.formalActive,
      sub: `暂停 ${overviewKpi.formalPaused}`,
      target: projectTarget('正式', '进行中'),
    },
    {
      key: 'explore',
      label: '开拓在运行',
      value: overviewKpi.exploreRunning,
      sub: `初步立项 ${overviewKpi.explorePreliminary}`,
      target: projectTarget('开拓', '运行中'),
    },
    {
      key: 'rate',
      label: '开拓→正式转换率',
      value: `${conversionRate.value}%`,
      sub: `转正式 ${exploreStats.converted} / 开拓总数 ${exploreStats.total}`,
      target: projectTarget('开拓'),
    },
    {
      key: 'contract',
      label: '合同总金额',
      value: formatWan(overviewKpi.contractTotal),
      sub: '收款合同口径',
      target: { kind: 'contract', filter: {} },
    },
    {
      key: 'received',
      label: '已到款',
      value: formatWan(overviewKpi.receivedTotal),
      sub: `到款率 ${overviewKpi.receiveRate}%`,
      target: { kind: 'contract', filter: {} },
    },
    {
      key: 'year',
      label: '年度预计到款',
      value: formatWan(overviewKpi.yearExpectedReceive),
      sub: `已到 ${overviewKpi.yearReceived} + 预计 ${overviewKpi.yearPlanReceive}`,
      target: { kind: 'contract', filter: {} },
    },
    {
      key: 'expense',
      label: '财经支出合计',
      value: formatWan(overviewKpi.financeExpenseTotal),
      sub: '余额口径 · 财务系统',
      target: { kind: 'finance', filter: {} },
    },
    {
      key: 'risk',
      label: '预算风险项目',
      value: overviewKpi.budgetRiskCount,
      sub: '超阈值 + 已超支',
      danger: true,
      target: riskTarget(),
    },
  ])

  const pieOption = computed(() => ({
    color: ['#22d3ee', '#3d8bff'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '52%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{d}%', fontSize: 11 },
        data: contractPie,
      },
    ],
  }))

  const yearPieOption = computed(() => ({
    color: ['#2fbf71', '#f5a623'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '68%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{c}万', fontSize: 11 },
        data: yearReceiveParts,
      },
    ],
  }))

  const cashOption = computed(() => ({
    color: ['#22d3ee', '#f5a623'],
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['到款实绩', '财经支出'],
      textStyle: { color: '#9ec1ef' },
      top: 0,
    },
    grid: { left: 40, right: 16, top: 36, bottom: 28 },
    xAxis: {
      type: 'category',
      data: monthlyCashflow.months,
      axisLabel: { color: '#8fb0dc' },
      axisLine: { lineStyle: { color: 'rgba(61,139,255,0.35)' } },
    },
    yAxis: {
      type: 'value',
      name: '万元',
      nameTextStyle: { color: '#8fb0dc' },
      axisLabel: { color: '#8fb0dc' },
      splitLine: { lineStyle: { color: 'rgba(61,139,255,0.12)' } },
    },
    series: [
      {
        name: '到款实绩',
        type: 'bar',
        barWidth: 12,
        data: monthlyCashflow.receive,
      },
      {
        name: '财经支出',
        type: 'line',
        smooth: true,
        data: monthlyCashflow.expense,
      },
    ],
  }))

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
      legend: {
        bottom: 0,
        left: 'center',
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#9ec1ef', fontSize: 11 },
      },
      title: {
        text: String(total),
        subtext: title,
        left: 'center',
        top: '34%',
        textStyle: { color: '#e8f1ff', fontSize: 22, fontWeight: 700 },
        subtextStyle: { color: '#8fb0dc', fontSize: 11 },
      },
      series: [
        {
          type: 'pie',
          radius: ['46%', '68%'],
          center: ['50%', '42%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: { color: '#cfe3ff', formatter: '{b}\n{c}', fontSize: 11 },
          labelLine: {
            length: 10,
            length2: 8,
            lineStyle: { color: 'rgba(147,197,253,0.45)' },
          },
          data,
        },
      ],
    }
  }

  const exploreCategoryOption = computed(() =>
    makeCategoryPieOption('开拓项目', exploreCategoryPie, [
      '#22d3ee',
      '#3d8bff',
      '#60a5fa',
      '#a78bfa',
    ])
  )

  const formalCategoryOption = computed(() =>
    makeCategoryPieOption('正式项目', formalCategoryPie, [
      '#34d399',
      '#22d3ee',
      '#3d8bff',
      '#f5a623',
      '#94a3b8',
    ])
  )

  /** 进行中项目一览：正式「进行中」+ 开拓「运行中」 */
  const focusProjects = computed(() =>
    [...projects]
      .filter((p) => p.status === '进行中' || p.status === '运行中')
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
    if (kind === 'contract') return '合同与收付款清单'
    if (kind === 'finance') return '财经支出清单'
    if (kind === 'risk') {
      return filter.keyword ? `风险清单 · ${filter.keyword}` : '风险清单'
    }
    const parts = [filter.type, filter.status].filter(Boolean)
    return parts.length ? `项目清单 · ${parts.join(' / ')}` : '项目清单'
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
      if (filter.type && p.type !== filter.type) return false
      if (filter.status && p.status !== filter.status) return false
      if (filter.keyword && p.name !== filter.keyword) return false
      return true
    })

  const listRows = computed<Record<string, string | number>[]>(() => {
    const { kind, filter } = listTarget.value
    if (kind === 'contract') {
      return contracts.map((c) => ({
        项目: c.project,
        类型: c.type,
        '金额(万)': c.amount,
        '已到款(万)': c.received ?? '—',
        '已付款(万)': c.paid ?? '—',
        状态: c.status,
      }))
    }
    if (kind === 'finance') {
      return financeRows.map((f) => ({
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
        .filter((r) => !filter.keyword || r.projectName === filter.keyword)
        .map((r) => ({
          项目: r.projectName,
          风险指标: r.metric,
          级别: r.level === 'danger' ? '高' : '中',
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
    warnText,
    conversionRate,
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
