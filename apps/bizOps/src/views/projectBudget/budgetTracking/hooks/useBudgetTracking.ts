import { computed, onMounted, ref, shallowRef, watch } from 'vue'

import { getBudgetExecutionListApi } from '@/api/budget-execution'

import {
  BUDGET_STATUS_OPTIONS,
  BUDGET_YEAR,
  CATEGORY_OPTIONS,
  CURRENCY_UNIT,
  DEPARTMENT,
  RUN_STATUS_OPTIONS,
} from '../constants'
import type { ProjectRow } from '../types'
import {
  budgetStatusLabel,
  escapeCsvCell,
  formatRate,
  runStatusLabel,
} from '../utils/format'
import { mapExecutionRow } from '../utils/mapRow'

export const useBudgetTracking = () => {
  const category = ref('all')
  const keyword = ref('')
  const yearFilter = ref<string | number>('all')
  const budgetStatus = ref('all')
  const runStatus = ref('all')
  const loading = ref(false)
  const allProjects = shallowRef<ProjectRow[]>([])

  const categories = CATEGORY_OPTIONS

  const fetchList = async () => {
    loading.value = true
    try {
      const projectType =
        category.value === 'all' ? undefined : Number(category.value)
      const res = await getBudgetExecutionListApi(
        projectType != null && !Number.isNaN(projectType)
          ? { projectType }
          : undefined
      )
      allProjects.value = (res.info?.rows ?? []).map(mapExecutionRow)
    } catch {
      allProjects.value = []
    } finally {
      loading.value = false
    }
  }

  const yearOptions = computed(() => {
    const years = [
      ...new Set(allProjects.value.map((item) => item.year).filter(Boolean)),
    ].sort((a, b) => b - a)
    return [
      { label: '全部年份', value: 'all' },
      ...years.map((year) => ({ label: `${year} 年`, value: year })),
    ]
  })

  const projects = computed(() => {
    const kw = keyword.value.trim().toLowerCase()
    return allProjects.value.filter((row) => {
      if (yearFilter.value !== 'all' && row.year !== yearFilter.value) {
        return false
      }
      if (
        budgetStatus.value !== 'all' &&
        row.budgetStatus !== budgetStatus.value
      ) {
        return false
      }
      if (runStatus.value !== 'all' && row.runStatus !== runStatus.value) {
        return false
      }
      if (!kw) return true
      return (
        row.name.toLowerCase().includes(kw) ||
        row.fullName.toLowerCase().includes(kw) ||
        row.code.toLowerCase().includes(kw) ||
        (row.projectNumber ?? '').toLowerCase().includes(kw)
      )
    })
  })

  const summary = computed(() => {
    const list = projects.value
    const budget = list.reduce((sum, row) => sum + (row.budget ?? 0), 0)
    const executed = list.reduce((sum, row) => sum + (row.executed ?? 0), 0)
    return {
      budget,
      executed,
      variance: budget - executed,
      rate: budget > 0 ? executed / budget : null,
      projectCount: list.length,
    }
  })

  const reset = () => {
    category.value = 'all'
    keyword.value = ''
    yearFilter.value = 'all'
    budgetStatus.value = 'all'
    runStatus.value = 'all'
  }

  const exportCsv = () => {
    const lines = [
      [
        '项目名称',
        '年份',
        '项目全称',
        `预算数(${CURRENCY_UNIT})`,
        `已执行(${CURRENCY_UNIT})`,
        `结余(${CURRENCY_UNIT})`,
        '完成率',
        '经费执行状态',
        '项目运行状态',
      ].join(','),
    ]

    projects.value.forEach((row) => {
      lines.push(
        [
          row.name,
          row.year,
          row.fullName,
          row.budget ?? '',
          row.executed ?? '',
          row.variance ?? '',
          row.rate === null ? '' : formatRate(row.rate),
          budgetStatusLabel(row.budgetStatus),
          row.runStatus ? runStatusLabel(row.runStatus) : '',
        ]
          .map(escapeCsvCell)
          .join(',')
      )
    })

    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `项目预算执行跟踪_${BUDGET_YEAR}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  watch(category, () => {
    void fetchList()
  })

  onMounted(() => {
    void fetchList()
  })

  return {
    budgetYear: BUDGET_YEAR,
    department: DEPARTMENT,
    currencyUnit: CURRENCY_UNIT,
    loading,
    category,
    keyword,
    yearFilter,
    budgetStatus,
    runStatus,
    categories,
    yearOptions,
    budgetStatusOptions: BUDGET_STATUS_OPTIONS,
    runStatusOptions: RUN_STATUS_OPTIONS,
    projects,
    summary,
    reset,
    exportCsv,
    fetchList,
  }
}
