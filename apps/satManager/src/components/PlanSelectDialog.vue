<template>
  <Dialog
    v-model:visible="isVisible"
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
      :loading="loading"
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
      <vxe-column title="所属卫星" width="120">
        <template #default="{ row }">
          {{ row.satelliteName || '-' }}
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
          <Button type="primary" @click="handlePlanSelection(row)" size="small">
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
        <Button @click="closeDialog" size="small">取消</Button>
        <Button type="primary" @click="confirmPlanSelection" size="small">
          确定
        </Button>
      </span>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

import { computed, reactive, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Dialog, Pagination, Tag, Tooltip } from '@monorepo/ui'

import { QueryTelemetryPlanVOMissionTypeEnum } from '@/api/generated/sat-basic/models/query-telemetry-plan-vo'
import { taskPlanApi } from '@/utils/generatedRequest'

// Props
interface Props {
  modelValue: boolean
  satelliteId?: string
}

const props = withDefaults(defineProps<Props>(), {
  satelliteId: '',
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'plan-selected': [plan: any]
}>()

// 计算属性
const isVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

// 圈次列表数据
const planList = ref<any[]>([])
const tempSelectedPlan = ref<any>(null)
const loading = ref(false)
// 分页数据
const page = reactive({
  size: 10,
  current: 1,
  total: 0,
})

// 获取圈次列表
const fetchPlanList = async () => {
  loading.value = true
  try {
    const { data } = await taskPlanApi.taskPlanControllerListPage({
      satelliteIds: [props.satelliteId],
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
  } catch (error) {
    console.error('获取圈次列表失败', error)
    ElMessage.error('获取圈次列表失败')
  } finally {
    loading.value = false
  }
}

// 监听对话框打开，自动获取数据
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      fetchPlanList()
    }
  }
)

// 处理圈次选择
const handlePlanSelection = (row: any) => {
  tempSelectedPlan.value = row
  confirmPlanSelection()
}

// 确认圈次选择
const confirmPlanSelection = () => {
  if (tempSelectedPlan.value) {
    emit('plan-selected', tempSelectedPlan.value)
  } else {
    ElMessage.warning('请选择一个圈次')
  }
  closeDialog()
}

// 关闭对话框
const closeDialog = () => {
  isVisible.value = false
}

// 处理页码变化
const handleCurrentChange = (val: number) => {
  page.current = val
  fetchPlanList()
}

// 处理每页条数变化
const handleSizeChange = (val: number) => {
  page.size = val
  fetchPlanList()
}
</script>

<style scoped lang="scss"></style>
