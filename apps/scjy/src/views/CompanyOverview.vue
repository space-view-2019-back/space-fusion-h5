<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import {
  contractPie,
  execRate,
  exploreCategoryPie,
  exploreStats,
  formalCategoryPie,
  formalStats,
  formatWan,
  monthlyCashflow,
  overviewKpi,
  projects,
  receiveRate,
  risks,
  yearReceiveParts,
} from '@/mock/data'
import MarqueePanel from '@/components/MarqueePanel.vue'

use([
  CanvasRenderer,
  PieChart,
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
])

const router = useRouter()
const period = ref('year')

const kpis = computed(() => [
  { key: 'formal', label: '正式在研', value: overviewKpi.formalActive, sub: `暂停 ${overviewKpi.formalPaused}`, filter: { type: '正式', status: '进行中' } },
  { key: 'explore', label: '开拓在运行', value: overviewKpi.exploreRunning, sub: `初步立项 ${overviewKpi.explorePreliminary}`, filter: { type: '开拓' } },
  {
    key: 'rate',
    label: '开拓→正式转换率',
    value: `${Math.round((exploreStats.converted / exploreStats.total) * 1000) / 10}%`,
    sub: `转正式 ${exploreStats.converted} / 开拓总数 ${exploreStats.total}`,
    filter: { tab: 'explore' },
  },
  { key: 'contract', label: '合同总金额', value: formatWan(overviewKpi.contractTotal), sub: '收款合同口径', filter: { tab: 'receive' } },
  { key: 'received', label: '已到款', value: formatWan(overviewKpi.receivedTotal), sub: `到款率 ${overviewKpi.receiveRate}%`, filter: { tab: 'receive' } },
  { key: 'year', label: '年度预计到款', value: formatWan(overviewKpi.yearExpectedReceive), sub: `已到 ${overviewKpi.yearReceived} + 预计 ${overviewKpi.yearPlanReceive}`, filter: { tab: 'receive' } },
  { key: 'expense', label: '财经支出合计', value: formatWan(overviewKpi.financeExpenseTotal), sub: '余额口径 · 财务系统', filter: {} },
  { key: 'risk', label: '预算风险项目', value: overviewKpi.budgetRiskCount, sub: '超阈值 + 已超支', danger: true, filter: { tab: 'risk' } },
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
  legend: { data: ['到款实绩', '财经支出'], textStyle: { color: '#9ec1ef' }, top: 0 },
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
    { name: '到款实绩', type: 'bar', barWidth: 12, data: monthlyCashflow.receive },
    { name: '财经支出', type: 'line', smooth: true, data: monthlyCashflow.expense },
  ],
}))

function makeCategoryPieOption(title: string, data: { name: string; value: number }[], colors: string[]) {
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
        labelLine: { length: 10, length2: 8, lineStyle: { color: 'rgba(147,197,253,0.45)' } },
        data,
      },
    ],
  }
}

const exploreCategoryOption = computed(() =>
  makeCategoryPieOption('开拓项目', exploreCategoryPie, ['#22d3ee', '#3d8bff', '#60a5fa', '#a78bfa']),
)

const formalCategoryOption = computed(() =>
  makeCategoryPieOption('正式项目', formalCategoryPie, ['#34d399', '#22d3ee', '#3d8bff', '#f5a623', '#94a3b8']),
)

/** 进行中项目一览：正式「进行中」+ 开拓「运行中」 */
const focusProjects = computed(() =>
  [...projects]
    .filter((p) => p.status === '进行中' || p.status === '运行中')
    .sort((a, b) => {
      const rank = { danger: 0, warn: 1, paused: 2, normal: 3 }
      return rank[a.warn] - rank[b.warn]
    }),
)

function openProjects(query: Record<string, string> = {}) {
  router.push({ path: '/project-board', query })
}

function openProject(id: string) {
  const p = projects.find((x) => x.id === id)
  if (p?.type === '正式') {
    router.push({ path: '/project-cockpit', query: { id } })
  } else {
    router.push(`/projects/${id}`)
  }
}

</script>

<template>
  <div class="cockpit">
    <div class="cockpit-head">
      <div>
        <div class="eyebrow">董事长决策视图 · 经典蓝驾驶舱</div>
        <h1>公司经营总览</h1>
        <p class="sub">
          管线健康 · 合同到款 · 财经支出 · 风险待决 · 数据口径：费用以财经为准，工时不计价
        </p>
      </div>
      <div class="head-actions">
        <el-radio-group v-model="period" size="small">
          <el-radio-button value="month">本月</el-radio-button>
          <el-radio-button value="quarter">本季</el-radio-button>
          <el-radio-button value="year">本年</el-radio-button>
        </el-radio-group>
        <div class="sync">财经同步 {{ overviewKpi.syncTime }}</div>
      </div>
    </div>

    <div class="kpi-row">
      <button
        v-for="item in kpis"
        :key="item.key"
        class="kpi"
        :class="{ danger: item.danger }"
        @click="openProjects(item.filter as any)"
      >
        <div class="kpi-label">{{ item.label }}</div>
        <div class="kpi-value">{{ item.value }}</div>
        <div class="kpi-sub">{{ item.sub }}</div>
      </button>
    </div>

    <div class="grid-mid">
      <section class="panel pipeline">
        <div class="panel-title">
          <span>项目管线与转换</span>
          <button class="link" @click="openProjects({ tab: 'explore' })">查看清单</button>
        </div>
        <div class="stat-pair">
          <div class="stat-box">
            <div class="stat-h">市场开拓</div>
            <div class="stat-grid">
              <button @click="openProjects({ type: '开拓' })"><b>{{ exploreStats.total }}</b><i>总数</i></button>
              <button @click="openProjects({ type: '开拓', status: '已转化' })"><b>{{ exploreStats.converted }}</b><i>转正式</i></button>
              <button @click="openProjects({ type: '开拓', status: '运行中' })"><b>{{ exploreStats.running }}</b><i>运行中</i></button>
              <button @click="openProjects({ type: '开拓', status: '暂停' })"><b>{{ exploreStats.paused }}</b><i>暂停</i></button>
              <button @click="openProjects({ type: '开拓', status: '终止' })"><b>{{ exploreStats.terminated }}</b><i>终止</i></button>
            </div>
          </div>
          <div class="rate-box">
            <div class="rate-num">{{ Math.round((exploreStats.converted / exploreStats.total) * 1000) / 10 }}%</div>
            <div class="rate-label">开拓→正式转换率</div>
            <div class="rate-sub">转正式 {{ exploreStats.converted }} / 开拓总数 {{ exploreStats.total }}</div>
          </div>
          <div class="stat-box">
            <div class="stat-h">正式立项</div>
            <div class="stat-grid">
              <button @click="openProjects({ type: '正式' })"><b>{{ formalStats.total }}</b><i>总数</i></button>
              <button @click="openProjects({ type: '正式', status: '进行中' })"><b>{{ formalStats.active }}</b><i>进行中</i></button>
              <button @click="openProjects({ type: '正式', status: '暂停' })"><b>{{ formalStats.paused }}</b><i>暂停</i></button>
              <button @click="openProjects({ type: '正式', status: '终止' })"><b>{{ formalStats.terminated }}</b><i>终止</i></button>
              <button @click="openProjects({ type: '正式', status: '完结' })"><b>{{ formalStats.finished }}</b><i>完结</i></button>
            </div>
          </div>
        </div>
        <div class="category-pies">
          <div class="cat-pie" @click="openProjects({ type: '开拓' })">
            <div class="mini-title">开拓项目</div>
            <VChart class="chart cat-chart" :option="exploreCategoryOption" autoresize />
          </div>
          <div class="cat-pie" @click="openProjects({ type: '正式' })">
            <div class="mini-title">正式项目</div>
            <VChart class="chart cat-chart" :option="formalCategoryOption" autoresize />
          </div>
        </div>
      </section>

      <section class="panel money">
        <div class="panel-title">
          <span>经费收支总览</span>
          <span class="muted">单位：万元</span>
        </div>
        <div class="money-top">
          <div class="mini-chart">
            <div class="mini-title">合同总额 vs 已到款</div>
            <VChart class="chart" :option="pieOption" autoresize />
          </div>
          <div class="mini-chart">
            <div class="mini-title">年度预计到款构成</div>
            <VChart class="chart" :option="yearPieOption" autoresize />
          </div>
        </div>
        <VChart class="chart cash" :option="cashOption" autoresize />
      </section>

      <section class="panel side">
        <div class="panel-title">
          <span>风险雷达</span>
          <button class="link" @click="openProjects({ tab: 'risk' })">全部</button>
        </div>
        <MarqueePanel direction="down" :duration="32" height="420px">
          <div class="risk-list">
            <button
              v-for="r in risks"
              :key="r.id"
              class="risk-item"
              :class="r.level"
              @click="openProjects({ tab: 'risk', keyword: r.projectName })"
            >
              <div class="risk-top">
                <span class="name">{{ r.projectName }}</span>
                <span class="metric">{{ r.metric }}</span>
              </div>
              <div class="reason">{{ r.reason }}</div>
            </button>
          </div>
        </MarqueePanel>
      </section>
    </div>

    <section class="panel table-panel">
      <div class="panel-title">
        <span>项目总览</span>
        <button class="link" @click="openProjects({ status: '进行中' })">进入项目看板</button>
      </div>
      <div class="project-board">
        <div class="project-head">
          <span class="c-warn">预警</span>
          <span class="c-name">项目名称</span>
          <span class="c-code">代号</span>
          <span class="c-type">类型</span>
          <span class="c-status">状态</span>
          <span class="c-rate">预算执行率</span>
          <span class="c-bal">财经余额</span>
          <span class="c-amt">合同额</span>
          <span class="c-recv">到款率</span>
          <span class="c-owner">负责人</span>
        </div>
        <MarqueePanel direction="down" :duration="36" height="260px">
          <div class="project-body">
            <button
              v-for="row in focusProjects"
              :key="row.id"
              class="project-row"
              type="button"
              @click="openProject(row.id)"
            >
              <span class="c-warn">
                <i class="warn-dot" :class="row.warn" />
                {{ row.warn === 'danger' ? '超支' : row.warn === 'warn' ? '预警' : row.warn === 'paused' ? '暂停' : '正常' }}
              </span>
              <span class="c-name">{{ row.name }}</span>
              <span class="c-code">{{ row.code }}</span>
              <span class="c-type">{{ row.type }}</span>
              <span class="c-status">{{ row.status }}</span>
              <span class="c-rate">{{ execRate(row) == null ? '未建预算' : execRate(row) + '%' }}</span>
              <span class="c-bal">{{ row.financeBalance }} 万</span>
              <span class="c-amt">{{ row.contractAmount || '—' }}</span>
              <span class="c-recv">{{ row.contractAmount ? receiveRate(row) + '%' : '—' }}</span>
              <span class="c-owner">{{ row.owner }}</span>
            </button>
          </div>
        </MarqueePanel>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cockpit {
  min-height: 100%;
  padding: 18px 20px 24px;
  background:
    radial-gradient(1200px 500px at 10% -10%, rgba(47, 107, 255, 0.28), transparent 60%),
    radial-gradient(900px 400px at 90% 0%, rgba(34, 211, 238, 0.12), transparent 55%),
    linear-gradient(180deg, #071628 0%, #0a1f3a 100%);
  color: #e8f1ff;
}

.cockpit-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-end;
  margin-bottom: 14px;
}

.eyebrow {
  font-size: 12px;
  color: #7dd3fc;
  letter-spacing: 0.08em;
}

h1 {
  margin: 4px 0;
  font-size: 26px;
  font-weight: 720;
}

.sub {
  margin: 0;
  color: #93c5fd;
  font-size: 12px;
}

.head-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.sync {
  font-size: 12px;
  color: #7dd3fc;
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.kpi {
  text-align: left;
  border: 1px solid var(--cockpit-border);
  background: linear-gradient(180deg, rgba(18, 48, 88, 0.9), rgba(10, 30, 58, 0.9));
  border-radius: 10px;
  padding: 12px 12px 10px;
  color: inherit;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.kpi:hover {
  border-color: #22d3ee;
}

.kpi.danger {
  border-color: rgba(229, 72, 77, 0.55);
  background: linear-gradient(180deg, rgba(72, 24, 32, 0.9), rgba(28, 14, 24, 0.9));
}

.kpi-label {
  font-size: 12px;
  color: #9ec1ef;
}

.kpi-value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 740;
  letter-spacing: 0.02em;
}

.kpi-sub {
  margin-top: 4px;
  font-size: 11px;
  color: #7aa2d4;
}

.grid-mid {
  display: grid;
  grid-template-columns: 1.25fr 1.15fr 0.9fr;
  gap: 12px;
  margin-bottom: 12px;
}

.panel {
  border: 1px solid var(--cockpit-border);
  background: var(--cockpit-panel);
  border-radius: 12px;
  padding: 12px 14px;
  backdrop-filter: blur(6px);
}

.panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 650;
  margin-bottom: 10px;
}

.link {
  border: 0;
  background: transparent;
  color: #22d3ee;
  cursor: pointer;
  font-size: 12px;
}

.stat-pair {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 10px;
  align-items: stretch;
}

.stat-box {
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 10px;
  padding: 10px;
  background: rgba(7, 24, 48, 0.45);
}

.stat-h {
  font-size: 12px;
  color: #93c5fd;
  margin-bottom: 8px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.stat-grid button {
  border: 0;
  background: rgba(47, 107, 255, 0.12);
  color: #e8f1ff;
  border-radius: 8px;
  padding: 8px 4px;
  cursor: pointer;
}

.stat-grid b {
  display: block;
  font-size: 16px;
}

.stat-grid i {
  font-style: normal;
  font-size: 11px;
  color: #8fb0dc;
}

.rate-box {
  min-width: 128px;
  border-radius: 12px;
  border: 1px solid rgba(34, 211, 238, 0.45);
  background: radial-gradient(circle at 50% 30%, rgba(34, 211, 238, 0.2), rgba(7, 24, 48, 0.7));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.rate-num {
  font-size: 34px;
  font-weight: 780;
  color: #67e8f9;
}

.rate-label {
  font-size: 12px;
  margin-top: 2px;
}

.rate-sub {
  font-size: 11px;
  color: #8fb0dc;
  margin-top: 4px;
}

.chart {
  width: 100%;
}

.category-pies {
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.cat-pie {
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 10px;
  padding: 8px 6px 4px;
  background: rgba(7, 24, 48, 0.35);
  cursor: pointer;
}

.cat-pie:hover {
  border-color: rgba(34, 211, 238, 0.55);
}

.cat-chart {
  height: 210px;
}

.money-top {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mini-title {
  font-size: 12px;
  color: #93c5fd;
  margin-bottom: 2px;
}

.mini-chart .chart {
  height: 150px;
}

.cash {
  height: 190px;
  margin-top: 4px;
}

.risk-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 2px 12px;
}

.project-board {
  border: 1px solid rgba(61, 139, 255, 0.18);
  border-radius: 8px;
  overflow: hidden;
}

.project-head,
.project-row {
  display: grid;
  grid-template-columns: 70px minmax(160px, 1.6fr) 120px 70px 80px 110px 100px 90px 90px 80px;
  gap: 8px;
  align-items: center;
  padding: 0 12px;
}

.project-head {
  height: 40px;
  background: rgba(15, 40, 72, 0.9);
  color: #93c5fd;
  font-size: 12px;
}

.project-body {
  padding-bottom: 8px;
}

.project-row {
  width: 100%;
  min-height: 42px;
  border: 0;
  border-bottom: 1px solid rgba(61, 139, 255, 0.12);
  background: transparent;
  color: #dbeafe;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
}

.project-row:hover {
  background: rgba(47, 107, 255, 0.16);
}

.project-row .c-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-row .warn-dot {
  margin-right: 4px;
}

.risk-item {
  text-align: left;
  border: 1px solid rgba(61, 139, 255, 0.22);
  background: rgba(7, 24, 48, 0.5);
  border-radius: 8px;
  padding: 8px 10px;
  color: inherit;
  cursor: pointer;
}

.risk-item.danger {
  border-left: 3px solid var(--danger);
}

.risk-item.warn {
  border-left: 3px solid var(--warn);
}

.risk-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}

.metric {
  color: #67e8f9;
  font-size: 12px;
}

.reason {
  margin-top: 4px;
  font-size: 11px;
  color: #8fb0dc;
}

.table-panel {
  overflow: hidden;
}

@media (max-width: 1400px) {
  .kpi-row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .grid-mid {
    grid-template-columns: 1fr;
  }
}
</style>
