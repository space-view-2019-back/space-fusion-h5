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
              <span class="meta-tag meta-tag--biz">
                {{ formatBusinessType(detail.businessType) }}
              </span>
              <span class="meta-tag meta-tag--attr">
                {{ formatProjectTypeAttr(detail.projectTypeAttr) }}
              </span>
            </div>
          </div>
        </div>

        <div
          ref="amountFocusRef"
          class="amount-focus"
          :class="{ 'is-stacked': amountStacked }"
        >
          <div class="metric metric--primary">
            <span class="metric__label">经费概算</span>
            <b class="metric__value">
              ￥{{ formatAmount(detail.budgetEstimate) }}
              <em>万</em>
            </b>
          </div>
          <div class="metric">
            <span class="metric__label">预计总成本</span>
            <b class="metric__value">
              ￥{{ formatAmount(detail.estimatedTotalCost) }}
              <em>万</em>
            </b>
          </div>
          <div class="metric">
            <span class="metric__label">预留费用</span>
            <b class="metric__value">
              ￥{{ formatAmount(detail.reservedCost) }}
              <em>万</em>
            </b>
          </div>
          <div class="metric">
            <span class="metric__label">研制时长</span>
            <b class="metric__value">
              {{ displayText(detail.devDurationDays) }}
              <em>天</em>
            </b>
          </div>
        </div>

        <dl class="kv-list">
          <div class="kv">
            <dt>项目负责人</dt>
            <dd>{{ leaderName }}</dd>
          </div>
          <div class="kv">
            <dt>承研单位</dt>
            <dd>{{ displayText(detail.undertakingUnit) }}</dd>
          </div>
          <div class="kv">
            <dt>经费渠道</dt>
            <dd>{{ displayText(detail.fundingChannel) }}</dd>
          </div>
          <div class="kv">
            <dt>创建日期</dt>
            <dd>{{ displayText(detail.creationDate) }}</dd>
          </div>
          <div class="kv">
            <dt>项目启动时间</dt>
            <dd>{{ displayText(detail.startTime) }}</dd>
          </div>
          <div class="kv">
            <dt>研制开始时间</dt>
            <dd>{{ displayText(detail.devStartDate) }}</dd>
          </div>
          <div class="kv">
            <dt>研制结束时间</dt>
            <dd>{{ displayText(detail.devEndDate) }}</dd>
          </div>
          <div class="kv">
            <dt>版本号</dt>
            <dd class="mono">{{ displayText(detail.versionId) }}</dd>
          </div>
          <div class="kv">
            <dt>更新时间</dt>
            <dd>{{ displayText(detail.updatedAt) }}</dd>
          </div>
        </dl>

        <div class="section-title">补充信息</div>

        <div class="extra-list">
          <div class="extra-item">
            <div class="extra-item__label">任务来源</div>
            <div class="extra-item__value">
              <template v-if="taskSourceItems.length">
                <span
                  v-for="(item, index) in taskSourceItems"
                  :key="index"
                  class="meta-tag meta-tag--task"
                >
                  {{ item }}
                </span>
              </template>
              <span v-else class="muted">—</span>
            </div>
          </div>
          <div class="extra-item">
            <div class="extra-item__label">立项依据</div>
            <div class="extra-item__value pre">
              {{ displayText(supplement.establishmentBasis) }}
            </div>
          </div>
          <div class="extra-item">
            <div class="extra-item__label">交付物</div>
            <div class="extra-item__value pre">
              {{ displayText(supplement.deliverables) }}
            </div>
          </div>
          <div class="extra-item">
            <div class="extra-item__label">进度安排</div>
            <div class="extra-item__value pre">
              {{ displayText(supplement.schedulePlan) }}
            </div>
          </div>
          <div class="extra-item">
            <div class="extra-item__label">其他说明</div>
            <div class="extra-item__value pre">
              {{ displayText(supplement.otherNotes) }}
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
  ProjectDetail,
  ProjectListItem,
} from '@bizOps/api/project'

import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

import { Dialog } from '@monorepo/ui'

import { useUserStore } from '@/store'

import {
  formatBusinessType,
  formatProjectType,
  formatProjectTypeAttr,
} from './projectFieldDisplay'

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
const amountFocusRef = ref<HTMLElement | null>(null)
const amountStacked = ref(false)
let amountFocusObserver: ResizeObserver | null = null

/** 一行等宽放不下时，经费概算单独成行；内容不换行、不截断 */
const updateAmountLayout = () => {
  const el = amountFocusRef.value
  if (!el) return

  const metrics = Array.from(el.querySelectorAll('.metric')) as HTMLElement[]
  if (metrics.length < 2) return

  const styles = getComputedStyle(el)
  const padX =
    (parseFloat(styles.paddingLeft) || 0) +
    (parseFloat(styles.paddingRight) || 0)
  const primary = metrics[0]
  const primaryValue = primary.querySelector(
    '.metric__value'
  ) as HTMLElement | null
  const primaryLabel = primary.querySelector(
    '.metric__label'
  ) as HTMLElement | null
  const primaryWidth = Math.max(
    primaryValue?.scrollWidth || 0,
    primaryLabel?.scrollWidth || 0
  )
  const available = el.clientWidth - padX
  // 默认一格 50%；经费概算超出半宽时单独占满一行
  const halfWidth = available / 2
  const nextStacked = primaryWidth > halfWidth - 8

  if (amountStacked.value !== nextStacked) {
    amountStacked.value = nextStacked
  }
}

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

/** 兼容数组 / JSON 字符串 / 顿号分隔字符串 */
const normalizeTaskSourceList = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item == null) return ''
        if (typeof item === 'string' || typeof item === 'number') {
          return String(item).trim()
        }
        if (typeof item === 'object') {
          const obj = item as Record<string, unknown>
          return String(obj.label || obj.name || obj.value || '').trim()
        }
        return ''
      })
      .filter(Boolean)
  }
  if (typeof value === 'string' && value.trim()) {
    const text = value.trim()
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed)) return normalizeTaskSourceList(parsed)
    } catch {
      // ignore
    }
    return text
      .split(/[,，、;；\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

const pickText = (...values: unknown[]) => {
  for (const value of values) {
    if (value == null) continue
    const text = String(value).trim()
    if (text) return text
  }
  return ''
}

const taskSourceItems = computed(() => {
  const d = detail.value
  if (!d) return []
  return normalizeTaskSourceList(
    d.taskSourceList ?? d.taskSources ?? d.taskSource
  )
})

const supplement = computed(() => {
  const d = detail.value || {}
  return {
    establishmentBasis: pickText(
      d.establishmentBasis,
      d.establishBasis,
      d.basis
    ),
    deliverables: pickText(d.deliverables, d.deliverable),
    schedulePlan: pickText(d.schedulePlan, d.schedule, d.progressPlan),
    otherNotes: pickText(d.otherNotes, d.remark, d.notes),
  }
})

const displayText = (value: unknown) => {
  if (value == null || value === '') return '—'
  return String(value)
}

const formatAmount = (value: unknown) => {
  const num = Number(value)
  if (Number.isNaN(num)) return '0'
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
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
        // 显式保留补充字段，避免被 preview 空值覆盖异常场景
        taskSourceList:
          payload.taskSourceList ??
          (props.preview as any)?.taskSourceList ??
          [],
        establishmentBasis:
          payload.establishmentBasis ??
          (props.preview as any)?.establishmentBasis ??
          '',
        deliverables:
          payload.deliverables ?? (props.preview as any)?.deliverables ?? '',
        schedulePlan:
          payload.schedulePlan ?? (props.preview as any)?.schedulePlan ?? '',
        otherNotes:
          payload.otherNotes ?? (props.preview as any)?.otherNotes ?? '',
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
      amountStacked.value = false
      return
    }
    if (props.preview) {
      detail.value = { ...(props.preview as any) }
    }
    if (projectId != null && projectId !== '') {
      loadDetail(projectId)
    }
  },
  { immediate: true }
)

watch(
  () => [props.visible, detail.value, loading.value] as const,
  async ([visible]) => {
    if (!visible || loading.value) return
    await nextTick()
    await updateAmountLayout()

    amountFocusObserver?.disconnect()
    if (amountFocusRef.value && typeof ResizeObserver !== 'undefined') {
      amountFocusObserver = new ResizeObserver(() => {
        updateAmountLayout()
      })
      amountFocusObserver.observe(amountFocusRef.value)
    }
  }
)

onBeforeUnmount(() => {
  amountFocusObserver?.disconnect()
  amountFocusObserver = null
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

.amount-focus {
  display: grid;
  /* 默认每个最小/基础宽度 50%，一行最多两个 */
  grid-template-columns: repeat(2, minmax(50%, 1fr));
  gap: 12px 16px;
  padding: 14px 18px;
  border-radius: 10px;
  background: color-mix(
    in srgb,
    var(--el-color-primary) 10%,
    var(--fill-light)
  );
  border: 1px solid
    color-mix(in srgb, var(--el-color-primary) 28%, var(--border-dark));

  &.is-stacked {
    .metric--primary {
      grid-column: 1 / -1;
      min-width: 100%;
      padding-right: 0;
      padding-bottom: 10px;
      border-right: none;
      border-bottom: 1px dashed
        color-mix(in srgb, var(--el-color-primary) 25%, var(--border-dark));
    }
  }
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 50%;
  box-sizing: border-box;
  padding-right: 12px;
  border-right: 1px dashed
    color-mix(in srgb, var(--el-color-primary) 25%, var(--border-dark));

  &:nth-child(2n) {
    padding-right: 0;
    border-right: none;
  }

  &__label {
    font-size: 12px;
    color: var(--text-regular);
    line-height: 1.4;
    white-space: nowrap;
  }

  &__value {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    em {
      margin-left: 2px;
      font-style: normal;
      font-size: 12px;
      font-weight: 400;
      color: var(--text-regular);
    }
  }

  &--primary .metric__value {
    color: var(--el-color-primary);
  }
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
  border-bottom: 1px solid var(--border-lighter);
  align-items: start;

  &:last-child {
    border-bottom: none;
  }

  &__label {
    font-size: 13px;
    color: var(--text-regular);
    line-height: 1.6;
    padding-top: 1px;
  }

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

  &--biz {
    color: var(--el-color-warning);
    background: color-mix(in srgb, var(--el-color-warning) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-warning) 28%, transparent);
  }

  &--attr {
    color: var(--el-color-success);
    background: color-mix(in srgb, var(--el-color-success) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-success) 28%, transparent);
  }

  &--task {
    color: var(--el-color-info);
    background: color-mix(in srgb, var(--el-color-info) 14%, transparent);
    border-color: color-mix(in srgb, var(--el-color-info) 28%, transparent);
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
