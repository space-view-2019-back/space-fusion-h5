<template>
  <div
    v-bind="$attrs"
    :class="[
      customType,
      'custom-tag',
      `custom-tag--${size}`,
      `custom-tag--${effect}`,
    ]"
    :style="{
      paddingLeft: `${padding}px !important`,
      paddingRight: `${padding}px !important`,
    }"
  >
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    type?: 'primary' | 'success' | 'warning' | 'info' | 'danger'
    // 自定义类型
    customType?: 'primary' | 'warning' | 'success' | 'info' | 'danger'
    // 尺寸
    size?: 'large' | 'default' | 'small'
    // 效果
    effect?: 'plain' | 'light' | 'dark'
    // 内边距
    padding?: number
  }>(),
  {
    type: 'info',
    customType: 'primary',
    size: 'small',
    effect: 'light',
    padding: 10,
  }
)
</script>

<style scoped lang="scss">
.custom-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  white-space: nowrap;
  line-height: 1;
  box-sizing: border-box;

  &.custom-tag--small {
    height: 20px;
    font-size: 12px;
  }

  &.custom-tag--default {
    height: 24px;
    font-size: 14px;
  }

  &.custom-tag--large {
    height: 32px;
    font-size: 14px;
  }
}

.primary {
  border: 1px solid var(--color-primary-8);
  color: var(--color-primary);
  background-color: var(--color-primary-9);
}

.warning {
  border: 1px solid var(--color-warning-8);
  color: var(--color-warning);
  background-color: var(--color-warning-9);
}

.success {
  border: 1px solid var(--color-success-8);
  color: var(--color-success);
  background-color: var(--color-success-9);
}

.info {
  border: 1px solid var(--color-info-dark);
  color: var(--text-regular);
  background-color: var(--color-info);
}

.danger {
  border: 1px solid var(--color-error-8);
  color: var(--color-error);
  background-color: var(--color-error-9);
}

.complete-in-advance {
  border: 1px solid var(--complete-in-advance-8);
  color: var(--complete-in-advance);
  background-color: var(--complete-in-advance-9);
}

// dark effect：实色背景 + 白色文字
.custom-tag--dark {
  &.primary {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
    color: #fff;
  }

  &.warning {
    background-color: var(--color-warning);
    border-color: var(--color-warning);
    color: #fff;
  }

  &.success {
    background-color: var(--color-success);
    border-color: var(--color-success);
    color: #fff;
  }

  &.info {
    background-color: var(--color-info-dark);
    border-color: var(--color-info-dark);
    color: #fff;
  }

  &.danger {
    background-color: var(--color-error);
    border-color: var(--color-error);
    color: #fff;
  }

  &.complete-in-advance {
    background-color: var(--complete-in-advance);
    border-color: var(--complete-in-advance);
    color: #fff;
  }
}

.custom-tag--plain {
  border: 1px solid var(--el-color-primary);
  color: var(--el-color-primary);
  background-color: transparent;
}
</style>
