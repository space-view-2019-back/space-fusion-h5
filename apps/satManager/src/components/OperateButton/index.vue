<template>
  <div class="operate flex justify-center" :class="[customClass]">
    <div :class="[severity]">{{ value }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

defineProps({
  // 标签显示的值
  value: {
    type: [String, Number],
    default: '',
  },
  // 标签类型,继承自PrimeVue Tag的severity
  severity: {
    type: String,
    default: null,
    validator: (value: string) => {
      return ['edit', 'status', 'normal', 'disable', 'cancel'].includes(value)
    },
  },
  // 自定义class
  customClass: {
    type: [String, Object, Array],
    default: '',
  },
})
</script>

<style scoped lang="scss">
.operate {
  & > div {
    height: 17px;
    padding: 2px 6px;
    padding-top: 0;
    font-size: var(--text-10);
    line-height: 17px;
    color: #232227;
    cursor: pointer;
    user-select: none;
    border-radius: 4px;
  }
}

.edit {
  background-color: #a3c0e3;

  &:hover {
    background-color: #b4d6ff;
  }
}

.status {
  background-color: #ffd890;

  :deep(.p-select) {
    border: 0 !important;
  }
}

.normal {
  background-color: #d0e385;

  &:hover {
    background-color: #e9ff90;
  }
}

// 禁用
.disable {
  background-color: #cacaca;

  &:hover {
    background-color: #dfdfdf;
  }
}

.cancel {
  background-color: #e3a3c4;

  &:hover {
    background-color: #ffb4db;
  }
}
</style>
