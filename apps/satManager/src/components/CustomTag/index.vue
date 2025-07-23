<template>
  <div :class="getClass" class="--tag">
    <slot v-if="!label">{{ label }}</slot>
    <template v-else>{{ label }}</template>
    <i
      class="pi pi-times ml-1 cursor-pointer text-[#8e8e8e] hover:text-[#e7eff9]"
      v-if="removeable"
      @click="removeTag"
    ></i>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'default',
  },
  label: {
    type: String,
    default: '',
  },
  removeable: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['remove'])

const getClass = computed(() => {
  const baseClass = '--tag'
  const typeClass = `--tag-${props.type}`
  return [baseClass, typeClass]
})

const removeTag = () => {
  emit('remove')
}
</script>

<style lang="scss" scoped>
.--tag {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  height: 26px;
  padding: 2px 6px;
  font-size: var(--text-12);
  border-radius: 4px;
  transform: scale(0.9);

  .pi {
    transform: scale(0.8) translateY(2px);
  }
}

.--tag-default {
  color: #a9dfd8;
  background-color: rgba($color: #a9dfd8, $alpha: 12%);
  border: 1px solid #a9dfd8;
}
// .--tag-success {
//   color: #a9dfd8;
//   background-color: rgba($color: #a9dfd8, $alpha: 0.12);
//   border: 1px solid #a9dfd8;
// }
// .--tag-info {
//   color: #909399;
//   background-color: rgba($color: #909399, $alpha: 0.12);
//   border: 1px solid #909399;
// }
// .--tag-warning {
//   color: #e6a23c;
//   background-color: rgba($color: #e6a23c, $alpha: 0.12);
//   border: 1px solid #e6a23c;
// }
// .--tag-danger {
//   color: #f56c6c;
//   background-color: rgba($color: #f56c6c, $alpha: 0.12);
//   border: 1px solid #f56c6c;
// }
</style>
