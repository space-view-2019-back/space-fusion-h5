<template>
  <Dialog
    v-model:visible="visible"
    :title="`值班日志-${plan?.code}`"
    width="70%"
    top="5vh"
    :before-close="handleClose"
    class="log-detail-dialog"
  >
    <div class="dialog-content">
      <el-form label-position="right" label-width="120px" class="log-form">
        <el-form-item label="分系统异常" v-if="type === 'telemetryPlan'">
          <div class="error-log-container border">
            <div
              class="error-log-item"
              v-for="key in Object.keys(systemLogTemp)"
              :key="key"
            >
              <Select
                class="system-type-select"
                filterable
                allow-create
                v-model="systemLogTemp[key].type"
                placeholder="请选择异常分系统"
              >
                <SelectOption
                  v-for="item in systemTypeOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </Select>

              <Input
                v-model="systemLogTemp[key].description"
                class="error-log-input"
                placeholder="请输入对应分系统异常描述"
                clearable
                resize="horizontal"
                autosize
                type="textarea"
              />

              <div class="operate-buttons">
                <Button
                  type="primary"
                  link
                  size="small"
                  class="add-button"
                  @click="addErrorLog"
                >
                  添加
                </Button>
                <Button
                  type="danger"
                  link
                  size="small"
                  class="remove-button"
                  @click="removeErrorLog(key)"
                >
                  删除
                </Button>
              </div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="值班日志">
          <Input
            class="duty-log-textarea"
            type="textarea"
            :rows="10"
            placeholder="请输入值班日志"
            v-model="dutyLog"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <Button size="small" @click="handleClose">取消</Button>
      <Button type="primary" size="small" @click="handleConfirm">确定</Button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
// import {} from '@staMa'
import {
  dataTransmissionTaskApi,
  telemetryPlanApi,
} from '@satManager/utils/generatedRequest'

import { ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Input, Select, SelectOption } from '@monorepo/ui'

import { getUUID } from '@/utils/globalFunction'

const props = defineProps<{
  type: 'telemetryPlan' | 'dataTransmissionTask'
}>()

interface SystemLogItem {
  type: string | null
  description: string | null
}

interface SystemLogTemp {
  [key: string]: SystemLogItem
}

const visible = ref(false)
const dutyLog = ref<string>('')
const systemLogTemp = ref<SystemLogTemp>({})

const emit = defineEmits(['success'])

const systemTypeOptions = [
  '星载机',
  '测控',
  '数传',
  'GNSS',
  '控制',
  '载荷',
  '电源',
  '地面站',
  '运管',
  '其它',
]

/**
 * 初始化系统日志临时对象
 */
const initSystemLogTemp = () => {
  systemLogTemp.value = {
    [getUUID()]: {
      type: null,
      description: null,
    },
  }
}

/**
 * 添加错误日志
 */
const addErrorLog = () => {
  systemLogTemp.value[getUUID()] = {
    type: null,
    description: null,
  }
}

/**
 * 删除错误日志
 */
const removeErrorLog = (key: string) => {
  // 如果当前数据是最后一个
  if (Object.keys(systemLogTemp.value).length === 1) {
    // 清空数据并直接返回
    initSystemLogTemp()
    return
  }

  delete systemLogTemp.value[key]
}

/**
 * 解析错误日志
 */
const parseErrorLog = (
  errorLog: string
): Record<string, { type: string; description: string }> => {
  try {
    return JSON.parse(errorLog)
  } catch (e) {
    return {}
  }
}

/**
 * 显示对话框
 */
const plan = ref<any>(null)
const showDialog = (planData?: any) => {
  visible.value = true

  console.log(planData, 'planData')
  plan.value = planData

  initSystemLogTemp()
  dutyLog.value = planData?.dutyLog || ''

  if (planData?.errorLog) {
    systemLogTemp.value = parseErrorLog(planData.errorLog)
  }
}

/**
 * 关闭对话框
 */
const handleClose = () => {
  visible.value = false
  dutyLog.value = ''
  initSystemLogTemp()
}

/**
 * 确认提交
 */
const handleConfirm = async () => {
  // 剔除无数据日志
  const filteredSystemLog: SystemLogTemp = {}
  Object.keys(systemLogTemp.value).forEach((key) => {
    const item = systemLogTemp.value[key]
    if (item.type && item.description) {
      filteredSystemLog[key] = item
    }
  })

  // 无正确数据则置空避免入库
  const errorLog =
    Object.keys(filteredSystemLog).length > 0
      ? JSON.stringify(filteredSystemLog)
      : ''

  // 触发事件，将数据传递给父组件
  // 这里可以根据实际需求调整
  console.log('值班日志数据:', {
    dutyLog: dutyLog.value,
    errorLog,
  })

  if (!plan.value) {
    ElMessage.error('请选择要更新的圈次')
    return
  }

  let res

  if (props.type === 'telemetryPlan') {
    res = await telemetryPlanApi.telemetryPlanControllerUpdateDutyLog({
      id: plan.value.id,
      dutyLog: dutyLog.value,
      satelliteId: plan.value.satelliteId,
      errorLog,
    })
  } else if (props.type === 'dataTransmissionTask') {
    res =
      await dataTransmissionTaskApi.dataTransmissionTaskControllerUpdateDutyLog(
        {
          id: plan.value.id,
          dutyLog: dutyLog.value,
          satelliteId: plan.value.satelliteId,
          errorLog,
        }
      )
  }

  if (res?.data?.status) {
    ElMessage.success('更新成功')
    emit('success')
  }

  handleClose()
}

// 监听 visible 变化，重置数据
watch(visible, (newVal) => {
  if (!newVal) {
    dutyLog.value = ''
    initSystemLogTemp()
  }
})

defineExpose({
  showDialog,
})
</script>

<style scoped lang="scss">
.log-detail-dialog {
  :deep(.el-dialog__body) {
    padding: 24px;
    max-height: 75vh;
    overflow-y: auto;
    background: var(--bg-page);
  }

  .dialog-content {
    padding: 0;
    height: 70vh;
    overflow-y: auto;
  }

  .log-form {
    :deep(.el-form-item) {
      margin-bottom: 24px;

      .el-form-item__label {
        font-weight: 500;
        color: var(--text-primary);
        font-size: 14px;
      }
    }
  }

  /* 分系统异常填写 */
  .error-log-container {
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 5px;
    padding: 5px;
    background: var(--fill-light);
    border-radius: 8px;
    border: 1px solid var(--border-lighter);

    .error-log-item {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 8px;
      padding: 8px 10px;
      background: var(--fill-base);
      border-radius: 6px;
      border: 1px solid var(--border-lighter);
      transition: all 0.3s ease;

      &:hover {
        border-color: var(--el-color-primary);
        box-shadow: 0 2px 8px rgba(12, 140, 233, 0.1);
      }

      /* 分系统选择 */
      .system-type-select {
        flex-shrink: 0;
        width: 160px;

        :deep(.el-input__wrapper) {
          border-radius: 4px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
          border: 1px solid var(--form-border);
          padding: 4px 8px;
          min-height: 32px;

          &:hover {
            border-color: var(--el-color-primary);
            box-shadow: 0 2px 6px rgba(12, 140, 233, 0.12);
          }

          &.is-focus {
            border-color: var(--el-color-primary);
            box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
          }
        }

        :deep(.el-input__inner) {
          font-size: 13px;
        }
      }

      /* 分系统日志输入 */
      .error-log-input {
        flex: 1;
        min-width: 0;

        :deep(.el-input__wrapper) {
          border-radius: 4px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
          border: 1px solid var(--form-border);
          padding: 4px 8px;
          min-height: 32px;

          &:hover {
            border-color: var(--el-color-primary);
            box-shadow: 0 2px 6px rgba(12, 140, 233, 0.12);
          }

          &.is-focus {
            border-color: var(--el-color-primary);
            box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
          }
        }

        :deep(.el-input__inner) {
          font-size: 13px;
        }
      }

      /* 操作按钮 */
      .operate-buttons {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
        margin-left: 8px;

        .add-button,
        .remove-button {
          padding: 0;
          min-width: auto;
          height: auto;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s ease;
          border-radius: 0;
          text-decoration: none;

          &:hover {
            opacity: 0.8;
            text-decoration: underline;
          }

          &:active {
            opacity: 0.6;
          }
        }

        .add-button {
          color: var(--el-color-primary);
        }

        .remove-button {
          color: var(--el-color-danger);
        }
      }
    }
  }

  /* 值班日志textarea */
  .duty-log-textarea {
    width: 100%;

    :deep(.el-textarea__inner) {
      border-radius: 6px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      border: 1px solid var(--form-border);
      font-size: 14px;
      line-height: 1.6;
      padding: 12px;

      &:focus {
        border-color: var(--el-color-primary);
        box-shadow: 0 0 0 2px rgba(12, 140, 233, 0.1);
      }

      &::placeholder {
        color: var(--text-placeholder);
      }
    }
  }
}

/* 滚动条样式 */
.log-detail-dialog :deep(.el-dialog__body) {
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: var(--fill-light);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-dark);
    border-radius: 4px;

    &:hover {
      background: var(--text-placeholder);
    }
  }
}
</style>
