<template>
  <el-avatar v-if="src && false" shape="square" :size="size" :src="src" />
  <div
    v-else
    class="acatar-user-name mb-[4px] flex cursor-pointer items-center justify-center rounded-[4px] bg-(--primary-color) text-(--text-primary)"
    :class="`h-[${size}px] w-[${size}px] ${size > 30 ? 'text-sm' : 'text-xs'} ${size > 30 ? 'avatar-name-big' : 'avatar-name-small'}`"
  >
    {{ getLable }}
  </div>
</template>

<script lang="ts" setup>
import { computed, defineProps } from 'vue'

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

const getLable = computed(() => {
  if (props.size > 30) {
    return (
      props.lable?.split('')[props.lable.length - 2] +
      props.lable?.split('')[props.lable.length - 1]
    )
  }
  return props.lable?.slice(0, 1)
})
</script>

<style lang="scss" scoped>
.acatar-user-name {
  // color: var(--fill-blank);
  color: #fff;
}
</style>
