<template>
  <BaseDialog
    v-model:visible="editVisible"
    :showFullScreen="true"
    width="1200px"
    :before-close="handleClose"
    top="5vh"
    class="satellite-config-edit-dialog"
  >
    <template #right-header>
      <div class="flex-1">
        <div class="text-xl font-bold text-(--text-primary)">
          {{ editMode === 'add' ? '新增' : '编辑' }}
        </div>
      </div>
    </template>

    <el-form
      ref="editFormRef"
      :model="editForm"
      label-position="top"
      class="config-edit-form"
    >
      <!-- 基本信息 -->
      <div class="section-header">
        <span class="section-dot"></span>
        基本信息
      </div>
      <div class="form-grid">
        <div class="form-item--full">
          <el-form-item label="卫星" prop="satelliteId">
            <el-cascader
              v-model="editForm.satelliteId"
              :options="satelliteCascader"
              :disabled="editMode === 'edit'"
              clearable
              filterable
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="启用标志" prop="enableFlag">
            <el-switch v-model="editForm.enableFlag" />
          </el-form-item>
        </div>
        <div class="form-item--full">
          <el-form-item label="基准卫星" prop="refSatelliteId">
            <el-cascader
              v-model="editForm.refSatelliteId"
              :options="satelliteCascader"
              clearable
              filterable
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--full">
          <el-form-item label="虚拟基准卫星" prop="virtualRefSatelliteId">
            <el-cascader
              v-model="editForm.virtualRefSatelliteId"
              :options="satelliteCascader"
              clearable
              filterable
              style="width: 100%"
            />
          </el-form-item>
        </div>
      </div>

      <!-- 相位配置 -->
      <div class="section-header">
        <span class="section-dot"></span>
        相位配置
      </div>
      <div class="form-grid">
        <div class="form-item--half">
          <el-form-item label="与基准星标称相位差(deg)" prop="refRelativeDeg">
            <el-input-number
              v-model="editForm.refRelativeDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="相对相位下边界(deg)" prop="relativeLowerDeg">
            <el-input-number
              v-model="editForm.relativeLowerDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="相对相位上边界(deg)" prop="relativeUpperDeg">
            <el-input-number
              v-model="editForm.relativeUpperDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="与基准星标称RAAN差(deg)"
            prop="refRelativeRaanDeg"
          >
            <el-input-number
              v-model="editForm.refRelativeRaanDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="相对RAAN下边界(deg)" prop="relativeRaanLowerDeg">
            <el-input-number
              v-model="editForm.relativeRaanLowerDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="相对RAAN上边界(deg)" prop="relativeRaanUpperDeg">
            <el-input-number
              v-model="editForm.relativeRaanUpperDeg"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
      </div>

      <!-- 轨道参数 -->
      <div class="section-header">
        <span class="section-dot"></span>
        轨道参数
      </div>
      <div class="form-grid">
        <div class="form-item--half">
          <el-form-item label="轨道高度阈值(km)" prop="orbitHeightThreshold">
            <el-input-number
              v-model="editForm.orbitHeightThreshold"
              :precision="2"
              :step="1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="降交点地方时上边界" prop="localTimeDnUpper">
            <el-time-picker
              v-model="editForm.localTimeDnUpper"
              value-format="HH:mm:ss"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="降交点地方时下边界" prop="localTimeDnDown">
            <el-time-picker
              v-model="editForm.localTimeDnDown"
              value-format="HH:mm:ss"
              clearable
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="轨道平均高度上边界" prop="orbitAvgHeightUpper">
            <el-input-number
              v-model="editForm.orbitAvgHeightUpper"
              :precision="2"
              :step="1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="轨道平均高度下边界" prop="orbitAvgHeightLower">
            <el-input-number
              v-model="editForm.orbitAvgHeightLower"
              :precision="2"
              :step="1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道近地点高度上边界"
            prop="orbitApogeeHeightUpper"
          >
            <el-input-number
              v-model="editForm.orbitApogeeHeightUpper"
              :precision="2"
              :step="1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道近地点高度下边界"
            prop="orbitApogeeHeightLower"
          >
            <el-input-number
              v-model="editForm.orbitApogeeHeightLower"
              :precision="2"
              :step="1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="轨道偏心率上边界" prop="orbitEccentricityUpper">
            <el-input-number
              v-model="editForm.orbitEccentricityUpper"
              :precision="6"
              :step="0.001"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item label="轨道偏心率下边界" prop="orbitEccentricityLower">
            <el-input-number
              v-model="editForm.orbitEccentricityLower"
              :precision="6"
              :step="0.001"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道近地点幅角上边界"
            prop="orbitArgLatitudeAngleUpper"
          >
            <el-input-number
              v-model="editForm.orbitArgLatitudeAngleUpper"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道近地点幅角下边界"
            prop="orbitArgLatitudeAngleLower"
          >
            <el-input-number
              v-model="editForm.orbitArgLatitudeAngleLower"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道倾角上边界"
            prop="orbitInclinationAngleUpper"
          >
            <el-input-number
              v-model="editForm.orbitInclinationAngleUpper"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
        <div class="form-item--half">
          <el-form-item
            label="轨道倾角下边界"
            prop="orbitInclinationAngleLower"
          >
            <el-input-number
              v-model="editForm.orbitInclinationAngleLower"
              :precision="2"
              :step="0.1"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <div class="mt-2 flex items-center justify-end">
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit" :loading="submitLoading">
          {{ editMode === 'add' ? '保存' : '提交' }}
        </el-button>
      </div>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import { BaseDialog, Dialog } from '@monorepo/ui'

import type {
  BSatelliteDegConfig,
  SatelliteDegConfigDTO,
} from '@/api/generated/sat-space-dynamics'
import { satellteRaanConfigApi } from '@/utils/generatedRequest'

const emit = defineEmits<{
  success: []
}>()

const props = defineProps<{
  satelliteCascader: any[]
}>()

const editVisible = ref(false)
const editMode = ref<'add' | 'edit'>('edit')
const submitLoading = ref(false)
const editFormRef = ref<FormInstance>()

// 根据叶子节点ID反查级联选择器完整路径
const resolveCascaderPath = (
  leafId: string | undefined | null
): string[] | undefined => {
  if (!leafId) return undefined
  for (const group of props.satelliteCascader) {
    const found = group.children?.find((c: any) => c.id === leafId)
    if (found) return [group.value, found.value]
  }
  return undefined
}

// 表单数据
const editForm = ref<
  Omit<
    SatelliteDegConfigDTO,
    'satelliteId' | 'refSatelliteId' | 'virtualRefSatelliteId'
  > & {
    satelliteId?: any
    refSatelliteId?: any
    virtualRefSatelliteId?: any
  }
>({
  id: '',
  satelliteId: undefined,
  enableFlag: true,
  refRelativeDeg: 0,
  relativeLowerDeg: 0,
  relativeUpperDeg: 0,
  refRelativeRaanDeg: 0,
  relativeRaanLowerDeg: 0,
  relativeRaanUpperDeg: 0,
  refSatelliteId: undefined,
  virtualRefSatelliteId: undefined,
  orbitHeightThreshold: undefined,
  localTimeDnUpper: undefined,
  localTimeDnDown: undefined,
  orbitAvgHeightUpper: undefined,
  orbitAvgHeightLower: undefined,
  orbitApogeeHeightUpper: undefined,
  orbitApogeeHeightLower: undefined,
  orbitEccentricityUpper: undefined,
  orbitEccentricityLower: undefined,
  orbitArgLatitudeAngleUpper: undefined,
  orbitArgLatitudeAngleLower: undefined,
  orbitInclinationAngleUpper: undefined,
  orbitInclinationAngleLower: undefined,
})

// 新增
const openAdd = () => {
  editMode.value = 'add'
  editForm.value = {
    id: '',
    satelliteId: undefined,
    enableFlag: true,
    refRelativeDeg: 0,
    relativeLowerDeg: 0,
    relativeUpperDeg: 0,
    refRelativeRaanDeg: 0,
    relativeRaanLowerDeg: 0,
    relativeRaanUpperDeg: 0,
    refSatelliteId: undefined,
    virtualRefSatelliteId: undefined,
    orbitHeightThreshold: undefined,
    localTimeDnUpper: undefined,
    localTimeDnDown: undefined,
    orbitAvgHeightUpper: undefined,
    orbitAvgHeightLower: undefined,
    orbitApogeeHeightUpper: undefined,
    orbitApogeeHeightLower: undefined,
    orbitEccentricityUpper: undefined,
    orbitEccentricityLower: undefined,
    orbitArgLatitudeAngleUpper: undefined,
    orbitArgLatitudeAngleLower: undefined,
    orbitInclinationAngleUpper: undefined,
    orbitInclinationAngleLower: undefined,
  }
  editVisible.value = true
}

// 编辑
const openEdit = (row: BSatelliteDegConfig) => {
  editMode.value = 'edit'
  editForm.value = {
    id: row.id,
    satelliteId: resolveCascaderPath(row.satelliteId),
    enableFlag: row.enableFlag ?? true,
    refRelativeDeg: row.refRelativeDeg,
    relativeLowerDeg: row.relativeLowerDeg,
    relativeUpperDeg: row.relativeUpperDeg,
    refRelativeRaanDeg: row.refRelativeRaanDeg,
    relativeRaanLowerDeg: row.relativeRaanLowerDeg,
    relativeRaanUpperDeg: row.relativeRaanUpperDeg,
    refSatelliteId: resolveCascaderPath(row.refSatelliteId),
    virtualRefSatelliteId: resolveCascaderPath(row.virtualRefSatelliteId),
    orbitHeightThreshold: row.orbitHeightThreshold,
    localTimeDnUpper: row.localTimeDnUpper,
    localTimeDnDown: row.localTimeDnDown,
    orbitAvgHeightUpper: row.orbitAvgHeightUpper,
    orbitAvgHeightLower: row.orbitAvgHeightLower,
    orbitApogeeHeightUpper: row.orbitApogeeHeightUpper,
    orbitApogeeHeightLower: row.orbitApogeeHeightLower,
    orbitEccentricityUpper: row.orbitEccentricityUpper,
    orbitEccentricityLower: row.orbitEccentricityLower,
    orbitArgLatitudeAngleUpper: row.orbitArgLatitudeAngleUpper,
    orbitArgLatitudeAngleLower: row.orbitArgLatitudeAngleLower,
    orbitInclinationAngleUpper: row.orbitInclinationAngleUpper,
    orbitInclinationAngleLower: row.orbitInclinationAngleLower,
  }
  editVisible.value = true
}

// 关闭
const handleClose = () => {
  editFormRef.value?.resetFields()
  editVisible.value = false
}

// 提交
const submitEdit = async () => {
  try {
    await editFormRef.value?.validate()
    submitLoading.value = true

    // 处理卫星级联选择器的值
    let satelliteIdValue = editForm.value.satelliteId
    if (Array.isArray(satelliteIdValue)) {
      satelliteIdValue = satelliteIdValue[satelliteIdValue.length - 1] || ''
    }

    let refSatId = editForm.value.refSatelliteId
    if (Array.isArray(refSatId)) {
      refSatId = refSatId[refSatId.length - 1] || undefined
    }

    let virtualRefSatId = editForm.value.virtualRefSatelliteId
    if (Array.isArray(virtualRefSatId)) {
      virtualRefSatId = virtualRefSatId[virtualRefSatId.length - 1] || undefined
    }

    const { data } =
      await satellteRaanConfigApi.satellteRaanConfigControllerQuery({
        id: editForm.value.id,
        satelliteId: satelliteIdValue ?? '',
        enableFlag: editForm.value.enableFlag,
        refRelativeDeg: editForm.value.refRelativeDeg,
        relativeLowerDeg: editForm.value.relativeLowerDeg,
        relativeUpperDeg: editForm.value.relativeUpperDeg,
        refRelativeRaanDeg: editForm.value.refRelativeRaanDeg,
        relativeRaanLowerDeg: editForm.value.relativeRaanLowerDeg,
        relativeRaanUpperDeg: editForm.value.relativeRaanUpperDeg,
        refSatelliteId: refSatId,
        virtualRefSatelliteId: virtualRefSatId,
        orbitHeightThreshold: editForm.value.orbitHeightThreshold,
        localTimeDnUpper: editForm.value.localTimeDnUpper,
        localTimeDnDown: editForm.value.localTimeDnDown,
        orbitAvgHeightUpper: editForm.value.orbitAvgHeightUpper,
        orbitAvgHeightLower: editForm.value.orbitAvgHeightLower,
        orbitApogeeHeightUpper: editForm.value.orbitApogeeHeightUpper,
        orbitApogeeHeightLower: editForm.value.orbitApogeeHeightLower,
        orbitEccentricityUpper: editForm.value.orbitEccentricityUpper,
        orbitEccentricityLower: editForm.value.orbitEccentricityLower,
        orbitArgLatitudeAngleUpper: editForm.value.orbitArgLatitudeAngleUpper,
        orbitArgLatitudeAngleLower: editForm.value.orbitArgLatitudeAngleLower,
        orbitInclinationAngleUpper: editForm.value.orbitInclinationAngleUpper,
        orbitInclinationAngleLower: editForm.value.orbitInclinationAngleLower,
      })

    if (data.status) {
      ElMessage.success(editMode.value === 'add' ? '新增成功' : '更新成功')
      editVisible.value = false
      emit('success')
    } else {
      ElMessage.error(
        data.msg || (editMode.value === 'add' ? '新增失败' : '更新失败')
      )
    }
  } catch (error: any) {
    if (error?.message) {
      ElMessage.error(error.message)
    }
  } finally {
    submitLoading.value = false
  }
}

defineExpose({ openAdd, openEdit })
</script>

<style lang="scss" scoped>
:deep(.satellite-config-edit-dialog) {
  :deep(.el-dialog__body) {
    max-height: calc(100vh - 300px);
    overflow-y: auto;
    scrollbar-width: thin;
  }

  .right-header {
    background: var(--fill-dark) !important;
  }
  .right-footer {
    display: none !important;
  }
  .right-container {
    padding: 31px;
    width: 100%;
    overflow: hidden;
    border-radius: 0 !important;

    .right-content {
      scrollbar-width: thin !important;
    }

    .vxe-table--header {
      border-bottom: 1px solid var(--border-dark) !important;
    }

    .vxe-table--body-inner-wrapper {
      background-color: var(--fill-dark) !important;
    }
    .vxe-header--row {
      background-color: var(--bg-page) !important;
    }

    .vxe-cell {
      .el-tag--success {
        color: var(--success-color) !important;
        border: 1px solid var(--tag-border-success) !important;
      }
    }
  }
  .left-container {
    display: none !important;
  }
}

.config-edit-form {
  padding: 0 20px;

  .section-header {
    margin-top: 38px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    padding-bottom: 22px;
    border-bottom: 1px solid var(--border-dark);
    font-weight: bold;
    color: var(--text-primary);

    .section-dot {
      margin-right: 8px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--primary-color);
    }
  }

  .form-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding-left: 8px;
  }

  .form-item--half {
    width: calc(50% - 12px);
    margin-bottom: 24px;
  }

  .form-item--full {
    width: 100%;
    margin-bottom: 24px;
  }
}
</style>
