<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { contracts, projects, type ContractItem } from '@/mock/data'

const selected = ref<ContractItem[]>([])
const dialogVisible = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref()

const form = reactive({
  project: '',
  type: '收款' as '收款' | '付款',
  amount: 0,
  executed: 0,
  status: '执行中',
})

const rules = {
  project: [{ required: true, message: '请选择关联项目', trigger: 'change' }],
  type: [{ required: true, message: '请选择合同类型', trigger: 'change' }],
  amount: [{ required: true, message: '请输入合同金额', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const projectOptions = computed(() =>
  projects.filter((p) => p.type === '正式').map((p) => ({ label: p.name, value: p.name })),
)

function onSelectionChange(rows: ContractItem[]) {
  selected.value = rows
}

function resetForm() {
  form.project = projectOptions.value[0]?.value || ''
  form.type = '收款'
  form.amount = 0
  form.executed = 0
  form.status = '执行中'
}

function openCreate() {
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(row?: ContractItem) {
  const target = row || selected.value[0]
  if (!target) {
    ElMessage.warning('请先选择一条合同')
    return
  }
  if (!row && selected.value.length > 1) {
    ElMessage.warning('编辑仅支持选择一条记录')
    return
  }
  editingId.value = target.id
  form.project = target.project
  form.type = target.type
  form.amount = target.amount
  form.executed = target.type === '收款' ? (target.received ?? 0) : (target.paid ?? 0)
  form.status = target.status
  dialogVisible.value = true
}

async function submitForm() {
  await formRef.value?.validate()
  if (editingId.value) {
    const idx = contracts.findIndex((c) => c.id === editingId.value)
    if (idx >= 0) {
      const next: ContractItem = {
        id: contracts[idx].id,
        project: form.project,
        type: form.type,
        amount: form.amount,
        status: form.status,
      }
      if (form.type === '收款') next.received = form.executed
      else next.paid = form.executed
      Object.assign(contracts[idx], next)
      ElMessage.success('合同已更新（模拟）')
    }
  } else {
    const id = `C${String(Date.now()).slice(-5)}`
    const next: ContractItem = {
      id,
      project: form.project,
      type: form.type,
      amount: form.amount,
      status: form.status,
    }
    if (form.type === '收款') next.received = form.executed
    else next.paid = form.executed
    contracts.unshift(next)
    ElMessage.success('合同已新增（模拟）')
  }
  dialogVisible.value = false
}

async function removeSelected(row?: ContractItem) {
  const targets = row ? [row] : selected.value
  if (!targets.length) {
    ElMessage.warning('请先选择要删除的合同')
    return
  }
  await ElMessageBox.confirm(`确认删除选中的 ${targets.length} 份合同？此为前端模拟，刷新后恢复初始数据。`, '删除确认', {
    type: 'warning',
  })
  const ids = new Set(targets.map((t) => t.id))
  for (let i = contracts.length - 1; i >= 0; i--) {
    if (ids.has(contracts[i].id)) contracts.splice(i, 1)
  }
  selected.value = []
  ElMessage.success('已删除（模拟）')
}
</script>

<template>
  <div class="page">
    <div class="page-card head">
      <div>
        <h2 class="page-title">合同与收付款管理</h2>
        <p class="muted">收款/付款合同清单 · 支持新增 / 编辑 / 删除（前端模拟）</p>
      </div>
      <div class="head-actions">
        <el-button type="primary" @click="openCreate">新增</el-button>
        <el-button @click="openEdit()">编辑</el-button>
        <el-button type="danger" plain @click="removeSelected()">删除</el-button>
      </div>
    </div>

    <div class="page-card">
      <el-table :data="contracts" stripe @selection-change="onSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column prop="id" label="合同编号" width="90" />
        <el-table-column prop="project" label="关联项目" min-width="180" />
        <el-table-column prop="type" label="类型" width="80" />
        <el-table-column label="金额(万)" width="100">
          <template #default="{ row }">{{ row.amount }}</template>
        </el-table-column>
        <el-table-column label="已执行(万)" width="110">
          <template #default="{ row }">{{ row.received ?? row.paid ?? 0 }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="removeSelected(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑合同' : '新增合同'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="关联项目" prop="project">
          <el-select v-model="form.project" filterable style="width: 100%">
            <el-option v-for="p in projectOptions" :key="p.value" :label="p.label" :value="p.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="合同类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="收款">收款合同</el-radio>
            <el-radio value="付款">付款合同</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="合同金额" prop="amount">
          <el-input-number v-model="form.amount" :min="0" :controls="false" style="width: 100%" />
          <div class="muted">单位：万元</div>
        </el-form-item>
        <el-form-item :label="form.type === '收款' ? '已到款' : '已付款'">
          <el-input-number v-model="form.executed" :min="0" :controls="false" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="执行中" value="执行中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已作废" value="已作废" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.head { display: flex; justify-content: space-between; align-items: center; }
.head-actions { display: flex; gap: 8px; }
.muted { color: var(--text-sub); font-size: 12px; margin-top: 4px; }
</style>
