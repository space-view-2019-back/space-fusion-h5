<template>
  <el-dialog title="数据处理配置" v-model="visible" width="50%" append-to-body>
    <el-form label-width="180px" label-suffix="：">
      <template v-for="(option, index) in configOptions" :key="index">
        <el-form-item required :label="option.name">
          <HandleConfigComponentAdapter
            :readonly="true"
            :component="option.component"
            v-model:value="option.selected"
            :options="option.options"
          />
        </el-form-item>
      </template>
    </el-form>
  </el-dialog>
</template>

<script setup lang="ts">
import { cloneDeep } from 'lodash-es'

import { ref } from 'vue'

import { ElDialog, ElForm, ElFormItem } from 'element-plus'

import HandleConfigComponentAdapter from './HandleConfigComponentAdapter.vue'

const visible = ref(false)
const configOptions = ref<any[]>([])

const open = (options: any[]) => {
  configOptions.value = cloneDeep(options)
  visible.value = true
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
