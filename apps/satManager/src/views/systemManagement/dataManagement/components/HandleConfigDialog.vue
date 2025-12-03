<template>
  <el-dialog title="数据处理配置" v-model="visible" width="50%" append-to-body>
    <el-form label-width="180px" label-suffix="：">
      <el-form-item required label="处理方式">
        <el-select
          v-model="form.handleType"
          placeholder="请选择数据处理方式"
          @change="onHandleTypeChange"
        >
          <el-option
            v-for="item in configOptions"
            :key="item.name"
            :label="item.name"
            :value="item.name"
          />
        </el-select>
      </el-form-item>

      <template v-if="selectedConfig && selectedConfig.options">
        <template v-for="option in selectedConfig.options" :key="option.name">
          <el-form-item required :label="option.name">
            <HandleConfigComponentAdapter
              :key="`${openUniqueId}_${taskData?.id}_${option.name}`"
              :component="option.component"
              v-model:value="option.selected"
              :options="option.options"
            />
          </el-form-item>
        </template>
      </template>
    </el-form>

    <template #footer>
      <span>
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="handleTaskData">确 定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { reactive, ref } from 'vue'

import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElMessage,
  ElOption,
  ElSelect,
} from 'element-plus'

import TaskDataModel from '@/api/sat-basic/TaskDataModel'

import HandleConfigComponentAdapter from './HandleConfigComponentAdapter.vue'

const visible = ref(false)
const taskData = ref<any>(null)
const openUniqueId = ref('')
const form = reactive({
  handleType: '',
})
const selectedConfig = ref<any>({})
const configOptions = ref<any[]>([])

const open = (data: any, options: any[]) => {
  taskData.value = data
  configOptions.value = options
  openUniqueId.value = Date.now().toString()

  // Default select first
  if (configOptions.value.length > 0) {
    selectedConfig.value = configOptions.value[0]
    form.handleType = selectedConfig.value.name
    if (taskData.value) {
      selectedConfig.value.selected = [taskData.value.id]
    }
  }

  visible.value = true
}

const onHandleTypeChange = (value: string) => {
  const found = configOptions.value.find((config) => config.name === value)
  if (found) {
    selectedConfig.value = cloneDeep(found)
    if (taskData.value) {
      selectedConfig.value.selected = [taskData.value.id]
    }
  }
}

const handleTaskData = async () => {
  if (!selectedConfig.value) return
  try {
    const res = await TaskDataModel.handleTaskData(selectedConfig.value)
    if (res.status) {
      ElMessage.success('任务数据处理已开始！')
      visible.value = false
    }
  } catch (error) {
    console.error(error)
  }
}

defineExpose({
  open,
})
</script>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  display: flex;
  justify-content: center;
  width: 100%;

  .el-form {
    width: 92%;

    .el-form-item__content {
      margin-left: 200px !important;
      width: 300px;

      .el-input {
        width: 300px;
      }
    }
  }
}
</style>
