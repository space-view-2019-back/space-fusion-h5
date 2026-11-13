<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  progressReports,
  projects,
  type ProgressReportItem,
} from '@/mock/data'

const keyword = ref('')
const reportType = ref('')
const dialogVisible = ref(false)
const formRef = ref()

const exploreProjects = computed(() =>
  projects.filter((p) => p.type === '开拓' && (p.status === '运行中' || p.status === '初步立项')),
)

const form = reactive({
  projectId: '',
  content: '',
  nextPlan: '',
  risk: '',
  attachment: '',
})

const rules = {
  projectId: [{ required: true, message: '请选择开拓项目', trigger: 'change' }],
  content: [{ required: true, message: '请填写进展内容', trigger: 'blur' }],
  nextPlan: [{ required: true, message: '请填写下一步计划', trigger: 'blur' }],
}

const filtered = computed(() =>
  progressReports
    .slice()
    .sort((a, b) => (a.reportTime < b.reportTime ? 1 : -1))
    .filter((r) => {
      if (reportType.value && r.reportType !== reportType.value) return false
      if (keyword.value && !`${r.projectName}${r.projectCode}${r.reporter}${r.content}`.includes(keyword.value)) {
        return false
      }
      return true
    }),
)

function openCreate() {
  form.projectId = exploreProjects.value[0]?.id || ''
  form.content = ''
  form.nextPlan = ''
  form.risk = ''
  form.attachment = ''
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate()
  const p = projects.find((x) => x.id === form.projectId)
  if (!p || p.type !== '开拓') {
    ElMessage.warning('仅开拓项目可进行不定期进展上报')
    return
  }
  const row: ProgressReportItem = {
    id: `PR${Date.now()}`,
    projectId: p.id,
    projectName: p.name,
    projectCode: p.code,
    reportType: '不定期上报',
    content: form.content,
    nextPlan: form.nextPlan,
    risk: form.risk || undefined,
    reporter: p.owner,
    reportTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
    attachments: form.attachment ? [form.attachment] : [],
    pushed: true,
  }
  progressReports.unshift(row)
  dialogVisible.value = false
  ElMessage.success('不定期进展已上报并推送相关人员（模拟）')
}
</script>

<template>
  <div class="page">
    <div class="page-card head">
      <div>
        <h2 class="page-title">项目进展上报</h2>
        <p class="muted">开拓项目支持周进展与不定期上报；正式立项项目不强制周进展上报</p>
      </div>
      <el-button type="primary" @click="openCreate">开拓项目 · 不定期上报</el-button>
    </div>

    <div class="page-card filters">
      <el-select v-model="reportType" clearable placeholder="上报类型" style="width: 140px">
        <el-option label="周进展" value="周进展" />
        <el-option label="不定期上报" value="不定期上报" />
      </el-select>
      <el-input v-model="keyword" clearable placeholder="搜索项目/代号/内容/上报人" style="width: 280px" />
    </div>

    <div class="page-card tip">
      <el-alert
        type="info"
        :closable="false"
        title="规则说明"
        description="仅「运行中 / 初步立项」的市场开拓项目可发起不定期进展上报；上报后可推送相关人员。正式立项项目在驾驶舱查看计划节点执行，不在此强制上报周进展。"
      />
    </div>

    <div class="page-card">
      <el-table :data="filtered" stripe>
        <el-table-column prop="reportTime" label="上报时间" width="160" />
        <el-table-column prop="reportType" label="类型" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.reportType === '不定期上报' ? 'warning' : 'primary'">
              {{ row.reportType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="projectName" label="开拓项目" min-width="160" />
        <el-table-column prop="projectCode" label="代号" width="120" />
        <el-table-column prop="content" label="进展内容" min-width="220" show-overflow-tooltip />
        <el-table-column prop="nextPlan" label="下一步计划" min-width="160" show-overflow-tooltip />
        <el-table-column prop="risk" label="风险/问题" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">{{ row.risk || '—' }}</template>
        </el-table-column>
        <el-table-column prop="reporter" label="上报人" width="80" />
        <el-table-column label="附件" width="140" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.attachments?.length ? row.attachments.join('、') : '—' }}
          </template>
        </el-table-column>
        <el-table-column label="推送" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.pushed ? 'success' : 'info'">
              {{ row.pushed ? '已推送' : '未推送' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" title="开拓项目 · 不定期进展上报" width="620px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="开拓项目" prop="projectId">
          <el-select v-model="form.projectId" filterable style="width: 100%">
            <el-option
              v-for="p in exploreProjects"
              :key="p.id"
              :label="`${p.name}（${p.code}）`"
              :value="p.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="进展内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="4" maxlength="500" show-word-limit />
        </el-form-item>
        <el-form-item label="下一步计划" prop="nextPlan">
          <el-input v-model="form.nextPlan" type="textarea" :rows="2" maxlength="300" show-word-limit />
        </el-form-item>
        <el-form-item label="风险/问题">
          <el-input v-model="form.risk" placeholder="可选" />
        </el-form-item>
        <el-form-item label="附件名称">
          <el-input v-model="form.attachment" placeholder="模拟上传，填写附件名即可" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">提交并推送</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 12px; }
.head { display: flex; justify-content: space-between; align-items: center; }
.filters { display: flex; gap: 10px; flex-wrap: wrap; }
.muted { color: var(--text-sub); font-size: 12px; }
</style>
