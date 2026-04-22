<template>
  <Dialog
    v-model:visible="dialogVisible"
    width="90%"
    :before-close="handleClose"
    destroy-on-close
    class="satellite-formation-param-dialog"
  >
    <template #header>
      <div class="text-lg">{{ title }}</div>
    </template>
    <div class="formation-param-config">
      <!-- 标题栏 -->
      <div class="title-bar">
        <!-- <Button
          type="primary"
          @click="handleAddData"
          v-auth="['新增或修改卫星相对参数', route]"
        >
          新增数据 -->
        <Button
          type="primary"
          @click="handleAddData(false)"
          v-auth="['新增或修改卫星相对参数', route]"
        >
          新增本星配置
        </Button>
        <Button
          type="primary"
          @click="handleAddData(true)"
          v-auth="['新增或修改卫星相对参数', route]"
        >
          新增基准星配置
        </Button>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper" ref="tableContainer">
        <vxe-table
          ref="tableRef"
          :data="tableData"
          :row-config="{ isHover: true, useKey: true, keyField: 'rowId' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          :scroll-x="{ enabled: true }"
          align="center"
          border="full"
          :edit-config="{ trigger: 'click', mode: 'cell' }"
          :height="height"
          :loading="tableLoading"
        >
          <!-- 斜线表头列 -->
          <vxe-column field="rowHeader" width="200">
            <template #header>
              <div class="diagonal-cell">
                <div class="diagonal-top">备选基准星</div>
                <div class="diagonal-bottom">
                  <br />
                  本星
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <span class="font-normal">{{ row.rowHeader }}</span>
              <Button
                @click.stop="handleBatchDelConfirm(row, false)"
                class="ml-2"
                size="small"
                link
                type="danger"
                v-auth="['删除卫星相对参数', route]"
              >
                删除
              </Button>
            </template>
          </vxe-column>

          <!-- 动态基准星列 -->
          <vxe-column
            v-for="col in dynamicColumns"
            :key="col.field"
            :field="col.field"
            min-width="200"
            :edit-render="{}"
            :edit-config="{ showIcon: false }"
          >
            <template #header>
              <div class="flex items-center justify-center">
                <div>{{ col.title }}</div>
                <Button
                  @click.stop="handleBatchDelConfirm(col, true)"
                  class="ml-2"
                  size="small"
                  link
                  type="danger"
                  v-auth="['删除卫星相对参数', route]"
                >
                  删除
                </Button>
              </div>
            </template>
            <template #default="{ row }">
              <span v-if="row[col.field] !== undefined">
                <span>{{ row[col.field] }}</span>
                <!-- <Button
                  @click.stop="handleDelConfirm(row, col)"
                  class="ml-2"
                  size="small"
                  link
                  type="danger"
                  v-auth="['删除卫星相对参数', route]"
                >
                  删除
                </Button> -->
              </span>
              <span v-else class="text-gray-400">-</span>
            </template>
            <template #edit="{ row }">
              <InputNumber
                v-if="hasAuth('新增或修改卫星相对参数', route)"
                v-model="row[col.field]"
                :min="-360"
                :max="360"
                :precision="4"
                :step="1"
                size="default"
                placeholder="请输入值"
                @change="handleCellEdit(row, col)"
              />
              <span v-else>{{ row[col.field] }}</span>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <Button type="primary" @click="handleSave">关 闭</Button>
      </span>
    </template>
  </Dialog>

  <!-- 新增数据对话框 -->
  <el-dialog
    v-model="addDialogVisible"
    title="新增数据"
    width="500px"
    :before-close="handleAddDialogClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="addForm"
      :rules="formRules"
      label-width="80px"
      label-position="left"
      size="default"
      class="px-[24px]"
    >
      <el-form-item label="卫星" prop="satelliteId">
        <SelectV2
          v-model="addForm.satelliteId"
          :options="satelliteOptions"
          clearable
          filterable
          placeholder="请选择卫星"
          class="w-full"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleAddDialogClose">取 消</Button>
        <Button
          type="primary"
          :loading="submitLoading"
          @click="handleAddConfirm"
        >
          确 定
        </Button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { hasAuth } from '@common/directive/vAuth'
import { useElementSize } from '@vueuse/core'

import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import { useRoute } from 'vue-router'

import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'

import { Button, Dialog, InputNumber, SelectV2 } from '@monorepo/ui'

import type {
  BatchSatelliteFormationParamDTO,
  SaveSatelliteFormationParamDTO,
} from '@/api/generated/sat-space-dynamics'
import { SaveSatelliteFormationParamDTOTypeEnum } from '@/api/generated/sat-space-dynamics'
import eventbus from '@/utils/eventbus'
import { satelliteFormationParamApi } from '@/utils/generatedRequest'

const route = useRoute()

// Props 定义
interface Props {
  title: string // 对话框标题
  type: SaveSatelliteFormationParamDTOTypeEnum // 数据类型
  eventName: string // eventbus 事件名
}

const props = withDefaults(defineProps<Props>(), {
  title: '配置',
})

// 卫星选项类型
interface SatelliteOption {
  catalogNumber: string
  cnName: string
  error: boolean
  id: string
  outAssistData: boolean
  robotCount: string
  stationCount: string
  label: string
  value: string
}

// 数据项类型定义
interface DataItem {
  id: string
  satelliteId: string
  satelliteName: string
  refSatelliteId: string
  refSatelliteName: string
  value: number
}

// 表格行数据类型
interface TableRow {
  rowId: string
  rowHeader: string
  satelliteId: string // 本星ID（行标识）
  satelliteName: string
  [key: string]: string | undefined | number
}

// 动态列配置类型
interface DynamicColumn {
  field: string
  title: string
  satelliteId: string
  satelliteName: string
}

const dialogVisible = ref(false)
const tableContainer = ref<HTMLElement>()
const { height } = useElementSize(tableContainer)
// 卫星选项列表
const satelliteOptions = ref<SatelliteOption[]>([])
const satelliteIdNameMap = ref<Record<string, string>>({})
const satelliteIdCatalogMap = ref<Record<string, string>>({})

// 获取卫星列表
const fetchSatelliteList = async () => {
  try {
    const response: any =
      await satelliteFormationParamApi.satelliteFormationParamControllerSatelliteList(
        {}
      )
    if (response.data.status && response.data.info) {
      satelliteOptions.value = response.data.info.map((e: any) => {
        satelliteIdNameMap.value[e.id] = e.cnName
        satelliteIdCatalogMap.value[e.id] = e.catalogNumber
        return {
          ...e,
          label: e.cnName!,
          value: e.id!,
        }
      })
    }
  } catch (error) {
    console.error('获取卫星列表失败:', error)
  }
}

// 数据列表
const dataList = ref<DataItem[]>([])

// 表格加载状态
const tableLoading = ref(false)

// 获取表格数据
const fetchTableData = async () => {
  tableLoading.value = true
  try {
    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerList({
        type: props.type,
      })
    if (res.data?.status && res.data.info) {
      dataList.value = res.data.info.map((item: any) => ({
        id: item.id,
        satelliteId: item.satelliteId,
        satelliteName:
          satelliteIdNameMap.value[item.satelliteId] || item.satelliteId,
        refSatelliteId: item.refSatelliteId,
        refSatelliteName:
          satelliteIdNameMap.value[item.refSatelliteId] || item.refSatelliteId,
        value: item.value,
      }))
    }
  } catch (error) {
    console.error('获取配置数据失败:', error)
  } finally {
    tableLoading.value = false
  }
}

// 提取唯一基准星（列）- 本星
const baseSatellites = computed(() => {
  const map = new Map<
    string,
    { satelliteId: string; satelliteName: string; catalogNumber: string }
  >()
  dataList.value.forEach((item) => {
    if (!map.has(item.satelliteId)) {
      map.set(item.satelliteId, {
        satelliteId: item.satelliteId,
        satelliteName: item.satelliteName,
        catalogNumber: satelliteIdCatalogMap.value[item.satelliteId] || '',
      })
    }
  })
  return Array.from(map.values())
})

// 提取唯一非基准星（行）- 备选基准星
const refSatellites = computed(() => {
  const map = new Map<
    string,
    { refSatelliteId: string; refSatelliteName: string; catalogNumber: string }
  >()
  dataList.value.forEach((item) => {
    if (!map.has(item.refSatelliteId)) {
      map.set(item.refSatelliteId, {
        refSatelliteId: item.refSatelliteId,
        refSatelliteName: item.refSatelliteName,
        catalogNumber: satelliteIdCatalogMap.value[item.refSatelliteId] || '',
      })
    }
  })
  return Array.from(map.values())
})

// 动态列配置 - 列应该是备选基准星
const dynamicColumns = computed<DynamicColumn[]>(() => {
  return refSatellites.value.map((sat) => ({
    field: `ref_${sat.refSatelliteId}`,
    title: `${sat.refSatelliteName}(${sat.catalogNumber || sat.refSatelliteId})`,
    satelliteId: sat.refSatelliteId,
    satelliteName: sat.refSatelliteName,
  }))
})

// 表格数据 - 使用 ref 以支持编辑
const tableData = ref<TableRow[]>([])

// 初始化表格数据 - 行应该是本星
const initTableData = () => {
  tableData.value = baseSatellites.value.map((baseSat, rowIndex) => {
    const row: TableRow = {
      rowId: `row_${rowIndex}`,
      rowHeader: `${baseSat.satelliteName}(${baseSat.catalogNumber || baseSat.satelliteId})`,
      satelliteId: baseSat.satelliteId,
      satelliteName: baseSat.satelliteName,
    }

    // 填充每个备选基准星列的值
    refSatellites.value.forEach((refSat) => {
      const matchData = dataList.value.find(
        (item) =>
          item.satelliteId === baseSat.satelliteId &&
          item.refSatelliteId === refSat.refSatelliteId
      )
      const fieldKey = `ref_${refSat.refSatelliteId}`
      if (matchData) {
        row[fieldKey] = matchData.value
        row[`id_${refSat.refSatelliteId}`] = matchData.id
      } else {
        row[fieldKey] = undefined
        row[`id_${refSat.refSatelliteId}`] = undefined
      }
    })

    return row
  })
}

// 打开对话框
const openDialog = async () => {
  dialogVisible.value = true
  await fetchSatelliteList()
  await fetchTableData()
  initTableData()
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

// 保存操作
const handleSave = () => {
  handleClose()
}

// ========== 新增数据功能 ==========
const addDialogVisible = ref(false)
const formRef = ref<FormInstance>()
const submitLoading = ref(false)

// 新增表单数据
const addForm = reactive({
  satelliteId: '',
  type: SaveSatelliteFormationParamDTOTypeEnum.RELATIVE_RAAN,
  basic: false,
})

// 表单验证规则
const formRules: FormRules = {
  satelliteId: [{ required: true, message: '请选择卫星', trigger: 'change' }],
}

// 打开新增对话框
const handleAddData = (basic: boolean) => {
  Object.assign(addForm, {
    satelliteId: '',
    type: props.type,
    basic: basic,
  })
  fetchSatelliteList()
  addDialogVisible.value = true
}

// 关闭新增对话框
const handleAddDialogClose = () => {
  addDialogVisible.value = false
  formRef.value?.resetFields()
}

// 确认新增
const handleAddConfirm = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const params: BatchSatelliteFormationParamDTO = {
      satelliteId: addForm.satelliteId,
      type: props.type,
      basic: addForm.basic,
    }

    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerBatchSave(
        params
      )
    if (res.data?.status) {
      ElMessage.success('新增成功')
      await fetchTableData()
      initTableData()
      handleAddDialogClose()
      // 通知 SatelliteParamsTab 刷新数据
      eventbus.$emit('refreshFormationParams')
    }
  } catch (error) {
    console.error('新增失败:', error)
    ElMessage.error('新增失败')
  } finally {
    submitLoading.value = false
  }
}

// 单元格编辑保存
const handleCellEdit = async (row: TableRow, col: DynamicColumn) => {
  const newValue = row[col.field]
  if (newValue === void 0 || newValue === null) {
    return
  }

  const refSatelliteId = col.satelliteId
  const satelliteId = row.satelliteId
  const dataId = row[`id_${refSatelliteId}`]

  const originalData = dataList.value.find(
    (item) =>
      item.satelliteId === satelliteId && item.refSatelliteId === refSatelliteId
  )
  const originalValue = originalData?.value || ''

  if (String(originalValue) === String(newValue)) {
    return
  }

  try {
    const params: SaveSatelliteFormationParamDTO = {
      id: dataId as string,
      satelliteId,
      refSatelliteId,
      value: Number(newValue),
      type: props.type,
    }

    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerSaveOrUpdate(
        params
      )
    if (res.data?.status) {
      ElMessage.success('保存成功')
      await fetchTableData()
      initTableData()
      // 通知 SatelliteParamsTab 刷新数据
      eventbus.$emit('refreshFormationParams')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 删除确认
const handleDelConfirm = async (row: TableRow, col: DynamicColumn) => {
  const refSatelliteId = col.satelliteId
  const dataId = row[`id_${refSatelliteId}`] as string

  if (!dataId) {
    ElMessage.warning('未找到数据ID')
    return
  }

  try {
    await ElMessageBox.confirm('确定删除该数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerRemove(
        dataId
      )
    if (res.status) {
      ElMessage.success('删除成功')
      await fetchTableData()
      initTableData()
      // 通知 SatelliteParamsTab 刷新数据
      eventbus.$emit('refreshFormationParams')
    }
  } catch {
    // 用户取消删除
  }
}

const handleBatchDelConfirm = async (
  row: TableRow | DynamicColumn,
  basic: boolean
) => {
  const satelliteId = row.satelliteId
  if (!satelliteId) {
    ElMessage.warning('未找到卫星ID')
    return
  }
  try {
    await ElMessageBox.confirm('确定删除该卫星的所有数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const res =
      await satelliteFormationParamApi.satelliteFormationParamControllerBatchRemove(
        {
          satelliteId: satelliteId,
          type: props.type,
          basic: basic,
        }
      )
    if (res.data?.status) {
      ElMessage.success('批量删除成功')
      await fetchTableData()
      initTableData()
      // 通知 SatelliteParamsTab 刷新数据
      eventbus.$emit('refreshFormationParams')
    }
  } catch (error) {
    console.error('批量删除失败:', error)
  }
}

// 监听打开事件
onMounted(() => {
  eventbus.$on(props.eventName, openDialog)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off(props.eventName)
})
</script>

<style lang="scss" scoped>
.satellite-formation-param-dialog {
  :deep(.el-dialog__body) {
    height: calc(70vh - 120px);
  }
  :deep(.vxe-cell--edit-icon) {
    display: none !important;
  }
  .formation-param-config {
    display: flex;
    flex-direction: column;
    padding: 20px;
    height: 100%;

    .title-bar {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
    }

    .table-wrapper {
      flex: 1;
      min-height: 0;
    }

    // 斜线表头样式
    .diagonal-cell {
      position: relative;
      width: 100%;
      height: 60px;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(
          to top right,
          transparent calc(50% - 1px),
          var(--vxe-ui-table-border-color),
          transparent calc(50% + 1px)
        );
        pointer-events: none;
      }

      .diagonal-top {
        position: absolute;
        top: 5px;
        right: 10px;
        font-size: 14px;
        line-height: 1.2;
      }

      .diagonal-bottom {
        position: absolute;
        bottom: 5px;
        left: 10px;
        font-size: 14px;
      }
    }

    .ellipsis {
      color: #999;
    }
  }
}
</style>
