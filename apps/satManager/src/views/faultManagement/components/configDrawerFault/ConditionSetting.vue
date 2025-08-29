<template>
  <div class="condition-setting">
    <div class="title">触发条件</div>
    <div class="title-desc">
      触发器中的事件发生时，将会执行后续的操作，一条规则中只允许添加一个触发器。
    </div>
    <div class="times">
      <span class="times-label">持续次数</span>
      <InputNumber
        size="small"
        :min="1"
        :max="200"
        v-model="times"
        @change="changeTimes"
        :disabled="readonly"
      />
    </div>
    <Branch
      :data="data"
      :ruleTypeMaps="ruleTypeMaps"
      :categoryOptions="categoryOptions"
      @add-condition="addCondition"
      @del-condition="delCondition"
      @add-branch="addBranch"
      @del-branch="delBranch"
      class="condition-setting-box"
    />
    <div class="logic-btns" v-if="data && data.isLast && !readonly">
      <Button
        icon="el-icon-plus"
        size="small"
        type="primary"
        plain
        @click="addRootBranch('and')"
      >
        且
      </Button>
      <Button
        icon="el-icon-plus"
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
import { cloneDeep } from 'lodash-es'

import { computed, onBeforeUnmount, ref } from 'vue'

import { Button, InputNumber } from '@monorepo/ui'

import { useFaultManagementStore } from '@/store'

import { createBranchCondition } from '../../hooks/useCreateData'
import Branch from '../configDrawer/Branch.vue'

const props = withDefaults(
  defineProps<{
    conditionData: any
    label: string
  }>(),
  {
    conditionData: () => ({}),
    label: '',
  }
)
const FMStore = useFaultManagementStore()

const data = ref<any>({})
const times = ref<number>(1)
const categoryOptions = ref<any[]>([])
const ruleTypeMaps = ref<any>({})

const initData = () => {
  if (props.conditionData.type === 'instruction') {
    /* 指令 */
    if (props.label === 'pre') {
      data.value = props.conditionData['preFormulaInfo']
      times.value = props.conditionData.preTimes
    } else if (props.label === 'post') {
      data.value = props.conditionData['postFormulaInfo']
      times.value = props.conditionData.postTimes
    }
  } else if (props.conditionData.type === 'group') {
    /* 条件 */
    data.value = props.conditionData['preFormulaInfo']
    times.value = props.conditionData.preTimes
  }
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
  if (props.conditionData.type === 'instruction') {
    /* 指令 */
    if (props.label === 'pre') {
      props.conditionData.preTimes = times
    } else if (props.label === 'post') {
      props.conditionData.postTimes = times
    }
  } else if (props.conditionData.type === 'group') {
    props.conditionData.preTimes = times
  }
}

const delRoot = () => {
  if (getDelAble.value) {
    data.value = data.value.children[0]
  }
}

const addRootBranch = (logic: any) => {
  let oldData = cloneDeep(data.value)
  oldData.logic = logic
  oldData.isLast = false
  let newBranchRoot = createBranchCondition()
  let newBranch = createBranchCondition()
  newBranchRoot.children = []
  newBranchRoot.children.push(oldData, newBranch)
  data.value = newBranchRoot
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
  if (props.conditionData.type === 'instruction') {
    /* 指令 */
    if (props.label === 'pre') {
      props.conditionData.preFormula = Math.random()
    } else if (props.label === 'post') {
      props.conditionData.postFormula = Math.random()
    }
  } else if (props.conditionData.type === 'group') {
    props.conditionData.preFormula = Math.random()
  }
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
    font-family:
      'Source Han Sans SC', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei',
      sans-serif;
    color: #202d40;
  }
  .title-desc {
    color: #898989;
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
      color: #409eff;
      cursor: pointer;
    }
    .is-required-icon {
      color: #f56c6c;
    }
  }
  &-box {
    padding: 10px 10px 0;
    border: 1px solid #ccc;
  }
  .logic-btns {
    margin-top: 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
