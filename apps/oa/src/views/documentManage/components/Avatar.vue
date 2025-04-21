<template>
  <el-avatar v-if="src" shape="square" :size="size" :src="src" />
  <div
    v-else
    class="flex h-[37px] w-[37px] cursor-pointer items-center justify-center rounded-[4px] bg-(--primary-color) text-sm font-bold text-(--text-primary)"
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
