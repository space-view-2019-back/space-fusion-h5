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

      <vxe-column field="name" title="机器人名称" width="150" />

      <vxe-column
        field="webhook"
        title="Webhook地址"
        min-width="200"
        show-overflow
      />

      <vxe-column
        field="signKey"
        title="签名密钥"
        min-width="150"
        show-overflow
      />

      <vxe-column title="状态" width="100">
        <template #default="{ row }">
          <Tag :type="row.enable ? 'success' : 'danger'" size="small">
            {{ row.enable ? '启用' : '禁用' }}
          </Tag>
        </template>
      </vxe-column>

      <vxe-column field="configList" title="关联卫星" min-width="200">
        <template #default="{ row }">
          <div v-if="row.configList && row.configList.length > 0">
            <Tag
              v-for="(config, index) in row.configList"
              :key="index"
              size="small"
              class="mr-1"
            >
              {{ getSatelliteName(config.satelliteId) }}
            </Tag>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column field="configList" title="消息类型" min-width="220">
        <template #default="{ row }">
          <div v-if="row.configList && row.configList.length > 0">
            <div
              v-for="(config, index) in row.configList"
              :key="index"
              class="mb-1"
            >
              <Tag
                v-for="(msgType, msgIndex) in getMsgTypeList(config.msgCfg)"
                :key="msgIndex"
                size="small"
                class="mr-1"
              >
                {{ getMsgTypeLabel(msgType) }}
              </Tag>
            </div>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="120" field="action" fixed="right">
        <template #default="{ row }">
          <Button link type="primary" @click.stop="emit('edit', row)">
            编辑
          </Button>
          <Button link type="danger" @click.stop="handleDelete(row)">
            删除
          </Button>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { VxeTableInstance } from 'vxe-pc-ui/types/components/table'

import { defineExpose, ref } from 'vue'

import { Button, Tag } from '@monorepo/ui'

import type { DingBootVo } from '@/api/generated/sat-information'

const props = defineProps<{
  tableData: DingBootVo[]
  loading: boolean
  satelliteList: any[]
  msgTypeList: any[]
}>()

const emit = defineEmits(['edit', 'selectionChange', 'delete'])

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()

const { height: tableHeight } = useElementSize(tableContainer)

// 获取卫星名称
const getSatelliteName = (satelliteId?: string) => {
  if (!satelliteId) return '-'
  const satellite = props.satelliteList.find((s) => s.id === satelliteId)
  return satellite ? satellite.cnName || satellite.enName || satellite.id : '-'
}

const getMsgTypeList = (msgCfg?: string) => {
  try {
    return JSON.parse(msgCfg || '[]')
  } catch (error) {
    return []
  }
}

// 获取消息类型标签
const getMsgTypeLabel = (msgType?: string) => {
  if (!msgType) return '-'
  const msgTypeItem = props.msgTypeList.find((item) => item.value == msgType)
  return msgTypeItem ? msgTypeItem.label : msgType
}

const handleSelectionChange = () => {
  const records = xTable.value?.getCheckboxRecords()
  emit('selectionChange', records || [])
}

const handleDelete = (row: DingBootVo) => {
  emit('delete', row)
}

defineExpose({
  getSelection: () => {
    return xTable.value?.getCheckboxRecords()
  },
})
</script>

<style scoped lang="scss">
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}
</style>
