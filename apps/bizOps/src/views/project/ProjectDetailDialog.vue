<template>
  <Dialog
    v-model:visible="visibleModel"
    :title="dialogTitle"
    width="960px"
    class="project-detail-dialog"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div v-loading="loading" class="detail">
      <template v-if="detail">
        <div class="hero">
          <div class="hero__title">{{ displayText(detail.projectName) }}</div>
          <div class="hero__sub">
            <span class="mono">{{ displayText(detail.projectNumber) }}</span>
            <div class="hero__tags">
              <span class="meta-tag meta-tag--type">
                {{ formatProjectType(detail.projectType) }}
              </span>
              <span class="meta-tag meta-tag--category">
                {{ formatProjectCategory(detail.projectCategory) }}
              </span>
            </div>
          </div>
        </div>

        <dl class="kv-list">
          <div class="kv">
            <dt>用户</dt>
            <dd>{{ displayText(detail.userName) }}</dd>
          </div>
          <div class="kv">
            <dt>项目负责人</dt>
            <dd>{{ leaderName }}</dd>
          </div>
          <div class="kv">
            <dt>责任部门</dt>
            <dd>{{ responsibleDeptName }}</dd>
          </div>
          <div class="kv">
            <dt>项目状态</dt>
            <dd>{{ formatProjectStatus(detail.projectStatus) }}</dd>
          </div>
          <div class="kv">
            <dt>转订单金额</dt>
            <dd>{{ orderAmountText }}</dd>
          </div>
          <div class="kv">
            <dt>创建时间</dt>
            <dd>{{ displayText(detail.createdAt) }}</dd>
          </div>
          <div class="kv">
            <dt>更新时间</dt>
            <dd>{{ displayText(detail.updatedAt) }}</dd>
          </div>
          <div class="kv">
            <dt>版本号</dt>
            <dd class="mono">{{ displayText(detail.versionId) }}</dd>
          </div>
          <div class="kv">
            <dt>审批状态</dt>
            <dd>{{ processStatusText }}</dd>
          </div>
        </dl>

        <div class="section-title">用户初步诉求</div>

        <div class="extra-list">
          <div class="extra-item">
            <div class="extra-item__value pre">
              {{ displayText(detail.userInitialDemand) }}
            </div>
          </div>
        </div>

        <div class="section-title">项目进展</div>

        <div v-loading="progressLoading" class="extra-list">
          <div v-if="!progressList.length" class="empty">暂无进展记录</div>
          <div
            v-for="item in progressList"
            :key="item.id"
            class="progress-item"
          >
            <div class="progress-item__meta">
              <span>{{ displayText(item.createdAt) }}</span>
              <span>{{ displayText(item.createdByName) }}</span>
            </div>
            <div class="progress-item__text">
              当期进展：{{ displayText(item.currentProgress) }}
            </div>
            <div class="progress-item__text">
              下期计划：{{ displayText(item.nextPlan) }}
            </div>
          </div>
        </div>
      </template>

      <div v-else-if="!loading" class="empty">暂无项目详情</div>
    </div>
  </Dialog>
</template>

<script lang="ts" setup>
import {
  getProjectDetailApi,
  listProjectProgressApi,
  ProjectDetail,
  ProjectListItem,
  ProjectProgressItem,
} from '@bizOps/api/project'
import { ProcessStatus, ProcessStatusMap } from '@oa/views/H5/enum'

import { computed, onBeforeUnmount, ref, watch } from 'vue'

import { Dialog } from '@monorepo/ui'

import { useUserStore } from '@/store'

import {
  formatProjectCategory,
  formatProjectStatus,
  formatProjectType,
} from './projectFieldDisplay'
import { useDeptOptions } from './utils/deptOptions'

const props = defineProps<{
  visible: boolean
  projectId?: string | number
  preview?: ProjectListItem | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const userStore = useUserStore()
const loading = ref(false)
const detail = ref<(ProjectDetail & Record<string, any>) | null>(null)

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const dialogTitle = computed(() => {
  const name = detail.value?.projectName || props.preview?.projectName
  return name ? `项目详情 · ${name}` : '项目详情'
})

const leaderName = computed(() => {
  const d = detail.value
  if (!d) return '—'
  if (d.projectLeaderName) return d.projectLeaderName
  const id = d.projectLeaderId
  if (id == null || id === '') return '—'
  return userStore.idNicknameMap[id] || '未知'
})

/** 责任部门名称（后端未返回名称时按部门ID回查） */
const { getDeptName } = useDeptOptions()

const responsibleDeptName = computed(() => {
  const d = detail.value
  if (!d) return '—'
  return (
    d.responsibleDeptName ||
    d.responsibleDept ||
    getDeptName(d.responsibleDeptId) ||
    '—'
  )
})

/** 转订单金额（万元），未转订单时显示占位 */
const orderAmountText = computed(() => {
  const amount = detail.value?.orderAmount
  if (amount === undefined || amount === null || amount === '') return '—'
  return `${amount} 万元`
})

/** 项目进展填报历史 */
const progressList = ref<ProjectProgressItem[]>([])
const progressLoading = ref(false)

const loadProgress = async (id: string | number) => {
  progressLoading.value = true
  try {
    const { status, info } = await listProjectProgressApi(id)
    progressList.value = status && Array.isArray(info) ? info : []
  } catch (error) {
    console.error('查询项目进展失败:', error)
    progressList.value = []
  } finally {
    progressLoading.value = false
  }
}

const processStatusText = computed(() => {
  const status = detail.value?.processStatus
  if (status === undefined || status === null || status === '') return '—'
  // 后端审批状态为字符串数字，统一转数字再取文案
  return ProcessStatusMap[Number(status) as ProcessStatus] || String(status)
})

const displayText = (value: unknown) => {
  if (value == null || value === '') return '—'
  return String(value)
}

const loadDetail = async (id: string | number) => {
  loading.value = true
  try {
    const res = await getProjectDetailApi(String(id))
    const payload = (res.info ?? (res as any).data) as
      | ProjectDetail
      | null
      | undefined
    if (res.status && payload) {
      detail.value = {
        ...(props.preview || {}),
        ...payload,
      }
    }
  } catch (error) {
    console.error('加载项目详情失败:', error)
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.visible, props.projectId] as const,
  ([visible, projectId]) => {
    if (!visible) {
      detail.value = null
      progressList.value = []
      return
    }
    if (props.preview) {
      detail.value = { ...(props.preview as any) }
    }
    if (projectId != null && projectId !== '') {
      loadDetail(projectId)
      loadProgress(projectId)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  detail.value = null
  progressList.value = []
})
</script>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: min(72vh, 760px);
  overflow: auto;
  padding-right: 4px;
}

.hero__title {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-primary);
  word-break: break-all;
}

.hero__sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-regular);
}

.hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.kv-list {
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 24px;
  border-top: 1px solid var(--border-lighter);
  border-bottom: 1px solid var(--border-lighter);
}

.kv {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-lighter);
  align-items: start;

  &:nth-last-child(-n + 2) {
    border-bottom: none;
  }

  dt {
    margin: 0;
    font-size: 13px;
    color: var(--text-regular);
    line-height: 1.5;
  }

  dd {
    margin: 0;
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.5;
    word-break: break-all;
  }
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.extra-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  overflow: hidden;
  background: var(--fill-dark);
}

.extra-item {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 12px;
  padding: 12px 14px;
  align-items: start;

  &__value {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.6;
    word-break: break-word;

    &.pre {
      display: block;
      white-space: pre-wrap;
    }
  }
}

.progress-item {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-lighter);

  &:last-child {
    border-bottom: none;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 6px;
    font-size: 12px;
    color: var(--text-regular);
  }

  &__text {
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }
}

.muted {
  color: var(--text-regular);
}

.meta-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.5;
  border: 1px solid transparent;

  &--type {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }

  &--category {
    color: var(--el-color-warning);
    background: color-mix(in srgb, var(--el-color-warning) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-warning) 28%, transparent);
  }
}

.empty {
  padding: 48px 12px;
  text-align: center;
  color: var(--text-regular);
  font-size: 13px;
}

.mono {
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

@media (max-width: 720px) {
  .kv-list {
    grid-template-columns: 1fr;

    .kv:nth-last-child(2) {
      border-bottom: 1px solid var(--border-lighter);
    }
  }
}
</style>
