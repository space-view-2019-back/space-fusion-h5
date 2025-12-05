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
      <FormItem>
        <Button type="primary" @click="onSaveConfirmed">确认添加</Button>
        <Button @click="closeDialog">取消</Button>
      </FormItem>
    </Form>

    <!-- Plan Select Dialog -->
    <Dialog
      v-model:visible="isPlanSelectVisible"
      title="选择圈次"
      width="70%"
      append-to-body
    >
      <vxe-table
        :data="planList"
        :checkbox-config="{ highlight: true }"
        align="center"
        :row-config="{ isHover: true }"
        :height="500"
        :scroll-y="{ enabled: true, gt: 0 }"
        show-overflow
      >
        <vxe-column type="seq" title="序号" width="50" />
        <vxe-column title="圈次类型" width="90">
          <template #default="{ row }">
            <Tag v-if="row.mergeDetail" type="warning" effect="light">
              合并圈次
            </Tag>
            <Tag v-else-if="row.uploadFlag" type="warning" effect="light">
              数据上注
            </Tag>
            <Tag v-else type="primary" effect="light">普通圈次</Tag>
          </template>
        </vxe-column>
        <vxe-column field="code" title="代号" min-width="100" />
        <vxe-column title="所属卫星" width="80">
          <template #default="{ row }">
            {{ row.satellite?.cnName || '-' }}
          </template>
        </vxe-column>
        <vxe-column title="遥测接收地面站" min-width="80">
          <template #default="{ row }">
            {{ row.receiveStation?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column title="指令发送地面站" min-width="80">
          <template #default="{ row }">
            {{ row.sendStation?.name || '-' }}
          </template>
        </vxe-column>
        <vxe-column
          field="scheduledStartTime"
          title="计划开始时间"
          min-width="105"
        />
        <vxe-column
          field="scheduledEndTime"
          title="计划结束时间"
          min-width="105"
        />
        <vxe-column title="值班人员" width="80">
          <template #default="{ row }">
            <Tooltip
              v-if="row.caretakerUser"
              :content="'手机号:' + (row.caretakerUser.mobile || ' - ')"
              placement="bottom"
            >
              <Tag effect="light">{{ row.caretakerUser.nickname }}</Tag>
            </Tooltip>
            <span v-else style="color: gray">暂未设定</span>
          </template>
        </vxe-column>

        <vxe-column title="选择" width="100">
          <template #default="{ row }">
            <Button
              type="primary"
              @click="handlePlanSelection(row)"
              size="small"
            >
              选择
            </Button>
          </template>
        </vxe-column>
      </vxe-table>

      <div class="mt-[10px] flex justify-center">
        <Pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :total="page.total"
          :page-sizes="[10, 20, 50, 100]"
          background
          size="small"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <Button @click="isPlanSelectVisible = false" size="small">
            取消
          </Button>
          <Button type="primary" @click="confirmPlanSelection" size="small">
            确定
          </Button>
        </span>
      </template>
    </Dialog>
  </Dialog>
</template>

<script setup lang="ts">
import { useUserStore } from '@common/store'
import dayjs from 'dayjs'

import { reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import {
  Button,
  Dialog,
  Form,
  FormItem,
  Pagination,
  Tag,
  Tooltip,
} from '@monorepo/ui'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic/models/query-telemetry-plan-vo'
import { taskPlanApi, telemetryPlanApi } from '@/utils/generatedRequest'

import { useInstructionGenerator } from '../hooks/useInstructionGenerator'

// 状态管理
const { state } = useInstructionGenerator()

// 对话框状态
const isVisible = ref(false)
const isPlanSelectVisible = ref(false)
const selectedPlan = ref<any>(null)
const planInstructions = ref<any[]>([])

// 圈次选择状态
const planList = ref<any[]>([])
const tempSelectedPlan = ref<any>(null)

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

const page = reactive({
  size: 10,
  current: 1,
  total: 0,
})
// 打开圈次选择页面
const openPlanSelectPage = async () => {
  try {
    const { data } = await taskPlanApi.taskPlanControllerListPage({
      satelliteId: state.satellite?.id || '',
      missionType: QueryTelemetryPlanVOMissionTypeEnum.TELEMETRY_PLAN,
      startTime: dayjs().add(-10, 'day').format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs().add(15, 'day').format('YYYY-MM-DD HH:mm:ss'),
      page: {
        size: page.size.toString(),
        current: page.current.toString(),
      },
    })

    if (data.status) {
      planList.value = (data.info as any)?.records || []
      page.total = (data.info as any)?.total || 0
    }

    isPlanSelectVisible.value = true
  } catch (error) {
    console.error('获取圈次列表失败', error)
    ElMessage.error('获取圈次列表失败')
  }
}

const handleCurrentChange = (val: number) => {
  page.current = val
  openPlanSelectPage()
}

const handleSizeChange = (val: number) => {
  page.size = val
  openPlanSelectPage()
}
// 处理圈次选择
const handlePlanSelection = (row: any) => {
  tempSelectedPlan.value = row
  confirmPlanSelection()
}

// 确认圈次选择
const confirmPlanSelection = () => {
  if (tempSelectedPlan.value) {
    selectedPlan.value = tempSelectedPlan.value
    ElMessage.success('测控圈次选择成功！')
  } else {
    ElMessage.warning('请选择一个圈次')
  }
  isPlanSelectVisible.value = false
}

// 确认添加
const onSaveConfirmed = async () => {
  if (!selectedPlan.value) {
    ElMessage.error('请先选择测控圈次！')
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
