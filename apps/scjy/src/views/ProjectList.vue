<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  execRate,
  projects,
  receiveRate,
  type ProjectItem,
  type ProjectStatus,
  type ProjectType,
} from '@/mock/data'

const route = useRoute()
const router = useRouter()
const pageTitle = computed(() => (route.meta.title as string) || '项目看板')
const isManage = computed(() => route.path === '/projects' || route.name === 'projects')

const tab = ref((route.query.tab as string) || 'all')
const type = ref((route.query.type as string) || '')
const status = ref((route.query.status as string) || '')
const keyword = ref((route.query.keyword as string) || '')
const warnOnly = ref(false)
const selected = ref<ProjectItem[]>([])

const dialogVisible = ref(false)
const editingId = ref<string | null>(null)
const formRef = ref()
const form = reactive({
  name: '',
  code: '',
  type: '正式' as ProjectType,
  status: '进行中' as ProjectStatus,
  owner: '',
  dept: '科研质量部',
  budgetTotal: null as number | null,
})

const rules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入项目代号', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  owner: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
}

watch(
  () => route.query,
  (q) => {
    tab.value = (q.tab as string) || 'all'
    type.value = (q.type as string) || ''
    status.value = (q.status as string) || ''
    keyword.value = (q.keyword as string) || ''
    if (q.tab === 'risk') warnOnly.value = true
  },
  { immediate: true },
)

const filtered = computed(() => {
  return projects.filter((p) => {
    if (tab.value === 'explore' && p.type !== '开拓') return false
    if (tab.value === 'formal' && p.type !== '正式') return false
    if (tab.value === 'risk' && !(p.warn === 'warn' || p.warn === 'danger')) return false
    if (tab.value === 'receive' && (!p.contractAmount || p.type !== '正式')) return false
    if (type.value && p.type !== type.value) return false
    if (status.value && p.status !== status.value) return false
    if (warnOnly.value && p.warn === 'normal') return false
    if (keyword.value && !`${p.name}${p.code}${p.owner}`.includes(keyword.value)) return false
    return true
  })
})

const summary = computed(() => {
  const list = filtered.value
  const contract = list.reduce((s, p) => s + p.contractAmount, 0)
  const received = list.reduce((s, p) => s + p.receivedAmount, 0)
  const expense = list.reduce((s, p) => s + p.financeBalance, 0)
  const withBudget = list.filter((p) => p.budgetTotal)
  const avgExec =
    withBudget.length === 0
      ? 0
      : Math.round(
          (withBudget.reduce((s, p) => s + (execRate(p) || 0), 0) / withBudget.length) * 10,
        ) / 10
  return { count: list.length, contract, received, expense, avgExec }
})

function openDetail(row: ProjectItem) {
  if (isManage.value) return
  if (row.type === '正式') {
    router.push({ path: '/project-cockpit', query: { id: row.id } })
  } else {
    router.push(`/projects/${row.id}`)
  }
}

function reset() {
  tab.value = 'all'
  type.value = ''
  status.value = ''
  keyword.value = ''
  warnOnly.value = false
  router.replace({ path: isManage.value ? '/projects' : '/project-board' })
}

function onSelectionChange(rows: ProjectItem[]) {
  selected.value = rows
}

function resetForm() {
  form.name = ''
  form.code = ''
  form.type = '正式'
  form.status = '进行中'
  form.owner = ''
  form.dept = '科研质量部'
  form.budgetTotal = null
}

function openCreate() {
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(row?: ProjectItem) {
  const target = row || selected.value[0]
  if (!target) {
    ElMessage.warning('请先选择一条项目')
    return
  }
  if (!row && selected.value.length > 1) {
    ElMessage.warning('编辑仅支持选择一条记录')
    return
  }
  editingId.value = target.id
  form.name = target.name
  form.code = target.code
  form.type = target.type
  form.status = target.status
  form.owner = target.owner
  form.dept = target.dept
  form.budgetTotal = target.budgetTotal
  dialogVisible.value = true
}

async function submitForm() {
  await formRef.value?.validate()
  if (editingId.value) {
    const idx = projects.findIndex((p) => p.id === editingId.value)
    if (idx >= 0) {
      Object.assign(projects[idx], {
        name: form.name,
        code: form.code,
        type: form.type,
        status: form.status,
        owner: form.owner,
        dept: form.dept,
        budgetTotal: form.type === '开拓' ? null : form.budgetTotal,
        warn: form.status === '暂停' || form.status === '终止' ? 'paused' : projects[idx].warn,
      })
      ElMessage.success('项目已更新（模拟）')
    }
  } else {
    const id = `P${String(Date.now()).slice(-6)}`
    projects.unshift({
      id,
      name: form.name,
      code: form.code,
      type: form.type,
      status: form.status,
      owner: form.owner,
      dept: form.dept,
      budgetTotal: form.type === '开拓' ? null : form.budgetTotal,
      budgetUsed: 0,
      contractAmount: 0,
      receivedAmount: 0,
      expectedReceiveYear: 0,
      financeOpening: 0,
      financePeriod: 0,
      financeBalance: 0,
      hours: 0,
      warn: 'normal',
    })
    ElMessage.success('项目已新增（模拟）')
  }
  dialogVisible.value = false
}

async function removeSelected(row?: ProjectItem) {
  const targets = row ? [row] : selected.value
  if (!targets.length) {
    ElMessage.warning('请先选择要删除的项目')
    return
  }
  await ElMessageBox.confirm(`确认删除选中的 ${targets.length} 个项目？此为前端模拟，刷新后恢复初始数据。`, '删除确认', {
    type: 'warning',
  })
  const ids = new Set(targets.map((t) => t.id))
  for (let i = projects.length - 1; i >= 0; i--) {
    if (ids.has(projects[i].id)) projects.splice(i, 1)
  }
  selected.value = []
  ElMessage.success('已删除（模拟）')
}
</script>

<template>
  <div class="page">
    <div class="page-card head">
      <div>
        <h2 class="page-title">{{ pageTitle }}</h2>
        <p class="muted">
          <template v-if="isManage">项目主数据维护 · 支持新增 / 编辑 / 删除（前端模拟）</template>
          <template v-else>多项目审计清单 · 可进入单项目驾驶舱</template>
        </p>
      </div>
      <div class="head-actions">
        <template v-if="isManage">
          <el-button type="primary" @click="openCreate">新增</el-button>
          <el-button @click="openEdit()">编辑</el-button>
          <el-button type="danger" plain @click="removeSelected()">删除</el-button>
        </template>
        <template v-else>
          <el-button @click="$router.push('/overview')">公司经营总览</el-button>
          <el-button type="primary" @click="$router.push('/project-cockpit')">项目看板驾驶舱</el-button>
        </template>
      </div>
    </div>

    <div class="page-card filters">
      <el-radio-group v-model="tab" size="small">
        <el-radio-button value="all">全部</el-radio-button>
        <el-radio-button value="explore">市场开拓</el-radio-button>
        <el-radio-button value="formal">正式项目</el-radio-button>
        <el-radio-button value="risk">预算风险</el-radio-button>
        <el-radio-button value="receive">收款执行</el-radio-button>
      </el-radio-group>
      <div class="row">
        <el-select v-model="type" clearable placeholder="类型" style="width: 120px">
          <el-option label="开拓" value="开拓" />
          <el-option label="正式" value="正式" />
        </el-select>
        <el-select v-model="status" clearable placeholder="状态" style="width: 130px">
          <el-option label="进行中" value="进行中" />
          <el-option label="运行中" value="运行中" />
          <el-option label="暂停" value="暂停" />
          <el-option label="终止" value="终止" />
          <el-option label="完结" value="完结" />
          <el-option label="已转化" value="已转化" />
          <el-option label="初步立项" value="初步立项" />
        </el-select>
        <el-input v-model="keyword" clearable placeholder="搜索项目/代号/负责人" style="width: 220px" />
        <el-checkbox v-model="warnOnly">仅预警/超支</el-checkbox>
        <el-button @click="reset">重置</el-button>
      </div>
    </div>

    <div class="summary">
      <div class="s-item"><b>{{ summary.count }}</b><span>项目数</span></div>
      <div class="s-item"><b>{{ summary.contract }}</b><span>合同合计(万)</span></div>
      <div class="s-item"><b>{{ summary.received }}</b><span>已到款(万)</span></div>
      <div class="s-item"><b>{{ summary.expense }}</b><span>财经支出余额(万)</span></div>
      <div class="s-item"><b>{{ summary.avgExec }}%</b><span>平均执行率</span></div>
    </div>

    <div class="page-card">
      <el-table
        :data="filtered"
        stripe
        style="width: 100%"
        @row-click="openDetail"
        @selection-change="onSelectionChange"
      >
        <el-table-column v-if="isManage" type="selection" width="48" />
        <el-table-column label="预警" width="80">
          <template #default="{ row }">
            <span class="warn-dot" :class="row.warn" />
            <span v-if="row.warn === 'danger'">超支</span>
            <span v-else-if="row.warn === 'warn'">预警</span>
            <span v-else-if="row.warn === 'paused'">暂停</span>
            <span v-else>正常</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="项目名称" min-width="180" />
        <el-table-column prop="code" label="代号" width="120" />
        <el-table-column prop="type" label="类型" width="70" />
        <el-table-column prop="status" label="状态" width="90" />
        <el-table-column label="预算执行" width="140">
          <template #default="{ row }">
            <template v-if="execRate(row) == null">
              <el-tag size="small" type="info">未建预算</el-tag>
            </template>
            <el-progress
              v-else
              :percentage="Math.min(execRate(row) || 0, 100)"
              :status="(execRate(row) || 0) >= 90 ? 'exception' : (execRate(row) || 0) >= 80 ? 'warning' : undefined"
              :stroke-width="10"
            />
          </template>
        </el-table-column>
        <el-table-column label="期初/本期/余额" min-width="150">
          <template #default="{ row }">
            {{ row.financeOpening }} / {{ row.financePeriod }} / {{ row.financeBalance }}
          </template>
        </el-table-column>
        <el-table-column label="合同/到款" width="120">
          <template #default="{ row }">
            <span v-if="!row.contractAmount">—</span>
            <span v-else>{{ row.contractAmount }} / {{ row.receivedAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="到款率" width="90">
          <template #default="{ row }">
            <span v-if="!row.contractAmount">—</span>
            <span v-else>{{ receiveRate(row) }}%</span>
          </template>
        </el-table-column>
        <el-table-column prop="owner" label="负责人" width="80" />
        <el-table-column v-if="isManage" label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click.stop="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click.stop="removeSelected(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑项目' : '新增项目'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="form.name" maxlength="50" />
        </el-form-item>
        <el-form-item label="项目代号" prop="code">
          <el-input v-model="form.code" maxlength="30" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="正式">正式</el-radio>
            <el-radio value="开拓">开拓</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="进行中" value="进行中" />
            <el-option label="运行中" value="运行中" />
            <el-option label="暂停" value="暂停" />
            <el-option label="终止" value="终止" />
            <el-option label="完结" value="完结" />
            <el-option label="已转化" value="已转化" />
            <el-option label="初步立项" value="初步立项" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="owner">
          <el-input v-model="form.owner" />
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="form.dept" />
        </el-form-item>
        <el-form-item v-if="form.type === '正式'" label="预算总额">
          <el-input-number v-model="form.budgetTotal" :min="0" :controls="false" style="width: 100%" />
          <div class="muted">单位：万元；开拓项目不编制预算</div>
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
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.head-actions {
  display: flex;
  gap: 8px;
}
.filters .row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  align-items: center;
}
.summary {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.s-item {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
}
.s-item b {
  display: block;
  font-size: 20px;
}
.s-item span {
  color: var(--text-sub);
  font-size: 12px;
}
:deep(.el-table__row) {
  cursor: default;
}
</style>
