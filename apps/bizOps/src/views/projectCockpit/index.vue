<template>
  <div v-if="project" class="cockpit">
    <header class="band">
      <div class="band-main">
        <svg class="band-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.5 4.2h19" />
          <path d="M4.6 5.6h14.8v10.8H4.6z" />
          <path d="M7.2 13.4l3-3.2 2.6 2.4 3.6-4" />
          <path d="M9 16.4L6.4 21" />
          <path d="M15 16.4L17.6 21" />
        </svg>
        <div class="band-text">
          <h1>项目运行概览</h1>
        </div>
      </div>
      <div class="band-side">
        <div class="meta">
          {{ project.code }} · {{ project.status }} · 负责人
          {{ project.owner }} ·
          {{ project.dept }}
        </div>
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
    </header>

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
        <div class="kpi-value">
          {{ planNodes.filter((n) => n.status === '已完成').length }}/{{
            planNodes.length
          }}
        </div>
        <div class="kpi-sub">立项项目计划执行</div>
      </div>
      <div class="kpi" :class="{ danger: riskCount > 0 }">
        <div class="kpi-label">风险状态</div>
        <div class="kpi-value">{{ riskCount }}</div>
        <div class="kpi-sub">
          {{ riskSummaryText }} · 费用口径以财经为准 · ERP 为二期模拟
        </div>
      </div>
    </div>

    <!-- 中部：开拓项目为费用支出趋势，正式项目为图形区 + 明细切换区 -->
    <div v-if="isExplore" class="mid mid-explore">
      <section class="panel">
        <div class="panel-hd">
          <span class="panel-title">项目费用支出</span>
          <span class="panel-note">开拓项目预支出的实际费用 · 万元</span>
        </div>
        <div class="chart-box chart-box-lg">
          <EChart class="chart" :option="costBreakdownOption" />
        </div>
      </section>
      <section class="panel">
        <div class="panel-hd">
          <span class="panel-title">项目费用支出趋势</span>
          <span class="panel-note">单位：万元 · 近 12 个月（模拟数据）</span>
        </div>
        <div class="chart-box chart-box-lg">
          <EChart class="chart" :option="costTrendOption" />
        </div>
      </section>
    </div>

    <div v-else class="mid">
      <section class="panel">
        <div class="panel-hd">
          <span class="panel-title">项目执行概览</span>
          <span class="panel-note">单位：万元 / 百分比</span>
        </div>
        <div class="chart-grid">
          <div class="chart-box">
            <div class="mini-title">预算执行仪表</div>
            <EChart class="chart" :option="budgetGaugeOption" />
          </div>
          <div class="chart-box">
            <div class="mini-title">收款执行</div>
            <EChart class="chart" :option="receivePieOption" />
          </div>
          <div class="chart-box">
            <div class="mini-title">付款执行</div>
            <EChart class="chart" :option="payPieOption" />
          </div>
          <div class="chart-box">
            <div class="mini-title">ERP 采购状态</div>
            <EChart class="chart" :option="erpStatusPieOption" />
          </div>
        </div>
      </section>

      <section class="panel detail-panel">
        <div class="panel-hd">
          <div class="seg">
            <button
              class="seg-item"
              :class="{ active: detailTab === 'budget' }"
              type="button"
              :aria-pressed="detailTab === 'budget'"
              @click="detailTab = 'budget'"
            >
              预算与支出（科目执行）
            </button>
            <button
              class="seg-item"
              :class="{ active: detailTab === 'contract' }"
              type="button"
              :aria-pressed="detailTab === 'contract'"
              @click="detailTab = 'contract'"
            >
              合同收付款节点执行
            </button>
          </div>
          <span class="panel-note">
            {{
              detailTab === 'budget'
                ? '财务系统映射占用'
                : `收款 ${receiveNodes.length} · 付款 ${payNodes.length}`
            }}
          </span>
        </div>

        <div v-if="detailTab === 'budget'" class="detail-body budget-body">
          <div class="block">
            <div class="mini-title">预算 vs 财经占用（万元）</div>
            <EChart
              v-if="subjects.length"
              class="chart"
              :option="subjectOption"
            />
            <div v-else class="empty">
              该项目暂无项目预算，仅展示财经支出三口径
            </div>
          </div>
          <div class="block">
            <div class="mini-title">财经支出构成</div>
            <EChart class="chart" :option="financePieOption" />
          </div>
          <div class="block-full block">
            <div class="mini-title">科目执行明细</div>
            <div class="table-wrap">
              <el-table
                :data="subjects"
                size="small"
                class="dark-table"
                height="100%"
                empty-text="无预算科目"
              >
                <el-table-column prop="name" label="科目" min-width="80" />
                <el-table-column prop="budget" label="预算(万)" width="86" />
                <el-table-column prop="used" label="占用(万)" width="86" />
                <el-table-column label="执行率" width="86">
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
          </div>
        </div>

        <div v-else class="detail-body contract-body">
          <div class="block-full block">
            <div class="mini-title">收款节点计划 vs 已执行</div>
            <div v-if="!nodes.length" class="empty">
              该项目暂无关联合同节点（模拟：部分项目未建合同）
            </div>
            <EChart
              v-else-if="receiveNodes.length"
              class="chart"
              :option="receiveNodeBarOption"
            />
          </div>
          <div class="block">
            <div class="mini-title">收款节点</div>
            <div class="table-wrap">
              <el-table
                :data="receiveNodes"
                size="small"
                class="dark-table"
                height="100%"
                empty-text="无收款节点"
              >
                <el-table-column prop="name" label="节点" min-width="80" />
                <el-table-column prop="planDate" label="计划时间" width="90" />
                <el-table-column
                  prop="planAmount"
                  label="计划金额"
                  width="80"
                />
                <el-table-column
                  prop="actualAmount"
                  label="已执行"
                  width="74"
                />
                <el-table-column label="状态" width="86">
                  <template #default="{ row }">
                    <el-tag size="small" :type="nodeTagType(row.status)">
                      {{ row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="block">
            <div class="mini-title">付款节点</div>
            <div class="table-wrap">
              <el-table
                :data="payNodes"
                size="small"
                class="dark-table"
                height="100%"
                empty-text="无付款节点"
              >
                <el-table-column prop="name" label="节点" min-width="80" />
                <el-table-column prop="planDate" label="计划时间" width="90" />
                <el-table-column
                  prop="planAmount"
                  label="计划金额"
                  width="80"
                />
                <el-table-column prop="actualAmount" label="已付" width="74" />
                <el-table-column label="状态" width="86">
                  <template #default="{ row }">
                    <el-tag size="small" :type="nodeTagType(row.status)">
                      {{ row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- 底部：两类项目共用槽位，内容按项目类型切换 -->
    <div class="bottom-row">
      <section class="panel">
        <div class="panel-hd">
          <span class="panel-title">
            {{ isFormal ? '项目计划节点执行情况' : '项目进展情况' }}
          </span>
          <span v-if="isFormal" class="panel-note">立项项目计划进度跟踪</span>
        </div>
        <div v-if="isFormal" class="slot-stack">
          <EChart class="chart plan-bar" :option="planProgressOption" />
          <div class="table-wrap">
            <el-table
              :data="planNodes"
              size="small"
              class="dark-table"
              height="100%"
            >
              <el-table-column prop="name" label="计划节点" min-width="104" />
              <el-table-column prop="planDate" label="计划时间" width="96" />
              <el-table-column prop="actualDate" label="实际完成" width="96">
                <template #default="{ row }">
                  {{ row.actualDate || '—' }}
                </template>
              </el-table-column>
              <el-table-column prop="owner" label="责任人" width="78" />
              <el-table-column label="进度" width="112">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" :stroke-width="8" />
                </template>
              </el-table-column>
              <el-table-column label="状态" width="80">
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
        </div>
        <el-empty
          v-else-if="!progressList.length"
          description="暂无进展上报记录"
        />
        <el-timeline v-else class="progress-timeline">
          <el-timeline-item
            v-for="item in progressList"
            :key="item.id"
            :timestamp="item.reportTime"
            placement="top"
            :type="item.reportType === '不定期上报' ? 'warning' : 'primary'"
          >
            <div class="progress-item">
              <div class="progress-top">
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
              <div class="progress-content">{{ item.content }}</div>
              <div class="progress-next">
                <b>下一步：</b>
                {{ item.nextPlan }}
              </div>
              <div v-if="item.risk" class="progress-risk">
                <b>风险：</b>
                {{ item.risk }}
              </div>
              <div v-if="item.attachments?.length" class="muted">
                附件：{{ item.attachments.join('、') }}
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </section>

      <section class="panel">
        <div class="panel-hd">
          <span class="panel-title">项目关联 ERP 物资采购</span>
          <span class="panel-note">二期能力 · 当前为模拟数据</span>
        </div>
        <div class="slot-stack">
          <div class="erp-chips">
            <span class="chip">
              <b>{{ erpSummary.total }}</b>
              采购金额(万)
            </span>
            <span class="chip">
              <b>{{ erpSummary.arrived }}</b>
              已到货金额(万)
            </span>
            <span class="chip">
              <b>{{ erpSummary.inPurchase }}</b>
              在途/部分到货单
            </span>
            <span class="chip">
              <b>{{ erpSummary.count }}</b>
              采购单据数
            </span>
          </div>
          <div class="table-wrap">
            <el-table
              :data="erpRows"
              size="small"
              class="dark-table"
              height="100%"
              empty-text="该项目暂无 ERP 采购关联数据"
            >
              <el-table-column prop="poNo" label="采购订单号" width="104" />
              <el-table-column
                prop="material"
                label="物资名称"
                min-width="96"
              />
              <el-table-column prop="spec" label="规格" width="68" />
              <el-table-column label="数量" width="52">
                <template #default="{ row }">
                  {{ row.qty }} {{ row.unit }}
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="金额(万)" width="76" />
              <el-table-column prop="supplier" label="供应商" min-width="72" />
              <el-table-column prop="planDate" label="计划到货" width="88" />
              <el-table-column prop="receiveDate" label="实际到货" width="88">
                <template #default="{ row }">
                  {{ row.receiveDate || '—' }}
                </template>
              </el-table-column>
              <el-table-column label="状态" width="88">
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
    </div>
  </div>
</template>

<script setup lang="ts">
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
  nodes,
  receiveNodes,
  payNodes,
  erpRows,
  erpSummary,
  rate,
  recv,
  progressList,
  planNodes,
  riskCount,
  riskSummaryText,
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
</script>

<style scoped>
.cockpit {
  height: 100%;
  /* 抵消 AppMain 的 8px 内边距，让大屏满铺内容区 */
  margin: -8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px 14px;
  overflow: auto;
  color: var(--cockpit-text);
  background:
    radial-gradient(
      1100px 460px at 8% -8%,
      var(--cockpit-glow),
      transparent 60%
    ),
    radial-gradient(
      900px 380px at 92% 0%,
      var(--cockpit-glow-soft),
      transparent 55%
    ),
    linear-gradient(
      180deg,
      var(--cockpit-bg-from) 0%,
      var(--cockpit-bg-to) 100%
    );
}

/* 顶部标题带 */
.band {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 62px;
  padding: 0 16px;
  border: 1px solid var(--cockpit-border);
  border-radius: 14px;
  background: linear-gradient(
    90deg,
    var(--cockpit-band-from),
    var(--cockpit-band-to)
  );
}

.band-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.band-icon {
  width: 32px;
  height: 32px;
  flex: none;
  fill: none;
  stroke: var(--cockpit-accent);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.band-text {
  min-width: 0;
}

h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 720;
  line-height: 1.2;
  color: var(--cockpit-title);
  letter-spacing: 0.02em;
}

.band-side {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}

.meta {
  font-size: 12px;
  color: var(--cockpit-text-label);
  white-space: nowrap;
}

.project-select {
  width: 280px;
}

/* KPI */
.kpi-row {
  flex: none;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.kpi-row-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.kpi {
  min-width: 0;
  padding: 9px 14px;
  border: 1px solid var(--cockpit-border);
  border-radius: 12px;
  background: linear-gradient(
    180deg,
    var(--cockpit-band-from),
    var(--cockpit-band-to)
  );
}

.kpi.danger {
  border-color: var(--cockpit-danger);
  background: var(--cockpit-danger-soft);
}

.kpi-label {
  font-size: 12px;
  color: var(--cockpit-text-label);
}

.kpi-value {
  margin-top: 4px;
  font-size: 22px;
  font-weight: 740;
  line-height: 1.2;
  letter-spacing: 0.02em;
  color: var(--cockpit-text);
}

.kpi-value-brand {
  color: var(--cockpit-accent);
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
  color: var(--cockpit-text-muted);
}

/* 面板 */
.panel {
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  border: 1px solid var(--cockpit-border);
  border-radius: 12px;
  background: var(--cockpit-panel);
  backdrop-filter: blur(6px);
}

.panel-hd {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 650;
  color: var(--cockpit-text);
}

.panel-title {
  position: relative;
  padding-left: 10px;
  white-space: nowrap;
}

.panel-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: var(--cockpit-accent);
}

.panel-note {
  font-size: 12px;
  font-weight: 400;
  color: var(--cockpit-text-muted);
}

.mini-title {
  flex: none;
  margin-bottom: 2px;
  font-size: 12px;
  color: var(--cockpit-text-label);
}

/* 中部：图形区 + 明细切换区 */
.mid {
  flex: 1 1 auto;
  min-height: 320px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.mid > .panel,
.bottom-row > .panel {
  min-width: 0;
  overflow: hidden;
}

.slot-stack {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.chart-grid {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.chart-box {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 6px 8px 2px;
  border: 1px solid var(--cockpit-border-soft);
  border-radius: 10px;
  background: var(--cockpit-panel-inner);
}

/* 开拓项目：中部为费用支出构成 + 费用支出趋势，两块各占一半 */
.chart-box-lg {
  flex: 1 1 0;
  padding: 4px 10px 6px;
}

.chart {
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
}

/* 明细切换 */
.seg {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border: 1px solid var(--cockpit-border-soft);
  border-radius: 10px;
  background: var(--cockpit-panel-inner);
}

.seg-item {
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--cockpit-text-label);
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.seg-item:hover {
  color: var(--cockpit-text);
}

.seg-item.active {
  background: var(--cockpit-accent);
  color: var(--text-white);
  box-shadow: 0 0 0 1px
    color-mix(in srgb, var(--cockpit-accent) 55%, transparent);
}

.seg-item:focus-visible {
  outline: 2px solid var(--cockpit-accent);
  outline-offset: 2px;
}

.detail-body {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  gap: 10px;
}

.budget-body {
  grid-template-columns: 1.35fr 1fr;
  grid-template-rows: minmax(0, 1.15fr) minmax(0, 1fr);
}

.contract-body {
  grid-template-columns: 1fr 1fr;
  grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
}

.block-full {
  grid-column: 1 / -1;
}

.block {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.table-wrap {
  flex: 1 1 auto;
  min-height: 0;
}

.empty {
  flex: 1 1 auto;
  display: grid;
  place-items: center;
  padding: 12px;
  text-align: center;
  color: var(--cockpit-text-muted);
  font-size: 13px;
  border: 1px dashed var(--cockpit-border);
  border-radius: 10px;
  background: var(--cockpit-panel-inner);
}

/* 底部：计划节点（左） + ERP 采购（右） */
.bottom-row {
  flex: 0 0 320px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.plan-bar {
  flex: 1 1 auto;
  min-height: 96px;
  max-height: 132px;
}

.erp-chips {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  margin-bottom: 8px;
}

.chip {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 3px 10px;
  border: 1px solid var(--cockpit-border-soft);
  border-radius: 999px;
  background: var(--cockpit-panel-inner);
  font-size: 11px;
  color: var(--cockpit-text-muted);
  white-space: nowrap;
}

.chip b {
  font-size: 14px;
  color: var(--cockpit-accent);
}

.progress-timeline {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  padding: 4px 12px 0;
}

.progress-item {
  border: 1px solid var(--cockpit-border-soft);
  background: var(--cockpit-panel-inner);
  border-radius: 10px;
  padding: 8px 10px;
}

.progress-top {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 6px;
}

.progress-content {
  font-size: 13px;
  line-height: 1.5;
  color: var(--cockpit-text);
}

.progress-next,
.progress-risk {
  margin-top: 6px;
  font-size: 12px;
  color: var(--cockpit-text-label);
}

.progress-risk {
  color: var(--cockpit-warn);
}

:deep(.muted) {
  color: var(--cockpit-text-muted);
}

/* 表格：深色 */
:deep(.dark-table) {
  --el-table-border-color: var(--cockpit-row-line);
  --el-table-header-bg-color: var(--cockpit-head-bg);
  --el-table-header-text-color: var(--cockpit-text-label);
  --el-table-text-color: var(--cockpit-text);
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-row-hover-bg-color: var(--cockpit-hover);
  --el-fill-color-lighter: transparent;
  background: transparent;
  width: 100%;
}

:deep(.dark-table .el-table__inner-wrapper::before) {
  display: none;
}

:deep(.dark-table .el-table__inner-wrapper),
:deep(.dark-table .el-table__body-wrapper),
:deep(.dark-table .el-table__header-wrapper) {
  background: transparent;
}

:deep(.dark-table th.el-table__cell) {
  font-weight: 600;
  background: var(--cockpit-head-bg);
}

:deep(.dark-table .el-table__empty-text) {
  color: var(--cockpit-text-muted);
}

:deep(.dark-table .cell) {
  padding: 0 8px;
  line-height: 1.4;
}

:deep(.dark-table .el-table__cell) {
  padding: 3px 0;
}

:deep(.dark-table .el-table__row td.el-table__cell) {
  border-bottom-color: var(--cockpit-row-line);
}

/* 标签：沿用 Element 语义色，随系统主题变化 */
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 600;
}

:deep(.el-progress-bar__outer) {
  background-color: var(--cockpit-accent-soft);
}

:deep(.el-progress-bar__inner) {
  background: var(--cockpit-accent);
}

:deep(.el-empty__description p) {
  color: var(--cockpit-text-muted);
}

:deep(.el-timeline-item__node) {
  background: var(--cockpit-accent);
  box-shadow: 0 0 0 4px
    color-mix(in srgb, var(--cockpit-accent) 16%, transparent);
}

:deep(.el-timeline-item__tail) {
  border-left-color: var(--cockpit-border-soft);
}

:deep(.el-timeline-item__timestamp) {
  color: var(--cockpit-text-muted);
}

@media (max-height: 900px) {
  .cockpit {
    gap: 8px;
    padding: 10px 12px 12px;
  }

  .band {
    min-height: 56px;
  }

  h1 {
    font-size: 21px;
  }

  .kpi {
    padding: 7px 12px;
  }

  .kpi-value {
    font-size: 19px;
  }

  .plan-bar {
    max-height: 96px;
  }

  :deep(.dark-table .el-table__cell) {
    padding: 2px 0;
  }
}

@media (max-width: 1600px) {
  .meta {
    display: none;
  }

  .project-select {
    width: 230px;
  }
}
</style>

<style>
/* 项目选择下拉：teleport 到 body，需全局覆盖 */
.cockpit-select-popper.el-popper {
  --el-bg-color-overlay: var(--cockpit-panel);
  --el-border-color-light: var(--cockpit-border);
  background: var(--cockpit-panel);
  border: 1px solid var(--cockpit-border);
  box-shadow: var(--el-box-shadow);
}

.cockpit-select-popper .el-popper__arrow::before,
.cockpit-select-popper .el-popper__arrow::after {
  background: var(--cockpit-panel);
  border-color: var(--cockpit-border);
}

.cockpit-select-popper .el-select-dropdown__item {
  color: var(--cockpit-text);
}

.cockpit-select-popper .el-select-dropdown__item.is-hovering {
  background: var(--cockpit-hover);
}

.cockpit-select-popper .el-select-dropdown__item.is-selected {
  color: var(--cockpit-accent);
  font-weight: 600;
}
</style>
