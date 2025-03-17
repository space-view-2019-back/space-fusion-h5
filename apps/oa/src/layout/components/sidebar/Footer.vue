<template>
  <div class="mt-4 inline-flex w-full flex-col gap-2 py-4">
    <Button
      class="peg-button"
      :class="[isPeg ? 'active-peg-button' : '']"
      @click="peg"
    >
      <svg-icon
        :icon-class="isPeg ? 'orientation-left' : 'orientation-right'"
        size="16px"
      />
    </Button>
  </div>
</template>

<script lang="ts" setup>
import { Button } from '@monorepo/ui'

defineProps({
  isPeg: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['peg'])
const peg = () => {
  emit('peg')
}
</script>

<style lang="scss" scoped>
.peg-button {
  width: 16px;
  height: 16px;
  padding: 0;
  margin-left: 13px;
  background-color: #2e3033;
  border: none !important;
  border-radius: 2px;

  &:hover {
    background-color: #3a3d40 !important;

    .svg-icon {
      color: #e7eff9 !important;
    }
  }

  &.active-peg-button {
    background-color: #3a3d40 !important;

    .svg-icon {
      color: #e7eff9 !important;
    }
  }

  .svg-icon {
    color: #8e8e8e !important;
  }
}
</style>
