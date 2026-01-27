<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="xTable"
      border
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
      :span-method="spanMethod"
    >
      <vxe-column type="checkbox" width="55" fixed="left" />

      <vxe-column field="providerName" title="运营商" min-width="120" />
      <vxe-column field="name" title="地面站名称" min-width="120" />
      <vxe-column field="bitMark" title="标识" min-width="100" />
      <vxe-column field="longitude" title="经度" min-width="100" />
      <vxe-column field="latitude" title="纬度" min-width="100" />
      <vxe-column field="altitude" title="高程" min-width="100" />
      <vxe-column field="antennaAperture" title="天线口径" width="100" />

      <vxe-column field="minElevation" title="最低仰角" width="100" />
      <vxe-column field="maxElevation" title="最高仰角" width="100" />
      <vxe-column
        field="description"
        title="描述信息"
        min-width="200"
        show-overflow
      />
      <vxe-column field="frequencyChannel" title="频段" width="100">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <Tag
              :type="row.frequencyChannel == 'X' ? 'warning' : 'primary'"
              size="small"
            >
              {{ row.frequencyChannel }}
            </Tag>
          </div>
        </template>
      </vxe-column>

      <vxe-column title="状态" width="100" v-auth="['启用地面站', route]">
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
      </vxe-column>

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
import type { VxeTableInstance, VxeTablePropTypes } from 'vxe-table'

import { computed, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Select, SelectOption, Switch, Tag } from '@monorepo/ui'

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

// 定义需要合并的列（Station 级别的属性）
const mergeColumns = [
  'checkbox',
  'name',
  'bitMark',
  'providerName',
  'longitude',
  'latitude',
  'altitude',
  'antennaAperture',
  'minElevation',
  'maxElevation',
  'description',
  'action',
]

// 存储每一行的合并信息：rowspan
const rowSpanArray = ref<number[]>([])

// 监听数据变化，预计算合并信息
watch(
  () => props.tableData,
  (data) => {
    if (!data || data.length === 0) {
      rowSpanArray.value = []
      return
    }

    // 初始化 rowspan 数组，默认都为 1
    const spans = new Array(data.length).fill(1)
    let startIndex = 0

    for (let i = 1; i <= data.length; i++) {
      const prevRow = data[startIndex]
      const currRow = data[i]

      // 如果到达末尾或者 name 不同，则结算上一组
      if (i === data.length || currRow?.name !== prevRow?.name) {
        const count = i - startIndex
        if (count > 1) {
          // 组的第一行 rowspan 为 count
          spans[startIndex] = count
          // 组内后续行 rowspan 为 0（不显示）
          for (let j = startIndex + 1; j < i; j++) {
            spans[j] = 0
          }
        }
        startIndex = i
      }
    }
    rowSpanArray.value = spans
  },
  { immediate: true }
)

// 通用合并方法
const spanMethod: VxeTablePropTypes.SpanMethod = ({ column, rowIndex }) => {
  if (
    mergeColumns.includes(column.field) ||
    (column.type === 'checkbox' && mergeColumns.includes('checkbox'))
  ) {
    const rowspan = rowSpanArray.value[rowIndex]
    if (rowspan !== undefined) {
      return { rowspan, colspan: 1 }
    }
  }
  return { rowspan: 1, colspan: 1 }
}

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
