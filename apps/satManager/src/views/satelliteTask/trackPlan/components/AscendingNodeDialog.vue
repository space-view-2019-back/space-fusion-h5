<template>
  <Dialog
    title="升交点赤经配置"
    v-model:visible="dialogVisible"
    width="90%"
    :before-close="handleClose"
    destroy-on-close
    class="ascending-node-dialog"
  >
    <div class="ascending-node-config">
      <!-- 标题栏 -->
      <div class="title-bar">
        <Button type="primary" @click="handleAddData">新增数据</Button>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper">
        <vxe-table
          ref="tableRef"
          :data="tableData"
          :row-config="{ isHover: true, useKey: true, keyField: 'rowId' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          :scroll-x="{ enabled: true }"
          align="center"
          border="full"
          :edit-config="{ trigger: 'click', mode: 'cell' }"
          max-height="500"
        >
          <!-- 斜线表头列 -->
          <vxe-column field="rowHeader" width="200">
            <template #header>
              <div class="diagonal-cell">
                <div class="diagonal-top">
                  备选
                  <br />
                  基准星
                </div>
                <div class="diagonal-bottom">本星</div>
              </div>
            </template>
            <template #default="{ row }">
              <span class="font-normal">{{ row.rowHeader }}</span>
            </template>
          </vxe-column>

          <!-- 动态基准星列 -->
          <vxe-column
            v-for="col in dynamicColumns"
            :key="col.field"
            :field="col.field"
            :title="col.title"
            min-width="200"
            :edit-render="{ name: 'input' }"
          >
            <template #default="{ row }">
              <div v-if="row[col.field] !== undefined" class="cell-content">
                <span class="cell-text">{{ row[col.field] }}</span>
                <Button
                  type="danger"
                  link
                  size="small"
                  class="delete-btn"
                  @click.stop="
                    handleDeleteCell(col.satelliteId, row.refSatelliteId)
                  "
                >
                  删除
                </Button>
              </div>
              <span v-else class="ellipsis">…</span>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose">取 消</Button>
        <Button type="primary" @click="handleSave">保 存</Button>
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
      label-width="120px"
      label-position="right"
    >
      <el-form-item label="本星ID" prop="satelliteId">
        <Input v-model="addForm.satelliteId" placeholder="请输入本星ID" />
      </el-form-item>
      <el-form-item label="备选基准星ID" prop="refSatelliteId">
        <Input
          v-model="addForm.refSatelliteId"
          placeholder="请输入备选基准星ID"
        />
      </el-form-item>
      <el-form-item label="ΔΩref值" prop="value">
        <Input v-model="addForm.value" placeholder="请输入ΔΩref值" />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleAddDialogClose">取 消</Button>
        <Button type="primary" @click="handleAddConfirm">确 定</Button>
      </span>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

import type { FormInstance, FormRules } from 'element-plus'
import { ElMessageBox } from 'element-plus'

import { Button, Dialog, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

// 数据项类型定义
interface DataItem {
  id: string
  satelliteId: string
  satelliteName: string
  refSatelliteId: string
  refSatelliteName: string
  value: string
}

// 表格行数据类型
interface TableRow {
  rowId: string
  rowHeader: string
  refSatelliteId: string
  refSatelliteName: string
  [key: string]: string | undefined
}

// 动态列配置类型
interface DynamicColumn {
  field: string
  title: string
  satelliteId: string
  satelliteName: string
}

// 生成单元格显示内容
const generateCellContent = (
  satelliteId: string,
  refSatelliteId: string,
  value: string
): string => {
  return `ΔΩref(${satelliteId},${refSatelliteId})=${value}`
}

const dialogVisible = ref(false)

// 数据列表 - 使用 ref 以支持响应式更新
const dataList = ref<DataItem[]>([
  {
    id: '1',
    satelliteId: '1',
    satelliteName: 'SATE1',
    refSatelliteId: 's1',
    refSatelliteName: 'SATE01',
    value: '2.0',
  },
  {
    id: '2',
    satelliteId: '2',
    satelliteName: 'SATE2',
    refSatelliteId: 's1',
    refSatelliteName: 'SATE01',
    value: '3.1',
  },
  {
    id: '3',
    satelliteId: 'j',
    satelliteName: 'SATE3',
    refSatelliteId: 's1',
    refSatelliteName: 'SATE01',
    value: '1.5',
  },
  {
    id: '4',
    satelliteId: '1',
    satelliteName: 'SATE1',
    refSatelliteId: 'sk',
    refSatelliteName: 'SATE02',
    value: '4.2',
  },
  {
    id: '5',
    satelliteId: '2',
    satelliteName: 'SATE2',
    refSatelliteId: 'sk',
    refSatelliteName: 'SATE02',
    value: '5.3',
  },
  {
    id: '6',
    satelliteId: 'j',
    satelliteName: 'SATE3',
    refSatelliteId: 'sk',
    refSatelliteName: 'SATE02',
    value: '0.8',
  },
])

// 表格引用
const tableRef = ref()

// 提取唯一基准星（列）- 本星
const baseSatellites = computed(() => {
  const map = new Map<string, { satelliteId: string; satelliteName: string }>()
  dataList.value.forEach((item) => {
    if (!map.has(item.satelliteId)) {
      map.set(item.satelliteId, {
        satelliteId: item.satelliteId,
        satelliteName: item.satelliteName,
      })
    }
  })
  return Array.from(map.values())
})

// 提取唯一非基准星（行）- 备选基准星
const refSatellites = computed(() => {
  const map = new Map<
    string,
    { refSatelliteId: string; refSatelliteName: string }
  >()
  dataList.value.forEach((item) => {
    if (!map.has(item.refSatelliteId)) {
      map.set(item.refSatelliteId, {
        refSatelliteId: item.refSatelliteId,
        refSatelliteName: item.refSatelliteName,
      })
    }
  })
  return Array.from(map.values())
})

// 动态列配置
const dynamicColumns = computed<DynamicColumn[]>(() => {
  return baseSatellites.value.map((sat) => ({
    field: `sat_${sat.satelliteId}`,
    title: `${sat.satelliteName} (${sat.satelliteId})`,
    satelliteId: sat.satelliteId,
    satelliteName: sat.satelliteName,
  }))
})

// 表格数据 - 使用 ref 以支持编辑
const tableData = ref<TableRow[]>([])

// 初始化表格数据
const initTableData = () => {
  tableData.value = refSatellites.value.map((refSat, rowIndex) => {
    const row: TableRow = {
      rowId: `row_${rowIndex}`,
      rowHeader: `${refSat.refSatelliteName} (${refSat.refSatelliteId})`,
      refSatelliteId: refSat.refSatelliteId,
      refSatelliteName: refSat.refSatelliteName,
    }

    // 填充每个基准星列的值 - 存储完整的单元格内容
    baseSatellites.value.forEach((baseSat) => {
      const matchData = dataList.value.find(
        (item) =>
          item.satelliteId === baseSat.satelliteId &&
          item.refSatelliteId === refSat.refSatelliteId
      )
      if (matchData) {
        row[`sat_${baseSat.satelliteId}`] = generateCellContent(
          baseSat.satelliteId,
          refSat.refSatelliteId,
          matchData.value
        )
      } else {
        row[`sat_${baseSat.satelliteId}`] = undefined
      }
    })

    return row
  })
}

// 打开对话框
const openDialog = () => {
  initTableData()
  dialogVisible.value = true
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

// 保存操作
const handleSave = () => {
  console.log('保存数据:', tableData.value)
  console.log('原始数据列表:', dataList.value)
  // TODO: 调用保存接口
  handleClose()
}

// ========== 新增数据功能 ==========
const addDialogVisible = ref(false)
const formRef = ref<FormInstance>()

// 新增表单数据
const addForm = reactive({
  satelliteId: '',
  satelliteName: '',
  refSatelliteId: '',
  refSatelliteName: '',
  value: '',
})

// 表单验证规则
const formRules: FormRules = {
  satelliteId: [{ required: true, message: '请输入本星ID', trigger: 'blur' }],
  satelliteName: [
    { required: true, message: '请输入本星名称', trigger: 'blur' },
  ],
  refSatelliteId: [
    { required: true, message: '请输入备选基准星ID', trigger: 'blur' },
  ],
  refSatelliteName: [
    { required: true, message: '请输入备选基准星名称', trigger: 'blur' },
  ],
  value: [{ required: true, message: '请输入ΔΩref值', trigger: 'blur' }],
}

// 打开新增对话框
const handleAddData = () => {
  // 重置表单
  Object.assign(addForm, {
    satelliteId: '',
    satelliteName: '',
    refSatelliteId: '',
    refSatelliteName: '',
    value: '',
  })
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

  // 生成新数据项
  const newItem: DataItem = {
    id: Date.now().toString(),
    satelliteId: addForm.satelliteId,
    satelliteName: addForm.satelliteName,
    refSatelliteId: addForm.refSatelliteId,
    refSatelliteName: addForm.refSatelliteName,
    value: addForm.value,
  }

  // 添加到数据列表
  dataList.value.push(newItem)

  // 重新渲染表格
  initTableData()

  // 关闭新增对话框
  handleAddDialogClose()
}

// 删除单元格数据
const handleDeleteCell = async (
  satelliteId: string,
  refSatelliteId: string
) => {
  try {
    await ElMessageBox.confirm('确定删除该数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    // 根据 satelliteId 和 refSatelliteId 找到对应数据并删除
    const index = dataList.value.findIndex(
      (item) =>
        item.satelliteId === satelliteId &&
        item.refSatelliteId === refSatelliteId
    )
    if (index > -1) {
      dataList.value.splice(index, 1)
      // 重新渲染表格
      initTableData()
    }
  } catch {
    // 用户取消删除，不做任何操作
  }
}

// 监听打开事件
onMounted(() => {
  eventbus.$on('openAscendingNodeDialog', openDialog)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off('openAscendingNodeDialog')
})
</script>

<style lang="scss" scoped>
.ascending-node-dialog {
  :deep(.el-dialog__body) {
    height: calc(70vh - 120px);
  }
  .ascending-node-config {
    padding: 20px;
    height: 100%;

    .title-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .table-wrapper {
      overflow: auto;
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

    // 单元格内容样式
    .cell-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 14px;

      .cell-text {
        flex: 1;
        text-align: left;
      }

      .delete-btn {
        flex-shrink: 0;
        opacity: 0.7;

        &:hover {
          opacity: 1;
        }
      }
    }

    .ellipsis {
      color: #999;
    }
  }
}
</style>
