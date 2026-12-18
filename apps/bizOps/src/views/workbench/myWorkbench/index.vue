<template>
  <div class="page">
    <header class="hero">
      <div class="eyebrow">我的工作台</div>
      <h2 class="page-title">{{ displayName }}的工作台</h2>
      <p class="hero-meta">
        {{ workbenchMeta.role }} · {{ workbenchMeta.dept }} · 今日待办
        {{ todoTotal }} 项 · 数据同步 {{ workbenchMeta.syncTime }}
      </p>
    </header>

    <section class="section">
      <h3 class="section-title">我的待办汇总</h3>
      <div class="todo-grid">
        <button
          v-for="item in todoSummaries"
          :key="item.key"
          type="button"
          class="todo-card"
          :class="`tone-${item.tone}`"
          @click="go(resolvePath(item))"
        >
          <div class="todo-head">
            <span class="todo-label">{{ item.label }}</span>
            <span class="todo-count">{{ item.count }}</span>
          </div>
          <div class="todo-tip">{{ item.tip }}</div>
        </button>
      </div>
    </section>

    <section class="section section-grow">
      <h3 class="section-title">我关注的项目</h3>
      <div class="project-grid">
        <article
          v-for="p in followProjects"
          :key="p.id"
          class="project-card"
          role="button"
          tabindex="0"
          @click="go(projectMenuPath(p.type))"
          @keydown.enter="go(projectMenuPath(p.type))"
        >
          <div class="project-top">
            <div class="project-name-row">
              <span class="status-dot" :class="`tone-${p.tone}`"></span>
              <span class="project-name">{{ p.name }}</span>
            </div>
            <span class="type-tag">{{ p.type }}</span>
          </div>
          <div class="project-sub">
            {{ p.code }} · {{ p.owner }} · {{ p.status }}
          </div>
          <div class="project-metrics">
            <div>
              <div class="metric-label">预算执行</div>
              <div class="metric-value">{{ formatRate(p.budgetRate) }}</div>
            </div>
            <div>
              <div class="metric-label">到款进度</div>
              <div class="metric-value">{{ formatRate(p.receiveRate) }}</div>
            </div>
            <div>
              <div class="metric-label">本周进展</div>
              <div
                class="metric-value"
                :class="{ warn: isProgressWarn(p.weekProgress) }"
              >
                {{ p.weekProgress }}
              </div>
            </div>
          </div>
          <div class="progress-track">
            <div
              class="progress-bar"
              :class="`tone-${p.tone}`"
              :style="{ width: `${progressWidth(p.receiveRate)}%` }"
            ></div>
          </div>
        </article>
      </div>
    </section>

    <section class="bottom-grid">
      <div class="panel">
        <h3 class="section-title">临期合同节点</h3>
        <div
          ref="contractViewportRef"
          class="list-viewport"
          @scroll="onContractScroll"
        >
          <div
            class="list-spacer"
            :style="{ height: `${contractVirtual.totalHeight}px` }"
          >
            <div
              class="list-window"
              :style="{ transform: `translateY(${contractVirtual.offset}px)` }"
            >
              <div
                v-for="n in contractVirtual.items"
                :key="n.id"
                class="list-row contract-row"
                :style="{ height: `${LIST_ROW_HEIGHT}px` }"
                role="button"
                tabindex="0"
                @click="go('/contracts')"
                @keydown.enter="go('/contracts')"
              >
                <div class="contract-main">
                  <span
                    class="kind-tag"
                    :class="n.kind === '收款' ? 'in' : 'out'"
                  >
                    {{ n.kind }}
                  </span>
                  <div class="contract-text">
                    <div class="row-title">
                      {{ n.stage }} · {{ n.amountLabel }}
                    </div>
                    <div class="row-sub">{{ n.project }}</div>
                  </div>
                </div>
                <div class="contract-side">
                  <span class="due-label" :class="{ overdue: n.overdue }">
                    {{ n.dueLabel }}
                  </span>
                  <span class="row-sub">{{ n.date }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <h3 class="section-title">风险速览</h3>
        <div ref="riskViewportRef" class="list-viewport" @scroll="onRiskScroll">
          <div
            class="list-spacer"
            :style="{ height: `${riskVirtual.totalHeight}px` }"
          >
            <div
              class="list-window"
              :style="{ transform: `translateY(${riskVirtual.offset}px)` }"
            >
              <div
                v-for="r in riskVirtual.items"
                :key="r.id"
                class="list-row risk-row"
                :style="{ height: `${LIST_ROW_HEIGHT}px` }"
                role="button"
                tabindex="0"
                @click="go(resolvePath(r))"
                @keydown.enter="go(resolvePath(r))"
              >
                <div class="risk-main">
                  <span class="status-dot" :class="r.level"></span>
                  <div>
                    <div class="row-title">{{ r.projectName }}</div>
                    <div class="row-sub">{{ r.reason }}</div>
                  </div>
                </div>
                <div class="risk-metric" :class="r.level">{{ r.metric }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { getProjectMenuNameByType } from '@bizOps/constants/projectMenu'
import { useUserStore } from '@common/store'
import { useElementSize } from '@vueuse/core'

import { computed, ref } from 'vue'

import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getMenuPathByName } from '@/utils/menuPath'

import type { WorkbenchProjectType } from '../mock/workbench'
import {
  contractNodes,
  followProjects,
  getProjectType,
  riskBriefs,
  todoSummaries,
  workbenchMeta,
} from '../mock/workbench'

const LIST_ROW_HEIGHT = 56
const LIST_OVERSCAN = 2

const router = useRouter()
const userStore = useUserStore()

const displayName = computed(
  () => userStore.userInfo?.username || userStore.userInfo?.nickname || '张伟'
)

const todoTotal = computed(() =>
  todoSummaries.reduce((sum, item) => sum + item.count, 0)
)

const contractViewportRef = ref<HTMLElement | null>(null)
const riskViewportRef = ref<HTMLElement | null>(null)
const { height: contractViewportHeight } = useElementSize(contractViewportRef)
const { height: riskViewportHeight } = useElementSize(riskViewportRef)

const contractScrollTop = ref(0)
const riskScrollTop = ref(0)

const sliceVirtual = <T,>(
  items: T[],
  scrollTop: number,
  viewportHeight: number
) => {
  const safeHeight = Math.max(viewportHeight, LIST_ROW_HEIGHT)
  const start = Math.max(
    0,
    Math.floor(scrollTop / LIST_ROW_HEIGHT) - LIST_OVERSCAN
  )
  const end = Math.min(
    items.length,
    Math.ceil((scrollTop + safeHeight) / LIST_ROW_HEIGHT) + LIST_OVERSCAN
  )
  return {
    items: items.slice(start, end),
    offset: start * LIST_ROW_HEIGHT,
    totalHeight: items.length * LIST_ROW_HEIGHT,
  }
}

const contractVirtual = computed(() =>
  sliceVirtual(
    contractNodes,
    contractScrollTop.value,
    contractViewportHeight.value
  )
)

const riskVirtual = computed(() =>
  sliceVirtual(riskBriefs, riskScrollTop.value, riskViewportHeight.value)
)

const onContractScroll = (e: Event) => {
  contractScrollTop.value = (e.target as HTMLElement).scrollTop
}

const onRiskScroll = (e: Event) => {
  riskScrollTop.value = (e.target as HTMLElement).scrollTop
}

const go = (path: string) => {
  if (path) {
    router.push(path)
  }
}

/** 项目菜单地址：按项目类型找到菜单，再取后台下发的路由地址 */
const projectMenuPath = (type: WorkbenchProjectType) => {
  const menuName = getProjectMenuNameByType(getProjectType(type))
  if (!menuName) {
    return ''
  }
  const path = getMenuPathByName(router, menuName)
  if (!path) {
    ElMessage.warning(`菜单未配置：${menuName}`)
  }
  return path
}

/** 跳转地址：项目类卡片按项目类型找菜单，其余用固定地址 */
const resolvePath = (target: { path?: string; type?: WorkbenchProjectType }) =>
  target.type ? projectMenuPath(target.type) : (target.path ?? '')

const formatRate = (value: number | null) =>
  value == null ? '—' : `${value.toFixed(1)}%`

const progressWidth = (value: number | null) =>
  value == null ? 0 : Math.max(0, Math.min(100, value))

const isProgressWarn = (text: string) => text === '逾期' || text === '未报'
</script>

<style lang="scss" scoped>
.page {
  --wb-gap: 14px;
  --wb-radius: 12px;
  --wb-card: var(--fill-dark);
  --wb-border: var(--border-dark);
  --wb-text: var(--text-primary);
  --wb-muted: var(--text-regular);
  --wb-primary: var(--el-color-primary);
  --wb-warning: var(--warning-color);
  --wb-danger: var(--error-color);
  --wb-orange: var(--el-color-warning);
  --wb-info: var(--el-color-info);

  display: flex;
  flex-direction: column;
  gap: var(--wb-gap);
  height: 100%;
  min-height: 0;
  overflow: auto;
  color: var(--wb-text);
  font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.hero {
  flex: 0 0 auto;
}

.eyebrow {
  color: var(--wb-primary);
  font-size: 12px;
  font-weight: 650;
  line-height: 1.2;
}

.page-title {
  margin: 6px 0 4px;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--wb-text);
}

.hero-meta {
  margin: 0;
  color: var(--wb-muted);
  font-size: 13px;
  line-height: 1.4;
}

.section,
.panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.section-grow {
  flex: 0 0 auto;
}

.section-title {
  margin: 0 0 10px;
  font-size: 15px;
  font-weight: 650;
  color: var(--wb-text);
}

.todo-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}

.todo-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  min-height: 92px;
  height: 100%;
  padding: 14px 14px 12px;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius);
  border-top-width: 3px;
  background: var(--wb-card);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.todo-card:hover {
  box-shadow: 0 4px 14px rgb(15 23 42 / 6%);
}

.todo-card.tone-primary {
  border-top-color: var(--wb-primary);
}

.todo-card.tone-warning {
  border-top-color: var(--wb-warning);
}

.todo-card.tone-danger {
  border-top-color: var(--wb-danger);
}

.todo-card.tone-orange {
  border-top-color: var(--wb-orange);
}

.todo-card.tone-info {
  border-top-color: var(--wb-info);
}

.todo-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.todo-label {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--wb-text);
}

.todo-count {
  flex: none;
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--wb-text);
}

.todo-card.tone-primary .todo-count {
  color: var(--wb-primary);
}

.todo-card.tone-warning .todo-count {
  color: var(--wb-warning);
}

.todo-card.tone-danger .todo-count {
  color: var(--wb-danger);
}

.todo-card.tone-orange .todo-count {
  color: var(--wb-orange);
}

.todo-card.tone-info .todo-count {
  color: var(--wb-info);
}

.todo-tip {
  color: var(--wb-muted);
  font-size: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 12px;
  align-items: stretch;
}

.project-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 100%;
  padding: 12px 14px;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius);
  background: var(--wb-card);
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.project-card:hover {
  border-color: color-mix(in srgb, var(--wb-primary) 35%, var(--wb-border));
  box-shadow: 0 4px 14px rgb(15 23 42 / 6%);
}

.project-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.project-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.status-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--wb-primary);
}

.status-dot.tone-primary,
.status-dot.info {
  background: var(--wb-primary);
}

.status-dot.tone-warning,
.status-dot.warn {
  background: var(--wb-warning);
}

.status-dot.tone-danger,
.status-dot.danger {
  background: var(--wb-danger);
}

.status-dot.tone-orange {
  background: var(--wb-orange);
}

.status-dot.tone-info {
  background: var(--wb-info);
}

.project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 650;
  color: var(--wb-text);
}

.type-tag {
  flex: none;
  padding: 2px 8px;
  border: 1px solid color-mix(in srgb, var(--wb-primary) 35%, transparent);
  border-radius: 999px;
  color: var(--wb-primary);
  font-size: 12px;
  line-height: 1.4;
  background: color-mix(in srgb, var(--wb-primary) 6%, transparent);
}

.project-sub {
  color: var(--wb-muted);
  font-size: 12px;
  line-height: 1.4;
}

.project-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 4px;
}

.metric-label {
  margin-bottom: 2px;
  color: var(--wb-muted);
  font-size: 12px;
}

.metric-value {
  font-size: 16px;
  font-weight: 650;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--wb-text);
}

.metric-value.warn {
  color: var(--wb-warning);
}

.progress-track {
  height: 4px;
  margin-top: 2px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--wb-border) 80%, transparent);
}

.progress-bar {
  height: 100%;
  border-radius: inherit;
  background: var(--wb-primary);
}

.progress-bar.tone-warning {
  background: var(--wb-warning);
}

.progress-bar.tone-danger {
  background: var(--wb-danger);
}

.progress-bar.tone-orange {
  background: var(--wb-orange);
}

.progress-bar.tone-info {
  background: var(--wb-info);
}

.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: stretch;
  flex: 1 1 auto;
  min-height: 280px;
}

.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 12px 14px;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius);
  background: var(--wb-card);
}

.list-viewport {
  flex: 1 1 auto;
  min-height: 224px;
  overflow: auto;
  overscroll-behavior: contain;
}

.list-spacer {
  position: relative;
}

.list-window {
  will-change: transform;
}

.list-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-sizing: border-box;
  padding: 0;
  border-bottom: 1px solid var(--border-lighter, var(--wb-border));
  cursor: pointer;
}

.contract-main,
.risk-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.contract-text {
  min-width: 0;
}

.kind-tag {
  flex: none;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.4;
  font-weight: 600;
}

.kind-tag.in {
  color: var(--el-color-success);
  background: color-mix(in srgb, var(--el-color-success) 12%, transparent);
}

.kind-tag.out {
  color: var(--wb-orange);
  background: color-mix(in srgb, var(--wb-orange) 12%, transparent);
}

.row-title {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--wb-text);
}

.row-sub {
  margin-top: 2px;
  color: var(--wb-muted);
  font-size: 12px;
  line-height: 1.35;
}

.contract-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex: none;
}

.due-label {
  color: var(--wb-orange);
  font-size: 12px;
  font-weight: 650;
}

.due-label.overdue {
  color: var(--wb-danger);
}

.risk-metric {
  flex: none;
  font-size: 13px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--wb-warning);
}

.risk-metric.danger {
  color: var(--wb-danger);
}

@media (max-width: 1200px) {
  .todo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .project-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .page {
    overflow: auto;
  }

  .todo-grid,
  .project-grid,
  .bottom-grid {
    grid-template-columns: 1fr;
  }

  .bottom-grid {
    flex: 0 0 auto;
  }

  .list-viewport {
    height: 224px;
    flex: none;
  }

  .todo-card,
  .project-card,
  .panel {
    min-height: 0;
  }
}
</style>
