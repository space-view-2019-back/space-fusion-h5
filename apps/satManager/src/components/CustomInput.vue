<template>
  <div class="custom-input-container">
    <span class="search-icon">
      <svg-icon
        icon-class="search-bold"
        size="20px"
        color="var(--text-secondary)"
      />
    </span>
    <input
      v-model="inputValue"
      type="text"
      :placeholder="placeholder"
      class="custom-input"
      @input="handleInput"
      @change="handleChange"
      @focus="handleFocus"
      @blur="handleBlur"
    />
    <span v-if="inputValue" class="clear-icon" @click="handleClear">
      <svg-icon icon-class="close" size="16px" color="var(--text-primary)" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

import { SvgIcon } from '@monorepo/svgIcon'

interface Props {
  modelValue?: string
  placeholder?: string
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string): void
  (e: 'change', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '搜索',
})

const emit = defineEmits<Emits>()

const inputValue = ref(props.modelValue)

watch(
  () => props.modelValue,
  (newValue) => {
    inputValue.value = newValue
  }
)

const handleInput = () => {
  emit('update:modelValue', inputValue.value)
  emit('input', inputValue.value)
}

const handleChange = () => {
  emit('change', inputValue.value)
}

const handleFocus = (event: FocusEvent) => {
  emit('focus', event)
}

const handleBlur = (event: FocusEvent) => {
  emit('blur', event)
}

const handleClear = () => {
  inputValue.value = ''
  emit('update:modelValue', '')
  emit('input', '')
  emit('change', '')
}
</script>

<style scoped lang="scss">
.custom-input-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  height: 32px;
  background: var(--fill-darker);
  border: 1px solid var(--border-lighter);
  border-radius: 12px;
  padding: 0 16px 0 40px;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--border-dark);
  }

  .search-icon {
    position: absolute;
    left: 8px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    pointer-events: none;
  }

  .clear-icon {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    cursor: pointer;
    border-radius: 50%;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--fill-light);
    }
  }

  .custom-input {
    width: 100%;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    font-size: 14px;
    color: var(--text-primary);
    caret-color: var(--primary-color);

    &::placeholder {
      color: var(--text-placeholder);
    }

    &::-webkit-search-cancel-button {
      -webkit-appearance: none;
    }
  }
}
</style>
