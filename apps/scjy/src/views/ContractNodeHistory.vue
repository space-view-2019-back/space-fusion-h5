<script setup lang="ts">
import { computed, ref } from 'vue'
import { contractNodeHistories } from '@/mock/data'

const side = ref('')
const status = ref('')
const keyword = ref('')

const filtered = computed(() =>
  contractNodeHistories.filter((h) => {
    if (side.value && h.side !== side.value) return false
    if (status.value && h.status !== status.value) return false
    if (keyword.value && !`${h.project}${h.contractId}${h.nodeName}${h.applicant}`.includes(keyword.value)) {
      return false
    }
    return true
  }),
)

function statusType(s: string) {
  if (s === '已通过') return 'success'
  if (s === '审批中') return 'warning'
  if (s === '已驳回') return 'danger'
  return 'info'
}

function reset() {
  side.value = ''
  status.value = ''
  keyword.value = ''
}
</script>

<template>
  <div class="page">
    <div class="page-card head">
      <div>
        <h2 class="page-title">合同节点调整履历</h2>
        <p class="muted">展示合同收款/付款节点的计划时间变更、金额调整、确认完成等留痕记录（模拟）</p>
      </div>
    </div>

    <div class="page-card filters">
      <el-select v-model="side" clearable placeholder="收/付款" style="width: 120px">
        <el-option label="收款" value="收款" />
        <el-option label="付款" value="付款" />
      </el-select>
      <el-select v-model="status" clearable placeholder="审批状态" style="width: 130px">
        <el-option label="已通过" value="已通过" />
        <el-option label="审批中" value="审批中" />
        <el-option label="已驳回" value="已驳回" />
      </el-select>
      <el-input v-model="keyword" clearable placeholder="搜索项目/合同/节点/申请人" style="width: 260px" />
      <el-button @click="reset">重置</el-button>
    </div>

    <div class="page-card">
      <el-table :data="filtered" stripe>
        <el-table-column prop="applyTime" label="申请时间" width="160" />
        <el-table-column prop="contractId" label="合同编号" width="90" />
        <el-table-column prop="project" label="关联项目" min-width="160" />
        <el-table-column prop="side" label="类型" width="70" />
        <el-table-column prop="nodeName" label="节点" min-width="110" />
        <el-table-column prop="changeType" label="调整类型" width="120" />
        <el-table-column prop="beforeValue" label="变更前" width="110" />
        <el-table-column prop="afterValue" label="变更后" width="120" />
        <el-table-column prop="reason" label="调整原因" min-width="180" show-overflow-tooltip />
        <el-table-column label="材料" width="70">
          <template #default="{ row }">
            <el-tag v-if="row.hasMaterial" size="small" type="success">有</el-tag>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="applicant" label="申请人" width="80" />
        <el-table-column prop="approver" label="审批人" width="110" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="statusType(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approveTime" label="审批时间" width="160">
          <template #default="{ row }">{{ row.approveTime || '—' }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.head { display: flex; justify-content: space-between; align-items: center; }
.filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.muted { color: var(--text-sub); font-size: 12px; }
</style>
