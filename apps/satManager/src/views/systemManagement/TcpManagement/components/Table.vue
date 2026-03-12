<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="xTable"
      border
      align="center"
      :height="tableHeight"
      :auto-resize="false"
      :data="tableData"
      :loading="loading"
      :row-config="{ isHover: true, keyField: 'id' }"
      :scroll-y="{ enabled: true, gt: 40 }"
      :checkbox-config="{ trigger: 'row' }"
      @checkbox-change="handleSelectionChange"
      @checkbox-all="handleSelectionChange"
    >
      <vxe-column type="checkbox" width="55" fixed="left" />

      <vxe-column type="seq" width="70" title="序号" />

      <vxe-column field="providerName" title="供应商" width="150" />

      <vxe-column field="host" title="主机" width="130" />

      <vxe-column field="port" title="端口" width="100" />

      <vxe-column field="type" title="使用类型" width="120">
        <template #default="{ row }">
          <Tag :type="getTypeTagType(row.type)" size="small">
            {{ getTypeLabel(row.type) }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="server" title="TCP类型" width="100">
        <template #default="{ row }">
          <Tag :type="row.server ? 'success' : 'primary'" size="small">
            {{ row.server ? '服务端' : '客户端' }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="dataType" title="协议类型" width="140">
        <template #default="{ row }">
          <Tag :type="getTypeTagType(row.dataType)" size="small">
            {{ getDataTypeLabel(row.dataType) }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column title="状态" width="100">
        <template #default="{ row }">
          <div
            class="flex cursor-pointer items-center justify-center"
            @click.stop
          >
            <Switch
              :model-value="row.enable"
              @change="emit('changeStatus', row)"
              v-auth="['启用/禁用TCP', route]"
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

      <vxe-column title="连接状态" width="100">
        <template #default="{ row }">
          <Tag :type="row.connect ? 'success' : 'danger'" size="small">
            {{ row.connect ? '已连接' : '未连接' }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="tcpConfigs" title="关联卫星" min-width="200">
        <template #default="{ row }">
          <div v-if="row.tcpConfigs && row.tcpConfigs.length > 0">
            <Tag
              v-for="(config, index) in row.tcpConfigs"
              :key="index"
              size="small"
              class="mr-1"
            >
              {{
                (config.satelliteName || '-') +
                ' (' +
                (config.satelliteCode || '-') +
                ')'
              }}
            </Tag>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="180" field="action" fixed="right">
        <template #default="{ row }">
          <Button
            link
            type="primary"
            @click.stop="emit('edit', row)"
            v-auth="['新增或编辑TCP', route]"
          >
            编辑
          </Button>
          <Button
            link
            type="success"
            @click.stop="emit('copy', row)"
            v-auth="['新增或编辑TCP', route]"
          >
            复制
          </Button>
          <Button
            link
            type="danger"
            @click.stop="handleDelete(row)"
            v-auth="['删除TCP', route]"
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
import { useElementSize } from '@vueuse/core'
import { debounce } from 'lodash-es'
import { VxeTableInstance } from 'vxe-pc-ui/types/components/table'

import { ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Switch, Tag } from '@monorepo/ui'

import type { ProviderTcpVo } from '@/api/generated/sat-information'

const route = useRoute()

const app = useAppStore()
defineProps<{
  tableData: ProviderTcpVo[]
  loading: boolean
}>()

const emit = defineEmits([
  'edit',
  'changeStatus',
  'selectionChange',
  'copy',
  'delete',
])

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const { height: tableHeight } = useElementSize(tableContainer)

// TCP 使用类型标签
const getTypeLabel = (type?: string) => {
  const typeMap: Record<string, string> = {
    '1': '遥测帧接收',
    '2': '指令发送',
    '3': '实时数传接收',
    '4': '实时数传接收',
    '9': '其他',
  }
  return typeMap[type || ''] || '-'
}

const getTypeTagType = (type?: string): any => {
  const typeMap: Record<string, string> = {
    '1': 'primary',
    '2': 'success',
    '3': 'warning',
    '4': 'info',
    '9': 'info',
  }
  return typeMap[type || ''] || 'info'
}

// 数据协议类型标签
const getDataTypeLabel = (dataType?: string) => {
  const typeMap: Record<string, string> = {
    '1': '直连',
    '2': '直连(加密)',
    '3': '运营商协议',
    '4': '运营商协议(加密)',
    '5': '其他',
  }
  return typeMap[dataType || ''] || '-'
}

const handleSelectionChange = () => {
  const records = xTable.value?.getCheckboxRecords()
  emit('selectionChange', records || [])
}

const handleDelete = (row: ProviderTcpVo) => {
  emit('delete', row)
}

defineExpose({
  getSelection: () => {
    return xTable.value?.getCheckboxRecords()
  },
})

watch(
  [() => app.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss"></style>
