<template>
  <Dialog
    title="部署参数配置"
    v-model:visible="dialogVisible"
    width="90%"
    :before-close="handleClose"
    destroy-on-close
    class="deployment-params-dialog"
  >
    <div class="deployment-params-config">
      <!-- 标题栏 -->
      <div class="title-bar">
        <Input
          v-model="searchKeyword"
          class="w-[240px]!"
          placeholder="请输入卫星编号"
          clearable
        />
        <Button type="primary" @click="handleAddData">新 增</Button>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper">
        <vxe-table
          ref="tableRef"
          :data="tableData"
          :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
          :scroll-y="{ enabled: true, gt: 20 }"
          align="center"
          border="inner"
          :loading="tableLoading"
          max-height="500"
        >
          <vxe-column type="seq" title="序号" width="70" />
          <vxe-column field="satelliteCode" title="卫星编号" min-width="120" />
          <vxe-column
            field="toleranceThreshold"
            title="容差阈值(°)"
            min-width="120"
          />
          <vxe-column
            field="firstControlMinOrbit"
            title="轨控自主规划首控最小圈号"
            min-width="200"
          />
          <vxe-column
            field="autoOrbitControlDuration"
            title="自主轨控规划时长(天)"
            min-width="160"
          />
          <vxe-column
            field="emergencyReportCycle"
            title="应急报送周期(小时)"
            min-width="160"
          />
          <vxe-column title="操作" width="150" fixed="right">
            <template #default="{ row }">
              <Button type="primary" link size="small" @click="handleEdit(row)">
                编辑
              </Button>
              <Button
                type="danger"
                link
                size="small"
                @click="handleDelete(row)"
              >
                删除
              </Button>
            </template>
          </vxe-column>
        </vxe-table>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <Button @click="handleClose">关 闭</Button>
      </span>
    </template>
  </Dialog>

  <!-- 新增/编辑数据对话框 -->
  <el-dialog
    v-model="addDialogVisible"
    :title="isEdit ? '编辑部署参数' : '新增部署参数'"
    width="500px"
    :before-close="handleAddDialogClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="addForm"
      :rules="formRules"
      label-width="180px"
      label-position="right"
    >
      <el-form-item label="卫星编号" prop="satelliteCode">
        <el-input
          v-model="addForm.satelliteCode"
          placeholder="请输入卫星编号"
        />
      </el-form-item>
      <el-form-item label="容差阈值(°)" prop="toleranceThreshold">
        <el-input-number
          v-model="addForm.toleranceThreshold"
          :precision="2"
          :min="0"
          placeholder="请输入容差阈值"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="轨控自主规划首控最小圈号"
        prop="firstControlMinOrbit"
      >
        <el-input-number
          v-model="addForm.firstControlMinOrbit"
          :min="0"
          placeholder="请输入最小圈号"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item
        label="自主轨控规划时长(天)"
        prop="autoOrbitControlDuration"
      >
        <el-input-number
          v-model="addForm.autoOrbitControlDuration"
          :min="0"
          placeholder="请输入规划时长"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="应急报送周期(小时)" prop="emergencyReportCycle">
        <el-input-number
          v-model="addForm.emergencyReportCycle"
          :min="0"
          placeholder="请输入报送周期"
          style="width: 100%"
        />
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

import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

import { Button, Dialog, Input } from '@monorepo/ui'

import eventbus from '@/utils/eventbus'

// 表格数据类型
interface DeploymentParams {
  id: string
  satelliteCode: string // 卫星编号
  toleranceThreshold: number // 容差阈值(°)
  firstControlMinOrbit: number // 轨控自主规划首控最小圈号
  autoOrbitControlDuration: number // 自主轨控规划时长(天)
  emergencyReportCycle: number // 应急报送周期(小时)
}

const dialogVisible = ref(false)
const tableLoading = ref(false)
const searchKeyword = ref('')

// 原始数据
const sourceData = ref<DeploymentParams[]>([
  {
    id: '1',
    satelliteCode: 'SAT001',
    toleranceThreshold: 0.5,
    firstControlMinOrbit: 10,
    autoOrbitControlDuration: 7,
    emergencyReportCycle: 24,
  },
  {
    id: '2',
    satelliteCode: 'SAT002',
    toleranceThreshold: 0.8,
    firstControlMinOrbit: 15,
    autoOrbitControlDuration: 14,
    emergencyReportCycle: 12,
  },
  {
    id: '3',
    satelliteCode: 'SAT003',
    toleranceThreshold: 0.3,
    firstControlMinOrbit: 8,
    autoOrbitControlDuration: 5,
    emergencyReportCycle: 6,
  },
])

// 过滤后的表格数据
const tableData = computed(() => {
  if (!searchKeyword.value.trim()) {
    return sourceData.value
  }
  return sourceData.value.filter((item) =>
    item.satelliteCode
      .toLowerCase()
      .includes(searchKeyword.value.trim().toLowerCase())
  )
})

// 打开对话框
const openDialog = () => {
  dialogVisible.value = true
}

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false
}

// 保存操作
const handleSave = () => {
  console.log('保存部署参数配置:', sourceData.value)
  handleClose()
}

// ========== 新增/编辑功能 ==========
const addDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref('')

// 表单数据
const addForm = reactive({
  satelliteCode: '',
  toleranceThreshold: undefined as number | undefined,
  firstControlMinOrbit: undefined as number | undefined,
  autoOrbitControlDuration: undefined as number | undefined,
  emergencyReportCycle: undefined as number | undefined,
})

// 表单验证规则
const formRules: FormRules = {
  satelliteCode: [
    { required: true, message: '请输入卫星编号', trigger: 'blur' },
  ],
  toleranceThreshold: [
    { required: true, message: '请输入容差阈值', trigger: 'blur' },
  ],
  firstControlMinOrbit: [
    { required: true, message: '请输入首控最小圈号', trigger: 'blur' },
  ],
  autoOrbitControlDuration: [
    { required: true, message: '请输入规划时长', trigger: 'blur' },
  ],
  emergencyReportCycle: [
    { required: true, message: '请输入报送周期', trigger: 'blur' },
  ],
}

// 重置表单
const resetForm = () => {
  Object.assign(addForm, {
    satelliteCode: '',
    toleranceThreshold: undefined,
    firstControlMinOrbit: undefined,
    autoOrbitControlDuration: undefined,
    emergencyReportCycle: undefined,
  })
  editingId.value = ''
  isEdit.value = false
}

// 打开新增对话框
const handleAddData = () => {
  resetForm()
  addDialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: DeploymentParams) => {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(addForm, {
    satelliteCode: row.satelliteCode,
    toleranceThreshold: row.toleranceThreshold,
    firstControlMinOrbit: row.firstControlMinOrbit,
    autoOrbitControlDuration: row.autoOrbitControlDuration,
    emergencyReportCycle: row.emergencyReportCycle,
  })
  addDialogVisible.value = true
}

// 关闭新增/编辑对话框
const handleAddDialogClose = () => {
  addDialogVisible.value = false
  formRef.value?.resetFields()
  resetForm()
}

// 确认新增/编辑
const handleAddConfirm = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (isEdit.value) {
    // 编辑模式
    const index = sourceData.value.findIndex(
      (item) => item.id === editingId.value
    )
    if (index !== -1) {
      sourceData.value[index] = {
        id: editingId.value,
        satelliteCode: addForm.satelliteCode,
        toleranceThreshold: addForm.toleranceThreshold!,
        firstControlMinOrbit: addForm.firstControlMinOrbit!,
        autoOrbitControlDuration: addForm.autoOrbitControlDuration!,
        emergencyReportCycle: addForm.emergencyReportCycle!,
      }
    }
    ElMessage.success('编辑成功')
  } else {
    // 新增模式
    const newItem: DeploymentParams = {
      id: Date.now().toString(),
      satelliteCode: addForm.satelliteCode,
      toleranceThreshold: addForm.toleranceThreshold!,
      firstControlMinOrbit: addForm.firstControlMinOrbit!,
      autoOrbitControlDuration: addForm.autoOrbitControlDuration!,
      emergencyReportCycle: addForm.emergencyReportCycle!,
    }
    sourceData.value.push(newItem)
    ElMessage.success('新增成功')
  }

  handleAddDialogClose()
}

// 删除操作
const handleDelete = (row: DeploymentParams) => {
  ElMessageBox.confirm(
    `确定删除卫星编号为 "${row.satelliteCode}" 的配置吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      const index = sourceData.value.findIndex((item) => item.id === row.id)
      if (index !== -1) {
        sourceData.value.splice(index, 1)
      }
      ElMessage.success('删除成功')
    })
    .catch(() => {
      // 取消删除
    })
}

// 监听打开事件
onMounted(() => {
  eventbus.$on('openDeploymentParamsDialog', openDialog)
})

// 组件卸载时取消订阅
onBeforeUnmount(() => {
  eventbus.$off('openDeploymentParamsDialog')
})
</script>

<style lang="scss" scoped>
.deployment-params-dialog {
  :deep(.el-dialog__body) {
    height: calc(70vh - 120px);
  }

  .deployment-params-config {
    padding: 20px;
    height: 100%;

    .title-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }

    .table-wrapper {
      overflow: auto;
    }
  }
}
</style>
