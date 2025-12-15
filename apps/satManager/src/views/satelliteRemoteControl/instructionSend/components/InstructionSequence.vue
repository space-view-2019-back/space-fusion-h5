<template>
  <div>
    <!-- 选择快速序列 -->
    <div class="select-container">
      <p>快速指令序列</p>
      <el-select
        v-model="currentSequenceId"
        filterable
        clearable
        size="small"
        placeholder="请选择快速序列"
        @change="onInsSequenceChange"
        @visible-change="cancelOtherPopup"
        @clear="onInsSequenceChange"
      >
        <el-option
          v-for="(item, index) in sequenceOptions"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        >
          <div class="sequence-option">
            <span class="detail">
              {{ item.name }}
              <span class="description">
                {{ item.description }}
              </span>
            </span>
            <el-popconfirm
              title="确定删除此用户序列？"
              @confirm="removeInsSequence(item.id)"
            >
              <template #reference>
                <i
                  class="el-icon-delete"
                  @click.stop="cancelOtherPopup(index)"
                />
              </template>
            </el-popconfirm>
          </div>
        </el-option>
      </el-select>
    </div>

  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Select, SelectOption } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'
import { userSequenceApi } from '@/utils/generatedRequest'

import enums from '../enums/enums'

const appStore = useAppStore()

const satellite = computed(() => appStore.satellite)

const currentSequenceId = ref<number | null>(null)
const sequenceOptions = ref<any[]>([])

/**
 * 查询快速序列
 */
const queryInsSequence = async () => {
  if (!satellite.value?.id) {
    sequenceOptions.value = []
    return
  }
  try {
    const response = await userSequenceApi.userSequenceControllerList({
      satelliteId: String(satellite.value.id),
    })
    if (response.data?.status && response.data?.info) {
      sequenceOptions.value = response.data.info
    } else {
      sequenceOptions.value = []
    }
  } catch (error) {
    console.error('查询快速序列失败:', error)
    sequenceOptions.value = []
  }
}

/**
 * 用户选择指令序列时触发
 */
const onInsSequenceChange = (insSequenceId: number | null) => {
  // 判断是否是清除已选序列
  if (!insSequenceId) {
    eventbus.$emit('setSelectedInstruction', [])
    return
  }
  // 用户选择了序列
  const insSequence = sequenceOptions.value.find((e) => e.id === insSequenceId)
  if (!insSequence) {
    return
  }

  // 防止篡改原数据
  const instructions: any[] = []
  insSequence.userSequenceInstructions?.forEach((ins: any) => {
    const instruction = cloneDeep(ins)
    instruction.id = ins.instructionId
    instruction.uuid = `${Date.now()}-${Math.random()}`
    instruction.instructionSendType = enums.instructionSendType.AUTO_SEND.value
    instructions.push(instruction)
  })
  eventbus.$emit('setSelectedInstruction', instructions)
}


/**
 * 删除用户序列
 */
const removeInsSequence = async (sequenceId: number) => {
  if (!satellite.value?.id) {
    ElMessage.error('未选择卫星!')
    return
  }
  try {
    const response = await userSequenceApi.userSequenceControllerRemove({
      id: String(sequenceId),
      satelliteId: String(satellite.value.id),
    })
    if (response.data?.status) {
      await queryInsSequence()
      ElMessage.success('用户序列删除成功！')
    } else {
      ElMessage.error(
        `用户序列删除失败！原因：${response.data?.msg || '未知错误'}`
      )
    }
  } catch (error) {
    console.error('删除用户序列失败:', error)
    ElMessage.error('用户序列删除失败！')
  }
}


/**
 * 取消其他弹框
 */
const cancelOtherPopup = (index?: number) => {
  // 在新系统中，el-popconfirm 会自动处理，这里可以留空或实现其他逻辑
}

onMounted(() => {
  eventbus.$on('batchSaveInsSequence', () => {
    // 更新快速序列
    queryInsSequence()
  })
})

onBeforeUnmount(() => {
  eventbus.$off('batchSaveInsSequence')
})

watch(
  () => satellite.value,
  (newSat) => {
    const satId = newSat?.id
    if (!satId) {
      return
    }
    // 更新快速序列
    queryInsSequence()
  },
  { immediate: true }
)
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/* 快速序列 */
.select-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  height: 30px;

  p {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    vertical-align: middle;
    margin-left: 3%;
  }

  :deep(.el-select) {
    width: 80%;

    input {
      height: 26px;
      line-height: 26px;
    }
  }
}

.sequence-option {
  display: flex;
  justify-content: space-between;
  align-items: center;

  > .detail {
    width: 95%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    & > .description {
      margin-left: 2px;
      width: 10%;
      overflow: hidden;
      color: grey;
      font-size: 11px;
    }
  }

  i {
    font-size: 15px;
    color: #409eff;
    cursor: pointer;

    &:hover {
      color: #f56c6c;
    }
  }
}
</style>
