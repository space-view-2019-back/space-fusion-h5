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
      <FormItem label="规则参数" prop="typeId">
        <Cascader
          style="width: 100%"
          popper-class="def-el-cascader"
          v-model="typeIdArray"
          :options="appStore.satelliteParamList"
          :props="ruleParamProps"
          placeholder="请选择/搜索参数"
          filterable
          :disabled="readonly"
          clearable
        />
      </FormItem>
      <FormItem label="规则名称" prop="ruleTitle">
        <Input
          v-model="props.preJudge.ruleTitle"
          placeholder="请输入规则名称"
          clearable
          :readonly="readonly"
        />
      </FormItem>
      <FormItem label="规则描述" prop="ruleDesc">
        <Input
          type="textarea"
          :rows="2"
          v-model="props.preJudge.ruleDesc"
          :readonly="readonly"
          clearable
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
      <FormItem label="校审日志" v-if="preJudge.showLogList">
        <VerifyApplyLogs />
      </FormItem>
    </Form>
  </div>
</template>
<script lang="ts" setup>
import { computed, ref } from 'vue'

import { Cascader, Form, FormItem, Input, SelectV2 } from '@monorepo/ui'

import { useAppStore, useFaultManagementStore, useUserStore } from '@/store'

import VerifyApplyLogs from './VerifyApplyLogs.vue'

const cascaderProps = { multiple: true }
const userStore = useUserStore()
const FMStore = useFaultManagementStore()
const appStore = useAppStore()
const props = withDefaults(
  defineProps<{
    preJudge: any
  }>(),
  {
    preJudge: () => ({}),
  }
)

const rules = ref<any>({
  typeId: [{ required: true, message: '请选择规则参数', trigger: 'change' }],
  ruleTitle: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  verifyList: [
    { required: true, message: '请选择校对人员', trigger: 'change' },
  ],
  applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
})

const readonly = computed(() => FMStore.readonly)

const ruleParamProps = {
  value: 'v',
  label: 'l',
  children: 'c',
}

const typeIdArray = computed({
  get() {
    return props.preJudge.typeId
  },
  set(value: any[]) {
    if (!value || value.length === 0) {
      props.preJudge.typeId = ''
    } else {
      props.preJudge.typeId = value[1]
    }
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
