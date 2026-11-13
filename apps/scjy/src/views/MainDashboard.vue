<script setup lang="ts">
import { useRouter } from 'vue-router'
import { exploreStats, formalStats, overviewKpi } from '@/mock/data'

const router = useRouter()
</script>

<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">主看板</h2>
      <p class="muted">经营关键指标聚合页（模拟）。董事长决策建议优先使用「公司经营总览」。</p>
    </div>
    <div class="cards">
      <div class="page-card click" @click="router.push('/overview')">
        <div class="muted">进入驾驶舱</div>
        <div class="big">公司经营总览</div>
        <div class="muted">经典蓝 · KPI / 管线 / 收支 / 风险</div>
      </div>
      <div class="page-card">
        <div class="muted">开拓项目</div>
        <div class="big">{{ exploreStats.total }}</div>
        <div class="muted">运行中 {{ exploreStats.running }} · 转正式 {{ exploreStats.converted }}</div>
      </div>
      <div class="page-card">
        <div class="muted">正式项目</div>
        <div class="big">{{ formalStats.total }}</div>
        <div class="muted">进行中 {{ formalStats.active }} · 完结 {{ formalStats.finished }}</div>
      </div>
      <div class="page-card">
        <div class="muted">年度预计到款</div>
        <div class="big">{{ overviewKpi.yearExpectedReceive }} 万</div>
        <div class="muted">已到 {{ overviewKpi.yearReceived }} + 预计 {{ overviewKpi.yearPlanReceive }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.big { font-size: 26px; font-weight: 720; margin: 8px 0; }
.click { cursor: pointer; border-color: #bfdbfe; background: #eff6ff; }
@media (max-width: 1100px) { .cards { grid-template-columns: 1fr 1fr; } }
</style>
