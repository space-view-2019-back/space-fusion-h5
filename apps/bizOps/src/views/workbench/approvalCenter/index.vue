<template>
  <div class="page">
    <div class="page-card">
      <h2 class="page-title">审批中心</h2>
      <p class="muted">
        公司领导待办：正式立项/转正、暂停恢复、结项关闭等（不含市场开拓终审、不含预算终审）
      </p>
    </div>

    <div class="page-card table-card">
      <el-table :data="approvals" stripe height="100%">
        <el-table-column prop="title" label="单据" min-width="260" />
        <el-table-column prop="type" label="类型" width="110" />
        <el-table-column prop="applicant" label="申请人" width="90" />
        <el-table-column prop="time" label="提交时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default>
            <el-button size="small" type="primary" @click="act('通过')">
              通过
            </el-button>
            <el-button size="small" @click="act('驳回')">驳回</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'

import { approvals } from '../mock/approvals'

const act = (kind: string) => {
  ElMessage.success(`已模拟${kind}（无后端）`)
}
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.page-card {
  background: var(--fill-dark);
  border: 1px solid var(--border-dark);
  border-radius: 10px;
  padding: 16px 18px;
  flex-shrink: 0;
}

.table-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 12px 16px 16px;
}

.page-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 650;
  color: var(--text-primary);
}

.muted {
  margin: 0;
  color: var(--text-regular);
  font-size: 12px;
}
</style>
