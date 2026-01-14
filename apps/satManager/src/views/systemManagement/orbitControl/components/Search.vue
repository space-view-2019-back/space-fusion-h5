<template>
  <div
    class="search-form flex min-h-[50px] items-center justify-between rounded-[12px] border border-(--border-dark) bg-(--fill-dark) px-[12px] py-[10px] select-none"
  >
    <!-- 卫星选择 -->
    <FormLabel label="卫星选择" pickerLabelClass="mr-[32px]">
      <Cascader
        v-model="searchForm.satelliteId"
        :options="satelliteOptions"
        clearable
        filterable
        placeholder="请选择卫星"
        :props="{ emitPath: false }"
        size="small"
        class="w-[200px]"
        :show-all-levels="false"
      />
    </FormLabel>

    <!-- 时间范围 -->
    <FormLabel label="时间范围" pickerLabelClass="mr-[32px]">
      <DatePicker
        v-model="searchForm.timeRange"
        size="small"
        type="datetimerange"
        :shortcuts="shortcuts"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD HH:mm:ss"
        :default-time="[
          new Date(2000, 1, 1, 0, 0, 0),
          new Date(2000, 2, 1, 23, 59, 59),
        ]"
        class="w-[360px]"
      />
    </FormLabel>

    <!-- 规划状态 -->
    <FormLabel label="规划状态" pickerLabelClass="mr-[32px]">
      <Select
        v-model="searchForm.status"
        size="small"
        placeholder="请选择规划状态"
        clearable
        class="select-status"
      >
        <SelectOption label="规划中" :value="0" />
        <SelectOption label="规划成功" :value="1" />
        <SelectOption label="规划失败" :value="2" />
      </Select>
    </FormLabel>

    <!-- 按钮组 -->
    <!-- <div class="flex gap-2">
      <Button type="primary" size="small" @click="onSearch">查询</Button>
      <Button size="small" @click="resetForm">重置</Button>
    </div> -->

    <div class="ml-auto">
      <Button size="small" @click="manualCalc">手动规划</Button>
    </div>

    <!-- 手动规划对话框 -->
    <Dialog
      title="手动轨道控制规划"
      v-model:visible="dialogVisible"
      width="650px"
      :before-close="handleClose"
    >
      <Form
        :model="manualForm"
        :rules="rules"
        ref="manualFormRef"
        :label-width="140"
        label-position="left"
        v-auto-animate
        require-asterisk-position="left"
        class="dialog-body"
        :autoItemWidth="true"
        :scrollToError="true"
        :scroll-into-view-options="{
          block: 'center',
          behavior: 'smooth',
        }"
      >
        <CustomFormItem
          v-model="manualForm.satelliteIds"
          form-type="cascader"
          :options="satelliteOptions"
          :props="{
            multiple: true,
          }"
          label="卫星选择"
          prop="satelliteIds"
          placeholder="请选择卫星"
          :formItemWidth="true"
          required
        />

        <CustomFormItem
          v-model="manualForm.timeRange"
          form-type="datePicker"
          type="datetimerange"
          prop="timeRange"
          :shortcuts="shortcuts"
          label="时间范围"
          placeholder="请选择时间范围"
          required
          range-separator="至"
          start-placeholder="考试开始时间"
          end-placeholder="考试结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY-MM-DD"
          time-format="HH:mm"
          clearable
          :formItemWidth="true"
          :default-time="[
            new Date(2000, 1, 1, 0, 0, 0),
            new Date(2000, 2, 1, 23, 59, 59),
          ]"
        />

        <CustomFormItem
          v-model="manualForm.electricThrusterDuration"
          form-type="inputNumber"
          prop="electricThrusterDuration"
          label="电推工作时长(s)"
          placeholder="请输入电推工作时长"
          required
          :min="0"
          :step="1"
          :formItemWidth="true"
        />

        <CustomFormItem
          v-model="manualForm.controlOrbitCount"
          form-type="inputNumber"
          prop="controlOrbitCount"
          label="轨控圈数(圈)"
          placeholder="请输入轨控圈数"
          required
          :min="1"
          :step="1"
          :formItemWidth="true"
        />

        <CustomFormItem
          v-model="manualForm.firstControlOrbitNumber"
          form-type="inputNumber"
          prop="firstControlOrbitNumber"
          label="首控圈号"
          placeholder="请输入首控圈号"
          required
          :min="1"
          :step="1"
          :formItemWidth="true"
        />
      </Form>
      <template #footer>
        <div class="dialog-footer">
          <Button @click="dialogVisible = false" size="small">取 消</Button>
          <Button type="primary" @click="submitManualCalc" size="small">
            确 定
          </Button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import SatelliteModel from '@common/api/sat-basic/SatelliteModel'
import { SatelliteGroup } from '@common/api/sat-basic/types/UserModelTypes'
import { queryAuthedSatelliteGroup } from '@common/api/sat-basic/UserModel'
// @ts-ignore
import OrbitCtlPlanModel from '@satManager/api/sat-space-dynamics/orbitCtlPlanModel'
import { orbitControlStore } from '@satManager/store/modules/orbitControl'
import { shortcuts } from '@satManager/views/satelliteTask/taskManagement/hooks/useTaskManage'

import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElLoading, ElMessage } from 'element-plus'

import {
  Button,
  Cascader,
  CustomFormItem,
  DatePicker,
  Dialog,
  Form,
  FormItem,
  FormLabel,
  InputNumber,
  Select,
  SelectOption,
} from '@monorepo/ui'

const emit = defineEmits(['search'])

const OCStore = orbitControlStore()

const route = useRoute()

const formatDate = (date: Date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${min}:${s}`
}

const now = new Date()
const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
const nextSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

// 搜索表单
const searchForm = reactive<{
  satelliteId: any
  timeRange: any
  status: number | undefined
}>({
  satelliteId: undefined,
  timeRange: [formatDate(sevenDaysAgo), formatDate(now)],
  status: 1,
})

watch(searchForm, () => {
  onSearch()
})

const satelliteOptions = ref<SatelliteGroup[]>([])
const refreshTimer = ref<any>(null)

// 手动规划相关
const dialogVisible = ref(false)
const manualFormRef = ref()
const manualForm = reactive({
  satelliteIds: [] as any[],
  timeRange: [formatDate(now), formatDate(nextSevenDays)],
  electricThrusterDuration: 1800,
  controlOrbitCount: 10,
  firstControlOrbitNumber: 2,
})

const rules = {
  satelliteIds: [{ required: true, message: '请选择卫星', trigger: 'change' }],
  timeRange: [{ required: true, message: '请选择时间范围', trigger: 'change' }],
  electricThrusterDuration: [
    { required: true, message: '请输入电推工作时长', trigger: 'blur' },
  ],
  controlOrbitCount: [
    { required: true, message: '请输入轨控圈数', trigger: 'blur' },
  ],
  firstControlOrbitNumber: [
    { required: true, message: '请输入首控圈号', trigger: 'blur' },
  ],
}

// 获取卫星列表
const getSatelliteOptions = async () => {
  try {
    console.log('getSatelliteOptions', route)

    const res = await queryAuthedSatelliteGroup(route.meta.id as string, 9)
    if (res.status) {
      const satelliteIdToNameMap: Record<string, string> = {}
      satelliteOptions.value = Object.keys(res.info).map((key, index) => {
        return {
          label: key,
          value: index,
          children: res.info[key].map((i: any) => {
            satelliteIdToNameMap[i.id] = i.cnName
            return { label: i.cnName, value: i.id }
          }),
        }
      })

      OCStore.setSatelliteOptions(satelliteOptions.value)
      OCStore.setSatelliteIdToNameMap(satelliteIdToNameMap)
    }
  } catch (error) {
    console.error('获取卫星列表失败', error)
  }
}

// 搜索
const onSearch = () => {
  const params = {
    satelliteId: searchForm.satelliteId,
    startTime: searchForm.timeRange ? searchForm.timeRange[0] : null,
    endTime: searchForm.timeRange ? searchForm.timeRange[1] : null,
    status: searchForm.status,
  }
  emit('search', params)
}

// 重置
const resetForm = () => {
  searchForm.satelliteId = undefined
  searchForm.timeRange = [formatDate(sevenDaysAgo), formatDate(now)]
  searchForm.status = undefined
}

// 自动刷新
const startAutoRefresh = () => {
  stopAutoRefresh()
  refreshTimer.value = setInterval(() => {
    onSearch()
  }, 10000)
}

const stopAutoRefresh = () => {
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = null
  }
}

// 手动规划
const manualCalc = () => {
  dialogVisible.value = true
}

const handleClose = (done: any) => {
  dialogVisible.value = false
  manualForm.satelliteIds = []
  manualForm.timeRange = [formatDate(now), formatDate(nextSevenDays)]
  manualForm.electricThrusterDuration = 1800
  manualForm.controlOrbitCount = 10
  manualForm.firstControlOrbitNumber = 2
  if (done && typeof done === 'function') done()
}

const submitManualCalc = () => {
  if (!manualFormRef.value) return
  console.log(manualForm.satelliteIds, 'manualForm.satelliteIds')

  manualFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      try {
        const loading = ElLoading.service({
          lock: true,
          text: '正在提交...',
          background: 'rgba(0, 0, 0, 0.7)',
        })

        const params = {
          satelliteIds: manualForm.satelliteIds.map((item: any) =>
            Array.isArray(item) ? item[item.length - 1] : item
          ),
          startTime: manualForm.timeRange ? manualForm.timeRange[0] : null,
          endTime: manualForm.timeRange ? manualForm.timeRange[1] : null,
          electricThrusterDuration: manualForm.electricThrusterDuration,
          controlOrbitCount: manualForm.controlOrbitCount,
          firstControlOrbitNumber: manualForm.firstControlOrbitNumber,
        }

        const res = await OrbitCtlPlanModel.manualCalc(params)

        loading.close()

        if (res.status) {
          ElMessage.success('手动规划提交成功')
          handleClose(null)
          onSearch() // 刷新列表
        } else {
          ElMessage.error(res.msg || '手动规划提交失败')
        }
      } catch (error: any) {
        ElMessage.error('手动规划提交失败: ' + (error.message || error))
      }
    }
  })
}

onMounted(() => {
  onSearch()
  getSatelliteOptions()
  startAutoRefresh()
})

onBeforeUnmount(() => {
  stopAutoRefresh()
})
</script>

<style scoped lang="scss">
.search-form {
  :deep(.el-cascader--small) {
    .el-input {
      height: 26px;
    }
  }

  .select-status {
    width: 160px !important;
  }
}

.dialog-body {
  height: 100%;
  width: 100%;
  padding-bottom: 30px;
  padding-left: 20px;
}
</style>
