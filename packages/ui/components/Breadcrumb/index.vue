<template>
  <el-breadcrumb
    :separator="separator"
    :separator-icon="separatorIcon"
    :class="className"
    v-bind="$attrs"
  >
    <slot></slot>
  </el-breadcrumb>
</template>

<script lang="ts" setup>
import { Component, PropType } from 'vue'

import { ElBreadcrumb } from 'element-plus'

// 定义组件属性，保持与 el-breadcrumb 一致
defineProps({
  separator: {
    type: String,
    default: '/',
  },
  separatorIcon: {
    type: [String, Object] as PropType<string | Component>,
    default: '',
  },
  className: {
    type: String,
    default: '',
  },
})
</script>

<style scoped lang="scss">
.el-breadcrumb {
  background-color: #1c1e23;

  :deep(.el-breadcrumb__item) {
    .el-breadcrumb__inner {
      font-size: var(--text-12);
      color: #8e8e8e;
    }
  }
}
</style>
