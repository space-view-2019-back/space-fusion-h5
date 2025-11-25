<template>
  <el-avatar v-if="src" shape="square" :size="size" :src="src" />
  <span
    v-else
    class="avatar-user-name"
    :class="`${size > 30 ? 'avatar-name-big' : 'avatar-name-small'}`"
    :style="{
      lineHeight: `${size}px`,
      width: `${size}px`,
      height: `${size}px`,
    }"
  >
    {{ getLabel }}
  </span>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  size: {
    type: Number,
    default: 40,
  },
})

const getLabel = computed(() => {
  if (props.size > 30 && typeof props.label == 'string') {
    return props.label?.slice(-2)
  }
  return props.label?.slice(0, 1)
})
</script>

<style lang="scss" scoped>
.avatar-user-name {
  display: inline-block;
  text-align: center;
  margin-bottom: 4px;
  cursor: pointer;
  border-radius: 4px;
  background-color: var(--primary-color);
  color: var(--text-primary);
}

.avatar-name-big {
  font-size: 14px;
}

.avatar-name-small {
  font-size: 12px;
}
</style>
