<template>
  <Dialog
    title="卫星构型配置列表"
    v-model:visible="dialogVisible"
    width="100%"
    :before-close="handleClose"
    destroy-on-close
    fullscreen
    class="satellite-configuration-dialog"
  >
    <!-- 条件筛选 -->
    <div class="condition-bar">
      <!-- 第一行 -->
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          filterable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">基准卫星：</span>
        <el-cascader
          v-model="refSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">虚拟基准卫星：</span>
        <el-cascader
          v-model="refVirSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道高度阈值(km)：</span>
        <el-input-number
          v-model="orbitHeightThreshold"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <!-- 第二行 -->
      <div class="put-item">
        <span class="put-title">降交点地方时左临界：</span>
        <el-time-picker
          v-model="localTimeDnLeft"
          value-format="HH:mm:ss"
          clearable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">降交点地方时右临界：</span>
        <el-time-picker
          v-model="localTimeDnRight"
          value-format="HH:mm:ss"
          clearable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">相对高度上边界：</span>
        <el-input-number
          v-model="relativeHeightUpper"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">相对高度下边界：</span>
        <el-input-number
          v-model="relativeHeightLower"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <!-- 第三行 -->
      <div class="put-item">
        <span class="put-title">轨道平均高度上边界：</span>
        <el-input-number
          v-model="orbitAvgHeightUpper"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道平均高度下边界：</span>
        <el-input-number
          v-model="orbitAvgHeightLower"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道近地点高度上边界：</span>
        <el-input-number
          v-model="orbitApogeeHeightUpper"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道近地点高度下边界：</span>
        <el-input-number
          v-model="orbitApogeeHeightLower"
          :precision="2"
          :step="1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <!-- 第四行 -->
      <div class="put-item">
        <span class="put-title">轨道偏心率上边界：</span>
        <el-input-number
          v-model="orbitEccentricityUpper"
          :precision="6"
          :step="0.001"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道偏心率下边界：</span>
        <el-input-number
          v-model="orbitEccentricityLower"
          :precision="6"
          :step="0.001"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道近地点幅角下边界：</span>
        <el-input-number
          v-model="orbitArgLatitudeAngleLower"
          :precision="2"
          :step="0.1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">轨道倾角下边界：</span>
        <el-input-number
          v-model="orbitInclinationAngleLower"
          :precision="2"
          :step="0.1"
          controls-position="right"
          class="put-input"
        />
      </div>
      <!-- 按钮区：独占最后一行最右列 -->
      <div class="condition-bar-right">
        <el-button
          type="primary"
          plain
          :icon="Download"
          @click="exportTLE"
          :disabled="raanConfigList.length === 0"
        >
          导出
        </el-button>
        <el-button type="success" plain :icon="Plus" @click="handleAdd">
          新增
        </el-button>
        <el-button
          type="primary"
          :icon="Search"
          @click="handleQuery"
          :loading="loading"
        >
          查询
        </el-button>
      </div>
    </div>
    <div class="dialog__body-raan-container" ref="raanTableContainerRef">
      <vxe-table
        ref="satelliteTableRef"
        show-overflow
        :height="tableHeight"
        :loading="loading"
        :data="raanConfigList"
        :row-config="{ height: 48, isHover: true }"
        stripe
        align="center"
      >
        <vxe-column type="seq" fixed="left" title="序号" width="80" />
        <vxe-column
          title="卫星名称"
          field="satelliteName"
          fixed="left"
          min-width="120"
        />
        <vxe-column title="基准卫星" field="refSatelliteName" min-width="120" />
        <vxe-column
          title="虚拟基准卫星"
          field="virtualRefSatelliteName"
          min-width="120"
        />
        <vxe-column
          title="与基准星标称相位差deg"
          field="refRelativeDeg"
          min-width="160"
        />
        <vxe-column
          title="相对相位下边界deg"
          field="relativeLowerDeg"
          min-width="160"
        />
        <vxe-column
          title="相对相位上边界deg"
          field="relativeUpperDeg"
          min-width="160"
        />
        <vxe-column
          title="与基准星标称RAAN差deg"
          field="refRelativeRaanDeg"
          min-width="180"
        />
        <vxe-column
          title="相对RAAN下边界deg"
          field="relativeRaanLowerDeg"
          min-width="160"
        />
        <vxe-column
          title="相对RAAN上边界deg"
          field="relativeRaanUpperDeg"
          min-width="160"
        />
        <vxe-column title="操作" min-width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              @click="handleEdit(row)"
              v-auth="['编辑卫星构型配置', route]"
            >
              编辑
            </el-button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          关闭
        </el-button>
      </span>
    </template>
  </Dialog>

  <!-- 新增/编辑抽屉 -->
  <el-drawer
    :title="drawerMode === 'add' ? '新增' : '编辑'"
    v-model="drawerVisible"
    :before-close="handleDrawerClose"
    destroy-on-close
    :modal="false"
    size="480px"
  >
    <el-form
      ref="editFormRef"
      :model="editForm"
      label-width="220px"
      label-position="left"
      style="padding: 0 20px"
    >
      <el-form-item label="卫星名称" prop="satelliteName">
        <el-input
          v-model="editForm.satelliteName"
          :readonly="drawerMode === 'edit'"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="基准卫星" prop="refSatelliteId">
        {{ editForm.refSatelliteId }}
        <el-cascader
          v-model="editForm.refSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="虚拟基准卫星" prop="virtualRefSatelliteId">
        <el-cascader
          v-model="editForm.virtualRefSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="与基准星标称相位差deg" prop="refRelativeDeg">
        <el-input-number
          v-model="editForm.refRelativeDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对相位下边界deg" prop="relativeLowerDeg">
        <el-input-number
          v-model="editForm.relativeLowerDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对相位上边界deg" prop="relativeUpperDeg">
        <el-input-number
          v-model="editForm.relativeUpperDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="与基准星标称RAAN差deg" prop="refRelativeRaanDeg">
        <el-input-number
          v-model="editForm.refRelativeRaanDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对RAAN下边界deg" prop="relativeRaanLowerDeg">
        <el-input-number
          v-model="editForm.relativeRaanLowerDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="相对RAAN上边界deg" prop="relativeRaanUpperDeg">
        <el-input-number
          v-model="editForm.relativeRaanUpperDeg"
          :precision="2"
          :step="0.1"
          controls-position="right"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitEdit" :loading="submitLoading">
          {{ drawerMode === 'add' ? '保存' : '提交' }}
        </el-button>
        <el-button @click="drawerVisible = false">取消</el-button>
      </el-form-item>
    </el-form>
  </el-drawer>
</template>

<script setup lang="ts">
import { Download, Plus, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import type { VxeTableInstance } from 'vxe-table'

import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

import { useRoute } from 'vue-router'

import type { FormInstance } from 'element-plus'
import { ElMessage } from 'element-plus'

import { Dialog } from '@monorepo/ui'

import type {
  BSatelliteDegConfig,
  SatelliteDegConfigDTO,
} from '@/api/generated/sat-space-dynamics'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { satellteRaanConfigApi } from '@/utils/generatedRequest'

const app = useAppStore()
const route = useRoute()

// 对话框相关
const dialogVisible = ref(false)
const drawerVisible = ref(false)
const drawerMode = ref<'add' | 'edit'>('edit')
const loading = ref(false)
const submitLoading = ref(false)

// 表格相关
const satelliteTableRef = ref<VxeTableInstance>()
const raanTableContainerRef = ref<HTMLDivElement>()
const { height: tableHeight } = useElementSize(raanTableContainerRef)

// 卫星选择器数据
const satelliteCascader = ref(app.satelliteGroupCascader)

// 级联选择器配置
const cascaderProps = {
  multiple: true,
}

// 筛选条件
const satelliteIds = ref<any[]>([])
const refSatelliteId = ref<any[]>([])
const refVirSatelliteId = ref<any[]>([])
const orbitHeightThreshold = ref<number | undefined>(undefined)
const localTimeDnLeft = ref<string | undefined>(undefined)
const localTimeDnRight = ref<string | undefined>(undefined)
const relativeHeightUpper = ref<number | undefined>(undefined)
const relativeHeightLower = ref<number | undefined>(undefined)
const orbitAvgHeightUpper = ref<number | undefined>(undefined)
const orbitAvgHeightLower = ref<number | undefined>(undefined)
const orbitApogeeHeightUpper = ref<number | undefined>(undefined)
const orbitApogeeHeightLower = ref<number | undefined>(undefined)
const orbitEccentricityUpper = ref<number | undefined>(undefined)
const orbitEccentricityLower = ref<number | undefined>(undefined)
const orbitArgLatitudeAngleLower = ref<number | undefined>(undefined)
const orbitInclinationAngleLower = ref<number | undefined>(undefined)

// 表格数据
const raanConfigList = ref<BSatelliteDegConfig[]>([])

// 编辑/新增表单
const editFormRef = ref<FormInstance>()
const editForm = ref<SatelliteDegConfigDTO & { satelliteName?: string }>({
  id: '',
  satelliteId: '',
  satelliteName: '',
  refRelativeDeg: 0,
  relativeLowerDeg: 0,
  relativeUpperDeg: 0,
  refRelativeRaanDeg: 0,
  relativeRaanLowerDeg: 0,
  relativeRaanUpperDeg: 0,
  refSatelliteId: undefined,
  virtualRefSatelliteId: undefined,
})

// 打开对话框
const openDialog = () => {
  dialogVisible.value = true
  raanConfigList.value = []
  satelliteCascader.value = app.satelliteGroupCascader

  // 在对话框显示后获取容器高度并查询
  nextTick(async () => {
    await handleQuery()
  })
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
  satelliteIds.value = []
  refSatelliteId.value = []
  refVirSatelliteId.value = []
  orbitHeightThreshold.value = undefined
  localTimeDnLeft.value = undefined
  localTimeDnRight.value = undefined
  relativeHeightUpper.value = undefined
  relativeHeightLower.value = undefined
  orbitAvgHeightUpper.value = undefined
  orbitAvgHeightLower.value = undefined
  orbitApogeeHeightUpper.value = undefined
  orbitApogeeHeightLower.value = undefined
  orbitEccentricityUpper.value = undefined
  orbitEccentricityLower.value = undefined
  orbitArgLatitudeAngleLower.value = undefined
  orbitInclinationAngleLower.value = undefined
  raanConfigList.value = []
}

// 查询数据
const handleQuery = async (showMessage = true) => {
  loading.value = true
  try {
    // 处理多选卫星ID
    const satelliteIdList = satelliteIds.value?.map((e) => e[e.length - 1])
    // 处理基准卫星ID
    const refSatId =
      refSatelliteId.value?.length > 0
        ? refSatelliteId.value[refSatelliteId.value.length - 1]
        : undefined
    // 处理虚拟基准卫星ID
    const refVirSatId =
      refVirSatelliteId.value?.length > 0
        ? refVirSatelliteId.value[refVirSatelliteId.value.length - 1]
        : undefined

    const { data } =
      await satellteRaanConfigApi.satellteRaanConfigControllerList({
        satelliteIds: satelliteIdList,
        refSatelliteId: refSatId,
        refVirSatelliteId: refVirSatId,
        orbitHeightThreshold: orbitHeightThreshold.value,
        localTimeDnLeft: localTimeDnLeft.value,
        localTimeDnRight: localTimeDnRight.value,
        relativeHeightUpper: relativeHeightUpper.value,
        relativeHeightLower: relativeHeightLower.value,
        orbitAvgHeightUpper: orbitAvgHeightUpper.value,
        orbitAvgHeightLower: orbitAvgHeightLower.value,
        orbitApogeeHeightUpper: orbitApogeeHeightUpper.value,
        orbitApogeeHeightLower: orbitApogeeHeightLower.value,
        orbitEccentricityUpper: orbitEccentricityUpper.value,
        orbitEccentricityLower: orbitEccentricityLower.value,
        orbitArgLatitudeAngleLower: orbitArgLatitudeAngleLower.value,
        orbitInclinationAngleLower: orbitInclinationAngleLower.value,
      })

    if (data.status) {
      showMessage && ElMessage.success('查询成功')
      raanConfigList.value = data.info || []
    } else {
      ElMessage.error(data.msg || '查询失败')
      raanConfigList.value = []
    }
  } catch (error: any) {
    ElMessage.error(error.message || '查询失败')
    raanConfigList.value = []
  } finally {
    loading.value = false
  }
}

// 导出数据
const exportTLE = () => {
  satelliteTableRef.value?.exportData()
}

// 新增
const handleAdd = () => {
  drawerMode.value = 'add'
  editForm.value = {
    id: '',
    satelliteId: '',
    satelliteName: '',
    refRelativeDeg: 0,
    relativeLowerDeg: 0,
    relativeUpperDeg: 0,
    refRelativeRaanDeg: 0,
    relativeRaanLowerDeg: 0,
    relativeRaanUpperDeg: 0,
    refSatelliteId: undefined,
    virtualRefSatelliteId: undefined,
  }
  drawerVisible.value = true
}

// 编辑行
const handleEdit = (row: BSatelliteDegConfig) => {
  drawerMode.value = 'edit'
  editForm.value = {
    id: row.id,
    satelliteId: row.satelliteId!,
    satelliteName: row.satelliteName,
    refRelativeDeg: row.refRelativeDeg,
    relativeLowerDeg: row.relativeLowerDeg,
    relativeUpperDeg: row.relativeUpperDeg,
    refRelativeRaanDeg: row.refRelativeRaanDeg,
    relativeRaanLowerDeg: row.relativeRaanLowerDeg,
    relativeRaanUpperDeg: row.relativeRaanUpperDeg,
    refSatelliteId: row.refSatelliteId,
    virtualRefSatelliteId: row.virtualRefSatelliteId,
  }
  drawerVisible.value = true
}

// 关闭抽屉
const handleDrawerClose = () => {
  editFormRef.value?.resetFields()
  drawerVisible.value = false
}

// 提交新增/编辑
const submitEdit = async () => {
  try {
    await editFormRef.value?.validate()
    submitLoading.value = true

    // 处理基准卫星级联选择器的值
    let refSatId = editForm.value.refSatelliteId
    if (Array.isArray(refSatId)) {
      refSatId = refSatId[refSatId.length - 1] || undefined
    }

    let virtualRefSatId = editForm.value.virtualRefSatelliteId
    if (Array.isArray(virtualRefSatId)) {
      virtualRefSatId = virtualRefSatId[virtualRefSatId.length - 1] || undefined
    }

    // 新增时 satelliteId 取 refSatelliteId 的值
    const satelliteId =
      drawerMode.value === 'add' ? refSatId : editForm.value.satelliteId

    const { data } =
      await satellteRaanConfigApi.satellteRaanConfigControllerQuery({
        id: editForm.value.id,
        satelliteId: satelliteId ?? '',
        satelliteName: editForm.value.satelliteName,
        refRelativeDeg: editForm.value.refRelativeDeg,
        relativeLowerDeg: editForm.value.relativeLowerDeg,
        relativeUpperDeg: editForm.value.relativeUpperDeg,
        refRelativeRaanDeg: editForm.value.refRelativeRaanDeg,
        relativeRaanLowerDeg: editForm.value.relativeRaanLowerDeg,
        relativeRaanUpperDeg: editForm.value.relativeRaanUpperDeg,
        refSatelliteId: refSatId,
        virtualRefSatelliteId: virtualRefSatId,
      })

    if (data.status) {
      ElMessage.success(drawerMode.value === 'add' ? '新增成功' : '更新成功')
      drawerVisible.value = false
      await handleQuery(false)
    } else {
      ElMessage.error(
        data.msg || (drawerMode.value === 'add' ? '新增失败' : '更新失败')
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

// 监听事件
onMounted(() => {
  eventbus.$on('openSatelliteConfigurationListDialog', openDialog)
})

onBeforeUnmount(() => {
  eventbus.$off('openSatelliteConfigurationListDialog')
})
</script>

<style lang="scss" scoped>
.satellite-configuration-dialog {
  :deep(.el-dialog__body) {
    height: calc(100vh - 120px);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .condition-bar {
      flex-shrink: 0;
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px 16px;
      margin-bottom: 12px;
      align-items: center;

      .condition-bar-right {
        grid-column: 5;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 8px;
      }
    }

    .put-item {
      display: flex;
      align-items: center;
      min-width: 0;

      .put-title {
        white-space: nowrap;
        flex-shrink: 0;
        margin-right: 8px;
        font-size: 13px;
        width: 140px;
        color: var(--el-text-color-regular);
      }

      .put-input {
        flex: 1;
        min-width: 0;
        width: 0 !important;
      }
    }

    .dialog__body-raan-container {
      flex: 1;
      overflow-y: auto;
      min-height: 0;
    }
  }
}
</style>
