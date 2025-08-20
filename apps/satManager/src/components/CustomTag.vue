<template>
  <Tag :value="value" :severity="severity" :icon="icon" :class="[customClass]">
    <template #icon v-if="$slots.icon">
      <slot name="icon"></slot>
    </template>

    <slot>{{ value }}</slot>
    <i
      class="pi pi-times scale-75 cursor-pointer p-0.5 text-[#8e8e8eaa] hover:text-[#e7eff9aa]"
      v-if="removeable"
      @click="removeTag"
    ></i>
  </Tag>
</template>

<script lang="ts" setup>
import { Tag } from 'primevue'

import { computed, defineEmits, ref } from 'vue'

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
      return ['success', 'info', 'warn', 'danger', ''].includes(value)
    },
  },
  // 图标名称,支持字符串或组件
  icon: {
    type: String,
    default: null,
  },
  // 自定义class
  customClass: {
    type: [String, Object, Array],
    default: '',
  },
  removeable: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['remove'])

const removeTag = () => {
  emit('remove')
}
</script>

<style lang="scss" scoped>
.p-tag {
  padding: 2px 6px;
  font-size: var(--text-12);
  color: #e7eff9;
  background-color: rgba($color: #cacace, $alpha: 12%);
  border-radius: 4px;
  transform: scale(0.9);
}

.p-tag-success {
  color: #5bb1a6;
  background-color: rgba($color: #5bb1a6, $alpha: 12%);
}

.p-tag-info {
  color: #28aef3;
  background-color: rgba($color: #28aef3, $alpha: 12%);
}

.p-tag-warn {
  color: #e0b83e;
  background-color: rgba($color: #e0b83e, $alpha: 12%);
}

.p-tag-danger {
  color: #e0727a;
  background-color: rgba($color: #e0727a, $alpha: 12%);
}
</style>
