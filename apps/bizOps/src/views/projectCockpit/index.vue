<template>
  <div v-if="project" class="cockpit" :class="{ explore: isExplore }">
    <div class="cockpit-head">
      <div class="head-left">
        <svg class="head-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.5 4.2h19" />
          <path d="M4.6 5.6h14.8v10.8H4.6z" />
          <path d="M7.2 13.4l3-3.2 2.6 2.4 3.6-4" />
          <path d="M9 16.4L6.4 21" />
          <path d="M15 16.4L17.6 21" />
        </svg>
        <div class="head-text">
          <div class="eyebrow">单项目经营驾驶舱 · 经典蓝</div>
          <h1>项目看板驾驶舱</h1>
          <p class="sub">
            <template v-if="isExplore">
              开拓项目：进展上报 · 费用支出构成与趋势
            </template>
            <template v-else>
              立项项目：预算支出 · 计划节点 · 合同收付款 · ERP
            </template>
          </p>
        </div>
      </div>
      <div class="head-right">
        <div class="selector">
          <span class="sel-label">选择项目</span>
          <el-select
            v-model="selectedId"
            filterable
            placeholder="请选择项目"
            class="project-select"
            popper-class="cockpit-select-popper"
            size="default"
          >
            <el-option
              v-for="p in selectable"
              :key="p.id"
              :label="`[${TYPE_LABEL[p.type]}] ${p.name}（${p.code}）`"
              :value="p.id"
            />
          </el-select>
        </div>
        <div class="meta">
          {{ project.code }} · {{ project.status }} · 负责人
          {{ project.owner }} ·
          {{ project.dept }}
        </div>
      </div>
    </div>

    <div v-if="isExplore" class="kpi-row kpi-row-4">
      <div class="kpi">
        <div class="kpi-label">项目状态</div>
        <div class="kpi-value">{{ project.status }}</div>
        <div class="kpi-sub">开拓项目 · 不做项目预算</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">进展上报次数</div>
        <div class="kpi-value">{{ progressList.length }}</div>
        <div class="kpi-sub">含周进展与不定期上报</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">最近上报</div>
        <div class="kpi-value kpi-value-sm">
          {{ progressList[0]?.reportTime || '暂无' }}
        </div>
        <div class="kpi-sub">{{ progressList[0]?.reportType || '—' }}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">负责人</div>
        <div class="kpi-value kpi-value-md">{{ project.owner }}</div>
        <div class="kpi-sub">{{ project.dept }}</div>
      </div>
    </div>

    <div v-else class="kpi-row">
      <div class="kpi">
        <div class="kpi-label">预算执行率</div>
        <div class="kpi-value kpi-value-brand">
          {{ rate == null ? '未建预算' : rate + '%' }}
        </div>
        <div v-if="project.budgetTotal" class="kpi-sub">
          预算 {{ project.budgetTotal }} / 占用 {{ project.budgetUsed }} 万
        </div>
        <div v-else class="kpi-sub">正式项目未编制预算</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">预算余额</div>
        <div class="kpi-value">{{ project.financeBalance }} 万</div>
        <div class="kpi-sub">
          期初 {{ project.financeOpening }} · 本期 {{ project.financePeriod }}
        </div>
      </div>
      <div class="kpi">
        <div class="kpi-label">合同到款率</div>
        <div class="kpi-value">
          {{ project.contractAmount ? recv + '%' : '—' }}
        </div>
        <div class="kpi-sub">
          合同 {{ project.contractAmount || 0 }} · 已到
          {{ project.receivedAmount }} 万
        </div>
      </div>
      <div class="kpi">
        <div class="kpi-label">计划节点完成</div>
        <div class="kpi-value">{{ donePlanCount }}/{{ planNodes.length }}</div>
        <div class="kpi-sub">立项项目计划执行</div>
      </div>
      <div
        class="kpi"
        :class="{
          danger: project.warn === 'danger',
          warn: project.warn === 'warn',
        }"
      >
        <div class="kpi-label">风险状态</div>
        <div class="kpi-value">{{ riskText }}</div>
        <div class="kpi-sub">费用口径以财经为准 · ERP 为二期模拟</div>
      </div>
    </div>

    <!-- 开拓项目：进展上报 + 费用支出构成与趋势 -->
    <template v-if="isExplore">
      <div class="explore-grid">
        <section class="panel progress-panel">
          <div class="panel-title">
            <span>项目进展情况</span>
            <span class="muted">周进展与不定期上报</span>
          </div>
          <el-empty
            v-if="!progressList.length"
            description="暂无进展上报，可在「项目进展管理」发起不定期上报"
          />
          <el-timeline v-else class="progress-timeline">
            <el-timeline-item
              v-for="item in progressList"
              :key="item.id"
              placement="top"
              :type="item.reportType === '不定期上报' ? 'warning' : 'primary'"
            >
              <div class="progress-card">
                <div class="progress-top">
                  <span class="time">{{ item.reportTime }}</span>
                  <el-tag
                    size="small"
                    :type="
                      item.reportType === '不定期上报' ? 'warning' : 'primary'
                    "
                  >
                    {{ item.reportType }}
                  </el-tag>
                  <span class="muted">上报人 {{ item.reporter }}</span>
                  <el-tag size="small" :type="item.pushed ? 'success' : 'info'">
                    {{ item.pushed ? '已推送' : '未推送' }}
                  </el-tag>
                </div>
                <div class="progress-content" :title="item.content">
                  {{ item.content }}
                </div>
                <div class="progress-extra" :title="progressExtra(item)">
                  <span v-if="item.nextPlan">下一步：{{ item.nextPlan }}</span>
                  <span v-if="item.risk" class="risk">
                    风险：{{ item.risk }}
                  </span>
                  <span v-if="item.attachments?.length">
                    附件：{{ item.attachments.join('、') }}
                  </span>
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </section>

        <div class="explore-cost">
          <section class="panel chart-card">
            <div class="panel-title">
              <span>项目费用支出构成</span>
              <span class="muted">实际费用按科目拆分</span>
            </div>
            <EChart class="chart fill" :option="costBreakdownOption" />
          </section>
          <section class="panel chart-card">
            <div class="panel-title">
              <span>项目费用支出趋势</span>
              <span class="muted">累计支出 vs 累计计划</span>
            </div>
            <EChart class="chart fill" :option="costTrendOption" />
          </section>
        </div>
      </div>
    </template>

    <!-- 正式项目：执行概览四联图 -->
    <template v-if="isFormal">
      <div class="chart-overview">
        <section class="panel chart-card">
          <div class="panel-title"><span>预算执行仪表</span></div>
          <EChart class="chart fill" :option="budgetGaugeOption" />
        </section>
        <section class="panel chart-card">
          <div class="panel-title">
            <span>收款执行</span>
            <span class="muted">已到 / 未到</span>
          </div>
          <EChart class="chart fill" :option="receivePieOption" />
        </section>
        <section class="panel chart-card">
          <div class="panel-title">
            <span>付款执行</span>
            <span class="muted">已付 / 未付</span>
          </div>
          <EChart class="chart fill" :option="payPieOption" />
        </section>
        <section class="panel chart-card">
          <div class="panel-title">
            <span>ERP 采购状态</span>
            <span class="muted">按金额</span>
          </div>
          <EChart class="chart fill" :option="erpStatusPieOption" />
        </section>
      </div>

      <!-- 明细区：同类内容切换展示 -->
      <section class="panel detail-panel">
        <div class="panel-title">
          <div class="seg">
            <button
              class="seg-item"
              :class="{ active: detailTab === 'budget' }"
              type="button"
              :aria-pressed="detailTab === 'budget'"
              @click="detailTab = 'budget'"
            >
              科目执行
            </button>
            <button
              class="seg-item"
              :class="{ active: detailTab === 'contract' }"
              type="button"
              :aria-pressed="detailTab === 'contract'"
              @click="detailTab = 'contract'"
            >
              合同收付款
            </button>
            <button
              class="seg-item"
              :class="{ active: detailTab === 'erp' }"
              type="button"
              :aria-pressed="detailTab === 'erp'"
              @click="detailTab = 'erp'"
            >
              ERP 采购
            </button>
          </div>
          <span class="muted">{{ detailHint }}</span>
        </div>

        <div v-if="detailTab === 'budget'" class="detail-grid cols-3">
          <div class="cell">
            <div class="mini-title">预算 vs 财经占用（万元）</div>
            <EChart
              v-if="subjects.length"
              class="chart fill"
              :option="subjectOption"
            />
            <div v-else class="empty">
              该项目暂无项目预算，仅展示财经支出三口径
            </div>
          </div>
          <div class="cell">
            <div class="mini-title">科目执行明细</div>
            <el-table
              :data="subjects"
              size="small"
              class="dark-table"
              empty-text="无预算科目"
              height="100%"
            >
              <el-table-column prop="name" label="科目" />
              <el-table-column prop="budget" label="预算(万)" width="90" />
              <el-table-column prop="used" label="占用(万)" width="90" />
              <el-table-column label="执行率" width="90">
                <template #default="{ row }">
                  {{
                    row.budget
                      ? Math.round((row.used / row.budget) * 1000) / 10
                      : 0
                  }}%
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="cell">
            <div class="mini-title">财经支出构成</div>
            <EChart class="chart fill pie-limit" :option="financePieOption" />
          </div>
        </div>

        <div v-else-if="detailTab === 'contract'" class="detail-grid cols-3">
          <div class="cell">
            <div class="mini-title">收款节点计划 vs 已执行（万元）</div>
            <EChart
              v-if="receiveNodes.length"
              class="chart fill"
              :option="receiveNodeBarOption"
            />
            <div v-else class="empty">该项目暂无收款节点</div>
          </div>
          <div class="cell">
            <div class="mini-title">收款节点</div>
            <el-table
              :data="receiveNodes"
              size="small"
              class="dark-table"
              empty-text="无收款节点"
              height="100%"
            >
              <el-table-column prop="name" label="节点" min-width="110" />
              <el-table-column prop="planDate" label="计划时间" width="110" />
              <el-table-column prop="planAmount" label="计划金额" width="90" />
              <el-table-column prop="actualAmount" label="已执行" width="80" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="nodeTagType(row.status)">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="cell">
            <div class="mini-title">付款节点</div>
            <el-table
              :data="payNodes"
              size="small"
              class="dark-table"
              empty-text="无付款节点"
              height="100%"
            >
              <el-table-column prop="name" label="节点" min-width="110" />
              <el-table-column prop="planDate" label="计划时间" width="110" />
              <el-table-column prop="planAmount" label="计划金额" width="90" />
              <el-table-column prop="actualAmount" label="已付" width="80" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="nodeTagType(row.status)">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <div v-else class="detail-grid cols-2">
          <div class="cell summary-cell">
            <div class="erp-card">
              <b>{{ erpSummary.total }}</b>
              <i>采购金额(万)</i>
            </div>
            <div class="erp-card">
              <b>{{ erpSummary.arrived }}</b>
              <i>已到货金额(万)</i>
            </div>
            <div class="erp-card">
              <b>{{ erpSummary.inPurchase }}</b>
              <i>在途/部分到货单</i>
            </div>
            <div class="erp-card">
              <b>{{ erpSummary.count }}</b>
              <i>采购单据数</i>
            </div>
          </div>
          <div class="cell">
            <el-table
              :data="erpRows"
              size="small"
              class="dark-table"
              empty-text="该项目暂无 ERP 采购关联数据"
              height="100%"
            >
              <el-table-column prop="poNo" label="采购订单号" width="130" />
              <el-table-column
                prop="material"
                label="物资名称"
                min-width="110"
              />
              <el-table-column prop="spec" label="规格" width="100" />
              <el-table-column label="数量" width="85">
                <template #default="{ row }">
                  {{ row.qty }} {{ row.unit }}
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="金额(万)" width="85" />
              <el-table-column prop="supplier" label="供应商" min-width="100" />
              <el-table-column prop="planDate" label="计划到货" width="95" />
              <el-table-column prop="receiveDate" label="实际到货" width="95">
                <template #default="{ row }">
                  {{ row.receiveDate || '—' }}
                </template>
              </el-table-column>
              <el-table-column label="状态" width="95">
                <template #default="{ row }">
                  <el-tag size="small" :type="erpTagType(row.status)">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </section>

      <!-- 计划节点执行情况：置于页面最下方 -->
      <section class="panel plan-panel">
        <div class="panel-title">
          <span>项目计划节点执行情况</span>
          <span class="muted">立项项目计划进度跟踪</span>
        </div>
        <div class="plan-grid">
          <EChart class="chart fill" :option="planProgressOption" />
          <el-table
            :data="planNodes"
            size="small"
            class="dark-table"
            empty-text="暂无立项计划节点"
            height="100%"
          >
            <el-table-column prop="name" label="计划节点" min-width="110" />
            <el-table-column prop="planDate" label="计划时间" width="105" />
            <el-table-column prop="actualDate" label="实际完成" width="105">
              <template #default="{ row }">
                {{ row.actualDate || '—' }}
              </template>
            </el-table-column>
            <el-table-column prop="owner" label="责任人" width="80" />
            <el-table-column label="进度" width="110">
              <template #default="{ row }">
                <el-progress :percentage="row.progress" :stroke-width="8" />
              </template>
            </el-table-column>
            <el-table-column label="状态" width="85">
              <template #default="{ row }">
                <el-tag size="small" :type="planStatusType(row.status)">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="96">
              <template #default="{ row }">{{ row.remark || '—' }}</template>
            </el-table-column>
          </el-table>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import EChart from '@/components/EChart/index.vue'

import type { ProjectType } from '@/mock/projects'

import { useProjectCockpit } from './hooks/useProjectCockpit'

const TYPE_LABEL: Record<ProjectType, string> = {
  开拓: '开拓',
  正式: '签约',
}

const {
  selectable,
  selectedId,
  project,
  isExplore,
  isFormal,
  subjects,
  receiveNodes,
  payNodes,
  erpRows,
  erpSummary,
  rate,
  recv,
  progressList,
  planNodes,
  detailTab,
  costBreakdownOption,
  costTrendOption,
  planProgressOption,
  subjectOption,
  financePieOption,
  budgetGaugeOption,
  receivePieOption,
  payPieOption,
  receiveNodeBarOption,
  erpStatusPieOption,
  planStatusType,
  nodeTagType,
  erpTagType,
} = useProjectCockpit()

const donePlanCount = computed(
  () => planNodes.value.filter((n) => n.status === '已完成').length
)

const riskText = computed(() => {
  if (project.value?.warn === 'danger') return '超支/硬控'
  if (project.value?.warn === 'warn') return '预警'
  if (project.value?.warn === 'paused') return '暂停'
  return '正常'
})

const detailHint = computed(() => {
  if (detailTab.value === 'budget') return '财务系统映射占用'
  if (detailTab.value === 'contract') {
    return `收款 ${receiveNodes.value.length} · 付款 ${payNodes.value.length}`
  }
  return `二期能力 · 当前为模拟数据 · 共 ${erpSummary.value.count} 单`
})

/** 进展条目的补充信息（悬停展示完整内容） */
const progressExtra = (item: {
  nextPlan: string
  risk?: string
  attachments?: string[]
}) =>
  [
    item.nextPlan ? `下一步：${item.nextPlan}` : '',
    item.risk ? `风险：${item.risk}` : '',
    item.attachments?.length ? `附件：${item.attachments.join('、')}` : '',
  ]
    .filter(Boolean)
    .join('  |  ')
</script>

<style scoped>
.cockpit {
  --cockpit-panel: rgba(12, 36, 68, 0.82);
  --cockpit-border: rgba(61, 139, 255, 0.35);

  display: grid;
  /* 头部 / KPI / 执行概览 / 明细切换区 / 计划节点 */
  grid-template-rows: auto auto 150px minmax(0, 1fr) 196px;
  gap: 10px;
  height: 100%;
  /* 抵消 AppMain 的 8px 内边距，让驾驶舱满铺内容区 */
  margin: -8px;
  padding: 14px 18px 16px;
  overflow: hidden;
  background:
    radial-gradient(
      1000px 420px at 8% -8%,
      rgba(47, 107, 255, 0.28),
      transparent 60%
    ),
    radial-gradient(
      800px 360px at 92% 0%,
      rgba(34, 211, 238, 0.12),
      transparent 55%
    ),
    linear-gradient(180deg, #071628 0%, #0a1f3a 100%);
  color: #e8f1ff;
}

/* 开拓项目：头部 / KPI / 进展上报 + 费用支出 */
.cockpit.explore {
  grid-template-rows: auto auto minmax(0, 1fr);
}

.cockpit-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.head-left {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.head-icon {
  width: 32px;
  height: 32px;
  flex: none;
  fill: none;
  stroke: #22d3ee;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.head-text {
  min-width: 0;
}

.eyebrow {
  font-size: 12px;
  color: #7dd3fc;
  letter-spacing: 0.06em;
}

h1 {
  margin: 2px 0;
  font-size: 22px;
  font-weight: 720;
  line-height: 1.2;
  color: #f2f7ff;
}

.sub,
.meta,
.muted {
  color: #93c5fd;
  font-size: 12px;
}

.head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sel-label {
  font-size: 13px;
  color: #bfdbfe;
}

.project-select {
  width: 300px;
  --el-fill-color-blank: rgba(7, 24, 48, 0.6);
  --el-fill-color-light: rgba(47, 107, 255, 0.16);
  --el-border-color: rgba(61, 139, 255, 0.4);
  --el-border-color-hover: #22d3ee;
  --el-text-color-regular: #dbeafe;
  --el-text-color-placeholder: #7aa2d4;
}

.kpi-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.kpi-row-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.kpi {
  min-width: 0;
  border: 1px solid var(--cockpit-border);
  background: linear-gradient(
    180deg,
    rgba(18, 48, 88, 0.9),
    rgba(10, 30, 58, 0.9)
  );
  border-radius: 10px;
  padding: 10px 12px;
}

.kpi.danger {
  border-color: rgba(229, 72, 77, 0.55);
}

.kpi.warn {
  border-color: rgba(245, 166, 35, 0.55);
}

.kpi-label {
  font-size: 12px;
  color: #9ec1ef;
}

.kpi-value {
  margin-top: 4px;
  font-size: 22px;
  font-weight: 740;
  line-height: 1.2;
}

.kpi-value-brand {
  color: #67e8f9;
}

.kpi-value-md {
  font-size: 20px;
}

.kpi-value-sm {
  font-size: 16px;
}

.kpi-sub {
  margin-top: 3px;
  font-size: 11px;
  color: #7aa2d4;
}

.progress-panel {
  min-height: 0;
  overflow: auto;
}

.progress-timeline {
  padding: 4px 12px 0;
}

/* 时间线节点压缩，保证全部进展一屏展示 */
:deep(.progress-timeline .el-timeline-item) {
  padding-bottom: 4px;
}

.progress-card {
  border: 1px solid rgba(61, 139, 255, 0.25);
  background: rgba(7, 24, 48, 0.45);
  border-radius: 8px;
  padding: 4px 10px;
}

.progress-top {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 3px;
}

.progress-top .time {
  font-size: 12px;
  color: #bfdbfe;
}

.progress-content,
.progress-extra {
  font-size: 12px;
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-extra {
  display: flex;
  gap: 12px;
  color: #93c5fd;
}

.progress-extra .risk {
  color: #fbbf24;
}

.explore-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 10px;
  min-height: 0;
}

.explore-cost {
  display: grid;
  grid-template-rows: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 10px;
  min-height: 0;
}

.chart-overview {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  min-height: 0;
}

.chart-card {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.detail-panel,
.plan-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.detail-grid {
  display: grid;
  gap: 10px;
  flex: 1;
  min-height: 0;
}

.cols-3 {
  grid-template-columns: 1.25fr 1fr 0.85fr;
}

.cols-2 {
  grid-template-columns: 200px minmax(0, 1fr);
}

.cell {
  display: grid;
  /* 标题行 + 自适应内容行（图表或表格） */
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  min-width: 0;
}

.chart {
  width: 100%;
}

.chart.fill {
  min-height: 0;
  height: 100%;
}

/* 环形图不被高单元拉得过大 */
.chart.pie-limit {
  max-width: 300px;
  margin: 0 auto;
  width: 100%;
}

.mini-title {
  font-size: 12px;
  color: #93c5fd;
  margin-bottom: 4px;
}

.empty {
  padding: 20px 12px;
  text-align: center;
  color: #8fb0dc;
  font-size: 13px;
  border: 1px dashed rgba(61, 139, 255, 0.28);
  border-radius: 8px;
}

.plan-grid {
  display: grid;
  grid-template-columns: 0.95fr 1.35fr;
  gap: 12px;
  flex: 1;
  min-height: 0;
}

.plan-grid > .el-table {
  min-height: 0;
}

.panel {
  border: 1px solid var(--cockpit-border);
  background: var(--cockpit-panel);
  border-radius: 12px;
  padding: 10px 12px;
}

.panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  font-weight: 650;
  margin-bottom: 8px;
}

.seg {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border: 1px solid rgba(61, 139, 255, 0.3);
  border-radius: 10px;
  background: rgba(7, 24, 48, 0.7);
}

.seg-item {
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9ec1ef;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.seg-item:hover {
  color: #e8f1ff;
}

.seg-item.active {
  background: linear-gradient(
    180deg,
    rgba(47, 107, 255, 0.95),
    rgba(29, 78, 216, 0.9)
  );
  color: #fff;
}

.summary-cell {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.erp-card {
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 8px;
  padding: 8px 10px;
  background: rgba(7, 24, 48, 0.45);
}

.erp-card b {
  display: block;
  font-size: 18px;
}

.erp-card i {
  font-style: normal;
  font-size: 11px;
  color: #8fb0dc;
}

:deep(.dark-table) {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: rgba(15, 40, 72, 0.9);
  --el-table-row-hover-bg-color: rgba(47, 107, 255, 0.16);
  --el-table-text-color: #dbeafe;
  --el-table-header-text-color: #93c5fd;
  --el-table-border-color: rgba(61, 139, 255, 0.18);
  background: transparent;
}

:deep(.dark-table .el-table__inner-wrapper::before) {
  display: none;
}

/* 表格行高压缩，保证一屏放下全部行 */
:deep(.dark-table .el-table__cell) {
  padding: 3px 0;
}

:deep(.dark-table .cell) {
  line-height: 1.4;
}

:global(.cockpit-select-popper.el-popper) {
  --el-bg-color-overlay: #0b2242;
  --el-border-color-light: rgba(61, 139, 255, 0.4);
  background: #0b2242;
  border: 1px solid rgba(61, 139, 255, 0.4);
  box-shadow: 0 12px 28px rgba(2, 10, 24, 0.6);
}

:global(.cockpit-select-popper .el-popper__arrow::before),
:global(.cockpit-select-popper .el-popper__arrow::after) {
  background: #0b2242;
  border-color: rgba(61, 139, 255, 0.4);
}

:global(.cockpit-select-popper .el-select-dropdown__item) {
  color: #cfe3ff;
}

:global(.cockpit-select-popper .el-select-dropdown__item.is-hovering) {
  background: rgba(47, 107, 255, 0.28);
}

:global(.cockpit-select-popper .el-select-dropdown__item.is-selected) {
  color: #67e8f9;
  font-weight: 600;
}

@media (max-width: 1400px) {
  .chart-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .explore-grid {
    grid-template-columns: 1fr;
  }

  .cols-3 {
    grid-template-columns: 1fr;
  }
}
</style>
