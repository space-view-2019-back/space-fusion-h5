<template>
  <Dialog
    v-model:visible="isVisible"
    title="任务指令添加"
    width="60%"
    :before-close="handleClose"
  >
    <Form label-width="80px">
      <FormItem label="圈次选择">
        <Button type="text" @click="openPlanSelectPage">
          {{ selectedPlan ? selectedPlan.code : '圈次选择' }}
        </Button>
      </FormItem>
      <FormItem label="指令内容">
        <div class="w-full">
          <vxe-table
            :data="planInstructions"
            stripe
            border
            align="center"
            show-overflow
            empty-text="暂无数据..."
            size="small"
          >
            <vxe-column type="seq" title="序号" width="50" />
            <vxe-column
              field="instructionTypeDesc"
              title="指令类型"
              width="85"
            />
            <vxe-column field="description" title="指令描述" min-width="100" />
            <vxe-column field="content" title="指令内容" min-width="180" />
          </vxe-table>
        </div>
      </FormItem>
    </Form>

    <template #footer>
      <div class="flex w-full items-center justify-end">
        <Button @click="closeDialog" size="small">取消</Button>
        <Button type="primary" @click="onSaveConfirmed" size="small">
          确认添加
        </Button>
      </div>
    </template>

    <!-- 圈次选择对话框组件 -->
    <PlanSelectDialog
      v-model="isPlanSelectVisible"
      :satellite-id="state.satellite?.id || ''"
      @plan-selected="handlePlanSelected"
    />
  </Dialog>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'
import PlanSelectDialog from '@satManager/components/PlanSelectDialog.vue'

import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Form, FormItem } from '@monorepo/ui'

import { telemetryPlanApi } from '@/utils/generatedRequest'

import { useInstructionGenerator } from '../hooks/useInstructionGenerator'

// 状态管理
const { state } = useInstructionGenerator()

// 对话框状态
const isVisible = ref(false)
const isPlanSelectVisible = ref(false)
const selectedPlan = ref<any>(null)
const planInstructions = ref<any[]>([])

// 打开对话框
const openDialog = (instructions: any[]) => {
  isVisible.value = true
  selectedPlan.value = null
  planInstructions.value = instructions
}

// 关闭对话框
const closeDialog = () => {
  isVisible.value = false
  planInstructions.value = []
}

// 处理对话框关闭
const handleClose = () => {
  closeDialog()
}

// 打开圈次选择页面
const openPlanSelectPage = () => {
  isPlanSelectVisible.value = true
}

// 处理圈次选择
const handlePlanSelected = (plan: any) => {
  selectedPlan.value = plan
}

// 确认添加
const onSaveConfirmed = async () => {
  if (!selectedPlan.value) {
    ElMessage.warning('请先选择测控圈次！')
    return
  }

  if (!planInstructions.value.length) {
    ElMessage.warning('指令内容不能为空！')
    return
  }

  try {
    // 设置圈次id
    const instructions = planInstructions.value.map((item) => ({
      ...item,
      telemetryPlanId: selectedPlan.value.id,
    }))

    const { data } =
      await telemetryPlanApi.telemetryPlanControllerBatchSavePlanIns({
        telemetryPlanId: selectedPlan.value.id,
        instructionList: instructions,
        satelliteId: selectedPlan.value.satelliteId,
      })
    if (data.status) {
      ElMessage.success('圈次指令添加成功！！')
      // 更新状态
      state.isCheck = false
      state.isReject = false
    }

    closeDialog()
  } catch (error) {
    console.error('保存指令失败', error)
    ElMessage.error('保存指令失败')
  }
}

// 暴露方法给父组件
defineExpose({
  openDialog,
})
</script>

<style scoped lang="scss"></style>
