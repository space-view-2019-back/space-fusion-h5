<template>
  <div
    class="condition-container"
    :style="{ marginBottom: data.isLast ? '10px' : '24px' }"
  >
    <Form :model="formCondition" :rules="rules" ref="formRef">
      <FormItem prop="paramValue">
        <Cascader
          style="width: 100%"
          popper-class="def-Cascader"
          v-model="formCondition.paramValue"
          :options="packageNameTree"
          :props="ruleParamProps"
          placeholder="请选择/搜索参数"
          @change="changeParam"
          filterable
          :disabled="readonly"
          clearable
        />
      </FormItem>
      <FormItem prop="categoryValue">
        <Cascader
          style="width: 100%"
          popper-class="def-Cascader"
          v-model="formCondition.categoryValue"
          :options="categoryOptions"
          @change="changeCategory"
          placeholder="请选择分类"
          :disabled="readonly"
          clearable
        />
      </FormItem>
      <div class="rule-values">
        <FormItem
          v-for="(item, i) in formCondition.components"
          :key="item.label"
          :prop="'values.' + i"
          :label="item.label"
          :rules="getRule(item.component)"
        >
          <Switch
            v-if="item.component === 'switch'"
            @change="changeValue($event, i as number)"
            v-model="formCondition.values[i]"
            :disabled="readonly"
          />
          <Input
            style="width: 120px"
            :placeholder="item.placeholder"
            v-if="item.component === 'input'"
            @change="changeValue($event, i as number)"
            v-model.trim="formCondition.values[i]"
            :readonly="readonly"
            clearable
          />
          <SelectV2
            style="width: 240px"
            :placeholder="item.placeholder"
            v-if="item.component === 'select'"
            @change="changeValue($event, index)"
            v-model="formCondition.values[i]"
            :disabled="readonly"
            multiple
            clearable
            :options="procDescOptions"
          />
        </FormItem>
      </div>
    </Form>
    <div class="logic-text" v-if="!data.isLast">
      <div class="logic-text-line"></div>
      <span>{{ data.logic === 'or' ? '或' : '且' }}</span>
      <div class="logic-text-line"></div>
    </div>
    <div class="logic-btns" v-if="data.isLast && !readonly">
      <Button
        :icon="Plus"
        size="small"
        type="primary"
        plain
        @click="addCondition(data.fakeId, 'and')"
      >
        且
      </Button>
      <Button
        :icon="Plus"
        size="small"
        type="primary"
        plain
        @click="addCondition(data.fakeId, 'or')"
      >
        或
      </Button>
      <Button
        type="danger"
        plain
        size="small"
        v-if="index !== 0"
        @click="delCondition(data.fakeId)"
      >
        删除
      </Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, nextTick, ref, watch } from 'vue'

import {
  Button,
  Cascader,
  Form,
  FormItem,
  Input,
  SelectV2,
  Switch,
} from '@monorepo/ui'

import { useAppStore, useFaultManagementStore } from '@/store'

import { createCondition } from '../../hooks/useCreateData'

const FMStore = useFaultManagementStore()
const appStore = useAppStore()
const props = withDefaults(
  defineProps<{
    data: any
    index: number
  }>(),
  {
    data: () => ({}),
    index: 0,
  }
)
const emit = defineEmits(['addCondition', 'delCondition'])

const formCondition = ref<any>({
  paramValue: [],
  categoryValue: [],
  components: [],
  values: [],
})

const procDescOptions = ref<any[]>([])
const rules = ref({
  paramValue: [{ required: true, message: '请选择参数', trigger: 'change' }],
  categoryValue: [{ required: true, message: '请选择分类', trigger: 'change' }],
})

const packageNameTree = computed(() => appStore.satelliteParamList)
const ruleTypeList = computed(() => FMStore.ruleTypeList)
const categoryOptions = computed(() => FMStore.categoryOptions)
const readonly = computed(() => FMStore.readonly)

const ruleParamProps = {
  value: 'v',
  label: 'l',
  children: 'c',
}

const getRule = (component: any) => {
  const validatorNumber = (_: any, value: any, callback: any) => {
    if (value === '') return callback(new Error('请输入值'))
    if (isNaN(value)) return callback(new Error('请输入正确的数字值'))
    callback()
  }
  switch (component) {
    case 'input':
      return [
        {
          required: true,
          validator: validatorNumber,
          trigger: ['blur', 'change'],
        },
      ]
    case 'select':
      return [
        {
          required: true,
          message: '请选择值',
          trigger: ['blur', 'change'],
        },
      ]
    case 'switch':
      return [
        {
          required: true,
          message: '请选择值',
          trigger: ['blur', 'change'],
        },
      ]
    default:
      return [{ required: true, message: '不能为空' }]
  }
}
const getRuleType = (ruleType: any) => {
  if (!ruleType) return
  formCondition.value.categoryValue = []
  let findType: any = null
  Object.values(ruleTypeList.value).find((e: any) => {
    findType = e.find((item: any) => {
      return item.code === ruleType
    })
    if (findType) {
      formCondition.value.categoryValue.push(findType.type, findType.code)
      formCondition.value.components = findType.components
      return true
    }
  })
  return findType?.code
}

const getPackageNameByParamCode = (paramId: any) => {
  if (!paramId || formCondition.value.paramValue.length) return
  formCondition.value.paramValue = []
  packageNameTree.value.find((e: any) => {
    let findParam = e.c.find((item: any) => {
      return item.v === paramId
    })
    if (findParam) {
      /* 回显级联 */
      props.data.form.paramCode = findParam.l.split('_')[0]
      formCondition.value.paramValue.push(findParam.k, paramId)
      /* 如果values是可选值，回显procDescOptions */
      if (findParam.optionsStr?.includes('-')) {
        const procDesc = findParam.optionsStr || ''
        let _procDescOptions = procDesc.split('|').map((e: any) => {
          let [value, label] = e.split('-')
          return { value, label }
        })
        procDescOptions.value = _procDescOptions
      }
      return true
    }
  })
}

const initForm = () => {
  let code = getRuleType(props.data.form.ruleType)
  if (code === 'at' || code === 'notIn') {
    formCondition.value.values = [cloneDeep(props.data.form.values)]
  } else {
    formCondition.value.values = cloneDeep(props.data.form.values)
  }
  formCondition.value.values.forEach((e: any, index: number) => {
    if (e === 'true') {
      formCondition.value.values[index] = true
    } else if (e === 'false') {
      formCondition.value.values[index] = false
    }
  })
}

watch(
  () => packageNameTree.value,
  (newValue) => {
    if (newValue?.length) {
      getPackageNameByParamCode(props.data.form.paramId)
    }
  },
  {
    immediate: true,
  }
)

watch(
  () => ruleTypeList.value,
  (newValue) => {
    if (newValue) {
      initForm()
    }
  },
  {
    immediate: true,
  }
)
const formRef = ref<any>(null)
/**
 * 选择参数
 */
const changeParam = (value: any) => {
  nextTick(() => {
    formRef.value?.clearValidate()
  })
  if (!value || value.length === 0) {
    props.data.form.paramCode = ''
    props.data.form.paramId = ''
    return
  }
  const pkg = appStore.satelliteParamList.find((e) => e.v === value[0])
  const param = pkg?.c.find((e) => e.v === value[1])

  if (!param || !param.l) return
  let [paramCode] = param.l.split('_')
  props.data.form.paramCode = paramCode
  props.data.form.paramId = value[1]
  let _procDescOptions: any[] = []
  // @ts-ignore
  const procDesc = param.optionsStr || ''
  if (procDesc && procDesc.includes('-')) {
    _procDescOptions = procDesc.split('|').map((e: any) => {
      let [value, label] = e.split('-')
      return { value, label }
    })
  }
  procDescOptions.value = _procDescOptions
}

const changeCategory = (value: any) => {
  nextTick(() => {
    formRef.value?.clearValidate()
  })
  formCondition.value.values = []
  props.data.form.values = []
  /* 清空分类 */
  if (!value || value.length === 0) {
    formCondition.value.components = []
    props.data.form.ruleType = ''
    return
  }
  let findItem = ruleTypeList.value[value[0]].find((e: any) => {
    return e.code === value[1]
  })
  formCondition.value.components = findItem.components
  findItem.components?.forEach((e: any, index: number) => {
    if (e.component === 'switch') {
      props.data.form.values[index] = false
      formCondition.value.values[index] = false
    }
  })
  props.data.form.ruleType = value[1]
}

const changeValue = (e: any, index: number) => {
  if (Array.isArray(e)) {
    props.data.form.values = []
    props.data.form.values.push(...e)
  } else {
    props.data.form.values[index] = e
  }
}

const delCondition = (fakeId: any) => {
  emit('delCondition', fakeId)
}

const addCondition = (fakeId: any, logic: any) => {
  formRef.value?.validate((valid: any) => {
    if (valid) {
      let newCondition = createCondition()
      emit('addCondition', fakeId, newCondition, logic)
    }
  })
}
</script>

<style lang="scss" scoped>
.condition-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 10px;
  border: 1px dashed var(--border-color);
  margin-bottom: 10px;
  padding: 10px;
  position: relative;
  :deep(.el-form) {
    width: 100%;
    :deep(.el-form-item) {
      margin-bottom: 20px;
    }
  }
  :deep(.el-cascader) {
    width: 100%;
  }
  :deep(.el-select) {
    width: 100%;
  }
  :deep(.el-input-number) {
    width: calc(100% - 90px);
  }
  .rule-values {
    display: flex;
    justify-content: space-around;
    width: 100%;
    .FormItem {
      width: 100%;
      display: flex;
    }
    :deep(.el-form-item__content) {
      width: 100% !important;
    }
    :deep(.el-form-item__label) {
      white-space: nowrap;
    }
    // *:nth-child(n + 2) {
    //   margin-left: 10px;
    // }
  }
  .rule-times {
    display: flex;
    margin-bottom: 6px !important;
    :deep(.el-form-item__content) {
      display: flex;
      align-items: center;
      width: 100%;
      span {
        width: 74px;
        color: #444;
      }
      .el-input-number {
        flex: 1;
      }
    }
  }

  .logic-text {
    display: inline-block;
    position: absolute;
    display: flex;
    align-items: center;
    width: 100%;
    bottom: -20px;
    text-align: center;
    color: #409eff;
    height: 16px;
    line-height: 16px;
    .logic-text-line {
      flex: 1;
      height: 1px;
      background-color: var(--border-color);
      &:first-child {
        margin-right: 20px;
      }
      &:last-child {
        margin-left: 20px;
      }
    }
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    margin-top: 10px;
  }
}
</style>
