<template>
  <Button
    :label="label"
    :icon="icon"
    :loading="loading"
    :disabled="disabled"
    :class="[
      `p-button-${severity}`,
      { 'p-button-outlined': outlined },
      { 'p-button-rounded': rounded },
      { 'p-button-text': text },
      customClass,
    ]"
    :style="customStyle"
    @click="handleClick"
  >
    <slot>
      <!-- 默认loading -->
      <span
        v-if="loading"
        class="p-button-loading-icon pi pi-spinner pi-spin"
      ></span>
      <!-- loading显示时，不显示icon -->
      <i v-if="icon && !loading" :class="icon"></i>
      <span v-if="label" :class="labelClassName">{{ label }}</span>
    </slot>
  </Button>
</template>

<script setup lang="ts">
import { Button } from 'primevue'

// 定义组件属性
const props = defineProps({
  // 按钮文本
  label: {
    type: String,
    default: '',
  },
  // 图标类名
  icon: {
    type: String,
    default: '',
  },
  // 加载状态
  loading: {
    type: Boolean,
    default: false,
  },
  // 禁用状态
  disabled: {
    type: Boolean,
    default: false,
  },
  // 按钮类型：primary, secondary, success, info, warning, help, danger
  severity: {
    type: String,
    default: 'info',
    validator: (value: string) => {
      return [
        'primary', // 确定按钮
        'secondary',
        'success',
        'info',
        'warn',
        'help',
        'danger',
        '',
      ].includes(value)
    },
  },
  text: {
    type: Boolean,
    default: false,
  },
  // 是否显示边框样式
  outlined: {
    type: Boolean,
    default: false,
  },
  // 是否显示圆角
  rounded: {
    type: Boolean,
    default: false,
  },
  // 自定义 class
  customClass: {
    type: String,
    default: '',
  },
  // 自定义样式
  customStyle: {
    type: Object,
    default: () => ({}),
  },
  // label 样式
  labelClassName: {
    type: String,
    default: '',
  },
})

// 定义事件
const emit = defineEmits(['click'])

// 点击事件处理
const handleClick = (event: any) => {
  if (!props.loading && !props.disabled) {
    emit('click', event)
  }
}
</script>

<style scoped lang="scss">
.p-button {
  padding: 2px 10px;
  font-size: var(--text-12);
  line-height: var(--text-20);

  &:disabled {
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    :deep(.svg-icon) {
      color: #e7eff9;
    }
  }

  &.p-button-rounded {
    border-radius: 24px;
  }

  :deep(.svg-icon) {
    color: #8e8e8e;
  }
}

.p-button-loading-icon {
  margin-right: 8px;
}

.p-button-info {
  color: #e7eff9;
  background-color: #525252;
  border-color: #525252;

  &:not(:disabled):hover {
    color: #e7eff9;
    background-color: #696969;
    border-color: #696969;
  }
}

.p-button-warn {
  color: #1c1e23;
  background-color: #bbcb7a;
  border-color: #bbcb7a;

  &:not(:disabled):hover {
    color: #1c1e23;
    background-color: #e9ff90;
    border-color: #e9ff90;
  }
}

.p-button-danger {
  color: #1c1e23;
  background-color: #e3a3c4;
  border-color: #e3a3c4;

  &:not(:disabled):hover {
    color: #1c1e23;
    background-color: #ffb4db;
    border-color: #ffb4db;
  }
}

.p-button-primary {
  padding: 4px 10px;
  font-family: MiSansB !important;
  color: #1c1e23;
  background-color: #a9dfd8;
  border-color: #a9dfd8;

  &:not(:disabled):hover {
    color: #1c1e23;
    background-color: #c8e8e3;
    border-color: #c8e8e3;
  }
}
</style>
