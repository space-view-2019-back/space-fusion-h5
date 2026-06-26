<template>
  <div class="h-full" ref="tableContainer">
    <vxe-table
      ref="xTable"
      class="ding-robot-table"
      align="left"
      :height="tableHeight"
      :auto-resize="false"
      :data="tableData"
      :loading="loading"
      :row-config="{ isHover: true, keyField: 'id' }"
      :checkbox-config="{ trigger: 'row' }"
      @checkbox-change="handleSelectionChange"
      @checkbox-all="handleSelectionChange"
    >
      <vxe-column type="checkbox" width="55" fixed="left" />

      <vxe-column type="seq" width="64" title="序号" align="center" />

      <vxe-column field="name" title="机器人" min-width="160">
        <template #default="{ row }">
          <div class="robot-profile">
            <div class="robot-profile__icon">
              {{ getRobotInitial(row.name) }}
            </div>
            <div class="robot-profile__content">
              <div class="robot-profile__name" :title="row.name || '-'">
                {{ row.name || '-' }}
              </div>
              <Tag
                :type="row.enable ? 'success' : 'info'"
                size="small"
                effect="light"
                class="robot-profile__status"
              >
                {{ row.enable ? '已启用' : '已禁用' }}
              </Tag>
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column title="连接配置" min-width="560">
        <template #default="{ row }">
          <div class="credential-card">
            <div class="credential-row">
              <span class="credential-row__label">Webhook</span>
              <span class="credential-row__value" :title="row.webhook || '-'">
                {{ row.webhook || '-' }}
              </span>
              <Button
                link
                type="primary"
                class="credential-row__copy"
                @click.stop="copyText(row.webhook, 'Webhook')"
              >
                复制
              </Button>
            </div>
            <div class="credential-row">
              <span class="credential-row__label">Secret</span>
              <span class="credential-row__value" :title="row.signKey || '-'">
                {{ getSecretText(row.signKey) }}
              </span>
              <Button
                link
                type="primary"
                class="credential-row__copy"
                @click.stop="copyText(row.signKey, '签名密钥')"
              >
                复制
              </Button>
            </div>
          </div>
        </template>
      </vxe-column>

      <vxe-column
        field="configList"
        title="关联卫星 / 消息类型"
        min-width="660"
      >
        <template #default="{ row }">
          <div
            v-if="row.configList && row.configList.length > 0"
            class="config-list"
          >
            <div
              v-for="(config, index) in row.configList"
              :key="config.id || config.satelliteId || index"
              class="config-card"
            >
              <div class="config-card__satellite">
                {{ getSatelliteName(config.satelliteId) }}
              </div>
              <div class="config-card__messages">
                <Tag
                  v-for="msgType in getMsgTypeList(config.msgCfg)"
                  :key="msgType"
                  size="small"
                  effect="light"
                  class="config-card__tag"
                >
                  {{ getMsgTypeLabel(msgType) }}
                </Tag>
                <span
                  v-if="getMsgTypeList(config.msgCfg).length === 0"
                  class="config-card__empty"
                >
                  未配置消息类型
                </span>
              </div>
            </div>
          </div>
          <span v-else>-</span>
        </template>
      </vxe-column>

      <vxe-column
        title="操作"
        width="172"
        field="action"
        fixed="right"
        align="center"
      >
        <template #default="{ row }">
          <div class="action-group">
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
          </div>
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

const getRobotInitial = (name?: string) => {
  return name?.trim()?.slice(0, 1)?.toUpperCase() || '钉'
}

const getSecretText = (signKey?: string) => {
  if (!signKey) return '-'
  if (signKey.length <= 12) return signKey
  return `${signKey.slice(0, 6)}••••${signKey.slice(-4)}`
}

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

const copyText = async (text: string | undefined, label: string) => {
  if (!text) {
    ElMessage.warning(`${label}为空`)
    return
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    ElMessage.success(`${label}已复制`)
  } catch (error) {
    ElMessage.error(`${label}复制失败`)
  }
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
:deep(.ding-robot-table) {
  .vxe-table--header-wrapper {
    background: var(--fill-dark);
  }

  .vxe-header--column {
    height: 42px;
    color: var(--el-text-color-secondary);
    font-weight: 600;
    border-right: none !important;
  }

  .vxe-body--column {
    padding: 10px 0;
    border-right: none !important;
    vertical-align: middle;
  }

  .vxe-body--row {
    transition: background-color 0.2s ease;
  }

  .vxe-cell {
    line-height: 1.4;
  }
}

:deep(.vxe-table--body-wrapper) {
  scrollbar-width: thin !important;
}

.robot-profile {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;
}

.robot-profile__icon {
  display: flex;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(0, 194, 194, 0.22);
  border-radius: 12px;
  background:
    linear-gradient(135deg, rgba(0, 194, 194, 0.18), rgba(0, 194, 194, 0.04)),
    var(--fill-dark);
  color: var(--primary-color);
  font-size: 15px;
  font-weight: 700;
}

.robot-profile__content {
  min-width: 0;
}

.robot-profile__name {
  overflow: hidden;
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.robot-profile__status {
  margin-top: 6px;
  border-radius: 999px;
}

.credential-card {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.06);
}

.credential-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) 34px;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.credential-row__label {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.credential-row__value {
  overflow: hidden;
  color: var(--el-text-color-primary);
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.credential-row__copy {
  height: 20px;
  padding: 0 !important;
  font-size: 12px;
}

.config-list {
  display: grid;
  gap: 8px;
  padding: 2px 0;
}

.config-card {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 10px;
  align-items: flex-start;
  padding: 9px 10px;
  border: 1px solid rgba(0, 194, 194, 0.16);
  border-radius: 12px;
  background: rgba(0, 194, 194, 0.05);
}

.config-card__satellite {
  overflow: hidden;
  color: var(--el-text-color-primary);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.config-card__messages {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 6px;
}

.config-card__tag {
  max-width: 150px;
  border-color: rgba(0, 194, 194, 0.24);
  border-radius: 999px;
  background: rgba(0, 194, 194, 0.08);

  :deep(.el-tag__content) {
    overflow: hidden;
    color: var(--primary-color);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.config-card__empty {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.action-group {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
</style>
