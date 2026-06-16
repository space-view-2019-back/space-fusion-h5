<template>
  <FormItem
    v-bind="$attrs"
    :class="{
      'use-required use-label': labelInfo,
      'input-full-width': inputFullWidth,
      'form-item-width': formItemWidth,
    }"
  >
    <template #label>
      <div>
        <div class="label use-form-label">
          <span>{{ label }}</span>
          <span>{{ rightLabel }}</span>
        </div>
        <div class="form-label-info" :class="{ 'mobile-whitespace': isMobile }">
          {{ labelInfo }}
        </div>
      </div>
    </template>

    <!-- 输入框 -->
    <Input
      v-bind="$attrs"
      :model-value="modelValue"
      :clearable="true"
      :disabled="disabled"
      class="input-container"
      v-if="formType === 'input'"
      @update:model-value="$emit('update:modelValue', $event)"
      @change="$emit('change', $event)"
    />

    <!-- 数字输入 -->
    <InputNumber
      v-if="formType === 'inputNumber'"
      v-bind="$attrs"
      :model-value="modelValue"
      :disabled="disabled"
      class="input-container"
      @update:model-value="$emit('update:modelValue', $event)"
      @change="$emit('change', $event)"
    />

    <!-- 单个标签 -->
    <div class="tag-container" v-if="formType === 'tag'">
      <Tag effect="plain" v-bind="$attrs">
        {{ tagLabel }}
      </Tag>
    </div>

    <!-- 组织架构选择器 -->
    <div
      v-if="formType === 'userSelect'"
      class="user-select-container"
      :class="{ 'justify-end': !isMobile }"
    >
      <UserSelect
        v-bind="$attrs"
        :model-value="modelValue"
        :visible="visible"
        :options="options"
        :is-mobile="isMobile"
        :disabled="disabled"
        :default-user="defaultUser"
        @update:visible="visible = $event"
        @update:model-value="handleUpdateModelValue"
        @update:selected-users="handleSelectedUsersUpdate"
      />
      <div v-if="Array.isArray(modelValue)">
        <div
          v-if="modelValue?.length"
          @click="handleClick"
          class="user-tags-container"
          :class="{ 'justify-end': !isMobile, 'justify-left': isMobile }"
        >
          <template v-for="item in modelValue" :key="item">
            <Tag effect="dark" v-if="userNicknameMap[item]">
              {{ userNicknameMap[item] }}
            </Tag>
          </template>
        </div>
        <div v-else>
          <Tag
            v-if="!disabled"
            class="clickable-tag"
            @click="handleClick"
            effect="plain"
          >
            请选择
          </Tag>
          <span v-if="disabled">{{ emptyText }}</span>
        </div>
      </div>

      <div v-else>
        <Tag class="user-tag" @click="handleClick" v-if="modelValue">
          {{ userNicknameMap[modelValue] }}
        </Tag>
        <Tag class="user-tag" type="warning" v-else-if="isSlot">无</Tag>
        <Tag class="user-tag" @click="handleClick" v-else effect="plain">
          请选择
        </Tag>
      </div>
    </div>

    <!-- 组织架构选择器Search版本 -->
    <div
      v-if="formType === 'userSelectSearch'"
      :class="{ 'user-select-search-container': inputFullWidth }"
    >
      <UserSelectSearch
        v-bind="$attrs"
        :model-value="modelValue"
        :is-mobile="isMobile"
        :disabled="disabled"
        :options="options"
        :Base="{ userNicknameMap: userNicknameMap }"
        :inputFull="true"
        :leftBorderRadius="true"
        :class="!disabled ? 'bg-(--user-select-bg)' : ''"
        @update:model-value="handleUpdateModelValue"
      />
    </div>

    <!-- 下拉选择器 -->
    <div class="select-container" v-if="formType === 'select'">
      <Select
        v-if="(!disabled && selectType !== 'selectV2') || showSelectInput"
        v-bind="$attrs"
        class="select-full-width"
        :model-value="modelValue"
        append-to="body"
        :disabled="disabled"
        :teleported="true"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      >
        <SelectOption
          v-for="item in options"
          :key="item.value"
          :value="item.value || getSelectValue(item)"
          :label="item.label || getSelectLabel(item)"
        />
      </Select>

      <SelectV2
        v-else-if="!disabled && selectType == 'selectV2'"
        v-bind="$attrs"
        :model-value="modelValue"
        :options="options"
        :is-mobile="isMobile"
        :disabled="disabled"
        :teleported="true"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      />

      <div
        v-else
        class="select-disabled-container"
        :class="{
          'justify-end': !isMobile,
          'mobile-select-container': isMobile,
          'border-select': showSelectBorder,
        }"
      >
        <div v-if="Array.isArray(modelValue)">
          <Tag
            v-for="item in modelValue"
            :key="item"
            class="select-tag"
            effect="plain"
          >
            {{ getSelectText(item) }}
          </Tag>
        </div>
        <div v-else>
          <Tag class="select-tag" effect="plain">
            {{ getSelectText() || modelValue }}
          </Tag>
        </div>
        <span
          v-if="
            (Array.isArray(modelValue) && !modelValue?.length) ||
            (!Array.isArray(modelValue) && !modelValue)
          "
        >
          {{ emptyText }}
        </span>
      </div>
    </div>

    <!-- 单选 -->
    <div
      v-if="formType === 'radio'"
      :class="{
        'border-select': showSelectBorder,
        'border-select-disabled': disabled,
      }"
      class="w-full"
    >
      <RadioGroup
        class="radio-container"
        :class="{ 'justify-end': !isMobile, 'justify-left': isMobile }"
        :disabled="disabled"
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      >
        <Radio
          border
          class="radio-item"
          size="small"
          :label="item.label"
          :value="item.value"
          v-for="item in options"
          :key="item.value"
          :disabled="item.disable"
        />
      </RadioGroup>
    </div>

    <!-- 多选 -->
    <div
      v-if="formType === 'checkbox'"
      :class="{
        'border-select': showSelectBorder,
        'border-select-disabled': disabled,
      }"
    >
      <CheckboxGroup
        v-bind="$attrs"
        :class="{ 'justify-end': !isMobile, 'justify-left': isMobile }"
        class="checkbox-container"
        :model-value="modelValue"
        :disabled="disabled"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      >
        <Checkbox
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          :border="true"
          size="small"
        />
      </CheckboxGroup>
    </div>

    <!-- 级联选择器 -->
    <div
      class="cascader-container"
      v-if="formType === 'cascader'"
      :class="{ 'justify-end': !isMobile, 'justify-left': isMobile }"
    >
      <Cascader
        v-bind="$attrs"
        class="cascader-full-width"
        :options="options"
        :model-value="modelValue"
        :disabled="disabled"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      />
    </div>

    <!-- 日期选择器 -->
    <div class="date-picker-container" v-if="formType === 'datePicker'">
      <DatePicker
        v-bind="$attrs"
        :model-value="modelValue"
        :disabled="disabled"
        class="date-picker-full-width"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      />
    </div>

    <!-- 开关 -->
    <div class="switch-container" v-if="formType === 'switch'">
      <Switch
        v-bind="$attrs"
        class="switch-full-width"
        :class="{ 'justify-end': !isMobile }"
        :disabled="disabled"
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      />
    </div>

    <!-- 时间选择器 -->
    <div class="time-picker-container" v-if="formType === 'timePicker'">
      <TimePicker
        class="time-picker-full-width"
        v-bind="$attrs"
        :model-value="modelValue"
        :disabled="disabled"
        @update:model-value="$emit('update:modelValue', $event)"
        @change="$emit('change', $event)"
      />
    </div>

    <!-- 图片上传 -->
    <div
      v-if="formType === 'uploadImage'"
      :class="[
        { 'justify-end': !isMobile, 'justify-left': isMobile },
        className,
      ]"
    >
      <UploadImage
        v-bind="$attrs"
        :model-value="modelValue"
        :system-id="systemId"
        :is-mobile="isMobile"
        :disabled="disabled"
        @update:model-value="$emit('update:modelValue', $event)"
      />
    </div>

    <!-- 文件上传 -->
    <div v-if="formType === 'uploadFile'">
      <UploadList
        v-bind="$attrs"
        :system-id="systemId"
        :isMobile="isMobile"
        :disabled="disabled"
        :file-list="modelValue"
        @update:file-list="
          ($event) => {
            $emit('update:modelValue', $event)
            $emit('change', $event)
          }
        "
        @update:model-value="
          ($event) => {
            $emit('update:modelValue', $event)
            $emit('change', $event)
          }
        "
      />
    </div>

    <!-- 默认插槽 -->
    <div
      v-if="!formType"
      :class="[
        { 'justify-end': !isMobile, 'justify-left': isMobile },
        className,
      ]"
    >
      <slot></slot>
    </div>
  </FormItem>
</template>

<script setup lang="ts">
import { onMounted, ref, useAttrs, watch } from 'vue'

import Cascader from '../Cascader/index.vue'
import CheckboxGroup from '../Checkbox/CheckboxGroup.vue'
import Checkbox from '../Checkbox/index.vue'
import DatePicker from '../DatePicker/index.vue'
import Input from '../Input/index.vue'
import InputNumber from '../InputNumber/index.vue'
import Radio from '../Radio/index.vue'
import RadioGroup from '../RadioGroup/index.vue'
import Select from '../Select/index.vue'
import SelectOption from '../Select/SelectOption.vue'
import SelectV2 from '../Select/SelectV2.vue'
import Switch from '../Switch/index.vue'
import Tag from '../Tag/index.vue'
import TimePicker from '../TimePicker/index.vue'
import Upload from '../Upload/index.vue'
import UploadImage from '../Upload/UploadImage.vue'
import UploadList from '../Upload/UploadList.vue'
import UserSelect from '../UserSelect/index.vue'
import UserSelectSearch from '../UserSelect/UserSelectSearch.vue'
import FormItem from './FormItem.vue'

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    formType:
      | 'input'
      | 'tag'
      | 'userSelect'
      | 'select'
      | 'radio'
      | 'cascader'
      | 'datePicker'
      | 'inputNumber'
      | 'switch'
      | 'timePicker'
      | 'checkbox'
      | 'userSelectSearch'
      | 'uploadImage'
      | 'uploadFile'
      | ''
    label?: string
    labelInfo?: string
    tagLabel?: string
    options?: any[]
    isMobile?: boolean
    modelValue?: any
    userNicknameMap?: Record<string, string> // 用户昵称映射 必传
    selectType?: 'selectV2' | 'select'
    showSelectBorder?: boolean // 回显时是否显示边框
    showSelectInput?: boolean // 下拉框 禁用时是否显示输入框
    isSlot?: boolean // 是否使用默认插槽展示内容
    emptyText?: string
    defaultUser?: string[]
    defaultUserType?: 'single' | 'multiple' // 对应的选择器是单选还是多选 单选 | 多选
    className?: string
    inputFullWidth?: boolean
    rightLabel?: string
    systemId?: string
    formItemWidth?: boolean

    _key?: string // 调试组件标识
    selectProps?: {
      value?: string
      label?: string
    }
  }>(),
  {
    formType: 'input',
    tagLabel: '',
    label: '',
    labelInfo: '',
    options: () => [],
    isMobile: false,
    userNicknameMap: () => ({}),
    emptyText: '无',
    disabled: false,
    defaultUser: () => [],
    className: 'default-slot-container',
    inputFullWidth: false,
    selectType: 'select',
    _key: '',
    showSelectBorder: false,
    defaultUserType: 'multiple',
    isSlot: false,
    selectProps: () => ({
      value: 'value',
      label: 'label',
    }),
    showSelectInput: false,
    rightLabel: '',
    systemId: '',
    formItemWidth: false,
  }
)

const visible = ref(false)
// 跟踪用户手动选择的用户（这些用户不能被defaultUser变更删除）
const manuallySelectedUsers = ref<string[]>([])
// 记录当前的默认用户
const currentDefaultUsers = ref<string[]>([])
// 标记是否正在内部更新（防止循环触发）
const isInternalUpdate = ref(false)

/**
 * 使用disabled状态来控制是否聚合defaultUser：
 * - disabled=false（可编辑）: 聚合defaultUser和手动选择的用户
 * - disabled=true（禁用）: 不聚合，保持原有数据不变
 */

// 合并用户选择，确保去重
const mergeUsers = (...userArrays: string[][]): string[] => {
  const allUsers = userArrays.flat()
  return [...new Set(allUsers)]
}

// 获取用户真实的手动选择（排除当前默认用户）
const extractManualSelections = (
  modelValue: string[],
  defaultUsers: string[]
): string[] => {
  return modelValue.filter((user) => !defaultUsers.includes(user))
}

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:modelValue', modelValue: any): void
  // 发送用户对象的事件
  (e: 'update:selected-users', users: any[]): void
  // 发送change事件
  (e: 'change', value: any): void
}>()

onMounted(() => {
  if (props.formType === 'userSelect') {
    if (
      typeof props.modelValue == 'object' &&
      Array.isArray(props.modelValue)
    ) {
      // 记录当前的默认用户
      currentDefaultUsers.value = [...props.defaultUser]

      // // 初始化时，从现有modelValue中提取手动选择的用户
      // manuallySelectedUsers.value = extractManualSelections(
      //   props.modelValue,
      //   props.defaultUser
      // )

      // 只有在非禁用状态下才聚合defaultUser（禁用状态下保持原有数据不变）
      if (!props.disabled) {
        // const mergedValue = mergeUsers(
        //   manuallySelectedUsers.value,
        //   props.defaultUser
        // )

        isInternalUpdate.value = true
        emit('update:modelValue', props.modelValue)
        isInternalUpdate.value = false
      }
    }
  }
})

watch(
  [() => props.defaultUser],
  (newDefaultUser, oldDefaultUser) => {
    if (props.formType === 'userSelect') {
      // 深度比较，避免不必要的更新
      if (
        JSON.stringify(newDefaultUser[0]) ===
        JSON.stringify(oldDefaultUser?.[0])
      ) {
        return
      }

      // 禁用状态下不进行处理
      if (props.disabled) {
        return
      }

      if (
        typeof props.modelValue == 'object' &&
        Array.isArray(props.modelValue)
      ) {
        // 多选状态下，处理默认用户的变化
        if (props.defaultUserType == 'multiple') {
          if (oldDefaultUser[0]?.length) {
            // 判断是新增还是删除
            if (newDefaultUser[0].length > oldDefaultUser[0]?.length) {
              // 新增

              const mergedValue = mergeUsers(
                props.modelValue,
                props.defaultUser
              )
              emit('update:modelValue', mergedValue)
            } else {
              // 具体删除的ids
              let deletedIds = oldDefaultUser[0].filter(
                (id: string) => !newDefaultUser[0].includes(id)
              )

              // 删除的不能是手动选择的
              deletedIds = deletedIds.filter(
                (id: string) => !manuallySelectedUsers.value.includes(id)
              )

              // 从modelValue中删除deletedIds
              const newModelValue = props.modelValue.filter(
                (id: string) => !deletedIds.includes(id)
              )

              emit('update:modelValue', newModelValue)
            }
          } else {
            const mergedValue = mergeUsers(props.modelValue, props.defaultUser)
            emit('update:modelValue', mergedValue)
          }
        }

        // 单选状态下，处理默认用户的变化
        if (props.defaultUserType == 'single') {
          // 单选下只有变化
          // 判断是用户提前选的Id
          if (
            Array.isArray(oldDefaultUser) &&
            oldDefaultUser[0] &&
            manuallySelectedUsers.value.includes(oldDefaultUser[0][0])
          ) {
            // 新增
            const mergedValue = mergeUsers(props.modelValue, props.defaultUser)
            emit('update:modelValue', mergedValue)
          } else if (
            Array.isArray(oldDefaultUser) &&
            Array.isArray(oldDefaultUser[0])
          ) {
            // 删除并新增
            const newModelValue = props.modelValue.filter(
              (id: string) => !oldDefaultUser[0]?.includes(id)
            )
            const mergedValue = mergeUsers(newModelValue, props.defaultUser)
            emit('update:modelValue', mergedValue)
          }
        }
      }
    }
  },
  { deep: true, immediate: true }
)

const handleClick = () => {
  visible.value = true
}

const handleUpdateModelValue = (modelValue: any) => {
  if (Array.isArray(modelValue)) {
    // 更新手动选择的用户列表
    // 新的手动选择 = 当前modelValue - 当前默认用户
    const newManualSelections = extractManualSelections(
      modelValue,
      currentDefaultUsers.value
    )
    manuallySelectedUsers.value = newManualSelections

    if (
      !props.disabled &&
      props.defaultUser &&
      Array.isArray(props.defaultUser) &&
      props.defaultUser.length
    ) {
      // 合并手动选择的用户和默认用户
      // const mergedValue = mergeUsers(
      //   manuallySelectedUsers.value,
      //   props.defaultUser
      // )

      isInternalUpdate.value = true
      emit('update:modelValue', modelValue)
      emit('change', modelValue)
      isInternalUpdate.value = false
    } else {
      emit('update:modelValue', modelValue)
      emit('change', modelValue)
    }
  } else {
    emit('update:modelValue', modelValue)
    emit('change', modelValue)
  }
}

const getSelectValue = (item: any) => {
  return (
    item.value ||
    (item && props.selectProps && item[props.selectProps.value as string])
  )
}

const getSelectLabel = (item: any) => {
  return (
    item.label ||
    (item && props.selectProps && item[props.selectProps.label as string])
  )
}

// 发送用户对象的事件
const handleSelectedUsersUpdate = (users: any) => {
  emit('update:selected-users', users)
}

//获取下拉框的文本
const getSelectText = (item?: any) => {
  console.log('获取下拉框的文本item', item)

  if (props.selectType == 'select') {
    if (!item) {
      item = props.options.find((item: any) => item.value == props.modelValue)
    } else {
      item = props.options.find((_item: any) => _item.value == item)
    }
  } else {
    const attrs = useAttrs()
    if (!item) {
      let data = props.options.find(
        // @ts-ignore
        (_item: any) => _item[attrs.props.value] == props.modelValue
      )
      if (data) {
        item = {
          // @ts-ignore
          label: data[attrs.props.label],
          // @ts-ignore
          value: data[attrs.props.value],
        }
      }
    } else {
      let data = props.options.find(
        // @ts-ignore
        (_item: any) => _item[attrs.props.value] == item
      )
      if (data) {
        item = {
          // @ts-ignore
          label: data[attrs.props.label],
          // @ts-ignore
          value: data[attrs.props.value],
        }
      }
    }
  }

  return item?.label
}
</script>

<style scoped lang="scss">
.use-form-label {
  display: flex;
  align-items: center;
  justify-content: space-between;

  span {
    &:nth-child(1) {
      flex: 1;
    }
  }
}

/* 表单标签信息样式 */
.form-label-info {
  font-size: 0.75rem;
  line-height: 15px;
  white-space: nowrap;
  color: var(--text-placeholder);
}

.mobile-whitespace {
  white-space: normal !important;
}

/* 输入框容器样式 */
.input-container {
  margin-left: auto;
  max-width: 50%;
}

/* 标签容器样式 */
.tag-container {
  justify-content: flex-start;
  margin-left: auto;
  display: flex;
  width: 50% !important;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.user-select-search-container {
  width: 100% !important;
}

/* 用户选择容器样式 */
.user-select-container {
  margin-left: auto;
  display: flex;
  width: 50% !important;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.user-tags-container {
  display: flex;
  cursor: pointer;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.clickable-tag {
  cursor: pointer;
}

.user-tag {
  margin-right: 0.5rem;
  cursor: pointer;
}

/* 选择器容器样式 */
.select-container {
  margin-left: auto;
  width: 50% !important;
}

.select-full-width {
  width: 100% !important;
}

.select-disabled-container {
  margin-left: auto;
  display: flex;
  width: 50% !important;
  flex-wrap: wrap;
  gap: 0.5rem;

  &.mobile-select-container {
    width: 100% !important;
    margin-left: 0 !important;
  }

  &.border-select {
    width: 100% !important;
    border: 1px solid var(--border-dark);
    border-radius: 4px;
    padding: 0 6px;
    justify-content: flex-start;
    background: var(--form-label);

    & > div {
      display: flex;
      align-items: center;
      height: 32px;
    }
  }
}

.border-select {
  width: 100% !important;
  border: 1px solid var(--custom-input-border);
  border-radius: 4px;
  padding: 0 6px;
  height: 32px;
  justify-content: flex-start;
  background: var(--custom-input-bg);

  & > div {
    display: flex;
    align-items: center;
    height: 30px;
  }

  &.border-select-disabled {
    border: 1px solid var(--custom-input-border);
    background: var(--form-label);
    border-radius: 4px;
    padding: 0 6px;
  }
}

.select-tag {
  margin-right: 0.5rem;
}

/* 单选容器样式 */
.radio-container {
  justify-content: flex-start;
  margin-left: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.checkbox-container {
  justify-content: flex-start;
  margin-left: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  :deep(.el-checkbox) {
    margin-right: 0 !important;
  }
}

.radio-item {
  margin-right: 0 !important;
}

/* 级联选择器样式 */
.cascader-container {
  margin-left: auto;
  display: flex;
  width: 50% !important;

  :deep(.el-cascader) {
    width: 100% !important;
  }
}

.cascader-full-width {
  width: 100%;
}

/* 日期选择器样式 */
.date-picker-container {
  margin-left: auto;
  width: 50% !important;
  :deep(.el-input) {
    width: 100%;
  }
}

:deep(.date-picker-full-width) {
  width: 100% !important;
}

/* 开关样式 */
.switch-container {
  margin-left: auto;
  display: flex;
  width: 50% !important;
}

.switch-full-width {
  width: 100% !important;
}

/* 时间选择器样式 */
.time-picker-container {
  margin-left: auto;
  width: 50% !important;
}

.time-picker-full-width {
  width: 100% !important;
}

/* 默认插槽容器样式 */
.default-slot-container {
  margin-left: auto;
  display: flex;
  width: 50% !important;
}

/* 公共样式 */
.justify-end {
  justify-content: flex-end;
}

.justify-left {
  justify-content: flex-start;
}

/* label在他头部使用 */
.input-full-width {
  :deep(.el-form-item__content) {
    & > div {
      width: 100% !important;
      max-width: 100% !important;

      .el-date-editor,
      .el-cascader,
      .el-cascader {
        width: 100% !important;
      }
    }
  }

  :deep(.el-form-item__label) {
    padding-left: 10px !important;

    &::before {
      top: 7px !important;
      left: 0 !important;
      font-size: 16px;
    }
  }

  &.el-form-item--label-top {
    :deep(.el-form-item__label) {
      margin-bottom: 16px !important;

      & > div {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
  }
}

.form-item-width {
  :deep(.el-form-item__content) {
    & > div {
      width: 100% !important;
      max-width: 100% !important;

      .el-date-editor,
      .el-cascader,
      .el-cascader {
        width: 100% !important;
      }
    }
  }
}
</style>
