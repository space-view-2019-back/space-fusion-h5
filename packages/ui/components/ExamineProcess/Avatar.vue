<template>
  <el-avatar v-if="src" shape="square" :size="size" :src="src" />
  <span
    v-else
    class="avatar-user-name mb-[4px] cursor-pointer rounded-[4px] bg-(--primary-color) text-(--text-primary)"
    :class="`${size > 30 ? 'text-sm' : 'text-xs'} ${size > 30 ? 'avatar-name-big' : 'avatar-name-small'}`"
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
  // color: var(--fill-blank);
  color: #fff;
}
</style>
