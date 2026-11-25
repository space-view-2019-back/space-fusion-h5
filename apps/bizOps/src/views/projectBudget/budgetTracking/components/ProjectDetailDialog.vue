<template>
  <Dialog
    v-model:visible="visibleModel"
    :title="dialogTitle"
    width="1240px"
    class="project-detail-dialog"
  >
    <div v-if="row" class="detail">
      <div class="detail__head">
        <div class="detail__name">
          <b>{{ row.name }}</b>
          <span>{{ row.fullName }}</span>
        </div>
        <div class="detail__tags">
          <Tag effect="plain" size="small">{{ row.year }} 年</Tag>
          <Tag
            :type="budgetStatusTagType(row.budgetStatus)"
            effect="plain"
            size="small"
          >
            经费执行状态：{{ budgetStatusLabel(row.budgetStatus) }}
          </Tag>
          <Tag
            v-if="row.runStatus"
            :type="runStatusTagType(row.runStatus)"
            effect="plain"
            size="small"
          >
            项目运行状态：{{ runStatusLabel(row.runStatus) }}
          </Tag>
        </div>
      </div>

      <div class="detail__metrics">
        <div class="metric">
          <b>{{ formatAmount(row.budget) }}</b>
          <span>预算数(万元)</span>
        </div>
        <div class="metric">
          <b>{{ formatAmount(row.executed) }}</b>
          <span>已执行(万元)</span>
        </div>
        <div class="metric">
          <b>{{ formatAmount(row.variance) }}</b>
          <span>结余(万元)</span>
        </div>
        <div class="metric">
          <b>{{ formatRate(row.rate) }}</b>
          <span>完成率</span>
        </div>
      </div>

      <div v-if="hasChildren" class="detail__subtitle">项目预算明细</div>
      <div v-if="hasChildren" class="detail__table">
        <vxe-table
          ref="xTable"
          border="none"
          height="360"
          :data="tableData"
          :tree-config="{ children: 'children', showLine: true }"
          :row-config="{ keyField: 'code', isHover: true }"
          :column-config="{ resizable: true }"
          :scroll-y="{ enabled: true }"
          align="left"
          header-align="left"
          size="mini"
        >
          <vxe-column field="name" title="项目名称" tree-node min-width="290">
            <template #default="{ row: item }">
              <span class="subject-name" :title="item.displayName">
                {{ item.name }}
              </span>
            </template>
          </vxe-column>
          <vxe-column field="year" title="年份" width="68" />
          <vxe-column field="fullName" title="项目全称" min-width="210">
            <template #default="{ row: item }">
              <span class="subject-name" :title="item.fullName">
                {{ item.fullName }}
              </span>
            </template>
          </vxe-column>
          <vxe-column title="预算数(万元)" width="112">
            <template #default="{ row: item }">
              <span class="amount">{{ formatAmount(item.budget) }}</span>
            </template>
          </vxe-column>
          <vxe-column title="已执行(万元)" width="112">
            <template #default="{ row: item }">
              <span class="amount">{{ formatAmount(item.executed) }}</span>
            </template>
          </vxe-column>
          <vxe-column title="结余(万元)" width="112">
            <template #default="{ row: item }">
              <span class="amount">{{ formatAmount(item.variance) }}</span>
            </template>
          </vxe-column>
          <vxe-column title="完成率" width="150">
            <template #default="{ row: item }">
              <div class="rate-cell">
                <Progress
                  class="rate-cell__bar"
                  :percentage="ratePercent(item.rate)"
                  :stroke-width="6"
                  :show-text="false"
                  :color="budgetStatusColor(item.budgetStatus)"
                />
                <span class="rate-cell__text">{{ formatRate(item.rate) }}</span>
              </div>
            </template>
          </vxe-column>
          <vxe-column title="经费执行状态" width="104">
            <template #default="{ row: item }">
              <Tag
                :type="budgetStatusTagType(item.budgetStatus)"
                effect="plain"
                size="small"
              >
                {{ budgetStatusLabel(item.budgetStatus) }}
              </Tag>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { Dialog, Progress, Tag } from '@monorepo/ui'

import type { ProjectRow } from '../types'
import {
  budgetStatusColor,
  budgetStatusLabel,
  budgetStatusTagType,
  formatAmount,
  formatRate,
  ratePercent,
  runStatusLabel,
  runStatusTagType,
} from '../utils/format'

const props = defineProps<{
  visible: boolean
  row: ProjectRow | null
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const xTable = ref()

const visibleModel = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const dialogTitle = computed(() =>
  props.row ? `项目执行明细 · ${props.row.name}` : '项目执行明细'
)

const tableData = computed(() => (props.row ? [props.row] : []))
const hasChildren = computed(
  () => (props.row?.children?.length ?? 0) > 0
)

watch(
  () => [props.visible, props.row] as const,
  async ([visible]) => {
    if (!visible) return
    await nextTick()
    setTimeout(() => {
      xTable.value?.setAllTreeExpand?.(true)
    }, 50)
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.detail__name {
  display: flex;
  flex-direction: column;
  gap: 2px;

  b {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }

  span {
    font-size: 12px;
    color: var(--text-regular);
  }
}

.detail__tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.detail__metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.metric {
  background: var(--fill-light);
  border-radius: 8px;
  padding: 10px 12px;

  b {
    display: block;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  span {
    font-size: 12px;
    color: var(--text-regular);
  }
}

.detail__subtitle {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.detail__table {
  border: 1px solid var(--border-dark);
  border-radius: 8px;
  overflow: hidden;
  --vxe-ui-layout-background-color: var(--fill-dark);
  --vxe-ui-table-header-background-color: var(--fill-light);
  --vxe-ui-table-row-striped-background-color: var(--fill-dark);
  --vxe-ui-table-row-hover-background-color: var(--fill-light);
  --vxe-ui-table-row-hover-striped-background-color: var(--fill-light);
}

.amount {
  font-variant-numeric: tabular-nums;
}

.subject-name {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}

.rate-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rate-cell__bar {
  flex: 1;
  min-width: 30px;
}

.rate-cell__text {
  flex: none;
  width: 52px;
  text-align: right;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--text-regular);
}

:deep(.vxe-table) {
  font-size: 13px;
  color: var(--text-primary);
  background-color: var(--fill-dark);
}

:deep(.vxe-header--column) {
  font-weight: 600;
  color: var(--text-regular);
}

:deep(.vxe-table--render-default .vxe-body--column) {
  padding: 0 8px !important;
  border-bottom-color: var(--border-lighter) !important;
}
</style>
