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
        <Cascader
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
        <Cascader
          v-model="refSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          class="put-input"
        />
      </div>
      <div class="put-item">
        <span class="put-title">虚拟基准卫星：</span>
        <Cascader
          v-model="refVirSatelliteId"
          :options="satelliteCascader"
          clearable
          filterable
          class="put-input"
        />
      </div>

      <!-- 按钮区：独占最后一行最右列 -->
      <div class="condition-bar-right">
        <Button
          type="primary"
          plain
          :icon="Download"
          @click="exportTLE"
          :disabled="raanConfigList.length === 0"
        >
          导出
        </Button>
        <Button type="success" plain :icon="Plus" @click="handleAdd">
          新增
        </Button>
        <Button
          type="primary"
          :icon="Search"
          @click="() => handleQuery()"
          :loading="loading"
        >
          查询
        </Button>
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
        :scrollY="{ enabled: true, gt: 0 }"
        stripe
        align="center"
      >
        <vxe-column type="seq" fixed="left" title="序号" width="50" />
        <vxe-column
          title="卫星名称"
          field="satelliteName"
          fixed="left"
          min-width="100"
        />
        <vxe-column title="基准卫星" field="refSatelliteName" min-width="100" />
        <vxe-column
          title="虚拟基准卫星"
          field="virtualRefSatelliteName"
          min-width="100"
        />
        <vxe-column
          title="与基准星标称相位差deg"
          field="refRelativeDeg"
          min-width="180"
        />

        <vxe-column
          title="相对相位[下-上]Deg"
          min-width="160"
          :export-method="
            ({ row }) =>
              formatExportRange(row.relativeLowerDeg, row.relativeUpperDeg, ',')
          "
        >
          <template #default="{ row }">
            [{{ row.relativeLowerDeg }} , {{ row.relativeUpperDeg }}]
          </template>
        </vxe-column>

        <vxe-column
          title="与基准星标称RAAN差deg"
          field="refRelativeRaanDeg"
          min-width="180"
        />

        <vxe-column
          title="相对RAAN[下-上]Deg"
          min-width="180"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.relativeRaanLowerDeg,
                row.relativeRaanUpperDeg,
                ','
              )
          "
        >
          <template #default="{ row }">
            [{{ row.relativeRaanLowerDeg }} , {{ row.relativeRaanUpperDeg }}]
          </template>
        </vxe-column>

        <vxe-column
          title="轨道高度阈值(km)"
          field="orbitHeightThreshold"
          min-width="140"
        />
        <vxe-column
          title="降交点地方时[下-上]Deg"
          min-width="180"
          :export-method="
            ({ row }) =>
              formatExportRange(row.localTimeDnDown, row.localTimeDnUpper, ',')
          "
        >
          <template #default="{ row }">
            [{{ row.localTimeDnDown }} , {{ row.localTimeDnUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="轨道平均高度[下-上]Deg"
          min-width="180"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.orbitAvgHeightLower,
                row.orbitAvgHeightUpper,
                ','
              )
          "
        >
          <template #default="{ row }">
            [{{ row.orbitAvgHeightLower }} , {{ row.orbitAvgHeightUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="轨道近地点高度[下-上]Deg"
          min-width="180"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.orbitApogeeHeightLower,
                row.orbitApogeeHeightUpper,
                ','
              )
          "
        >
          <template #default="{ row }">
            [{{ row.orbitApogeeHeightLower }} ,
            {{ row.orbitApogeeHeightUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="轨道偏心率[下-上]Deg"
          min-width="160"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.orbitEccentricityLower,
                row.orbitEccentricityUpper,
                ','
              )
          "
        >
          <template #default="{ row }">
            [{{ row.orbitEccentricityLower }} ,
            {{ row.orbitEccentricityUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="轨道近地点幅角[下-上]Deg"
          min-width="180"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.orbitArgLatitudeAngleLower,
                row.orbitArgLatitudeAngleUpper,
                '-'
              )
          "
        >
          <template #default="{ row }">
            [{{ row.orbitArgLatitudeAngleLower }} -
            {{ row.orbitArgLatitudeAngleUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="轨道倾角[下-上]Deg"
          min-width="160"
          :export-method="
            ({ row }) =>
              formatExportRange(
                row.orbitInclinationAngleLower,
                row.orbitInclinationAngleUpper,
                '-'
              )
          "
        >
          <template #default="{ row }">
            [{{ row.orbitInclinationAngleLower }} -
            {{ row.orbitInclinationAngleUpper }}]
          </template>
        </vxe-column>
        <vxe-column
          title="是否启用"
          field="enableFlag"
          min-width="90"
          fixed="right"
          :export-method="({ row }) => (row.enableFlag ? '是' : '否')"
        >
          <template #default="{ row }">
            <div class="flex items-center justify-center" @click.stop>
              <el-switch
                v-if="hasAuth('是否启用升交点赤经配置', route)"
                v-model="row.enableFlag"
                :loading="toggleLoadingId === row.id"
                :before-change="() => handleToggleEnable(row)"
                inline-prompt
                active-text=""
                inactive-text=""
                style="
                  --el-switch-on-color: #67c23a;
                  --el-switch-off-color: #f56c6c;
                "
              />
              <span
                v-else
                :style="{ color: row.enableFlag ? '#67c23a' : '#f56c6c' }"
              >
                {{ row.enableFlag ? '是' : '否' }}
              </span>
            </div>
          </template>
        </vxe-column>
        <vxe-column title="操作" min-width="120" fixed="right">
          <template #default="{ row }">
            <Button
              type="primary"
              link
              @click="handleEdit(row)"
              v-auth="['编辑卫星构型配置', route]"
            >
              编辑
            </Button>
          </template>
        </vxe-column>
      </vxe-table>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <Button type="primary" @click="dialogVisible = false">关闭</Button>
      </span>
    </template>
  </Dialog>

  <!-- 新增/编辑对话框 -->
  <SatelliteConfigurationEditDialog
    ref="editDialogRef"
    :satellite-cascader="satelliteCascader"
    @success="handleQuery(false)"
  />
</template>

<script setup lang="ts">
import { hasAuth } from '@common/directive/vAuth'
import { Download, Plus, Search } from '@element-plus/icons-vue'
import { useElementSize } from '@vueuse/core'
import type { VxeTableInstance } from 'vxe-table'

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { Button, Cascader, Dialog } from '@monorepo/ui'

import type { BSatelliteDegConfig } from '@/api/generated/sat-space-dynamics'
import { useAppStore } from '@/store'
import eventbus from '@/utils/eventbus'
import { satellteRaanConfigApi } from '@/utils/generatedRequest'

import SatelliteConfigurationEditDialog from './SatelliteConfigurationEditDialog.vue'

const app = useAppStore()
const route = useRoute()
const props = defineProps<{
  satelliteCascader?: any[]
}>()

// 对话框相关
const dialogVisible = ref(false)
const loading = ref(false)

// 编辑对话框引用
const editDialogRef =
  ref<InstanceType<typeof SatelliteConfigurationEditDialog>>()

// 表格相关
const satelliteTableRef = ref<VxeTableInstance>()
const raanTableContainerRef = ref<HTMLDivElement>()
const { height: tableHeight } = useElementSize(raanTableContainerRef)

// 卫星选择器数据
const satelliteCascader = ref(app.satelliteGroupCascader)

watch(
  () => props.satelliteCascader,
  (value) => {
    satelliteCascader.value = value?.length ? value : app.satelliteGroupCascader
  },
  { immediate: true }
)

// 级联选择器配置
const cascaderProps = {
  multiple: true,
}

// 筛选条件
const satelliteIds = ref<any[]>([])
const refSatelliteId = ref<any[]>([])
const refVirSatelliteId = ref<any[]>([])
const orbitHeightThreshold = ref<number | undefined>(undefined)
const localTimeDnUpper = ref<string | undefined>(undefined)
const localTimeDnDown = ref<string | undefined>(undefined)
const orbitAvgHeightUpper = ref<number | undefined>(undefined)
const orbitAvgHeightLower = ref<number | undefined>(undefined)
const orbitApogeeHeightUpper = ref<number | undefined>(undefined)
const orbitApogeeHeightLower = ref<number | undefined>(undefined)
const orbitEccentricityUpper = ref<number | undefined>(undefined)
const orbitEccentricityLower = ref<number | undefined>(undefined)
const orbitArgLatitudeAngleUpper = ref<number | undefined>(undefined)
const orbitArgLatitudeAngleLower = ref<number | undefined>(undefined)
const orbitInclinationAngleUpper = ref<number | undefined>(undefined)
const orbitInclinationAngleLower = ref<number | undefined>(undefined)

// 表格数据
const raanConfigList = ref<BSatelliteDegConfig[]>([])
const toggleLoadingId = ref<string>()

const formatExportRange = (
  lower: string | number | undefined,
  upper: string | number | undefined,
  separator: ',' | '-'
) => {
  const normalizeExportValue = (value: string | number | undefined) => {
    if (value === null || value === undefined) {
      return ''
    }
    const text = String(value).trim()
    if (!text || text === 'undefined' || text === 'null') {
      return '[,]'
    }
    return text
  }

  const left = normalizeExportValue(lower)
  const right = normalizeExportValue(upper)

  if (!left && !right) {
    return '[,]'
  }
  return separator === ',' ? `[${left} , ${right}]` : `[${left} - ${right}]`
}

// 切换启用状态
const handleToggleEnable = async (row: BSatelliteDegConfig) => {
  if (!row.id) {
    ElMessage.error('配置ID不存在')
    return false
  }

  const enableFlag = !row.enableFlag
  toggleLoadingId.value = row.id

  try {
    const { data } =
      await satellteRaanConfigApi.satellteRaanConfigControllerToggleEnable({
        id: row.id,
        enableFlag,
      })

    if (data.status) {
      ElMessage.success(enableFlag ? '已启用' : '已禁用')
      if (enableFlag) {
        raanConfigList.value.forEach((item) => {
          if (item.satelliteId === row.satelliteId && item.id !== row.id) {
            item.enableFlag = false
          }
        })
      }
      return true
    }

    ElMessage.error(data.msg || '操作失败')
    return false
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
    return false
  } finally {
    toggleLoadingId.value = undefined
  }
}

// 打开对话框
const openDialog = async () => {
  dialogVisible.value = true
  raanConfigList.value = []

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
  localTimeDnUpper.value = undefined
  localTimeDnDown.value = undefined
  orbitAvgHeightUpper.value = undefined
  orbitAvgHeightLower.value = undefined
  orbitApogeeHeightUpper.value = undefined
  orbitApogeeHeightLower.value = undefined
  orbitEccentricityUpper.value = undefined
  orbitEccentricityLower.value = undefined
  orbitArgLatitudeAngleUpper.value = undefined
  orbitArgLatitudeAngleLower.value = undefined
  orbitInclinationAngleUpper.value = undefined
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
        localTimeDnUpper: localTimeDnUpper.value,
        localTimeDnDown: localTimeDnDown.value,
        orbitAvgHeightUpper: orbitAvgHeightUpper.value,
        orbitAvgHeightLower: orbitAvgHeightLower.value,
        orbitApogeeHeightUpper: orbitApogeeHeightUpper.value,
        orbitApogeeHeightLower: orbitApogeeHeightLower.value,
        orbitEccentricityUpper: orbitEccentricityUpper.value,
        orbitEccentricityLower: orbitEccentricityLower.value,
        orbitArgLatitudeAngleUpper: orbitArgLatitudeAngleUpper.value,
        orbitArgLatitudeAngleLower: orbitArgLatitudeAngleLower.value,
        orbitInclinationAngleUpper: orbitInclinationAngleUpper.value,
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
  const fileName = `卫星构型配置_${new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').split('.')[0]}`
  satelliteTableRef.value?.exportData({
    filename: fileName,
    type: 'csv',
    original: true,
    data: raanConfigList.value,
    columnFilterMethod: ({ column }) => {
      return column.type !== 'seq' && column.title !== '操作'
    },
  })
}

// 新增
const handleAdd = () => {
  editDialogRef.value?.openAdd()
}

// 编辑行
const handleEdit = (row: BSatelliteDegConfig) => {
  editDialogRef.value?.openEdit(row)
}

// 卫星选择变更时自动刷新
watch([satelliteIds, refSatelliteId, refVirSatelliteId], () => {
  if (dialogVisible.value) {
    handleQuery(false)
  }
})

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
        width: 100px;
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
