<template>
  <el-option
    :value="props.value"
    :label="props.label || String(props.value)"
    :disabled="props.disabled"
    v-bind="$attrs"
  >
    <template #default v-if="$slots.default">
      <slot></slot>
    </template>
  </el-option>
</template>

<script lang="ts" setup>
import { ElOption } from 'element-plus'

// 定义 Option 属性的类型
interface Props {
  /**
   * 选项的值
   */
  value: string | number | boolean | object
  /**
   * 选项的标签，若不设置则默认与 value 相同
   */
  label?: string | number
  /**
   * 是否禁用该选项
   */
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  // value 是必填项，无默认值
  label: undefined, // 不设置默认使用 value 值
  disabled: false,
})
</script>
