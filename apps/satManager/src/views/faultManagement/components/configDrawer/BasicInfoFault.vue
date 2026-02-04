<template>
  <div>
    <div class="title">基础信息</div>
    <div class="title-desc">创建规则所需要的必要信息</div>
    <Form
      :model="props.preJudge"
      :rules="rules"
      ref="ruleForm"
      label-width="100px"
      label-position="left"
      class="demo-ruleForm"
      size="small"
    >
      <FormItem label="故障编号" prop="errorInfo.code">
        <Input
          v-model="props.preJudge.errorInfo.code"
          placeholder="请输入故障编号"
          clearable
        />
      </FormItem>
      <FormItem label="故障名称" prop="errorInfo.name">
        <Input
          v-model="props.preJudge.errorInfo.name"
          placeholder="请输入故障名称"
          clearable
        />
      </FormItem>
      <FormItem label="故障描述">
        <Input
          type="textarea"
          :rows="2"
          v-model="props.preJudge.errorInfo.description"
          placeholder="请输入..."
          clearable
        />
      </FormItem>
      <FormItem label="故障等级" prop="errorInfo.presetLevel">
        <SelectV2
          v-model="props.preJudge.errorInfo.presetLevel"
          placeholder="请选择故障等级"
          :options="presetLevelOptions"
        />
      </FormItem>
      <FormItem label="责任分系统" prop="errorInfo.mainSystem">
        <SelectV2
          v-model="props.preJudge.errorInfo.mainSystem"
          placeholder="请选择责任分系统"
          :options="mainSystemOptions"
        />
      </FormItem>
      <FormItem label="相关分系统">
        <SelectV2
          multiple
          v-model="relatedSystemArr"
          placeholder="请选择相关分系统"
          :options="relatedSystemOptions"
        />
      </FormItem>

      <FormItem label="校对人员" prop="verifyList">
        <Cascader
          v-model="verifyListArray"
          placeholder="请选择校对人员"
          :props="cascaderProps"
          filterable
          :disabled="readonly"
          style="width: 100%"
          :show-all-levels="false"
          :options="userStore.userList"
        />
      </FormItem>
      <FormItem label="审批人员" prop="applyList">
        <Cascader
          v-model="applyListArray"
          placeholder="请选择校对人员"
          :props="cascaderProps"
          filterable
          :disabled="readonly"
          style="width: 100%"
          :show-all-levels="false"
          :options="userStore.userList"
        />
      </FormItem>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { Cascader, Form, FormItem, Input, SelectV2 } from '@monorepo/ui'

import { useFaultManagementStore, useUserStore } from '@/store'

const FMStore = useFaultManagementStore()
const userStore = useUserStore()
const props = withDefaults(
  defineProps<{
    preJudge: any
  }>(),
  {
    preJudge: () => ({}),
  }
)
const cascaderProps = { multiple: true }
const readonly = computed(() => FMStore.readonly)

const relatedSystemOptions = ref<any[]>([])
const mainSystemOptions = ref<any[]>([])
const presetLevelOptions = ref<any[]>([
  {
    value: 1,
    label: '灾难性故障',
  },
  {
    value: 2,
    label: '关键性故障',
  },
  {
    value: 3,
    label: '非主要故障',
  },
  {
    value: 4,
    label: '轻度故障',
  },
])

const rules = ref<any>({
  'errorInfo.code': [
    { required: true, message: '请输入故障编号', trigger: 'blur' },
  ],
  'errorInfo.name': [
    { required: true, message: '请输入故障名称', trigger: 'blur' },
  ],
  'errorInfo.presetLevel': [
    { required: true, message: '请选择故障等级', trigger: 'change' },
  ],
  'errorInfo.mainSystem': [
    { required: true, message: '请选择责任分系统', trigger: 'change' },
  ],
  verifyList: [
    { required: true, message: '请选择校对人员', trigger: 'change' },
  ],
  applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
})

const userList = computed(() => userStore.userList)
// 之前从卫星里边获取
const getSystemOptions = ref<any[]>([])

const relatedSystemArr = computed({
  get() {
    return props.preJudge.errorInfo?.relatedSystem
      ? props.preJudge.errorInfo.relatedSystem.split(',')
      : []
  },
  set(value: any[]) {
    props.preJudge.errorInfo.relatedSystem = value?.join(',') || ''
  },
})

const verifyListArray = computed({
  get() {
    return props.preJudge.verifyList || []
  },
  set(value: any[]) {
    const list = value.map((e: any) => e[e.length - 1])
    props.preJudge.verifyList = list
  },
})

const applyListArray = computed({
  get() {
    return props.preJudge.applyList || []
  },
  set(value: any[]) {
    const list = value.map((e: any) => e[e.length - 1])
    props.preJudge.applyList = list
  },
})
</script>

<style lang="scss" scoped>
.title {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color);
}
.title-desc {
  color: var(--text-regular);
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
  .el-select {
    width: 100%;
  }
}
</style>
