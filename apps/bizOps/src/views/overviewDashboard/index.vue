<template>
  <div class="cockpit">
    <header class="band">
      <div class="band-main">
        <svg class="band-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 20.5h17" />
          <path d="M7.2 20.5v-5.2" />
          <path d="M12 20.5v-8.4" />
          <path d="M16.8 20.5v-11.6" />
          <path d="M5.6 13.2 9.4 9.2l3.2 2.4 6.8-6.8" />
          <path d="M15.2 4.8h4.2v4.2" />
        </svg>
        <div class="band-text">
          <h1>公司经营总览</h1>
        </div>
      </div>
      <div class="band-side">
        <div class="period-row">
          <el-radio-group v-model="period" size="small" class="period-switch">
            <el-radio-button
              v-for="option in periodOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </el-radio-button>
          </el-radio-group>
          <el-config-provider v-if="period === 'custom'" :locale="zhCn">
            <el-date-picker
              v-model="customRange"
              type="daterange"
              size="small"
              class="period-range"
              popper-class="period-range-popper"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :disabled-date="disabledDate"
              :clearable="false"
              value-format="YYYY-MM-DD"
              unlink-panels
            />
          </el-config-provider>
        </div>
        <div class="meta">
          {{ periodHint }} · 财经同步 {{ financeSyncTime }}
        </div>
      </div>
    </header>

    <div class="kpi-row">
      <button
        v-for="item in kpis"
        :key="item.key"
        class="kpi"
        :class="{ danger: item.danger }"
        @click="openList(item.target)"
      >
        <div class="kpi-label">{{ item.label }}</div>
        <div class="kpi-value">{{ item.value }}</div>
        <div class="kpi-sub">{{ item.sub }}</div>
      </button>
    </div>

    <div class="grid-mid">
      <section class="panel pipeline">
        <div class="panel-title">
          <span>项目运行总览</span>
          <button class="link" @click="openList(projectTarget('开拓'))">
            查看清单
          </button>
        </div>
        <div class="stat-pair">
          <div class="stat-box">
            <div class="stat-h">市场开拓</div>
            <div class="stat-grid">
              <button @click="openList(projectTarget('开拓'))">
                <b>{{ periodStats.explore.total }}</b>
                <i>总数</i>
              </button>
              <button @click="openList(projectTarget('开拓', '已转化'))">
                <b>{{ periodStats.explore.converted }}</b>
                <i>转签约</i>
              </button>
              <button @click="openList(projectTarget('开拓', '运行中'))">
                <b>{{ periodStats.explore.running }}</b>
                <i>运行中</i>
              </button>
              <button @click="openList(projectTarget('开拓', '暂停'))">
                <b>{{ periodStats.explore.paused }}</b>
                <i>暂停</i>
              </button>
              <button @click="openList(projectTarget('开拓', '终止'))">
                <b>{{ periodStats.explore.terminated }}</b>
                <i>终止</i>
              </button>
            </div>
          </div>
          <div class="rate-box">
            <div class="rate-num">{{ conversionRate }}%</div>
            <div class="rate-label">开拓→签约转换率</div>
            <div class="rate-sub">
              转签约 {{ periodStats.explore.converted }} / 开拓总数
              {{ periodStats.explore.total }}
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-h">签约立项</div>
            <div class="stat-grid">
              <button @click="openList(projectTarget('正式'))">
                <b>{{ periodStats.formal.total }}</b>
                <i>总数</i>
              </button>
              <button @click="openList(projectTarget('正式', '进行中'))">
                <b>{{ periodStats.formal.active }}</b>
                <i>进行中</i>
              </button>
              <button @click="openList(projectTarget('正式', '暂停'))">
                <b>{{ periodStats.formal.paused }}</b>
                <i>暂停</i>
              </button>
              <button @click="openList(projectTarget('正式', '终止'))">
                <b>{{ periodStats.formal.terminated }}</b>
                <i>终止</i>
              </button>
              <button @click="openList(projectTarget('正式', '完结'))">
                <b>{{ periodStats.formal.finished }}</b>
                <i>完结</i>
              </button>
            </div>
          </div>
        </div>
        <div class="category-pies">
          <div class="cat-pie" @click="openList(projectTarget('开拓'))">
            <div class="mini-title">开拓项目</div>
            <EChart :option="exploreCategoryOption" />
          </div>
          <div class="cat-pie" @click="openList(projectTarget('正式'))">
            <div class="mini-title">签约项目</div>
            <EChart :option="formalCategoryOption" />
          </div>
        </div>
      </section>

      <section class="panel money">
        <div class="panel-title">
          <span>经费收支总览</span>
          <span class="muted">单位：万元</span>
        </div>
        <div class="money-top">
          <div class="mini-chart">
            <div class="mini-title">合同总额 vs 已到款</div>
            <EChart :option="pieOption" />
          </div>
          <div class="mini-chart">
            <div class="mini-title">预计到款构成</div>
            <EChart :option="yearPieOption" />
          </div>
        </div>
        <EChart class="cash" :option="cashOption" />
      </section>

      <section class="panel side">
        <div class="panel-title">
          <span>风险雷达</span>
          <button class="link" @click="openList(riskTarget())">全部</button>
        </div>
        <MarqueePanel direction="down" :duration="32">
          <div class="risk-list">
            <button
              v-for="r in periodRisks"
              :key="r.id"
              class="risk-item"
              :class="r.level"
              @click="openList(riskTarget(r.projectName))"
            >
              <div class="risk-top">
                <span class="name">{{ r.projectName }}</span>
                <span class="metric">{{ r.metric }}</span>
              </div>
              <div class="reason">{{ r.reason }}</div>
            </button>
          </div>
        </MarqueePanel>
      </section>
    </div>

    <section class="panel table-panel">
      <div class="panel-title">
        <span>项目总览</span>
        <button class="link" @click="openList(projectTarget('正式', '进行中'))">
          进入项目看板
        </button>
      </div>
      <div class="project-board">
        <div class="project-head">
          <span class="c-warn">预警</span>
          <span class="c-name">项目名称</span>
          <span class="c-code">代号</span>
          <span class="c-type">类型</span>
          <span class="c-status">状态</span>
          <span class="c-rate">预算执行率</span>
          <span class="c-bal">财经余额</span>
          <span class="c-amt">合同额</span>
          <span class="c-recv">到款率</span>
          <span class="c-owner">负责人</span>
        </div>
        <MarqueePanel direction="down" :duration="36">
          <div class="project-body">
            <button
              v-for="row in focusProjects"
              :key="row.id"
              class="project-row"
              type="button"
              @click="openList(projectTarget(undefined, undefined, row.name))"
            >
              <span class="c-warn">
                <i class="warn-dot" :class="row.warn"></i>
                {{ warnText[row.warn] }}
              </span>
              <span class="c-name">{{ row.name }}</span>
              <span class="c-code">{{ row.code }}</span>
              <span class="c-type">{{ typeLabels[row.type] }}</span>
              <span class="c-status">{{ row.status }}</span>
              <span class="c-rate">
                {{ execRate(row) == null ? '未建预算' : execRate(row) + '%' }}
              </span>
              <span class="c-bal">{{ row.financeBalance }} 万</span>
              <span class="c-amt">{{ row.contractAmount || '—' }}</span>
              <span class="c-recv">
                {{ row.contractAmount ? receiveRate(row) + '%' : '—' }}
              </span>
              <span class="c-owner">{{ row.owner }}</span>
            </button>
          </div>
        </MarqueePanel>
      </div>
    </section>

    <el-dialog
      v-model="listVisible"
      :title="listTitle"
      width="960px"
      class="list-dialog"
    >
      <div class="list-table-wrap">
        <table class="list-table">
          <thead>
            <tr>
              <th v-for="col in listColumns" :key="col">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in listRows" :key="index">
              <td v-for="col in listColumns" :key="col">{{ row[col] }}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="!listRows.length" class="list-empty">暂无数据</div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import EChart from '@/components/EChart/index.vue'

import { execRate, receiveRate } from '@/utils/project'

import MarqueePanel from './components/MarqueePanel.vue'
import { useOverviewDashboard } from './hooks/useOverviewDashboard'

const {
  period,
  periodOptions,
  customRange,
  periodHint,
  disabledDate,
  financeSyncTime,
  warnText,
  typeLabels,
  conversionRate,
  periodStats,
  periodRisks,
  kpis,
  pieOption,
  yearPieOption,
  cashOption,
  exploreCategoryOption,
  formalCategoryOption,
  focusProjects,
  listVisible,
  listTitle,
  listColumns,
  listRows,
  openList,
  projectTarget,
  riskTarget,
} = useOverviewDashboard()
</script>
<style scoped>
.cockpit {
  --cockpit-panel: rgba(12, 36, 68, 0.82);
  --cockpit-border: rgba(61, 139, 255, 0.35);
  --warn: #f5a623;
  --danger: #e5484d;
  --ok: #2fbf71;

  height: 100%;
  /* 抵消 AppMain 的 8px 内边距，让大屏满铺内容区 */
  margin: -8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px 14px;
  overflow: hidden;
  background:
    radial-gradient(
      1200px 500px at 10% -10%,
      rgba(47, 107, 255, 0.28),
      transparent 60%
    ),
    radial-gradient(
      900px 400px at 90% 0%,
      rgba(34, 211, 238, 0.12),
      transparent 55%
    ),
    linear-gradient(180deg, #071628 0%, #0a1f3a 100%);
  color: #e8f1ff;
}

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
    rgba(18, 48, 88, 0.92),
    rgba(10, 30, 58, 0.72)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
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
  stroke: #22d3ee;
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
  color: #f2f7ff;
  letter-spacing: 0.02em;
}

.band-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex: none;
}

.meta {
  font-size: 12px;
  color: #7dd3fc;
  white-space: nowrap;
}

/* 周期控件固定用浅色主题主色，不随应用主题（浅色/深色/卫星）变化 */
.period-row {
  --el-color-primary: #0c8ce9;
  display: flex;
  align-items: center;
  gap: 10px;
}

.period-switch {
  --el-fill-color-blank: #ffffff;
  --el-border-color: #dcdfe6;
  --el-text-color-regular: #909399;
}

.period-range {
  --el-fill-color-blank: #ffffff;
  --el-border-color: #dcdfe6;
  --el-text-color-regular: #202d40;
  --el-text-color-placeholder: #a8abb2;
  width: 260px;
}

.period-range-popper {
  --el-color-primary: #0c8ce9;
}

.muted {
  color: #8fb0dc;
  font-size: 12px;
}

.kpi-row {
  flex: none;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 10px;
}

.kpi {
  text-align: left;
  border: 1px solid var(--cockpit-border);
  background: linear-gradient(
    180deg,
    rgba(18, 48, 88, 0.9),
    rgba(10, 30, 58, 0.9)
  );
  border-radius: 10px;
  padding: 12px 12px 10px;
  color: inherit;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.kpi:hover {
  border-color: #22d3ee;
}

.kpi.danger {
  border-color: rgba(229, 72, 77, 0.55);
  background: linear-gradient(
    180deg,
    rgba(72, 24, 32, 0.9),
    rgba(28, 14, 24, 0.9)
  );
}

.kpi-label {
  font-size: 12px;
  color: #9ec1ef;
}

.kpi-value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 740;
  letter-spacing: 0.02em;
}

.kpi-sub {
  margin-top: 4px;
  font-size: 11px;
  color: #7aa2d4;
}

.grid-mid {
  flex: 1.5 1 0;
  min-height: 240px;
  display: grid;
  grid-template-columns: 1.25fr 1.15fr 0.9fr;
  grid-template-rows: 1fr;
  gap: 12px;
}

.panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid var(--cockpit-border);
  background: var(--cockpit-panel);
  border-radius: 12px;
  padding: 12px 14px;
}

.panel-title {
  flex: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 650;
  margin-bottom: 10px;
}

.link {
  border: 0;
  background: transparent;
  color: #22d3ee;
  cursor: pointer;
  font-size: 12px;
}

.stat-pair {
  flex: none;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 10px;
  align-items: stretch;
}

.stat-box {
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 10px;
  padding: 10px;
  background: rgba(7, 24, 48, 0.45);
}

.stat-h {
  font-size: 12px;
  color: #93c5fd;
  margin-bottom: 8px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.stat-grid button {
  border: 0;
  background: rgba(47, 107, 255, 0.12);
  color: #e8f1ff;
  border-radius: 8px;
  padding: 8px 4px;
  cursor: pointer;
}

.stat-grid b {
  display: block;
  font-size: 16px;
}

.stat-grid i {
  font-style: normal;
  font-size: 11px;
  color: #8fb0dc;
}

.rate-box {
  min-width: 128px;
  border-radius: 12px;
  border: 1px solid rgba(34, 211, 238, 0.45);
  background: radial-gradient(
    circle at 50% 30%,
    rgba(34, 211, 238, 0.2),
    rgba(7, 24, 48, 0.7)
  );
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.rate-num {
  font-size: 34px;
  font-weight: 780;
  color: #67e8f9;
}

.rate-label {
  font-size: 12px;
  margin-top: 2px;
}

.rate-sub {
  font-size: 11px;
  color: #8fb0dc;
  margin-top: 4px;
}

.category-pies {
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.cat-pie {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid rgba(61, 139, 255, 0.25);
  border-radius: 10px;
  padding: 8px 6px 4px;
  background: rgba(7, 24, 48, 0.35);
  cursor: pointer;
}

.cat-pie:hover {
  border-color: rgba(34, 211, 238, 0.55);
}

.cat-pie :deep(.e-chart) {
  flex: 1 1 0;
  min-height: 0;
  height: auto;
}

.money-top {
  flex: 1 1 42%;
  min-height: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mini-title {
  font-size: 12px;
  color: #93c5fd;
  margin-bottom: 2px;
}

.mini-chart {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mini-chart :deep(.e-chart) {
  flex: 1 1 0;
  min-height: 0;
  height: auto;
}

.money > :deep(.e-chart.cash) {
  flex: 1 1 58%;
  min-height: 0;
  height: auto;
  margin-top: 4px;
}

.risk-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 2px 12px;
}

.risk-item {
  text-align: left;
  border: 1px solid rgba(61, 139, 255, 0.22);
  background: rgba(7, 24, 48, 0.5);
  border-radius: 8px;
  padding: 8px 10px;
  color: inherit;
  cursor: pointer;
}

.risk-item.danger {
  border-left: 3px solid var(--danger);
}

.risk-item.warn {
  border-left: 3px solid var(--warn);
}

.risk-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
}

.metric {
  color: #67e8f9;
  font-size: 12px;
}

.reason {
  margin-top: 4px;
  font-size: 11px;
  color: #8fb0dc;
}

.project-board {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(61, 139, 255, 0.18);
  border-radius: 8px;
  overflow: hidden;
}

.project-head,
.project-row {
  display: grid;
  grid-template-columns: 70px minmax(160px, 1.6fr) repeat(8, minmax(0, 1fr));
  gap: 8px;
  align-items: center;
  padding: 0 12px;
}

.project-head {
  flex: none;
  height: 40px;
  background: rgba(15, 40, 72, 0.9);
  color: #93c5fd;
  font-size: 12px;
}

.project-body {
  padding-bottom: 8px;
}

.project-row {
  width: 100%;
  min-height: 42px;
  border: 0;
  border-bottom: 1px solid rgba(61, 139, 255, 0.12);
  background: transparent;
  color: #dbeafe;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
}

.project-row:hover {
  background: rgba(47, 107, 255, 0.16);
}

.project-row .c-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-row .warn-dot {
  margin-right: 4px;
}

.warn-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
}

.warn-dot.normal {
  background: var(--ok);
}

.warn-dot.warn {
  background: var(--warn);
}

.warn-dot.danger {
  background: var(--danger);
}

.warn-dot.paused {
  background: #9ca3af;
}

.table-panel {
  flex: 1 1 0;
  min-height: 160px;
  overflow: hidden;
}

.list-table-wrap {
  max-height: 60vh;
  overflow: auto;
}

.list-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.list-table th,
.list-table td {
  border: 1px solid rgba(61, 139, 255, 0.22);
  padding: 8px 10px;
  text-align: left;
  white-space: nowrap;
}

.list-table th {
  background: rgba(15, 40, 72, 0.9);
  color: #93c5fd;
  font-weight: 600;
}

.list-table td {
  color: #dbeafe;
}

.list-empty {
  padding: 20px;
  text-align: center;
  color: #8fb0dc;
}

:deep(.list-dialog) {
  --el-dialog-bg-color: #0a1f3a;
  --el-text-color-primary: #e8f1ff;
  --el-text-color-regular: #cfe3ff;
  --el-border-color: rgba(61, 139, 255, 0.35);
}

@media (max-height: 900px) {
  .band {
    min-height: 56px;
  }

  h1 {
    font-size: 21px;
  }
}

@media (max-width: 1399.98px) {
  .cockpit {
    overflow: auto;
  }

  .meta {
    display: none;
  }

  .kpi-row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .grid-mid {
    flex: none;
    grid-template-columns: 1fr;
    grid-template-rows: none;
  }

  .category-pies {
    flex: none;
  }

  .cat-pie :deep(.e-chart) {
    flex: none;
    height: 210px;
  }

  .money-top {
    flex: none;
  }

  .mini-chart :deep(.e-chart) {
    flex: none;
    height: 150px;
  }

  .money > :deep(.e-chart.cash) {
    flex: none;
    height: 190px;
  }

  .side :deep(.marquee) {
    flex: none;
    height: 420px;
  }

  .table-panel {
    flex: none;
  }

  .project-board {
    flex: none;
  }

  .project-board :deep(.marquee) {
    flex: none;
    height: 260px;
  }
}
</style>
