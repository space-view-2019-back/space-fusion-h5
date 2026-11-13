<script setup lang="ts">
import { funnelStages } from '@/mock/data'
</script>

<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">项目开展周期检验</h2>
      <p class="muted">检验开拓→转正→执行→结项的周期健康度（模拟数据）</p>
    </div>
    <div class="steps page-card">
      <div v-for="(s, idx) in funnelStages" :key="s.name" class="step">
        <div class="idx">{{ idx + 1 }}</div>
        <div>
          <div class="name">{{ s.name }}</div>
          <div class="muted">当前存量 {{ s.value }}</div>
        </div>
      </div>
    </div>
    <div class="page-card">
      <el-alert
        title="检验结论（模拟）"
        type="warning"
        :closable="false"
        description="开拓项目平均停留 11.2 周；转正周期偏长的项目 3 个；正式项目暂停超 60 天 1 个。建议关注低空经济监测方案开拓与电力巡检机器人集成。"
      />
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.step { display: flex; gap: 10px; align-items: center; padding: 8px; border: 1px dashed var(--border); border-radius: 10px; }
.idx { width: 28px; height: 28px; border-radius: 50%; background: var(--brand); color: #fff; display: grid; place-items: center; font-weight: 700; }
.name { font-weight: 650; }
</style>
