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
        color="var(--icon-primary)"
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
  background-color: var(--fill-dark);
  border: none !important;
  border-radius: 2px;

  &:hover {
    background-color: var(--fill-dark) !important;

    .svg-icon {
      color: var(--text-primary) !important;
    }
  }

  &.active-peg-button {
    background-color: var(--fill-dark) !important;

    .svg-icon {
      color: var(--text-primary) !important;
    }
  }

  .svg-icon {
    color: var(--text-placeholder) !important;
  }
}
</style>
