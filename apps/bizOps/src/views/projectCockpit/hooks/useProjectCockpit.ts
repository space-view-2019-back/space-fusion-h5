import { computed, ref, watch } from 'vue'

import { useRoute, useRouter } from 'vue-router'

import { projects } from '@/mock/projects'
import type { ProjectItem } from '@/mock/projects'
import { riskLevelLabels, risks } from '@/mock/risks'
import { execRate, receiveRate } from '@/utils/project'

import {
  getErpSummary,
  getProjectBudgetSubjects,
  getProjectContractNodes,
  getProjectCostBreakdown,
  getProjectCostTrend,
  getProjectErpPurchases,
  getProjectPlanNodes,
  getProjectProgressReports,
} from '../mock'

/** 计划节点状态对应的标签色 */
const planStatusType = (status: string) => {
  if (status === '已完成') return 'success'
  if (status === '进行中') return 'primary'
  if (status === '逾期') return 'danger'
  return 'info'
}

/** 合同节点状态对应的标签色 */
const nodeTagType = (status: string) => {
  if (status === '已完成' || status === '已付款') return 'success'
  if (status === '逾期') return 'danger'
  if (status === '部分到款' || status === '部分付款') return 'warning'
  return 'info'
}

/** ERP 采购状态对应的标签色 */
const erpTagType = (status: string) => {
  if (status === '已到货') return 'success'
  if (status === '部分到货') return 'warning'
  if (status === '已取消') return 'info'
  return ''
}

export const useProjectCockpit = () => {
  const route = useRoute()
  const router = useRouter()

  const selectable = computed(() => [...projects])
  const selectedId = ref(
    (route.query.id as string) ||
      selectable.value.find((p) => p.type === '正式')?.id ||
      selectable.value[0]?.id ||
      'P001'
  )

  watch(
    () => route.query.id,
    (id) => {
      if (typeof id === 'string' && id) selectedId.value = id
    }
  )

  watch(selectedId, (id) => {
    if (route.query.id !== id) {
      router.replace({ path: route.path, query: { ...route.query, id } })
    }
  })

  const project = computed<ProjectItem | undefined>(
    () => projects.find((p) => p.id === selectedId.value) || selectable.value[0]
  )
  const isExplore = computed(() => project.value?.type === '开拓')
  const isFormal = computed(() => project.value?.type === '正式')

  const subjects = computed(() =>
    project.value ? getProjectBudgetSubjects(project.value) : []
  )
  const nodes = computed(() =>
    project.value ? getProjectContractNodes(project.value.id) : []
  )
  const erpRows = computed(() =>
    project.value ? getProjectErpPurchases(project.value.id) : []
  )
  const erpSummary = computed(() => getErpSummary(erpRows.value))
  const rate = computed(() => (project.value ? execRate(project.value) : null))
  const recv = computed(() => (project.value ? receiveRate(project.value) : 0))
  const progressList = computed(() =>
    project.value ? getProjectProgressReports(project.value.id) : []
  )
  const planNodes = computed(() =>
    project.value ? getProjectPlanNodes(project.value.id) : []
  )
  const costTrend = computed(() =>
    project.value ? getProjectCostTrend(project.value.id) : []
  )
  const costBreakdown = computed(() =>
    project.value ? getProjectCostBreakdown(project.value.id) : []
  )

  const projectRisks = computed(() => {
    const p = project.value
    return p ? risks.filter((r) => r.projectName === p.name) : []
  })

  const riskCount = computed(() => projectRisks.value.length)

  const riskSummaryText = computed(() => {
    const items = projectRisks.value
    if (!items.length) return '无风险'
    const top = items.some((r) => r.level === 'danger') ? 'danger' : 'warn'
    return `${riskLevelLabels[top]}风险 · ${items.length} 项风险`
  })

  const receiveNodes = computed(() =>
    nodes.value.filter((n) => n.side === '收款')
  )
  const payNodes = computed(() => nodes.value.filter((n) => n.side === '付款'))

  /** 中部分析区切换：预算与支出 / 合同收付款节点执行 */
  const detailTab = ref<'budget' | 'contract'>('budget')

  /** 开拓项目：项目费用支出构成（预支出的实际费用） */
  const costBreakdownOption = computed(() => {
    const rows = costBreakdown.value
    const total = rows.reduce((s, r) => s + r.value, 0)
    return {
      color: ['#22d3ee', '#3d8bff', '#f5a623', '#34d399', '#a78bfa'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
      title: {
        text: `${Math.round(total * 10) / 10}`,
        subtext: '实际费用(万)',
        left: 'center',
        top: '36%',
        textStyle: { color: '#e8f1ff', fontSize: 20, fontWeight: 700 },
        subtextStyle: { color: '#93c5fd', fontSize: 11 },
      },
      legend: {
        bottom: 8,
        left: 'center',
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#9ec1ef', fontSize: 11 },
        formatter: (name: string) => {
          const hit = rows.find((r) => r.name === name)
          return hit ? `${name} ${hit.value}` : name
        },
      },
      series: [
        {
          type: 'pie',
          radius: ['42%', '64%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: { show: false },
          labelLine: { show: false },
          data: rows,
        },
      ],
    }
  })

  /** 开拓项目：项目费用支出趋势 */
  const costTrendOption = computed(() => {
    const rows = costTrend.value
    return {
      color: ['#22d3ee', '#3d8bff', '#f5a623'],
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: {
        top: 0,
        left: 'center',
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#9ec1ef', fontSize: 11 },
      },
      grid: { left: 52, right: 52, top: 38, bottom: 30 },
      xAxis: {
        type: 'category',
        data: rows.map((r) => r.month.slice(2)),
        axisLabel: { color: '#cfe3ff', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(61,139,255,0.28)' } },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: '累计',
          nameTextStyle: { color: '#8fb0dc' },
          axisLabel: { color: '#8fb0dc' },
          splitLine: { lineStyle: { color: 'rgba(61,139,255,0.14)' } },
        },
        {
          type: 'value',
          name: '当月',
          nameTextStyle: { color: '#8fb0dc' },
          axisLabel: { color: '#8fb0dc' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '累计费用支出',
          type: 'line',
          smooth: true,
          symbolSize: 6,
          data: rows.map((r) => r.cumCost),
          lineStyle: { width: 2, color: '#22d3ee' },
          itemStyle: { color: '#22d3ee' },
          areaStyle: { color: 'rgba(34,211,238,0.16)' },
        },
        {
          name: '累计支出计划',
          type: 'line',
          smooth: true,
          symbol: 'none',
          data: rows.map((r) => r.cumPlan),
          lineStyle: { width: 1.5, type: 'dashed', color: '#f5a623' },
        },
        {
          name: '当月费用支出',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 20,
          data: rows.map((r) => r.cost),
          itemStyle: {
            color: 'rgba(61,139,255,0.55)',
            borderRadius: [3, 3, 0, 0],
          },
        },
      ],
    }
  })

  /** 正式项目：计划节点进度条 */
  const planProgressOption = computed(() => ({
    color: ['#22d3ee'],
    tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
    grid: { left: 92, right: 44, top: 6, bottom: 18 },
    xAxis: {
      type: 'value',
      max: 100,
      axisLabel: { color: '#8fb0dc', formatter: '{value}%' },
      splitLine: { lineStyle: { color: 'rgba(61,139,255,0.14)' } },
      axisLine: { show: false },
    },
    yAxis: {
      type: 'category',
      data: planNodes.value.map((n) => n.name),
      inverse: true,
      axisLabel: { color: '#cfe3ff' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: planNodes.value.map((n) => n.progress),
        barWidth: 12,
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#22d3ee' },
              { offset: 1, color: '#3d8bff' },
            ],
          },
        },
        label: {
          show: true,
          position: 'right',
          color: '#e8f1ff',
          formatter: '{c}%',
        },
      },
    ],
  }))

  /** 正式项目：预算 vs 财经占用 */
  const subjectOption = computed(() => ({
    color: ['#3d8bff', '#22d3ee'],
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['预算', '财经占用'],
      textStyle: { color: '#9ec1ef' },
      top: 0,
    },
    grid: { left: 46, right: 14, top: 34, bottom: 26 },
    xAxis: {
      type: 'category',
      data: subjects.value.map((s) => s.name),
      axisLabel: { color: '#cfe3ff', fontSize: 11, interval: 0 },
      axisLine: { lineStyle: { color: 'rgba(61,139,255,0.28)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      name: '万元',
      nameTextStyle: { color: '#8fb0dc' },
      axisLabel: { color: '#8fb0dc' },
      splitLine: { lineStyle: { color: 'rgba(61,139,255,0.14)' } },
    },
    series: [
      {
        name: '预算',
        type: 'bar',
        barWidth: 12,
        data: subjects.value.map((s) => s.budget),
      },
      {
        name: '财经占用',
        type: 'bar',
        barWidth: 12,
        data: subjects.value.map((s) => s.used),
      },
    ],
  }))

  /** 正式项目：财经支出三口径 */
  const financePieOption = computed(() => {
    const p = project.value
    if (!p) return {}
    return {
      color: ['#22d3ee', '#3d8bff', '#f5a623'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
      series: [
        {
          type: 'pie',
          radius: ['42%', '64%'],
          center: ['50%', '50%'],
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: { color: '#cfe3ff', formatter: '{b}\n{c}万', fontSize: 11 },
          labelLine: {
            length: 10,
            length2: 0,
            lineStyle: { color: 'rgba(148,180,220,0.55)' },
          },
          data: [
            { name: '期初', value: p.financeOpening || 0 },
            { name: '本期发生', value: p.financePeriod || 0 },
            { name: '余额口径', value: p.financeBalance || 0 },
          ].filter((d) => d.value > 0),
        },
      ],
    }
  })

  /** 正式项目：预算执行仪表 */
  const budgetGaugeOption = computed(() => {
    const v = rate.value ?? 0
    return {
      series: [
        {
          type: 'gauge',
          startAngle: 210,
          endAngle: -30,
          min: 0,
          max: 100,
          radius: '92%',
          center: ['50%', '58%'],
          progress: {
            show: true,
            width: 12,
            itemStyle: {
              color: v >= 90 ? '#e5484d' : v >= 80 ? '#f5a623' : '#22d3ee',
            },
          },
          axisLine: {
            lineStyle: { width: 12, color: [[1, 'rgba(61,139,255,0.18)']] },
          },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          pointer: { show: false },
          anchor: { show: false },
          title: { offsetCenter: [0, '28%'], color: '#93c5fd', fontSize: 12 },
          detail: {
            valueAnimation: true,
            formatter: rate.value == null ? '未建预算' : '{value}%',
            color: '#e8f1ff',
            fontSize: rate.value == null ? 14 : 22,
            offsetCenter: [0, '-8%'],
          },
          data: [{ value: Math.min(v, 100), name: '预算执行率' }],
        },
      ],
    }
  })

  /** 正式项目：收款执行 */
  const receivePieOption = computed(() => {
    const plan = receiveNodes.value.reduce((s, n) => s + n.planAmount, 0)
    const actual = receiveNodes.value.reduce((s, n) => s + n.actualAmount, 0)
    const remain = Math.max(plan - actual, 0)
    return {
      color: plan ? ['#22d3ee', '#3d8bff'] : ['rgba(148,163,184,0.22)'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
      title: {
        text: plan ? `${Math.round((actual / plan) * 1000) / 10}%` : '—',
        subtext: plan ? '收款执行' : '暂无收款节点',
        left: 'center',
        top: '38%',
        textStyle: { color: '#e8f1ff', fontSize: 18, fontWeight: 700 },
        subtextStyle: { color: '#93c5fd', fontSize: 11 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '72%'],
          center: ['50%', '46%'],
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: plan
            ? {
                color: '#cfe3ff',
                fontSize: 11,
                formatter: (p: { name: string; value: number }) =>
                  p.value > 0 ? `${p.name}\n${p.value}` : '',
              }
            : { show: false },
          data: plan
            ? [
                { name: '已到款', value: actual },
                { name: '未到款', value: remain, labelLine: { show: false } },
              ]
            : [{ name: '暂无收款节点', value: 1 }],
        },
      ],
    }
  })

  /** 正式项目：付款执行 */
  const payPieOption = computed(() => {
    const plan = payNodes.value.reduce((s, n) => s + n.planAmount, 0)
    const actual = payNodes.value.reduce((s, n) => s + n.actualAmount, 0)
    const remain = Math.max(plan - actual, 0)
    return {
      color: plan ? ['#34d399', '#f5a623'] : ['rgba(148,163,184,0.22)'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
      title: {
        text: plan ? `${Math.round((actual / plan) * 1000) / 10}%` : '—',
        subtext: plan ? '付款执行' : '暂无付款节点',
        left: 'center',
        top: '38%',
        textStyle: { color: '#e8f1ff', fontSize: 18, fontWeight: 700 },
        subtextStyle: { color: '#93c5fd', fontSize: 11 },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '72%'],
          center: ['50%', '46%'],
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: plan
            ? {
                color: '#cfe3ff',
                fontSize: 11,
                formatter: (p: { name: string; value: number }) =>
                  p.value > 0 ? `${p.name}\n${p.value}` : '',
              }
            : { show: false },
          data: plan
            ? [
                { name: '已付款', value: actual },
                { name: '未付款', value: remain, labelLine: { show: false } },
              ]
            : [{ name: '暂无付款节点', value: 1 }],
        },
      ],
    }
  })

  /** 正式项目：收款节点计划 vs 已执行 */
  const receiveNodeBarOption = computed(() => ({
    color: ['#3d8bff', '#22d3ee'],
    tooltip: { trigger: 'axis' },
    legend: {
      data: ['计划金额', '已执行'],
      textStyle: { color: '#9ec1ef' },
      top: 0,
    },
    grid: { left: 44, right: 12, top: 32, bottom: 26 },
    xAxis: {
      type: 'category',
      data: receiveNodes.value.map((n) => n.name),
      axisLabel: { color: '#cfe3ff', fontSize: 10, interval: 0 },
      axisLine: { lineStyle: { color: 'rgba(61,139,255,0.28)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      name: '万元',
      nameTextStyle: { color: '#8fb0dc' },
      axisLabel: { color: '#8fb0dc' },
      splitLine: { lineStyle: { color: 'rgba(61,139,255,0.14)' } },
    },
    series: [
      {
        name: '计划金额',
        type: 'bar',
        barWidth: 12,
        data: receiveNodes.value.map((n) => n.planAmount),
      },
      {
        name: '已执行',
        type: 'bar',
        barWidth: 12,
        data: receiveNodes.value.map((n) => n.actualAmount),
      },
    ],
  }))

  /** 正式项目：ERP 采购状态构成 */
  const erpStatusPieOption = computed(() => {
    const map = new Map<string, number>()
    for (const row of erpRows.value) {
      map.set(row.status, (map.get(row.status) || 0) + row.amount)
    }
    const data = [...map.entries()].map(([name, value]) => ({ name, value }))
    return {
      color: data.length
        ? ['#34d399', '#f5a623', '#3d8bff', '#94a3b8']
        : ['rgba(148,163,184,0.22)'],
      tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
      legend: { bottom: 0, textStyle: { color: '#9ec1ef', fontSize: 11 } },
      series: [
        {
          type: 'pie',
          radius: ['42%', '64%'],
          center: ['50%', '44%'],
          itemStyle: { borderColor: '#0a1f3a', borderWidth: 2 },
          label: data.length
            ? { color: '#cfe3ff', formatter: '{b}\n{c}万', fontSize: 11 }
            : { show: false },
          data: data.length ? data : [{ name: '暂无数据', value: 1 }],
        },
      ],
    }
  })

  return {
    selectable,
    selectedId,
    project,
    isExplore,
    isFormal,
    subjects,
    nodes,
    receiveNodes,
    payNodes,
    erpRows,
    erpSummary,
    rate,
    recv,
    progressList,
    planNodes,
    riskCount,
    riskSummaryText,
    detailTab,
    costBreakdownOption,
    costTrendOption,
    planProgressOption,
    subjectOption,
    financePieOption,
    budgetGaugeOption,
    receivePieOption,
    payPieOption,
    receiveNodeBarOption,
    erpStatusPieOption,
    planStatusType,
    nodeTagType,
    erpTagType,
  }
}
