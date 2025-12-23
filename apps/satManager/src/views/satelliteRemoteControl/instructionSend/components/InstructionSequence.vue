<template>
  <div>
    <!-- 选择快速序列 -->
    <div class="select-container">
      <span class="mr-2">
        <svg
          v-if="fixedAll"
          @click="handleFixedAll(false)"
          class="icon cursor-pointer"
          viewBox="0 0 1024 1024"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
        >
          <path
            d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
            fill="#2c2c2c"
          />
        </svg>
        <svg
          v-else
          @click="handleFixedAll(true)"
          class="icon cursor-pointer"
          viewBox="0 0 1024 1024"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
        >
          <path
            d="M771.798516 586.270988c-6.897306 8.296759-17.293245 12.894963-27.989067 12.894963h-0.299882l-175.931277-1.199532-55.178446 422.834831-0.399844 3.19875-0.399844-3.19875-55.178446-422.834831-175.931277 1.199532h-0.299882c-10.795783 0-21.191722-4.598204-27.989067-12.894963-6.897306-8.39672-8.796564-18.292854-8.596642-27.28934 0.399844-13.094885 5.697774-25.590004 14.394377-35.386177l61.87583-69.872706c15.393987-17.393206 24.790316-39.284654 26.589613-62.475596l20.292074-250.402187c0.599766-7.796954-2.199141-15.593909-7.796955-21.091761l-38.584927-38.584927c-19.692308-16.693479-21.891449-33.58688-17.79305-47.581414 5.897696-20.092152 24.690355-33.58688 45.582194-33.58688h0.199922l163.236236 0.499805h0.799688l163.236236-0.499805h0.199922c20.891839 0 39.684498 13.494729 45.582194 33.58688 4.098399 13.994533 1.899258 30.887934-17.79305 47.581414L664.940258 119.753221c-5.597813 5.597813-8.39672 13.294807-7.796955 21.091761L677.435377 391.247169c1.899258 23.190941 11.195627 45.08239 26.589613 62.475596l61.87583 69.872706c8.696603 9.796173 13.894572 22.291292 14.394377 35.386177 0.299883 8.996486-1.599375 18.89262-8.496681 27.28934z"
            fill="#bfbfbf"
          />
        </svg>
      </span>
      <p>快速指令序列</p>
      <Select
        v-model="currentSequenceId"
        filterable
        clearable
        size="small"
        placeholder="请选择快速序列"
        @change="onInsSequenceChange"
        @visible-change="cancelOtherPopup"
        @clear="onInsSequenceChange"
        style="flex: 1"
      >
        <SelectOption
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
              :title="`确定删除【${item.name}】？`"
              width="200px"
              @confirm="removeInsSequence(item.id)"
            >
              <template #reference>
                <span @click.stop="cancelOtherPopup(index)">
                  <el-icon size="12"><Close /></el-icon>
                </span>
              </template>
            </el-popconfirm>
          </div>
        </SelectOption>
      </Select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@common/store'
import { Close } from '@element-plus/icons-vue'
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

const fixedAll = ref(false)
const handleFixedAll = (isFixed: boolean) => {
  fixedAll.value = isFixed
  eventbus.$emit('setFixedAll', isFixed)
}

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
const onInsSequenceChange = (insSequenceId?: any) => {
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
const cancelOtherPopup = (index?: any) => {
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
  padding: 10px 0;
  height: 30px;

  p {
    font-size: var(--text-12);
    font-weight: bold;
    vertical-align: middle;
    margin-right: 16px;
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
