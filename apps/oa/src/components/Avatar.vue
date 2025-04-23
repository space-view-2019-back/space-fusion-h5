<template>
  <el-avatar v-if="src" shape="square" :size="size" :src="src" />
  <div
    v-else
    class="mb-[4px] flex cursor-pointer items-center justify-center rounded-[4px] bg-(--primary-color) text-(--text-primary)"
    :class="`h-[${size}px] w-[${size}px] ${size > 30 ? 'text-sm font-bold' : 'text-xs'} ${size > 30 ? 'avatar-name-big' : 'avatar-name-small'}`"
  >
    {{ lable?.slice(0, 1) }}
  </div>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  lable: {
    type: String,
    default: '',
  },
  size: {
    type: Number,
    default: 40,
  },
})
</script>
