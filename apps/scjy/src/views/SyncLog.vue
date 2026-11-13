<script setup lang="ts">
import { syncLogs } from '@/mock/data'
</script>

<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">同步日志</h2>
      <p class="muted">财经每晚定时拉取与手工补拉记录（模拟）</p>
    </div>
    <div class="page-card">
      <el-table :data="syncLogs" stripe>
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="type" label="类型" width="110" />
        <el-table-column prop="result" label="结果" width="90" />
        <el-table-column prop="detail" label="详情" min-width="220" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
</style>
