<script setup lang="ts">
import { financeRows, overviewKpi } from '@/mock/data'
</script>

<template>
  <div class="page">
    <div class="page-card head">
      <div>
        <h2 class="page-title">财务支出</h2>
        <p class="muted">一期对接财经拉取 · 最近同步 {{ overviewKpi.syncTime }}</p>
      </div>
      <el-button type="primary">手工更新拉取（模拟）</el-button>
    </div>
    <div class="page-card">
      <el-table :data="financeRows" stripe>
        <el-table-column prop="project" label="项目" min-width="180" />
        <el-table-column prop="subject" label="科目" width="120" />
        <el-table-column prop="opening" label="期初(万)" width="100" />
        <el-table-column prop="period" label="本期发生(万)" width="120" />
        <el-table-column prop="balance" label="余额(万)" width="100" />
        <el-table-column prop="syncTime" label="同步时间" width="160" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.head { display: flex; justify-content: space-between; align-items: center; }
</style>
