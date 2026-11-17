<script setup lang="ts">
import { projects, execRate } from '@/mock/data'

const rows = projects.filter((p) => p.type === '正式')
</script>

<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">项目预算</h2>
      <p class="muted">仅正式项目支持项目预算；市场开拓不做预算。执行数来自财经映射。</p>
    </div>
    <div class="page-card">
      <el-table :data="rows" stripe>
        <el-table-column prop="name" label="项目" min-width="180" />
        <el-table-column prop="code" label="代号" width="120" />
        <el-table-column label="预算总额(万)" width="120">
          <template #default="{ row }">
            <span v-if="row.budgetTotal == null">未建预算</span>
            <span v-else>{{ row.budgetTotal }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="budgetUsed" label="已占用(万)" width="110" />
        <el-table-column label="执行率" width="100">
          <template #default="{ row }">
            <span v-if="execRate(row) == null">—</span>
            <span v-else>{{ execRate(row) }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="预警" width="90">
          <template #default="{ row }">
            <span class="warn-dot" :class="row.warn" />
            {{ row.warn }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
</style>
