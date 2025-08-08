<template>
  <FormItem
    v-bind="$attrs"
    :class="{
      'use-required use-label': labelInfo,
      'input-full-width': inputFullWidth,
    }"
  >
    <template #label>
      <div>
        <div class="label">{{ label }}</div>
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
    />

    <!-- 数字输入 -->
    <InputNumber
      v-bind="$attrs"
      :model-value="modelValue"
      :disabled="disabled"
      class="input-container"
      @update:model-value="$emit('update:modelValue', $event)"
      v-if="formType === 'inputNumber'"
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
          <Tag effect="dark" v-for="item in modelValue" :key="item">
            {{ userNicknameMap[item] }}
          </Tag>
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
        <Tag class="user-tag" @click="handleClick" v-else effect="plain">
          请选择
        </Tag>
      </div>
    </div>

    <!-- 下拉选择器 -->
    <div class="select-container" v-if="formType === 'select'">
      <Select
        v-if="!disabled && selectType !== 'selectV2'"
        v-bind="$attrs"
        class="select-full-width"
        :model-value="modelValue"
        append-to="body"
        :teleported="true"
        @update:model-value="$emit('update:modelValue', $event)"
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
      />

      <div
        v-else
        class="select-disabled-container"
        :class="{
          'justify-end': !isMobile,
          'mobile-select-container': isMobile,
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
            {{ getSelectText() }}
          </Tag>
        </div>
        <span v-if="!modelValue?.length">{{ emptyText }}</span>
      </div>
    </div>

    <!-- 单选 -->
    <RadioGroup
      v-if="formType === 'radio'"
      class="radio-container"
      :disabled="disabled"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
    >
      <Radio
        border
        class="radio-item"
        size="small"
        :label="item.label"
        :value="item.value"
        v-for="item in options"
        :key="item.value"
      />
    </RadioGroup>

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
import UserSelect from '../UserSelect/index.vue'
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
      | ''
    label?: string
    labelInfo?: string
    tagLabel?: string
    options?: any[]
    isMobile?: boolean
    modelValue?: any
    userNicknameMap?: Record<string, string> // 用户昵称映射 必传
    selectType?: 'selectV2' | 'select'
    emptyText?: string
    defaultUser?: string[]
    className?: string
    inputFullWidth?: boolean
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
    selectProps: () => ({
      value: 'value',
      label: 'label',
    }),
  }
)

const visible = ref(false)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:modelValue', modelValue: any): void
  // 发送用户对象的事件
  (e: 'update:selected-users', users: any[]): void
}>()

watch([() => props.modelValue], () => {
  emit('update:modelValue', props.modelValue)
})

onMounted(() => {
  if (props.formType === 'userSelect') {
    if (
      typeof props.modelValue == 'object' &&
      Array.isArray(props.modelValue)
    ) {
      emit('update:modelValue', [
        ...new Set([...props.modelValue, ...props.defaultUser]),
      ])
    }
  }
})

watch([() => props.defaultUser], () => {
  if (props.formType === 'userSelect') {
    if (
      typeof props.modelValue == 'object' &&
      Array.isArray(props.modelValue)
    ) {
      emit('update:modelValue', [
        ...new Set([...props.modelValue, ...props.defaultUser]),
      ])
    }
  }
})

const handleClick = () => {
  visible.value = true
}

const handleUpdateModelValue = (modelValue: any) => {
  if (
    props.defaultUser &&
    Array.isArray(props.defaultUser) &&
    props.defaultUser.length
  ) {
    // 去重
    emit('update:modelValue', [
      ...new Set([...modelValue, ...props.defaultUser]),
    ])
  } else {
    emit('update:modelValue', modelValue)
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
}

.select-tag {
  margin-right: 0.5rem;
}

/* 单选容器样式 */
.radio-container {
  justify-content: flex-start;
  margin-left: auto;
  display: flex;
  gap: 1rem;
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
}
</style>
