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
      <FormItem label="规则类型" prop="ruleType">
        <SelectV2
          v-model="ruleForm.ruleType"
          placeholder="请选择规则类型"
          @change="changeRuleType"
          :options="[
            {
              label: '公共',
              value: 'public',
            },
            {
              label: '私有',
              value: 'private',
            },
          ]"
        />
      </FormItem>
      <FormItem label="指令分类" prop="insClass">
        <SelectV2
          v-model="ruleForm.insClass"
          placeholder="请选择指令分类"
          @change="changeInsClass"
          :options="[
            {
              label: '间接指令',
              value: 21,
            },
            {
              label: '程控指令块',
              value: 31,
            },
            {
              label: '程控数据块',
              value: 41,
            },
          ]"
        />
      </FormItem>
      <FormItem
        label="关联指令"
        prop="typeId"
        v-if="ruleForm.ruleType === 'private'"
      >
        <Cascader
          style="width: 100%"
          placeholder="请选择或搜索指令"
          :options="getInsOptions"
          :props="{
            value: 'id',
          }"
          v-model="ruleForm.typeId"
          filterable
          @change="changeTypeId"
        />
      </FormItem>
      <FormItem label="规则名称" prop="ruleTitle">
        <Input
          v-model="ruleForm.ruleTitle"
          placeholder="请输入规则名称"
          clearable
          @input="change($event, 'ruleTitle')"
        />
      </FormItem>
      <FormItem label="规则描述" prop="ruleDesc">
        <Input
          type="textarea"
          :rows="2"
          v-model="ruleForm.ruleDesc"
          clearable
          @input="change($event, 'ruleDesc')"
        />
      </FormItem>
      <FormItem label="校对人员" prop="verifyList">
        <SelectV2
          v-model="ruleForm.verifyList"
          placeholder="请选择校对人员"
          multiple
          filterable
          clearable
          @change="change($event, 'verifyList')"
          :options="userStore.userList"
        />
      </FormItem>
      <FormItem label="审批人员" prop="applyList">
        <SelectV2
          v-model="ruleForm.applyList"
          placeholder="请选择审批人员"
          multiple
          filterable
          clearable
          @change="change($event, 'applyList')"
          :options="userStore.userList"
        />
      </FormItem>
    </Form>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep } from 'lodash-es'

import { computed, ref } from 'vue'

import { Form, FormItem, Input, SelectV2 } from '@monorepo/ui'

import { useFaultManagementStore, useUserStore } from '@/store'

const userStore = useUserStore()
const FMStore = useFaultManagementStore()

const props = withDefaults(
  defineProps<{
    preJudge: any
  }>(),
  {
    preJudge: () => ({}),
  }
)

const ruleForm = ref<any>({
  ruleType: 'public',
  insClass: 21,
  typeId: [],
  ruleTitle: '',
  ruleDesc: '',
  verifyList: [],
  applyList: [],
})

const rules = ref<any>({
  ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
  insClass: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
  typeId: [{ required: true, message: '请选择指令', trigger: 'change' }],
  ruleTitle: [{ required: true, message: '请输入则名称', trigger: 'blur' }],
  verifyList: [
    { required: true, message: '请选择校对人员', trigger: 'change' },
  ],
  applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
})

const initForm = () => {
  if (props.preJudge.type === 51) {
    // 指令私有前后判
    ruleForm.value.ruleType = 'private'
  } else {
    // 公共
    ruleForm.value.ruleType = 'public'
    ruleForm.value.insClass = props.preJudge.type
  }
  ruleForm.value.typeId = getTypeIds(props.preJudge.typeId)
  ruleForm.value.ruleTitle = props.preJudge.ruleTitle
  ruleForm.value.ruleDesc = props.preJudge.ruleDesc
  ruleForm.value.verifyList = props.preJudge.verifyList
  ruleForm.value.applyList = props.preJudge.applyList
}
initForm()

const flowMainData = computed(() => FMStore.flowMainData)

const insTypeInsListMap = computed(() => FMStore.insTypeInsListMap)

const getInsOptions = computed(() => {
  let insOptions: any[] = []
  let targetType: any
  if (ruleForm.value.insClass === 21) {
    targetType = 2
  } else if (ruleForm.value.insClass === 31) {
    targetType = 3
  } else if (ruleForm.value.insClass === 41) {
    targetType = 4
  }
  if (ruleForm.value.ruleType === 'private') {
    Object.keys(insTypeInsListMap.value || {}).forEach((key) => {
      let children = insTypeInsListMap.value[key].filter((e: any) => {
        if (e.code && e.name && e.type === targetType) {
          e.label = `${e.code}_${e.name}`
          return true
        }
      })
      if (children.length > 0) {
        insOptions.push({
          label: key,
          id: key,
          children,
        })
      }
    })
  }
  return insOptions
})

const getTypeIds = (typeId: any) => {
  let ids: any[] = []
  if (typeId) {
    Object.values(insTypeInsListMap.value || {}).find((list: any) => {
      return list.find((e: any) => {
        if (e.id === typeId && e.code) {
          ids.push(e.code[0], e.id)
          return e.code
        }
      })
    })
  }
  return ids
}

const change = (value: any, key: any) => {
  props.preJudge[key] = value
}

const changeTypeId = (ids: any) => {
  let id = ''
  if (ids.length > 0) {
    id = ids[ids.length - 1]
  }
  props.preJudge.typeId = id
}

const changeRuleType = (ruleType: any) => {
  if (ruleType === 'public') {
    changeType()
  } else if (ruleType === 'private') {
    changeType()
  }
}

const changeInsClass = (insClass: any) => {
  if (ruleForm.value.ruleType === 'public') {
    changeType()
  } else if (ruleForm.value.ruleType === 'private') {
    // 过滤私有指令
    console.log(insClass)
  }
}

const changeType = () => {
  let type
  if (ruleForm.value.ruleType === 'private') {
    type = 51
  } else {
    type = ruleForm.value.insClass
  }
  let copyFlowMainData = cloneDeep(flowMainData.value)
  Object.values(copyFlowMainData).forEach((e: any, index: number) => {
    copyFlowMainData[type + index] = e
    delete copyFlowMainData[e.type]
    copyFlowMainData[type + index]['type'] = type + index
  })
  FMStore.setFlowMainData(copyFlowMainData)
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
  .el-select {
    width: 100%;
  }
}
</style>
