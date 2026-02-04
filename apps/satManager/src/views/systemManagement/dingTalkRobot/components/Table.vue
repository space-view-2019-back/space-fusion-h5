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

      <vxe-column
        field="configList"
        title="关联卫星 / 消息类型"
        min-width="320"
      >
        <template #default="{ row }">
          <div v-if="row.configList && row.configList.length > 0">
            <table class="inner-config-table">
              <tbody>
                <tr v-for="(config, index) in row.configList" :key="index">
                  <td class="inner-config-sat">
                    <Tag size="small" class="mr-1 mb-1">
                      {{ getSatelliteName(config.satelliteId) }}
                    </Tag>
                  </td>
                  <td class="inner-config-msg">
                    <Tag
                      v-for="(msgType, msgIndex) in getMsgTypeList(
                        config.msgCfg
                      )"
                      :key="msgIndex"
                      size="small"
                      class="mr-1 mb-1"
                    >
                      {{ getMsgTypeLabel(msgType) }}
                    </Tag>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column title="操作" width="180" field="action" fixed="right">
        <template #default="{ row }">
          <Button
            link
            type="warning"
            :loading="row.loading"
            @click.stop="testDingRobot(row)"
            v-auth="['测试钉钉机器人', route]"
          >
            测试
          </Button>
          <Button
            link
            type="primary"
            @click.stop="emit('edit', row)"
            v-auth="['新增或编辑钉钉机器人', route]"
          >
            编辑
          </Button>
          <Button
            link
            type="danger"
            @click.stop="handleDelete(row)"
            v-auth="['删除钉钉机器人', route]"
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

import { ElMessage } from 'element-plus'

import { Button, Tag } from '@monorepo/ui'

import type { DingBootVo } from '@/api/generated/sat-information'
import { dingRobotApi } from '@/utils/generatedRequest'

const route = useRoute()

const props = defineProps<{
  tableData: DingBootVo[]
  loading: boolean
  msgTypeList: any[]
}>()

const emit = defineEmits(['edit', 'selectionChange', 'delete'])

const xTable = ref<VxeTableInstance>()
const tableContainer = ref<HTMLElement>()
const appStore = useAppStore()

const { height: tableHeight } = useElementSize(tableContainer)

// 获取卫星名称
const getSatelliteName = (satelliteId?: string) => {
  if (!satelliteId) return '-'
  return appStore.satelliteIdNameMap[satelliteId]?.cnName || '-'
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

const testDingRobot = async (row: any) => {
  row.loading = true
  try {
    const response = await dingRobotApi.dingRobotControllerTest(row.id!)
    if (response.data.status) {
      ElMessage.success('测试成功')
    }
  } finally {
    row.loading = false
  }
}

defineExpose({
  getSelection: () => {
    return xTable.value?.getCheckboxRecords()
  },
})

watch(
  [() => appStore.containerSize.width],
  debounce(() => {
    xTable.value?.recalculate(true)
  }, 100)
)
</script>

<style scoped lang="scss">
:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
  .inner-config-table {
    width: 100%;
    border-collapse: collapse;
  }

  .inner-config-table td {
    padding: 2px 4px;
    vertical-align: top;
    border-bottom: 1px solid var(--border-dark); // 行与行之间的横向内边框
  }

  .inner-config-sat {
    width: 180px;
    text-align: left;
    white-space: nowrap;
    border-right: 1px solid var(--border-dark);
  }

  .inner-config-msg {
    width: calc(100% - 180px);
    text-align: left;
  }
}
</style>
