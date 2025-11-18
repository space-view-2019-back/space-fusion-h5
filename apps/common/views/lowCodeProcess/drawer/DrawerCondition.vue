<template>
  <div class="drawer-content">
    <el-alert
      title="当审批单同时满足以下条件时进入此流程"
      type="primary"
      show-icon
      class="mb-2"
    />
    <!-- 条件设置 -->
    <div class="condition-panel-wrapper">
      <div class="SwFlowConditionSetter">
        <!-- 条件组列表 -->
        <div
          v-for="(conditionGroup, groupIndex) in form.conditions"
          :key="groupIndex"
          class="condition-group-wrapper"
        >
          <!-- 条件组分隔符 -->
          <div v-if="groupIndex > 0" class="condition-group-divider">或</div>

          <!-- 条件组 -->
          <div
            class="condition-group"
            :class="{ 'condition-group-single': form.conditions.length === 1 }"
          >
            <div
              class="condition-group-header"
              v-if="form.conditions.length > 1"
            >
              <span class="condition-group-title">条件组</span>
              <Button
                type="danger"
                :icon="Delete"
                @click="removeConditionGroup(groupIndex)"
                link
              />
            </div>

            <div class="panel-condition">
              <!-- 条件项列表 -->
              <template
                v-for="(condition, conditionIndex) in conditionGroup"
                :key="conditionIndex"
              >
                <!-- 条件项分隔符 -->
                <div v-if="conditionIndex > 0" class="condition-setter-divider">
                  且
                </div>

                <!-- 条件项 -->
                <div class="condition-setter">
                  <!-- 发起人条件 -->
                  <div v-if="condition.type === 'dingtalk_user'">
                    <div
                      class="special-multi-select"
                      @click="handleUserSelectClick"
                    >
                      <CustomFormItem
                        v-model="condition.userList"
                        form-type="userSelectSearch"
                        label="发起人"
                        label-width="100px"
                        class="user-select-item"
                        :disabled="lowCode.processDefinition?.published"
                        userDialogTitle="发起人"
                        :options="lowCode.userSelect"
                        :userNicknameMap="lowCode.userNicknameMap"
                      />
                    </div>
                  </div>

                  <!-- 公式条件 -->
                  <div v-else-if="condition.type === 'dingtalk_formula'">
                    <div class="formula-setter-wrap">
                      <Input v-model="condition.formula" />
                    </div>
                  </div>

                  <!-- 选项组，非表格 -->
                  <div
                    class="number-input-wrapper"
                    v-if="
                      condition.type === 'select' && !condition.parentFieldId
                    "
                  >
                    <FormItem :label="condition.label" label-width="100px">
                      <SelectV2
                        v-model="condition.logic"
                        :options="multipleSelectOptions"
                        class="select-input"
                        v-if="condition.multiple"
                      />
                      <SelectV2
                        class="number-input"
                        :placeholder="condition.placeholder"
                        v-model="condition.value"
                        :multiple="condition.multiple"
                        :options="condition.options"
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="3"
                        filterable
                      />
                    </FormItem>
                  </div>
                  <!-- 选项组，子表格 -->
                  <div
                    class="number-input-wrapper"
                    v-if="
                      condition.type === 'select' && condition.parentFieldId
                    "
                  >
                    <FormItem :label="condition.label" label-width="100px">
                      <SelectV2
                        v-model="condition.logic"
                        :options="
                          condition.multiple
                            ? tableMultipleSelectOptions
                            : tableSingleSelectOptions
                        "
                        class="select-input"
                      />
                      <SelectV2
                        class="number-input"
                        :placeholder="condition.placeholder"
                        v-model="condition.value"
                        :multiple="condition.multiple"
                        :options="condition.options"
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="3"
                        filterable
                      />
                    </FormItem>
                  </div>

                  <!-- 数字输入框 -->
                  <div
                    v-else-if="condition.type === 'inputNumber'"
                    class="number-input-wrapper"
                  >
                    <FormItem :label="condition.label" label-width="100px">
                      <SelectV2
                        v-model="condition.logic"
                        :options="
                          condition.parentFieldId
                            ? tableInputNumberOptions
                            : inputNumberCondition
                        "
                        @change="changeLogic(condition)"
                        class="select-input"
                        :style="{
                          width:
                            condition.logic === 'between' ? '100%' : '160px',
                        }"
                      />
                      <InputNumber
                        v-if="condition.logic !== 'between'"
                        class="number-input"
                        v-model="condition.value"
                        :precision="
                          condition.decimalPlaces &&
                          Number(condition.decimalPlaces)
                        "
                      />
                    </FormItem>
                    <!-- 介于两个数之间 -->
                    <FormItem
                      v-if="condition.logic === 'between'"
                      label=""
                      label-width="100px"
                    >
                      <InputNumber
                        v-model="condition.value[0]"
                        style="flex: 1; margin-right: 8px"
                      />
                      <SelectV2
                        v-model="condition.leftLogic"
                        :options="[
                          {
                            label: '≤',
                            value: 'le',
                          },
                          {
                            label: '<',
                            value: 'lt',
                          },
                        ]"
                        style="width: 100px"
                      />
                      <span style="margin: 0 16px">X</span>
                      <SelectV2
                        v-model="condition.rightLogic"
                        :options="[
                          {
                            label: '≤',
                            value: 'le',
                          },
                          {
                            label: '<',
                            value: 'lt',
                          },
                        ]"
                        style="width: 100px"
                      />
                      <InputNumber
                        v-model="condition.value[1]"
                        style="flex: 1; margin-left: 8px"
                      />
                    </FormItem>
                  </div>

                  <Button
                    type="danger"
                    :icon="Delete"
                    @click="removeCondition(groupIndex, conditionIndex)"
                    link
                    style="margin-left: auto"
                  />
                </div>
              </template>

              <!-- 添加条件按钮 -->
              <el-button
                style="margin: 16px 10px 16px 24px"
                @click="addCondition(groupIndex)"
                v-if="!lowCode.processDefinition?.published"
              >
                <el-icon><Plus /></el-icon>
                <span>添加条件</span>
              </el-button>
              <span class="condition-remain-tip">
                还有{{
                  formConditions.length - form.conditions[groupIndex].length
                }}个可用条件
              </span>
            </div>
          </div>
        </div>

        <!-- 添加条件组按钮 -->
        <el-button
          type="primary"
          style="margin: 16px 10px 16px 24px"
          @click="addConditionGroup"
          v-if="!lowCode.processDefinition?.published"
        >
          <el-icon><Plus /></el-icon>
          <span>添加条件组</span>
        </el-button>
      </div>
    </div>

    <!-- 条件选择dialog -->
    <Dialog
      v-model:visible="conditionSelectDialogVisible"
      title="条件选择"
      width="500px"
      append-to-body
    >
      <div class="condition-select-dialog-content">
        <div>
          请选择用来区分审批流程的条件字段 ，已选
          {{ selectedConditions.length }} 个
        </div>
        <el-checkbox-group v-model="selectedConditions">
          <el-checkbox
            v-for="condition in formConditions"
            :key="condition.key"
            :label="condition.label"
            :value="condition.key"
          />
        </el-checkbox-group>
        <div>以上条件都无法满足，新增公式表达式</div>
        <el-checkbox-group v-model="selectedFormulaCondition">
          <div
            class="el-checkbox-def"
            v-for="(condition, i) in formulaConditions"
            :key="condition.value"
          >
            <el-checkbox :label="condition.label" :value="condition.key" />
            <Button
              type="info"
              :icon="Close"
              @click="removeFormulaCondition(i)"
              link
            />
          </div>
        </el-checkbox-group>
        <!-- <Button
          type="primary"
          style="margin-top: 12px"
          @click="addFormulaCondition"
        >
          新增公式
        </Button> -->
      </div>
      <template #footer>
        <el-button type="primary" @click="confirmConditionSelect">
          确定
        </el-button>
        <el-button @click="conditionSelectDialogVisible = false">
          取消
        </el-button>
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { Close, Delete, Plus } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, PropType, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Button,
  CustomFormItem,
  Dialog,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
} from '@monorepo/ui'

import { useLowCode } from '../../../store'
import {
  inputNumberCondition,
  multipleSelectOptions,
  tableInputNumberOptions,
  tableMultipleSelectOptions,
  tableSingleSelectOptions,
} from '../config'

const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  name: '',
  conditions: [],
})

const currentGroupIndex = ref(0)

/**
 * formConditions仅用于条件选择dialog中选择显示哪些条件
 */
const formConditions = computed(() => {
  const { controlConfigs } = JSON.parse(
    (lowCode.formDesign?.formConfig as string) || '{}'
  )
  console.log(controlConfigs, 'controlConfigs')
  const optionsParent = controlConfigs
    .filter(
      (item: any) =>
        (item.controlConfig.type === 'inputNumber' ||
          item.controlConfig.type === 'select') &&
        item.controlConfig.required
    )
    .map((item: any) => ({
      label: item.controlConfig.label,
      key: item.fieldName,
      controlConfig: item.controlConfig,
    }))
  const optionsFromTable: any[] = []
  controlConfigs.forEach((item: any) => {
    if (item.controlType === 'TABLE') {
      item.tableConfig.controls.forEach((control: any) => {
        if (
          (control.controlConfig.type === 'select' ||
            control.controlConfig.type === 'inputNumber') &&
          control.controlConfig.required
        ) {
          optionsFromTable.push({
            parentFieldId: item.fieldName,
            label: item.label + '.' + control.controlConfig.label,
            key: control.fieldName,
            controlConfig: control.controlConfig,
          })
        }
      })
    }
  })
  console.log(optionsFromTable)
  return [
    {
      label: '发起人',
      key: 'launch_person',
    },
    ...optionsParent,
    ...optionsFromTable,
  ]
})

// 已选表单字段
const selectedConditions = ref<string[]>([])
// 公式条件
const formulaConditions = ref<any>([])
// 已选公式条件
const selectedFormulaCondition = ref<string[]>([])

// 添加公式条件
const addFormulaCondition = () => {
  const key = `formula_${Date.now()}`
  formulaConditions.value.push({
    label: '公式',
    key,
    show: true,
    type: 'dingtalk_formula',
  })
  selectedFormulaCondition.value = [...selectedFormulaCondition.value, key]
}

const handleUserSelectClick = () => {
  if (lowCode.processDefinition?.published) {
    ElMessage.error('流程已发布，无法修改')
    return
  }
}

const removeFormulaCondition = (index: number) => {
  formulaConditions.value.splice(index, 1)
  selectedFormulaCondition.value = selectedFormulaCondition.value.filter(
    (item) => item !== `formula_${Date.now()}`
  )
}

/**
 * 条件选择dialog中的确认选择
 */
const confirmConditionSelect = () => {
  conditionSelectDialogVisible.value = false
  const newConditions: any[] = []

  const keyList = [
    ...selectedConditions.value,
    ...selectedFormulaCondition.value,
  ]

  keyList.forEach((key: string) => {
    const findCondition = form.value.conditions[currentGroupIndex.value].find(
      (e: any) => e.key === key
    )

    if (findCondition) {
      newConditions.push(findCondition)
    } else {
      newConditions.push(createCondition(key))
    }
  })

  form.value.conditions[currentGroupIndex.value] = newConditions
}

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value = {
    conditions: cloneDeep(newValue.properties.conditions),
    name: newValue.name,
  }
  /**
   * 补全options，因为表单设计中，options可能已经更新，但是后端存的json还是不变的，
   * 注：这里可以要求后端更新更好
   */
  form.value.conditions.forEach((group: any) => {
    group.forEach((condition: any) => {
      if (condition.type === 'select') {
        const findCondition = formConditions.value.find(
          (e) => e.key === condition.key
        )
        if (findCondition) {
          condition.options = findCondition.controlConfig.props.options
        }
      }
    })
  })
  console.log(form.value, 'form.value -----------')
}

watch(
  () => props.nodeDetails,
  (newValue) => {
    initForm(cloneDeep(newValue))
  },
  { deep: true, immediate: true }
)

/**
 * 添加条件组
 */
const addConditionGroup = () => {
  form.value.conditions.push([])
}

/**
 * 删除条件组
 */
const removeConditionGroup = (groupIndex: number) => {
  form.value.conditions.splice(groupIndex, 1)
}

const conditionSelectDialogVisible = ref(false)

/**
 * 添加条件按钮，回显条件选择dialog
 */
const addCondition = (groupIndex: number) => {
  console.log(form.value.conditions, ' --- form.value.conditions ---')

  console.log(groupIndex, ' --- groupIndex ---')

  currentGroupIndex.value = groupIndex
  conditionSelectDialogVisible.value = true

  // 回显options
  formulaConditions.value = []
  form.value.conditions[groupIndex].forEach((e: any) => {
    if (e.type === 'dingtalk_formula') {
      formulaConditions.value.push({
        label: e.label,
        key: e.key,
        type: e.type,
        show: true,
      })
    }
  })

  // 回显值
  selectedConditions.value = []
  selectedFormulaCondition.value = []
  form.value.conditions[groupIndex].forEach((e: any) => {
    if (e.type === 'custom') {
      selectedConditions.value.push(e.fieldName)
    } else if (e.type === 'dingtalk_formula') {
      selectedFormulaCondition.value.push(e.key)
    } else {
      selectedConditions.value.push(e.key)
    }
  })
}

const changeLogic = (condition: any) => {
  if (condition.type === 'inputNumber' && condition.logic === 'between') {
    condition.leftLogic = 'lt'
    condition.rightLogic = 'lt'
    condition.value = [null, null]
  }
}

const createCondition = (key: 'launch_person' | string) => {
  const condition = [...formConditions.value, ...formulaConditions.value].find(
    (e) => {
      if (e.key === 'launch_person') {
        return e.key === key
      } else {
        return e.key === key
      }
    }
  )

  // if (condition?.type === 'dingtalk_formula') {
  //   return {
  //     key,
  //     label: condition.label,
  //     type: 'dingtalk_formula',
  //     formula: '',
  //   }
  // } else
  if (condition?.key === 'launch_person') {
    return {
      key,
      label: condition.label,
      type: 'dingtalk_user',
      userList: [],
    }
  } else if (condition.controlConfig?.type === 'select') {
    // 单选或者多选
    return {
      parentFieldId: condition.parentFieldId ?? void 0,
      key,
      type: 'select',
      label: condition.label,
      value: condition.controlConfig.multiple ? [] : '',
      multiple: condition.controlConfig.multiple,
      options: condition.controlConfig.props.options,
      logic: getSelectLogicDefault(condition),
    }
  } else if (condition.controlConfig?.type === 'inputNumber') {
    return {
      parentFieldId: condition.parentFieldId ?? void 0,
      key,
      type: 'inputNumber',
      label: condition.label,
      logic: condition.parentFieldId ? 'anyEquals' : 'lt',
      value: null,
    }
  }
}

const getSelectLogicDefault = (condition: any) => {
  if (condition.controlConfig?.multiple) {
    return condition.parentFieldId ? 'anyMatch' : 'eq'
  } else {
    return condition.parentFieldId ? 'anyEquals' : 'eq'
  }
}

/**
 * 删除条件
 */
const removeCondition = (groupIndex: number, conditionIndex: number) => {
  form.value.conditions[groupIndex].splice(conditionIndex, 1)
}

const saveNode = () => {
  if (props.nodeDetails) {
    props.nodeDetails.name = form.value.name
    props.nodeDetails.properties.conditions = form.value.conditions
  }
}

defineExpose({
  saveNode,
})
</script>
<style lang="scss" scoped>
.drawer-content {
  position: relative;
  height: 100%;
  overflow: auto;
  .mb-2 {
    margin-bottom: 8px;
  }
  .user-select-container {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    .user-tags-container {
      display: flex;
      cursor: pointer;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
    }
  }
  .flex-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}

/* 条件设置样式 */
.condition-panel-wrapper {
  padding: 12px 0 50px;

  .condition-group-divider {
    padding: 0 16px;
    color: var(--text-regular);
    text-align: center;
    margin: 8px 0;
    font-weight: 500;
  }
}

.SwFlowConditionSetter {
  .condition-group-divider {
    padding: 0 16px;
    color: var(--text-regular);
    text-align: center;
    margin: 16px 0;
    font-weight: 500;
  }
}

.condition-group {
  position: relative;
  margin: 8px 16px;
  &:not(.condition-group-single):after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: 1px solid var(--text-placeholder);
    border-radius: 4px;
    z-index: 0;
    pointer-events: none;
  }

  .condition-group-header {
    display: flex;
    align-items: center;
    padding: 8px;
    background: var(--fill-blank);
    color: var(--text-regular);

    .condition-group-title {
      flex: 1;
      font-weight: 500;
    }
  }

  .panel-condition {
    .condition-setter-divider {
      padding: 0 16px;
      color: var(--text-regular);
      text-align: center;
      margin: 8px 0;
    }

    .condition-remain-tip {
      font-size: 13px;
      color: var(--text-placeholder);
      margin-left: 8px;
    }
  }
}

.condition-group-single {
  border: none;
  margin: 0;
}
.el-form-item--default {
  margin-bottom: 0;
}

.condition-setter {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  margin: 16px 0;
  & > div {
    flex: 1;
  }

  .setter-title {
    text-align: left;
    font-size: 14px;
    color: var(--text-primary);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    overflow: hidden;
  }

  .number-input-wrapper {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    .el-form-item {
      width: 100%;
    }

    .select-input {
      width: 160px;
    }
    .number-input {
      flex: 1;
      margin-left: 8px;
    }
  }
}

.special-multi-select {
  .condition-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-height: 32px;
    align-items: center;
    padding: 4px 8px;
    border-radius: 4px;
    border: 1px solid var(--el-border-color);
  }
}

.formula-setter-wrap {
  .formula {
    display: flex;
    align-items: center;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    cursor: pointer;
  }
}

.condition-select-dialog-content {
  height: 300px;
  max-height: calc(70vh - 100px);
  overflow-y: auto;
  .el-checkbox-def {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
  }
}

:deep(.user-select-item) {
  padding-top: 0 !important;
  margin-left: 10px;
  .el-form-item__content {
    & > div {
      width: calc(100% - 10px) !important;
    }
  }
  .el-form-item__error {
    margin-left: 10px !important;
  }
}
:deep(.user-select-input) {
  margin-left: 0 !important;
  &.inputFull {
    background-color: transparent !important;
  }
}
</style>
