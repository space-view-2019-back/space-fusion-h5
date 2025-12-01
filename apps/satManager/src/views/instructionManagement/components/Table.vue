<template>
  <div class="h-full p-[5px]" ref="tableContainer">
    <vxe-table
      :data="tableData"
      :loading="loading"
      :height="height"
      show-overflow
      :row-config="{ isHover: true }"
      align="center"
      :scroll-y="{ enabled: true, gt: 0 }"
      border="none"
    >
      <vxe-column
        v-for="col in columns"
        :key="col.prop || col.label"
        :field="col.prop"
        :title="col.label"
        :width="col.width"
        :formatter="col.formatter ? formatAdapter(col.formatter) : undefined"
      >
        <template #default="{ row }" v-if="col.slot">
          <slot :name="col.slot" :row="row"></slot>
        </template>
      </vxe-column>

      <!-- Special handling for Task Type if it's not a simple prop (old code uses render function) -->
      <!-- Since we can't easily pass render functions to el-table-column in template without functional components, 
           we might just hardcode the columns or use slots for specific ones.
           For simplicity, I will use slots for custom content if columns are dynamic.
       -->

      <vxe-column title="操作" width="250" fixed="right" align="center">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <slot name="actions" :row="row">
              <el-button type="primary" link @click="emit('detail', row)">
                详情
              </el-button>
              <el-button type="primary" link @click="emit('edit', row)">
                编辑
              </el-button>
              <el-button type="danger" link @click="emit('delete', row)">
                删除
              </el-button>
            </slot>
          </div>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

import { ref } from 'vue'

const props = defineProps<{
  tableData: any[]
  loading: boolean
  columns: any[]
  height?: string | number
}>()

const emit = defineEmits(['detail', 'edit', 'delete'])

const formatAdapter = (formatter: any) => {
  return ({ row, column, cellValue }: any) => {
    return formatter(row, column, cellValue)
  }
}

const tableContainer = ref<HTMLElement | null>(null)

const { height } = useElementSize(tableContainer)
</script>
