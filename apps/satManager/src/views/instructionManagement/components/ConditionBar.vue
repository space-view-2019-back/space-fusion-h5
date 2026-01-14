<template>
  <div class="instruction-management__main-container">
    <div class="instruction-management__condition-container">
      <Form :inline="true">
        <el-form-item label="跨组查询:">
          <Checkbox
            v-model="condition.isCrossGroup"
            @change="changeCrossGroupStatus"
          />
        </el-form-item>
        <!-- 指令类型选择 -->
        <el-form-item label="指令类型:">
          <SelectV2
            v-model="condition.type as any"
            size="small"
            placeholder="请选择指令类型"
            clearable
            @change="changeType"
            class="!w-[160px]"
            :options="[
              { label: '直接指令', value: 1 },
              { label: '间接指令', value: 2 },
              { label: '程控指令块', value: 3 },
              { label: '程控数据块', value: 4 },
            ]"
          />
        </el-form-item>
        <!-- 指令搜索 -->
        <el-form-item label="指令搜索:">
          <Input
            v-model="condition.insData"
            size="small"
            type="text"
            placeholder="请输入指令代号/文件代号/指令名称/指令数据"
            class="time-duration-input"
            clearable
            @input="filterByKeyWords"
          >
            <template #suffix>
              <el-icon><Search /></el-icon>
            </template>
          </Input>
        </el-form-item>
      </Form>
      <div class="right-btns">
        <Button
          size="small"
          plain
          :icon="Plus"
          :loading="addInsLoading"
          v-auth="['新增或编辑指令', route, satelliteId]"
          @click="handleInstruction('addInstruction')"
        >
          添加指令
        </Button>
        <el-badge
          :value="checkOrApproveCount"
          :hidden="checkOrApproveCount === 0"
          :max="99"
        >
          <Button
            size="small"
            plain
            :loading="loading"
            @click="handleInstruction('checkOrApproveInstruction')"
          >
            <el-icon><UserFilled /></el-icon>
            校对审批
          </Button>
        </el-badge>
        <el-popconfirm
          title="确认删除？"
          @confirm="handleInstruction('batchDeleteInstruction')"
        >
          <template #reference>
            <Button
              v-auth="['删除指令', route, satelliteId]"
              size="small"
              plain
              class="confirm-button"
              :icon="Delete"
              :loading="delInsLoading"
            >
              批量删除
            </Button>
          </template>
        </el-popconfirm>
        <Button
          size="small"
          plain
          v-auth="['导出指令', route, satelliteId]"
          :icon="Download"
          @click="handleInstruction('exportInstruction')"
          class="!m-0"
        >
          导出指令
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Delete,
  Download,
  Plus,
  Search,
  UserFilled,
} from '@element-plus/icons-vue'

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import { Button, Checkbox, Form, Input, SelectV2 } from '@monorepo/ui'

import { GetOperateUserOperateTypeEnum } from '@/api/generated/sat-basic'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { instructionApi, instructionGroupApi } from '@/utils/generatedRequest'

import type { SearchCondition } from '../types'

const appStore = useAppStore()
const route = useRoute()
const satelliteId = computed(() => appStore.satellite?.id)

const condition = reactive<SearchCondition>({
  isCrossGroup: false, // 是否跨组
  type: null,
  insData: '',
})

const loading = ref(false)
const timer = ref<number | null>(null)
const isDestroy = ref(false) // 当前组件是否被销毁
const checkOrApproveCount = ref(0)
const addInsLoading = ref(false)
const delInsLoading = ref(false)

/**
 * 修改跨组状态
 */
const changeCrossGroupStatus = () => {
  eventbus.$emit('updateInsTable', null, {
    ...condition,
  })
}

/**
 * 切换指令类型
 */
const changeType = () => {
  updateInsTable()
}

/**
 * 文字前端过滤
 */
const filterByKeyWords = () => {
  if (timer.value) clearTimeout(timer.value)
  timer.value = setTimeout(() => {
    updateInsTable()
  }, 200)
}

// 前端或后端更新数据
const updateInsTable = () => {
  const { isCrossGroup } = condition
  if (isCrossGroup) {
    // 后端更新
    eventbus.$emit('updateInsTable', null, {
      ...condition,
    })
  } else {
    // 前端更新
    eventbus.$emit('filterInsTable', {
      ...condition,
    })
  }
}

/**
 * 处理指令
 */
const handleInstruction = async (
  type:
    | 'addInstruction'
    | 'checkOrApproveInstruction'
    | 'exportInstruction'
    | 'batchDeleteInstruction'
) => {
  if (type === 'addInstruction') {
    addInsLoading.value = true
    const users = await getApplyInfoMap()
    addInsLoading.value = false
    eventbus.$emit('addInstruction', users || {})
  } else if (type === 'exportInstruction') {
    eventbus.$emit('exportInstruction')
  } else if (type === 'checkOrApproveInstruction') {
    loading.value = true
    try {
      const promise1 = await instructionApi.instructionControllerGetManageList({
        current: '1',
        size: '10',
      })
      // const promise2 =
      //   await instructionGroupApi.instructionGroupControllerGetMapping()
      if (promise1.data.status) {
        // @ts-ignore
        checkOrApproveCount.value = promise1.data.info?.total || 0
        eventbus.$emit('checkOrApproveInstruction', promise1.data.info)
      }
    } catch (error) {
      console.error('获取校对审批列表失败:', error)
    }
    loading.value = false
  } else if (type === 'batchDeleteInstruction') {
    eventbus.$emit('batchDeleteInstruction')
  }
}

/**
 * 获取主任设计师
 */
const getApplyInfoMap = async () => {
  if (!satelliteId.value) return {}
  try {
    const response = await instructionApi.instructionControllerGetOperateUser({
      satelliteId: satelliteId.value!,
      operateType: GetOperateUserOperateTypeEnum.ADD, // 添加
    })
    if (response.data.status && response.data.info) {
      return response.data.info
    }
  } catch (error) {
    console.error('获取操作用户失败:', error)
  }
  return {}
}

/**
 * 获取校对和审批消息数
 */
const getCheckOrApproveCount = async () => {
  try {
    const response = await instructionApi.instructionControllerGetManageCount(
      {}
    )
    if (response.data.status && response.data.info !== undefined) {
      checkOrApproveCount.value = Number(response.data.info)
    }
  } catch (error) {
    console.error('获取校对审批消息数失败:', error)
  }
}

/**
 * 自动监听校对和审批消息，每隔5秒刷新一次
 */
const startAutoCheckOrApproveMessage = async () => {
  while (!isDestroy.value) {
    await getCheckOrApproveCount()
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
}

/**
 * 设置 loading 状态
 */
const setLoading = (field: string, value: boolean) => {
  if (field === 'addInsLoading') {
    addInsLoading.value = value
  } else if (field === 'delInsLoading') {
    delInsLoading.value = value
  }
}

onMounted(() => {
  eventbus.$on('updateCheckOrApproveCount', getCheckOrApproveCount)
  eventbus.$on('setLoading', setLoading)
  startAutoCheckOrApproveMessage()
})

onUnmounted(() => {
  eventbus.$off('updateCheckOrApproveCount')
  eventbus.$off('setLoading')
  isDestroy.value = true
  if (timer.value) clearTimeout(timer.value)
})
</script>

<style scoped lang="scss">
.instruction-management__main-container {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-dark);
  background-color: var(--fill-dark);
  height: 55px;
  padding: 0 16px;

  .instruction-management__condition-container {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;

    .right-btns {
      padding-right: 10px;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .el-form-item {
      margin-bottom: 0 !important;
    }

    .time-duration-input {
      width: 280px !important;
    }
  }
}
</style>
