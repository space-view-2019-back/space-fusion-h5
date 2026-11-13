<script setup lang="ts">
import { useRouter } from 'vue-router'
import { overviewKpi, approvals, risks } from '@/mock/data'

const router = useRouter()
</script>

<template>
  <div class="page">
    <div class="hero page-card">
      <div>
        <div class="eyebrow">我的工作台</div>
        <h2>张伟的工作台</h2>
        <p class="muted">快速进入董事长经营总览、项目看板与待办审批</p>
        <div class="actions">
          <el-button type="primary" size="large" @click="router.push('/overview')">进入公司经营总览</el-button>
          <el-button size="large" @click="router.push('/ai-assistant')">AI智能助手</el-button>
          <el-button size="large" @click="router.push('/project-board')">打开项目看板</el-button>
          <el-button size="large" @click="router.push('/project-cockpit')">项目看板驾驶舱</el-button>
        </div>
      </div>
      <div class="hero-side">
        <div class="pill">正式在研 {{ overviewKpi.formalActive }}</div>
        <div class="pill">转换率 {{ overviewKpi.conversionRate }}%</div>
        <div class="pill danger">风险项目 {{ overviewKpi.budgetRiskCount }}</div>
        <div class="pill">待审批 {{ approvals.length }}</div>
      </div>
    </div>

    <div class="grid">
      <div class="page-card">
        <h3>待我审批</h3>
        <div v-for="a in approvals" :key="a.id" class="line" @click="router.push('/approvals')">
          <div>{{ a.title }}</div>
          <div class="muted">{{ a.time }}</div>
        </div>
      </div>
      <div class="page-card">
        <h3>风险速览</h3>
        <div v-for="r in risks.slice(0, 4)" :key="r.id" class="line" @click="router.push('/projects?tab=risk')">
          <div><span class="warn-dot" :class="r.level" />{{ r.projectName }}</div>
          <div class="muted">{{ r.metric }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.hero { display: flex; justify-content: space-between; gap: 20px; align-items: center; background: linear-gradient(120deg, #eff6ff, #fff); }
.eyebrow { color: var(--brand); font-size: 12px; font-weight: 650; }
h2 { margin: 6px 0; }
.actions { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 10px; }
.hero-side { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; min-width: 260px; }
.pill { background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; font-weight: 650; }
.pill.danger { color: var(--danger); border-color: #fecaca; background: #fff1f2; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
h3 { margin: 0 0 10px; font-size: 15px; }
.line { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f1f5f9; cursor: pointer; }
.line:last-child { border-bottom: 0; }
</style>
