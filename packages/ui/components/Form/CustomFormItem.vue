<template>
  <FormItem v-bind="$attrs" :class="{ 'use-required use-label': labelInfo }">
    <template #label>
      <div>
        <div class="label">{{ label }}</div>
        <div
          class="form-label-info text-xs leading-[15px] whitespace-nowrap text-(--text-placeholder)"
          :class="{ '!whitespace-normal': isMobile }"
        >
          {{ labelInfo }}
        </div>
      </div>
    </template>

    <!-- 输入框 -->
    <Input
      v-bind="$attrs"
      :model-value="modelValue"
      :disabled="disable"
      class="ml-auto max-w-1/2"
      v-if="formType === 'input'"
      @update:model-value="$emit('update:modelValue', $event)"
    />

    <!-- 单个标签 -->
    <div
      class="justify-left ml-auto flex !w-1/2 flex-wrap gap-1"
      v-if="formType === 'tag'"
    >
      <Tag effect="plain" v-bind="$attrs">
        {{ tagLabel }}
      </Tag>
    </div>

    <!-- 组织架构选择器 -->
    <div
      v-if="formType === 'userSelect'"
      class="ml-auto flex !w-1/2 flex-wrap gap-2"
      :class="{ 'justify-end': !isMobile }"
    >
      <UserSelect
        :model-value="modelValue"
        :visible="visible"
        :options="options"
        :is-mobile="isMobile"
        :disable="disable"
        :default-user="defaultUser"
        @update:visible="visible = $event"
        @update:model-value="handleUpdateModelValue"
      />
      <div v-if="Array.isArray(modelValue)">
        <div
          v-if="modelValue?.length"
          @click="handleClick"
          class="flex cursor-pointer flex-wrap items-center gap-[8px]"
          :class="{ 'justify-end': !isMobile, 'justify-left': isMobile }"
        >
          <Tag effect="dark" v-for="item in modelValue" :key="item">
            {{ userNicknameMap[item] }}
          </Tag>
        </div>
        <div v-else>
          <Tag
            v-if="!disable"
            class="cursor-pointer"
            @click="handleClick"
            effect="plain"
          >
            请选择
          </Tag>
          <span v-if="disable">{{ emptyText }}</span>
        </div>
      </div>

      <div v-else>
        <Tag class="mr-2 cursor-pointer" @click="handleClick" v-if="modelValue">
          {{ userNicknameMap[modelValue] }}
        </Tag>
        <Tag
          class="mr-2 cursor-pointer"
          @click="handleClick"
          v-else
          effect="plain"
        >
          请选择
        </Tag>
      </div>
    </div>

    <!-- 下拉选择器 -->
    <div class="ml-auto !w-1/2" v-if="formType === 'select'">
      <Select
        v-if="!disable"
        v-bind="$attrs"
        class="w-full"
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
      >
        <SelectOption
          v-for="item in options"
          :key="item.value"
          :value="item.value"
          :label="item.label"
        />
      </Select>

      <div
        v-else
        class="ml-auto flex !w-1/2 flex-wrap gap-2"
        :class="{ 'justify-end': !isMobile }"
      >
        <Tag class="mr-2">
          {{ options.find((item: any) => item.value == modelValue)?.label }}
        </Tag>
        <span v-if="!modelValue?.length">{{ emptyText }}</span>
      </div>
    </div>

    <!-- 单选 -->
    <RadioGroup
      v-if="formType === 'radio'"
      class="justify-left ml-auto flex gap-4"
      :disabled="disable"
      :model-value="modelValue"
      @update:model-value="$emit('update:modelValue', $event)"
    >
      <Radio
        border
        class="!mr-0"
        :label="item.label"
        :value="item.value"
        v-for="item in options"
        :key="item.value"
      />
    </RadioGroup>
  </FormItem>
</template>

<script setup lang="ts">
import { defineEmits, onMounted, ref, watch } from 'vue'

import Input from '../Input/index.vue'
import Radio from '../Radio/index.vue'
import RadioGroup from '../RadioGroup/index.vue'
import Select from '../Select/index.vue'
import SelectOption from '../Select/SelectOption.vue'
import Tag from '../Tag/index.vue'
import UserSelect from '../UserSelect/index.vue'
import FormItem from './FormItem.vue'

const props = withDefaults(
  defineProps<{
    disable?: boolean
    formType: 'input' | 'tag' | 'userSelect' | 'select' | 'radio'
    label?: string
    labelInfo?: string
    tagLabel?: string
    options?: any[]
    isMobile?: boolean
    modelValue?: any
    userNicknameMap?: Record<string, string> // 用户昵称映射 必传
    emptyText?: string
    defaultUser?: string[]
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
    disable: false,
    defaultUser: () => [],
  }
)

const visible = ref(false)

const emit = defineEmits<{
  (e: 'update:visible', visible: boolean): void
  (e: 'update:modelValue', modelValue: any): void
}>()

watch([() => props.modelValue], () => {
  emit('update:modelValue', props.modelValue)
})

onMounted(() => {
  if (props.formType === 'userSelect') {
    emit('update:modelValue', [
      ...new Set([...props.modelValue, ...props.defaultUser]),
    ])
  }
})

watch([() => props.defaultUser], () => {
  if (props.formType === 'userSelect') {
    emit('update:modelValue', [
      ...new Set([...props.modelValue, ...props.defaultUser]),
    ])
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
</script>

<style scoped lang="scss"></style>
