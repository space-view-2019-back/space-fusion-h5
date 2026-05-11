<template>
  <div class="param-list-placeholder">
    <ParamListHeader />

    <div class="param-list-body">
      <Empty v-if="!rows.length" description="暂无数据" :image-size="100" />
      <vxe-table
        v-else
        class="param-table"
        :data="rows"
        border
        stripe
        :height="'100%'"
        :row-config="{ keyField: 'key', isHover: true, height: 36 }"
      >
        <vxe-column title="显示" width="70" align="center">
          <template #default="{ row }">
            <input
              type="checkbox"
              :checked="row.visible"
              @change="onToggleVisible(row.paramId, $event)"
            />
          </template>
        </vxe-column>
        <vxe-column title="曲线颜色" width="120" align="center">
          <template #default="{ row }">
            <el-color-picker
              :model-value="row.color || '#409EFF'"
              size="small"
              @active-change="(val) => onChangeColor(row.paramId, val)"
              @change="(val) => onChangeColor(row.paramId, val)"
            />
          </template>
        </vxe-column>
        <vxe-column field="satelliteName" title="卫星" min-width="120" />
        <vxe-column field="paramCode" title="参数代号" min-width="120" />
        <vxe-column field="paramName" title="名称" min-width="140" />
        <vxe-column field="sourceValue" title="源码值" min-width="100" />
        <vxe-column field="engineeringValue" title="工程值" min-width="100" />
        <vxe-column
          field="verticalLineValue"
          title="垂直线值"
          min-width="100"
        />
        <vxe-column title="操作" width="90" align="center">
          <template #default="{ row }">
            <button
              type="button"
              class="remove-btn"
              @click="removeRow(row.paramId)"
            >
              删除
            </button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { ElColorPicker } from 'element-plus'

import { Empty } from '@monorepo/ui'

import { telemetryRealtimeHistoryCurveStore } from '@/store/modules/telemetryRealtimeHistoryCurve'

import ParamListHeader from './ParamListHeader.vue'

defineOptions({
  name: 'ParamListPlaceholder',
})

const curveStore = telemetryRealtimeHistoryCurveStore()
const rows = computed(() => curveStore.selectedRows)

function onToggleVisible(paramId: string, event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  curveStore.setRowVisible(paramId, checked)
}

function removeRow(paramId: string) {
  curveStore.removeRow(paramId)
}

function onChangeColor(paramId: string, color: string | null) {
  if (!color) return
  curveStore.setRowColor(paramId, color)
}
</script>

<style scoped lang="scss">
.param-list-placeholder {
  height: 100%;
  width: 100%;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 8px;
  box-sizing: border-box;
  background-color: var(--bg-page);
  border: 1px solid var(--border-dark);
  border-radius: 8px;
}

.param-list-header {
  flex: none;
}

.param-list-body {
  flex: 1;
  min-height: 0;
  margin-top: 8px;
  overflow: auto;
  display: flex;
  align-items: stretch;
  justify-content: stretch;
}

.remove-btn {
  border: none;
  background: transparent;
  color: var(--danger-color);
  cursor: pointer;
  font-size: var(--text-12);
}

.param-table {
  width: 100%;
}
</style>
