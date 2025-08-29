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
      <FormItem label="故障编号" prop="code">
        <Input
          v-model="ruleForm.code"
          placeholder="请输入故障编号"
          @input="change($event, 'code')"
          clearable
        />
      </FormItem>
      <FormItem label="故障名称" prop="name">
        <Input
          v-model="ruleForm.name"
          placeholder="请输入故障名称"
          @input="change($event, 'name')"
          clearable
        />
      </FormItem>
      <FormItem label="故障描述" prop="description">
        <Input
          type="textarea"
          :rows="2"
          v-model="ruleForm.description"
          @input="change($event, 'description')"
          placeholder="请输入..."
          clearable
        />
      </FormItem>
      <FormItem label="故障等级" prop="presetLevel">
        <SelectV2
          v-model="ruleForm.presetLevel"
          @change="change($event, 'presetLevel')"
          placeholder="请选择故障等级"
          :options="presetLevelOptions"
        />
      </FormItem>
      <FormItem label="责任分系统" prop="mainSystem">
        <SelectV2
          v-model="ruleForm.mainSystem"
          @change="change($event, 'mainSystem')"
          placeholder="请选择责任分系统"
          :options="mainSystemOptions"
        />
      </FormItem>
      <FormItem label="相关分系统">
        <SelectV2
          multiple
          v-model="relatedSystemArr"
          @change="changeRelatedSystem"
          placeholder="请选择相关分系统"
          :options="relatedSystemOptions"
        />
      </FormItem>

      <FormItem label="校对人员" prop="verifyList">
        <SelectV2
          v-model="ruleForm.verifyList"
          placeholder="请选择校对人员"
          multiple
          filterable
          clearable
          @change="changeVerifyList"
          :options="userList"
        />
      </FormItem>
      <FormItem label="审批人员" prop="applyList">
        <SelectV2
          v-model="ruleForm.applyList"
          placeholder="请选择审批人员"
          multiple
          filterable
          clearable
          @change="changeApplyList"
          :options="userList"
        />
      </FormItem>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

import { Form, FormItem, Input, SelectV2 } from '@monorepo/ui'

import { useUserStore } from '@/store'

const userStore = useUserStore()
const props = withDefaults(
  defineProps<{
    preJudge: any
  }>(),
  {
    preJudge: () => ({}),
  }
)

const ruleForm = ref<any>({
  code: '',
  name: '',
  description: '',
  /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
  presetLevel: '',
  /* 相关分系统 */
  relatedSystem: '',
  /* 责任分系统（数据间逗号隔开）String */
  mainSystem: '',
  assoComponent: '',
  verifyList: [],
  applyList: [],
})

const relatedSystemArr = ref<any[]>([])
const relatedSystemOptions = ref<any[]>([])
const mainSystemOptions = ref<any[]>([])
const presetLevelOptions = ref<any[]>([
  {
    key: 1,
    label: '灾难性故障',
  },
  {
    key: 2,
    label: '关键性故障',
  },
  {
    key: 3,
    label: '非主要故障',
  },
  {
    key: 4,
    label: '轻度故障',
  },
])

const rules = ref<any>({
  code: [{ required: true, message: '请输入故障编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入故障名称', trigger: 'blur' }],
  presetLevel: [
    { required: true, message: '请选择故障等级', trigger: 'change' },
  ],
  mainSystem: [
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

const changeRelatedSystem = (value: any) => {
  props.preJudge.errorInfo.relatedSystem = value?.join(',')
}
const change = (value: any, key: any) => {
  props.preJudge.errorInfo[key] = value
}

const changeVerifyList = (value: any) => {
  props.preJudge.verifyList = value
}

const changeApplyList = (value: any) => {
  props.preJudge.applyList = value
}

const initData = () => {
  Object.keys(ruleForm.value).forEach((key) => {
    if (key === 'verifyList') {
      ruleForm.value.verifyList = props.preJudge.verifyList
    } else if (key === 'applyList') {
      ruleForm.value.applyList = props.preJudge.applyList
    } else if (
      key === 'relatedSystem' &&
      props.preJudge.errorInfo.relatedSystem
    ) {
      relatedSystemArr.value = props.preJudge.errorInfo.relatedSystem.split(',')
    } else if (props.preJudge.errorInfo[key]) {
      ruleForm.value[key] = props.preJudge.errorInfo[key]
    }
  })
}
initData()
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
  .el-select {
    width: 100%;
  }
}
</style>
