<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, GaugeChart, PieChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import {
  execRate,
  getErpSummary,
  getProjectBudgetSubjects,
  getProjectContractNodes,
  getProjectErpPurchases,
  getProjectPlanNodes,
  getProjectProgressReports,
  projects,
  receiveRate,
  type ProjectItem,
} from '@/mock/data'

use([CanvasRenderer, BarChart, PieChart, GaugeChart, GridComponent, TooltipComponent, LegendComponent])

const route = useRoute()
const router = useRouter()

const selectable = computed(() => [...projects])
const selectedId = ref((route.query.id as string) || selectable.value.find((p) => p.type === '正式')?.id || selectable.value[0]?.id || 'P001')

watch(
  () => route.query.id,
  (id) => {
    if (typeof id === 'string' && id) selectedId.value = id
  },
)

watch(selectedId, (id) => {
  if (route.query.id !== id) {
    router.replace({ path: '/project-cockpit', query: { id } })
  }
})

const project = computed<ProjectItem | undefined>(() =>
  projects.find((p) => p.id === selectedId.value) || selectable.value[0],
)
const isExplore = computed(() => project.value?.type === '开拓')
const isFormal = computed(() => project.value?.type === '正式')

const subjects = computed(() => (project.value ? getProjectBudgetSubjects(project.value) : []))
const nodes = computed(() => (project.value ? getProjectContractNodes(project.value.id) : []))
const erpRows = computed(() => (project.value ? getProjectErpPurchases(project.value.id) : []))
const erpSummary = computed(() => getErpSummary(erpRows.value))
const rate = computed(() => (project.value ? execRate(project.value) : null))
const recv = computed(() => (project.value ? receiveRate(project.value) : 0))
const progressList = computed(() => (project.value ? getProjectProgressReports(project.value.id) : []))
const planNodes = computed(() => (project.value ? getProjectPlanNodes(project.value.id) : []))

const receiveNodes = computed(() => nodes.value.filter((n) => n.side === '收款'))
const payNodes = computed(() => nodes.value.filter((n) => n.side === '付款'))

const planProgressOption = computed(() => ({
  color: ['#22d3ee'],
  tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
  grid: { left: 90, right: 40, top: 16, bottom: 24 },
  xAxis: {
    type: 'value',
    max: 100,
    axisLabel: { color: '#8fb0dc', formatter: '{value}%' },
    splitLine: { lineStyle: { color: 'rgba(61,139,255,0.12)' } },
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
      barWidth: 14,
      itemStyle: {
        borderRadius: [0, 8, 8, 0],
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 1,
          y2: 0,
          colorStops: [
            { offset: 0, color: '#1d4ed8' },
            { offset: 1, color: '#22d3ee' },
          ],
        },
      },
      label: { show: true, position: 'right', color: '#e2efff', formatter: '{c}%' },
    },
  ],
}))

function planStatusType(s: string) {
  if (s === '已完成') return 'success'
  if (s === '进行中') return 'primary'
  if (s === '逾期') return 'danger'
  return 'info'
}

const subjectOption = computed(() => ({
  color: ['#3d8bff', '#22d3ee'],
  tooltip: { trigger: 'axis' },
  legend: { data: ['预算', '财经占用'], textStyle: { color: '#9ec1ef' }, top: 0 },
  grid: { left: 48, right: 16, top: 36, bottom: 28 },
  xAxis: {
    type: 'category',
    data: subjects.value.map((s) => s.name),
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
    { name: '预算', type: 'bar', barWidth: 14, data: subjects.value.map((s) => s.budget) },
    { name: '财经占用', type: 'bar', barWidth: 14, data: subjects.value.map((s) => s.used) },
  ],
}))

const financePieOption = computed(() => {
  if (!project.value) return {}
  const p = project.value
  return {
    color: ['#60a5fa', '#22d3ee', '#f5a623'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['48%', '70%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{c}万', fontSize: 11 },
        data: [
          { name: '期初', value: p.financeOpening || 0 },
          { name: '本期发生', value: p.financePeriod || 0 },
          { name: '余额口径', value: p.financeBalance || 0 },
        ].filter((d) => d.value > 0),
      },
    ],
  }
})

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
        axisLine: { lineStyle: { width: 12, color: [[1, 'rgba(61,139,255,0.18)']] } },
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

const receivePieOption = computed(() => {
  const plan = receiveNodes.value.reduce((s, n) => s + n.planAmount, 0)
  const actual = receiveNodes.value.reduce((s, n) => s + n.actualAmount, 0)
  const remain = Math.max(plan - actual, 0)
  return {
    color: ['#22d3ee', '#3d8bff'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    title: {
      text: plan ? `${Math.round((actual / plan) * 1000) / 10}%` : '—',
      subtext: '收款执行',
      left: 'center',
      top: '38%',
      textStyle: { color: '#e8f1ff', fontSize: 18, fontWeight: 700 },
      subtextStyle: { color: '#8fb0dc', fontSize: 11 },
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '46%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{c}', fontSize: 11 },
        data: plan
          ? [
              { name: '已到款', value: actual },
              { name: '未到款', value: remain },
            ]
          : [{ name: '暂无收款节点', value: 1 }],
      },
    ],
  }
})

const payPieOption = computed(() => {
  const plan = payNodes.value.reduce((s, n) => s + n.planAmount, 0)
  const actual = payNodes.value.reduce((s, n) => s + n.actualAmount, 0)
  const remain = Math.max(plan - actual, 0)
  return {
    color: ['#34d399', '#f5a623'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    title: {
      text: plan ? `${Math.round((actual / plan) * 1000) / 10}%` : '—',
      subtext: '付款执行',
      left: 'center',
      top: '38%',
      textStyle: { color: '#e8f1ff', fontSize: 18, fontWeight: 700 },
      subtextStyle: { color: '#8fb0dc', fontSize: 11 },
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '46%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{c}', fontSize: 11 },
        data: plan
          ? [
              { name: '已付款', value: actual },
              { name: '未付款', value: remain },
            ]
          : [{ name: '暂无付款节点', value: 1 }],
      },
    ],
  }
})

const receiveNodeBarOption = computed(() => ({
  color: ['#3d8bff', '#22d3ee'],
  tooltip: { trigger: 'axis' },
  legend: { data: ['计划金额', '已执行'], textStyle: { color: '#9ec1ef' }, top: 0 },
  grid: { left: 40, right: 12, top: 32, bottom: 28 },
  xAxis: {
    type: 'category',
    data: receiveNodes.value.map((n) => n.name),
    axisLabel: { color: '#8fb0dc', fontSize: 10, interval: 0 },
    axisLine: { lineStyle: { color: 'rgba(61,139,255,0.35)' } },
  },
  yAxis: {
    type: 'value',
    name: '万元',
    axisLabel: { color: '#8fb0dc' },
    splitLine: { lineStyle: { color: 'rgba(61,139,255,0.12)' } },
  },
  series: [
    { name: '计划金额', type: 'bar', barWidth: 12, data: receiveNodes.value.map((n) => n.planAmount) },
    { name: '已执行', type: 'bar', barWidth: 12, data: receiveNodes.value.map((n) => n.actualAmount) },
  ],
}))

const erpStatusPieOption = computed(() => {
  const map = new Map<string, number>()
  for (const row of erpRows.value) {
    map.set(row.status, (map.get(row.status) || 0) + row.amount)
  }
  const data = [...map.entries()].map(([name, value]) => ({ name, value }))
  return {
    color: ['#34d399', '#f5a623', '#3d8bff', '#94a3b8'],
    tooltip: { trigger: 'item', formatter: '{b}: {c} 万 ({d}%)' },
    legend: { bottom: 0, textStyle: { color: '#9ec1ef', fontSize: 11 } },
    series: [
      {
        type: 'pie',
        radius: ['42%', '64%'],
        center: ['50%', '44%'],
        label: { color: '#cfe3ff', formatter: '{b}\n{c}万', fontSize: 11 },
        data: data.length ? data : [{ name: '暂无数据', value: 1 }],
      },
    ],
  }
})

function nodeTagType(status: string) {
  if (status === '已完成' || status === '已付款') return 'success'
  if (status === '逾期') return 'danger'
  if (status === '部分到款' || status === '部分付款') return 'warning'
  return 'info'
}

function erpTagType(status: string) {
  if (status === '已到货') return 'success'
  if (status === '部分到货') return 'warning'
  if (status === '已取消') return 'info'
  return ''
}
</script>

<template>
  <div class="cockpit" v-if="project">
    <div class="cockpit-head">
      <div class="head-left">
        <div class="eyebrow">单项目经营驾驶舱 · 经典蓝</div>
        <h1>项目看板驾驶舱</h1>
        <p class="sub">
          <template v-if="isExplore">开拓项目：查看进展上报（周进展 / 不定期）</template>
          <template v-else>立项项目：预算支出 · 计划节点 · 合同收付款 · ERP</template>
        </p>
      </div>
      <div class="head-right">
        <div class="selector">
          <span class="sel-label">选择项目</span>
          <el-select
            v-model="selectedId"
            filterable
            placeholder="请选择项目"
            style="width: 360px"
            size="large"
          >
            <el-option
              v-for="p in selectable"
              :key="p.id"
              :label="`[${p.type}] ${p.name}（${p.code}）`"
              :value="p.id"
            />
          </el-select>
        </div>
        <div class="meta">
          {{ project.code }} · {{ project.status }} · 负责人 {{ project.owner }} · {{ project.dept }}
        </div>
      </div>
    </div>

    <div v-if="isExplore" class="kpi-row explore-kpi">
      <div class="kpi">
        <div class="kpi-label">项目状态</div>
        <div class="kpi-value">{{ project.status }}</div>
        <div class="kpi-sub">开拓项目 · 不做项目预算</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">进展上报次数</div>
        <div class="kpi-value">{{ progressList.length }}</div>
        <div class="kpi-sub">含周进展与不定期上报</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">最近上报</div>
        <div class="kpi-value" style="font-size: 16px">{{ progressList[0]?.reportTime || '暂无' }}</div>
        <div class="kpi-sub">{{ progressList[0]?.reportType || '—' }}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">负责人</div>
        <div class="kpi-value" style="font-size: 20px">{{ project.owner }}</div>
        <div class="kpi-sub">{{ project.dept }}</div>
      </div>
    </div>

    <div v-else class="kpi-row">
      <div class="kpi">
        <div class="kpi-label">预算执行率</div>
        <div class="kpi-value">{{ rate == null ? '未建预算' : rate + '%' }}</div>
        <div class="kpi-sub" v-if="project.budgetTotal">预算 {{ project.budgetTotal }} / 占用 {{ project.budgetUsed }} 万</div>
        <div class="kpi-sub" v-else>正式项目未编制预算</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">财经三口径 · 余额</div>
        <div class="kpi-value">{{ project.financeBalance }} 万</div>
        <div class="kpi-sub">期初 {{ project.financeOpening }} · 本期 {{ project.financePeriod }}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">合同到款率</div>
        <div class="kpi-value">{{ project.contractAmount ? recv + '%' : '—' }}</div>
        <div class="kpi-sub">合同 {{ project.contractAmount || 0 }} · 已到 {{ project.receivedAmount }} 万</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">计划节点完成</div>
        <div class="kpi-value">{{ planNodes.filter(n => n.status === '已完成').length }}/{{ planNodes.length }}</div>
        <div class="kpi-sub">立项项目计划执行</div>
      </div>
      <div class="kpi" :class="{ danger: project.warn === 'danger', warn: project.warn === 'warn' }">
        <div class="kpi-label">风险状态</div>
        <div class="kpi-value">
          {{ project.warn === 'danger' ? '超支/硬控' : project.warn === 'warn' ? '达预警' : project.warn === 'paused' ? '暂停' : '正常' }}
        </div>
        <div class="kpi-sub">费用口径以财经为准 · ERP 为二期模拟</div>
      </div>
    </div>

    <!-- 开拓项目：进展情况 -->
    <section v-if="isExplore" class="panel">
      <div class="panel-title">
        <span>项目进展情况</span>
        <el-button link type="primary" @click="$router.push('/progress')">去上报进展</el-button>
      </div>
      <el-empty v-if="!progressList.length" description="暂无进展上报，可在「项目进展管理」发起不定期上报" />
      <el-timeline v-else class="progress-timeline">
        <el-timeline-item
          v-for="item in progressList"
          :key="item.id"
          :timestamp="item.reportTime"
          placement="top"
          :type="item.reportType === '不定期上报' ? 'warning' : 'primary'"
        >
          <div class="progress-card">
            <div class="progress-top">
              <el-tag size="small" :type="item.reportType === '不定期上报' ? 'warning' : 'primary'">
                {{ item.reportType }}
              </el-tag>
              <span class="muted">上报人 {{ item.reporter }}</span>
              <el-tag size="small" :type="item.pushed ? 'success' : 'info'">
                {{ item.pushed ? '已推送' : '未推送' }}
              </el-tag>
            </div>
            <div class="progress-content">{{ item.content }}</div>
            <div class="progress-next"><b>下一步：</b>{{ item.nextPlan }}</div>
            <div v-if="item.risk" class="progress-risk"><b>风险：</b>{{ item.risk }}</div>
            <div v-if="item.attachments?.length" class="muted">附件：{{ item.attachments.join('、') }}</div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </section>

    <!-- 立项项目：计划节点 + 经营图形 -->
    <template v-if="isFormal">
    <section class="panel">
      <div class="panel-title">
        <span>项目计划节点执行情况</span>
        <span class="muted">立项项目计划进度跟踪</span>
      </div>
      <div class="plan-grid">
        <VChart class="chart plan-bar" :option="planProgressOption" autoresize />
        <el-table :data="planNodes" size="small" class="dark-table">
          <el-table-column prop="name" label="计划节点" min-width="120" />
          <el-table-column prop="planDate" label="计划时间" width="110" />
          <el-table-column prop="actualDate" label="实际完成" width="110">
            <template #default="{ row }">{{ row.actualDate || '—' }}</template>
          </el-table-column>
          <el-table-column prop="owner" label="责任人" width="90" />
          <el-table-column label="进度" width="120">
            <template #default="{ row }">
              <el-progress :percentage="row.progress" :stroke-width="10" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag size="small" :type="planStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="120">
            <template #default="{ row }">{{ row.remark || '—' }}</template>
          </el-table-column>
        </el-table>
      </div>
    </section>

    <div class="chart-overview">
      <section class="panel chart-card">
        <div class="panel-title"><span>预算执行仪表</span></div>
        <VChart class="chart gauge" :option="budgetGaugeOption" autoresize />
      </section>
      <section class="panel chart-card">
        <div class="panel-title"><span>收款执行</span><span class="muted">已到 / 未到</span></div>
        <VChart class="chart pie-lg" :option="receivePieOption" autoresize />
      </section>
      <section class="panel chart-card">
        <div class="panel-title"><span>付款执行</span><span class="muted">已付 / 未付</span></div>
        <VChart class="chart pie-lg" :option="payPieOption" autoresize />
      </section>
      <section class="panel chart-card">
        <div class="panel-title"><span>ERP 采购状态</span><span class="muted">按金额</span></div>
        <VChart class="chart pie-lg" :option="erpStatusPieOption" autoresize />
      </section>
    </div>

    <div class="grid-2">
      <section class="panel">
        <div class="panel-title">
          <span>预算与支出（科目执行）</span>
          <span class="muted">财务系统映射占用</span>
        </div>
        <VChart v-if="subjects.length" class="chart" :option="subjectOption" autoresize />
        <div v-else class="empty">该项目暂无项目预算，仅展示财经支出三口径</div>
        <div class="finance-row">
          <div class="finance-pie">
            <div class="mini-title">财经支出构成</div>
            <VChart class="pie" :option="financePieOption" autoresize />
          </div>
          <el-table :data="subjects" size="small" class="dark-table" empty-text="无预算科目">
            <el-table-column prop="name" label="科目" />
            <el-table-column prop="budget" label="预算(万)" width="90" />
            <el-table-column prop="used" label="占用(万)" width="90" />
            <el-table-column label="执行率" width="90">
              <template #default="{ row }">
                {{ row.budget ? Math.round((row.used / row.budget) * 1000) / 10 : 0 }}%
              </template>
            </el-table-column>
          </el-table>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title">
          <span>合同收付款节点执行</span>
          <span class="muted">收款 {{ receiveNodes.length }} · 付款 {{ payNodes.length }}</span>
        </div>
        <div v-if="!nodes.length" class="empty">该项目暂无关联合同节点（模拟：部分项目未建合同）</div>
        <template v-else>
          <div class="mini-title">收款节点计划 vs 已执行</div>
          <VChart v-if="receiveNodes.length" class="chart node-bar" :option="receiveNodeBarOption" autoresize />
          <div class="node-block">
            <div class="node-h">收款节点</div>
            <el-table :data="receiveNodes" size="small" class="dark-table">
              <el-table-column prop="name" label="节点" min-width="110" />
              <el-table-column prop="planDate" label="计划时间" width="110" />
              <el-table-column prop="planAmount" label="计划金额" width="90" />
              <el-table-column prop="actualAmount" label="已执行" width="80" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="nodeTagType(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="node-block">
            <div class="node-h">付款节点</div>
            <el-table :data="payNodes" size="small" class="dark-table" empty-text="无付款节点">
              <el-table-column prop="name" label="节点" min-width="110" />
              <el-table-column prop="planDate" label="计划时间" width="110" />
              <el-table-column prop="planAmount" label="计划金额" width="90" />
              <el-table-column prop="actualAmount" label="已付" width="80" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="nodeTagType(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </template>
      </section>
    </div>

    <section class="panel erp-panel">
      <div class="panel-title">
        <span>项目关联 ERP 物资采购</span>
        <span class="muted">二期能力 · 当前为模拟数据 · 共 {{ erpSummary.count }} 单</span>
      </div>
      <div class="erp-summary">
        <div class="erp-card"><b>{{ erpSummary.total }}</b><i>采购金额(万)</i></div>
        <div class="erp-card"><b>{{ erpSummary.arrived }}</b><i>已到货金额(万)</i></div>
        <div class="erp-card"><b>{{ erpSummary.inPurchase }}</b><i>在途/部分到货单</i></div>
        <div class="erp-card"><b>{{ erpSummary.count }}</b><i>采购单据数</i></div>
      </div>
      <el-table :data="erpRows" size="small" class="dark-table" empty-text="该项目暂无 ERP 采购关联数据">
        <el-table-column prop="poNo" label="采购订单号" width="130" />
        <el-table-column prop="material" label="物资名称" min-width="120" />
        <el-table-column prop="spec" label="规格" width="110" />
        <el-table-column label="数量" width="90">
          <template #default="{ row }">{{ row.qty }} {{ row.unit }}</template>
        </el-table-column>
        <el-table-column prop="amount" label="金额(万)" width="90" />
        <el-table-column prop="supplier" label="供应商" min-width="110" />
        <el-table-column prop="planDate" label="计划到货" width="110" />
        <el-table-column prop="receiveDate" label="实际到货" width="110">
          <template #default="{ row }">{{ row.receiveDate || '—' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="erpTagType(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </section>
    </template>
  </div>
</template>

<style scoped>
.cockpit {
  min-height: 100%;
  padding: 18px 20px 24px;
  background:
    radial-gradient(1000px 420px at 8% -8%, rgba(47, 107, 255, 0.28), transparent 60%),
    radial-gradient(800px 360px at 92% 0%, rgba(34, 211, 238, 0.12), transparent 55%),
    linear-gradient(180deg, #071628 0%, #0a1f3a 100%);
  color: #e8f1ff;
}

.cockpit-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.eyebrow {
  font-size: 12px;
  color: #7dd3fc;
  letter-spacing: 0.06em;
}

h1 {
  margin: 4px 0;
  font-size: 24px;
  font-weight: 720;
}

.sub,
.meta,
.muted {
  color: #93c5fd;
  font-size: 12px;
}

.head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sel-label {
  font-size: 13px;
  color: #bfdbfe;
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.kpi-row.explore-kpi {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.kpi {
  border: 1px solid var(--cockpit-border);
  background: linear-gradient(180deg, rgba(18, 48, 88, 0.9), rgba(10, 30, 58, 0.9));
  border-radius: 10px;
  padding: 12px;
}

.kpi.danger {
  border-color: rgba(229, 72, 77, 0.55);
}

.kpi.warn {
  border-color: rgba(245, 166, 35, 0.55);
}

.kpi-label {
  font-size: 12px;
  color: #9ec1ef;
}

.kpi-value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 740;
}

.kpi-sub {
  margin-top: 4px;
  font-size: 11px;
  color: #7aa2d4;
}

.progress-timeline {
  padding: 8px 12px 0;
}

.progress-card {
  border: 1px solid rgba(61, 139, 255, 0.25);
  background: rgba(7, 24, 48, 0.45);
  border-radius: 8px;
  padding: 10px 12px;
}

.progress-top {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 6px;
}

.progress-content {
  font-size: 13px;
  line-height: 1.5;
}

.progress-next,
.progress-risk {
  margin-top: 6px;
  font-size: 12px;
  color: #bfdbfe;
}

.progress-risk {
  color: #fbbf24;
}

.plan-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.2fr;
  gap: 12px;
}

.plan-bar {
  height: 220px;
}

.chart-overview {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.chart-card .gauge,
.chart-card .pie-lg {
  height: 180px;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.node-bar {
  height: 170px;
  margin-bottom: 8px;
}

.panel {
  border: 1px solid var(--cockpit-border);
  background: var(--cockpit-panel);
  border-radius: 12px;
  padding: 12px 14px;
}

.panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 650;
  margin-bottom: 10px;
}

.chart {
  height: 220px;
  width: 100%;
}

.pie {
  height: 160px;
  width: 100%;
}

.finance-row {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 10px;
  margin-top: 8px;
  align-items: start;
}

.mini-title {
  font-size: 12px;
  color: #93c5fd;
}

.empty {
  padding: 28px 12px;
  text-align: center;
  color: #8fb0dc;
  font-size: 13px;
  border: 1px dashed rgba(61, 139, 255, 0.28);
  border-radius: 8px;
}

.node-block + .node-block {
  margin-top: 12px;
}

.node-h {
  font-size: 12px;
  color: #7dd3fc;
  margin-bottom: 6px;
}

.erp-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 12px;
}

.erp-card {
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 8px;
  padding: 10px 12px;
  background: rgba(7, 24, 48, 0.45);
}

.erp-card b {
  display: block;
  font-size: 20px;
}

.erp-card i {
  font-style: normal;
  font-size: 11px;
  color: #8fb0dc;
}

:deep(.dark-table) {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: rgba(15, 40, 72, 0.9);
  --el-table-row-hover-bg-color: rgba(47, 107, 255, 0.16);
  --el-table-text-color: #dbeafe;
  --el-table-header-text-color: #93c5fd;
  --el-table-border-color: rgba(61, 139, 255, 0.18);
  background: transparent;
}

:deep(.dark-table .el-table__inner-wrapper::before) {
  display: none;
}

:deep(.el-select .el-select__wrapper) {
  background: rgba(10, 30, 58, 0.9);
  box-shadow: 0 0 0 1px rgba(61, 139, 255, 0.45) inset;
}

@media (max-width: 1400px) {
  .kpi-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .chart-overview {
    grid-template-columns: 1fr 1fr;
  }
  .plan-grid,
  .grid-2,
  .finance-row,
  .erp-summary {
    grid-template-columns: 1fr;
  }
}
</style>
