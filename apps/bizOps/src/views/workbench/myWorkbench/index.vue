<template>
  <div class="page">
    <div class="page-card hero">
      <div>
        <div class="eyebrow">我的工作台</div>
        <h2 class="page-title">{{ displayName }}的工作台</h2>
        <p class="muted">快速进入董事长经营总览、项目看板与待办审批</p>
        <div class="actions">
          <el-button type="primary" size="large" @click="go('/business-dashboard')">
            进入公司经营总览
          </el-button>
          <el-button size="large" @click="go('/ai-assistant')">
            AI智能助手
          </el-button>
          <el-button size="large" @click="go('/projects')">打开项目看板</el-button>
          <el-button size="large" @click="go('/cockpit')">
            项目看板驾驶舱
          </el-button>
        </div>
      </div>
      <div class="hero-side">
        <div class="pill">正式在研 {{ overviewKpi.formalActive }}</div>
        <div class="pill">转换率 {{ conversionRate }}%</div>
        <div class="pill danger">风险项目 {{ overviewKpi.budgetRiskCount }}</div>
        <div class="pill">待审批 {{ approvals.length }}</div>
      </div>
    </div>

    <div class="grid">
      <div class="page-card">
        <h3>待我审批</h3>
        <div
          v-for="a in approvals"
          :key="a.id"
          class="line"
          @click="go('/approvals')"
        >
          <div>{{ a.title }}</div>
          <div class="muted">{{ a.time }}</div>
        </div>
      </div>
      <div class="page-card">
        <h3>风险速览</h3>
        <div
          v-for="r in risks.slice(0, 4)"
          :key="r.id"
          class="line"
          @click="go('/projects')"
        >
          <div>
            <span class="warn-dot" :class="r.level" />
            {{ r.projectName }}
          </div>
          <div class="muted">{{ r.metric }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useUserStore } from '@common/store'

import {
  exploreStats,
  overviewKpi,
  risks,
} from '@/views/overviewDashboard/mock'

import { approvals } from '../mock/approvals'

const router = useRouter()
const userStore = useUserStore()

const displayName = computed(
  () => userStore.userInfo?.username || userStore.userInfo?.nickname || '用户'
)

const conversionRate = computed(
  () => Math.round((exploreStats.converted / exploreStats.total) * 1000) / 10
)

const go = (path: string) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: auto;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
}

.hero {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
  background: linear-gradient(
    120deg,
    color-mix(in srgb, var(--el-color-primary) 8%, var(--fill-dark)),
    var(--fill-dark)
  );
}

.eyebrow {
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 650;
}

.page-title {
  margin: 6px 0;
  font-size: 22px;
  font-weight: 650;
  color: var(--text-primary);
}

.muted {
  margin: 0;
  color: var(--text-regular);
  font-size: 12px;
}

.actions {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-side {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  min-width: 260px;
}

.pill {
  background: var(--el-bg-color, #fff);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 10px 12px;
  font-weight: 650;
  color: var(--text-primary);
}

.pill.danger {
  color: var(--el-color-danger, #e5484d);
  border-color: color-mix(
    in srgb,
    var(--el-color-danger, #e5484d) 35%,
    transparent
  );
  background: color-mix(
    in srgb,
    var(--el-color-danger, #e5484d) 8%,
    var(--el-bg-color, #fff)
  );
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

h3 {
  margin: 0 0 10px;
  font-size: 15px;
  color: var(--text-primary);
}

.line {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-lighter, var(--border-dark));
  cursor: pointer;
  color: var(--text-primary);
}

.line:last-child {
  border-bottom: 0;
}

.warn-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
  vertical-align: middle;
}

.warn-dot.warn {
  background: var(--el-color-warning, #f5a623);
}

.warn-dot.danger {
  background: var(--el-color-danger, #e5484d);
}

@media (max-width: 900px) {
  .hero {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-side {
    min-width: 0;
  }

  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
