<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="xTable"
      align="center"
      show-overflow
      height="100%"
      :auto-resize="false"
      :data="tableData"
      :loading="loading"
      :row-config="{ isHover: true, keyField: '_id' }"
      :scroll-y="{ enabled: true, gt: 40 }"
      :checkbox-config="{ trigger: 'row' }"
      @checkbox-change="handleSelectionChange"
      @checkbox-all="handleSelectionChange"
    >
      <vxe-column type="checkbox" width="55" fixed="left" />

      <vxe-column field="providerName" title="运营商" min-width="160" />
      <vxe-column field="name" title="地面站名称" min-width="160" />
      <vxe-column field="bitMark" title="标识" min-width="180" />
      <vxe-column field="longitude" title="经度" min-width="120" />
      <vxe-column field="latitude" title="纬度" min-width="120" />
      <vxe-column field="altitude" title="高程" min-width="120" />
      <vxe-column field="antennaAperture" title="天线口径" min-width="100" />
      <vxe-column field="aos" title="QV站" min-width="120">
        <template #default="{ row }">
          <Tag :type="row.aos ? 'success' : 'info'" size="small">
            {{ row.aos ? '是' : '否' }}
          </Tag>
        </template>
      </vxe-column>

      <!-- <vxe-column field="minElevation" title="最低仰角" width="100" /> -->
      <!-- <vxe-column field="maxElevation" title="最高仰角" width="100" /> -->
      <vxe-column
        field="description"
        title="描述信息"
        min-width="200"
        show-overflow
      />
      <vxe-column field="stationDetails" title="频段" min-width="250">
        <template #default="{ row }">
          <div
            class="flex flex-wrap items-center justify-center gap-1"
            v-auth="['启用地面站', route]"
          >
            <div
              v-for="item in row.stationDetails"
              :key="item.id"
              class="cursor-pointer rounded px-2 py-0.5 text-xs"
              :class="
                Boolean(item.status)
                  ? 'bg-(--el-color-primary) text-white'
                  : 'bg-(--text-placeholder) text-white'
              "
              @click.stop="emit('changeStatus', item)"
            >
              {{ item.frequencyChannel }} - {{ item.function }} ({{
                item.minElevation
              }}° {{ item.maxElevation }}°)
            </div>
          </div>
        </template>
      </vxe-column>

      <!-- <vxe-column title="状态" width="100" v-auth="['启用地面站', route]">
        <template #default="{ row }">
          <div
            class="flex cursor-pointer items-center justify-center"
            @click.stop
          >
            <Switch
              :model-value="row.status"
              @change="emit('changeStatus', row)"
              inline-prompt
              active-text="启用"
              size="small"
              inactive-text="禁用"
              style="
                --el-switch-on-color: var(--success-color);
                --el-switch-off-color: var(--error-color);
              "
            />
          </div>
        </template>
      </vxe-column>

      <vxe-column field="function" title="功能" min-width="120">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              :type="row.function == '测控' ? 'warning' : 'primary'"
              size="small"
            >
              {{ row.function }}
            </Tag>
          </div>
        </template>
      </vxe-column> -->

      <vxe-column title="操作" width="140" field="action" fixed="right">
        <template #default="{ row }">
          <Button
            link
            type="primary"
            @click.stop="emit('edit', row)"
            v-auth="['编辑地面站', route]"
          >
            编辑
          </Button>
          <Button
            link
            type="danger"
            @click.stop="handleDelete(row)"
            v-auth="['删除地面站', route]"
          >
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { debounce } from 'lodash-es'
import type { VxeTableInstance } from 'vxe-table'

import { computed, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Tag } from '@monorepo/ui'

const props = defineProps<{
  tableData: any[]
  loading: boolean
}>()

const emit = defineEmits(['edit', 'changeStatus', 'selectionChange', 'delete'])

const app = useAppStore()
const route = useRoute()
const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

watch(
  [() => app.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)

const handleSelectionChange = () => {
  const records = xTable.value?.getCheckboxRecords()
  emit('selectionChange', records || [])
}

const handleDelete = (row: any) => {
  emit('delete', row)
}

defineExpose({
  getSelection: () => {
    return xTable.value?.getCheckboxRecords()
  },
})
</script>

<style scoped lang="scss">
:deep(.vxe-cell) {
  white-space: nowrap;
}

// 只显示横线，移除竖线
:deep(.vxe-table--body) {
  .vxe-body--row {
    border-bottom: 1px solid var(--vxe-ui-table-border-color);
  }
}

:deep(.vxe-table--header) {
  .vxe-header--row {
    border-bottom: 1px solid var(--vxe-ui-table-border-color);
  }
}

// 移除单元格的边框
:deep(.vxe-body--column),
:deep(.vxe-header--column) {
  border-right: none !important;
}

/* 默认显示所有vxe-table的滚动条 */
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: auto !important;

  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
    background-color: var(--fill-dark) !important;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--fill-darker) !important;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 10px;
  }
}
</style>
