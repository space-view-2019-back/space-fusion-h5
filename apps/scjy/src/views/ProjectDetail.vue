<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import {
  budgetSubjects,
  execRate,
  projects,
  receiveRate,
} from '@/mock/data'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const route = useRoute()
const router = useRouter()

const project = computed(() => projects.find((p) => p.id === route.params.id) || projects[0])
const rate = computed(() => execRate(project.value))

const subjectOption = computed(() => ({
  color: ['#93c5fd', '#2f6bff'],
  tooltip: { trigger: 'axis' },
  legend: { data: ['预算', '已占用'] },
  grid: { left: 40, right: 20, top: 36, bottom: 28 },
  xAxis: { type: 'category', data: budgetSubjects.map((s) => s.name) },
  yAxis: { type: 'value', name: '万元' },
  series: [
    { name: '预算', type: 'bar', data: budgetSubjects.map((s) => s.budget) },
    { name: '已占用', type: 'bar', data: budgetSubjects.map((s) => s.used) },
  ],
}))
</script>

<template>
  <div class="page" v-if="project">
    <div class="page-card head">
      <div>
        <el-button text @click="router.back()">← 返回</el-button>
        <h2 class="page-title">{{ project.name }}</h2>
        <p class="muted">
          {{ project.code }} · {{ project.type }} · {{ project.status }} · 负责人 {{ project.owner }}
          <template v-if="project.convertedFrom"> · 来源开拓 {{ project.convertedFrom }}</template>
        </p>
      </div>
      <el-tag :type="project.warn === 'danger' ? 'danger' : project.warn === 'warn' ? 'warning' : 'success'">
        {{ project.warn === 'danger' ? '已超支/达硬控' : project.warn === 'warn' ? '达预警阈值' : project.warn === 'paused' ? '暂停/终止' : '正常' }}
      </el-tag>
    </div>

    <div class="kpi-grid">
      <div class="page-card">
        <div class="muted">预算执行率</div>
        <div class="big">{{ rate == null ? '未建预算' : rate + '%' }}</div>
        <div class="muted" v-if="project.budgetTotal">预算 {{ project.budgetTotal }} / 已占用 {{ project.budgetUsed }} 万</div>
      </div>
      <div class="page-card">
        <div class="muted">财经三口径（万）</div>
        <div class="big">{{ project.financeBalance }}</div>
        <div class="muted">期初 {{ project.financeOpening }} · 本期 {{ project.financePeriod }} · 余额 {{ project.financeBalance }}</div>
      </div>
      <div class="page-card">
        <div class="muted">合同到款</div>
        <div class="big">{{ project.contractAmount ? receiveRate(project) + '%' : '—' }}</div>
        <div class="muted">合同 {{ project.contractAmount || 0 }} · 已到 {{ project.receivedAmount }} · 今年预计 {{ project.expectedReceiveYear }}</div>
      </div>
      <div class="page-card">
        <div class="muted">工时汇总（不计价）</div>
        <div class="big">{{ project.hours }} h</div>
        <div class="muted">仅统计，不占用预算</div>
      </div>
    </div>

    <div class="two">
      <div class="page-card">
        <h3>科目预算执行（财务映射）</h3>
        <VChart v-if="project.budgetTotal" class="chart" :option="subjectOption" autoresize />
        <el-empty v-else description="该正式项目尚未编制预算，仅展示财经支出" />
      </div>
      <div class="page-card">
        <h3>收付款摘要</h3>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="收款合同额">{{ project.contractAmount || 0 }} 万</el-descriptions-item>
          <el-descriptions-item label="已到款">{{ project.receivedAmount }} 万</el-descriptions-item>
          <el-descriptions-item label="到款率">{{ project.contractAmount ? receiveRate(project) + '%' : '—' }}</el-descriptions-item>
          <el-descriptions-item label="今年预计到款">{{ project.expectedReceiveYear }} 万</el-descriptions-item>
          <el-descriptions-item label="付款摘要">付款合同 180 万 · 已付 120 万（模拟）</el-descriptions-item>
        </el-descriptions>
        <h3 class="mt">收款节点</h3>
        <el-timeline>
          <el-timeline-item timestamp="2026-03-15" type="success">首付款 30% · 已到齐</el-timeline-item>
          <el-timeline-item timestamp="2026-08-20" type="warning">进度款 40% · 部分到款</el-timeline-item>
          <el-timeline-item timestamp="2026-12-30">验收款 30% · 未到</el-timeline-item>
        </el-timeline>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.head { display: flex; justify-content: space-between; align-items: flex-start; }
.kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.big { font-size: 28px; font-weight: 700; margin: 6px 0; }
.two { display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; }
.chart { height: 300px; }
h3 { margin: 0 0 12px; font-size: 15px; }
.mt { margin-top: 18px; }
@media (max-width: 1100px) {
  .kpi-grid, .two { grid-template-columns: 1fr; }
}
</style>
