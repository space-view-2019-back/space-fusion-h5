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
      <div class="put-item">
        <span class="put-title">卫星选择：</span>
        <el-cascader
          v-model="satelliteIds"
          :options="satelliteCascader"
          :props="cascaderProps"
          collapse-tags
          clearable
          filterable
          style="width: 320px"
        />
      </div>
      <div class="put-item">
        <span class="put-title">基准卫星：</span>
        <el-cascader
          v-model="refSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 320px"
        />
      </div>
      <div class="put-item">
        <span class="put-title">虚拟基准卫星：</span>
        <el-cascader
          v-model="refVirSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          style="width: 320px"
        />
      </div>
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

  <!-- 编辑抽屉 -->
  <el-drawer
    title="编辑"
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
          readonly
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="基准卫星" prop="refSatelliteId">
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
          提交
        </el-button>
        <el-button @click="drawerVisible = false">取消</el-button>
      </el-form-item>
    </el-form>
  </el-drawer>
</template>

<script setup lang="ts">
import { Download, Search } from '@element-plus/icons-vue'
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

// 表格数据
const raanConfigList = ref<BSatelliteDegConfig[]>([])

// 编辑表单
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

// 编辑行
const handleEdit = (row: BSatelliteDegConfig) => {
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

// 提交编辑
const submitEdit = async () => {
  try {
    await editFormRef.value?.validate()
    submitLoading.value = true

    // 处理级联选择器的值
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
        satelliteId: editForm.value.satelliteId,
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
      ElMessage.success('更新成功')
      drawerVisible.value = false
      await handleQuery(false) // 刷新列表
    } else {
      ElMessage.error(data.msg || '更新失败')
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

    .condition-bar {
      height: 48px;
      display: flex;
      align-items: center;
      margin-bottom: 16px;

      .condition-bar-right {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }

    .put-item {
      margin-right: 16px;
      display: flex;
      align-items: center;

      .put-title {
        margin-right: 8px;
        white-space: nowrap;
      }
    }

    .dialog__body-raan-container {
      height: calc(100% - 64px);
      overflow-y: auto;
    }
  }
}
</style>
