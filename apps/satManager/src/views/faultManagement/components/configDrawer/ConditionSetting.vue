<template>
  <div class="condition-setting">
    <div class="title">触发条件</div>
    <div class="title-desc">
      触发器中的事件发生时，将会执行后续的操作，一条规则中只允许添加一个触发器。
    </div>
    <div class="trigger-time">
      <div class="trigger-time-label">
        <span>触发时机</span>
        <Tooltip
          effect="light"
          placement="right-end"
          popper-class="trigger-time-popper"
        >
          <template #content>
            <div>
              <h4 class="title">说明</h4>
              <p>触发公式：NS001＞2.8V</p>
              <p>①当”触发时机“为“满足”时</p>
              <p>假设：NS001＞2.8V且持续次数为5次</p>
              <p>结果：不执行操作</p>
              <p>②当”触发时机“为“不满足”时</p>
              <p>假设：NS001≤2.8V且持续次数为5次</p>
              <p>结果：执行操作</p>
            </div>
          </template>
          <el-icon><WarningFilled /></el-icon>
        </Tooltip>
        <span class="is-required-icon">*</span>
      </div>
      <SelectV2
        v-model="formulaResult"
        @change="changeFormulaResult"
        :disabled="readonly"
        :options="[
          { label: '满足', value: true },
          { label: '不满足', value: false },
        ]"
      />
    </div>
    <div class="times">
      <span class="times-label">持续次数</span>
      <InputNumber
        :min="1"
        :max="200"
        v-model="times"
        @change="changeTimes"
        :disabled="readonly"
      />
    </div>
    <Branch
      ref="rootBranch"
      :data="data"
      :categoryOptions="categoryOptions"
      @add-condition="addCondition"
      @del-condition="delCondition"
      @add-branch="addBranch"
      @del-branch="delBranch"
      class="condition-setting-box"
    />
    <div class="logic-btns" v-if="data && data.isLast && !readonly">
      <Button
        :icon="Plus"
        size="small"
        type="primary"
        plain
        @click="addRootBranch('and')"
      >
        且
      </Button>
      <Button
        :icon="Plus"
        size="small"
        type="primary"
        plain
        @click="addRootBranch('or')"
      >
        或
      </Button>
      <Button
        type="danger"
        plain
        size="small"
        v-if="getDelAble"
        @click="delRoot"
      >
        删除
      </Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { transToExp } from '@common/api/sat-basic/WatchRuleModel'
import { Plus, WarningFilled } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { onBeforeUnmount, ref } from 'vue'
import { computed } from 'vue'

import { ElMessage } from 'element-plus'

import { Button, Input, InputNumber, SelectV2, Tooltip } from '@monorepo/ui'

import { useFaultManagementStore } from '@/store'

import { createBranchCondition } from '../../hooks/useCreateData'
import Branch from './Branch.vue'

const props = withDefaults(
  defineProps<{
    judge: any
    label: string
  }>(),
  {
    judge: () => ({}),
    label: '',
  }
)
const FMStore = useFaultManagementStore()

const data = ref<any>({})
const formulaResult = ref<boolean>(true)
const times = ref<number>(3)
const loading = ref<boolean>(false)
const categoryOptions = ref<any[]>([])

const initData = () => {
  data.value = props.judge.formulaInfo
  times.value = props.judge.validCount
  formulaResult.value = props.judge.formulaResult
}

initData()

const readonly = computed(() => FMStore.readonly)
const drawerVisible = computed(() => FMStore.drawerVisible)

const getDelAble = computed(() => {
  return (
    data.value?.children.length === 1 &&
    data.value?.children[0].type === 'branch'
  )
})

const changeTimes = (times: number) => {
  props.judge.validCount = times
}

const changeFormulaResult = (formulaResult: boolean) => {
  props.judge.formulaResult = formulaResult
}

const delRoot = () => {
  if (getDelAble.value) {
    data.value = data.value.children[0]
    props.judge.formulaInfo = data.value
  }
}

const addRootBranch = (logic: any) => {
  const oldData = cloneDeep(data.value)
  oldData.logic = logic
  oldData.isLast = false
  const newBranchRoot = createBranchCondition()
  const newBranch = createBranchCondition()
  newBranchRoot.children = []
  newBranchRoot.children.push(oldData, newBranch)
  data.value = newBranchRoot
  props.judge.formulaInfo = newBranchRoot
}

const updateVuexData = (attribute: any, value: any) => {
  const copyFlowMainData: any = cloneDeep(FMStore.flowMainData)
  if (props.label === 'pre') {
    const list: any = Object.values(copyFlowMainData)
    list[0][attribute] = value
  } else {
    const list: any = Object.values(copyFlowMainData)
    list[1][attribute] = value
  }
  FMStore.setFlowMainData(copyFlowMainData)
}

const addCondition = (fakeId: any, content: any, logic: any) => {
  addConditionAction(data.value.children, fakeId, content, logic)
}

const addConditionAction = (
  tree: any,
  fakeId: any,
  content: any,
  logic: any
) => {
  let newItem = null
  newItem = tree.find((item: any, index: number) => {
    if (item.fakeId === fakeId && item.type !== 'branch') {
      item.logic = logic
      item.isLast = false
      tree.splice(index + 1, 0, content)
      return true
    } else if (item.type === 'branch' && item.children?.length) {
      newItem = addConditionAction(item.children, fakeId, content, logic)
      if (newItem?.fakeId) {
        return true
      }
    }
  })
  return newItem
}

const delCondition = (fakeId: any) => {
  let newTree = filterData(data.value.children, fakeId)
  data.value.children = newTree
}

const addBranch = (fakeId: any, content: any, logic: any) => {
  addBranchAction(data.value.children, fakeId, content, logic)
}

const addBranchAction = (tree: any, fakeId: any, content: any, logic: any) => {
  let newItem = null
  newItem = tree.find((item: any, index: number) => {
    if (item.fakeId === fakeId) {
      item.logic = logic
      item.isLast = false
      tree.splice(index + 1, 0, content)
      return true
    } else if (item.children?.length) {
      newItem = addBranchAction(item.children, fakeId, content, logic)
      if (newItem?.fakeId) {
        return true
      }
    }
  })
  return newItem
}

const delBranch = (fakeId: any) => {
  let newTree = filterData(data.value.children, fakeId)
  data.value.children = newTree
}

const filterData = (data: any, fakeId: any) => {
  const newData = data.filter((item: any, index: number) => {
    if (item.fakeId !== fakeId) {
      return true
    } else {
      //找到要删除的item,item必须大于0才允许删除
      if (index > 0) {
        data[index - 1]['logic'] = ''
        data[index - 1]['isLast'] = true
      } else {
        return true
      }
    }
  })
  newData.forEach((item: any) => {
    if (item.children) {
      item.children = filterData(item.children, fakeId)
    }
  })
  return newData
}

const formulaPreview = async () => {
  if (readonly.value) return
  const { formulaInfo, typeId } = props.judge
  const findTypeId = validFormulaInfo(formulaInfo, typeId)
  if (!findTypeId) {
    props.judge.formula = ''
    return
  }
  const { status, info } = await transToExp(formulaInfo)
  if (status) {
    props.judge.formula = info
  }
}

// 返回true的时候，校验通过
const validFormulaInfo = (formulaInfo: any, typeId: any) => {
  // 故障预案201 和指令规则21-42 先不校验 #临时修改
  if ([201, 21, 22, 31, 32, 41, 42].includes(props.judge.type)) {
    return true
  } else if (!typeId) {
    ElMessage.error('公式生成失败，请先设置规则参数')
    return
  }
  /*********************/
  // 下面三个条件均为true的时候，校验通过
  // 条件1：formulaInfo中存在typeId对应的paramId
  let findTypeId: boolean = false
  // 条件二，不允许存在非空的param，也就是说form.paramCode和form.paramId都得有值
  let validParamCode: boolean = true
  // 条件三，不允许存在非空的ruleType，也就是说form.ruleType得有值
  let validRuleType: boolean = true
  // 条件四，不允许存在非空的values，也就是说form.values得有值
  let validValues: boolean = true
  function check(array: any) {
    for (let i = 0; i < array.length; i++) {
      const element = array[i]
      if (element.type === 'branch') {
        check(element.children)
      } else if (element.type === 'condition') {
        if (element.form.paramId === typeId && !findTypeId) {
          findTypeId = true
        }
        if (
          (!element.form.paramCode || !element.form.paramId) &&
          validParamCode
        ) {
          validParamCode = false
        }
        if (!element.form.ruleType && validRuleType) {
          validRuleType = false
        }
        if (
          [
            'modularAdd',
            'rangeChange',
            'at',
            'notIn',
            'gt',
            'ge',
            'lt',
            'le',
            'eq',
            'ne',
            'between',
            'notBetween',
          ].includes(element.form.ruleType) &&
          element.form.values?.length === 0 &&
          validValues
        ) {
          validValues = false
        }
      }
    }
  }
  check(formulaInfo.children)
  if (!findTypeId) {
    ElMessage.error('公式生成失败，规则参数未包含在表单中')
    return false
  }
  if (!validParamCode) {
    ElMessage.error('公式生成失败，规则参数为空')
    return false
  }
  if (!validRuleType) {
    ElMessage.error('公式生成失败，参数类型未填')
    return false
  }
  if (!validValues) {
    ElMessage.error('公式生成失败，参数值为空')
    return false
  }
  return true
}

const timer = ref<any>(null)
onBeforeUnmount(() => {
  timer.value && clearTimeout(timer.value)
  timer.value = setTimeout(async () => {
    if (drawerVisible.value) {
      await formulaPreview()
    }
  }, 500)
})
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-setting {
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
  .trigger-time,
  .times {
    display: flex;
    flex-direction: column;
    margin-bottom: 10px;
    .times-label {
      &::after {
        position: relative;
        content: '*';
        color: #f56c6c;
        left: 2px;
        top: 2px;
      }
    }

    .el-input-number {
      width: 100%;
    }
  }
  .trigger-time-label {
    display: flex;
    .svg-icon {
      margin: 0 4px;
      color: var(--primary-color);
      cursor: pointer;
    }
    .is-required-icon {
      color: #f56c6c;
    }
  }
  &-box {
    padding: 10px 10px 0;
    border: 1px solid var(--border-color);
  }
  .logic-btns {
    margin-top: 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
