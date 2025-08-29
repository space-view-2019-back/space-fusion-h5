<template>
  <div>
    <div class="title">基础信息</div>
    <div class="title-desc">创建规则所需要的必要信息</div>
    <Form
      :model="ruleForm"
      :rules="rules"
      ref="ruleForm"
      label-width="100px"
      label-position="left"
      class="demo-ruleForm"
      size="small"
    >
      <FormItem label="指令分类" prop="insType">
        <SelectV2
          v-model="ruleForm.insType"
          placeholder="请选择指令分类"
          @change="changeInsType"
          :options="[
            {
              label: '直接指令',
              value: '直接指令',
            },
            {
              label: '间接指令',
              value: '间接指令',
            },
          ]"
        />
      </FormItem>
      <FormItem label="关联指令" prop="assoIns">
        <SelectV2
          v-model="ruleForm.assoIns"
          placeholder="请选择关联指令"
          @change="changeAssoIns"
          :options="[
            {
              label: 'NS067',
              value: 'NS067',
            },
            {
              label: 'NS068',
              value: 'NS068',
            },
          ]"
        />
      </FormItem>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'

import { Form, FormItem, SelectV2 } from '@monorepo/ui'

const props = withDefaults(
  defineProps<{
    data: any
  }>(),
  {
    data: () => ({}),
  }
)

const ruleForm = ref({
  insType: '',
  assoIns: '',
})

const rules = {
  insType: [{ required: true, message: '请选择指令分类', trigger: 'change' }],
  assoIns: [{ required: true, message: '请选择关联指令', trigger: 'change' }],
}

onMounted(() => {
  ruleForm.value.insType = props.data.instructionId
  ruleForm.value.assoIns = props.data.assoIns
})

const changeInsType = (instructionId: string) => {
  ruleForm.value.insType = instructionId
  props.data.instructionId = instructionId
}
const changeAssoIns = (assoIns: string) => {
  ruleForm.value.assoIns = assoIns
  props.data.assoIns = assoIns
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 16px;
  font-weight: 600;
  font-family:
    'Source Han Sans SC', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei', sans-serif;
  color: #202d40;
}
.title-desc {
  color: #898989;
  font-size: 14px;
  margin-bottom: 24px;
}
.demo-ruleForm {
  padding-right: 20px;
  .el-form-item {
    display: flex;
    flex-direction: column;
    :deep(.el-form-item__content) {
      margin-left: 0 !important;
    }
  }
  :deep(.is-required) {
    .el-form-item__label {
      &::before {
        content: '';
      }
      &::after {
        position: relative;
        left: 2px;
        top: 2px;
        content: '*';
        color: #f56c6c;
      }
    }
  }
  .el-select {
    width: 100%;
  }
}
</style>
