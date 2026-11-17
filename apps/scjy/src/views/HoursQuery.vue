<script setup lang="ts">
import { hoursRows } from '@/mock/data'
</script>

<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">工时查询</h2>
      <p class="muted">工时仅汇总统计、不计价、不占用预算（模拟）。</p>
    </div>
    <div class="page-card">
      <el-table :data="hoursRows" stripe>
        <el-table-column prop="dept" label="部门" />
        <el-table-column prop="month" label="自然月" />
        <el-table-column prop="hours" label="工时合计(h)" />
        <el-table-column prop="status" label="状态" />
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
</style>
