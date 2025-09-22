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
              <el-icon
                class="condition-group-delete"
                @click="removeConditionGroup(groupIndex)"
              >
                <Delete />
              </el-icon>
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
                  <el-row justify="space-around" align="middle">
                    <el-col :span="4" class="setter-title">
                      <span>{{ condition.label }}</span>
                    </el-col>
                    <el-col :span="17">
                      <!-- 发起人条件 -->
                      <div v-if="condition.type === 'dingtalk_user'">
                        <div class="special-multi-select">
                          <div class="condition-tags">
                            <CustomFormItem
                              form-type=""
                              label=""
                              prop="userList"
                              showType="dialog"
                              class="user-select-item"
                              v-model="condition.userList"
                            >
                              <div class="user-select-container">
                                <div v-if="Array.isArray(condition.userList)">
                                  <div
                                    v-if="condition.userList?.length"
                                    @click="userSelectVisible = true"
                                    class="user-tags-container"
                                  >
                                    <Tag
                                      effect="dark"
                                      v-for="item in condition.userList"
                                      :key="item"
                                    >
                                      {{ lowCode.userNicknameMap[item] }}
                                    </Tag>
                                  </div>
                                  <div v-else>
                                    <Tag
                                      class="cursor-pointer"
                                      @click="userSelectVisible = true"
                                      effect="plain"
                                    >
                                      请选择
                                    </Tag>
                                  </div>
                                </div>

                                <UserSelect
                                  ref="userSelectRef"
                                  v-model:visible="userSelectVisible"
                                  v-model:model-value="condition.userList"
                                  :options="lowCode.userSelect"
                                  :isMobile="false"
                                  :showDepartment="true"
                                />
                              </div>
                            </CustomFormItem>
                          </div>
                        </div>
                      </div>

                      <!-- 公式条件 -->
                      <div v-else-if="condition.type === 'dingtalk_formula'">
                        <div class="formula-setter-wrap">
                          <Input v-model="condition.formula" />
                        </div>
                      </div>
                      <!-- 自定义条件 -->

                      <div v-else-if="condition.type === 'custom'">
                        <!-- 选项组 -->
                        <div
                          v-if="
                            condition.nodeType === 'select' ||
                            condition.nodeType === 'radio'
                          "
                        >
                          <el-checkbox-group v-model="condition.value">
                            <el-checkbox
                              v-for="option in condition.key"
                              :key="option.value"
                              :label="option.label"
                              :value="option.value"
                            />
                          </el-checkbox-group>
                        </div>

                        <!-- 数字输入框 -->
                        <div
                          v-else-if="condition.nodeType === 'inputNumber'"
                          class="number-input-wrapper"
                        >
                          <SelectV2
                            v-model="condition.key"
                            :options="inputNumberCondition"
                            class="select-input"
                          />
                          <InputNumber
                            class="number-input"
                            v-model="condition.value"
                            :precision="
                              condition.decimalPlaces &&
                              Number(condition.decimalPlaces)
                            "
                          />
                        </div>
                      </div>
                    </el-col>
                    <el-col :span="1" class="setter-delete">
                      <el-icon
                        @click="removeCondition(groupIndex, conditionIndex)"
                      >
                        <Delete />
                      </el-icon>
                    </el-col>
                  </el-row>
                </div>
              </template>

              <!-- 添加条件按钮 -->
              <el-button
                style="margin: 16px 10px 16px 24px"
                @click="addCondition(groupIndex)"
              >
                <el-icon><Plus /></el-icon>
                <span>添加条件</span>
              </el-button>
              <span class="condition-remain-tip">还有0个可用条件</span>
            </div>
          </div>
        </div>

        <!-- 添加条件组按钮 -->
        <el-button
          type="primary"
          style="margin: 16px 10px 16px 24px"
          @click="addConditionGroup"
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
            v-for="condition in mockConditions"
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
        <Button
          type="primary"
          style="margin-top: 12px"
          @click="addFormulaCondition"
        >
          新增公式
        </Button>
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
import { Close, Delete, Plus, QuestionFilled } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'

import { computed, onMounted, PropType, ref, watch } from 'vue'

import {
  Button,
  CustomFormItem,
  Dialog,
  Form,
  FormItem,
  Input,
  InputNumber,
  SelectV2,
  Tag,
  UserSelect,
} from '../../../../../packages/ui'
import { useLowCode } from '../../../store'
import { inputNumberCondition } from '../config'

const lowCode = useLowCode()

const props = defineProps({
  nodeDetails: { required: false, type: Object as PropType<any> | null },
})

const form = ref<any>({
  name: '',
  conditions: [],
})

const currentGroupIndex = ref(0)
const userSelectVisible = ref(false)

const mockConditions = computed(() => {
  return [
    {
      label: '发起人',
      key: 'launch_person',
      type: 'dingtalk_user',
      show: false,
    },
    ...lowCode.controlConfigs
      .filter((item: any) => item.type === 'inputNumber' && item.required)
      .map((item: any) => ({
        ...item,
        value: item.id,
        key: item.fieldName,
        show: false,
        nodeType: item.type,
        type: 'custom',
      })),
  ]
})

console.log(mockConditions.value, '---mockConditions---')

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

const removeFormulaCondition = (index: number) => {
  formulaConditions.value.splice(index, 1)
  selectedFormulaCondition.value = selectedFormulaCondition.value.filter(
    (item) => item !== `formula_${Date.now()}`
  )
}

// 确定条件选择
const confirmConditionSelect = () => {
  conditionSelectDialogVisible.value = false
  const newConditions: any[] = []
  const keyList = [
    ...selectedConditions.value,
    ...selectedFormulaCondition.value,
  ]

  keyList.forEach((item: any) => {
    const findCondition = form.value.conditions[currentGroupIndex.value].find(
      (e: any) => e.key === item
    )

    if (findCondition) {
      newConditions.push(findCondition)
    } else {
      newConditions.push(createCondition(item))
    }
  })

  form.value.conditions[currentGroupIndex.value] = newConditions
  console.log(form.value.conditions, '---form.value.conditions---')
}

/**
 * 初始化表单项
 */
const initForm = (newValue: any = {}) => {
  form.value = {
    conditions: cloneDeep(newValue.properties.conditions),
    name: newValue.name,
  }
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
 * 添加条件
 */
const addCondition = (groupIndex: number) => {
  console.log(form.value.conditions, ' --- form.value.conditions ---')

  console.log(groupIndex, ' --- groupIndex ---')

  currentGroupIndex.value = groupIndex
  conditionSelectDialogVisible.value = true

  // 回显options
  // mockConditions.value = _mockConditions()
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
    if (e.type !== 'dingtalk_formula') {
      selectedConditions.value.push(e.key)
    } else {
      selectedFormulaCondition.value.push(e.key)
    }
  })
}

const getCustomDefaultValue = (condition: any) => {
  if (condition.type === 'inputNumber') {
    return ''
  }
}

const getCustomDefaultKey = (condition: any) => {
  if (condition.type === 'inputNumber') {
    return ''
  }
}

const createCondition = (
  key: 'dingtalk_formula' | 'dingtalk_user' | 'custom'
) => {
  const condition = [...mockConditions.value, ...formulaConditions.value].find(
    (e) => e.key === key
  )

  console.log(condition, '---condition---')
  if (condition?.type === 'dingtalk_formula') {
    return {
      key,
      label: condition.label,
      type: 'dingtalk_formula',
      formula: '',
    }
  }
  if (condition?.type === 'dingtalk_user') {
    return {
      key,
      label: condition.label,
      type: 'dingtalk_user',
      userList: [],
    }
  }
  if (condition?.type === 'custom') {
    return {
      ...condition,
      key: getCustomDefaultKey(condition),
      type: 'custom',
      value: getCustomDefaultValue(condition),
    }
  }
}

/**
 * 删除条件
 */
const removeCondition = (groupIndex: number, conditionIndex: number) => {
  form.value.conditions[groupIndex].splice(conditionIndex, 1)
}

/**
 * 删除条件项中的具体项
 */
const removeConditionItem = (
  groupIndex: number,
  conditionIndex: number,
  item: any
) => {
  const condition = form.value.conditions[groupIndex][conditionIndex]
  const index = condition.conds.findIndex(
    (cond: any) => cond.value === item.value
  )
  if (index > -1) {
    condition.conds.splice(index, 1)
  }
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
    color: #111f2c;
    text-align: center;
    margin: 8px 0;
    font-weight: 500;
  }
}

.SwFlowConditionSetter {
  .condition-group-divider {
    padding: 0 16px;
    color: #111f2c;
    text-align: center;
    margin: 16px 0;
    font-weight: 500;
  }
}

.condition-group {
  position: relative;
  border: 1px solid #eee;
  margin: 8px 16px;
  border-radius: 4px;

  .condition-group-header {
    display: flex;
    align-items: center;
    padding: 8px;
    background: #eeeeee;
    color: #111f2c;

    .condition-group-title {
      flex: 1;
      font-weight: 500;
    }

    .condition-group-delete {
      font-size: 13px;
      color: rgba(25, 31, 37, 0.8);
      cursor: pointer;

      &:hover {
        color: #f56c6c;
      }
    }
  }

  .panel-condition {
    .condition-setter-divider {
      padding: 0 16px;
      color: rgba(17, 31, 44, 0.56);
      text-align: center;
      margin: 8px 0;
    }

    .condition-remain-tip {
      font-family: PingFangTC-Regular;
      font-size: 13px;
      color: rgba(25, 31, 37, 0.56);
      margin-left: 8px;
    }
  }
}

.condition-group-single {
  border: none;
  margin: 0;
}

.condition-setter {
  padding: 0 12px;
  margin: 16px 0;

  .setter-title {
    font-family: PingFangTC-Medium;
    text-align: left;
    font-size: 14px;
    color: #191f25;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    overflow: hidden;
  }

  .setter-delete {
    text-align: center;
    cursor: pointer;
    color: rgba(25, 31, 37, 0.56);

    &:hover {
      color: #f56c6c;
    }
  }

  .number-input-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;

    .select-input {
      width: 160px;
    }
    .number-input {
      width: 100%;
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
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    background: #fff;

    &:hover {
      border-color: #c0c4cc;
    }
  }
}

.formula-setter-wrap {
  .formula {
    display: flex;
    align-items: center;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    cursor: pointer;
    background: #fff;
    color: #606266;

    &:hover {
      border-color: #c0c4cc;
    }

    &:empty::before {
      content: '请设置公式';
      color: #c0c4cc;
    }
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
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 0;
  width: 100%;
  .default-slot-container {
    justify-content: flex-start !important;
    flex-wrap: wrap !important;
    width: 100% !important;
  }
}
</style>
